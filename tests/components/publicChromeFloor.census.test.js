/**
 * publicChromeFloor.census.test.js — THE PHONE FLOORS REACH THE PUBLIC CHROME:
 * THE BOTTOM NAV AND THE CREATE PAGE.
 *
 * The floor law (src/design/proseScale.js) was written for the dossier and enforced
 * only there — tests/components/phoneChromeFloor.census.test.js governs
 * `src/components/new` and nothing else, and its own boundary ruling says so in the
 * plainest terms: the primitives, the perimeter and the brand mark are OUT because
 * "the phone floors are not the ruling in force" on them.
 *
 * On 2026-09-19 a browser walk at 391px counted THIRTY-THREE text leaves below the
 * 12px chrome floor on /create alone (ODQ §934.22 item 2). Among them: every label
 * in the primary nav at 10px — Create, Library, Realm, Gallery, Compendium — the
 * tier gauge's population bands ("61–400") at 10px, and "You've explored hamlet,
 * village, town.", "forever" and "per month" at 11px. None of it was the dossier, so
 * none of it was measured, so none of it reddened.
 *
 * ⭐ THIS CENSUS IS THE SAME RULE OVER A DIFFERENT SURFACE. The scanner is imported
 * from ./phoneFloorCensus.shared.mjs — the dossier census's own, lifted so the two
 * cannot drift into two rules wearing one name. Every `fontSize` whose literal is
 * below the chrome floor must pass through `chromeFontSize` or `proseFontSize`, or
 * carry a written `// phone-floor:` ruling.
 *
 * ⛔ A ROSTER OF FILES, NOT A DIRECTORY, AND THAT IS FORCED BY THE SURFACES. The
 * dossier census can say "src/components/new" because one tree draws one thing. The
 * public chrome does not work that way: the primary nav lives in src/App.jsx, the
 * Create hero in src/components/HomeHero.jsx, its pricing cards one directory over,
 * its sample strip in src/components/generate/. A directory rule would either miss
 * them or swallow the whole estate. So the roster names each file WITH THE SURFACE IT
 * DRAWS, and every entry is asserted to exist — a renamed or moved file reds here
 * instead of silently leaving the census.
 *
 * ⛔ AND THE BASELINES ARE EXACT IN BOTH DIRECTIONS. Per file, the number of sites on
 * each helper. More than the row claims is a new sub-floor size wrapped without a
 * reader looking at it; FEWER is a floored line that has gone back to a bare literal
 * or left the surface. Both take a re-measure and a note, which is the point.
 *
 * ⛔ AND THERE IS ONE REGISTERED EXCEPTION, WHICH IS EXECUTED RATHER THAN PROMISED.
 * §934.24(4) allows exceptions "only by a registry row that names why", and §934.26 made
 * one: the painted Sign In slip keeps the painting's own 10 px, because the slip is under
 * 12 px TALL at every phone width and raising the type would mean re-cutting the owner's
 * painting. The row is in EXCEPTIONS below and its arm re-derives the claim from the
 * shipped geometry on every run — live, forced, and paid for by a 44 x 44 control — so a
 * re-cut that made 12 px fit REDS and the exception retires instead of outliving its
 * cause.
 *
 * ⚠ WHAT NO TEST HERE CAN SEE, SAID PLAINLY. jsdom computes no layout, so nothing
 * below proves the 391px page stopped overflowing, or that a 12px "COMPENDIUM" still
 * fits its fifth of a phone before the ellipsis takes it. Those are measurements for
 * a browser and the chair re-walks them. What IS proved here is the wiring, which is
 * content-independent: every sub-floor size on these surfaces now passes through a
 * helper that cannot return less than the floor on a phone, and returns the desktop
 * size unchanged above the breakpoint.
 */

import { describe, expect, test } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  PHONE_CHROME_FLOOR, SUB_FLOOR_KEYS, SUB_PROSE_KEYS, censusOfSource, emptyCensus,
  proseFloorCensusOfSource,
} from './phoneFloorCensus.shared.mjs';
import { DESK_CHROME_FLOOR, PHONE_PROSE_FLOOR, chromeFontSize, proseFontSize } from '../../src/design/proseScale.js';
import { legacy } from '../../src/design/tokens.js';
import { layoutArrow, padTarget, slipFont } from '../../src/components/nav/arrowGeometry.js';
import { customPropertiesOf, everySheetUnderSrc, resolveLength } from '../helpers/sheetReader.js';

const ROOT = process.cwd();

/**
 * ⭐ THE ROSTER — each file, the surface it draws, and its EXACT census.
 *
 * `chrome` / `prose` are the counts of sub-floor sizes routed through each helper;
 * `ruled` counts bare sites carrying a written `// phone-floor:` ruling. A file with
 * all three at zero is here because it is PART OF THE SURFACE and must stay measured:
 * the day someone writes an 11px line into it, this census is already watching.
 */
const ROSTER = Object.freeze({
  'src/App.jsx': {
    surface: "the phone's bottom bar — the WHOLE of the primary nav below 1024px, where the painted words leave the header",
    // 1 → 0 (CURES LOOK 2, unit (21)): the words' floor of the chair's (12) set the bar's seats at 14 px, a pressed word's floor,
    // as a plain size; the one site no longer passes through the chrome helper.
    chrome: 0, prose: 0, ruled: 0,
  },
  'src/components/HomeHero.jsx': {
    surface: 'the /create hero: the tier gauge (station labels + population bands) and the at-cap unlock block',
    // SITE-PAGE CREATE FIRST 8, unit (e): the four sites set a fixed 14 px at every width (the floor of writing),
    // held by tests/components/createFirstFloor.test.js; none passes through a helper now.
    chrome: 0, prose: 0, ruled: 0,
  },
  'src/components/AnonTierTeaser.jsx': {
    surface: "the /create pricing cards shown once an anonymous visitor is capped — the Founder card's own defect line",
    // chrome 2 → 1, prose 2 → 0 (FIXES 1, rows i-23, i-16 and i-37; the chair's ruling of 12:59 UTC on 2026-12-19): the
    // unit beside a price, the tagline and the list now draw at 14 px at every width, above the floor.
    // chrome 1 → 0 (2026-12-25): so does the strip's label.
    chrome: 0, prose: 0, ruled: 0,
  },
  'src/components/generate/WizardEmptyState.jsx': {
    surface: 'the /create landing frame that mounts the hero and the mode picker',
    chrome: 0, prose: 0, ruled: 0,
  },
  'src/components/generate/ModeSelector.jsx': {
    surface: "the /create Basic/Advanced picker",
    chrome: 0, prose: 0, ruled: 0,
  },
  'src/components/generate/ClerkNote.jsx': {
    surface: 'the rubric-headed notice every Create surface raises for a failure or a refusal',
    // 1 -> 0 (ONE LOOK, 2026-12-25): its label is 14 px at a desk and 12 px on a phone, still through the helper.
    chrome: 0, prose: 0, ruled: 0,
  },
  'src/components/generate/FoundingWorlds.jsx': {
    surface: 'the /create sample strip: each card name, its size·terrain meta, its teaser and its tags',
    chrome: 2, prose: 1, ruled: 0,
  },
  // ⭐ THE POST-GENERATE HALF OF THE SAME PAGE (browser pass 3, 2026-09-19). /create does not
  // stop at the hero: once a town is forged this toolbar is what stays pinned to the top of
  // it, and its second line — the tier and the population, tracked uppercase at FS.xxs — was
  // 10 px at 375 wide. It fell between the two censuses exactly as the roster's docblock
  // predicts a file can: the dossier census governs `src/components/new` and this is not that,
  // and this roster had only the pre-generate surfaces. LEFT THE SURFACE (DRAFT ACTIONS 4, 2026-12-15): that second line now
  // stands in the look's label size (`--oc-type-uiS`, 12 px at a phone by its own clamp, held by e2e/draft-bar-name.spec.js
  // at 390), the mock's form, so no literal size is left for the floor's helper: the row falls 1 -> 0.
  'src/components/generate/WizardOutputToolbar.jsx': {
    surface: "the post-generate title strip at the dossier's head: the settlement's name, its tier and its population",
    chrome: 0, prose: 0, ruled: 0,
  },
  // STRICT C (rows M8 to M10): the card's small head, title and line are gone with their words, and its one
  // chrome-floor site with them: the row falls 1 -> 0.
  'src/components/home/WelcomeBackCard.jsx': {
    surface: "the signed-in /create card above the hero",
    chrome: 0, prose: 0, ruled: 0,
  },
  'src/components/AccountMenu.jsx': {
    surface: "the painted arrow's brass plate — the Sign In slip on every page, and the signed-in name",
    chrome: 0, prose: 0, ruled: 0,
  },
  // ⭐⭐ THE PAGE THAT ASKS FOR MONEY (FIX-P5, 2026-09-20, ODQ §934.63 F9). The anonymous
  // public-path walk counted FIFTEEN elements under 12 px on /pricing at 375 wide and
  // forty-five more between 12 and 14 — "Chairs held are counted in the Hall." (gone since: sheet 7, row 737) and
  // "Dollar figures are estimates at the starter-pack rate" at ELEVEN pixels, "Most
  // popular", "25 credits", "17% off" and the ladder's four area headings at eleven, and
  // eleven reading paragraphs at twelve. It fell exactly where this roster's docblock
  // says a surface falls: the dossier census governs `src/components/new`, the roster
  // above had only the nav and the Create page, and /pricing was in neither.
  // It is here rather than only in the router census because that one cannot see the 12 px
  // half at all (see PROSE_FLOOR_ROSTER below), and because this is a PUBLIC CONVERSION
  // surface, which is what this file is for.
  'src/components/PricingPage.jsx': {
    surface: 'the /pricing page frame: the anti-AI line, the no-hidden-fees sentence, the redeem notice, the one-time band and the local-mode note',
    // FELL 0/2/0 -> 0/0/0 (SITE-PAGE PRICING 4, 2026-12-08): the page is composed in the site grammar
    // under `.sg`; every size it prints is declared in its stylesheet (PROSE_FLOOR_STYLESHEETS below).
    chrome: 0, prose: 0, ruled: 0,
  },
  'src/components/pricing/PricingBands.jsx': {
    surface: "/pricing bands 2 to 5: the Surveyor band, the Founder charter's chair meter, the task menu, the entitlement ladder and the FAQ",
    // FELL 2/2/0 -> 0/0/0 (SITE-PAGE PRICING 4, 2026-12-08): as the page frame above.
    chrome: 0, prose: 0, ruled: 0,
  },
  'src/components/pricing/PricingTierCards.jsx': {
    surface: "/pricing's tier cards and credit-pack tiles: the recommended stamp, the taglines, the feature rows, the seat line, the discount and pack labels",
    // FELL 3/1/0 -> 0/0/0 (SITE-PAGE PRICING 4, 2026-12-08): the cards and tiles are gone; what the file
    // still draws (the plan lines, the pack rows) takes its sizes from the page's stylesheet.
    chrome: 0, prose: 0, ruled: 0,
  },
});

/**
 * ⭐⭐ THE SECOND FLOOR, ON THE SURFACE THAT EARNED IT FIRST.
 *
 * `ROSTER` above is held to the 12 px CHROME floor, because that is what the shared scanner
 * judges: a literal below twelve. The law has a second and HIGHER floor — 14 px for a
 * passage a reader reads — and until now no source instrument enforced it anywhere. The
 * consequence was measured on /pricing: eleven `<p>` elements at exactly FS.sm, which is
 * 12 px, clearing the chrome floor by construction and sitting two steps under the floor
 * their own law sets. The chrome census could not see them in either direction, before or
 * after the cure.
 *
 * ⛔ WHY A SECOND ROSTER RATHER THAN A FLAG ON THE FIRST. The two floors are not the same
 * claim and a surface can honestly satisfy one without the other: every file in ROSTER
 * clears the chrome floor today, and App.jsx, HomeHero.jsx and generate/ClerkNote.jsx
 * carry five prose-shaped 12 and 13 px lines between them that belong to the lane that
 * owns those surfaces. Folding the higher floor into the roster would have reddened three
 * files this lane is not curing, which is how a floor acquires a budget on the day it
 * lands. A file joins this roster when its surface has been cured, and it arrives at zero.
 *
 * Per file: the number of prose-shaped sub-14 px sites routed through `proseFontSize`.
 * EXACT in both directions, for the reason the chrome roster's own baselines are.
 */
const PROSE_FLOOR_ROSTER = Object.freeze({
  // FELL 9, 12 and 3 -> 0, 0 and 0 (SITE-PAGE PRICING 4, 2026-12-08, the chair's ruling on the pricing
  // lane's question): the page is composed in the site grammar and no longer sizes a line inline. The
  // rows stay at zero, exact, so a size written back into these files is seen.
  'src/components/PricingPage.jsx': { floored: 0 },
  'src/components/pricing/PricingBands.jsx': { floored: 0 },
  'src/components/pricing/PricingTierCards.jsx': { floored: 0 },
});

/**
 * ⭐ THE PROSE FLOOR, RE-POINTED TO WHERE THE PAGE NOW DECLARES ITS SIZES (SITE-PAGE PRICING 4,
 * 2026-12-08; the chair's ruling: "the prose arm reads the page's own stylesheet: no size declared
 * there is under the phone's prose floor").
 *
 * /pricing's sizes left the JSX for the page's own stylesheet under `.sg`, so the JSX walk above now
 * judges nothing there. A stylesheet's size is a literal, and a literal can be judged from source:
 * EVERY `font-size` this sheet declares, at any width, is a pixel figure at or above the phone's prose
 * floor. A size in any other unit cannot be judged here and reds as such. (The grammar's own 12 px
 * chrome labels, the table's group heads and column heads, are declared in `siteGrammar.css`, which
 * is the grammar's and not this page's.)
 *
 * `judged` is the ANCHOR AGAINST A VACUOUS PASS: the count of size declarations the arm judged in the
 * sheet when it was re-pointed, pinned as a floor. A sheet that stopped declaring sizes, or a parse
 * that stopped finding them, reads as fewer and reds.
 */
const PROSE_FLOOR_STYLESHEETS = Object.freeze({
  // judged 10 -> 9 (SITE-PAGE PRICING 5): the plan's name left the price row for its column's head, and its
  // 16 px rule (.pr-name) left the sheet with it; the actual count is 9.
  'src/styles/pricingPage.css': { surface: '/pricing, composed in the site grammar', judged: 8 },
});

/** Every `font-size` a stylesheet declares (comments stripped): its figure in px, or null if not px. */
const PROPERTIES = customPropertiesOf(everySheetUnderSrc());
function sizesOfStylesheet(css) {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  return [...body.matchAll(/font-size\s*:\s*([^;}]+)/g)].map((m) => {
    const px = /^\s*(\d+(?:\.\d+)?)px\s*(?:!important)?\s*$/.exec(m[1]);
    // a size that grows with the paper (THE LAW OF SPACE, the owner, 2026-12-25) is read at this census's phone
    return { decl: m[1].trim(), px: px ? Number(px[1]) : resolveLength(m[1], 375, PROPERTIES) };
  });
}

/**
 * ⛔ THE EXCEPTION REGISTER (the chair's ruling on lane 28's stop, ODQ §934.26).
 *
 * "One rule, one instrument, exceptions only by a registry row that names why"
 * (§934.24(4)). This is that registry, and it holds exactly one row.
 *
 * A written `// phone-floor:` ruling — the census's other escape — is the right shape for
 * a site the scanner CAN see. It is the wrong shape here twice over: the slip's size is a
 * function call (`slipFont(layout.s)`), which the scanner deliberately does not claim
 * because only a literal can be judged from source, so the ruling would absolve nothing
 * and nobody would notice when it stopped being true; and the reason is not local to a
 * line, it is the PAINTING'S GEOMETRY, which a comment cannot keep honest.
 *
 * So the row is EXECUTED instead of asserted. Its arm re-derives the exception from the
 * shipped geometry on every gate run, in both directions:
 *   - LIVE   — the slip really renders below the floor at the phone widths named;
 *   - FORCED — a 12 px line really does not fit the painted slip at those widths;
 *   - PAID   — the control really is at least 44 x 44 there, which is what makes a 10 px
 *              word usable rather than merely small.
 * If the painting is ever re-cut so that 12 px fits, FORCED reds and the exception must
 * be retired — the opposite of an exemption that outlives its cause.
 */
const EXCEPTIONS = Object.freeze({
  'the painted Sign In slip': Object.freeze({
    file: 'src/components/AccountMenu.jsx',
    site: 'nav/arrowGeometry.js slipFont(layout.s), drawn at AccountMenu.jsx `slipStyle`',
    reason: "the painting's own geometry, §934.26: the slip is under 12 px TALL at every "
      + 'phone width, so a 12 px line cannot fit it; raising the type means growing the '
      + "plate, which means re-cutting the owner's painting, and the header law forbids it. "
      + 'The control is the whole plate, padded to 44 x 44 on a phone.',
    /** The widths the exception is claimed at (the four lane 28 measured). */
    widths: Object.freeze([320, 375, 391, 430]),
  }),
});

function censusOfRoster() {
  const all = { ...emptyCensus(), files: 0 };
  /** @type {Record<string, {chrome: number, prose: number, ruled: number}>} */
  const perFile = {};
  for (const rel of Object.keys(ROSTER)) {
    const abs = join(ROOT, rel);
    if (!existsSync(abs)) { perFile[rel] = { chrome: -1, prose: -1, ruled: -1 }; continue; }
    const one = censusOfSource(readFileSync(abs, 'utf8'), rel);
    for (const key of Object.keys(emptyCensus())) all[key].push(...one[key]);
    all.files += 1;
    perFile[rel] = { chrome: one.chrome.length, prose: one.prose.length, ruled: one.ruled.length };
  }
  return { ...all, perFile };
}

const CENSUS = censusOfRoster();

function proseFloorCensus() {
  const all = { prose: [], bare: [], ruled: [] };
  /** @type {Record<string, {floored: number}>} */
  const perFile = {};
  for (const rel of Object.keys(PROSE_FLOOR_ROSTER)) {
    const abs = join(ROOT, rel);
    if (!existsSync(abs)) { perFile[rel] = { floored: -1 }; continue; }
    const one = proseFloorCensusOfSource(readFileSync(abs, 'utf8'), rel);
    for (const key of Object.keys(all)) all[key].push(...one[key]);
    perFile[rel] = { floored: one.prose.length };
  }
  return { ...all, perFile };
}

const PROSE_CENSUS = proseFloorCensus();

describe('THE PHONE FLOORS ON THE PUBLIC CHROME — the bottom nav and /create', () => {
  test('the walk is live: every roster file exists, parsed, and gave the walk work', () => {
    // ⛔ ANTI-VACUITY. Three of the arms below assert an EMPTY list, which a census
    // that read nothing also produces.
    const missing = Object.keys(ROSTER).filter((rel) => !existsSync(join(ROOT, rel)));
    expect(
      missing,
      '\nA roster file is gone. It was named here because it DRAWS PUBLIC CHROME, so either it '
      + 'moved (re-point the row) or the surface went away (delete the row, and say where the '
      + 'chrome went):\n',
    ).toEqual([]);
    expect(CENSUS.files).toBe(Object.keys(ROSTER).length);
    expect(SUB_FLOOR_KEYS.size, 'no FS token reads below the chrome floor — the token table or the floor moved')
      .toBeGreaterThanOrEqual(10);
    expect(
      CENSUS.chrome.length + CENSUS.prose.length + CENSUS.bare.length + CENSUS.ruled.length,
      'the walk judged no sub-floor sizes at all — the `fontSize` shape it looks for has changed',
    // 10 → 9 (CURES LOOK 2, unit (21)): the one site the words' floor took out of the bottom bar's row (above);
    // 9 → 8 (STRICT C, row M8): the one site that went with WelcomeBackCard's small head (above). No other.
    // 8 → 5 (FIXES 1, rows i-16, i-23 and i-37; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): the
    // three sites of AnonTierTeaser.jsx that now draw at 14 px at every width, above the floor (below). No other.
    // 5 → 3 on the joined copy (2026-12-25): its label too, and ClerkNote.jsx's label, 14 px at a desk (above).
    ).toBeGreaterThanOrEqual(3);
  });

  test('every sub-floor size on these surfaces passes through a helper or carries a ruling', () => {
    expect(
      CENSUS.bare,
      `\n${CENSUS.bare.length} inline fontSize literal(s) below the ${PHONE_CHROME_FLOOR}px phone chrome floor `
      + 'render at their desktop step on a 375px screen, on a PUBLIC surface — the primary nav, or the '
      + 'page a visitor forges their first settlement on.\n'
      + 'Wrap the size in chromeFontSize(<the FS token>, mobile) — or proseFontSize(...) when the line is '
      + 'a passage a reader reads — binding `mobile` once per component with useIsMobile() ABOVE any '
      + 'early return.\n'
      + 'If a site genuinely must stay smaller, write the reason on its line or the one above as '
      + '`// phone-floor: <why>`; that is a ruling and a reviewer reads it:\n'
      + `${CENSUS.bare.join('\n')}\n`,
    ).toEqual([]);
  });

  test("every helper call's viewport flag is really bound where it is used", () => {
    // A wrapper over an unbound identifier is a ReferenceError on first render, and the
    // sweep that wrote it would have looked exactly as green as a correct one.
    expect(
      CENSUS.outOfScope,
      `\n${CENSUS.outOfScope.length} helper call(s) read a viewport flag no enclosing scope binds:\n`
      + `${CENSUS.outOfScope.join('\n')}\n`,
    ).toEqual([]);
  });

  test('no line the rendered walk would call PROSE sits on the chrome helper', () => {
    expect(
      CENSUS.misclassified,
      `\n${CENSUS.misclassified.length} site(s) take the ${PHONE_CHROME_FLOOR}px chrome floor while carrying the `
      + `shape the rendered walk classifies as PROSE, whose floor is ${PHONE_PROSE_FLOOR}px.\n`
      + 'Move it to proseFontSize(...), or record why it is furniture as `// phone-floor: <why>`:\n'
      + `${CENSUS.misclassified.join('\n')}\n`,
    ).toEqual([]);
  });

  test('the roster baselines are exact in both directions', () => {
    const expected = Object.fromEntries(
      Object.entries(ROSTER).map(([rel, row]) => [rel, { chrome: row.chrome, prose: row.prose, ruled: row.ruled }]),
    );
    expect(
      CENSUS.perFile,
      '\nA roster baseline moved.\n'
      + 'MORE than a row claims → a new sub-floor size was wrapped on a public surface; that is usually '
      + 'right, but RE-MEASURE it (is it chrome or prose?) and raise the row in the same commit.\n'
      + 'FEWER → a floored line went back to a bare literal, or left the surface. Say which, and lower '
      + 'the row, so the floor cannot quietly recede.\n',
    ).toEqual(expected);
  });

  test('DESKTOP IS UNTOUCHED: both helpers are the identity above the breakpoint, but for the words\' floor', () => {
    // The order the cure was taken under is "every chrome label >= 12px and prose >= 14px
    // on the phone; the desktop sizes unchanged". This is the second half, and it is a
    // property of the helpers rather than of any one call site — so it holds for every
    // site in the roster at once, including the ones added tomorrow.
    for (const [key, px] of Object.entries(legacy.FS)) {
      // THE WORDS' FLOOR (the twenty-first chair's (12), CURES LOOK 1; re-aimed by CURES LOOK 2, unit (21)): at the desk a chrome
      // size stands at 12 px or more, and every size at or above the floor is untouched.
      expect(chromeFontSize(px, false), `chromeFontSize moved FS.${key} on desktop`).toBe(Math.max(px, DESK_CHROME_FLOOR));
      expect(proseFontSize(px, false), `proseFontSize moved FS.${key} on desktop`).toBe(px);
      // …and on a phone neither may LOWER a size: they are floors, never caps.
      expect(chromeFontSize(px, true)).toBeGreaterThanOrEqual(Math.min(px, PHONE_CHROME_FLOOR));
      expect(proseFontSize(px, true)).toBeGreaterThanOrEqual(Math.min(px, PHONE_PROSE_FLOOR));
    }
    // The floors really bind on a phone, for the exact steps this census found.
    expect(chromeFontSize(legacy.FS.xxs, true)).toBe(PHONE_CHROME_FLOOR);
    expect(chromeFontSize(legacy.FS.xs, true)).toBe(PHONE_CHROME_FLOOR);
    expect(proseFontSize(legacy.FS.xs, true)).toBe(PHONE_PROSE_FLOOR);
  });

  test('THE EXCEPTION REGISTER: every row names a roster file and a reason', () => {
    const rows = Object.entries(EXCEPTIONS);
    expect(rows.length, 'the exception register is empty — delete it, or the arm below is vacuous').toBe(1);
    for (const [name, row] of rows) {
      expect(ROSTER[row.file], `"${name}" excepts ${row.file}, which is not in the roster`).toBeTruthy();
      expect(existsSync(join(ROOT, row.file)), `"${name}" excepts a file that is gone`).toBe(true);
      expect(row.reason.length, `"${name}" has no written reason`).toBeGreaterThan(40);
      expect(row.reason, `"${name}" does not cite the order that granted it`).toMatch(/§934\.26/);
      expect(row.widths.length, `"${name}" claims no widths`).toBeGreaterThanOrEqual(3);
      // The excepted site must still BE in the file it names: a row pointing at a site
      // that has moved reads as coverage while covering nothing.
      const src = readFileSync(join(ROOT, row.file), 'utf8');
      expect(src, `"${name}" names a site ${row.file} no longer draws`).toMatch(/fontSize:\s*slipFont\(/);
    }
  });

  test('THE EXCEPTION IS LIVE, FORCED AND PAID FOR (executed over the shipped geometry)', () => {
    const row = EXCEPTIONS['the painted Sign In slip'];
    const measured = row.widths.map((cw) => {
      const layout = layoutArrow({ clientWidth: cw, full: false });
      const plate = padTarget(layout.hits.plate, 44, layout.width);
      return {
        cw,
        font: slipFont(layout.s),
        // The slip's CONTENT box: its 1 px rule on each side (and 3 px of side padding,
        // which only narrows it) — the box a line of type has to fit inside.
        slipH: layout.hits.slip.h - 2,
        slipW: layout.hits.slip.w - 2 - 6,
        target: { w: plate.w, h: plate.h },
      };
    });

    for (const m of measured) {
      // LIVE: without this the register would be a stale row nobody noticed.
      expect(m.font, `the slip is no longer sub-floor at ${m.cw}px — RETIRE the exception`)
        .toBeLessThan(PHONE_CHROME_FLOOR);
      // FORCED: the painting cannot hold a floor-sized line. lineHeight is 1 on the slip
      // (AccountMenu `slipStyle`), so the floor needs PHONE_CHROME_FLOOR px of height.
      expect(m.slipH, `a ${PHONE_CHROME_FLOOR}px line now FITS the painted slip at ${m.cw}px — RETIRE the exception`)
        .toBeLessThan(PHONE_CHROME_FLOOR);
      // PAID: the control is the plate, and it clears the touch floor in both directions.
      expect(m.target.h, `the Sign In target is under 44px tall at ${m.cw}px`).toBeGreaterThanOrEqual(44);
      expect(m.target.w, `the Sign In target is under 44px wide at ${m.cw}px`).toBeGreaterThanOrEqual(44);
    }

    // ⛔ THE EXCEPTION IS BOUNDED, AND THE BOUNDARY IS MEASURED. slipFont reaches the
    // floor at s >= 0.55, which is clientWidth >= 0.55 x 1135 = 624.25 — inside the phone
    // band but above every phone this claims. A re-cut that moved that crossover DOWN
    // would silently widen the exception, so the crossover itself is pinned.
    expect(slipFont(layoutArrow({ clientWidth: 624, full: false }).s)).toBeLessThan(PHONE_CHROME_FLOOR);
    expect(slipFont(layoutArrow({ clientWidth: 625, full: false }).s)).toBe(PHONE_CHROME_FLOOR);
    // …and the sizes really are the four lane 28 measured, not a different ladder.
    expect(measured.map((m) => m.font)).toEqual([10, 10, 10, 10]);
    expect(measured.map((m) => Number(m.slipW.toFixed(2)))).toEqual([32.04, 38.92, 40.92, 45.8]);
  });

  test('THE PROSE FLOOR: every prose-shaped size on a rostered surface passes through proseFontSize', () => {
    // ⛔ ANTI-VACUITY FIRST, in the same arm: an empty roster, a moved token table or a
    // predicate that stopped recognising a paragraph all produce the same empty list this
    // arm asserts.
    expect(Object.keys(PROSE_FLOOR_ROSTER).length, 'the prose-floor roster is empty').toBeGreaterThanOrEqual(3);
    expect(
      SUB_PROSE_KEYS.size,
      'no FS token reads below the prose floor — the token table or the floor moved',
    ).toBeGreaterThan(SUB_FLOOR_KEYS.size);
    // RE-STATED ON THE NEW HOST (SITE-PAGE PRICING 4, 2026-12-08): the roster files carry no floored
    // prose now (">= 20" judged held until the page took the grammar); the anchor is the stylesheet's
    // count of size declarations judged, pinned as a floor at its actual count.
    for (const [rel, row] of Object.entries(PROSE_FLOOR_STYLESHEETS)) {
      expect(existsSync(join(ROOT, rel)), `${rel} is gone: re-point the row`).toBe(true);
      const sizes = sizesOfStylesheet(readFileSync(join(ROOT, rel), 'utf8'));
      expect(
        sizes.length,
        `the prose-floor walk judged fewer size declarations in ${rel} than when it was pinned`,
      ).toBeGreaterThanOrEqual(row.judged);
      expect(
        sizes.filter((d) => d.px === null).map((d) => d.decl),
        `${rel} declares a size this arm cannot judge (not a px figure)`,
      ).toEqual([]);
      expect(
        sizes.filter((d) => d.px < PHONE_PROSE_FLOOR).map((d) => d.decl),
        `${rel} declares a size under the ${PHONE_PROSE_FLOOR}px phone prose floor`,
      ).toEqual([]);
    }

    expect(
      PROSE_CENSUS.bare,
      `\n${PROSE_CENSUS.bare.length} prose-shaped fontSize literal(s) below the ${PHONE_PROSE_FLOOR}px phone PROSE `
      + 'floor render at their desktop step on a 375px screen, on a public surface this census holds to '
      + 'that floor.\n'
      + '⚠ THESE CLEAR THE 12px CHROME FLOOR, so the sibling arms above and the router census both read '
      + 'them as fine. A paragraph is not chrome: wrap the size in proseFontSize(<the FS token>, mobile), '
      + 'binding `mobile` once per component with useIsMobile() ABOVE any early return.\n'
      + 'If the line is really furniture — a pill, a tracked label, a badge — it is chrome and belongs on '
      + 'chromeFontSize; if it must stay small, write the reason on its line or the one above as '
      + '`// phone-floor: <why>`:\n'
      + `${PROSE_CENSUS.bare.join('\n')}\n`,
    ).toEqual([]);
    expect(
      PROSE_CENSUS.ruled,
      '\nA `// phone-floor:` ruling exempts a PROSE line on a rostered surface. No such ruling has ever '
      + 'been needed here; if one is, register it the way the chrome census registers its own (RULINGS, '
      + 'with a count and a reason) rather than leaving it to this message:\n'
      + `${PROSE_CENSUS.ruled.join('\n')}\n`,
    ).toEqual([]);
  });

  test('the prose-floor roster baselines are exact in both directions', () => {
    const expected = Object.fromEntries(
      Object.entries(PROSE_FLOOR_ROSTER).map(([rel, row]) => [rel, { floored: row.floored }]),
    );
    expect(
      PROSE_CENSUS.perFile,
      '\nA prose-floor baseline moved.\n'
      + 'MORE than a row claims → a new reading line was floored; usually right, raise the row in the '
      + 'same commit.\n'
      + 'FEWER → a floored paragraph went back to a bare literal, or left the surface. Say which, and '
      + 'lower the row, so this floor cannot quietly recede the way the chrome one could not.\n',
    ).toEqual(expected);
  });

  test('the PROSE-floor detector discriminates (executed controls)', () => {
    // ⛔ Every claim in the two arms above is a property of what the scanner returned, and a
    // scanner that stopped recognising a paragraph returns an empty walk and passes both.
    const bare = proseFloorCensusOfSource(
      'export const A = () => <p style={{ fontSize: FS.sm }}>x</p>;', 'control.jsx',
    );
    expect(bare.bare.length, 'a bare 12px PARAGRAPH is no longer caught — the second floor is off').toBe(1);

    const wrapped = proseFloorCensusOfSource(
      'export const A = ({ mobile }) => <p style={{ fontSize: proseFontSize(FS.sm, mobile) }}>x</p>;',
      'control.jsx',
    );
    expect(wrapped.bare, 'a wrapped paragraph is reported as bare').toEqual([]);
    expect(wrapped.prose.length, 'a wrapped paragraph is no longer counted as floored').toBe(1);

    // ⛔ THE BOUNDARY BETWEEN THE TWO FLOORS. The same 12px literal on a CHIP is chrome,
    // already at its own floor, and must NOT be dragged up two steps by this arm — that is
    // the flattening design/proseScale.js's amendment exists to prevent.
    const chip = proseFloorCensusOfSource(
      'export const A = () => <span style={{ fontSize: FS.sm, fontWeight: 800, letterSpacing: "0.06em" }}>x</span>;',
      'control.jsx',
    );
    expect(chip.bare, 'a tracked 800-weight chip is read as prose — the two floors have collapsed into one').toEqual([]);

    const overFloor = proseFloorCensusOfSource(
      'export const A = () => <p style={{ fontSize: FS.lg }}>x</p>;', 'control.jsx',
    );
    expect(overFloor.bare, 'a size AT or ABOVE the prose floor is reported — this has stopped being a floor').toEqual([]);

    const ruled = proseFloorCensusOfSource(
      '// phone-floor: the line is painted inside a 13px rule\n'
      + 'export const A = () => <p style={{ fontSize: FS.sm }}>x</p>;', 'control.jsx',
    );
    expect(ruled.bare, 'a written ruling no longer moves a prose site out of `bare`').toEqual([]);
    expect(ruled.ruled.length, 'a written ruling is no longer collected for a reviewer').toBe(1);

    // A prose-shaped line on the CHROME helper is the chrome census's `misclassified`
    // bucket; this one must not double-report it under a second name.
    const onChrome = proseFloorCensusOfSource(
      'export const A = ({ mobile }) => <p style={{ fontSize: chromeFontSize(FS.sm, mobile) }}>x</p>;',
      'control.jsx',
    );
    expect(onChrome.bare, 'a prose line on chromeFontSize is double-reported here').toEqual([]);
    expect(onChrome.prose, 'a prose line on chromeFontSize is counted as floored prose').toEqual([]);
  });

  test('the detectors discriminate, and a written ruling is honoured (executed controls)', () => {
    // The shared scanner's own controls live with the dossier census; these prove THIS
    // file is calling it correctly rather than asserting over an empty walk.
    const bare = censusOfSource(
      'export const A = () => <div style={{ fontSize: FS.xxs }}>x</div>;', 'control.jsx',
    );
    expect(bare.bare.length, 'a bare sub-floor size is no longer caught').toBe(1);

    const wrapped = censusOfSource(
      'export const A = ({ mobile }) => <div style={{ fontSize: chromeFontSize(FS.xxs, mobile) }}>x</div>;',
      'control.jsx',
    );
    expect(wrapped.bare).toEqual([]);
    expect(wrapped.chrome.length).toBe(1);

    const ruled = censusOfSource(
      '// phone-floor: the numeral is painted inside an 18px bar\n'
      + 'export const A = () => <div style={{ fontSize: FS.xxs }}>x</div>;', 'control.jsx',
    );
    expect(ruled.bare).toEqual([]);
    expect(ruled.ruled.length).toBe(1);

    const overFloor = censusOfSource(
      'export const A = () => <div style={{ fontSize: FS.lg }}>x</div>;', 'control.jsx',
    );
    expect(overFloor.bare, 'a size ABOVE the floor is reported — this has stopped being a floor').toEqual([]);
  });
});
