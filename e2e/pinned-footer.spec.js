/**
 * e2e/pinned-footer.spec.js: THE PINNED FOOTER'S GEOMETRY, in a real layout engine.
 *
 * The owner's orders (2026-09-16), against a 2000x1093 screenshot of the landing:
 * "The footer is missing on the landing page. When we scroll, the header/ribbon
 * remains sticky. The footer should be the same way on every page. Do you see that
 * gap where the shaded region breaks? Underneath that should be the footer, as
 * plain as day." And: "On the footer, keep it the same." Then the follow-up: only the
 * links row (Pricing | Feedback & support | Terms | Privacy | About) floats at the
 * viewport bottom; "only when a user scrolls all the way to the bottom does it show
 * the rest of the footer, including the logo".
 *
 * THE BAND is the footer's top edge down to the top of the row after the links row
 * (--sf-footer-inset); THE TUCK is the rest (--sf-footer-tuck), hung below the
 * viewport edge by a negative sticky bottom offset.
 *
 * jsdom cannot see any of this (tests/components/pinnedFooter.test.jsx pins the
 * style contract), so these arms measure boxes:
 *   1. at scroll 0 the landing shows the links row whole, the home button starts at or
 *      below the viewport bottom, the visible band equals the inset, and the hero's
 *      dark band ends at the band's top edge, at the owner's viewport and two more
 *      (1280 and the 1024 switch); at maximum scroll the home button and the
 *      copyright line are fully inside the viewport;
 *   2. every route carries one footer row, shows only the band at scroll 0 and the
 *      whole footer at maximum scroll;
 *   3. the scroll-button stack (the owner's square arrow) and the Realm map shell end
 *      above the band;
 *   4. keyboard: focus in main never lands under the band (WCAG 2.2 SC 2.4.11), and below
 *      1024 px a nearest-aligned scroll stops above the bottom bar; Tab to
 *      the tucked home button reveals the whole footer without scrolling; focusing a
 *      footer link mid-page never scrolls the document; a MOUSE press on the home
 *      button does not hold the footer open;
 *   5. print lays the footer back into the flow;
 *   5b. (the painted arrow, 2026-09-16) the footer pins only where the full arrow shows,
 *      1024 px and up: from 640 to 1023 px the bottom bar holds the bottom edge, the footer
 *      lies in the flow, and the landing hero ends at the bar;
 *   6. phones keep the in-flow footer, with no inset and no tuck, and the landing's
 *      Terms link clears the fixed bottom nav at the end of the page and is actually
 *      painted there, not under the landing's fixed film (LD-3's deferred pin);
 *   7. the generation reveal's layer (PipelineReveal: fixed, inset 0, its z-index read
 *      from source) covers the in-flow phone footer, as it covered the unpositioned
 *      footer before, while on desktop the pinned band shows over it the way the header
 *      does (a recorded, vetoable call).
 *
 * PAINT PROBES lift pointer-events for the duration of one hit-test: the film is
 * pointer-events: none, so a plain elementFromPoint skips it and reports whatever
 * is underneath, which is exactly how a covered footer once read as visible.
 *
 * Desktop Chromium only: it sets its own viewports, including the phone one.
 *
 * The footer's pages are links (site defects B, P13, fbb6dbad8): every locator of a page item
 * (Pricing, Terms, Privacy) seeks `a[href]` in the Footer nav; Feedback & support alone stays a
 * button (JOIN-REDS 4, 2026-12-08; what each case holds is unchanged).
 */

import { readdirSync, readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';
import { DOOR, openDoors } from './support/openDoors.js';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Desktop Chromium suite: it sets its own viewports');

/** Sub-pixel slack for comparisons between independently rounded boxes. */
const EPS = 1;

/** In-page helper source: the topmost PAINTED element at a point (see PAINT PROBES). */
const PAINTED_AT = `(x, y) => {
  const probe = document.createElement('style');
  probe.textContent = '*{pointer-events:auto!important}';
  document.head.appendChild(probe);
  const el = document.elementFromPoint(x, y);
  probe.remove();
  return el;
}`;

async function freshPage(page) {
  await page.addInitScript(() => {
    try { localStorage.clear(); } catch { /* sandboxed storage */ }
    try { sessionStorage.clear(); } catch { /* sandboxed storage */ }
  });
}

/**
 * Wait until the view's own content has replaced the lazy-route fallback and the document has
 * stopped growing. The shell and its footer render BEFORE the view's chunk arrives (the
 * .app-route-main floor keeps the footer below the fold meanwhile), so a scroll to the end taken
 * while the fallback shows lands on a page that grows underneath it once the chunk lands. On a
 * cold CI dev server the Terms chunk arrived between the scroll and the measurement: the document
 * went from 1,093 to 4,158 px, the scroll stayed at 281, and the footer was about 3,000 px below
 * the viewport (CI job 105119662237; reproduced locally by delaying the chunk).
 */
async function settleRoute(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
  await page.evaluate(() => new Promise((resolve) => {
    let last = -1;
    let stable = 0;
    let frames = 0;
    const tick = () => {
      const height = document.documentElement.scrollHeight;
      stable = height === last ? stable + 1 : 0;
      last = height;
      frames += 1;
      if (stable >= 5 || frames > 600) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }));
}

/** Scroll to the true end of the settled page, re-scrolling if the end moved. */
async function scrollToEnd(page) {
  await settleRoute(page);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const atEnd = await page.evaluate(() => new Promise((resolve) => {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const root = document.documentElement;
        resolve(window.scrollY + window.innerHeight >= root.scrollHeight - 1);
      }));
    }));
    if (atEnd) return;
  }
  throw new Error('scrollToEnd: the page did not stay scrolled to its end');
}

/** Wait until the view has loaded, the shell has measured its chrome (the band and the tuck) and layout has settled. */
async function settleChrome(page, { pinned = true } = {}) {
  await page.waitForSelector('footer [data-testid="legal-ribbon-row"]');
  await page.evaluate(() => document.fonts.ready);
  await settleRoute(page);
  if (pinned) {
    await page.waitForFunction(() => {
      const root = document.documentElement.style;
      const footer = document.querySelector('footer');
      const next = footer && footer.querySelector('[data-sf-footer-links] + *');
      if (!next) return false;
      const f = footer.getBoundingClientRect();
      const band = Math.floor(next.getBoundingClientRect().top - f.top);
      return root.getPropertyValue('--sf-footer-inset') === `${band}px` && band > 0
        && parseFloat(root.getPropertyValue('--sf-footer-tuck')) > 0;
    });
  }
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

/** The footer's box, its rows, and the chrome variables, in viewport coordinates. */
async function footerBox(page) {
  return page.evaluate(() => {
    const footer = document.querySelector('footer');
    const r = footer.getBoundingClientRect();
    const nav = footer.querySelector('nav[aria-label="Footer"]').getBoundingClientRect();
    const home = footer.querySelector('button[aria-label="SettlementForge home"]').getBoundingClientRect();
    const copy = [...footer.querySelectorAll('span')].find((el) => /Simulated from constraints\./.test(el.textContent));
    const c = copy.parentElement.getBoundingClientRect();
    const root = document.documentElement.style;
    return {
      top: r.top, bottom: r.bottom, height: r.height, innerHeight: window.innerHeight, scrollY: window.scrollY,
      maxScroll: document.documentElement.scrollHeight - window.innerHeight,
      navTop: nav.top, navBottom: nav.bottom, homeTop: home.top, homeBottom: home.bottom,
      copyTop: c.top, copyBottom: c.bottom,
      inset: parseFloat(root.getPropertyValue('--sf-footer-inset')),
      tuck: parseFloat(root.getPropertyValue('--sf-footer-tuck')),
    };
  });
}

/** At scroll 0 (or anywhere short of the last `tuck` px): only the band shows. */
function expectBandOnly(f) {
  expect(f.navTop, 'the links row is inside the viewport').toBeGreaterThanOrEqual(0);
  expect(f.navBottom, 'the links row is whole').toBeLessThanOrEqual(f.innerHeight);
  expect(f.homeTop, 'the home button hangs below the viewport edge').toBeGreaterThanOrEqual(f.innerHeight);
  expect(Math.abs((f.innerHeight - f.top) - f.inset), 'the visible band equals --sf-footer-inset').toBeLessThanOrEqual(EPS);
  expect(Math.abs((f.bottom - f.innerHeight) - f.tuck), 'the tucked part equals --sf-footer-tuck').toBeLessThanOrEqual(EPS);
}

/** At maximum scroll: the whole footer is inside the viewport. */
function expectWholeFooter(f) {
  expect(f.scrollY, 'presence control: at maximum scroll').toBeGreaterThanOrEqual(f.maxScroll - 1);
  expect(f.homeTop).toBeGreaterThanOrEqual(0);
  expect(f.homeBottom, 'the home button is fully inside the viewport').toBeLessThanOrEqual(f.innerHeight + EPS);
  expect(f.copyBottom, 'the copyright line is fully inside the viewport').toBeLessThanOrEqual(f.innerHeight + EPS);
  expect(f.bottom, 'the footer rests on the viewport bottom').toBeLessThanOrEqual(f.innerHeight + EPS);
}

async function scrollToY(page, y) {
  if (y === 'max') {
    await scrollToEnd(page);
    return;
  }
  await page.evaluate((target) => window.scrollTo({ top: target, behavior: 'instant' }), y);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

async function raf(page) {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
}

test.describe('the landing: the dark band ends where the floating links band begins', () => {
  for (const [width, height] of [[2000, 1093], [1280, 800], [1024, 768]]) {
    test(`at ${width}x${height}: only the links band at scroll 0, the whole footer at the end`, async ({ page }) => {
      await freshPage(page);
      await page.setViewportSize({ width, height });
      await page.goto('/home', { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('section[aria-labelledby="sf-hero-title"]');
      await page.waitForSelector('#closer', { state: 'attached' });
      await settleChrome(page);

      const m = await page.evaluate((paintedAtSrc) => {
        const paintedAt = new Function(`return (${paintedAtSrc})`)();
        const hero = document.querySelector('section[aria-labelledby="sf-hero-title"]');
        const cue = hero.querySelector('a[href="#forge"]');
        const footer = document.querySelector('footer');
        const f = footer.getBoundingClientRect();
        const h = hero.getBoundingClientRect();
        const probe = paintedAt(Math.floor(window.innerWidth / 2), Math.floor(f.top) - 2);
        const terms = [...footer.querySelectorAll('nav[aria-label="Footer"] a[href]')].find((b) => b.textContent.trim() === 'Terms');
        const t = terms.getBoundingClientRect();
        const termsHit = paintedAt(t.left + t.width / 2, t.top + t.height / 2);
        return {
          scrollY: window.scrollY,
          footerTop: f.top,
          heroBottom: h.bottom,
          cueBottom: cue.getBoundingClientRect().bottom,
          probeInHero: !!probe && hero.contains(probe),
          termsPainted: !!termsHit && terms.contains(termsHit),
          footerPosition: getComputedStyle(footer).position,
          rows: document.querySelectorAll('[data-testid="legal-ribbon-row"]').length,
        };
      }, PAINTED_AT);
      expect(m.scrollY).toBe(0);
      expect(m.footerPosition).toBe('sticky');
      expect(m.rows, 'one footer row on the landing').toBe(1);
      const top = await footerBox(page);
      expectBandOnly(top);
      // The hero reaches the band (no strip of film between them) and stops at it.
      expect(m.heroBottom, 'no gap between the dark band and the links band').toBeGreaterThanOrEqual(m.footerTop - 0.01);
      expect(m.heroBottom - m.footerTop, 'the hero ends at the band top edge').toBeLessThanOrEqual(2);
      expect(m.probeInHero, 'directly above the band is the hero, not the film').toBe(true);
      expect(m.termsPainted, 'the footer\'s Terms link is painted on top, "plain as day"').toBe(true);
      expect(m.cueBottom, 'FOLLOW THE ROAD stays above the band').toBeLessThanOrEqual(m.footerTop + EPS);

      await scrollToY(page, 'max');
      expectWholeFooter(await footerBox(page));
    });
  }

  test('at 800x900 (below the 1024 switch) the footer lies in the flow and the hero ends at the bottom bar', async ({ page }) => {
    await freshPage(page);
    await page.setViewportSize({ width: 800, height: 900 });
    await page.goto('/home', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('section[aria-labelledby="sf-hero-title"]');
    await page.waitForSelector('#closer', { state: 'attached' });
    await settleChrome(page, { pinned: false });
    const m = await page.evaluate(() => {
      const hero = document.querySelector('section[aria-labelledby="sf-hero-title"]').getBoundingClientRect();
      const bar = [...document.querySelectorAll('.parchment-bg > nav')].find((d) => getComputedStyle(d).position === 'fixed');
      const root = document.documentElement.style;
      return {
        footerPosition: getComputedStyle(document.querySelector('footer')).position,
        inset: root.getPropertyValue('--sf-footer-inset'),
        tuck: root.getPropertyValue('--sf-footer-tuck'),
        heroTop: hero.top,
        heroBottom: hero.bottom,
        barTop: bar ? bar.getBoundingClientRect().top : null,
      };
    });
    expect(m.footerPosition).toBe('relative');
    expect([m.inset, m.tuck]).toEqual(['0px', '0px']);
    expect(m.barTop, 'presence control: the bottom bar shows at 800').not.toBeNull();
    expect(m.heroTop, 'the hero starts under the transparent painted header').toBeLessThanOrEqual(EPS);
    expect(Math.abs(m.heroBottom - m.barTop), 'the hero ends at the bottom bar').toBeLessThanOrEqual(2);

    await scrollToY(page, 'max');
    const end = await page.evaluate(() => {
      const bar = [...document.querySelectorAll('.parchment-bg > nav')].find((d) => getComputedStyle(d).position === 'fixed');
      return { footerBottom: document.querySelector('footer').getBoundingClientRect().bottom, barTop: bar.getBoundingClientRect().top };
    });
    expect(end.footerBottom, 'at the end of the page the footer clears the bar').toBeLessThanOrEqual(end.barTop + EPS);
  });

  test('the scroll-button stack sits above the footer', async ({ page }) => {
    await freshPage(page);
    await page.setViewportSize({ width: 2000, height: 1093 });
    await page.goto('/home', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('#closer', { state: 'attached' });
    await settleChrome(page);
    await scrollToY(page, 900);
    const up = page.getByRole('button', { name: 'Scroll to top' });
    const down = page.getByRole('button', { name: 'Scroll to bottom' });
    await expect(up).toBeVisible();
    await expect(down).toBeVisible();
    const f = await footerBox(page);
    const downBox = await down.boundingBox();
    expect(downBox.y + downBox.height, 'the down arrow clears the footer').toBeLessThanOrEqual(f.top + EPS);
  });
});

test.describe('every route: one row, the band alone at scroll 0, the whole footer at the end', () => {
  for (const path of ['/compendium', '/pricing', '/terms', '/signin', '/realm', '/create']) {
    test(`${path} at 1280x800`, async ({ page }) => {
      await freshPage(page);
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction(() => {
        const main = document.querySelector('main#main-content');
        return main && main.textContent.trim().length > 0 && !/^Loading/i.test(main.textContent.trim());
      });
      await settleChrome(page);

      const rows = await page.locator('[data-testid="legal-ribbon-row"]').count();
      expect(rows).toBe(1);
      await scrollToY(page, 0);
      expectBandOnly(await footerBox(page));

      await scrollToY(page, 'max');
      const f = await footerBox(page);
      expectWholeFooter(f);
      const mainBottom = await page.evaluate(() => document.querySelector('main#main-content').getBoundingClientRect().bottom);
      expect(mainBottom, 'at the end of the page nothing of main is under the footer').toBeLessThanOrEqual(f.top + EPS);
    });
  }

  test('/realm: the map shell ends above the band at the owner\'s viewport', async ({ page }) => {
    // The map shell stands behind the Realm's door (src/lib/underDevelopment.js): this arm
    // opens that one door for its own page (e2e/support/openDoors.js). The every-route row
    // above names no door and measures /realm as a visitor meets it, the door closed.
    await openDoors(page, [DOOR.REALM]);
    await freshPage(page);
    await page.setViewportSize({ width: 2000, height: 1093 });
    await page.goto('/realm', { waitUntil: 'domcontentloaded' });
    // The shell's inline height is the calc WorldMap.jsx writes (the painted arrow's clear
    // length, 66 px of padding and air, the bottom bar and the footer's band).
    const shell = page.locator('main [style*="100vh - var(--sf-arrow-clear"]').first();
    await shell.waitFor({ state: 'attached' });
    await settleChrome(page);
    await scrollToY(page, 0);
    const f = await footerBox(page);
    const box = await shell.boundingBox();
    expect(box.y + box.height, 'the map, legend and inspector end above the band').toBeLessThanOrEqual(f.top + EPS);
    expectBandOnly(f);
  });
});

test('keyboard focus is never obscured by the footer (WCAG 2.2 SC 2.4.11)', async ({ page }) => {
  await freshPage(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#closer', { state: 'attached' });
  await settleChrome(page);
  await scrollToY(page, 0);

  let belowFoldChecked = 0;
  const offenders = [];
  for (let i = 0; i < 40 && belowFoldChecked < 3; i += 1) {
    await page.keyboard.press('Tab');
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    const s = await page.evaluate(() => {
      const el = document.activeElement;
      const main = document.querySelector('main#main-content');
      if (!el || !main || !main.contains(el) || el === main) return null;
      const r = el.getBoundingClientRect();
      const f = document.querySelector('footer').getBoundingClientRect();
      return { label: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 40), bottom: r.bottom, footerTop: f.top, scrollY: window.scrollY };
    });
    if (!s) continue;
    if (s.scrollY > 0) belowFoldChecked += 1;
    if (s.bottom > s.footerTop + EPS) offenders.push(s);
  }
  expect(belowFoldChecked, 'presence control: focus travelled below the first viewport').toBeGreaterThan(0);
  expect(offenders).toEqual([]);
});

// Chromium's own Tab path scrolls a newly focused control well clear of the edge, so
// the arm above passes with or without the root's scroll-padding-bottom (measured).
// A NEAREST-aligned scroll is the path that reads the padding: it is what
// scrollIntoView({ block: 'nearest' }) callers get and the alignment other engines
// use for focus, so this arm is the one that proves the rule is live.
test('a nearest-aligned scroll stops above the footer (the root scroll-padding-bottom)', async ({ page }) => {
  await freshPage(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#closer', { state: 'attached' });
  await settleChrome(page);
  await scrollToY(page, 0);
  const m = await page.evaluate(async () => {
    const target = document.querySelector('#forge button');
    const before = target.getBoundingClientRect();
    target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const after = target.getBoundingClientRect();
    const footer = document.querySelector('footer').getBoundingClientRect();
    return { startedBelowFold: before.top > window.innerHeight, scrollY: window.scrollY, bottom: after.bottom, footerTop: footer.top };
  });
  expect(m.startedBelowFold, 'presence control: the target began below the first viewport').toBe(true);
  expect(m.scrollY).toBeGreaterThan(0);
  expect(m.bottom, 'the control lands above the footer, not under it').toBeLessThanOrEqual(m.footerTop + EPS);
});

// Below 1024 px the fixed bottom bar holds the bottom edge and the band is 0px, so the same
// root rule counts the bar instead (--sf-bottom-nav-h); without it a nearest-aligned scroll
// stopped at the viewport's bottom edge, under the bar (the review's finding, 2026-09-17).
test('below 1024 px a nearest-aligned scroll stops above the bottom bar (the same root rule)', async ({ page }) => {
  await freshPage(page);
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#closer', { state: 'attached' });
  await settleChrome(page, { pinned: false });
  await scrollToY(page, 0);
  const m = await page.evaluate(async () => {
    const bar = [...document.querySelectorAll('.parchment-bg > nav')].find((d) => getComputedStyle(d).position === 'fixed');
    const target = document.querySelector('#forge button');
    const before = target.getBoundingClientRect();
    target.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const after = target.getBoundingClientRect();
    return {
      startedBelowFold: before.top > window.innerHeight,
      scrollY: window.scrollY,
      bottom: after.bottom,
      barTop: bar ? bar.getBoundingClientRect().top : null,
      padding: getComputedStyle(document.documentElement).scrollPaddingBottom,
    };
  });
  expect(m.barTop, 'presence control: the bottom bar shows at 800').not.toBeNull();
  expect(m.startedBelowFold, 'presence control: the target began below the first viewport').toBe(true);
  expect(m.scrollY).toBeGreaterThan(0);
  expect(m.bottom, 'the control lands above the bar, not under it').toBeLessThanOrEqual(m.barTop + EPS);
  expect(m.padding, 'the root padding is the bar as rendered').toBe('45px');
});

test('Tab to the tucked home button reveals the whole footer without scrolling, and Shift+Tab tucks it again', async ({ page }) => {
  await freshPage(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#closer', { state: 'attached' });
  await settleChrome(page);
  await scrollToY(page, 0);

  // ⚠ 'About' LEFT THE FOOTER ROW (the owner, ODQ §934.26 addendum: a destination the
  // primary nav already shows is not drawn twice). Privacy is the band link this arm
  // now focuses; nothing else about the reveal it measures changes.
  await page.locator('footer nav[aria-label="Footer"] a[href]', { hasText: 'Privacy' }).focus();
  await raf(page);
  const before = await footerBox(page);
  expect(before.scrollY, 'focusing a band link does not scroll').toBe(0);
  expectBandOnly(before);

  // ⛔ WALKED TO BY IDENTITY, NEVER BY A COUNTED NUMBER OF TABS. This pressed Tab exactly
  // ONCE, on the belief that Privacy was the last control in the band. It has not been
  // since the two orphan routes joined the row (87755aeea, 2026-09-18: /about/guide and
  // /roadmap had no inbound link anywhere outside lib/routes.js), so one Tab lands on
  // "Guide" — a ghost Button with no aria-label — and the arm reddened in CI on
  // `label: null`. The band's membership is a LIVE PREDICATE (`footerLinks` in
  // components/footer/LegalRibbonRow.jsx hides a link the primary nav already draws at
  // this width), so any Tab count here is a literal of something the product derives.
  // The walk is BOUNDED, so a home button that never takes focus still reds; and the
  // footer is re-measured at every intermediate stop, because a band link that revealed
  // the footer early would make the `open` measurement below meaningless.
  const HOME_LABEL = 'SettlementForge home';
  /** Six band links today; the bound is generous and finite, never a "keep going". */
  const MAX_TABS = 12;
  let tabs = 0;
  let focused = null;
  while (tabs < MAX_TABS) {
    await page.keyboard.press('Tab');
    tabs += 1;
    await raf(page);
    focused = await page.evaluate(() => ({
      label: document.activeElement.getAttribute('aria-label'),
      visible: document.activeElement.matches(':focus-visible'),
    }));
    if (focused.label === HOME_LABEL) break;
    expectBandOnly(await footerBox(page));
  }
  expect(
    focused,
    `presence control: keyboard focus is on the home button (reached after ${tabs} Tab press(es); `
    + `the bound is ${MAX_TABS})`,
  ).toEqual({ label: HOME_LABEL, visible: true });
  const open = await footerBox(page);
  expect(open.scrollY, 'the reveal moves the footer, not the page').toBe(0);
  expect(open.homeTop, 'the home button is inside the viewport').toBeGreaterThanOrEqual(0);
  expect(open.homeBottom, 'the home button is fully inside the viewport').toBeLessThanOrEqual(open.innerHeight + EPS);
  expect(open.copyBottom, 'the whole footer shows').toBeLessThanOrEqual(open.innerHeight + EPS);

  await page.keyboard.press('Shift+Tab');
  await raf(page);
  const back = await footerBox(page);
  expect(back.scrollY).toBe(0);
  expectBandOnly(back);
});

// The root scroll-padding-bottom counts the band as "obscured", and no scroll can move a
// sticky footer, so without the footer controls' matching scroll-margin every focus on a
// footer link mid-page scrolled the document by about half a viewport (measured: about
// 405 px per Tab at 1280x800) and left the link exactly where it was.
test('focusing footer controls mid-page never scrolls the document', async ({ page }) => {
  await freshPage(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#closer', { state: 'attached' });
  await settleChrome(page);
  await scrollToY(page, 2000);

  await page.locator('footer nav[aria-label="Footer"] a[href]', { hasText: 'Pricing' }).evaluate((el) => el.focus());
  await raf(page);
  const seen = [];
  const record = async () => seen.push(await page.evaluate(() => ({
    active: (document.activeElement.getAttribute('aria-label') || document.activeElement.textContent).trim(),
    scrollY: window.scrollY,
  })));
  await record();
  for (let i = 0; i < 5; i += 1) {
    await page.keyboard.press('Tab');
    await raf(page);
    await record();
  }
  // ⚠ RE-DERIVED, AND THE OLD LIST WAS ALREADY STALE. It named About (which left the row
  // under ODQ §934.26's addendum) and omitted Guide and Roadmap, which joined it on
  // 2026-09-18 — so after five Tabs from Pricing the focus had not reached the home
  // button for some time. The row today is Pricing · Feedback & support · Terms ·
  // Privacy · Guide · Roadmap; five Tabs from the first therefore end on Roadmap, and
  // what this arm measures — that focusing a band control never scrolls — is unchanged.
  expect(seen.map((s) => s.active), 'presence control: focus walked the whole footer')
    .toEqual(['Pricing', 'Feedback & support', 'Terms', 'Privacy', 'Guide', 'Roadmap']);
  expect(seen.map((s) => s.scrollY)).toEqual([2000, 2000, 2000, 2000, 2000, 2000]);
});

test('a mouse press on the home button does not hold the footer open (keyed on :focus-visible)', async ({ page }) => {
  await freshPage(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('#closer', { state: 'attached' });
  await settleChrome(page);
  await scrollToY(page, 'max');

  // Press on the home button and release elsewhere: focus lands there by mouse, no click.
  const home = page.locator('footer button[aria-label="SettlementForge home"]');
  const box = await home.boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(8, 300);
  await page.mouse.up();
  const focus = await page.evaluate(() => ({
    label: document.activeElement.getAttribute('aria-label'),
    visible: document.activeElement.matches(':focus-visible'),
  }));
  expect(focus, 'presence control: the home button has focus, by mouse').toEqual({ label: 'SettlementForge home', visible: false });

  await scrollToY(page, 0);
  expectBandOnly(await footerBox(page));
});

test('print lays the footer back into the flow', async ({ page }) => {
  await freshPage(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/terms', { waitUntil: 'domcontentloaded' });
  await settleChrome(page);
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('footer')).position)).toBe('sticky');
  await page.emulateMedia({ media: 'print' });
  expect(await page.evaluate(() => getComputedStyle(document.querySelector('footer')).position)).toBe('static');
});

test('phones keep the in-flow footer, and the landing Terms link clears the bottom nav', async ({ page }) => {
  await freshPage(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/home', { waitUntil: 'domcontentloaded' });
  // ⚠ THE SETTLE MOVED (ODQ §934.27): at phone width the landing's below-fold chunk is
  // NOT MOUNTED, so #closer never attaches and this wait would time out on a page doing
  // exactly what the owner ordered. The hero is the whole landing here and it is the
  // eager part, so it is what settles. The footer is App chrome rather than below-fold
  // content, so it still renders — which is what the rest of this arm measures.
  await page.waitForSelector('section.sf-landing-hero', { state: 'attached' });
  await settleChrome(page, { pinned: false });

  const state = await page.evaluate(() => ({
    position: getComputedStyle(document.querySelector('footer')).position,
    zIndex: getComputedStyle(document.querySelector('footer')).zIndex,
    bottom: getComputedStyle(document.querySelector('footer')).bottom,
    inset: document.documentElement.style.getPropertyValue('--sf-footer-inset'),
    tuck: document.documentElement.style.getPropertyValue('--sf-footer-tuck'),
    rows: document.querySelectorAll('[data-testid="legal-ribbon-row"]').length,
  }));
  // In the flow (never sticky on phones), on a low layer (z 2) so the landing's fixed
  // film (z 0) and its z-1 roots cannot paint over it, and nothing else changes order.
  expect(state.position).toBe('relative');
  expect(state.zIndex).toBe('2');
  expect(state.inset).toBe('0px');
  expect(state.tuck, 'nothing is tucked on phones').toBe('0px');
  expect(state.bottom, 'a zero offset: no geometry moves').toBe('0px');
  expect(state.rows).toBe(1);

  await scrollToY(page, 'max');
  const geo = await page.evaluate((paintedAtSrc) => {
    const paintedAt = new Function(`return (${paintedAtSrc})`)();
    const nav = [...document.querySelectorAll('.parchment-bg > nav')].find((d) => getComputedStyle(d).position === 'fixed');
    const terms = [...document.querySelectorAll('footer nav[aria-label="Footer"] a[href]')].find((b) => b.textContent.trim() === 'Terms');
    const r = terms ? terms.getBoundingClientRect() : null;
    // What is actually PAINTED at the link's centre: the landing's film backdrop is a
    // fixed layer, so a footer that sits under it is in the right place and still
    // invisible. Rectangles alone passed on exactly that defect (see PAINT PROBES).
    const hit = r ? paintedAt(r.left + r.width / 2, r.top + r.height / 2) : null;
    return {
      navTop: nav ? nav.getBoundingClientRect().top : null,
      termsTop: r ? r.top : null,
      termsBottom: r ? r.bottom : null,
      termsPainted: !!(hit && terms && terms.contains(hit)),
    };
  }, PAINTED_AT);
  expect(geo.navTop, 'presence control: the fixed mobile nav rendered').not.toBeNull();
  expect(geo.termsBottom, 'presence control: the footer Terms link rendered').not.toBeNull();
  expect(geo.termsTop, 'the Terms link is inside the viewport at the end of the page').toBeGreaterThanOrEqual(0);
  expect(geo.termsBottom).toBeLessThanOrEqual(geo.navTop + EPS);
  expect(geo.termsPainted, 'the Terms link is the topmost thing at its own centre (not under the film)').toBe(true);
});

/** PipelineReveal's own layer, read from its source so the stand-in cannot drift from it. */
function revealLayerZ() {
  const src = readFileSync(new URL('../src/components/generate/PipelineReveal.jsx', import.meta.url), 'utf8');
  const m = src.match(/position: 'fixed', inset: 0, zIndex: (\d+)/);
  if (!m) throw new Error('PipelineReveal no longer declares its fixed full-viewport layer; re-anchor this probe');
  return Number(m[1]);
}

/**
 * Mount a stand-in for the generation reveal where GenerateWizard mounts the real one
 * (inside <main>, which forms no stacking context), then report what is PAINTED at the
 * footer's Terms link. Generating for real would add a worker run and a feature flag to
 * a stacking question the layer's three declarations answer.
 */
async function paintedOverRevealAtTerms(page, z) {
  return page.evaluate(({ paintedAtSrc, zIndex }) => {
    const paintedAt = new Function(`return (${paintedAtSrc})`)();
    const reveal = document.createElement('div');
    reveal.setAttribute('data-probe', 'reveal-stand-in');
    Object.assign(reveal.style, { position: 'fixed', inset: '0', zIndex: String(zIndex), background: '#000' });
    document.querySelector('main#main-content').appendChild(reveal);
    const terms = [...document.querySelectorAll('footer nav[aria-label="Footer"] a[href]')].find((b) => b.textContent.trim() === 'Terms');
    const r = terms.getBoundingClientRect();
    const inView = r.top >= 0 && r.bottom <= window.innerHeight;
    const hit = paintedAt(r.left + r.width / 2, r.top + r.height / 2);
    const out = { inView, reveal: hit === reveal, terms: !!hit && terms.contains(hit) };
    reveal.remove();
    return out;
  }, { paintedAtSrc: PAINTED_AT, zIndex: z });
}

test('the generation reveal covers the in-flow phone footer; the desktop band shows over it like the header', async ({ page }) => {
  const z = revealLayerZ();
  await freshPage(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/terms', { waitUntil: 'domcontentloaded' });
  await settleChrome(page, { pinned: false });
  // The collapsed page sits scrolled to its end while the reveal plays, so the footer is in view.
  await scrollToY(page, 'max');
  const phone = await paintedOverRevealAtTerms(page, z);
  expect(phone.inView, 'presence control: the phone footer\'s Terms link is in the viewport').toBe(true);
  expect(phone, 'the reveal, not the footer, is painted at the Terms link').toEqual({ inView: true, reveal: true, terms: false });

  await page.setViewportSize({ width: 1280, height: 800 });
  await settleChrome(page);
  await scrollToY(page, 0);
  const desktop = await paintedOverRevealAtTerms(page, z);
  expect(desktop, 'the pinned band is painted over the reveal, as the header is').toEqual({ inView: true, reveal: false, terms: true });
});

/**
 * THE PAINT ORDER TABLE's differing cells (SITE-GROUND 6): the cells where, on the washed /terms before the cure, a
 * layer was painted otherwise than on the same page without the wash (`paint-order/terms-<width>-base.json`, written by
 * the lane's tools/paintOrder.mjs from the census of fixed layers). Each cell is a stand-in (fixed, inset 0) at a
 * z-index the census found, mounted where the census found it: inside <main>, in the shell beside <main>, or on the
 * body; against a shell part (probed at the part's centre) or a stand-in of another mount point (probed at the
 * screen's centre). Read here on a SECOND washed page, each must show what the page without the wash shows.
 */
function paintTable(width) {
  return JSON.parse(readFileSync(new URL(`../docs/chair/2026-12-08/seventeenth/site-ground/paint-order/terms-${width}-base.json`, import.meta.url), 'utf8'));
}

async function paintedCells(page, cells) {
  return page.evaluate(({ paintedAtSrc, cells }) => {
    const paintedAt = new Function(`return (${paintedAtSrc})`)();
    const main = document.querySelector('main#main-content');
    const mountIn = {
      main: (el) => main.appendChild(el),
      shell: (el) => main.parentNode.insertBefore(el, main.nextSibling),
      body: (el) => document.body.appendChild(el),
    };
    const stand = (spec) => {
      const [mount, z] = spec.split('@');
      const el = document.createElement('div');
      el.setAttribute('data-probe', spec);
      Object.assign(el.style, { position: 'fixed', inset: '0', zIndex: z, background: '#000' });
      mountIn[mount](el);
      return el;
    };
    const footer = document.querySelector('footer');
    const parts = {
      header: document.querySelector('header[data-sf-arrow-header]'),
      'footer (pinned)': footer,
      'footer (in flow)': footer,
      'phone bar': [...document.querySelectorAll('.parchment-bg > nav')].find((d) => getComputedStyle(d).position === 'fixed'),
      'scroll-to-top': document.querySelector('[aria-label="Scroll to top"]'),
      'scroll-to-bottom': document.querySelector('[aria-label="Scroll to bottom"]'),
    };
    const out = {};
    for (const cell of cells) {
      const [left, right] = cell.split(' vs ');
      const a = stand(left);
      if (right in parts) {
        const el = parts[right];
        const r = el ? el.getBoundingClientRect() : null;
        const y = r ? r.top + Math.min(r.height / 2, 20) : -1;
        if (!r || r.height === 0 || y < 0 || y >= window.innerHeight) out[cell] = 'not in view';
        else {
          const hit = paintedAt(r.left + r.width / 2, y);
          out[cell] = hit === a ? 'stand-in' : (el.contains(hit) ? right : 'other');
        }
      } else {
        const b = stand(right);
        const hit = paintedAt(window.innerWidth / 2, window.innerHeight / 2);
        out[cell] = hit === a ? left : (hit === b ? right : 'other');
        b.remove();
      }
      a.remove();
    }
    return out;
  }, { paintedAtSrc: PAINTED_AT, cells });
}

test('on a washed page every fixed layer is painted against the shell and the other layers as on a page without the wash', async ({ page }) => {
  await freshPage(page);
  for (const [width, height, place] of [[1440, 900, 'mid'], [390, 844, 'end']]) {
    const differing = paintTable(width).positions[place].differing;
    expect(differing.length, `presence control: the table holds the differing cells at ${width}`).toBeGreaterThan(0);
    await page.setViewportSize({ width, height });
    await page.goto('/privacy', { waitUntil: 'domcontentloaded' });
    await settleChrome(page, { pinned: width >= 1024 });
    expect(await page.locator('.page-wash').count(), 'presence control: /privacy stands on the wash').toBe(1);
    await scrollToY(page, place === 'end' ? 'max' : await page.evaluate(() => Math.round(document.documentElement.scrollHeight / 3)));
    const read = await paintedCells(page, differing.map((d) => d.cell));
    const shown = differing.filter((d) => read[d.cell] !== 'not in view');
    const unread = differing.filter((d) => !/ vs (phone bar|scroll-to-top|scroll-to-bottom)$/.test(d.cell) && read[d.cell] === 'not in view');
    expect(unread.map((d) => d.cell), `presence control: every cell of the header, the footer and the layers is read at ${width}`).toEqual([]);
    expect(Object.fromEntries(shown.map((d) => [d.cell, read[d.cell]])), `at ${width}: each cell as on the page without the wash`)
      .toEqual(Object.fromEntries(shown.map((d) => [d.cell, d.unwashed])));
  }
});

// (A1) THE GROUND'S GUARD, AS THE CHAIR RULED IT (2026-12-09, on PAGE CHECK GROUND's report): "A fixed layer mounted
// INSIDE the wrapper and deep in the page paints as on an unwashed page, and an e2e case goes red when it does not."
// The two cases above mount their stand-ins beside the wrapper (direct children of <main>), where a stacking context
// made ON the wrapper cannot reach them. Here a stand-in (fixed, inset 0, opaque) at the reveal's z-index and at a
// dialog's (1000) is mounted in turn on <main>, on the wrapper (main's direct child), and on the deepest element of
// the wrapper (where a page's own layer mounts); at each, what is PAINTED at the footer's Terms (when in view) and at
// the header's centre. Each mount point must show (1) what the stand-in on <main> shows on the same washed page (a
// stacking context on the wrapper, whoever's rule makes it, traps a layer inside it and not one beside it) and (2) what
// the same mount point shows on the same page with `page-wash` taken off its painted wrapper (the page without the
// wash). Presence control: the dialog's layer on <main> is painted over the header (the probe can see a layer win).
// Pages: /terms and /privacy, both long (neither is made short; nothing read here depends on where a short page stands):
// a phone 375 x 812 at the end of the page (the in-flow footer in view) and a desk 1280 x 800 at the top (the band pinned).
async function paintedByMount(page, zs) {
  return page.evaluate(({ paintedAtSrc, zs }) => {
    const paintedAt = new Function(`return (${paintedAtSrc})`)();
    const main = document.querySelector('main#main-content');
    const wrap = main.firstElementChild;
    let deep = wrap; let depth = 0;
    const walk = (el, d) => { for (const c of el.children) { if (d + 1 > depth) { deep = c; depth = d + 1; } walk(c, d + 1); } };
    walk(wrap, 0);
    const terms = [...document.querySelectorAll('footer nav[aria-label="Footer"] a[href]')].find((x) => x.textContent.trim() === 'Terms');
    const header = document.querySelector('header[data-sf-arrow-header]');
    const out = { wrap: wrap.tagName.toLowerCase() + (wrap.classList[0] ? '.' + wrap.classList[0] : ''), depth, cells: {} };
    for (const z of zs) {
      for (const [where, host] of [['on main', main], ['on the wrapper', wrap], ['deep in the wrapper', deep]]) {
        const el = document.createElement('div');
        el.setAttribute('data-probe', `mount-${where}`);
        Object.assign(el.style, { position: 'fixed', inset: '0', zIndex: String(z), background: '#000' });
        host.appendChild(el);
        const name = (x) => (!x ? 'nothing' : x === el ? 'the layer' : terms.contains(x) ? 'Terms' : header.contains(x) ? 'header' : x.closest('footer') ? 'footer' : 'page');
        const t = terms.getBoundingClientRect();
        const h = header.getBoundingClientRect();
        out.cells[`z ${z} ${where} at Terms`] = t.top >= 0 && t.bottom <= window.innerHeight ? name(paintedAt(t.left + t.width / 2, t.top + t.height / 2)) : 'not in view';
        out.cells[`z ${z} ${where} at the header`] = name(paintedAt(h.left + h.width / 2, h.top + Math.min(h.height / 2, 20)));
        el.remove();
      }
    }
    return out;
  }, { paintedAtSrc: PAINTED_AT, zs });
}

test('on a washed page a fixed layer mounted inside the wrapper or deep in it is painted as one on main, and as on the page without the wash', async ({ page }) => {
  const zs = [revealLayerZ(), 1000];
  await freshPage(page);
  for (const path of ['/terms', '/privacy']) {
    for (const [width, height, place] of [[375, 812, 'max'], [1280, 800, 0]]) {
      await page.setViewportSize({ width, height });
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await settleChrome(page, { pinned: width >= 1024 });
      expect(await page.locator('.page-wash main#main-content').count(), `presence control: ${path} stands on the wash`).toBe(1);
      await scrollToY(page, place);
      const washed = await paintedByMount(page, zs);
      expect(washed.depth, `presence control: ${path} ${width}: the wrapper has a deep element`).toBeGreaterThanOrEqual(3);
      expect(washed.cells['z 1000 on main at the header'], `presence control: ${path} ${width}: the dialog's layer on main is painted over the header`).toBe('the layer');
      if (width < 1024) expect(washed.cells['z 1000 on main at Terms'], `presence control: ${path} ${width}: the footer's Terms is in view at the end`).not.toBe('not in view');
      // (1) inside the wrapper as beside it, on the washed page
      for (const z of zs) {
        for (const at of ['at Terms', 'at the header']) {
          for (const where of ['on the wrapper', 'deep in the wrapper']) {
            expect(washed.cells[`z ${z} ${where} ${at}`], `${path} ${width}: a layer at z ${z} ${where} (${washed.wrap}) is painted ${at} as one on main`)
              .toBe(washed.cells[`z ${z} on main ${at}`]);
          }
        }
      }
      // (2) as on the page without the wash
      await page.evaluate(() => document.querySelector('.page-wash').classList.remove('page-wash'));
      expect(await page.locator('.page-wash').count(), `presence control: ${path} ${width}: the wash is taken off`).toBe(0);
      await scrollToY(page, place);
      const unwashed = await paintedByMount(page, zs);
      expect(washed.cells, `${path} ${width}: every mount point painted as on the page without the wash`).toEqual(unwashed.cells);
    }
  }
});

// PROOF (a), AS THE CHAIR RE-CAST IT (2026-12-08 23:39 UTC): "AN AUTHORED POSITION ON A DIRECT CHILD OF `main` ON A
// WASHED PAGE NEVER LOSES TO THE WASH IN SILENCE." The wash positions every direct child of <main> `relative` at
// (1,1,1) (siteWash.css, THE PAINT ORDER); a page's own rule that gave such a child another position would lose to it
// unseen. So on every washed page reachable by its address (each whole view in VIEW_GROUNDS at its path in ROUTES),
// for each direct child of <main>: no rule of any stylesheet but the wash's own that matches the child declares a
// position other than relative or static (rules under @media, @supports and the like read whatever the width). An
// inline position is allowed: it wins. A part that must stick or float goes INSIDE the page's wrapper, never on it.
// (A2) AS THE CHAIR RULED IT (2026-12-09, on PAGE CHECK GROUND's report): "an authored position on main's direct child
// never loses to the wash in silence IN ANY STATE THE PAGE CAN REACH." Reading only what matches the child at rest after
// load let a rule wait for a class put on at the first scroll (P4, `.sg.pc-later { position: sticky }`) and lose unseen.
// So a rule is read by reachingSelectors (below) whatever further class, attribute or state its subject or its
// ancestors ask for, and from EVERY stylesheet under src/ (a chunk not yet loaded is a state the page can reach), as well
// as every sheet the page has loaded; the wash's own sheet and its generated outlines (src/styles/wash/) apart.
/**
 * (A2) A rule's selector read in ANY STATE THE PAGE CAN REACH, against one element (runs in the page, passed by its
 * source). For each selector of the list: its SUBJECT (the last compound) must name the element by its own class, id
 * or element (a simple selector the element satisfies now); every further class, attribute and state the subject asks
 * for is dropped (a class put on later, `:hover`, `[data-x]`, `:not(...)`), and each compound before it keeps only its
 * element and id (a class or a state an ancestor may take later). The element matches the relaxed selector: the rule
 * can reach it. A selector whose subject is a pseudo-element positions that, not the element: skipped.
 * Returns each selector that reaches the element, with its relaxed form.
 */
function reachingSelectors(el, selectorText) {
  const splitTop = (s) => {
    const out = []; let d = 0; let q = null; let cur = '';
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '\\') { cur += ch + (s[i + 1] || ''); i++; continue; }
      if (q) { cur += ch; if (ch === q) q = null; continue; }
      if (ch === '"' || ch === "'") { q = ch; cur += ch; continue; }
      if (ch === '(' || ch === '[') d++; else if (ch === ')' || ch === ']') d--;
      if (d === 0 && ch === ',') { out.push(cur); cur = ''; continue; }
      cur += ch;
    }
    out.push(cur); return out;
  };
  const compounds = (s) => {
    const parts = []; let comb = ' '; let cur = ''; let d = 0;
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '\\') { cur += ch + (s[i + 1] || ''); i++; continue; }
      if (ch === '(' || ch === '[') d++; else if (ch === ')' || ch === ']') d--;
      if (d === 0 && ' \n\t>+~'.includes(ch)) {
        if (cur) { parts.push({ comb, c: cur }); cur = ''; comb = ' '; }
        if ('>+~'.includes(ch)) comb = ch;
        continue;
      }
      cur += ch;
    }
    if (cur) parts.push({ comb, c: cur });
    return parts;
  };
  const simples = (c) => {
    const out = []; let i = 0;
    while (i < c.length) {
      let j = i + 1;
      if (c[i] === '[') { let d = 1; while (j < c.length && d) { if (c[j] === '[') d++; else if (c[j] === ']') d--; j++; } }
      else {
        if (c[i] === ':' && c[j] === ':') j++;
        while (j < c.length && !'.#[:'.includes(c[j])) {
          if (c[j] === '\\') { j += 2; continue; }
          if (c[j] === '(') { let d = 1; j++; while (j < c.length && d) { if (c[j] === '(') d++; else if (c[j] === ')') d--; j++; } continue; }
          j++;
        }
      }
      out.push(c.slice(i, j)); i = j;
    }
    return out;
  };
  const isType = (s) => /^[a-z][\w-]*$/i.test(s);
  const pseudoElement = (s) => /^::/.test(s) || /^:(before|after|first-line|first-letter)$/i.test(s);
  const found = [];
  for (const raw of splitTop(selectorText)) {
    const sel = raw.trim();
    const parts = compounds(sel);
    if (!parts.length) continue;
    const subject = simples(parts[parts.length - 1].c);
    if (subject.some(pseudoElement)) continue;
    const own = subject.filter((s) => isType(s) || /^[.#]/.test(s)).filter((s) => { try { return el.matches(s); } catch { return false; } });
    if (!own.length) continue;
    own.sort((x, y) => Number(isType(y)) - Number(isType(x)));
    let relaxed = '';
    parts.slice(0, -1).forEach(({ comb, c }, k) => {
      const kept = simples(c).filter((s) => isType(s) || s === '*' || s.startsWith('#'));
      relaxed += (k === 0 ? '' : comb === ' ' ? ' ' : ` ${comb} `) + (kept.join('') || '*');
    });
    const last = parts[parts.length - 1].comb;
    relaxed += (relaxed ? (last === ' ' ? ' ' : ` ${last} `) : '') + own.join('');
    let hit = false; try { hit = el.matches(relaxed); } catch { hit = false; }
    if (hit) found.push(`${sel}  (read as: ${relaxed})`);
  }
  return found;
}

/** Every stylesheet under src/ but the wash's own and its outlines, as text, by path. */
function srcSheets() {
  const out = [];
  const walk = (dir) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const u = new URL(e.name + (e.isDirectory() ? '/' : ''), dir);
      if (e.isDirectory()) walk(u);
      else if (e.name.endsWith('.css')) out.push(u);
    }
  };
  walk(new URL('../src/', import.meta.url));
  return out.map((u) => ({ file: u.pathname.slice(u.pathname.lastIndexOf('/src/') + 1), text: readFileSync(u, 'utf8') }))
    .filter(({ file }) => !/^src\/styles\/(siteWash\.css$|wash\/)/.test(file));
}

function washedRoutes() {
  const cfg = readFileSync(new URL('../src/config/pageBackgrounds.js', import.meta.url), 'utf8');
  const block = cfg.slice(cfg.indexOf('export const VIEW_GROUNDS'));
  const body = block.slice(0, block.indexOf('\n});'));
  const routes = readFileSync(new URL('../src/lib/routes.js', import.meta.url), 'utf8');
  return [...body.matchAll(/^ {2}'?([\w-]+)'?:\s*Object\.freeze\(\{\s*(wash|pages)/gm)]
    .map((m) => ({ view: m[1], byPage: m[2] === 'pages', path: (new RegExp(`view:\\s*'${m[1]}',\\s*path:\\s*'([^']+)'`).exec(routes) || [])[1] }));
}

test('on a washed page no direct child of main is given a position by a stylesheet the wash would override', async ({ page }) => {
  await freshPage(page);
  const views = washedRoutes();
  const reachable = views.filter((v) => !v.byPage && v.path);
  expect(reachable.length, 'presence control: VIEW_GROUNDS lists washed pages with an address').toBeGreaterThan(0);
  const files = srcSheets();
  expect(files.length, 'presence control: the stylesheets under src/ are found').toBeGreaterThan(5);
  for (const { view, path } of reachable) {
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await settleChrome(page, { pinned: false });
    expect(await page.locator('.page-wash main#main-content').count(), `presence control: ${path} stands on the wash`).toBe(1);
    const read = await page.evaluate(({ reachSrc, files }) => {
      const reaching = new Function(`return (${reachSrc})`)();
      const main = document.querySelector('main#main-content');
      const isWash = (s) => /siteWash/.test((s.href || '') + ' ' + (s.ownerNode?.getAttribute?.('data-vite-dev-id') || ''));
      const rules = [];
      const walk = (list, sheet) => {
        for (const r of list) {
          if (r.cssRules && !r.selectorText) walk(r.cssRules, sheet);
          else if (r.selectorText && r.style) rules.push({ r, sheet });
        }
      };
      let sheets = 0; let washSheets = 0;
      for (const s of document.styleSheets) {
        let list; try { list = s.cssRules; } catch { continue; }
        sheets++; if (isWash(s)) { washSheets++; continue; }
        walk(list, s);
      }
      const loadedRules = rules.length;
      let srcRules = 0;
      for (const { file, text } of files) {
        const s = new CSSStyleSheet();
        try { s.replaceSync(text); } catch { continue; }
        const before = rules.length;
        walk(s.cssRules, { href: file });
        srcRules += rules.length - before;
      }
      const found = [];
      const selfCheck = [];
      const children = [...main.children];
      for (const el of children) {
        const label = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.classList.length ? '.' + [...el.classList].join('.') : '');
        for (const { r, sheet } of rules) {
          const pos = r.style.getPropertyValue('position');
          if (!pos || pos === 'relative' || pos === 'static') continue;
          let atRest = false; try { atRest = el.matches(r.selectorText); } catch { /* a pseudo-element selector matches no element */ }
          const later = reaching(el, r.selectorText);
          if (atRest || later.length) found.push(`${label}: ${atRest ? r.selectorText : later.join(' | ')} { position: ${pos} } (${sheet.href || sheet.ownerNode?.getAttribute?.('data-vite-dev-id') || 'inline <style>'})`);
        }
        // the reader can see a rule that waits: the child's own class (or element) with a class put on later
        const own = el.classList[0] ? '.' + CSS.escape(el.classList[0]) : el.tagName.toLowerCase();
        selfCheck.push(reaching(el, `html.a-later-state ${own}.a-class-put-on-later:hover`).length);
      }
      return { sheets, washSheets, rules: loadedRules, srcFiles: files.length, srcRules, children: children.length, selfCheck, found };
    }, { reachSrc: reachingSelectors.toString(), files });
    expect(read.washSheets, `presence control: ${path} carries the wash's sheet`).toBeGreaterThan(0);
    expect(read.rules, `presence control: ${path}'s other stylesheets are read`).toBeGreaterThan(50);
    expect(read.children, `presence control: ${path}'s main has a child`).toBeGreaterThan(0);
    expect(read.srcRules, `presence control: ${path}: the stylesheets under src/ are read (${read.srcFiles} files)`).toBeGreaterThan(50);
    expect(read.selfCheck, `presence control: ${path}: a rule waiting on a later class and state is seen on each child`).toEqual(read.selfCheck.map(() => 1));
    expect(read.found, `${path} (${view}): an authored position on a direct child of main would lose to the wash`).toEqual([]);
  }
});

// THE PAPER ENDS WITH ITS CONTENT (SITE-GROUND 9; the owner, 2026-12-09: "measured to be at an appropriate dimension
// according to the bottom text on display and width"). RE-CAST BY SITE-GROUND 16 in the words of the eighteenth chair's
// rulings on STOP 3 and STOP 3b (2026-12-11; the claim "a short page keeps a long page's room" gave way to the centring):
// ON A PAGE SHORTER THAN ITS WINDOW THE PAPER ENDS WITH ITS CONTENT: (1) the words stand midway between the paper's two
// edges, each taken at the middle of its fade (by the box), within 2 px; (2) NO LINE AND NO CONTROL STANDS IN A FADE: by
// the box never negative, as rendered never under 12 px of clear paper in the worst column; (3) a long page is unchanged
// (its room 80 and its reading relation 114). /terms is made short inside the test: its wrapper kept, its sheet's
// children taken out of the DOM but the head and the last section (so the last thing is the long page's own).
// ROOM = the opaque paper's foot less the last thing's bottom; SLACK = the opaque paper's width less the widest thing;
// SPARE = main's room above the first thing and under the last thing together.
async function paperRoom(page) {
  return page.evaluate(() => {
    window.scrollTo(0, document.documentElement.scrollHeight);
    const sy = window.scrollY;
    const main = document.querySelector('main#main-content');
    const mr = main.getBoundingClientRect();
    let first = Infinity; let last = -Infinity; let widest = 0;
    for (const e of main.querySelectorAll('*')) {
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own && !/^(INPUT|BUTTON|SELECT|TEXTAREA|IMG|SVG|CANVAS|VIDEO|A)$/i.test(e.tagName)) continue;
      const cs = getComputedStyle(e);
      if (cs.visibility !== 'visible' || cs.display === 'none' || cs.position === 'fixed') continue;
      const r = e.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      first = Math.min(first, r.top + sy); last = Math.max(last, r.bottom + sy); widest = Math.max(widest, r.width);
    }
    const mc = getComputedStyle(main); const pc = getComputedStyle(main, '::before');
    const v = (k) => parseFloat(mc.getPropertyValue(k)) || 0;
    const boxFoot = mr.bottom + sy - parseFloat(pc.bottom);
    const left = Math.max(0, mr.left + parseFloat(pc.left) + v('--wash-dl'));
    const right = Math.min(document.documentElement.clientWidth, mr.left + parseFloat(pc.left) + parseFloat(pc.width) - v('--wash-dr'));
    return { room: Math.round(boxFoot - v('--wash-db') - last), slack: Math.round(right - left - widest), last: Math.round(last), mainBottom: Math.round(mr.bottom + sy),
      spare: Math.round(first - (mr.top + sy) + (mr.bottom + sy) - last) };
  });
}
async function makeShort(page) {
  await page.evaluate(() => {
    const sheet = document.querySelector('main#main-content > .sg .sg-sheet');
    const kids = [...sheet.children];
    kids.filter((k, i) => !k.classList.contains('sg-head') && i !== kids.length - 1).forEach((k) => k.remove());
  });
  await raf(page);
}

test('on a washed page the paper ends with its content: a short page\'s words stand midway in its paper, no line in a fade, and the reading relation', async ({ page }) => {
  const { default: sharp } = await import('sharp');
  await freshPage(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/terms', { waitUntil: 'domcontentloaded' });
  await settleChrome(page, { pinned: true });
  expect(await page.locator('.page-wash main#main-content').count(), 'presence control: /terms stands on the wash').toBe(1);
  const long = await paperRoom(page);
  expect(long, '/terms whole: the long page\'s room (80) and the reading relation (114)').toMatchObject({ room: 80, slack: 114 });
  await makeShort(page);
  const short = await paperRoom(page);
  expect(short.spare - long.spare, 'presence control: the short page is short (main reaches far past its things, above and below together)').toBeGreaterThan(100);
  expect(short, '/terms made short: the same reading relation').toMatchObject({ slack: 114 });
  const p = await paperAsSeen(page, sharp);
  const headRoom = p.first - (p.boxTop + p.dt / 2); const footRoom = (p.boxBottom - p.db / 2) - p.last;
  expect(Math.abs(headRoom - footRoom), `/terms made short: the words midway between the fades' middles (${headRoom.toFixed(1)} above, ${footRoom.toFixed(1)} under)`).toBeLessThanOrEqual(2);
  const say = `/terms made short: by the box ${p.boxAbove.toFixed(1)} / ${p.boxBelow.toFixed(1)}, as rendered ${p.clearAbove.toFixed(1)} / ${p.clearBelow.toFixed(1)}`;
  expect(Math.min(p.boxAbove, p.boxBelow), say).toBeGreaterThanOrEqual(0);
  expect(Math.min(p.clearAbove, p.clearBelow), say).toBeGreaterThanOrEqual(12);
});

// (c) AS THE CHAIR RE-READ IT (2026-12-09): a child of main BEFORE the wrapper stands on the paper as today; a child
// AFTER the wrapper stands as such a child stands on a long page today (its foot against the paper's box foot).
test('on a washed page a second child of main stands on the paper as today before the wrapper, and as on a long page after it', async ({ page }) => {
  await freshPage(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  const plant = () => page.evaluate(() => {
    const sg = document.querySelector('main#main-content > .sg');
    for (const [id, where] of [['child-before', 'before'], ['child-after', 'after']]) {
      const d = document.createElement('div'); d.id = id; d.textContent = 'A second child of main, in flow.';
      d.style.cssText = 'margin: 20px auto; max-width: 400px;'; sg[where](d);
    }
  });
  const read = () => page.evaluate(() => {
    const sy = window.scrollY; const main = document.querySelector('main#main-content');
    const foot = main.getBoundingClientRect().bottom + sy - parseFloat(getComputedStyle(main, '::before').bottom);
    const top = main.getBoundingClientRect().top + sy + parseFloat(getComputedStyle(main, '::before').top);
    const b = (id) => document.getElementById(id).getBoundingClientRect();
    return { beforeOn: b('child-before').top + sy >= top && b('child-before').bottom + sy <= foot, afterFoot: Math.round(b('child-after').bottom + sy - foot) };
  });
  await page.goto('/terms', { waitUntil: 'domcontentloaded' });
  await settleChrome(page, { pinned: true });
  await plant(); await raf(page);
  const long = await read();
  await makeShort(page);
  const short = await read();
  expect(long.beforeOn, 'presence control: on the long page the child before the wrapper stands on the paper').toBe(true);
  expect(short.beforeOn, 'the short page: the child before the wrapper still stands on the paper').toBe(true);
  expect(short.afterFoot, 'the short page: the child after the wrapper stands against the paper\'s foot as on the long page').toBe(long.afterFoot);
});

// THE EDGE AS SEEN (SITE-GROUND 13; the owner, 2026-12-09: "the paper and text ... centered in the middle of the graphic
// height and length wise", the paper's outline torn, "an organic fade from the background picture"; the chair's ruling
// of 04:13 UTC as amended). THE GUARANTEE, word for word: on every washed page that stands short at a desk, at rest, at
// 1440 by 900 and at 1440 by 1400, read as seen over the centre column's span (the mean seen edge across the column's
// width; a pixel is paper as seen at alpha 0.5 or more): the painting above the paper's seen head equals the painting
// below its seen foot, and the paper above the first line equals the paper under the last line, each to 10 px.
// RE-CAST BY SITE-GROUND 16 (the eighteenth chair's order of 2026-12-11, line 4 under line 2: the two pairs hold as far
// as THE FLOOR lets them, and where it does not the miss is printed): on Verify and New password wherever they fit their
// window at a desk (main not past its floor), at 1440 by 900 and 1440 by 1400, as seen: the painting above the seen head
// and the paper above the first line together equal the paper under the last line and the painting below the seen foot
// together (the lines in the middle as seen), to 10 px; and the paper above the first line equals the paper under the
// last to 10 px, OR, where the floor holds the foot lower, the opaque paper under the last line or control stands at the
// floor (0 to 2 px by the box) and no lower.
// Read here on Verify and New password (siteWash.css 2c and 2d; the pairs printed by site-ground/tools/paperPairs.mjs).
// The paper is rendered alone in the page (black on white: the painting, the veil, the content, the header, the footer
// and every fixed layer hidden) and its alpha read from the picture. A page that is long at a window (main past its
// floor) does not fit there and is not read. A tree where the page does not
// stand on the wash (the sign-in pages before their lane joins) skips the page by name.
// TIGHTENED BY THE CHAIR'S E-17 (2026-12-11): (a) where the page stands centred, the lines' middle within 1 px of the
// room's middle; (b) where the floor wins, the foot at the floor to the pixel (0 to 1 by the box) and the pair's miss
// printed and equal to SITE-GROUND 16's table within 1 px; (c) where the floor does not win, the pairs within 10; (d) in
// the band held above the middle (Verify at 640, New password at 780), the lines no further from the middle than the
// table's worst plus 1; (e) every page and height of the old case kept.
// The figures are SITE-GROUND 16's table (docs/chair/2026-12-08/seventeenth/site-ground/floor/sw-built.txt), a page a row.
const SEEN_PAGES = [['/verify-email', 'Verify', { held: 640, worst: 11.1, miss: 89.6 }], ['/set-new-password', 'New password', { held: 780, worst: 8.6, miss: 67.4 }]];
test('on a short washed page the paper as seen stands even about the lines (Verify, New password)', async ({ page }) => {
  const { default: sharp } = await import('sharp');
  await freshPage(page);
  let read = 0;
  for (const [path, name, table] of SEEN_PAGES) {
    for (const height of [table.held, 900, 1400]) {
      await page.setViewportSize({ width: 1440, height });
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await settleChrome(page);
      if (await page.locator('.page-wash main#main-content').count() === 0) {
        test.info().annotations.push({ type: 'skip-page', description: `${name} does not stand on the wash in this tree` });
        continue;
      }
      const g = await page.evaluate(() => {
        window.scrollTo(0, 0);
        const main = document.querySelector('main#main-content'); const mr = main.getBoundingClientRect();
        let first = Infinity; let last = -Infinity; let L = Infinity; let R = -Infinity;
        for (const e of main.querySelectorAll('*')) {
          if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
          const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
          if (!own && !/^(INPUT|BUTTON|SELECT|TEXTAREA|IMG|SVG|CANVAS|VIDEO|A)$/i.test(e.tagName)) continue;
          const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
          if (cs.visibility !== 'visible' || cs.display === 'none' || +cs.opacity === 0 || cs.position === 'fixed' || r.width < 1 || r.height < 1) continue;
          first = Math.min(first, r.top); last = Math.max(last, r.bottom); L = Math.min(L, r.left); R = Math.max(R, r.right);
        }
        const pc = getComputedStyle(main, '::before');
        const sg = main.querySelector(':scope > .sg'); const sheet = sg.querySelector(':scope > .sg-sheet');
        const fits = mr.height <= parseFloat(getComputedStyle(main).minHeight) + 0.5 && !!sg && !!sheet;
        const db = parseFloat(getComputedStyle(main).getPropertyValue('--wash-db')) || 0;
        const footers = [...document.querySelectorAll('footer')].filter((f) => !main.contains(f));
        const s = document.createElement('style');
        s.textContent = `html, body, #root, .page-wash { background: #fff !important; }
          .page-wash main#main-content::before { background: #000 !important; }
          main#main-content > * { visibility: hidden !important; } header, footer, nav { visibility: hidden !important; }`;
        document.head.appendChild(s);
        for (const e of document.querySelectorAll('body *')) if (getComputedStyle(e).position === 'fixed') e.style.setProperty('visibility', 'hidden', 'important');
        return { hdr: mr.top, first, last, L, R, fits, db, ftr: footers[footers.length - 1].getBoundingClientRect().top,
          boxTop: mr.top + parseFloat(pc.top), boxBottom: mr.bottom - parseFloat(pc.bottom) };
      });
      if (!g.fits) continue;
      await page.waitForTimeout(200);
      const { data, info } = await sharp(await page.screenshot({ fullPage: true })).greyscale().raw().toBuffer({ resolveWithObject: true });
      const W = info.width; let sh = 0; let sf = 0; let n = 0;
      for (let x = Math.round(g.L); x < Math.round(g.R); x++) {
        let hd = null; let ft = null;
        for (let y = Math.max(Math.ceil(g.hdr), Math.floor(g.boxTop)); y < Math.min(info.height, Math.ceil(g.boxBottom)); y++) {
          if (1 - data[y * W + x] / 255 >= 0.5) { if (hd === null) hd = y; ft = y + 1; }
        }
        if (hd !== null) { sh += hd; sf += ft; n++; }
      }
      expect(n, `presence control: ${name} at 1440x${height}: the paper is seen across the column`).toBeGreaterThan(100);
      const head = sh / n; const foot = sf / n;
      const above = head - g.hdr; const below = g.ftr - foot; const roomA = g.first - head; const roomB = foot - g.last;
      const say = `${name} at 1440x${height}: painting above ${above.toFixed(1)} / below ${below.toFixed(1)}; paper above the first line ${roomA.toFixed(1)} / under the last ${roomB.toFixed(1)}`;
      const atFloor = g.boxBottom - g.db - g.last;
      const lines = (g.first + g.last) / 2 - (g.hdr + g.ftr) / 2;
      const held = height === table.held;
      expect(Math.abs(lines), `${say}: the lines' middle stands ${lines.toFixed(1)} px from the room's middle`).toBeLessThanOrEqual(held ? table.worst + 1 : 1);
      if (!held && Math.abs(roomA - roomB) > 10) {
        const miss = roomB - roomA;
        test.info().annotations.push({ type: 'miss', description: `${name} at 1440x${height}: the pair misses by ${miss.toFixed(1)} (the floor wins)` });
        expect(Math.round(atFloor * 10) / 10, `${say}: the foot at the floor (by the box ${atFloor.toFixed(1)} under the last line)`).toBeGreaterThanOrEqual(0);
        expect(Math.round(atFloor * 10) / 10, `${say}: the foot at the floor (by the box ${atFloor.toFixed(1)} under the last line)`).toBeLessThanOrEqual(1);
        expect(Math.abs(miss - table.miss), `${say}: the pair's miss ${miss.toFixed(1)} against the table's ${table.miss}`).toBeLessThanOrEqual(1);
      }
      read++;
    }
  }
  if (read === 0) test.skip(true, 'neither Verify nor New password fits its window on the wash in this tree');
});

// THE FLOOR AND THE CENTRING (SITE-GROUND 16; the eighteenth chair's order of 2026-12-11: 1 the shape and the fades as
// drawn, 2 THE FLOOR, 3 a long page as before to the pixel, 4 the centring, 5 no step but one). The paper read at rest
// as above (the paper alone, black on white) and by its box (main::before as laid out, the fades' own depths).
// BY THE BOX: the first line less (the box top + the head fade's depth), (the box foot less the foot fade's depth) less
// the last line or control. AS RENDERED: over the column's span, the worst column's run of clear paper (alpha 0.95 or
// more) above the first line and under the last line or control.
async function paperAsSeen(page, sharp) {
  const g = await page.evaluate(() => {
    window.scrollTo(0, 0);
    const main = document.querySelector('main#main-content'); const mr = main.getBoundingClientRect();
    let first = Infinity; let last = -Infinity; let L = Infinity; let R = -Infinity;
    for (const e of main.querySelectorAll('*')) {
      if (e.closest('svg') && e.tagName.toLowerCase() !== 'svg') continue;
      const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own && !/^(INPUT|BUTTON|SELECT|TEXTAREA|IMG|SVG|CANVAS|VIDEO|A)$/i.test(e.tagName)) continue;
      const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
      if (cs.visibility !== 'visible' || cs.display === 'none' || +cs.opacity === 0 || cs.position === 'fixed' || r.width < 1 || r.height < 1) continue;
      first = Math.min(first, r.top); last = Math.max(last, r.bottom); L = Math.min(L, r.left); R = Math.max(R, r.right);
    }
    const mc = getComputedStyle(main); const pc = getComputedStyle(main, '::before');
    const v = (k) => parseFloat(mc.getPropertyValue(k)) || 0;
    const footers = [...document.querySelectorAll('footer')].filter((f) => !main.contains(f));
    const sg = main.querySelector(':scope > .sg');
    const out = { hdr: mr.top, first, last, L, R, ftr: footers[footers.length - 1].getBoundingClientRect().top,
      fits: mr.height <= parseFloat(mc.minHeight) + 0.5, grid: mc.display === 'grid', rootTop: sg ? getComputedStyle(sg).top : null,
      boxTop: mr.top + parseFloat(pc.top), boxBottom: mr.bottom - parseFloat(pc.bottom), dt: v('--wash-dt'), db: v('--wash-db') };
    const s = document.createElement('style');
    s.textContent = `html, body, #root, .page-wash { background: #fff !important; }
      .page-wash main#main-content::before { background: #000 !important; }
      main#main-content > * { visibility: hidden !important; } header, footer, nav { visibility: hidden !important; }`;
    document.head.appendChild(s);
    for (const e of document.querySelectorAll('body *')) if (getComputedStyle(e).position === 'fixed') e.style.setProperty('visibility', 'hidden', 'important');
    return out;
  });
  await page.waitForTimeout(200);
  const { data, info } = await sharp(await page.screenshot({ fullPage: true })).greyscale().raw().toBuffer({ resolveWithObject: true });
  const W = info.width; const A = (x, y) => (y < 0 || y >= info.height ? 0 : 1 - data[y * W + x] / 255);
  let sh = 0; let sf = 0; let n = 0; let clearAbove = Infinity; let clearBelow = Infinity;
  for (let x = Math.max(0, Math.round(g.L)); x < Math.min(W, Math.round(g.R)); x++) {
    let hd = null; let ft = null;
    for (let y = Math.max(0, Math.ceil(g.hdr), Math.floor(g.boxTop)); y < Math.min(info.height, Math.ceil(g.boxBottom)); y++) {
      if (A(x, y) >= 0.5) { if (hd === null) hd = y; ft = y + 1; }
    }
    if (hd !== null) { sh += hd; sf += ft; n++; }
    let y = Math.floor(g.first) - 1; while (y >= 0 && A(x, y) >= 0.95) y--; clearAbove = Math.min(clearAbove, g.first - (y + 1));
    y = Math.ceil(g.last); while (y < info.height && A(x, y) >= 0.95) y++; clearBelow = Math.min(clearBelow, y - g.last);
  }
  const head = sh / n; const foot = sf / n;
  return { ...g, n, above: head - g.hdr, below: g.ftr - foot, roomA: g.first - head, roomB: foot - g.last,
    lines: (g.first + g.last) / 2 - (g.hdr + g.ftr) / 2, clearAbove: Math.max(0, clearAbove), clearBelow: Math.max(0, clearBelow),
    boxAbove: g.first - (g.boxTop + g.dt), boxBelow: g.boxBottom - g.db - g.last };
}

// THE FLOOR, the guarantee word for word (the chair's ruling on STOP 3b, point 1): ON EVERY WASHED PAGE AT EVERY WINDOW,
// NO LINE AND NO CONTROL STANDS IN A FADE. By the box never negative (the first line not inside the head fade's own
// depth, the last line or control not inside the foot fade's); as rendered never under 12 px of clear paper in the
// worst column. Read on every page the tree washes (VIEW_GROUNDS) at the box proof's four windows.
test('on a washed page no line and no control stands in a fade (the floor), at every window of the box proof', async ({ page }) => {
  test.setTimeout(300_000);
  const { default: sharp } = await import('sharp');
  await freshPage(page);
  const views = washedRoutes().filter((v) => !v.byPage && v.path);
  expect(views.length, 'presence control: VIEW_GROUNDS lists washed pages with an address').toBeGreaterThan(0);
  const misses = []; let read = 0;
  for (const [width, height] of [[1440, 900], [800, 900], [1440, 1400], [390, 844]]) {
    for (const { path } of views) {
      await page.setViewportSize({ width, height });
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await settleChrome(page, { pinned: width >= 1024 });
      if (await page.locator('.page-wash main#main-content').count() === 0) {
        test.info().annotations.push({ type: 'skip-page', description: `${path} does not stand on the wash in this tree` });
        continue;
      }
      const p = await paperAsSeen(page, sharp);
      expect(p.n, `presence control: ${path} at ${width}x${height}: the paper is seen across the column`).toBeGreaterThan(100);
      if (p.boxAbove < 0 || p.boxBelow < 0 || p.clearAbove < 12 || p.clearBelow < 12) {
        misses.push(`${path} at ${width}x${height}: by the box ${p.boxAbove.toFixed(1)} above the first line / ${p.boxBelow.toFixed(1)} under the last; as rendered ${p.clearAbove.toFixed(1)} / ${p.clearBelow.toFixed(1)}`);
      }
      read++;
    }
  }
  expect(read, 'presence control: pages were read').toBeGreaterThanOrEqual(views.length);
  expect(misses, 'a line or a control stands in a fade').toEqual([]);
});

// THE CENTRING (the chair's ruling 1 and line 4 of the order): wherever the whole paper stands inside the window, the
// lines stand at the room's middle (the header's foot to the footer's top), as far as the floor lets them. New password
// at 1440 by 900 is the owner's own example; at 1440 by 1080 and Verify at 1440 by 900 the same. ON A PHONE NOTHING IS
// CENTRED AND NOTHING IS BUILT (the chair's ruling 2): at 390 by 844 main is not laid out by the centring and the sheet's
// root is not moved.
test('on a washed page that fits its window the lines stand in the middle of the room, and a phone is not touched', async ({ page }) => {
  test.setTimeout(120_000);
  const { default: sharp } = await import('sharp');
  await freshPage(page);
  let read = 0;
  for (const [path, name, heights] of [['/set-new-password', 'New password', [900, 1080]], ['/verify-email', 'Verify', [900]]]) {
    for (const height of heights) {
      await page.setViewportSize({ width: 1440, height });
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      await settleChrome(page);
      if (await page.locator('.page-wash main#main-content').count() === 0) {
        test.info().annotations.push({ type: 'skip-page', description: `${name} does not stand on the wash in this tree` });
        continue;
      }
      const p = await paperAsSeen(page, sharp);
      expect(p.fits, `presence control: ${name} at 1440x${height} fits its window (main is not past its floor)`).toBe(true);
      expect(p.above > 0 && p.below > 0, `presence control: ${name} at 1440x${height}: the whole paper stands inside the window`).toBe(true);
      expect(Math.abs(p.lines), `${name} at 1440x${height}: the lines' middle stands ${p.lines.toFixed(1)} px from the room's middle`).toBeLessThanOrEqual(2);
      read++;
    }
    // THE BAND HELD ABOVE THE MIDDLE (the chair's E-22 (c)): just above the height where the page stops scrolling the
    // floor holds the lines above the middle; at the sweep's worst row (floor/sw-built.txt) the page fits, and the lines
    // stand above the middle by no more than the table's worst plus 1, and not below it.
    const held = { '/set-new-password': [780, 8.6], '/verify-email': [640, 11.1] }[path];
    await page.setViewportSize({ width: 1440, height: held[0] });
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await settleChrome(page);
    if (await page.locator('.page-wash main#main-content').count() === 0) continue;
    const band = await paperAsSeen(page, sharp);
    expect(band.fits, `presence control: ${name} at 1440x${held[0]} fits its window`).toBe(true);
    expect(band.lines, `${name} at 1440x${held[0]}: the lines stand ${band.lines.toFixed(1)} px from the middle, above it by no more than ${held[1]} + 1`).toBeGreaterThanOrEqual(-(held[1] + 1));
    expect(band.lines, `${name} at 1440x${held[0]}: the lines do not stand below the middle`).toBeLessThanOrEqual(0);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path, { waitUntil: 'domcontentloaded' });
    await settleChrome(page, { pinned: false });
    if (await page.locator('.page-wash main#main-content').count() === 0) continue;
    const phone = await paperAsSeen(page, sharp);
    expect(phone.grid, `${name} at 390x844: main is not laid out by the centring`).toBe(false);
    expect(phone.rootTop, `${name} at 390x844: the sheet's root is not moved`).toBe('0px');
  }
  if (read === 0) test.skip(true, 'neither New password nor Verify stands on the wash in this tree');
});
