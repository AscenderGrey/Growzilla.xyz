/**
 * OpenNext copies only jose/dist/node into the worker bundle, but jose's
 * package.json "workerd" export points at dist/browser. Point workerd at
 * the node CJS build so the OpenNext esbuild step can resolve jose.
 */
import fs from 'fs';
import path from 'path';

function patchJosePackage(pkgPath) {
  if (!fs.existsSync(pkgPath)) return false;
  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
  const root = pkg.exports?.['.'];
  if (!root || typeof root !== 'object') return false;
  const nodeRequire = root.require || './dist/node/cjs/index.js';
  let changed = false;
  for (const key of ['workerd', 'worker', 'browser', 'bun', 'deno']) {
    if (root[key] && root[key] !== nodeRequire) {
      root[key] = nodeRequire;
      changed = true;
    }
  }
  if (changed) {
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
  }
  return changed;
}

function walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'jose') {
        patchJosePackage(path.join(full, 'package.json'));
      } else if (entry.name !== '.git') {
        walk(full);
      }
    }
  }
}

walk(path.join(process.cwd(), 'node_modules'));
console.log('jose workerd exports patched for OpenNext');

// OpenNext 1.20.2 stubs optional imports without MODULE_NOT_FOUND, preventing
// Next's React 18 server.edge -> server.browser fallback (upstream issue #1325).
const optionalDepsPath = path.join(process.cwd(), 'node_modules/@opennextjs/cloudflare/dist/cli/build/patches/plugins/optional-deps.js');
const optionalDeps = fs.readFileSync(optionalDepsPath, 'utf8');
const originalStub = 'throw new Error(\'Missing optional dependency "${pluginData.name}"\')';
const fixedStub = 'throw Object.assign(new Error(\'Missing optional dependency "${pluginData.name}"\'), { code: "MODULE_NOT_FOUND" })';
if (optionalDeps.includes(originalStub)) {
  fs.writeFileSync(optionalDepsPath, optionalDeps.replace(originalStub, fixedStub));
} else if (!optionalDeps.includes(fixedStub)) {
  throw new Error('OpenNext optional-dependency patch needs review after dependency update');
}
console.log('OpenNext optional-dependency fallback patched for React 18');
