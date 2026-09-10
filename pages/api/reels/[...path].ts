import type { NextApiRequest, NextApiResponse } from 'next';

export const config = { api: { bodyParser: false, responseLimit: false, externalResolver: true } };

function allowedOrigin(req: NextApiRequest) {
  const origin = req.headers.origin;
  if (!origin) return true;
  const host = req.headers.host || '';
  return origin === `https://${host}` || (process.env.NODE_ENV !== 'production' && origin === `http://${host}`);
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (!allowedOrigin(req)) return res.status(403).json({ error: 'Invalid origin' });
  const path = Array.isArray(req.query.path) ? req.query.path.join('/') : '';
  const base = (process.env.CONTENTBATCHER_API_URL || '').replace(/\/$/, '');
  if (!base) return res.status(503).json({ error: 'Content service unavailable' });
  // Keep this allowlist in lockstep with ContentBatcher's public API. Public
  // endpoints use the signed HttpOnly cb_public cookie; the bearer token below
  // is only a server-side compatibility credential for deployments that also
  // require it. Unknown paths must never become an open proxy.
  const methods: Record<string, string[]> = {
    sessions: ['POST', 'GET'],
    batches: ['POST'],
    library: ['GET'],
    claims: ['POST'],
    'claims/verify': ['GET'],
  };
  const batchMatch = path.match(/^batches\/([A-Za-z0-9_-]+)(?:\/(start))?$/);
  const clipMatch = path.match(/^clips\/[A-Za-z0-9_-]+\/download$/);
  const allowedMethods = batchMatch
    ? (batchMatch[2] === 'start' ? ['POST'] : ['GET'])
    : clipMatch ? ['GET'] : methods[path];
  if (!allowedMethods || !allowedMethods.includes(req.method || '')) return res.status(404).json({ error: 'Route unavailable' });
  const target = `${base}/public/v1/${path}${req.url?.includes('?') ? `?${req.url.split('?')[1]}` : ''}`;
  const headers = new Headers();
  for (const key of ['accept', 'content-type', 'content-length', 'x-csrf-token']) {
    const value = req.headers[key]; if (value) headers.set(key, Array.isArray(value) ? value[0] : value);
  }
  // This token is server-only; browser clients never receive it.
  if (req.headers.cookie) headers.set('cookie', req.headers.cookie);
  const serviceToken = process.env.CONTENTBATCHER_SERVICE_TOKEN;
  if (serviceToken) headers.set('authorization', `Bearer ${serviceToken}`);
  const mutating = !['GET', 'HEAD', 'OPTIONS'].includes(req.method || 'GET');
  if (mutating && !req.headers.cookie) headers.set('X-Anonymous-Session', '1');
  try {
    const upstream = await fetch(target, { method: req.method, headers, body: mutating ? req as unknown as ReadableStream : undefined, // stream; never buffer uploads
      // @ts-expect-error Node fetch requires this for streaming request bodies.
      duplex: 'half' });
    res.status(upstream.status);
    const contentType = upstream.headers.get('content-type') || '';
    upstream.headers.forEach((v, k) => { if (!['set-cookie', 'content-encoding', 'transfer-encoding', 'content-length'].includes(k)) res.setHeader(k, v); });
    const setCookie = upstream.headers.get('set-cookie');
    if (setCookie) res.setHeader('Set-Cookie', setCookie.split(/,(?=[^;]+?=)/).map((cookie) => {
      const normalized = cookie
        .replace(/;\s*Domain=[^;]+/gi, '')
        .replace(/;\s*Path=[^;]+/gi, '; Path=/');
      return process.env.NODE_ENV === 'production' ? normalized : normalized.replace(/;\s*Secure/gi, '');
    }));
    // ContentBatcher returns clip URLs rooted at /public/v1. Rewrite those
    // control-plane URLs through this same-origin proxy so the browser keeps
    // sending the cb_public cookie and never needs cross-origin CORS access.
    if (contentType.includes('application/json')) {
      const rawBody = await upstream.text();
      const rewritten = rawBody.split(`${base}/public/v1/`).join('/api/reels/').split('/public/v1/').join('/api/reels/');
      // Preserve the `id` field expected by older funnel clients while the
      // canonical service names it `batchId`.
      if (path === 'batches' && req.method === 'POST') {
        try {
          const payload = JSON.parse(rewritten) as Record<string, unknown>;
          if (!payload.id && typeof payload.batchId === 'string') payload.id = payload.batchId;
          return res.end(JSON.stringify(payload));
        } catch { /* leave an upstream non-JSON response untouched */ }
      }
      return res.end(rewritten);
    }
    if (!upstream.body) return res.end();
    const reader = upstream.body.getReader();
    while (true) { const chunk = await reader.read(); if (chunk.done) break; res.write(Buffer.from(chunk.value)); }
    return res.end();
  } catch (error) { console.error('[reels proxy]', error); return res.status(502).json({ error: 'Content service unavailable' }); }
}
