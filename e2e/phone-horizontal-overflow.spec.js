/**
 * phone-horizontal-overflow.spec.js — WHAT A PHONE CAN REACH: NO PUBLIC ROUTE SCROLLS
 * SIDEWAYS, AND EVERY ROUTE'S LAST CONTROL CAN BE SCROLLED TO.
 *
 * ── WHY THIS EXISTS (owner, 2026-09-19: "watch out for this overflow regarding
 * phone view") ─────────────────────────────────────────────────────────────────
 * A browser walk found /create 52px wider than its own viewport at 391px —
 * `documentElement.scrollWidth` 437 against `clientWidth` 385. The cause was one
 * span: an unresolved copy key (`pricing.tiers.founder.priceSub`), 29 unbreakable
 * characters in a baseline flex row, cured in ODQ §934.22 car 1.
 *
 * Curing the span is not the same as curing the CLASS. Horizontal overflow on a
 * phone has no single source — a long unbroken token, a fixed `width`, a negative
 * margin, an image without `max-width`, a table, a `100vw` beside a padded parent —
 * and NOTHING in this estate measured it. Every instrument it has for phone layout
 * reads SOURCE (the phone-floor censuses) or runs in jsdom, which computes no layout
 * at all and cannot see a pixel of it.
 *
 * ⭐ SO THIS IS THE ONE MEASUREMENT, IN A REAL ENGINE. Chromium, 375×812 — the
 * narrowest common phone, narrower than the 391 the walk used, so a page that passes
 * here passes there.
 *
 * ── THE ROUTE LIST IS DERIVED, NOT TYPED ───────────────────────────────────────
 * From `staticUrls()` in scripts/generate-sitemap.mjs, which reads ROUTES in
 * src/lib/routes.js and drops the noindex and retired views. That is the SAME
 * enumeration tests/build/sitemap.test.js holds the committed sitemap to, so a new
 * public route joins this sweep the day it ships and cannot be forgotten into it.
 *
 * ── THE FAILURE MESSAGE IS THE POINT ───────────────────────────────────────────
 * "scrollWidth 437 > clientWidth 375" is a fact nobody can act on. On failure this
 * walks every element whose right edge is past the viewport, sorts by how far, and
 * prints the tag, id, classes and the head of the text for the worst offenders —
 * so the reader is handed the element, not a symptom.
 *
 * ── THE SECOND MEASUREMENT: VERTICAL REACHABILITY (the owner, 2026-09-19) ──────
 * "note how the See Cartographer and the button for instant generate settlements are
 * cut off and can't be scrolled down to." The library's realm gate sat BETWEEN a fixed
 * header and the only scrolling region of a fixed-height column inside an
 * `overflow: hidden` ancestor, so its last controls were squeezed and then clipped, and
 * no amount of scrolling reached them. Horizontal overflow is loud — the page slides
 * under your thumb. THIS defect is silent: the page looks finished and a control simply
 * is not there.
 *
 * So each route is also scrolled to its end and every interactive element is measured
 * against the bottom bar's top edge. The bar's height is READ FROM THE PAGE (the fixed
 * `nav` the shell renders), never typed here, so a taller bar tightens the assertion
 * instead of silently invalidating it. The failure names the element, as the horizontal
 * arm does.
 *
 * ⚠ FONTS SETTLE FIRST. A fallback face measures differently from the loaded one and
 * a race here would make this flaky in exactly the way that gets a spec deleted, so
 * every assertion waits on `document.fonts.ready` plus a frame.
 *
 * ── ⛔ AND THE PAGE HAS TO BE THE PAGE (CURE-P, 2026-09-20) ────────────────────
 * PR #53's browser job came back green on one CI run and `1 failed · 2 flaky` on
 * another AT THE SAME COMMIT, with /about/guide and /founders reporting controls
 * thousands of pixels "under the bar". Neither was a layout defect. This spec was
 * measuring pages that were not finished: `networkidle` does not wait for a route's
 * own lazily-imported view, and one `scrollTo` does not hold a page that is still
 * growing at its end. Both faces of that are cured at the top of this file rather
 * than route by route, and BOTH of the instrument's new obligations are negative-
 * controlled at the foot of it: `settle` now waits for the view to mount, and
 * `unreachable` re-scrolls until the page has come to rest, saying so when it
 * cannot. NOTHING HERE WAS WEAKENED TO ACHIEVE IT: no assertion was dropped, no
 * tolerance widened, no timeout raised, no retry added. Two assertions were ADDED.
 */
import { expect, test } from '@playwright/test';
import { staticUrls } from '../scripts/generate-sitemap.mjs';
import { BOTTOM_NAV_ATTR } from '../src/lib/chromeInsets.js';
import { ABOUT_UNITS } from '../src/lib/aboutMapping.js';
import { surveyorButtonShownInBuild } from './support/launchControls.js';

// THE OWNER (2026-12-19): "Hide the ask the surveyor button for now" (src/lib/launchGate.js surveyorButtonShown). The
// Surveyor's cases below run their old bodies, letter for letter, where the build shows the tab; where it hides it, the one
// case at the file's end holds that no tab is drawn. The branch is read from the build's own settings.
const SURVEYOR_SHOWN = surveyorButtonShownInBuild();

/** The narrowest common phone. Narrower than the 391px the walk used, deliberately. */
test.use({ viewport: { width: 375, height: 812 } });

/**
 * Every indexable public path, origin stripped, de-duplicated. `staticUrls()` fans
 * the compendium out to one URL per section page (/compendium/<slug>, the owner's
 * word of 2026-11-10); each section can overflow on its own. The query is kept for
 * any route that still carries one.
 */
const ROUTES = [...new Set(
  staticUrls().map(({ loc }) => new URL(loc).pathname + new URL(loc).search),
)];

/**
 * ⛔ THE VIEW'S OWN CHUNK HAS TO BE ON THE PAGE BEFORE ANY OF THIS MEASURES A PIXEL,
 * AND WAITING FOR IT IS THE ONE THING `settle` WAS MISSING (CURE-P, 2026-09-20).
 *
 * `networkidle` is not that condition. Vite serves this app's routes as ~780
 * on-demand module transforms, and a quiet 500ms gap in that stream satisfies
 * `networkidle` while the route's own lazily-imported view is still in flight —
 * so the shell, its header and its footer are all the instrument sees. MEASURED
 * at CPU throttle 7x: three of eight measurements judged an 11-control, 1093px
 * SHELL and reported clean, where /about/guide's real page is 40 controls and
 * 10502px. The anti-vacuity count below cannot catch that, because the shell's
 * own chrome draws those 11 controls: `pageControls > 0` passes on a page the
 * view never reached. The same race resolving two frames later is the FALSE RED
 * CI reported (job 106158996888) — the full page's controls read at the shell's
 * scroll position.
 *
 * `[data-sf-route-loading]` is the hook the product already exposes for exactly
 * this (AppViews.jsx's `Loading`, whose own comment names this use), and the
 * same one `arrow-header`, `pinned-footer`, `visual-polish` and
 * `realm-herald-gate` already wait on. No bound is raised to add it: it runs at
 * the suite's default action timeout, and a route whose view never arrives says
 * so instead of timing out on a locator that was never going to appear.
 */
async function routeMounted(page, route) {
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'))
    .catch(() => {
      throw new Error(`${route}: the route's own view chunk never mounted — the page is still `
        + 'showing the shell\'s loading fallback, so every measurement below would be of the '
        + 'shell rather than of the view. This is a load failure on the route, not a layout '
        + 'defect: check the dev server log for a transform error.');
    });
}

/** Settle the page: the view mounted, fonts loaded, one frame painted, no in-flight navigation. */
async function settle(page, route) {
  await routeMounted(page, route);
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.evaluate(async () => {
    if (document.fonts?.ready) await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}

/**
 * The page's own measurement of itself, plus — when it overflows — WHO.
 * Runs entirely in the page so the element handles never cross the boundary.
 */
async function measure(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const over = [];
    for (const el of document.querySelectorAll('*')) {
      const r = el.getBoundingClientRect();
      // Zero-area nodes cannot push the document wider; skip them so the report
      // names things a reader can find on the screen.
      if (r.width === 0 || r.height === 0) continue;
      if (r.right > window.innerWidth + 0.5) {
        over.push({
          past: Math.round((r.right - window.innerWidth) * 100) / 100,
          right: Math.round(r.right * 100) / 100,
          width: Math.round(r.width * 100) / 100,
          tag: el.tagName.toLowerCase(),
          id: el.id || '',
          cls: (typeof el.className === 'string' ? el.className : '').slice(0, 60),
          text: (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 70),
        });
      }
    }
    over.sort((a, b) => b.past - a.past);
    return {
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      innerWidth: window.innerWidth,
      over: over.slice(0, 8),
      overCount: over.length,
    };
  });
}

const report = (route, m) => `\n${route} overflows its viewport horizontally.\n`
  + `  documentElement.scrollWidth ${m.scrollWidth} > clientWidth ${m.clientWidth} `
  + `(over by ${m.scrollWidth - m.clientWidth}px at ${m.innerWidth}px wide)\n`
  + `  ${m.overCount} element(s) reach past the viewport; the worst:\n`
  + m.over.map((o) => `    +${o.past}px  <${o.tag}${o.id ? `#${o.id}` : ''}`
    + `${o.cls ? ` class="${o.cls}"` : ''}>  w=${o.width}  "${o.text}"`).join('\n')
  + '\n\n  A phone page must never scroll sideways. The usual causes: an unbroken token '
  + '(a URL, an unresolved copy KEY — see ODQ §934.22 car 1), a fixed width, a negative '
  + 'margin, an image without max-width, or 100vw inside a padded parent.\n';

test.describe('phone layout — no horizontal overflow at 375px', () => {
  test('the route list is derived and non-empty (anti-vacuity)', () => {
    // ⛔ Without this the sweep below is a green that visited nothing. The floor is
    // the measurement at landing, and it moves only when a public route really does.
    expect(ROUTES.length, 'the public route enumeration is empty — has ROUTES or the '
      + 'sitemap generator moved?').toBeGreaterThanOrEqual(8);
    expect(ROUTES, 'the landing page is not in the sweep').toContain('/');
    // RE-AIMED (CURES BROWSER 1): Create's page is /forge since STRICT L 1 unit (F) (the owner's word of 2026-12-16).
    expect(ROUTES, 'the Create page — where the overflow was found — is not in the sweep')
      .toContain('/forge');
  });

  for (const route of ROUTES) {
    test(`${route} fits its viewport`, async ({ page }) => {
      await page.goto(route);
      await settle(page, route);
      const m = await measure(page);
      // The measurement is asserted, not the element list: a page may legitimately
      // have a child reaching past the fold inside its own scroller (a horizontal
      // strip), and what is forbidden is the DOCUMENT growing.
      expect(m.scrollWidth, report(route, m)).toBeLessThanOrEqual(m.clientWidth);
    });
  }
});

/** The end-reaching loop's stated bound, and how many settled frames end it. */
const REACH_END_BOUND_MS = 5_000;
const REACH_END_STABLE_FRAMES = 3;

/**
 * Scroll the document AND every scrolling region to its end, then report every
 * interactive element whose bottom edge still sits under the fixed bottom bar.
 *
 * ⛔ EVERY SCROLLER, NOT JUST THE DOCUMENT. The defect this exists for was a control
 * inside a fixed-height column: the window was already at its end and the control was
 * still out of reach. So each element with a real overflow is scrolled to its own end
 * first, and only then is the geometry read.
 *
 * ⚠ ONLY WHAT A READER COULD USE IS JUDGED. A control that is `display:none`, zero-area,
 * inside a closed dialog or `aria-hidden` is not a reachability failure — it is not on
 * the page. A control that is VISIBLE and under the bar is.
 *
 * ⛔ AND THE BAR'S OWN SEATS ARE NOT THE PAGE. This judged EVERY control in the document
 * against the bar's top edge, the bar's five seats included — and a seat in a bar pinned
 * to `bottom: 0` ends at the viewport's bottom edge BY DEFINITION, which is the bar's own
 * height below the floor. So the instrument convicted the bar of sitting under itself on
 * every route it walked (27 reds, CI job 106141849116: five controls, `bottom: 812,
 * past: 45`, identically on all 27). The bar is now found by its DECLARED hook
 * (BOTTOM_NAV_ATTR, src/lib/chromeInsets.js) rather than by the shape "the first <nav>
 * whose computed position is fixed", its own descendants are exempt, and `barFound` is
 * asserted — because the shape's other failure mode is the silent one: the day the bar
 * stops matching, the floor becomes the viewport bottom and every route reports clean.
 *
 * ⛔ THE ANTI-VACUITY COUNT IS THE PAGE'S CONTROLS, NOT THE DOCUMENT'S. The bar draws five
 * controls on every route no matter what the view does, so a count over the document would
 * be satisfied by the chrome alone — which is precisely the thrown-lazy-chunk case the
 * count exists to catch.
 *
 * ⛔ AND IT HAS TO ACTUALLY REACH THE END (CURE-P, 2026-09-20). The claim this
 * instrument makes in its own failure text is "at the end of EVERY scroller they
 * still sit below the bar". One `scrollTo` plus two animation frames is not that
 * claim: a page that mounts a section, decodes an image or lands a lazy chunk
 * after that scroll is no longer at its end, and every control the growth pushed
 * down is then reported as unreachable. MEASURED: /founders grows 235px after the
 * first scroll, and 123 of those px are what put its footer's seven controls
 * 60–168px under the bar in CI job 106158996888 and in this lane's reproduction
 * at CPU throttle 7x, to the pixel.
 *
 * So: scroll every scroller and the window to their ends, wait a frame, and do it
 * again until the document's scroll height is UNCHANGED, the window is within a
 * pixel of its end, and every inner scroller is within a pixel of its own end —
 * for three consecutive frames. MEASURED COST of that loop on a settled page:
 * 4 rounds / 45–59ms, and 6 rounds / 126–142ms on a page that was still growing,
 * both at CPU throttle 7x on the lane's box. The bound below is ~35x the worst of
 * those, and it is a BOUND, not a timeout: nothing waits on it when the page is
 * settled, and a page still growing when it expires is its own red with its own
 * message (asserted at every call site) rather than a silent measurement of a
 * page that was never at its end.
 */
async function unreachable(page) {
  const reach = await page.evaluate(async ({ bound, stableFrames }) => {
    const doc = document.documentElement;
    const frame = () => new Promise((r) => requestAnimationFrame(() => r()));
    // ⛔ OVERFLOWING IS NOT THE SAME AS SCROLLABLE, AND ONLY THE SECOND CAN BE
    // "AT ITS END". The set below is the one the instrument has always pushed to
    // its end — every box whose content overflows it — and pushing an
    // `overflow: hidden` box is a harmless no-op. Asking whether that box ARRIVED
    // is not harmless: its scrollTop is pinned at 0 for ever, so a rest condition
    // that waits for it never comes. (It did not: this loop span 301 rounds over
    // 5,013ms on /create, reporting the document 0px short of its own end and
    // three inner scrollers eternally not at theirs.) Content clipped inside a
    // hidden box is a real defect, but it is a DIFFERENT one, and the geometry
    // below already judges those controls where they actually sit.
    const scrollableEnough = (el) => {
      if (el === document.scrollingElement) return true;
      const overflowY = getComputedStyle(el).overflowY;
      return overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay';
    };
    // Re-derived every round: the set of scrollers is itself a function of the
    // layout, so a page that grows can grow a NEW scroller the first pass missed.
    const scrollEverythingToItsEnd = () => {
      const scrollers = [document.scrollingElement, ...document.querySelectorAll('*')]
        .filter((el) => el && el.scrollHeight - el.clientHeight > 2);
      for (const el of scrollers) el.scrollTop = el.scrollHeight;
      window.scrollTo(0, doc.scrollHeight);
      return scrollers.filter(scrollableEnough);
    };
    const startedAt = Date.now();
    let stable = 0;
    let previousHeight = -1;
    let rounds = 0;
    let shortOfEndBy = 0;
    let scrollersNotAtEnd = 0;
    while (Date.now() - startedAt < bound) {
      rounds += 1;
      const scrollables = scrollEverythingToItsEnd();
      await frame();
      const height = doc.scrollHeight;
      shortOfEndBy = Math.round((height - doc.clientHeight) - window.scrollY);
      scrollersNotAtEnd = scrollables
        .filter((el) => el.scrollHeight - el.clientHeight - el.scrollTop > 1).length;
      const atEnd = Math.abs(shortOfEndBy) <= 1 && scrollersNotAtEnd === 0;
      stable = (height === previousHeight && atEnd) ? stable + 1 : 0;
      previousHeight = height;
      if (stable >= stableFrames) break;
    }
    return {
      reachedEnd: stable >= stableFrames,
      reachRounds: rounds,
      reachMs: Date.now() - startedAt,
      reachHeight: doc.scrollHeight,
      shortOfEndBy,
      scrollersNotAtEnd,
    };
  }, { bound: REACH_END_BOUND_MS, stableFrames: REACH_END_STABLE_FRAMES });

  const measured = await page.evaluate((attr) => {
    const bar = document.querySelector(`[${attr}]`);
    const barTop = bar ? bar.getBoundingClientRect().top : window.innerHeight;
    const floor = Math.min(barTop, window.innerHeight);
    const visible = (el) => {
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
      if (el.closest('[aria-hidden="true"]')) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const CONTROLS = 'button, a[href], input, select, textarea, [role="button"]';
    // The PAGE's controls: everything the document draws, minus the bar's own seats.
    const owned = [...document.querySelectorAll(CONTROLS)].filter((el) => !(bar && bar.contains(el)));
    const under = owned
      .filter(visible)
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.bottom > floor + 1)
      .map(({ el, r }) => ({
        tag: el.tagName.toLowerCase(),
        name: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 60),
        bottom: Math.round(r.bottom),
        past: Math.round(r.bottom - floor),
      }));
    return {
      barFound: Boolean(bar),
      floor: Math.round(floor),
      barHeight: bar ? Math.round(window.innerHeight - barTop) : 0,
      innerHeight: window.innerHeight,
      under: under.slice(0, 8),
      underCount: under.length,
      controls: document.querySelectorAll(CONTROLS).length,
      pageControls: owned.length,
    };
  }, BOTTOM_NAV_ATTR);
  return { ...measured, ...reach };
}

/**
 * The red a page that never stopped growing gets. It is deliberately NOT the
 * reachability report: nothing was measured at the end, so naming elements would
 * be naming them at an arbitrary scroll position.
 */
const reachEndReport = (route, m) => `\n${route} never came to rest at its end: after `
  + `${m.reachRounds} rounds over ${m.reachMs}ms of scrolling every scroller to its end, the `
  + `document still stands ${m.shortOfEndBy}px short of its own end (scroll height `
  + `${m.reachHeight}px, ${m.scrollersNotAtEnd} inner scroller(s) not at their end).\n\n  `
  + 'Nothing below was measured, because a page that is still growing is not at the end this '
  + 'instrument claims to measure from. Either the view is still mounting content after the '
  + 'page reports settled (an animation, a polling fetch, an image without reserved height), '
  + 'or a scroll handler is fighting the scroll. Find what is still moving before reading any '
  + 'reachability number from this route.\n';

const reachReport = (route, m) => `\n${route} has ${m.underCount} control(s) a phone `
  + `cannot scroll to: at the end of every scroller they still sit below ${m.floor}px, `
  + `which is the top of the ${m.barHeight}px bottom bar in a ${m.innerHeight}px viewport.\n`
  + `  (${m.pageControls} of the page's own controls were judged; the bar's own seats are not `
  + 'among them.)\n'
  + m.under.map((u) => `    +${u.past}px under the bar  <${u.tag}>  "${u.name}"`).join('\n')
  + '\n\n  Cure it at the LAYOUT ROOT, never per card: a content column must not be a '
  + 'fixed-height box inside `overflow: hidden` with controls outside its one scroller, '
  + "and the page's bottom reserve must be derived from the bar's height plus the "
  + 'safe-area inset rather than from a constant (ODQ §934.27 / the owner, 2026-09-19).\n';

test.describe('phone layout — every route reaches its last control at 375px', () => {
  for (const route of ROUTES) {
    test(`${route} can be scrolled to its end`, async ({ page }) => {
      await page.goto(route);
      await settle(page, route);
      const m = await unreachable(page);
      // ⛔ ANTI-VACUITY, BOTH WAYS. A page that rendered no controls satisfies "nothing is
      // under the bar" trivially, which is exactly what a thrown lazy chunk leaves behind —
      // and the count has to EXCLUDE the bar, which draws five seats on every route however
      // badly the view failed. A bar the walk cannot find is the other vacuous green: the
      // floor silently becomes the viewport bottom and every route reports clean.
      expect(m.barFound, `${route}: the bottom bar carries no ${BOTTOM_NAV_ATTR} hook, so the `
        + 'floor is the viewport edge and this measurement means nothing').toBe(true);
      // ⛔ AND THE THIRD VACUOUS GREEN: a measurement taken somewhere short of the end.
      // It is asserted BEFORE the list, because a list read off a page that was still
      // growing is neither a pass nor a fail, it is a number from the wrong moment.
      expect(m.reachedEnd, reachEndReport(route, m)).toBe(true);
      expect(m.pageControls, `${route} rendered no interactive element of its own`).toBeGreaterThan(0);
      expect(m.under, reachReport(route, m)).toEqual([]);
    });
  }

  test('THE LIBRARY: the realm gate\'s own controls are reachable (the owner\'s screenshot)', async ({ page }) => {
    // The named controls, pinned by name rather than by count, because THEY are what the
    // owner found cut off. The library is where a phone reader meets the gate card.
    await page.goto('/settlements');
    await settle(page, '/settlements');
    // ⛔ AND THE LIBRARY HAS A SECOND READINESS CONDITION OF ITS OWN, WHICH IT DECLARES:
    // while `savesLoading` is true (useOwnerScopedSaves.js initialises it to `true`, so it
    // is true at the panel's first paint) SettlementsPanel.jsx draws a skeleton carrying
    // `role="status" aria-label="Loading saves"` INSTEAD of the folders and cards. Measuring
    // reachability against three skeleton rows is measuring the wrong page, and the gate card
    // this arm exists for is not on it yet. The page's own <h1> is waited for first so the
    // skeleton's absence cannot be read off a document the panel has not mounted into.
    await expect(page.getByRole('heading', { name: 'Library', exact: true })).toBeVisible();
    await expect(page.getByRole('status', { name: 'Loading saved settlements' })).toHaveCount(0);
    const m = await unreachable(page);
    expect(m.barFound, 'the bottom bar carries no hook, so this measurement means nothing').toBe(true);
    expect(m.reachedEnd, reachEndReport('/settlements', m)).toBe(true);
    expect(m.pageControls, 'the library rendered no interactive element of its own').toBeGreaterThan(0);
    expect(m.under, reachReport('/settlements', m)).toEqual([]);
    const named = await page.evaluate(() => [...document.querySelectorAll('button')]
      .map((b) => (b.getAttribute('aria-label') || b.textContent || '').trim())
      .filter((t) => /See Cartographer|^Sign in$|Generate a settlement|Instant/i.test(t)));
    // Not an assertion that they EXIST — the library's state decides that — but if any
    // of them is drawn, the arm above has already proved it is reachable. Recorded so a
    // reader of a green run knows which controls were on the page when it passed.
    expect(Array.isArray(named)).toBe(true);
  });

  test('NEGATIVE CONTROL: a control planted under the bar is still convicted', async ({ page }) => {
    // ⛔ EXEMPTING THE BAR'S OWN SEATS IS A HOLE CUT IN THE INSTRUMENT, AND THIS IS THE
    // PROOF THAT IT IS ONLY THAT HOLE. Every arm above is an assertion that a list is
    // EMPTY, and an exemption that grew one element too wide would make all 27 of them
    // pass forever on a page whose last control really was unreachable. So a visible
    // button is planted in the page's own body, fixed exactly where the bar sits, and the
    // SAME `unreachable()` the sweep runs has to name it.
    await page.goto('/');
    await settle(page, '/');
    const clean = await unreachable(page);
    expect(clean.barFound, 'presence control: the bar was found by its declared hook').toBe(true);
    expect(clean.reachedEnd, reachEndReport('/', clean)).toBe(true);
    expect(clean.under, 'presence control: the landing is clean before the plant').toEqual([]);

    await page.evaluate(() => {
      const plant = document.createElement('button');
      plant.type = 'button';
      plant.textContent = 'PLANTED under the bar';
      // Fixed to the viewport's bottom edge: the same geometry the bar's own seats have,
      // and the geometry a clipped panel's last control ends up with.
      plant.style.cssText = 'position:fixed;left:0;bottom:0;width:120px;height:40px;z-index:1';
      document.querySelector('main').appendChild(plant);
    });

    const planted = await unreachable(page);
    expect(
      planted.underCount,
      'the instrument stopped convicting a control under the bar — the bar exemption is too wide',
    ).toBe(1);
    expect(planted.under[0].name).toBe('PLANTED under the bar');
    expect(planted.under[0].past, 'the plant sits under the bar by the bar\'s own height')
      .toBe(planted.barHeight);
    expect(planted.pageControls, 'the plant joined the page\'s own controls, not the bar\'s')
      .toBe(clean.pageControls + 1);
  });

  test('NEGATIVE CONTROL 2: a page that GROWS after the first scroll is still measured at its true end', async ({ page }) => {
    // ⛔ THE END-REACHING LOOP IS THE SECOND HOLE CUT IN THIS INSTRUMENT, AND THIS IS THE
    // PROOF THAT IT IS ONLY THAT HOLE (CURE-P, 2026-09-20). The loop above re-scrolls until
    // the page stops growing, which is the only honest way to stand where this spec claims
    // to stand. A loop is also exactly the shape that can be made to pass anything: one that
    // gave up quietly, or that treated "I scrolled again" as "I am at the end", would turn
    // all 27 empty-list assertions into greens nobody could ever red.
    //
    // So a page is made to do the thing that reddened /about/guide and /founders in CI job
    // 106158996888 — GROW, by thousands of pixels, in response to the very first scroll —
    // and a control is planted genuinely under the bar at the end it grows to. The SAME
    // `unreachable()` the sweep runs must (a) reach the true end and (b) still convict the
    // one control that really is unreachable.
    //
    // ⭐ THE RED-FIRST IS QUOTED, NOT ASSUMED. Against the pre-cure single-scroll
    // instrument this exact plant convicts NINE controls instead of one: the two plants
    // plus the landing's own Pricing / Feedback & support / Terms / Privacy / Guide /
    // Roadmap / SettlementForge home, at +1666px and +1722px under the bar. Those are the
    // SAME SEVEN CONTROLS, BY NAME, that CI convicted on /founders at +60px and +116px in
    // job 106158996888. The /founders red IS this test's red-first, so a regression here is
    // that CI failure returning, and a reader need not take that on trust.
    await page.goto('/');
    await settle(page, '/');
    const clean = await unreachable(page);
    expect(clean.reachedEnd, reachEndReport('/', clean)).toBe(true);
    expect(clean.under, 'presence control: the landing is clean before the plant').toEqual([]);
    expect(await page.evaluate((attr) => {
      const a = document.querySelector(`[${attr}] [aria-label="Scroll to top"]`);
      return !!a && getComputedStyle(a).visibility === 'hidden';
    }, BOTTOM_NAV_ATTR), 'presence control: at the landing\'s own end the bar\'s "Scroll to top" seat stands hidden').toBe(true);

    const cleanHeight = clean.reachHeight;
    // A SEPARATE TASK from the plant below, so the scroll event this queues is dispatched
    // before the growth listener exists and cannot spring it early. (It did, the first time
    // this control was written: the growth fired on the scroll-to-top, the instrument then
    // scrolled a page that was already its final height, and the control passed while
    // proving nothing.)
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.evaluate(() => {
      // A block that is ten pixels tall until the page is first scrolled DOWN, and three
      // thousand after: a late-mounting section, an image that finally decoded, a lazy
      // chunk that landed.
      const grower = document.createElement('div');
      grower.setAttribute('data-plant', 'late-growth');
      grower.style.cssText = 'position:relative;height:10px;background:transparent';
      // A control in the MIDDLE of the growth. At the page's TRUE end it is about a
      // thousand pixels above the fold and unconvictable; at the PRE-GROWTH end it is
      // about a thousand below the floor. Nothing but whether the instrument came to rest
      // at the end decides its verdict, which is what makes it a test OF THE LOOP rather
      // than of the geometry the loop happens to leave behind.
      const inBlock = document.createElement('button');
      inBlock.type = 'button';
      inBlock.textContent = 'PLANTED inside the late growth';
      inBlock.style.cssText = 'position:absolute;top:1500px;left:0;width:200px;height:40px';
      grower.appendChild(inBlock);
      // Guarded on scrollY so only a scroll that really moves down the page springs it,
      // and removed on that first one so the page comes to rest rather than growing
      // forever (which would be a different defect with a different red).
      const onScroll = () => {
        if (window.scrollY <= 0) return;
        window.removeEventListener('scroll', onScroll);
        grower.style.height = '3000px';
      };
      window.addEventListener('scroll', onScroll);
      document.querySelector('main').appendChild(grower);

      const plant = document.createElement('button');
      plant.type = 'button';
      plant.textContent = 'PLANTED under the bar, after the growth';
      plant.style.cssText = 'position:fixed;left:0;bottom:0;width:120px;height:40px;z-index:1';
      document.querySelector('main').appendChild(plant);
    });

    const planted = await unreachable(page);
    // the bar's own "Scroll to top" seat, hidden at the landing's own end and shown at the grown page's end (below)
    const arrowShown = await page.evaluate((attr) => {
      const a = document.querySelector(`[${attr}] [aria-label="Scroll to top"]`);
      return !!a && getComputedStyle(a).visibility === 'visible';
    }, BOTTOM_NAV_ATTR);
    expect(planted.reachedEnd, reachEndReport('/ (with a late-growing block planted)', planted))
      .toBe(true);
    expect(
      planted.reachHeight - cleanHeight,
      'the plant did not actually grow the page, so this control proved nothing about growth',
    ).toBeGreaterThan(2_000);
    expect(
      planted.underCount,
      'the end-reaching loop stopped short of the grown page\'s end: the landing\'s own '
      + 'controls are being convicted along with the plant, which is the /founders defect '
      + 'reproduced inside the instrument that is supposed to be immune to it',
    ).toBe(1);
    expect(planted.under[0].name).toBe('PLANTED under the bar, after the growth');
    expect(planted.under[0].past, 'the plant sits under the bar by the bar\'s own height')
      .toBe(planted.barHeight);
    // RE-AIMED (CURES BROWSER 1): on a phone the "Scroll to top" arrow is the bottom bar's last seat (CURES LOOK 1, unit (22)
    // item 1, the chair's order of 01:18 UTC on 2026-12-16), so it is no longer one of the page's own controls; its arrival
    // at the grown page's end is read from the bar's seat instead, which App.jsx shows at `y > 400`.
    expect(
      planted.pageControls,
      'the page\'s own controls should be the clean landing plus the two plants, and no more: '
      + 'anything larger means the page gained a control this control does not know about.',
    ).toBe(clean.pageControls + 2);
    expect(
      arrowShown,
      'the bar\'s "Scroll to top" seat shows at `y > 400` and the landing\'s own end is 281px, so it is hidden at the '
      + 'clean measurement and shown once the plant has grown the page past three thousand. Its arrival is itself '
      + 'evidence that the loop came to rest at the GROWN page\'s end and not at the landing\'s own.',
    ).toBe(true);
  });
});

/**
 * P41 (site defects E, 2026-12-08): ON A PHONE, A TAP ON THE CHAT'S SEND CONTROL REACHES
 * THE SEND CONTROL. The Surveyor chat's composer is a sheet on the phone's bottom edge
 * (src/styles/surveyorChat.css, .sf-door-panel--sheet), and its one send glyph is drawn
 * only below 640 px. Measured at the base 36da4bddd: the sheet sat at `bottom: 0`, z 60,
 * UNDER the fixed bottom bar (z 100), so a tap at the glyph's centre met the bar's Gallery
 * seat on every route. The door renders only for a Surveyor-entitled session, so this case
 * seeds the suite's mock session (role admin, an elevated role the door admits); the sweep
 * above runs anonymous and never sees the chat.
 */
test.describe('phone layout: the Surveyor chat\'s send control takes its own tap at 390px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  if (SURVEYOR_SHOWN) test('P41: the element at the send control\'s centre and inset corners is the send control', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('settlement_mock_auth', JSON.stringify({
          user: { id: 'mock-staff-p41', email: 'staff-p41@example.test', user_metadata: {} },
          session: { access_token: 'mock-token' },
          tier: 'premium',
          role: 'admin',
          displayName: 'Staff',
          isFounder: false,
          needsVerification: false,
          emailNotifications: true,
        }));
      } catch { /* private mode */ }
    });
    await page.goto('/create');
    await settle(page, '/create');
    await page.getByRole('button', { name: 'Ask the Surveyor', exact: true }).click();
    const box = page.getByRole('textbox', { name: 'Ask the Surveyor about this page, or tell it what to make' });
    await expect(box).toBeVisible();

    const read = () => page.evaluate((attr) => {
      const send = document.querySelector('.sf-door-chat-composer button[aria-label="Send"]');
      if (!send) return { found: false };
      const r = send.getBoundingClientRect();
      const at = (x, y) => {
        const el = document.elementFromPoint(x, y);
        if (el && (el === send || send.contains(el))) return 'send';
        const ctl = el && (el.closest('button, a, [role="button"]') || el);
        return ctl ? `${ctl.tagName.toLowerCase()} "${(ctl.getAttribute('aria-label') || ctl.textContent || '').trim().slice(0, 30)}"` : 'nothing';
      };
      return {
        found: true,
        barFound: !!document.querySelector(`[${attr}]`),
        hits: {
          centre: at(r.left + r.width / 2, r.top + r.height / 2),
          topLeft: at(r.left + 2, r.top + 2),
          topRight: at(r.right - 2, r.top + 2),
          bottomLeft: at(r.left + 2, r.bottom - 2),
          bottomRight: at(r.right - 2, r.bottom - 2),
        },
      };
    }, BOTTOM_NAV_ATTR);
    const OWN = { centre: 'send', topLeft: 'send', topRight: 'send', bottomLeft: 'send', bottomRight: 'send' };

    // At rest (empty; the glyph is drawn, disabled) and with text typed (the tap that sends).
    const rest = await read();
    expect(rest.found, 'the phone composer drew no send control').toBe(true);
    expect(rest.barFound, `the bottom bar carries no ${BOTTOM_NAV_ATTR} hook: nothing here could cover the glyph, so the case means nothing`).toBe(true);
    expect(rest.hits, 'at rest, another control takes a tap on the send glyph').toEqual(OWN);
    await box.fill('Who rules here?');
    const typed = await read();
    expect(typed.hits, 'with text typed, another control takes a tap on the send glyph').toEqual(OWN);
  });

  /**
   * P41b (site defects F, 2026-12-09): WITH THE KEYBOARD UP THE SHEET STANDS ON THE
   * KEYBOARD'S EDGE, NOT THE BAR'S HEIGHT ABOVE IT. The shell writes the keyboard's lift
   * as the inline `--sf-door-kbd-inset` on the sheet (SurveyorTextIntentShell.jsx, from
   * visualViewport) and the sheet rule spends it as padding; P41 stood the sheet's box on
   * the bar, and the bar lies under a keyboard, so the two added: measured at e96f83bc6,
   * the grown log's composer row stood 62 px above a simulated keyboard where it stood 17
   * at P41's parent. A headless browser draws no keyboard, so the lift is set here exactly
   * as the shell sets it; the keyboard's upper edge is then `innerHeight - lift`.
   */
  if (SURVEYOR_SHOWN) test('P41b: with a keyboard lift the grown log stands on the keyboard\'s edge (the greater of bar and lift, not their sum)', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('settlement_mock_auth', JSON.stringify({
          user: { id: 'mock-staff-p41b', email: 'staff-p41b@example.test', user_metadata: {} },
          session: { access_token: 'mock-token' },
          tier: 'premium',
          role: 'admin',
          displayName: 'Staff',
          isFounder: false,
          needsVerification: false,
          emailNotifications: true,
        }));
      } catch { /* private mode */ }
    });
    await page.goto('/create');
    await settle(page, '/create');
    await page.getByRole('button', { name: 'Ask the Surveyor', exact: true }).click();
    const box = page.getByRole('textbox', { name: 'Ask the Surveyor about this page, or tell it what to make' });
    await box.fill('Who rules here?');
    await page.locator('.sf-door-chat-composer button[aria-label="Send"]').click();
    await expect(page.locator('.sf-door-panel--chat.sf-door-panel--sheet')).toBeVisible();

    const at = (lift) => page.evaluate(({ lift, attr }) => {
      const sheet = document.querySelector('.sf-door-panel--chat.sf-door-panel--sheet');
      sheet.style.setProperty('--sf-door-kbd-inset', `${lift}px`);
      const foot = sheet.querySelector('.sf-door-chat-composer').getBoundingClientRect().bottom;
      const bar = document.querySelector(`[${attr}]`);
      return { foot, barTop: bar ? bar.getBoundingClientRect().top : null, kbdTop: window.innerHeight - lift };
    }, { lift, attr: BOTTOM_NAV_ATTR });

    const rest = await at(0);
    expect(rest.barTop, `the bottom bar carries no ${BOTTOM_NAV_ATTR} hook: there is no bar for the lift to add to, so the case means nothing`).not.toBeNull();
    expect(rest.foot, 'P41: with no keyboard the composer row stands on the bar, never under it').toBeLessThanOrEqual(rest.barTop);
    const standOff = rest.barTop - rest.foot;
    const short = await at(30);
    expect(short.foot, 'a lift shorter than the bar leaves the row on the bar').toBe(rest.foot);
    for (const lift of [150, 300]) {
      const kbd = await at(lift);
      expect(kbd.kbdTop - kbd.foot, `at a ${lift}px keyboard the row stands as far above the keyboard as it stands above the bar with none (${standOff}px); the bar's height must not be added`).toBe(standOff);
    }
    await at(0);
  });

  /**
   * P43 (site defects G, 2026-12-09): WITH THE KEYBOARD UP, THE FIRST-OPEN ROW STANDS ABOVE
   * THE KEYBOARD'S EDGE, AS THE GROWN LOG'S DOES. The first-open composer is the same sheet
   * (`sf-door-composer` with `sf-door-panel--sheet` on a phone), but its own `padding: 8px`
   * came later than the sheet's lifted padding at equal specificity and won: measured at
   * d417ad267 its row's foot stood at 790 at every lift, so 96 px under a 150 px keyboard
   * and 246 px under a 300 px one. The lift is set here exactly as the shell sets it.
   */
  if (SURVEYOR_SHOWN) test('P43: with a keyboard lift the first-open composer row stands on the keyboard\'s edge (the greater of bar and lift, not their sum)', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('settlement_mock_auth', JSON.stringify({
          user: { id: 'mock-staff-p43', email: 'staff-p43@example.test', user_metadata: {} },
          session: { access_token: 'mock-token' },
          tier: 'premium',
          role: 'admin',
          displayName: 'Staff',
          isFounder: false,
          needsVerification: false,
          emailNotifications: true,
        }));
      } catch { /* private mode */ }
    });
    await page.goto('/create');
    await settle(page, '/create');
    await page.getByRole('button', { name: 'Ask the Surveyor', exact: true }).click();
    const first = page.locator('.sf-door-panel.sf-door-composer.sf-door-panel--sheet');
    await expect(first, 'the first open on a phone is the composer sheet, before any send').toBeVisible();

    const at = (lift) => page.evaluate(({ lift, attr }) => {
      const sheet = document.querySelector('.sf-door-panel.sf-door-composer.sf-door-panel--sheet');
      sheet.style.setProperty('--sf-door-kbd-inset', `${lift}px`);
      const foot = sheet.querySelector('.sf-door-chat-composer').getBoundingClientRect().bottom;
      const bar = document.querySelector(`[${attr}]`);
      return { foot, barTop: bar ? bar.getBoundingClientRect().top : null, kbdTop: window.innerHeight - lift };
    }, { lift, attr: BOTTOM_NAV_ATTR });

    const rest = await at(0);
    expect(rest.barTop, `the bottom bar carries no ${BOTTOM_NAV_ATTR} hook: there is no bar for the lift to add to, so the case means nothing`).not.toBeNull();
    expect(rest.foot, 'P41: with no keyboard the first-open row stands on the bar, never under it').toBeLessThanOrEqual(rest.barTop);
    const standOff = rest.barTop - rest.foot;
    const short = await at(30);
    expect(short.foot, 'a lift shorter than the bar leaves the first-open row on the bar').toBe(rest.foot);
    for (const lift of [150, 300]) {
      const kbd = await at(lift);
      expect(kbd.kbdTop - kbd.foot, `at a ${lift}px keyboard the first-open row stands as far above the keyboard as it stands above the bar with none (${standOff}px), never under it`).toBe(standOff);
    }
    await at(0);
  });
});

/**
 * P44 (site defects H, 2026-12-09): ON A PHONE, A CHAT OPENED BY TOUCH CAN BE CLOSED BY
 * TOUCH. Measured at 45f34448d: the first-open chat (the composer sheet, before any send)
 * drew one control, Send, and closed by Escape alone (useDialogDismiss listens to keydown,
 * and no outside press closes it at any width), so on a phone only an attached keyboard
 * could close it. The grown log's own close, "Close the Surveyor", is drawn there too on a
 * phone; it runs the same close, which keeps the typed draft, as Escape does at a desk.
 * Touch taps (hasTouch), the suite's mock session (role admin).
 */
test.describe('phone layout: the Surveyor chat closes by touch at 390px', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  if (SURVEYOR_SHOWN) test('P44: the chat opened by touch closes by touch, and the page beneath takes a tap again', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('settlement_mock_auth', JSON.stringify({
          user: { id: 'mock-staff-p44', email: 'staff-p44@example.test', user_metadata: {} },
          session: { access_token: 'mock-token' },
          tier: 'premium',
          role: 'admin',
          displayName: 'Staff',
          isFounder: false,
          needsVerification: false,
          emailNotifications: true,
        }));
      } catch { /* private mode */ }
    });
    await page.goto('/create');
    await settle(page, '/create');
    const tab = page.getByRole('button', { name: 'Ask the Surveyor', exact: true });
    await tab.tap();
    const first = page.locator('.sf-door-panel.sf-door-composer.sf-door-panel--sheet');
    await expect(first, 'the first open on a phone is the composer sheet, before any send').toBeVisible();
    const box = page.getByRole('textbox', { name: 'Ask the Surveyor about this page, or tell it what to make' });
    await box.fill('half a thought');
    const sheet = await first.boundingBox();

    const close = page.getByRole('button', { name: 'Close the Surveyor', exact: true });
    await expect(close, 'the first-open chat on a phone draws no control that closes it').toBeVisible();
    const size = await close.boundingBox();
    expect(Math.min(size.width, size.height), 'the close is under the 44 px touch floor').toBeGreaterThanOrEqual(44);
    await close.tap();
    await expect(page.getByRole('dialog', { name: 'The Surveyor' }), 'a tap on the close left the chat open').toHaveCount(0);

    // The page beneath takes a tap again: where the sheet stood is the page's own ground,
    // and the tab (inert while tucked) opens the chat again, the typed draft kept.
    const beneath = await page.evaluate(({ x, y }) => {
      const el = document.elementFromPoint(x, y);
      return !!el && !el.closest('[role="dialog"], .sf-door-chat-card');
    }, { x: sheet.x + sheet.width / 2, y: sheet.y + sheet.height / 2 });
    expect(beneath, 'where the sheet stood, the door still takes the tap').toBe(true);
    await tab.tap();
    await expect(first, 'the tab, tapped after the close, did not open the chat again').toBeVisible();
    await expect(box, 'the close lost the typed draft (a desk\'s Escape keeps it)').toHaveValue('half a thought');
  });
});

/**
 * P42 (site defects H, 2026-12-09): ON A PHONE THE SURVEYOR'S TAB SHOWS WHAT IT IS. Its
 * only child is its label, "Ask the Surveyor", a flag shown on hover or keyboard focus (the
 * C13 ruling, for the desk); a phone has no hover, so measured at 45f34448d the tab was an
 * empty pale box at every route, its words never shown, and at rest it lay over the corners
 * of two cards of /about/guide at 390x844. On a phone (useIsMobile, below 640 px) the label
 * now sits inside the tab, the tab rests where it covers no page control at rest, and while
 * the first-open chat tucks it (inert, a tap passes through) it is not drawn.
 */
test.describe('phone layout: the Surveyor tab shows its own words at 390px', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  if (SURVEYOR_SHOWN) test('P42: at rest the tab shows its label inside itself, tucked it is not drawn, and it covers no card of the guide', async ({ page }) => {
    await page.addInitScript(() => {
      try {
        localStorage.setItem('settlement_mock_auth', JSON.stringify({
          user: { id: 'mock-staff-p42', email: 'staff-p42@example.test', user_metadata: {} },
          session: { access_token: 'mock-token' },
          tier: 'premium',
          role: 'admin',
          displayName: 'Staff',
          isFounder: false,
          needsVerification: false,
          emailNotifications: true,
        }));
      } catch { /* private mode */ }
    });
    const readTab = () => page.evaluate(() => {
      const tab = document.querySelector('button.sf-door-tab');
      if (!tab) return null;
      const label = tab.querySelector('.sf-door-label');
      const t = tab.getBoundingClientRect();
      const l = label.getBoundingClientRect();
      const at = document.elementFromPoint(t.left + t.width / 2, t.top + t.height / 2);
      return {
        drawn: getComputedStyle(tab).visibility !== 'hidden' && getComputedStyle(tab).opacity !== '0',
        labelOpacity: getComputedStyle(label).opacity,
        labelInside: l.left >= t.left && l.right <= t.right && l.top >= t.top && l.bottom <= t.bottom && l.width > 0,
        height: t.height,
        centreIsTab: !!at && (at === tab || tab.contains(at)),
      };
    });

    await page.goto('/create');
    await settle(page, '/create');
    const rest = await readTab();
    expect(rest, 'the door drew no tab for an admitted session').not.toBeNull();
    expect(rest.labelOpacity, 'at rest on a phone the tab\'s label is not shown: an empty box').toBe('1');
    expect(rest.labelInside, 'the label spills out of the tab\'s own box').toBe(true);
    expect(rest.height, 'the tab is under the 44 px touch floor').toBeGreaterThanOrEqual(44);
    expect(rest.centreIsTab, 'at rest a tap at the tab\'s centre does not reach the tab').toBe(true);

    await page.getByRole('button', { name: 'Ask the Surveyor', exact: true }).tap();
    await expect(page.locator('.sf-door-panel.sf-door-composer.sf-door-panel--sheet')).toBeVisible();
    const tucked = await readTab();
    expect(tucked.drawn, 'tucked under the first-open chat the tab takes no tap, so it must not be drawn').toBe(false);
    expect(tucked.centreIsTab, 'tucked, a tap at the tab\'s place reaches a dead box').toBe(false);

    // The guide's cards measured under the tab at rest: each card's four inset corners are its own.
    await page.goto('/about/guide');
    await settle(page, '/about/guide');
    // RE-AIMED (CURES BROWSER 1): the two index links read the units' headings since STRICT I 1 (the Guide built by its
    // table; "Quick start" and "Power user" became "Forge your first settlement" and "Shape a settlement").
    const CARD_NAMES = ['quick', 'power'].map((id) => ABOUT_UNITS.find((u) => u.id === id).heading);
    const cards = await page.evaluate((names) => {
      const out = {};
      for (const a of document.querySelectorAll('a')) {
        const name = (a.textContent || '').trim();
        const key = names.find((k) => name.startsWith(k));
        if (!key || out[key]) continue;
        const r = a.getBoundingClientRect();
        const own = (x, y) => { const el = document.elementFromPoint(x, y); return !!el && (el === a || a.contains(el)); };
        out[key] = [own(r.left + 2, r.top + 2), own(r.right - 2, r.top + 2), own(r.left + 2, r.bottom - 2), own(r.right - 2, r.bottom - 2)];
      }
      return out;
    }, CARD_NAMES);
    expect(Object.keys(cards).sort(), 'the guide no longer draws the two cards the tab lay over').toEqual([...CARD_NAMES].sort());
    for (const [key, corners] of Object.entries(cards)) {
      expect(corners, `a corner of the guide's "${key}" card is under the tab`).toEqual([true, true, true, true]);
    }
  });
});

/**
 * P42-B (site defects J, 2026-12-14): ON A PHONE THE SURVEYOR'S TAB MEETS NO CONTROL OF ANY
 * PAGE, AND NO PAGE'S CONTROL MOVES FOR IT. Measured by SITE-DEFECTS I (the lane's map,
 * `docs/chair/2026-12-08/seventeenth/site-defects-e/tools/sd-free-map.cjs`): at rest the tab,
 * on the left edge under the header, lay over a page's own Back on every compendium section
 * and entry, the gallery's hubs, a made settlement and a saved one, so a tap on Back opened the
 * chat. No place on the left edge is free on every page; the chosen form (B) hangs the tab from
 * the header's foot, 150 px from the left. A CONTROL is the map's own selector; MEETS is any
 * overlap of area above 0 between whole boxes, the tab's own box excepted. A TAP is a touch at
 * the control's centre, as a person's thumb lands.
 */
for (const [w, h] of [[390, 844], [430, 932], [360, 640]]) {
  test.describe(`phone layout: the Surveyor tab meets no page's control at ${w}x${h}`, () => {
    test.use({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true });

    if (SURVEYOR_SHOWN) test(`P42-B: at ${w}x${h} the tab meets no control, a page's Back goes back, and the tab opens the chat`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.addInitScript(() => {
        try {
          localStorage.setItem('settlement_mock_auth', JSON.stringify({
            user: { id: 'mock-staff-p42b', email: 'staff-p42b@example.test', user_metadata: {} },
            session: { access_token: 'mock-token' },
            tier: 'premium',
            role: 'admin',
            displayName: 'Staff',
            isFounder: false,
            needsVerification: false,
            emailNotifications: true,
          }));
        } catch { /* private mode */ }
      });
      const rest = async () => {
        await page.waitForLoadState('networkidle').catch(() => {});
        await page.evaluate(async () => {
          window.scrollTo(0, 0);
          if (document.fonts?.ready) await document.fonts.ready;
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        });
        await page.waitForTimeout(300);
      };
      // The tab's box and every visible control it meets (the map's selector and its test of meeting).
      const meets = () => page.evaluate(() => {
        const tab = document.querySelector('button.sf-door-tab');
        if (!tab) return null;
        const t = tab.getBoundingClientRect();
        const SEL = 'a[href], button, input, select, textarea, summary, [role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="switch"], [role="menuitem"], [tabindex]:not([tabindex="-1"])';
        const shown = (el) => { const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && parseFloat(cs.opacity) > 0; };
        return [...document.querySelectorAll(SEL)].filter((el) => {
          if (el === tab || tab.contains(el)) return false;
          const r = el.getBoundingClientRect();
          if (r.width < 1 || r.height < 1 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false;
          return shown(el) && Math.min(r.right, t.right) - Math.max(r.left, t.left) > 0 && Math.min(r.bottom, t.bottom) - Math.max(r.top, t.top) > 0;
        }).map((el) => `${el.tagName.toLowerCase()} "${(el.getAttribute('aria-label') || el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30)}"`);
      });
      // The centre of a visible control whose words are exactly `name`, in the top of the page.
      const centreOf = (name) => page.evaluate((nm) => {
        const el = [...document.querySelectorAll('a[href], button, [role="button"]')].find((e) => {
          const r = e.getBoundingClientRect();
          return r.width > 0 && r.top < 300 && (e.getAttribute('aria-label') || e.textContent || '').trim() === nm;
        });
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }, name);
      const chat = page.getByRole('dialog', { name: 'The Surveyor' });

      // Each page: the tab meets nothing; a tap on the tab opens the chat, which closes by touch.
      // Every fault of every page is gathered, so a red names each kind of page it holds.
      const faults = [];
      const check = async (label) => {
        await rest();
        const met = await meets();
        expect(met, `${label}: the door drew no tab for an admitted session`).not.toBeNull();
        if (met.length) faults.push(`${label}: at rest the Surveyor's tab meets ${met.join(', ')}`);
        const tab = await page.locator('button.sf-door-tab').boundingBox();
        await page.touchscreen.tap(tab.x + tab.width / 2, tab.y + tab.height / 2);
        await expect(chat, `${label}: a tap on the tab did not open the chat`).toHaveCount(1);
        await page.getByRole('button', { name: 'Close the Surveyor', exact: true }).tap();
        await expect(chat, `${label}: the chat did not close`).toHaveCount(0);
        await rest();
      };
      // A tap on the page's own Back goes back: the chat stays shut and the page leaves.
      const tapBack = async (label, name) => {
        const at = await centreOf(name);
        expect(at, `${label}: the page drew no "${name}"`).not.toBeNull();
        const before = page.url();
        await page.touchscreen.tap(at.x, at.y);
        await page.waitForTimeout(600);
        if (await chat.count()) {
          faults.push(`${label}: a tap on the page's "${name}" opened the chat`);
          await page.getByRole('button', { name: 'Close the Surveyor', exact: true }).tap();
          await expect(chat).toHaveCount(0);
        }
        await rest();
        const gone = (await centreOf(name)) === null;
        if (page.url() === before && !gone) faults.push(`${label}: a tap on "${name}" did not go back`);
      };

      // 1. A compendium section, reached by a tap in /compendium.
      await page.goto('/compendium');
      await rest();
      await page.locator('a[href="/compendium/tiers"]').first().click();
      await check('a compendium section');
      // RE-AIMED (CURES BROWSER 1): the Compendium's way back reads "Back to the Compendium" (STRICT E 1)
      await tapBack('a compendium section', 'Back to the Compendium');
      // 2. A compendium entry, opened by its address as a link is followed.
      await page.goto('/compendium/tier-thorp');
      await check('a compendium entry');
      await tapBack('a compendium entry', 'Back to the Compendium');
      // 3. A gallery hub.
      await page.goto('/gallery/at-war');
      await check('a gallery hub');
      await tapBack('a gallery hub', 'Back to the Gallery'); // RE-AIMED (STRICT D, the chair's ruling of 08:59 UTC), D89
      // 4. A settlement just made.
      await page.goto('/create');
      await rest();
      await page.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first().click();
      // THE SAVE STANDS AMONG THE BOOKMARKS' ACTIONS (DRAFT ACTIONS 1, T-35 point 2 (c)): under the docked row's "Actions" here.
      await page.locator('.lk-dr__verbs--draft').waitFor({ state: 'attached', timeout: 60_000 });
      await page.keyboard.press('Escape').catch(() => {});
      await check('a made settlement');
      if (await page.locator('.lk-dr-row__more').isVisible()) await page.locator('.lk-dr-row__more > summary').click();
      await page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ }).click();
      await page.getByRole('button', { name: /Saved to Library/ }).waitFor({ timeout: 15_000 });
      await rest();
      // RE-AIMED (CURES BROWSER 1): a made draft's bar draws no "Back" (DRAFT ACTIONS 8, S4; its way back to the form is the
      // box's "Change settings"; e2e/draft-bar-name-first.spec.js): nothing of the page for the tab to cover there
      expect(await centreOf('Back'), 'a made settlement: the bar draws no way back').toBeNull();
      // 5. A saved settlement opened from the Library.
      const saved = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).name);
      expect(saved, 'anti-vacuity: the settlement was saved').toBeTruthy();
      await page.goto('/settlements');
      await rest();
      await page.getByText(saved, { exact: false }).first().click();
      // the saved page's way back is the site's own "Library" (the bar draws none since the owner's words of 2026-12-15, X-2 point 3 (a))
      await page.locator('.lk-db').waitFor({ timeout: 15_000 });
      await check('a saved settlement');
      // a saved page draws no Back of its own any more (the site's header holds "Library"): nothing of the page for the tab to cover
      expect(await centreOf('\u2039 Library'), 'a saved settlement: the bar draws no way back').toBeNull();
      // 6 and 7. Two pages the tab never met.
      await page.goto('/create');
      await check('/create');
      await page.goto('/about/guide');
      await check('/about/guide');
      expect(faults, 'on a phone the Surveyor\'s tab meets a page\'s own control').toEqual([]);
    });
  });
}

/**
 * SIM-FOCUS (site defects J, 2026-12-14): THE FOCUS COMES BACK TO "HOW THIS WAS SIMULATED" WHEN
 * ITS PANEL SHUTS. Measured on every face that draws the control (the draft's toolbar, the
 * Gallery's page, a players' link; the owner's saved dossier draws none), at 1440 and 390: the
 * keyboard reaches it where the eye reads it (just before "Search this dossier"), a press puts
 * the focus in its panel, and the panel's close hands it back. One face did not: on a phone the
 * draft keeps the control in its "More draft actions" menu (WizardOutputToolbar.jsx), whose
 * Escape listener on the document shut the menu with the panel, so the control was gone and the
 * focus fell to the page's body. Red at c12f558f45.
 */
// RE-AIMED (CURES BROWSER 1): the control, its panel and its tooltip read "How it was made" since PLAIN DOSSIER 1 unit 2, row D1
// (it read "How this was simulated").
test.describe('phone layout: the draft\'s "How it was made" keeps the focus at 390px', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('SIM-FOCUS: from the draft\'s menu the keyboard opens the panel, and Escape or its close hands the focus back', async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript(() => {
      try {
        localStorage.setItem('settlement_mock_auth', JSON.stringify({
          user: { id: 'mock-gm-sim', email: 'gm-sim@example.test', user_metadata: {} },
          session: { access_token: 'mock-token' },
          tier: 'premium',
          role: 'user',
          displayName: 'Cartographer',
          isFounder: false,
          needsVerification: false,
          emailNotifications: true,
        }));
      } catch { /* private mode */ }
    });
    await page.goto('/create');
    await settle(page, '/create');
    await page.getByRole('button', { name: /^(Forge|Generate) a / }).first().click();
    await page.getByPlaceholder('Search this dossier').first().waitFor({ timeout: 60_000 });
    const focused = () => page.evaluate(() => {
      const a = document.activeElement;
      return a === document.body ? 'the page\'s body' : (a?.getAttribute('aria-label') || a?.textContent || '').trim();
    });
    const panel = page.getByRole('dialog', { name: 'How it was made' });
    // RE-AIMED (CURES BROWSER 1): on a phone the draft's actions stand in the docked row's "Actions" menu, the box's own
    // lines in the box's order (DRAFT ACTIONS 7 S3, X-4 point 2 (c); src/components/organic/DossierRail.jsx), where the
    // toolbar's "More draft actions" menu held them. The keyboard opens it and walks its lines to the control.
    const menu = page.locator('.lk-dr-row__menu');
    const opener = page.locator('.lk-dr-row__more > summary');

    await opener.focus();
    await page.keyboard.press('Enter');
    await expect(menu).toBeVisible();
    // The control is drawn lazily; the walk begins once it stands in the menu.
    await expect(menu.getByRole('button', { name: 'How it was made' })).toBeVisible();
    const lines = await menu.locator('button, a[href]').count();
    for (let i = 0; i < lines && (await focused()) !== 'How it was made'; i += 1) await page.keyboard.press('Tab');
    expect(await focused(), 'the keyboard does not reach the control from the menu').toBe('How it was made');

    for (const shut of ['Escape', 'its close']) {
      await page.keyboard.press('Enter');
      await expect(panel, 'a press on the control did not open its panel').toHaveCount(1);
      expect(await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]')), 'the focus did not enter the panel').toBe(true);
      if (shut === 'Escape') await page.keyboard.press('Escape');
      else await panel.getByRole('button', { name: 'Close', exact: true }).press('Enter');
      await expect(panel, `${shut} did not shut the panel`).toHaveCount(0);
      expect(await focused(), `when the panel shut by ${shut} the focus did not come back to the control`).toBe('How it was made');
    }
  });
});

/**
 * THE SURVEYOR'S TAB, HIDDEN (the owner, 2026-12-19: "Hide the ask the surveyor button for now"; the chair's unit C6). While
 * the build hides it, a session the door admits (the mock staff session the cases above seed) meets no "Ask the Surveyor"
 * tab at 390 or at the desk, and no chat can be opened.
 */
if (!SURVEYOR_SHOWN) test.describe('the Surveyor tab is not drawn while the build hides it', () => {
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    test(`at ${w}x${h} an admitted session meets no Surveyor tab`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await page.addInitScript(() => {
        try {
          localStorage.setItem('settlement_mock_auth', JSON.stringify({
            user: { id: 'mock-staff-c6', email: 'staff-c6@example.test', user_metadata: {} },
            session: { access_token: 'mock-token' },
            tier: 'premium',
            role: 'admin',
            displayName: 'Staff',
            isFounder: false,
            needsVerification: false,
            emailNotifications: true,
          }));
        } catch { /* private mode */ }
      });
      await page.goto('/create');
      await settle(page, '/create');
      await expect(page.locator('header')).toBeVisible();
      await page.waitForTimeout(1500);
      await expect(page.getByRole('button', { name: 'Ask the Surveyor', exact: true })).toHaveCount(0);
      await expect(page.locator('button.sf-door-tab')).toHaveCount(0);
      await expect(page.getByRole('textbox', { name: 'Ask the Surveyor about this page, or tell it what to make' })).toHaveCount(0);
    });
  }
});
