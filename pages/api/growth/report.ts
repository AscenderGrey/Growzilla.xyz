import type { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth } from '@/lib/admin/auth';

type Metric = { count: number; users: number; batches: number };
type FunnelStep = {
  step: string;
  count: number | null;
  numerator: number | null;
  denominator: number | null;
  conversion_rate: number | null;
};

const EVENT_METRICS = {
  visitors: 'landing_viewed',
  uploads: 'upload_completed',
  first_clip_viewers: 'clip_previewed',
  signups: 'signup_completed',
  unlocks: 'clips_unlocked',
  second_upload: 'second_upload',
  upgrades: 'upgrade_completed',
  returns: 'return_session',
  community_clicks: 'community_clicked',
  community_joins: 'community_joined',
  paid_interest: 'paid_interest',
  distribution: 'distribution_completed',
} as const;

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function numberValue(value: unknown) {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

function rowsToMetrics(payload: unknown): Record<string, Metric> {
  const rows = isRecord(payload) && Array.isArray(payload.results) ? payload.results : [];
  const metrics: Record<string, Metric> = {};
  for (const row of rows) {
    let event: unknown;
    let count: unknown;
    let users: unknown;
    let batches: unknown;
    if (Array.isArray(row)) [event, count, users, batches] = row;
    else if (isRecord(row)) ({ event, event_count: count, unique_users: users, unique_batches: batches } = row);
    if (typeof event !== 'string' || !event) continue;
    metrics[event] = { count: numberValue(count), users: numberValue(users), batches: numberValue(batches) };
  }
  return metrics;
}

function isRecord(value: unknown): value is Record<string, any> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function metric(metrics: Record<string, Metric>, event: string, field: keyof Metric = 'users') {
  const item = metrics[event];
  return item ? item[field] : null;
}

function funnel(metrics: Record<string, Metric>): FunnelStep[] {
  const steps: Array<[string, string, keyof Metric]> = [
    ['visitors', 'landing_viewed', 'users'],
    ['uploads', 'upload_completed', 'batches'],
    ['first_clip_viewers', 'clip_previewed', 'users'],
    ['signups', 'signup_completed', 'users'],
    ['unlocks', 'clips_unlocked', 'users'],
    ['second_upload', 'second_upload', 'users'],
    ['upgrades', 'upgrade_completed', 'users'],
  ];
  return steps.map(([step, event, field], index) => {
    const count = metric(metrics, event, field);
    const previous = index === 0 ? null : metric(metrics, steps[index - 1][1], steps[index - 1][2]);
    return {
      step,
      count,
      numerator: index === 0 ? null : count,
      denominator: index === 0 ? null : previous,
      conversion_rate: index === 0 || count === null || previous === null || previous === 0 ? null : count / previous,
    };
  });
}

function sortedDropoffs(steps: FunnelStep[]) {
  return Object.fromEntries(
    steps.slice(1)
      .filter((step): step is FunnelStep & { count: number; denominator: number } => step.count !== null && step.denominator !== null)
      .map((step): [string, number] => [step.step, Math.max(0, step.denominator - step.count)])
      .sort(([, left], [, right]) => right - left),
  );
}

export function buildGrowthReport(from: string, to: string, metrics: Record<string, Metric>) {
  const steps = funnel(metrics);
  const unavailable = Object.entries(EVENT_METRICS)
    .filter(([, event]) => !metrics[event])
    .map(([name]) => name);
  const visitors = metric(metrics, EVENT_METRICS.visitors);
  const returns = metric(metrics, EVENT_METRICS.returns);
  const returnRate = visitors === null || visitors === 0 || returns === null ? null : returns / visitors;
  return {
    from, to,
    visitors,
    uploads: metric(metrics, EVENT_METRICS.uploads, 'batches'),
    views: metric(metrics, EVENT_METRICS.first_clip_viewers),
    first_clip_viewers: metric(metrics, EVENT_METRICS.first_clip_viewers),
    signups: metric(metrics, EVENT_METRICS.signups),
    upgrades: metric(metrics, EVENT_METRICS.upgrades),
    returns,
    return_rate: returnRate,
    community: metric(metrics, EVENT_METRICS.community_joins),
    community_clicks: metric(metrics, EVENT_METRICS.community_clicks),
    conversions: metric(metrics, EVENT_METRICS.upgrades),
    paid_interest: metric(metrics, EVENT_METRICS.paid_interest),
    distribution: metric(metrics, EVENT_METRICS.distribution),
    funnel: steps,
    dropoffs: sortedDropoffs(steps),
    unavailable,
  };
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  if (!requireAuth(req, res)) return;

  const from = typeof req.query.from === 'string' ? req.query.from : undefined;
  const to = typeof req.query.to === 'string' ? req.query.to : undefined;
  if (!from || !to) return res.status(400).json({ error: 'from and to are required' });
  if (!validDate(from) || !validDate(to)) return res.status(400).json({ error: 'Invalid date' });
  if (from >= to) return res.status(400).json({ error: 'from must be before to' });

  const host = (process.env.POSTHOG_HOST || '').replace(/\/$/, '');
  const project = process.env.POSTHOG_PROJECT_ID;
  const key = process.env.POSTHOG_PERSONAL_API_KEY;
  if (!host || !project || !key) return res.status(503).json({ error: 'Growth analytics unavailable', unavailable: ['posthog'] });

  const url = `${host}/api/projects/${encodeURIComponent(project)}/query`;
  const query = `SELECT event, count() AS event_count, uniqExact(distinct_id) AS unique_users, uniqExactIf(toString(properties.batch_id), event = 'upload_completed' AND properties.batch_id IS NOT NULL AND toString(properties.batch_id) != '') AS unique_batches FROM events WHERE timestamp >= toDateTime('${from} 00:00:00') AND timestamp < toDateTime('${to} 00:00:00') GROUP BY event`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const upstream = await fetch(url, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: `Bearer ${key}` },
      body: JSON.stringify({ query: { kind: 'HogQLQuery', query } }),
      signal: controller.signal,
    });
    if (!upstream.ok) return res.status(502).json({ error: 'Growth analytics query failed', unavailable: ['posthog'] });
    const payload = await upstream.json();
    if (!isRecord(payload) || !Array.isArray(payload.results)) return res.status(502).json({ error: 'Growth analytics response invalid', unavailable: ['posthog'] });
    return res.json(buildGrowthReport(from, to, rowsToMetrics(payload)));
  } catch {
    return res.status(502).json({ error: 'Growth analytics unavailable', unavailable: ['posthog'] });
  } finally {
    clearTimeout(timeout);
  }
}
