export type ReelEventName =
  | 'recording_started' | 'recording_completed' | 'upload_started' | 'upload_completed'
  | 'first_clip_ready' | 'clip_previewed' | 'clips_unlocked' | 'download_started'
  | 'distribution_started' | 'distribution_completed' | 'paid_interest'
  | 'signup_completed' | 'signup_shown' | 'second_upload' | 'landing_viewed' | 'upload_section_reached' | 'processing_started' | 'upgrade_completed' | 'return_session' | 'community_clicked' | 'community_joined';

export interface ReelClip { id: string; url?: string; preview_url?: string; download_url?: string; thumbnail_url?: string; duration_ms?: number; title?: string; label?: string; status?: string; }
export interface ReelProject { id: string; batchId?: string; asset_id?: string; status: 'uploaded' | 'queued' | 'processing' | 'ready' | 'failed'; stage?: string; clips: ReelClip[]; variants?: ReelClip[]; total_clips?: number; error?: string; brief?: Record<string, unknown>; }
export interface PublicSession { authenticated: boolean; allowance?: { remaining: number; resets_at: string }; csrf_token?: string; brief?: { goal?: string; audience?: string; desired_result?: string; platforms?: string[] }; }
export interface GrowthReport {
  from: string; to: string;
  visitors?: number | null; uploads?: number | null; views?: number | null; first_clip_viewers?: number | null;
  signups?: number | null; upgrades?: number | null; unlocks?: number | null; second_upload?: number | null;
  returns?: number | null; return_rate?: number | null; community?: number | null; community_clicks?: number | null;
  conversions?: number | null; distribution?: number | null;
  paid_interest?: number | null; dropoffs?: Record<string, number>; unavailable?: string[];
  funnel?: Array<{ step: string; count: number | null; numerator: number | null; denominator: number | null; conversion_rate: number | null }>;
}

export async function reelsRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api/reels/${path.replace(/^\//, '')}`, {
    ...init,
    credentials: 'include',
    headers: { Accept: 'application/json', ...(init.headers || {}) },
  });
  if (!response.ok) {
    const detail = await response.text();
    let message = detail;
    try { message = (JSON.parse(detail) as { detail?: string; error?: string }).detail || (JSON.parse(detail) as { error?: string }).error || detail; } catch { /* plain text upstream error */ }
    throw new Error(`Reels API ${response.status}: ${message || response.statusText}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export interface SessionBootstrap { sessionId: string; expiresAt: string; }
export const createSession = () => reelsRequest<SessionBootstrap>('sessions', { method: 'POST' });
export const getSession = () => reelsRequest<PublicSession>('sessions');

/**
 * Compatibility shape for the early funnel client. ContentBatcher's actual
 * public upload is POST /batches; callers should prefer uploadBatch so the
 * brief is sent in the same multipart request. This fallback keeps older
 * callers pointed at the real endpoint rather than a nonexistent ticket API.
 */
export const requestUploadTicket = (_body: { filename: string; size: number; mime: string; brief?: Record<string, unknown> }) => Promise.resolve({ upload_url: '/api/reels/batches', expires_at: '' });

export type BatchUploadProgress = (loaded: number, total: number) => void;

/** Upload the source through the control-plane proxy with real byte progress. */
export function uploadBatch(file: File, brief: Record<string, unknown>, onProgress?: BatchUploadProgress): Promise<ReelProject> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', '/api/reels/batches');
    request.withCredentials = true;
    request.responseType = 'json';
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded, event.total);
    };
    request.onerror = () => reject(new Error('Upload connection failed.'));
    request.onabort = () => reject(new Error('Upload cancelled.'));
    request.onload = () => {
      const payload = request.response || (() => { try { return JSON.parse(request.responseText); } catch { return {}; } })();
      if (request.status < 200 || request.status >= 300) {
        reject(new Error(`Reels API ${request.status}: ${payload?.detail || payload?.error || 'Upload failed.'}`));
        return;
      }
      resolve(normalizeProject(payload as Record<string, unknown>));
    };
    const body = new FormData();
    body.append('file', file, file.name);
    body.append('brief', JSON.stringify(brief));
    request.send(body);
  });
}

export function normalizeProject(payload: Record<string, unknown>): ReelProject {
  const variants = Array.isArray(payload.variants) ? payload.variants : Array.isArray(payload.clips) ? payload.clips : [];
  const clips = variants.map((entry) => {
    const value = (entry && typeof entry === 'object') ? entry as Record<string, unknown> : {};
    const assetUrl = (candidate: unknown) => {
      if (typeof candidate !== 'string') return undefined;
      if (candidate.startsWith('/public/v1/')) return `/api/reels/${candidate.slice('/public/v1/'.length)}`;
      return candidate;
    };
    return {
      id: String(value.id || ''),
      title: typeof value.title === 'string' ? value.title : typeof value.label === 'string' ? value.label : undefined,
      label: typeof value.label === 'string' ? value.label : undefined,
      status: typeof value.status === 'string' ? value.status : undefined,
      url: assetUrl(value.url),
      preview_url: assetUrl(value.preview_url),
      download_url: assetUrl(value.download_url) || assetUrl(value.output_url),
      thumbnail_url: assetUrl(value.thumbnail_url),
      duration_ms: typeof value.duration_ms === 'number' ? value.duration_ms : undefined,
    };
  }).filter((clip) => clip.id);
  const rawStatus = String(payload.status || 'queued');
  const status = rawStatus === 'done' ? 'ready' : rawStatus === 'error' ? 'failed' : rawStatus as ReelProject['status'];
  return {
    ...(payload as unknown as ReelProject),
    id: String(payload.id || payload.batchId || ''),
    batchId: typeof payload.batchId === 'string' ? payload.batchId : undefined,
    status: ['uploaded', 'queued', 'processing', 'ready', 'failed'].includes(status) ? status as ReelProject['status'] : 'processing',
    stage: typeof payload.stage === 'string' ? payload.stage : undefined,
    clips,
    variants: clips,
    total_clips: typeof payload.total_clips === 'number' ? payload.total_clips : clips.length,
    error: typeof payload.error === 'string' ? payload.error : undefined,
  };
}

export const getBatch = async (id: string) => normalizeProject(await reelsRequest<Record<string, unknown>>(`batches/${encodeURIComponent(id)}`));
export const startBatch = async (id: string) => normalizeProject(await reelsRequest<Record<string, unknown>>(`batches/${encodeURIComponent(id)}/start`, { method: 'POST' }));
/** ContentBatcher persists the brief during POST /batches. Older clients may
 * call this after upload; re-read the project without pretending to mutate it. */
export const updateBrief = async (id: string, _brief: Record<string, unknown>) => getBatch(id);
export const requestMagicLink = (email: string, batch_id?: string) => reelsRequest<{ ok: boolean }>('claims', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, batchId: batch_id }) });
export const verifyMagicLink = (token: string) => reelsRequest<{ ok: boolean; batchId?: string; email?: string }>(`claims/verify?token=${encodeURIComponent(token)}`);
export const getLibrary = async () => {
  const payload = await reelsRequest<{ batches?: Record<string, unknown>[]; allowance?: PublicSession['allowance']; brief?: PublicSession['brief'] }>('library');
  return { ...payload, batches: (payload.batches || []).map(normalizeProject) };
};
export const expressInterest = (feature: string) => reelsRequest<{ ok: boolean }>('interest', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ feature }) });
export const deleteBatch = (id: string) => reelsRequest<{ ok: boolean }>(`batches/${encodeURIComponent(id)}`, { method: 'DELETE' });

const knownEvents: ReelEventName[] = ['recording_started','recording_completed','upload_started','upload_completed','first_clip_ready','clip_previewed','clips_unlocked','download_started','distribution_started','distribution_completed','paid_interest','signup_completed','signup_shown','second_upload','landing_viewed','upload_section_reached','processing_started','upgrade_completed','return_session','community_clicked','community_joined'];
// Completion and account transition events are emitted by the trusted
// ContentBatcher/auth boundary. A browser must never attempt to forge them;
// the API intentionally rejects those events without its server secret.
const serverOnlyEvents = new Set<ReelEventName>([
  'upload_completed', 'processing_started', 'first_clip_ready',
  'signup_completed', 'clips_unlocked', 'upgrade_completed',
]);

const ANONYMOUS_SESSION_KEY = 'growzilla:anonymous-session';
const CLIENT_EVENT_PROPERTIES = new Set(['batch_id', 'clip_id', 'feature', 'channel', 'goal', 'status', 'source', 'plan', 'bytes', 'duration_ms', 'count', 'channels']);

function anonymousSessionId() {
  if (typeof window === 'undefined') return undefined;
  try {
    const existing = window.localStorage.getItem(ANONYMOUS_SESSION_KEY);
    if (existing && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(existing)) return existing;
    const created = window.crypto?.randomUUID?.() || (() => {
      const bytes = new Uint8Array(16);
      window.crypto?.getRandomValues?.(bytes);
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      return Array.from(bytes).map((value, index) => `${value.toString(16).padStart(2, '0')}${[3, 5, 7, 9].includes(index) ? '-' : ''}`).join('');
    })();
    window.localStorage.setItem(ANONYMOUS_SESSION_KEY, created);
    return created;
  } catch {
    return undefined;
  }
}

export function trackReelEvent(event: ReelEventName, properties: Record<string, unknown> = {}) {
  if (typeof window === 'undefined' || !knownEvents.includes(event) || serverOnlyEvents.has(event)) return;
  const safeProperties = Object.fromEntries(Object.entries(properties).filter(([key]) => CLIENT_EVENT_PROPERTIES.has(key)));
  void fetch('/api/events', {
    method: 'POST', credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ event, event_id: window.crypto?.randomUUID?.(), session_id: anonymousSessionId(), ...safeProperties, timestamp: new Date().toISOString() }),
  }).catch(() => undefined);
}
