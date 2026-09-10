/* Focused, dependency-free route contract checks. Run with: node scripts/test-analytics.mjs */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import Module from 'node:module';
import ts from 'typescript';

function loadTs(path, aliases = {}) {
  const source = fs.readFileSync(path, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
    fileName: path,
  }).outputText;
  const originalLoad = Module._load;
  Module._load = function patched(request, parent, isMain) {
    if (aliases[request]) return aliases[request];
    return originalLoad.call(this, request, parent, isMain);
  };
  try {
    // This file is ESM (`.mjs`), so the CommonJS `module` global does not
    // exist. Module accepts an omitted parent for this isolated route load.
    const instance = new Module(path);
    instance.filename = path;
    instance.paths = Module._nodeModulePaths(process.cwd());
    instance._compile(compiled, path);
    return instance.exports;
  } finally {
    Module._load = originalLoad;
  }
}

function response() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
    setHeader(key, value) { this.headers[key] = value; },
  };
}

const events = loadTs('pages/api/events.ts');
let captureCount = 0;
let lastCapture;
global.fetch = async (_url, init) => {
  captureCount += 1;
  lastCapture = JSON.parse(init.body);
  return { ok: true };
};
process.env.POSTHOG_HOST = 'https://posthog.test';
process.env.POSTHOG_API_KEY = 'project-key';
process.env.GROWZILLA_EVENT_SECRET = 'event-secret';

const sessionId = '550e8400-e29b-41d4-a716-446655440000';
let res = response();
await events.default({ method: 'POST', body: { event: 'landing_viewed', session_id: sessionId, filename: '/private/email@example.com.mp4', audience: 'a person@example.com', source: 'demo' }, headers: {} }, res);
assert.equal(res.statusCode, 200);
assert.equal(lastCapture.distinct_id, sessionId);
assert.equal(lastCapture.properties.filename, undefined);
assert.equal(lastCapture.properties.audience, undefined);
assert.equal(lastCapture.properties.source, 'demo');

res = response();
await events.default({ method: 'POST', body: { event: 'upload_completed', session_id: sessionId, batch_id: 'batch_123' }, headers: {} }, res);
assert.equal(res.statusCode, 403, 'server-only events must fail closed');

res = response();
await events.default({ method: 'POST', body: { event: 'signup_completed', session_id: sessionId, account_id: 'acct_123', email: 'person@example.com' }, headers: { 'x-growzilla-event-secret': 'event-secret' } }, res);
assert.equal(res.statusCode, 200);
assert.equal(lastCapture.distinct_id, 'account:acct_123');
assert.equal(lastCapture.properties.$anon_distinct_id, sessionId);
assert.equal(lastCapture.properties.email, undefined);

const beforeInternal = captureCount;
res = response();
await events.default({ method: 'POST', body: { event: 'landing_viewed', internal: true }, headers: { 'x-growzilla-event-secret': 'event-secret' } }, res);
assert.deepEqual(res.body, { ok: true, excluded: true });
assert.equal(captureCount, beforeInternal, 'internal traffic must not be captured');

const report = loadTs('pages/api/growth/report.ts', { '@/lib/admin/auth': { requireAuth: () => true } });
const metrics = {
  landing_viewed: { count: 8, users: 8, batches: 0 },
  upload_completed: { count: 5, users: 4, batches: 5 },
  clip_previewed: { count: 4, users: 3, batches: 0 },
  signup_completed: { count: 2, users: 2, batches: 0 },
  upgrade_completed: { count: 1, users: 1, batches: 0 },
};
const built = report.buildGrowthReport('2026-01-01', '2026-02-01', metrics);
assert.equal(built.visitors, 8);
assert.equal(built.uploads, 5);
assert.equal(built.conversions, 1);
assert.equal(built.funnel[1].numerator, 5);
assert.equal(built.funnel[1].denominator, 8);
assert.deepEqual(Object.keys(built.dropoffs).slice(0, 2), ['uploads', 'first_clip_viewers']);
assert.ok(built.unavailable.includes('returns'));

res = response();
await report.default({ method: 'GET', query: { from: '2026-02-30', to: '2026-03-01' }, headers: {} }, res);
assert.equal(res.statusCode, 400, 'invalid calendar dates must be rejected');

console.log('analytics contract checks passed');
