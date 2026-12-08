/**
 * browser.mjs — ENGINE CHECK 2's browser helpers (Playwright, the pre-installed Chromium).
 * Imported by the run scripts beside it; not a spec. The stand-in (standin.mjs) must be up.
 *
 *   const b = await openAs({ who: 'visitor' | <seed user key>, web, api, seedFile });
 *   await b.goto('/create'); console.log(await b.buttons());
 *
 * A signed-in person is a session seeded in supabase-js's own storage key (`sb-localhost-auth-token`),
 * whose access token the stand-in's auth double knows (the existing e2e specs' method). Every console error,
 * page error and unhandled rejection is kept; `b.said()` returns the visible notices (role alert/status and
 * the refusal notice's rubric/body) so a run can print what the person reads.
 */
import { chromium } from 'playwright';
import fs from 'node:fs';

export async function openAs({ who = 'visitor', web = 'http://localhost:4173', api = 'http://localhost:54321', seedFile = null, viewport = { width: 1400, height: 1000 } } = {}) {
  const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--no-sandbox'] }); // the project pins its own Playwright: the pre-installed browser by path
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  if (who !== 'visitor') {
    const seed = JSON.parse(fs.readFileSync(seedFile, 'utf8'));
    const [token, user] = Object.entries(seed.tokens).find(([, u]) => u.key === who) || [];
    if (!token) throw new Error(`no seeded user ${who}`);
    const session = { access_token: token, token_type: 'bearer', expires_in: 31536000, expires_at: Math.floor(Date.now() / 1000) + 31536000, refresh_token: `refresh-${token}`, user };
    await context.addInitScript(({ s }) => { try { localStorage.setItem('sb-localhost-auth-token', JSON.stringify(s)); } catch { /* none */ } }, { s: session });
  }
  const page = await context.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text().slice(0, 300)}`); });
  page.on('pageerror', (e) => errors.push(`pageerror: ${String(e.message).slice(0, 300)}`));
  const calls = [];
  page.on('request', (r) => { if (r.url().includes('/functions/v1/')) calls.push({ url: r.url().replace(api, ''), method: r.method(), bytes: (r.postDataBuffer() || Buffer.alloc(0)).length }); });
  page.on('response', async (r) => {
    if (!r.url().includes('/functions/v1/')) return;
    const c = [...calls].reverse().find((x) => x.url === r.url().replace(api, '') && x.status == null);
    if (c) { c.status = r.status(); try { c.code = (await r.json()).error ?? null; } catch { c.code = null; } }
  });
  page.on('requestfailed', (r) => { if (r.url().includes('/functions/v1/')) { const c = [...calls].reverse().find((x) => x.url === r.url().replace(api, '')); if (c) c.failed = r.failure()?.errorText; } });
  const b = {
    browser, context, page, errors, calls,
    async goto(p) { await page.goto(web + p, { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1500); },
    async buttons(limit = 60) {
      return page.evaluate((lim) => [...document.querySelectorAll('button, a[href], [role="button"], [role="tab"]')]
        .filter((e) => e.offsetParent !== null)
        .map((e) => `${e.tagName.toLowerCase()}${e.disabled ? '[disabled]' : ''}:${(e.getAttribute('aria-label') || e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60)}`)
        .filter((s, i, all) => all.indexOf(s) === i).slice(0, lim), limit);
    },
    async said() {
      return page.evaluate(() => [...document.querySelectorAll('[role="alert"], [role="status"], [data-refusal], .refusal-notice, [data-testid*="refusal"], [data-testid*="notice"]')]
        .filter((e) => e.offsetParent !== null).map((e) => e.textContent.trim().replace(/\s+/g, ' ').slice(0, 240)).filter(Boolean)
        .filter((s, i, all) => all.indexOf(s) === i));
    },
    async text(sel = 'main') { return (await page.locator(sel).first().innerText().catch(() => '')).replace(/\s+/g, ' '); },
    async close() { await browser.close(); },
  };
  return b;
}

export async function standin(api, p) { const r = await fetch(api + p); return r.json(); }
