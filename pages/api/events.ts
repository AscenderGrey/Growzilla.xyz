/**
 * POST /api/events
 *
 * The browser-facing analytics boundary. This endpoint deliberately accepts a
 * small event vocabulary and a small set of scalar properties. Trusted
 * completion events from ContentBatcher use the same endpoint with the
 * server-only x-growzilla-event-secret header.
 */

import { randomUUID, timingSafeEqual } from 'node:crypto';
import type { NextApiRequest, NextApiResponse } from 'next';

export const EVENT_NAMES = [
  'recording_started', 'recording_completed', 'upload_started',
  'upload_completed', 'first_clip_ready', 'first_clip_generated',
  'clip_previewed', 'clips_unlocked', 'download_started', 'clips_downloaded',
  'distribution_started', 'distribution_completed', 'paid_interest',
  'signup_completed', 'signup_shown', 'second_upload', 'landing_viewed',
  'upload_section_reached', 'processing_started', 'upgrade_completed',
  'return_session', 'community_clicked', 'community_joined',
] as const;

export const SERVER_ONLY_EVENTS = new Set<string>([
  'upload_completed', 'processing_started', 'first_clip_ready',
  'first_clip_generated', 'signup_completed', 'clips_unlocked',
  'clips_downloaded', 'distribution_completed', 'upgrade_completed',
]);

const EVENT_SET = new Set<string>(EVENT_NAMES);
const MAX_BODY_BYTES = 32 * 1024;
const MAX_PROPERTIES = 16;
const MAX_STRING = 160;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;

// These are the only values the public client needs to describe a reel
// interaction. Free-form audience/email/filename/media data is intentionally
// excluded from analytics.
const PROPERTY_RULES: Record<string, 'id' | 'string' | 'number' | 'string[]'> = {
  batch_id: 'id', clip_id: 'id', shop_id: 'id', feature: 'string',
  channel: 'string', goal: 'string', status: 'string', source: 'string',
  plan: 'string', bytes: 'number', duration_ms: 'number', count: 'number',
  channels: 'string[]',
};

function headerValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function validId(value: unknown) {
  return typeof value === 'string' && value.length <= MAX_STRING && ID_RE.test(value);
}

function validString(value: unknown) {
  return typeof value === 'string' && value.length <= MAX_STRING && !/[\u0000-\u001f\u007f]/.test(value);
}

function sanitizeProperties(input: Record<string, unknown>, trusted: boolean) {
  const output: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    const rule = PROPERTY_RULES[key];
    if (!rule) continue;
    if (rule === 'id' && validId(value)) output[key] = value;
    else if (rule === 'string' && validString(value)) output[key] = value;
    else if (rule === 'number' && typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1_099_511_627_776) output[key] = value;
    else if (rule === 'string[]' && Array.isArray(value) && value.length <= 8 && value.every(validString)) output[key] = value;
  }
  // Server transitions may identify an already verified account, but account
  // identifiers are never accepted from an untrusted browser request.
  if (trusted) {
    for (const key of ['account_id', 'user_id', 'anonymous_id']) {
      const value = input[key];
      if (validId(value) || (key === 'anonymous_id' && UUID_RE.test(String(value)))) output[key] = value;
    }
  }
  return output;
}

function constantTimeSecret(candidate: string | undefined, expected: string | undefined) {
  if (!candidate || !expected) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function cookieValue(cookieHeader: string | undefined, name: string) {
  const match = cookieHeader?.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

function setAnonymousCookie(res: NextApiResponse, id: string) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `gz_anon=${encodeURIComponent(id)}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax${secure}`);
}

async function capture(payload: Record<string, unknown>) {
  const host = (process.env.POSTHOG_HOST || '').replace(/\/$/, '');
  const key = process.env.POSTHOG_API_KEY;
  if (!host || !key) return false;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2000);
  try {
    const response = await fetch(`${host}/capture/`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: key, ...payload }),
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!isPlainObject(req.body)) return res.status(400).json({ error: 'JSON object required' });

  let bodyBytes = 0;
  try { bodyBytes = Buffer.byteLength(JSON.stringify(req.body)); } catch { return res.status(400).json({ error: 'Invalid event body' }); }
  if (bodyBytes > MAX_BODY_BYTES) return res.status(413).json({ error: 'Event body too large' });

  const { event, event_id, session_id, timestamp, internal, ...rawProperties } = req.body;
  if (typeof event !== 'string' || !EVENT_SET.has(event)) return res.status(400).json({ error: 'Unknown event name' });

  const suppliedSecret = headerValue(req.headers['x-growzilla-event-secret']);
  const trusted = constantTimeSecret(suppliedSecret, process.env.GROWZILLA_EVENT_SECRET);
  if (SERVER_ONLY_EVENTS.has(event) && !trusted) return res.status(403).json({ error: 'Server-generated event required' });

  // PostHog uses $insert_id for deduplication. Accept only a UUID supplied by
  // the client; trusted workers may omit it and receive a fresh id below.
  const insertId = typeof event_id === 'string' && UUID_RE.test(event_id) ? event_id : randomUUID();

  // Internal QA/ops traffic must carry the same server credential as trusted
  // transitions. Silently acknowledge it so callers do not retry forever.
  if (internal === true || headerValue(req.headers['x-growzilla-internal']) === '1') {
    if (!trusted) return res.status(403).json({ error: 'Internal event authorization required' });
    return res.status(200).json({ ok: true, excluded: true });
  }

  const cookieAnonymousId = cookieValue(req.headers.cookie, 'gz_anon');
  const suppliedSession = typeof session_id === 'string' && UUID_RE.test(session_id) ? session_id : undefined;
  const anonymousId = suppliedSession || (cookieAnonymousId && UUID_RE.test(cookieAnonymousId) ? cookieAnonymousId : randomUUID());
  if (!suppliedSession && !cookieAnonymousId) setAnonymousCookie(res, anonymousId);

  if (timestamp !== undefined && (typeof timestamp !== 'string' || timestamp.length > 64 || Number.isNaN(Date.parse(timestamp)))) {
    return res.status(400).json({ error: 'Invalid timestamp' });
  }
  if (Object.keys(rawProperties).length > MAX_PROPERTIES) return res.status(400).json({ error: 'Too many event properties' });
  const properties = sanitizeProperties(rawProperties, trusted);
  const verifiedAccount = trusted && (typeof properties.account_id === 'string' || typeof properties.user_id === 'string')
    ? String(properties.account_id || properties.user_id) : undefined;
  const distinctId = verifiedAccount ? `account:${verifiedAccount}` : anonymousId;
  const posthogProperties: Record<string, unknown> = {
    ...properties,
    '$insert_id': insertId,
    ...(verifiedAccount ? { account_id: verifiedAccount, '$anon_distinct_id': anonymousId } : {}),
    '$process_person_profile': false,
  };
  delete posthogProperties.anonymous_id;

  const captured = await capture({
    event,
    distinct_id: distinctId,
    properties: posthogProperties,
    ...(timestamp ? { timestamp } : {}),
  });
  return res.status(200).json({ ok: true, captured });
}
