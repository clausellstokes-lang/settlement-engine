/**
 * e2e/create-search-held.spec.js: THE ONE SEARCH OF CREATE'S "INSTITUTIONS, SERVICES AND TRADE", HELD IN VIEW, in a
 * real layout engine (SITE-PAGE CREATE N, commit 3, 2026-12-11).
 *
 * The owner's words (2026-12-09): "In the institutions services and trade part of the designer mode there's needs to be
 * a search engine because that's over 300 items to choose from." The field stands above the section's three folds
 * (commit 2b). This commit holds it in view while a person works down a long list. jsdom lays nothing out
 * (tests/components/sectionSearch.test.jsx holds the field's words, its place in the order and what it filters), so
 * these arms measure boxes at 1440 x 900, Builder mode, a stand-in member (the e2e build's mock sign-in, no real
 * account):
 *   (1) HELD: with a long fold open (Available Services, every house expanded) and the page scrolled down through the
 *       section, at every step where the folds run on below the held field, the field is whole on screen, its top at
 *       the header's bottom, and a hit test at its centre reaches it;
 *   (2) IT LEAVES WITH ITS SECTION: at every step the field lies inside the section's box (so never over another
 *       section); no point of the header's band nor of the two floating scroll buttons is painted by the field; once
 *       the section has scrolled away the field is gone with it (at 1440 x 900 the page ends with the folds' last rows
 *       on screen, so this step is read at the same width in a window 300 high, where the page runs past the section);
 *   (3) NOTHING SHOWS THROUGH IT AND NOTHING IS LOST UNDER IT: the field's box is painted in the paper's own colour,
 *       and every hit test across it while rows pass under it reaches the field; a row reached by the keyboard, by Tab
 *       forward or by Shift+Tab backward, never comes to rest under the held field;
 *   (4) AT REST NOTHING MOVES: at scroll 0 every box of the section is where the base tree (44ea5f708) drew it, to the
 *       pixel (e2e/fixtures/createSearchHeldRest.json, recorded at the base by this file's own recorder,
 *       CREATE_SEARCH_HELD_RECORD=<path>), and the section's keyboard order is the same list;
 *   (5) ON A NARROW SCREEN NO FIELD IS DRAWN: at 620 (the phone form of the page, wide enough for Builder mode) the notice stands word for word; at 390 (RE-AIMED: PHONE VIEW 1,
 *       2d17f23a96) Builder mode itself is not drawn, so neither the notice nor the field is.
 * Desktop Chromium only: it sets its own viewports, the phone's included.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const FIELD = 'Search this section';
const SECTION = 'section[aria-labelledby="cr-constraints"]';
const REST_PIN = new URL('./fixtures/createSearchHeldRest.json', import.meta.url);
const PHONE_NOTICE = 'Open on a wider screen to force or exclude institutions, services and exports.';

const MEMBER = {
  user: { id: 'mock-search-held-e2e', email: 'held@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Wanderer',
  isFounder: false, needsVerification: false, emailNotifications: true,
};

async function frames(page, n = 2) {
  await page.evaluate((k) => new Promise((r) => {
    let i = 0; const f = () => (++i >= k ? r() : requestAnimationFrame(f)); requestAnimationFrame(f);
  }), n);
}

/** Wait until the route has replaced its loading fallback and the document has held its height. */
async function settle(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 20000 }).catch(() => {});
  await page.evaluate(async () => {
    await document.fonts.ready;
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    let last = -1; let stable = 0;
    for (let i = 0; i < 600 && stable < 10; i += 1) {
      await frame();
      const h = document.documentElement.scrollHeight;
      stable = h === last ? stable + 1 : 0; last = h;
    }
  });
}

/** Create, Builder mode, as a member, at the given size, at scroll 0. */
async function openDesigner(page, width, height) {
  await page.addInitScript((a) => {
    if (!sessionStorage.getItem('__held_init')) {
      sessionStorage.setItem('__held_init', '1');
      try { localStorage.clear(); } catch { /* none */ }
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* none */ }
    }
  }, MEMBER);
  await page.setViewportSize({ width, height });
  await page.goto('/create', { waitUntil: 'domcontentloaded' });
  await settle(page);
  // RE-AIMED (CURES BROWSER 1): the road the Guide gives (STRICT I 1): "press Builder mode on Forge, then Advanced" (the
  // owner's name "Builder mode", SITE-PAGE CREATE FIRST 6 unit 1); the first screen no longer draws an "Advanced" of its own
  await page.getByRole('button', { name: 'Builder mode', exact: true }).click({ timeout: 15000 });
  await page.getByRole('button', { name: 'Advanced', exact: true }).click({ timeout: 15000 });
  await settle(page);
  // every animation and transition run out (the form's entrance settles by a scale), so a box is read at rest
  await page.evaluate(() => Promise.race([
    Promise.all(document.getAnimations().map((a) => a.finished.catch(() => {}))),
    new Promise((r) => setTimeout(r, 5000)),
  ]));
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await frames(page, 4);
}

/** The header's band bottom (the sticky <header>, the shaft; the hang layer below it draws no box). */
const headerBottom = (page) => page.evaluate(() => document.querySelector('header[data-sf-arrow-header]').getBoundingClientRect().bottom);

/** Open Available Services and expand every house: the section's longest list. */
async function openLongFold(page) {
  await page.locator(`${SECTION} [data-section-id="services"] button[aria-expanded]`).first().click();
  await settle(page);
  await page.locator(`${SECTION} [data-section-id="services"]`).getByRole('button', { name: /Expand all/ }).first().click();
  await settle(page);
}

/** One step's boxes and hit tests, read in the page. */
function readStep() {
  const sec = document.querySelector('section[aria-labelledby="cr-constraints"]');
  const wrap = sec.querySelector('.cr-search');
  const folds = sec.querySelector('.cr-folds');
  const header = document.querySelector('header[data-sf-arrow-header]');
  const box = (el) => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right }; };
  const f = box(wrap); const s = box(sec); const fo = box(folds); const h = box(header);
  // every hit test across the field's box (a 5 x 3 grid inside it) reaches the field, where the point is on screen
  const lost = [];
  for (const fx of [0.02, 0.25, 0.5, 0.75, 0.98]) {
    for (const fy of [0.1, 0.5, 0.9]) {
      const x = f.left + (f.right - f.left) * fx; const y = f.top + (f.bottom - f.top) * fy;
      if (y < h.bottom || y > innerHeight) continue;
      const el = document.elementFromPoint(x, y);
      if (!el || !wrap.contains(el)) lost.push({ x: Math.round(x), y: Math.round(y), hit: el ? `${el.tagName}.${el.className}` : 'none' });
    }
  }
  // no point of the header's band, nor of the floating scroll buttons, is the field's
  const over = [];
  for (const fx of [0.02, 0.15, 0.3, 0.5, 0.7, 0.85, 0.98]) {
    const x = f.left + (f.right - f.left) * fx;
    for (const y of [h.top + 1, (h.top + h.bottom) / 2, h.bottom - 1]) {
      const el = document.elementFromPoint(x, y);
      if (el && wrap.contains(el)) over.push({ where: 'header', x: Math.round(x), y: Math.round(y) });
    }
  }
  for (const b of document.querySelectorAll('[aria-label="Scroll to top"], [aria-label="Scroll to bottom"]')) {
    const r = b.getBoundingClientRect();
    const el = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
    if (el && wrap.contains(el)) over.push({ where: b.getAttribute('aria-label') });
    if (r.left < f.right && r.right > f.left && r.top < f.bottom && r.bottom > f.top) over.push({ where: `${b.getAttribute('aria-label')} box` });
  }
  return { y: Math.round(scrollY), field: f, section: s, folds: fo, header: h, lost, over, vh: innerHeight };
}

test.describe('the one search held in view (Chromium, 1440)', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Desktop Chromium arms: they set their own viewports');
  test.setTimeout(180_000);
  test.use({ reducedMotion: 'reduce' });

  test('(1) (2) (3) held while the folds run on, inside its section, never over the header or the scroll buttons, nothing through it', async ({ page }) => {
    await openDesigner(page, 1440, 900);
    await openLongFold(page);
    const hb = await headerBottom(page);
    const span = await page.evaluate((sel) => {
      const r = document.querySelector(sel).getBoundingClientRect();
      return { top: r.top + scrollY, bottom: r.bottom + scrollY };
    }, SECTION);
    expect(span.bottom - span.top, 'the long fold is open: the section runs many screens').toBeGreaterThan(5000);
    const steps = [];
    for (let y = Math.max(0, span.top - 200); y <= span.bottom + 400; y += 233) {
      await page.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), y);
      await frames(page);
      steps.push(await page.evaluate(readStep));
    }
    // At 1440 x 900 the page ends with the folds' last rows still on screen, so the section cannot scroll away there:
    // the same width with a window 300 high lets the page run past the section's end.
    await page.setViewportSize({ width: 1440, height: 300 });
    await frames(page);
    for (const y of [span.bottom - 120, span.bottom - 60, span.bottom, span.bottom + 60, span.bottom + 200]) {
      await page.evaluate((t) => window.scrollTo({ top: t, behavior: 'instant' }), y);
      await frames(page);
      steps.push(await page.evaluate(readStep));
    }
    const outside = steps.filter((s) => s.field.top < s.section.top - 0.5 || s.field.bottom > s.section.bottom + 0.5);
    expect(outside.map((s) => s.y), '(2) the field never leaves its section\'s box').toEqual([]);
    expect(steps.flatMap((s) => s.over.map((o) => ({ y: s.y, ...o }))), '(2) never over the header or the scroll buttons').toEqual([]);
    const held = steps.filter((s) => s.folds.bottom > hb + (s.field.bottom - s.field.top) + 1 && s.folds.top < hb);
    expect(held.length, 'steps where the folds run on below the held field').toBeGreaterThan(15);
    const notHeld = held.filter((s) => Math.abs(s.field.top - hb) > 0.5 || s.field.bottom > s.vh);
    expect(notHeld.map((s) => ({ y: s.y, top: Math.round(s.field.top) })), `(1) the field held with its top at the header's bottom (${hb})`).toEqual([]);
    const after = steps.filter((s) => s.section.bottom < hb);
    expect(after.length, 'steps after the section has scrolled away').toBeGreaterThan(0);
    expect(after.filter((s) => s.field.bottom > hb + 0.5).map((s) => s.y), '(2) gone with its section').toEqual([]);
    expect(steps.flatMap((s) => s.lost.map((l) => ({ y: s.y, ...l }))), '(3) every hit test across the field reaches it').toEqual([]);
    const paint = await page.evaluate(() => {
      const wrap = document.querySelector('section[aria-labelledby="cr-constraints"] .cr-search');
      const probe = document.createElement('div');
      probe.style.background = 'var(--sem-page-bg)';
      wrap.parentElement.appendChild(probe);
      const paper = getComputedStyle(probe).backgroundColor; probe.remove();
      return { field: getComputedStyle(wrap).backgroundColor, paper };
    });
    expect(paint.field, '(3) the field stands on the paper\'s own colour').toBe(paint.paper);
  });

  test('(3) a row reached by the keyboard, forward or backward, never comes to rest under the held field', async ({ page }) => {
    await openDesigner(page, 1440, 900);
    await openLongFold(page);
    const hb = await headerBottom(page);
    const field = page.getByRole('textbox', { name: FIELD });
    const under = async (dir) => page.evaluate(({ top, d }) => {
      const wrap = document.querySelector('section[aria-labelledby="cr-constraints"] .cr-search');
      const a = document.activeElement; if (!a || wrap.contains(a)) return null;
      const f = wrap.getBoundingClientRect(); const r = a.getBoundingClientRect();
      const heldNow = Math.abs(f.top - top) <= 0.5;
      // hidden under the held field: the row's box lies (in part) in the band the field covers
      return heldNow && r.top < f.bottom - 0.5 && r.bottom > f.top
        ? { d, name: (a.getAttribute('aria-label') || a.textContent || a.tagName).trim().slice(0, 40), top: Math.round(r.top), fieldBottom: Math.round(f.bottom) }
        : null;
    }, { top: hb, d: dir });
    const hidden = [];
    // forward: from the field down through the long list
    await field.focus();
    for (let i = 0; i < 80; i += 1) { await page.keyboard.press('Tab'); await frames(page); const u = await under('Tab'); if (u) hidden.push(u); }
    // backward: from deep in the list, back up
    await page.evaluate(() => {
      const rows = [...document.querySelectorAll('section[aria-labelledby="cr-constraints"] [data-section-id="services"] button')];
      rows[Math.floor(rows.length * 0.6)].focus();
    });
    await frames(page);
    for (let i = 0; i < 80; i += 1) { await page.keyboard.press('Shift+Tab'); await frames(page); const u = await under('Shift+Tab'); if (u) hidden.push(u); }
    expect(hidden, '(3) no row at rest under the held field').toEqual([]);
  });

  test('(4) at rest every box of the section is where the base drew it, and the keyboard order is the same', async ({ page }) => {
    await openDesigner(page, 1440, 900);
    const rest = await page.evaluate((sel) => {
      const sec = document.querySelector(sel);
      const r2 = (v) => Math.round(v * 100) / 100;
      const boxes = [...sec.querySelectorAll('*')].map((el) => {
        const r = el.getBoundingClientRect();
        return `${el.tagName.toLowerCase()}${el.className && typeof el.className === 'string' ? `.${el.className.trim().split(/\s+/).join('.')}` : ''} ${r2(r.left)} ${r2(r.top)} ${r2(r.width)} ${r2(r.height)}`;
      });
      const s = sec.getBoundingClientRect();
      const tab = [...sec.querySelectorAll('a[href], button, input, select, textarea, [tabindex]')]
        .filter((el) => !el.disabled && el.tabIndex >= 0)
        .map((el) => `${el.tagName.toLowerCase()} ${el.tabIndex} ${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 60)}`);
      return { section: `${r2(s.left)} ${r2(s.top)} ${r2(s.width)} ${r2(s.height)}`, boxes, tab, scrollY };
    }, SECTION);
    expect(rest.scrollY).toBe(0);
    if (process.env.CREATE_SEARCH_HELD_RECORD) {
      writeFileSync(process.env.CREATE_SEARCH_HELD_RECORD, `${JSON.stringify(rest, null, 1)}\n`);
      return;
    }
    // The pin is taken again on 2026-12-25: the text and the headings grow with the paper (THE LAW OF SPACE, siteGrammar.css), so the section
    // stands a little lower and is a little taller; the names, their order and the keyboard's are as they were.
    const pin = JSON.parse(readFileSync(REST_PIN, 'utf8'));
    expect(rest.section, '(4) the section\'s box').toBe(pin.section);
    // RE-AIMED (RUN 13, 2026-12-23): one machine draws a word's width whole, another to a part of a pixel. A left or a width the pin holds with a part
    // of a pixel comes from words and may differ by 1.5 px; every whole one, every top, every height, the names and their order stay exact.
    const cut = (row) => { const w = row.split(' '); return { name: w.slice(0, -4).join(' '), n: w.slice(-4).map(Number) }; };
    const asPinned = (row, i) => {
      if (pin.boxes[i] === undefined) return row;
      const [got, held] = [cut(row), cut(pin.boxes[i])];
      const n = got.n.map((v, k) => (k % 2 === 0 && !Number.isInteger(held.n[k]) && Math.abs(v - held.n[k]) <= 1.5 ? held.n[k] : v));
      return `${got.name} ${n.join(' ')}`;
    };
    expect(rest.boxes.map(asPinned), '(4) every box of the section, to the pixel').toEqual(pin.boxes);
    expect(rest.tab, '(4) the keyboard order').toEqual(pin.tab);
    expect(rest.tab.filter((t) => Number(t.split(' ')[1]) > 0), 'no positive tabindex').toEqual([]);
  });

  test('(5) on a narrow screen the notice stands word for word and no field is drawn; on a phone no Builder mode either', async ({ page }) => {
    await openDesigner(page, 620, 900);
    const gate = page.locator('[data-testid="deep-constraints-mobile-gate"]');
    await expect(gate).toBeVisible();
    expect((await gate.textContent()).trim()).toBe(PHONE_NOTICE);
    await expect(page.getByRole('textbox', { name: FIELD })).toHaveCount(0);
    // at a phone's width the first screen keeps its sizes and its one button, and no way into Builder mode
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/create', { waitUntil: 'domcontentloaded' });
    await settle(page);
    await expect(page.getByRole('button', { name: /^Forge a town/ }), 'positive control: the first screen stands').toBeVisible();
    await expect(page.getByRole('button', { name: 'Builder mode' })).toHaveCount(0);
    await expect(gate).toHaveCount(0);
    await expect(page.getByRole('textbox', { name: FIELD })).toHaveCount(0);
  });
});
