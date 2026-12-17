// Local test for worker.js. Run from the repo root:  node cloudflare/test-worker.mjs
// fetch() is mocked with the repo's own files, so the test checks the Worker
// against the real .md twins and pages, with no network and no Cloudflare.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import worker from './worker.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.css': 'text/css' };

// Mimics GitHub Pages: "/x/" serves x/index.html, a missing path serves 404.html with 404.
globalThis.fetch = async (input) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
  let file = join(ROOT, decodeURIComponent(url.pathname));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  const ext = file.slice(file.lastIndexOf('.'));
  if (!existsSync(file)) {
    return new Response(readFileSync(join(ROOT, '404.html')), { status: 404, headers: { 'Content-Type': TYPES['.html'] } });
  }
  return new Response(readFileSync(file), { status: 200, headers: { 'Content-Type': TYPES[ext] || 'application/octet-stream', Vary: 'Accept-Encoding' } });
};

const BASE = 'https://example-domain.test';
const get = (path, accept, method = 'GET') =>
  worker.fetch(new Request(BASE + path, { method, headers: accept ? { Accept: accept } : {} }));

let n = 0;
async function check(name, fn) { await fn(); n++; console.log('PASS', name); }

const BROWSER = 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8';

for (const [path, md] of [['/', 'index.md'], ['/about/', 'about/index.md'], ['/about', 'about/index.md'],
  ['/contact/', 'contact/index.md'], ['/privacy/', 'privacy/index.md'], ['/areas/', 'areas/index.md'],
  ['/index.html', 'index.md'], ['/areas/index.html', 'areas/index.md']]) {
  await check(`markdown ${path} -> ${md}`, async () => {
    const r = await get(path, 'text/markdown');
    assert.equal(r.status, 200);
    assert.equal(r.headers.get('Content-Type'), 'text/markdown; charset=utf-8');
    assert.equal(r.headers.get('Vary'), 'Accept');
    assert.equal(await r.text(), readFileSync(join(ROOT, md), 'utf8'));
  });
}

await check('markdown unknown path -> 404.md with 404', async () => {
  const r = await get('/no-such-page-xyz', 'text/markdown');
  assert.equal(r.status, 404);
  assert.equal(r.headers.get('Content-Type'), 'text/markdown; charset=utf-8');
  assert.equal(r.headers.get('Vary'), 'Accept');
  assert.equal(await r.text(), readFileSync(join(ROOT, '404.md'), 'utf8'));
});

await check('q-values: markdown preferred over html', async () => {
  const r = await get('/', 'text/html;q=0.5, text/markdown');
  assert.equal(r.headers.get('Content-Type'), 'text/markdown; charset=utf-8');
});

await check('q-values: html preferred over markdown -> html', async () => {
  const r = await get('/', 'text/markdown;q=0.3, text/html');
  assert.match(r.headers.get('Content-Type'), /text\/html/);
});

await check('browser Accept -> HTML untouched, Vary has Accept', async () => {
  const r = await get('/areas/', BROWSER);
  assert.equal(r.status, 200);
  assert.match(r.headers.get('Content-Type'), /text\/html/);
  assert.equal(r.headers.get('Vary'), 'Accept-Encoding, Accept');
  assert.equal(await r.text(), readFileSync(join(ROOT, 'areas/index.html'), 'utf8'));
});

await check('no Accept header -> HTML', async () => {
  const r = await get('/', null);
  assert.match(r.headers.get('Content-Type'), /text\/html/);
});

await check('browser unknown path -> HTML 404 untouched', async () => {
  const r = await get('/no-such-page-xyz', BROWSER);
  assert.equal(r.status, 404);
  assert.match(r.headers.get('Content-Type'), /text\/html/);
  assert.match(r.headers.get('Vary'), /Accept/);
});

await check('asset with markdown Accept passes through', async () => {
  const r = await get('/assets/base.css', 'text/markdown');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('Content-Type'), 'text/css');
});

await check('HEAD markdown -> 200 markdown headers', async () => {
  const r = await get('/about/', 'text/markdown', 'HEAD');
  assert.equal(r.status, 200);
  assert.equal(r.headers.get('Content-Type'), 'text/markdown; charset=utf-8');
});

console.log(`\n${n} checks passed`);
