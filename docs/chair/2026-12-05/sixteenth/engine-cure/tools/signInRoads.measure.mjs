/**
 * ENGINE-CURE 6, unit B3's MEASURE of the banner's clauses: which ways of signing in again keep
 * the tab that holds the made, unsaved settlement, and which unload it.
 *
 * Not a test. Run (from the repository root, the dependencies installed):
 *   [PW_CHROMIUM=<a chromium binary>] node docs/chair/2026-12-05/sixteenth/engine-cure/tools/signInRoads.measure.mjs
 *
 * The real auth client the app builds (`@supabase/supabase-js`, the options of `src/lib/supabase.js`:
 * persistSession, detectSessionInUrl; the default flow, as the app sets none), bundled for a page served
 * on 127.0.0.1 by a stub of the auth service, in the pre-installed Chromium, two tabs of ONE browser.
 * Tab A is the evicted tab: signed out, holding a marker in memory (the stand-in for the made, unsaved
 * settlement, which the persisted blob does not carry: `evictionDraft.measure.mjs`). Roads:
 *   password: tab A signs in by password. Does tab A stay loaded, and does it hear SIGNED_IN?
 *   mailed link opened in another tab: tab B loads the link's landing (the implicit grant in the URL).
 *     Does tab A, still open, hear SIGNED_IN, and with its marker?
 *   mailed link opened in the same tab: tab A itself loads the landing.
 *   provider: tab A calls signInWithOAuth; the stub provider sends it back with a grant.
 */
import http from 'node:http';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const b64u = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const now = () => Math.floor(Date.now() / 1000);
const jwt = () => `${b64u({ alg: 'HS256', typ: 'JWT' })}.${b64u({
  sub: 'u-1', aud: 'authenticated', role: 'authenticated', exp: now() + 3600, session_id: 's-1', email: 'e@example.invalid',
})}.c2ln`;
const USER = { id: 'u-1', aud: 'authenticated', role: 'authenticated', email: 'e@example.invalid', app_metadata: {}, user_metadata: {} };
const grantHash = () => `#access_token=${jwt()}&refresh_token=r-1&expires_in=3600&expires_at=${now() + 3600}&token_type=bearer&type=magiclink`;

const bundle = (await build({
  stdin: {
    contents: `import { createClient } from '@supabase/supabase-js';
      window.__events = [];
      window.client = createClient(location.origin, 'anon-key', { auth: {
        autoRefreshToken: false, persistSession: true, detectSessionInUrl: true } });
      window.client.auth.onAuthStateChange((event, session) => {
        window.__events.push({ event, user: session?.user?.id ?? null });
      });`,
    resolveDir: process.cwd(), loader: 'js',
  },
  bundle: true, write: false, format: 'iife', platform: 'browser',
})).outputFiles[0].text;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
  if (url.pathname === '/bundle.js') { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(bundle); }
  if (url.pathname === '/auth/v1/user') { res.writeHead(200, { ...cors, 'content-type': 'application/json' }); return res.end(JSON.stringify(USER)); }
  if (url.pathname === '/auth/v1/token') {
    res.writeHead(200, { ...cors, 'content-type': 'application/json' });
    return res.end(JSON.stringify({ access_token: jwt(), refresh_token: 'r-2', expires_in: 3600, expires_at: now() + 3600, token_type: 'bearer', user: USER }));
  }
  if (url.pathname === '/auth/v1/authorize') {
    // The provider's round trip: back to the redirect address with a grant.
    res.writeHead(302, { location: `${url.searchParams.get('redirect_to')}${grantHash()}` }); return res.end();
  }
  if (url.pathname.startsWith('/auth/v1/')) { res.writeHead(200, { ...cors, 'content-type': 'application/json' }); return res.end('{}'); }
  res.writeHead(200, { 'content-type': 'text/html' });
  return res.end('<!doctype html><title>t</title><script src="/bundle.js"></script>');
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;

const browser = await chromium.launch(process.env.PW_CHROMIUM ? { executablePath: process.env.PW_CHROMIUM } : {});
const settle = (ms = 800) => new Promise((r) => setTimeout(r, ms));
const rows = [];

async function freshTabA(ctx) {
  const a = await ctx.newPage();
  await a.goto(`${ORIGIN}/`);
  await a.evaluate(() => { window.__unsavedSettlement = 'MADE-NOT-SAVED'; });
  let loads = 0; a.on('load', () => { loads += 1; });
  return { a, loads: () => loads };
}
const readA = (a) => a.evaluate(() => ({
  marker: window.__unsavedSettlement ?? null,
  signedIn: (window.__events || []).some((e) => e.event === 'SIGNED_IN' && e.user === 'u-1'),
  events: (window.__events || []).map((e) => e.event),
}));

{ // password, in the same tab
  const ctx = await browser.newContext();
  const { a, loads } = await freshTabA(ctx);
  const r = await a.evaluate(() => window.client.auth.signInWithPassword({ email: 'e@example.invalid', password: 'p' }).then((x) => !x.error));
  await settle();
  rows.push({ road: 'password, same tab', signInOk: r, tabAReloads: loads(), tabA: await readA(a) });
  await ctx.close();
}
{ // mailed link, opened in another tab of the same browser; tab A still open
  const ctx = await browser.newContext();
  const { a, loads } = await freshTabA(ctx);
  const b = await ctx.newPage();
  await b.goto(`${ORIGIN}/${grantHash()}`);
  await settle(1500);
  rows.push({ road: 'mailed link, another tab', tabAReloads: loads(), tabA: await readA(a), tabB: await readA(b) });
  await ctx.close();
}
{ // mailed link, opened in the same tab
  const ctx = await browser.newContext();
  const { a, loads } = await freshTabA(ctx);
  await a.goto('about:blank'); // the tab leaves the app to read the mail; the link is a new document
  await a.goto(`${ORIGIN}/${grantHash()}`);
  await settle(1500);
  rows.push({ road: 'mailed link, same tab', tabAReloads: loads(), tabA: await readA(a) });
  await ctx.close();
}
{ // a provider
  const ctx = await browser.newContext();
  const { a, loads } = await freshTabA(ctx);
  await Promise.all([
    a.waitForURL((u) => u.hash.includes('access_token') || !u.href.startsWith(ORIGIN), { timeout: 10000 }).catch(() => null),
    a.evaluate(() => window.client.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/' } })),
  ]);
  await settle(1500);
  rows.push({ road: 'provider (google)', tabAReloads: loads(), tabA: await readA(a) });
  await ctx.close();
}

await browser.close();
server.close();
for (const r of rows) console.log(JSON.stringify(r));
