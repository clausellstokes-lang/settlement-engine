// PD reader's shared helpers: a browser, the mock session seam, the page settle, and the
// in-page readings (boxes read from the page). No real account: the e2e suite's own
// localStorage seam (settlement_mock_auth, role admin), served by `vite preview --mode e2e`.
const path = require('path');
const REPO = process.env.PD_REPO || path.resolve(__dirname, '../../../../../..');
const { chromium } = require(path.join(REPO, 'node_modules/playwright'));

const EXE = process.env.PD_CHROMIUM || '/opt/pw-browsers/chromium';
const URLS = { base: process.env.PD_BASE_URL || 'http://127.0.0.1:4301', tip: process.env.PD_TIP_URL || 'http://127.0.0.1:4302' };
const PHONES = [[390, 844], [430, 932], [360, 640]];

const MOCK = {
  user: { id: 'mock-reader-pd', email: 'reader-pd@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'premium', role: 'admin', displayName: 'Reader', isFounder: false,
  needsVerification: false, emailNotifications: true,
};

async function browser() { return chromium.launch({ executablePath: EXE }); }

// opts: { w, h, phone, signedIn, vvStub }
async function context(b, o) {
  const ctx = await b.newContext({
    viewport: { width: o.w, height: o.h },
    isMobile: !!o.phone, hasTouch: !!o.phone, deviceScaleFactor: 1,
  });
  if (o.signedIn) {
    await ctx.addInitScript((m) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(m)); } catch { /* */ } }, MOCK);
  }
  if (o.vvStub) {
    // A stand-in for the browser's report of a keyboard: window.visualViewport shrinks by the
    // lift and fires `resize`, so the PRODUCT's own listener and formula write the inset.
    await ctx.addInitScript(() => {
      const fake = new EventTarget();
      let lift = 0;
      Object.defineProperties(fake, {
        height: { get: () => window.innerHeight - lift },
        width: { get: () => window.innerWidth },
        offsetTop: { get: () => 0 }, offsetLeft: { get: () => 0 },
        pageTop: { get: () => window.scrollY }, pageLeft: { get: () => window.scrollX },
        scale: { get: () => 1 },
      });
      window.__pdKbd = (L) => { lift = L; fake.dispatchEvent(new Event('resize')); };
      Object.defineProperty(window, 'visualViewport', { get: () => fake, configurable: true });
    });
  }
  return ctx;
}

async function settle(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 15000 }).catch(() => {});
  await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

const frames = (page) => page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));

// The in-page reading of the chat, the bar and the tab. Every box from getBoundingClientRect.
function snapInPage() {
  const R = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return [Math.round(r.left * 10) / 10, Math.round(r.top * 10) / 10, Math.round(r.width * 10) / 10, Math.round(r.height * 10) / 10]; };
  const nameOf = (el) => (el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.textContent || '').trim().slice(0, 40);
  const desc = (el) => {
    if (!el) return 'nothing';
    const c = el.closest('button, a, [role="button"], textarea, input, select') || el;
    return `${c.tagName.toLowerCase()}${c.getAttribute('aria-label') ? '[' + c.getAttribute('aria-label').slice(0, 30) + ']' : ''}${c.className && typeof c.className === 'string' ? '.' + c.className.split(' ').filter(Boolean).slice(0, 2).join('.') : ''} "${(c.textContent || '').trim().slice(0, 24)}"`;
  };
  const bar = document.querySelector('[data-sf-bottom-nav]');
  const barR = bar ? bar.getBoundingClientRect() : null;
  const dlg = document.querySelector('.sf-door-panel');
  const out = { iw: innerWidth, ih: innerHeight, bar: R(bar), barTop: barR ? barR.top : null };
  if (dlg) {
    const cs = getComputedStyle(dlg);
    const carrier = dlg.closest('[style*="--sf-door-kbd-inset"]') || dlg.querySelector('[style*="--sf-door-kbd-inset"]') || (dlg.getAttribute('style') || '').includes('--sf-door-kbd-inset') && dlg;
    out.dlg = { cls: dlg.className, box: R(dlg), pb: cs.paddingBottom, kbdVar: carrier ? carrier.style.getPropertyValue('--sf-door-kbd-inset') : null };
    out.row = R(dlg.querySelector('.sf-door-chat-composer'));
    const ctrls = [...dlg.querySelectorAll('button, textarea, input, a, select, [role="button"]')].filter((el) => {
      const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
    });
    out.ctrls = ctrls.map((el) => {
      const r = el.getBoundingClientRect();
      const own = (x, y) => { const e = document.elementFromPoint(x, y); return !!e && (e === el || el.contains(e)); };
      const five = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 2, r.top + 2], [r.right - 2, r.top + 2], [r.left + 2, r.bottom - 2], [r.right - 2, r.bottom - 2]];
      let n = 0, ok = 0; const lost = [];
      for (let y = r.top + 1; y < r.bottom - 0.5; y += 2) for (let x = r.left + 1; x < r.right - 0.5; x += 2) {
        n += 1; if (own(x, y)) ok += 1; else if (lost.length < 1) lost.push(desc(document.elementFromPoint(x, y)) + `@${Math.round(x)},${Math.round(y)}`);
      }
      const ov = barR ? Math.max(0, Math.min(r.right, barR.right) - Math.max(r.left, barR.left)) * Math.max(0, Math.min(r.bottom, barR.bottom) - Math.max(r.top, barR.top)) : 0;
      return { name: nameOf(el), tag: el.tagName.toLowerCase(), box: R(el), five: five.filter(([x, y]) => own(x, y)).length, grid: `${ok}/${n}`, lost: lost[0] || '', barOverlap: Math.round(ov) };
    });
  } else out.dlg = null;
  const tab = document.querySelector('.sf-door-tab');
  if (tab) {
    const tr = tab.getBoundingClientRect();
    const lab = tab.querySelector('.sf-door-label');
    const lr = lab ? lab.getBoundingClientRect() : null;
    const tcs = getComputedStyle(tab);
    const lcs = lab ? getComputedStyle(lab) : null;
    const e = document.elementFromPoint(tr.left + tr.width / 2, tr.top + tr.height / 2);
    out.tab = {
      cls: tab.className.split(' ').filter((c) => c.startsWith('sf-door')).join(' '), box: R(tab), vis: tcs.visibility, op: tcs.opacity,
      label: lab ? { box: R(lab), op: lcs.opacity, vis: lcs.visibility, inside: !!lr && lr.left >= tr.left - 0.5 && lr.right <= tr.right + 0.5 && lr.top >= tr.top - 0.5 && lr.bottom <= tr.bottom + 0.5, text: lab.textContent } : null,
      centre: e && (e === tab || tab.contains(e)) ? 'tab' : desc(e),
    };
  } else out.tab = null;
  const a = document.activeElement;
  out.active = a ? desc(a) : 'none';
  return out;
}

module.exports = { REPO, URLS, PHONES, MOCK, browser, context, settle, frames, snapInPage };
