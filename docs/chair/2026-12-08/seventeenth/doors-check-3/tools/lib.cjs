// Shared harness (the first doors reader's, doors-check-1/tools/lib.cjs, copied whole): a recording double of the hosted backend (mock.supabase.co), a chunk log, sign-in by tier.
const fs = require('fs');
const CLOSED = (() => { try { const o = require('./feature-chunks.json'); return new Set([...o.realm.files, ...o['custom-content'].files]); } catch { return new Set(); } })();
const USER = { id: '11111111-1111-4111-8111-111111111111', aud: 'authenticated', role: 'authenticated', email: 'reader@example.test', user_metadata: {}, app_metadata: {} };
function session() { const s = Math.floor(Date.now() / 1000); return { access_token: 'e2e-fake-access-token', token_type: 'bearer', expires_in: 31536000, expires_at: s + 31536000, refresh_token: 'e2e-fake-refresh', user: USER }; }
/** ident: { tier: 'anon'|'free'|'premium', role?: 'user'|'admin' } */
async function setup(context, ident, log, extra = {}) {
  if (ident.tier !== 'anon') {
    await context.addInitScript(({ s }) => { try { localStorage.setItem('sb-mock-auth-token', JSON.stringify(s)); } catch {} }, { s: session() });
  }
  await context.route('https://mock.supabase.co/**', async (route) => {
    const req = route.request(); const u = new URL(req.url());
    let body = req.postData() || '';
    const rec = { m: req.method(), p: u.pathname.replace('/rest/v1/', 'rest:').replace('/functions/v1/', 'fn:').replace('/auth/v1/', 'auth:'), q: u.search.slice(0, 120), b: body.slice(0, 200), at: log.at || '' };
    log.req.push(rec);
    const json = (o, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(o) });
    if (extra.answer) { const a = await extra.answer(rec, u, body); if (a !== undefined) return json(a.body, a.status || 200); }
    if (u.pathname.startsWith('/auth/v1/user')) return ident.tier === 'anon' ? json({ msg: 'no' }, 401) : json(USER);
    if (u.pathname.startsWith('/auth/v1/')) return json({});
    if (u.pathname.startsWith('/rest/v1/profiles')) return json({ id: USER.id, tier: ident.tier === 'anon' ? 'free' : ident.tier, role: ident.role || 'user', display_name: 'Reader', is_founder: false, email: USER.email, avatar_url: null, email_notifications: true, model_preference: null });
    if (u.pathname === '/rest/v1/rpc/get_credit_balance') return json(0);
    if (u.pathname.startsWith('/rest/v1/rpc/')) return json(null);
    if (u.pathname.startsWith('/rest/v1/')) return json([]);
    if (u.pathname.startsWith('/functions/v1/')) return json({ ok: false }, 503);
    if (u.pathname.startsWith('/storage/v1/')) return route.fulfill({ status: 404, body: '' });
    return json({});
  });
  // Anything else off-origin: refuse and record (no live host is ever reached).
  await context.route(/^https?:\/\/(?!localhost|127\.0\.0\.1|mock\.supabase\.co)/, (route) => { log.off.push(route.request().url().slice(0, 100)); return route.abort(); });
}
function watchChunks(page, log) {
  page.on('request', (r) => { const u = r.url(); const m = u.match(/\/assets\/([^/?#]+\.js)/); if (m) { log.chunks.add(m[1]); if (CLOSED.has(m[1])) log.closedChunks.push((log.at || '') + ' ' + m[1]); } });
  page.on('pageerror', (e) => log.errors.push((log.at || '') + ' ' + String(e).slice(0, 140)));
}
const newLog = () => ({ req: [], off: [], chunks: new Set(), closedChunks: [], errors: [], at: '' });
async function settle(page, ms = 600) {
  try { await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 15000 }); } catch {}
  try { await page.waitForLoadState('networkidle', { timeout: 8000 }); } catch {}
  await page.waitForTimeout(ms);
}
/** What a person sees of the doors on this page. */
async function doorsHere(page) {
  return page.evaluate(() => {
    const vis = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
    const doors = [...document.querySelectorAll('[data-under-development]')].filter(vis).map((d) => ({
      door: d.getAttribute('data-under-development'),
      text: d.textContent.replace(/\s+/g, ' ').trim(),
      title: (d.querySelector('svg title') || {}).textContent || '',
      w: Math.round(d.getBoundingClientRect().width),
      letterW: Math.round((d.querySelector('[data-door-lettering]') || d).getBoundingClientRect().width),
    }));
    const marks = [...document.querySelectorAll('[data-under-development-mark]')].filter(vis).length;
    const header = vis(document.querySelector('header, [role=banner]'));
    const footer = vis(document.querySelector('footer, [role=contentinfo]'));
    const navLinks = [...document.querySelectorAll('nav a, nav button')].filter(vis).map((a) => (a.textContent || a.getAttribute('aria-label') || '').trim()).filter(Boolean);
    const iframes = [...document.querySelectorAll('iframe')].map((f) => f.getAttribute('src') || '').filter(Boolean);
    const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
    return { doors, marks, header, footer, nav: [...new Set(navLinks)].slice(0, 14), iframes, overflow, path: location.pathname + location.search + location.hash };
  });
}
module.exports = { setup, watchChunks, newLog, settle, doorsHere, CLOSED, USER };
