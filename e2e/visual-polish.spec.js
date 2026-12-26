import { test, expect } from '@playwright/test';
import { DOOR, openDoors } from './support/openDoors.js';
import { launchControlsShownInBuild } from './support/launchControls.js';

/**
 * e2e/visual-polish.spec.js: THE SMALL VISUAL DEFECTS, measured in a real layout engine.
 *
 * Owner order (2026-09-17): "Fix the small visual defects." The three named to the owner:
 *   (a) the Realm page's Instant World card read "ee Premium": its locked button could not
 *       wrap its "Available at launch" pill inside the 240px sidebar, so label and pill
 *       spilled out of both sides and the card clipped them;
 *   (b) the Pricing page's Surveyor card had a large empty gap in its middle: its body
 *       paragraph grew to fill the stretched card;
 *   (c) the landing page showed a plain cream strip between the arrow's shaft and the
 *       painted film once scrolled: a cream stop's empty bottom band passing under the
 *       transparent header (not a space kept for the feather).
 * And one found beside them: the phone landing scrolled 2px sideways (a 380px grid track
 * in a 366px column).
 *
 * jsdom pins the style contracts (tests/components/launchLock.upsells.test.jsx,
 * tests/ui/pricingPageBands.test.jsx, tests/ui/homeLanding.test.jsx); these arms measure
 * the boxes. Pages load their view lazily after the shell, so each arm waits for
 * [data-sf-route-loading] to be gone first (settleRoute in e2e/pinned-footer.spec.js).
 */

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Desktop Chromium suite: it sets its own viewports');

/** Sub-pixel slack for comparisons between independently rounded boxes. */
const EPS = 1;

/* (a) HAS TWO BRANCHES, ONE RUNS (the chair's word of 02:06 UTC on 2026-12-19, (2)): which one is read in Node from the
   build's own settings by the site's own switch (e2e/support/launchControls.js, launchControlsShown), never from the page.
   Where the build shows the launch controls, the label-and-pill guarantee as it stood before the re-point, letter for
   letter; where it hides them, their absence. */
const LAUNCH_SHOWN = launchControlsShownInBuild();

async function settleRoute(page) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'));
  await page.evaluate(() => document.fonts.ready);
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try { localStorage.clear(); sessionStorage.clear(); } catch { /* storage unavailable */ }
  });
});

for (const viewport of [{ width: 1024, height: 768 }, { width: 1440, height: 900 }]) {
  if (LAUNCH_SHOWN) test(`(a) the Realm sidebar's locked gate holds its label and pill at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    // The Realm stands behind its door (src/lib/underDevelopment.js): this arm opens that one
    // door for its own page (e2e/support/openDoors.js); every other door stays closed.
    await openDoors(page, [DOOR.REALM]);
    await page.goto('/realm');
    await settleRoute(page);
    // ⚠ THE SUBJECT MOVED, AND THE DEFECT MOVED WITH IT. Owner defect (a) was the Instant
    // World card's LOCKED button, whose label and "Available at launch" pill could not wrap
    // inside the Realm's 240px sidebar and spilled out of both sides. Since 7a203fc36 ("The
    // desktop Realm gate is as honest as the phone's, and both doors are true") the palette
    // withholds that card from a non-entitled viewer and draws RealmLockedGate in its place.
    // And the card's guard, `canManageCampaigns`, is the SAME predicate as its own
    // `canGenerate`, so `premiumReachClosed` is always false at the one live mount: the
    // LOCKED Instant World button is unreachable on the live surface by construction, and
    // this arm's anonymous visit could never reach it again. That commit's own body says
    // where the measurement went — "Its wrap site follows the pill from RealmDashboard to
    // RealmLockedGate in the census" — so the arm follows it, to the live locked control in
    // the same 240px sidebar, with the same label, pill and wrap to measure. The card's own
    // contract stays pinned in jsdom (tests/components/launchLock.upsells.test.jsx).
    const card = page.getByTestId('realm-palette-locked');
    await expect(card).toBeVisible({ timeout: 20_000 });
    const button = card.getByRole('button', { name: /See Cartographer/i });
    await expect(button).toBeVisible();
    await expect(button.locator('[data-launch-pill]')).toHaveCount(1);
    const box = await button.evaluate((el) => {
      const b = el.getBoundingClientRect();
      const card_ = el.closest('[data-testid="realm-palette-locked"]').getBoundingClientRect();
      // The label is a text node, so the content box is a Range over the button's contents.
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0);
      return {
        left: b.left, right: b.right,
        contentLeft: Math.min(...rects.map((r) => r.left)),
        contentRight: Math.max(...rects.map((r) => r.right)),
        cardLeft: card_.left, cardRight: card_.right,
        wrap: getComputedStyle(el).flexWrap,
      };
    });
    expect(box.contentLeft, 'the label starts inside the button').toBeGreaterThanOrEqual(box.left - EPS);
    expect(box.contentRight, 'the pill ends inside the button').toBeLessThanOrEqual(box.right + EPS);
    expect(box.left).toBeGreaterThanOrEqual(box.cardLeft - EPS);
    expect(box.right).toBeLessThanOrEqual(box.cardRight + EPS);
    expect(box.wrap).toBe('wrap');
  });

  if (!LAUNCH_SHOWN) test(`(a) the Realm sidebar's locked gate draws no launch-locked button until launch at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    // The Realm stands behind its door (src/lib/underDevelopment.js): this arm opens that one
    // door for its own page (e2e/support/openDoors.js); every other door stays closed.
    await openDoors(page, [DOOR.REALM]);
    await page.goto('/realm');
    await settleRoute(page);
    // ⚠ THE SUBJECT MOVED, AND THE DEFECT MOVED WITH IT. Owner defect (a) was the Instant
    // World card's LOCKED button, whose label and "Available at launch" pill could not wrap
    // inside the Realm's 240px sidebar and spilled out of both sides. Since 7a203fc36 ("The
    // desktop Realm gate is as honest as the phone's, and both doors are true") the palette
    // withholds that card from a non-entitled viewer and draws RealmLockedGate in its place.
    // And the card's guard, `canManageCampaigns`, is the SAME predicate as its own
    // `canGenerate`, so `premiumReachClosed` is always false at the one live mount: the
    // LOCKED Instant World button is unreachable on the live surface by construction, and
    // this arm's anonymous visit could never reach it again. That commit's own body says
    // where the measurement went — "Its wrap site follows the pill from RealmDashboard to
    // RealmLockedGate in the census" — so the arm follows it, to the live locked control in
    // the same 240px sidebar, with the same label, pill and wrap to measure. The card's own
    // contract stays pinned in jsdom (tests/components/launchLock.upsells.test.jsx).
    // RE-POINTED BY THE OWNER'S ORDER OF 2026-12-18 ("For now we can hide the purple buttons because that's for launch"; the
    // chair's ruling of 00:08 UTC on 2026-12-19, (ii)): the site ships with the launch-locked controls hidden, so the locked
    // card's "See Cartographer" with its pill (whose wrap inside the 240px sidebar this arm measured) is not drawn. The arm
    // reads the same card at the same width and holds that it stands with no launch-locked button and no launch skin in it.
    const card = page.getByTestId('realm-palette-locked');
    await expect(card).toBeVisible({ timeout: 20_000 });
    await expect(card.getByRole('button', { name: /See Cartographer/i })).toHaveCount(0);
    await expect(card.locator('[data-skin="launch"], [data-launch-pill]')).toHaveCount(0);
  });

  // RE-AIMED (CURES BROWSER 2, the chair's word of 20:22 UTC on 2026-12-18): since SITE-PAGE PRICING 4 (B) (`66d543bcfe`) the
  // plans stand in one ruled table and the Surveyor is a block of its own, `section[aria-labelledby="tier-surveyor-name"]`. KEPT
  // the two assertions that still have a subject: no paragraph box grows past its text; the block's own children sit one gap
  // apart (the old ceiling of 24). RETIRED BY THAT RULING, BY NAME: "the CTAs stay level" (the Surveyor's against the
  // Wanderer's): the plans no longer stand side by side, so there is no level to hold; where each plan's press stands is
  // pinned by tests/ui/pricingPageBands.test.jsx, "tier-row cards: the CTA is last ...".
  test(`(b) the Surveyor's block reads straight down: no paragraph grows past its text, its children one gap apart, at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/pricing');
    await settleRoute(page);
    const surveyor = page.locator('section[aria-labelledby="tier-surveyor-name"]');
    await expect(surveyor).toBeVisible({ timeout: 20_000 });
    const m = await page.evaluate(() => {
      const s = document.querySelector('section[aria-labelledby="tier-surveyor-name"]');
      const kids = [...s.children];
      const rect = (el) => el.getBoundingClientRect();
      const paragraphSlack = [...s.querySelectorAll('p')].map((k) => {
        const range = document.createRange();
        range.selectNodeContents(k);
        return rect(k).height - range.getBoundingClientRect().height;
      });
      const contentGaps = kids.slice(1).map((k, i) => ({
        gap: rect(k).top - rect(kids[i]).bottom,
        subHead: k.matches('h3.pr-h3-gap'),
      }));
      return { paragraphSlack, contentGaps };
    });
    expect(m.paragraphSlack.length, 'presence control: the block\'s paragraphs').toBeGreaterThan(1);
    expect(m.contentGaps.length, 'presence control: the block\'s children').toBeGreaterThan(2);
    for (const slack of m.paragraphSlack) expect(slack, 'no paragraph box grows past its text').toBeLessThanOrEqual(6);
    // RULED (the chair, seating CURES BROWSER 3, 2026-12-18): the block's gaps measure 24, 16, 32, 8, 16, 16, 32, 8 px, and
    // the two of 32 stand above its two sub-heads, which the sheet gives that gap by name (`.sg .pr-h3-gap`, 32 px). OLD: every
    // gap at most 24. NEW: every gap at most 24, BUT the gap above a sub-head of that class, which is exactly 32.
    expect(m.contentGaps.filter((g) => g.subHead).length, 'presence control: the block\'s sub-heads').toBeGreaterThan(0);
    for (const { gap, subHead } of m.contentGaps) {
      if (subHead) expect(Math.round(gap), 'the gap above a sub-head is the sheet\'s 32').toBe(32);
      else expect(gap, 'the block\'s children sit one gap apart').toBeLessThanOrEqual(24);
    }
  });
}

// RE-AIMED (LANDING FOG 1, the owner's order of 2026-12-19, "creep up like a fog or cloud"): the tail no longer fades by
// a straight mask on the scene. The scene's veil is its fog bank, painted past its box, and the bank's foot thins from
// the tail's top into the film through the scene's own generated outline, so still no plain strip sits under the shaft.
// What the browser paints there is measured by e2e/landing-fog.spec.js; this arm holds the wiring.
test('(c) every cream stop fades its empty tail into the film, so no plain strip sits under the shaft', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await page.waitForSelector('#commons', { timeout: 30_000 });
  await settleRoute(page);
  const stops = await page.evaluate(() => [...document.querySelectorAll('section.sf-landing-scene-cream')].map((section) => {
    const style = getComputedStyle(section);
    const bank = getComputedStyle(section, '::before');
    return {
      id: section.id, pad: style.paddingBottom, ground: style.backgroundColor, mask: style.maskImage || style.webkitMaskImage,
      bankMask: bank.maskImage || bank.webkitMaskImage, bankGround: bank.backgroundColor, bankBottom: bank.bottom,
      bankFoot: (bank.maskSize || bank.webkitMaskSize).split(',').pop().trim(), side: section.closest('[data-skin]')?.dataset.skin,
    };
  }));
  expect(stops.map((s) => s.id)).toEqual(['forge', 'voice', 'realm', 'commons']);
  for (const stop of stops) {
    expect(stop.pad).toBe('84px');
    expect(stop.ground, `${stop.id} lays no flat veil of its own`).toBe('rgba(0, 0, 0, 0)');
    expect(stop.mask, `${stop.id} draws no straight mask`).toBe('none');
    // RE-AIMED (one paper on every page, 2026-12-25): old, a cream of the landing's own (247, 240, 228); new, the site's one paper, 251, 245, 230
    // RE-AIMED 2026-12-26 (every paper is a sheet of vellum, by the owner's order of that day; styles/night.css): the paper is the hair side, 244, 233, 207, or
    // the flesh side, 247, 238, 217, and the bank is nine tenths of the side the scene lies on
    const paper = { hair: [244, 233, 207], flesh: [247, 238, 217] }[stop.side];
    expect(paper, `${stop.id} lies on one of the two sides`).toBeDefined();
    const [r, g, b, a] = stop.bankGround.replace(/^color\(srgb/, '').match(/[\d.]+/g).map(Number);
    expect([...[r, g, b].map((v) => Math.round(v * 255)), a], `${stop.id}'s bank is the veil`).toEqual([...paper, 0.9]);
    const layers = stop.bankMask.split(/,\s*(?=url|linear)/);
    expect(layers, `${stop.id}'s bank: head, flat veil, foot`).toHaveLength(3);
    expect(layers[0]).toMatch(/^url\("data:image\/svg\+xml/);
    expect(layers[2]).toMatch(/^url\("data:image\/svg\+xml/);
    expect(parseFloat(stop.bankBottom), `${stop.id}'s bank reaches past its foot`).toBeLessThan(0);
    // the foot's band begins at the tail's top less the slack (24): 135 (15vh at 900) + 84 - 24
    expect(stop.bankFoot, `${stop.id}'s foot thins from its tail's top`).toBe('100% 195px');
  }
});

test('the phone landing does not scroll sideways, and is the hero and the paper with the three samples', async ({ page }) => {
  // ⚠ THIS ARM USED TO WAIT FOR #commons. §934.27 took the desk's below-fold OFF the phone;
  // since the owner's word of 2026-12-26 one paper with the three sample settlements stands
  // there (RE-AIMED). It settles on that paper, and measures that nothing of the desk's
  // below-fold is mounted, and that the page asks for no painting but the hero's and the
  // three cards' own.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.waitForSelector('section.sf-landing-hero', { timeout: 30_000 });
  await page.waitForSelector('#samples a[href^="/gallery/"]', { timeout: 30_000 });
  await settleRoute(page);
  const m = await page.evaluate(() => {
    const main = document.querySelector('main');
    const hero = document.querySelector('section.sf-landing-hero');
    // ⛔ THE CENSUS IS THE LANDING'S OWN BODY, NOT THE DOCUMENT. §934.27 rules the phone
    // landing "the hero alone on its one painting" AND, in the same sentence, keeps the
    // chrome: "the hero fills the viewport between the arrow header (logo and Sign In,
    // §934.26) and the bottom bar". The painted arrow's filler is chrome on every page;
    // counting it made this arm read 12 images against 1 in CI (job 106141849116), four
    // of them the header's own painting. `--page-bg` on the shell is in the same class:
    // on `home` the wrapper carries NEITHER `.page-bg` NOR `.page-painted`
    // (config/pageBackgrounds.js), so the custom property is a value no rule consumes and
    // no byte is fetched for it — a DOM artefact, not a painting on the landing.
    const body = main ? [main, ...main.querySelectorAll('*')] : [];
    return {
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
      belowFold: ['forge', 'voice', 'realm', 'commons', 'closer'].filter((id) => document.getElementById(id)),
      heroMinH: getComputedStyle(hero).minHeight,
      mainCount: document.querySelectorAll('main').length,
      heroInMain: Boolean(main && hero && main.contains(hero)),
      images: body
        .flatMap((el) => [...String(el.getAttribute('style') || '').matchAll(/url\((['"]?)([^'")]+)\1\)/g)])
        .map((x) => x[2])
        // RE-AIMED: the landing's press is an ink blot (BLOT 1, d21ccdef28), its shape a drawing written out in its own style; the
        // references inside that drawing ("%23l" and its fellows) point at the drawing's own gradients and name no picture
        .filter((u) => !/^(%23|#)/.test(u))
        .concat(body.filter((el) => /^(IMG|PICTURE|VIDEO)$/.test(el.tagName)).map((el) => el.tagName)),
    };
  });
  expect(m.scroll).toBeLessThanOrEqual(m.client);
  expect(m.belowFold, 'a below-fold section mounted at phone width').toEqual([]);
  // The hero really fills the band: a min-height in px, at least most of the viewport.
  expect(Number.parseFloat(m.heroMinH)).toBeGreaterThan(600);
  // ⛔ ANTI-VACUITY FOR THE SCOPE: the census counts nothing outside <main>, so a page with
  // no <main>, or a hero that has left it, would satisfy "one image" by measuring an empty
  // set. Both are asserted before the count is believed.
  expect(m.mainCount, 'the landing has no single <main> for the census to scope to').toBe(1);
  expect(m.heroInMain, 'the hero is not inside <main>, so the census is not the landing body').toBe(true);
  // the hero's scene is the one ground; besides it the three cards' own pictures, and nothing else.
  expect(m.images.filter((u) => u !== 'IMG')).toEqual([expect.stringMatching(/still-0-desk/)]);
  expect(m.images.filter((u) => u === 'IMG')).toHaveLength(3);
});

test('the TABLET landing keeps the below fold, and its two-column track never exceeds its column', async ({ page }) => {
  // 640 to 1023 px: the below fold still mounts (§934.27 moves the phone only), so the
  // grid-track measurement the phone arm used to carry lives here, at the narrowest width
  // that still draws it — which is also the tightest column the track has to fit.
  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto('/');
  await page.waitForSelector('#commons', { timeout: 30_000 });
  await settleRoute(page);
  const widths = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
    // RE-AIMED (CURES BROWSER 2): each cream scene of Home's lower part stands on one sheet of paper (CURES LOOK 4 (h1)(a),
    // `e5991aa32d`), so the two-column grid is the first grid inside the scene's sheet, no longer the scene's own child
    forgeTrack: getComputedStyle([...document.querySelectorAll('#forge div')].find((d) => getComputedStyle(d).display === 'grid')).gridTemplateColumns,
  }));
  expect(widths.scroll).toBeLessThanOrEqual(widths.client);
  expect(Number.parseFloat(widths.forgeTrack)).toBeLessThanOrEqual(widths.client);
});
