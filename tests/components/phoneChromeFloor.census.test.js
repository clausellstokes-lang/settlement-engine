/**
 * phoneChromeFloor.census.test.js — THE PHONE FLOORS AS A FACT ABOUT THE SOURCE,
 * NOT ABOUT ONE FIXTURE SEED'S STRING LENGTHS — AND ABOUT EVERY ROUTE, NOT A
 * HAND-LISTED EIGHTEEN.
 *
 * `dossierPhoneFloorAllViews` renders the real dossier and measures what a reader
 * is given, which is the right instrument and the only one that can see a
 * computed size. It has one structural limit, and review 13 named it: it measures
 * a line ONLY once that line's own text reaches MIN_CHARS (45), because below
 * that a four-character badge is glanced at rather than read. So whether a 10px
 * trait row is a violation is decided by how long the generator happened to make
 * THIS settlement's traits. Nothing about the source decides it.
 *
 * At the census's first run that was not a hypothetical: 456 inline `fontSize`
 * literals below the chrome floor sat in src/components/new, every one of them a
 * violation waiting for a seed that made its line long enough, and the rendered
 * walk was green over all eighteen views.
 *
 * ⭐ SO THIS ARM READS SOURCE AND NOTHING ELSE. It cannot see a computed size and
 * does not try to; it asserts the WIRING, which is content-independent by
 * construction:
 *
 *   every `fontSize` whose literal is below the phone chrome floor must pass
 *   through `chromeFontSize` or `proseFontSize`, or carry a `// phone-floor:`
 *   ruling on its own line or the one above.
 *
 * The two arms are not redundant and neither subsumes the other. The rendered
 * walk sees a size this one cannot compute (a stylesheet, a cascade, a prop); this
 * one sees a surface the walk never mounts — WarTab's treaty stamps rendered at
 * SEVEN PIXELS for the life of that file and no instrument in this repo could say
 * so, because War is not one of the eighteen views.
 *
 * ⛔⛔ THE TREE COMES FROM THE ROUTER NOW, AND THAT IS THIS FILE'S SECOND CURE
 * (ODQ §934.24 — "the floors, estate-wide; one rule for every route").
 *
 * The boundary used to be the single directory `src/components/new`, declared
 * here by hand with every neighbouring directory listed as deliberately OUT. It
 * was an honest ruling about the dossier and a silent one about everything else:
 * /create, the landing, the library, the gallery, the compendium, the Realm, the
 * account and admin desks, the legal pages and the whole shell of modals were not
 * exempted from the floors — they were never on the list to be exempted FROM. One
 * hand-maintained tree name is how a surface goes unmeasured for its whole life,
 * which is the same failure the WarTab paragraph above describes, one level up.
 *
 * So the list is DERIVED (tests/helpers/routeClosure.js): `src/lib/routes.js`
 * declares every route, `src/AppViews.jsx` maps each view to its page component,
 * and the census tree is the union of those pages' import subtrees plus the
 * SHELL — App.jsx's own chrome, which renders on every route and which AppViews
 * therefore never names. A route added to ROUTES arrives here already carrying
 * its surface; a route that renders nothing (the retired redirect paths) says so
 * in the registry rather than being absent from it.
 *
 * ⚠ LAZY EDGES ARE FOLLOWED, DELIBERATELY. Every page in AppViews is declared as
 * `lazy(() => import('./components/X.jsx'))`, so the derivation must already read
 * one `import()` to find a root at all — and the dossier's eighteen tab panels,
 * the Realm's map pane and the workbench all hang off another. A walk that
 * stopped at the first dynamic edge would measure the shells and call the estate
 * covered. FOLLOW_ALL is that rule applied consistently, not a liberty.
 *
 * ⚠ NO TOKEN TABLE IS RESTATED HERE. `FS` comes from src/design/tokens.js and the
 * floor from src/design/proseScale.js, so "below the floor" is derived from the
 * two modules that define it. A hand-copied table is the drift this file would
 * otherwise become: add `FS['11.75']` tomorrow and a restated list would go on
 * passing while the new step shipped bare.
 */

import { describe, expect, test } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// ⭐ THE RULE ITSELF LIVES IN ONE PLACE (2026-09-19, ODQ §934.22 item 2). It was
// written here and it is still this file's rule; it moved to a sibling leaf the day a
// SECOND surface had to be held to it — the phone's bottom nav and the Create page
// (tests/components/publicChromeFloor.census.test.js). Everything that made this file
// what it is stayed: the anti-vacuity floors and every executed control below, and the
// TREE — which this car takes from the router rather than from a hand-written name,
// retiring the boundary ruling the leaf was lifted alongside. Only the scanner left,
// so the two censuses cannot drift into two rules wearing one name.
//
// ⚠ NO TOKEN TABLE IS RESTATED, AND THE LEAF DOES NOT RESTATE ONE EITHER: it derives
// SUB_FLOOR_KEYS from src/design/tokens.js and the floor from src/design/proseScale.js,
// so the header's ruling above holds through the move.
import {
  PHONE_CHROME_FLOOR, SUB_FLOOR_KEYS, censusOfSource,
} from './phoneFloorCensus.shared.mjs';
import {
  FOLLOW_ALL, importClosure, moduleSpecifiers, resolveRelative, routeClosures,
} from '../helpers/routeClosure.js';

// The repo root under vitest. NOT `import.meta.url`: a jsdom environment rewrites
// it to a `/@fs/…` dev-server path, which readdirSync cannot open — the same trap
// the InstitutionLink census documents.
const ROOT = process.cwd();

/** The layer this census governs: what a route renders, wherever it lives. */
const CENSUS_LAYER = 'src/components/';

/** The acceptance test whose surface this file is the source-side twin of. */
const ACCEPTANCE_TEST = 'tests/components/dossierPhoneFloorAllViews.test.jsx';

/** The shell's entry, and the module it must NOT descend into (that is the route table). */
const SHELL_ENTRY = 'src/App.jsx';
const ROUTE_TABLE = 'src/AppViews.jsx';

export { censusOfSource };

// ── the tree, derived from the router ────────────────────────────────────────

/**
 * The SHELL: what App.jsx renders around every route — the perimeter, the
 * command palette, the purchase and feedback modals, the surveyor desks.
 *
 * Crawled from App.jsx with the route table CUT, because App imports AppViews and
 * AppViews reaches every page: without the cut the shell row would simply be the
 * union of all the others and would prove nothing about the chrome in particular.
 */
function shellFiles() {
  const entry = join(ROOT, SHELL_ENTRY);
  const cut = join(ROOT, ROUTE_TABLE);
  const seen = new Set([entry]);
  const queue = [entry];
  while (queue.length) {
    const file = queue.shift();
    for (const spec of moduleSpecifiers(readFileSync(file, 'utf8'), FOLLOW_ALL)) {
      const dep = resolveRelative(file, spec);
      if (!dep || seen.has(dep) || dep === cut) continue;
      seen.add(dep);
      queue.push(dep);
    }
  }
  return [...seen].map((f) => f.slice(ROOT.length + 1).replace(/\\/g, '/'))
    .filter((r) => r.startsWith(CENSUS_LAYER)).sort();
}

const ROUTES = await routeClosures(ROOT, FOLLOW_ALL);
const SHELL = shellFiles();

/** One parse per file however many surfaces reach it. */
const perFile = new Map();
function censusOfFile(rel) {
  if (!perFile.has(rel)) perFile.set(rel, censusOfSource(readFileSync(join(ROOT, rel), 'utf8'), rel));
  return perFile.get(rel);
}

/** Roll one surface's component files up into the shape the registry pins. */
function surveyOf(files) {
  const acc = { files: files.length, floored: 0, ruled: 0, bare: 0 };
  for (const rel of files) {
    const one = censusOfFile(rel);
    acc.floored += one.chrome.length + one.prose.length;
    acc.ruled += one.ruled.length + one.suppressed.length;
    acc.bare += one.bare.length;
  }
  return acc;
}

const SURFACES = [
  ...ROUTES.map((r) => ({
    key: r.path,
    view: r.view,
    roots: r.roots.length,
    files: r.files.filter((f) => f.startsWith(CENSUS_LAYER)),
  })),
  { key: '(shell)', view: 'App.jsx around every route', roots: 1, files: SHELL },
];

const MEASURED = Object.fromEntries(
  SURFACES.map((s) => [s.key, { roots: s.roots, ...surveyOf(s.files) }]),
);

/** Every component file any surface reaches, once. */
const CENSUS_FILES = [...new Set(SURFACES.flatMap((s) => s.files))].sort();
const CENSUS = (() => {
  const all = { bare: [], chrome: [], prose: [], ruled: [], suppressed: [], misclassified: [], outOfScope: [] };
  for (const rel of CENSUS_FILES) {
    const one = censusOfFile(rel);
    for (const key of Object.keys(all)) all[key].push(...one[key]);
  }
  return all;
})();

// ── the registry ─────────────────────────────────────────────────────────────

/**
 * ⭐⭐ THE ROUTE REGISTRY — WHAT THE CENSUS MEASURED ON EVERY SURFACE THE ROUTER
 * DECLARES, AND THE ONLY PLACE AN UNFLOORED SURFACE MAY BE NAMED.
 *
 * ⛔ A ROUTE WITH NO ROW REDS, BY PATH. That is the arm this whole rewrite exists
 * for: the previous registry was a directory name, so a new page could ship
 * without anyone deciding whether its type had a floor. Now the router adds the
 * row's KEY and a human must add its numbers.
 *
 * WHAT EACH FIELD PINS, AND WHY THEY ARE PINNED DIFFERENTLY:
 *
 *   roots    EXACT. How many page components AppViews renders for this view. 0 is
 *            a real and legal answer — the retired redirect paths (/about,
 *            /how-to, /workshop, /compare*) render nothing while App's redirect
 *            effect forwards them — and pinning it is what tells a reader the
 *            difference between "renders nothing" and "the derivation broke".
 *   files    A FLOOR (>=). The failure mode is a closure that COLLAPSES — a page
 *            that stops importing its own subtree, or a derivation that silently
 *            resolves nothing — and a floor catches exactly that. Growth needs no
 *            pin: a file newly reached is censused like every other, so anything
 *            it brings with it arrives in `bare`. An exact pin here would red on
 *            any import added anywhere in a 205-file subtree, which buys nothing
 *            and costs every lane a merge.
 *   floored  EXACT. Sites that pass a helper. This number moves only when someone
 *            touches a fontSize, so a drop means a floored surface stopped being
 *            floored (or stopped existing) — which "zero violations" cannot see.
 *   ruled    EXACT. Sites carrying a written `// phone-floor:` ruling. See RULINGS.
 *   bare     EXACT, and it is ZERO except where a row names an `owner`.
 *
 * ⛔ `owner` IS THE ONLY EXEMPTION AND IT IS A HANDOVER, NOT A VERDICT. It says a
 * surface's sub-floor sizes belong to a lane that is curing them in a different
 * branch, and its number is the count that lane has left to do. It may only ever
 * FALL: the arm below refuses a row whose bare count has RISEN, so an exempted
 * surface cannot quietly grow new violations behind the name of the lane fixing
 * the old ones. When that lane lands, the number goes to 0 and `owner` goes with it.
 *
 * RE-MEASURED 2026-09-19 ON THE CONSIST (lane 34's composition). Lane 29 measured
 * its own branch; these rows are this tree, 35 cars later, and the drift is those
 * cars' — new files on nine surfaces, a second root on /realm, /map and /admin, and
 * lane 28's shared ClerkNote site floored in the consist (/realm and /map bare 1 ->
 * 0). Nothing here raises a floor; every number is a count.
 *   554 component files over 36 routes and the shell, 127 sub-floor sites left,
 *   all of them still on the three surfaces lane 28 owns (98 + 19 + 10).
 *
 * ⭐ /pricing CURED AND UN-OWNED (FIX-P5, 2026-09-20, ODQ §934.63 F9). Ten of that 127
 * were the pricing page's, and the public-path walk found them on the phone: eleven-pixel
 * prose on the page that asks for money. They are cured, /pricing's row loses its `owner`,
 * and the estate now has 117 sub-floor sites left on the two surfaces lane 28 still owns
 * (98 + 19) — 116 as of the re-measure below (97 + 19).
 *
 * ⭐⭐ RE-MEASURED WHOLE AT THE CURE DAY'S TIP (2026-09-23, the unfreeze's lane 2; pass 2a's
 * NOTE-19, which asked for this register RE-MEASURED and never SUMMED from the declared
 * deltas, because both of that day's moves were made by an IMPORT CLOSURE rather than by
 * written sites). Every row was re-derived at `8b5565922` by this file's own derivation and
 * its own scanner — 36 routes and the shell — and the day's declared moves re-measure
 * EXACTLY: /realm and /map floored 493 ruled 3 (U79's PlacementDetailCard edge), (shell)
 * floored 144 (U25's two causes composed). `roots`, `floored`, `ruled` and `bare` are exact
 * on every row but one; no route lacks a row and no row names a route the router retired.
 *
 * ⛔ AND ONE ROW WAS STALE IN THE ONE DIRECTION THE ARM CANNOT SEE. /create's `bare` measures
 * 97, not 98: an OWNED row may only FALL, so the fall passed in silence for four days and the
 * row carried a spare site nobody had to justify. The cause is named and executed —
 * `1280cb6bb` (browser pass 3, 2026-09-19) put src/components/generate/WizardOutputToolbar.jsx's
 * single 10 px line on `chromeFontSize(FS.xxs, isMobile)` and moved that file onto the PUBLIC
 * roster (tests/components/publicChromeFloor.census.test.js), so lane 28's owed count fell by
 * one here. Measured by re-running this file's scanner over the /create closure at four shas:
 * 98 at `16501b699`, 97 at `1280cb6bb`, and per-file IDENTICAL from `5dd5e8e68` to `8b5565922`.
 * Banking it re-tightens the ratchet — a 98th site reds from now on.
 *
 * ⚠ `files` IS A FLOOR AND STAYS ONE; THE GROWTH IS RECORDED, NOT PINNED (this registry's own
 * rule above: "Growth needs no pin"). Live at this tip against the floors — /settlements 208
 * (206), /realm 157 (153), /map 157 (153), /signin 13 (11), (shell) 70 (61); every other row
 * exact. NOT ONE CLOSURE COLLAPSED, which is the only failure this field exists to catch. The
 * growth is attributable file by file to named members: the editor's five leaves on (shell)
 * (EM-D0d's two field controls, EM-D0e's door, EM-D1's shell, EM-D3's registry page — all
 * reached through App.jsx's one lazy edge), primitives/RefusalNotice.jsx (§934.24 car 3),
 * primitives/DialogClose.jsx (§934.29), primitives/NameColumns.jsx (the Power tab's columns)
 * and map/RealmPhoneNotice.jsx (§934.26 car 1). Raising the floors to today's counts would red
 * every in-flight branch that adds an import anywhere inside a 208-file subtree, which is the
 * cost this field was deliberately shaped to avoid.
 *
 * ⭐ BUILD-T3 (dossier consolidation, 2026-10-30): chair-ruled CUTS in the World group remove floored lines with their blocks, never a site that stopped being floored. U2+U3 (NPCs footer, per-group tally; Relationships intros, slider sentence, crossConns, Known Contacts, conflict desc/hooks): /create 750 -> 738, /settlements 991 -> 979, /gallery 794 -> 782. U4 (History count span, Recent Events, banner, legend mark, inline hooks): 738 -> 727, 979 -> 968, 782 -> 771. U5 (Rumors second sentence, Daily Life marketing line, Traditions footer and placeholders): 727 -> 725, 968 -> 966, 771 -> 769. U6 Faith (the patron-seat block and the niche block merged into FaithSection's patron line and one creed list): 725 -> 719, 966 -> 960, 769 -> 763. U6c War ROSE by one: the army's condition line moved into the units-abroad entry as its own floored row (W6): 719 -> 720, 960 -> 961, 763 -> 764. Glance rows (DS-REL-1 network line render removed): 720 -> 719, 961 -> 960, 764 -> 763.
 */
const ROUTE_BASELINE = Object.freeze({
  // RE-AIMED 2026-12-22 (RUN 2), out of this census's own red run, ONLY DOWN: `floored` fell on nine rows, no `bare` or `ruled` moved and no closure
  // collapsed. The cause, by file against ec742352ac: 123 floored sites left with the lines and boxes the second pass's rows and the owner's orders
  // of 2026-12-21 and 2026-12-22 took (RegenerationDeltaCard 9, AiOverlayViolations 8, PurchaseModal 8 with its pop-up, GalleryCampaigns 7,
  // Dependencies and UnaffiliatesSection 6 each, ExportSheet 5, the rest 1 to 4 each) or now stand at 14 by a rule of their own.
  // RE-MEASURED 2026-12-18 (CURES AFTER 6, Z-7 point 5 (g); Y-17 point 2 (d)), BANKED EXACTLY, ONLY DOWN BUT FOR TWO NAMED
  // REACHES, after the sheet arm (tests/design/routeSheetFloors.test.js) holds the owner's floors in the style sheets: (1)
  // `floored` and `ruled` FELL on 27 rows (floored 1,229 and ruled 26 in all): the inline `fontSize` sites (and the written rulings beside them) left for class
  // names whose sizes live in style sheets (the organic look's `var(--lk-tN)` sheets and the site grammar's), measured by file
  // in the lane's STATE (CURES AFTER 5, L28 census); those sizes are judged by the sheet arm now. (2) `files` FELL on the legal
  // pages, /roadmap and /first-hundred (5 -> 3, 6 -> 4): primitives/Page.jsx and primitives/PageHeader.jsx left them when the
  // pages took the site grammar (a9b4c56be, 65574dfc3, 2d19f7faa), not a collapse: each page still reaches its own subtree.
  // (3) `roots` ROSE on /realm and /map (2 -> 3): the closed door's page, UnderDevelopment.jsx, is a root of both routes now.
  // `bare` held on every row.
  // RE-MEASURED 2026-12-05 (LIVE U3, the party link's "Update open pages live" switch): UnlistedShareBar.jsx gains two
  // floored lines (the switch's sentence, `proseFontSize`; its refusal, `chromeFontSize`): /create 623 -> 625,
  // /settlements 868 -> 870, /gallery 668 -> 670; `bare`, `ruled` and `files` hold. New floored lines, said so.
  // RE-MEASURED 2026-11-20 (PAGE-1 OUTPUT, F3b), out of this census's own red run: the Economics header's Output chip
  // (EconomicsGlance.jsx, its `chromeFontSize` label) leaves with its "n/100": /create 621 -> 620, /settlements 864 -> 863,
  // /gallery 666 -> 665; `bare` holds. A surface only shrank.
  // ⭐ RE-MEASURED 2026-11-09 (SW-B7b fourth seat; the cause is f913f8b28, the faith desk's public branch): the
  // public prose composer (reached from the save path's lazy edge in the shell) imports the faith desk's one
  // caller, `tabs/WarFaithDesk.jsx`, whose two floored sites (`proseFontSize`, `chromeFontSize`) now count on
  // every route whose closure holds the shell: floored +2 on (shell) and 18 routes; `bare` and `files` hold. The
  // dossier routes already held the file. Measured at f913f8b28 against its parent ad98f7f02 in a clean worktree.
  // ⛔ lane 28 (the create page, the tier picker, the landing and the header nav)
  // owns these three surfaces in its own branch. Every site counted here is in
  // src/components/generate, src/components/home, src/components/pricing or the
  // /create-only panels in src/components — none of it is reachable from any
  // other route except the four ClerkNote sites the Realm shares, named below.
  // ⭐ RE-MEASURED AT THE CURE DAY'S TIP (2026-09-23, the unfreeze; NOTE-19), bare 98 -> 97 —
  // the cause is `1280cb6bb`, quoted in full in the docblock above: one cured 10 px site in
  // src/components/generate/WizardOutputToolbar.jsx, which is now the public roster's. Nothing
  // on this surface was floored, written or ruled by the re-measure itself; 97 is the count
  // lane 28 has left to do.
  // floored 750 -> 738, and /settlements 991 -> 979, /gallery 794 -> 782 (BUILD LANE S, S-3,
  // 2026-10-30; chair rulings RS-15..RS-17): ServicesTab.jsx lost TWELVE floored sites, every
  // one in a CUT block: ten `chromeFontSize` (the header-strip chips, the Category Status
  // grid) and two `proseFontSize` (the criminal card's note, the footer). Every route that
  // opens the dossier closure falls by exactly those twelve; `bare` holds.
  // and BUILD-T3 (2026-10-30; the World group's cuts: NPCs N4/N7/N8, Relationships, History,
  // Daily Life, Traditions, War, Faith) took a further THIRTY-ONE floored sites from the same
  // dossier closure: /create 738 -> 707, /settlements 979 -> 948, /gallery 782 -> 751 at the merge.
  // and BUILD-T6 (2026-10-30; the owner's word: anonymous forging is town only) cut the size grid's
  // sub-floor chrome (ConfigurationPanel's per-size notes and the custom-population field, HomeHero's
  // per-size hint): /create 707 -> 681, /settlements 948 -> 922, /gallery 751 -> 725, /compendium 211 -> 206.
  // and BUILD-T1 (2026-10-30, re-measured on claude/ux-T1 rebased onto 2acd0206; the Summary group's cuts): the DM
  // Summary tab (SummaryTab, SummaryTabV2) and the Neighbours route leave the dossier closure (files 165 -> 162 and
  // 154 -> 151, a ruled removal, X-5 / X-6, not a collapse), the Overview's Geography, Institutions and two score
  // bars go and the Institutions tab arrives (T1-10, T1-14/15, X-13): /create 681 -> 605, /settlements 922 -> 852,
  // /gallery 725 -> 649.
  // and CURE LANE T11 U1 (2026-10-30; VERIFIER STOP-1, R7): the governing faction's modifier returns as ONE
  // floored chip (`chromeFontSize`) on Power's ruling-chain power line: /create 605 -> 606, /settlements
  // 852 -> 853, /gallery 649 -> 650; `bare` holds. T11 U3 (VERIFIER F11, X-2) cuts Defense's "Order & crime
  // plot hooks" block with its floored lines, as measured: /create 606 -> 605, /settlements 853 -> 852,
  // /gallery 650 -> 649.
  // and BUILD-W2-BLOCKLAW U2 (2026-10-31, X-18): the Overview's ONE routing sentence under the identity
  // strip is one floored site (`proseFontSize`): /create 605 -> 606, /settlements 852 -> 853, /gallery
  // 649 -> 650; `bare` holds. The block-law moves (X-16) add and remove no floored site.
  // and LANE G2 (2026-10-31, GS-2 one faction set, ODQ §934.101): the Relationships "Factions" section is cut
  // (its member chips were one floored site) and PowerStrata's FactionRow sub-row drops the minted group name
  // (one floored site) for a member count on the line already there: /create 606 -> 604, /settlements
  // 853 -> 851, /gallery 650 -> 648; `bare` holds. A surface only shrank.
  // GROWN BY A NAMED CAUSE (2026-10-31, W2-VEIL-B, X-24): the shared gallery panel gains Export to gallery /
  // Manage gallery, the snapshot-or-live toggle, the hidden list and the curate door: eight floored sites on each
  // route that mounts the panel: /create 604 -> 612, /settlements 851 -> 859, /gallery 648 -> 656; `bare` holds.
  // and X-37 (2026-11-01, the owner: "Remove the spatial layouts from the summary page"): the Overview's
  // layout chip and its Spatial Layout section leave, three floored sites with them (the chip, a quarter's
  // description, its landmark line): /create 614 -> 611, /settlements 861 -> 858, /gallery 658 -> 655;
  // `bare` holds. A surface only shrank, measured out of this test's own red run.
  // floored 611 → 613 (2026-11-02, X-45): the Institutions card's ✎ YOU mark and the backs editor's caption, both floored by chromeFontSize.
  // floored 613 → 609, /settlements 860 → 855, /gallery 657 → 653 (2026-11-03, X-51): the Table View and Session Mode print the one Tonight sheet in place of the quick guide and the table-night cards; fewer floored lines, `bare` holds.
  // 2026-11-04, the rung-1 landing (LANDING-1 door 10): lane CRISIS's Crisis tab (src/components/new/tabs/CrisisTab.jsx,
  // five `chromeFontSize` and one `proseFontSize` site, 0 bare) is in the dossier closure: /create 609 -> 615,
  // /settlements 855 -> 861, /gallery 653 -> 659; `bare` holds on all three.
  // 2026-11-07, the pool census composed (LANDING-R2 seat C2, measured out of this test's own red run, attributed per commit
  // by this census's own `censusOfSource` over the dossier tabs): reader-r1 unit 2 (d3b9280f6, the chair's rulings 1-4:
  // validation text leaves the DM surfaces) cuts three floored sites (OverviewTab 14 -> 12, ResourcesTab 29 -> 28), and
  // census-3c revenues (9e4283eb5, R-P 2: the income table prints the revenues) adds one (EconomicsTab 54 -> 55):
  // /create 615 -> 613, /settlements 861 -> 859, /gallery 659 -> 657; `bare` holds on all three.
  // 2026-11-07, PEOPLE-6 LINKS: the Institutions card's face row (one `proseFontSize` site, 0 bare) — +1; the
  // other +1 is red at the base bc4b6423 (the people car's lanes; /admin and /world's +1 there are left red, the base's).
  // PEOPLE-6 LINKS step 2: +1, the NPC card's role row (one `chromeFontSize` site, 0 bare).
  // 2026-11-09, MERGE-TRAIN at the OWNER-WORDS-DOSSIER point: ALLEGIANCE-CAR3's WhoRunsThisTownPanel (mounted on the Power tab)
  // brought two sub-floor chrome sizes (`bare` +2 on /create, /settlements and /gallery from car 3's merge point, c6ded8e3a);
  // both floored through `chromeFontSize` in the panel — `bare` back to its pins, `floored` +2 on the three: 618 -> 620, 864 -> 866, 662 -> 664.
  // 2026-11-09, MERGE-TRAIN at the final tip (the phone floors' one re-measure): ALLEGIANCE-CAR1's NPC-card badge line ("answers to
  // {guild}, through {handler}", npcComponents.jsx, 4e55421ea) printed 12px PROSE at phone width (dossierPhoneFloorAllViews' floors arm);
  // floored through `proseFontSize` — `floored` +1 on the three rows: 620 -> 621, 866 -> 867, 664 -> 665; `bare` unmoved.
  // 2026-11-09, STYLE-2-MERGE (found at TIER-PARITY-FIX's point, bisected by stage to SW-B7a PARTY-LINK's merge 21f4b031f):
  // the party-link components' change (ShareToGallery/UnlistedShareBar/PartyLinkView; the exact site not isolated) — `floored` -1 on
  // /create and /settlements, 621 -> 620, 867 -> 866; `bare` unmoved; re-measured by this census.
  // 2026-11-09, STYLE-2-MERGE-3 at SW-6 CRISIS-SURFACES' point (point 22): SW-6's R5 faith hint (one `proseFontSize` row) — the lane's
  // +2 on /create, /settlements, /gallery was FaithSection's hint row and FaithTab's; FaithTab's fell with the honest-absence block
  // TIER-PARITY-FIX V2 retired (642e76af8), so the composed tree measures +1 on each: 620 -> 621, 866 -> 867, 665 -> 666; `bare` unmoved.
  // 2026-11-12, COHERENCE-POWERS-2 item 3: PowerStrata.jsx's FactionRow gains the leaderless line of a power a stress brings
  // (one `chromeFontSize` and one `proseFontSize` row, both floored) — `floored` +2 on /create, /settlements, /gallery,
  // 621 -> 623, 864 -> 866, 666 -> 668; `bare` unmoved; re-measured by this census.
  // 2026-11-13, R3-TABS (ruling b1): DefenseTab.jsx's ForceCard loses its provenance badge (one `chromeFontSize` row) —
  // `floored` -1 on /create, /settlements, /gallery, 623 -> 622, 866 -> 865, 668 -> 667; `bare` unmoved; re-measured by this census.
  // 2026-11-14, JOIN-3 (THE TRUE JOIN, lane/join-2026-11-14): RE-MEASURED BY THIS CENSUS at the joined tree and re-keyed by cause:
  // `floored` 614 · 857 · 659 on /create, /settlements, /gallery (the branch side's 622 · 865 · 667 was R3-TABS' alone). The line
  // 976db5b19 measures 623 · 866 · 668, and each lane's merged tip measures its own row green: R3-TABS b1 (the ForceCard badge) -1;
  // POWERS-10 (PowerTab's legitimacy Breakdown, a59796dda) -2; W2-C-LEAVES-8 (NeedsNotMet +1, the food card's machinery row -3, the
  // magic note's recovery chip -1) -3; R2-CODE-B item 1 (the chain-depth chip) -1 and R2-CODE-B-SIDE items 1-2 (ChainRow's
  // upstream note and imported pill) -2. The four lanes' sites are in four different files; nothing else moves; `bare` unmoved;
  // /compendium 203 is R2-CODE-B-SIDE's and stands. A surface only shrank.
  // 2026-11-20, PAGE-1 CARD (F4): two floored `chromeFontSize` rows leave the dossier closure, the people card's influence
  // dots (npcComponents.jsx) and the NPCs tab's influence tally (NPCsTab.jsx), both the stored band misread at birth:
  // `floored` -2 on /create, /settlements, /gallery, 621 -> 619, 864 -> 862, 666 -> 664; `bare` unmoved; re-measured by this
  // census. A surface only shrank.
  // 2026-11-20, PAGE-1 MAGIC (F3c): MagicTab.jsx's headline caption ("Magic in the world at large, not the town's own:", one
  // `chromeFontSize` site) — `floored` +1 on /create, /settlements, /gallery, 621 -> 622, 864 -> 865, 666 -> 667; `bare`
  // unmoved; re-measured by this census at the build's tip.
  // 2026-11-20, PAGE-4's merge of CARD and MAGIC: -2 and +1 composed, 621 -> 620, 864 -> 863, 666 -> 665; re-measured by this
  // census at the merged tree, never a sum. Then PAGE-4's merge of OUTPUT (-1, its Output chip): 620 -> 619, re-measured.
  // 2026-11-22, DAILY-PAGE-1 (the owner's order: the Daily Life button goes): DailyLifeTab.jsx loses the offer line's
  // `proseFontSize`, the error box's and the regenerate overlay's `chromeFontSize` (-3) and gains the engine lines'
  // `proseFontSize` (+1): `floored` -2 on /create, /settlements, /gallery, 620 -> 618, 863 -> 861, 665 -> 663; `bare`
  // unmoved; re-measured by this census at the lane's tree.
  // 2026-11-22, DAILY-4 unit P (the chair's E110: the page prints all its lines): DailyLifeTab.jsx gains the owner-only
  // mark's muted line (`chromeFontSize`, the "For the DM only." line of WhoRunsThisTownPanel.jsx) (+1); the eight lines
  // share the one `proseFontSize` site: `floored` +1 on /create, /settlements, /gallery, 618 -> 619, 861 -> 862,
  // 663 -> 664; `bare` unmoved; re-measured by this census at the builder's tree. THE WORKING LINE moved the same three
  // rows +1 at points 98 to 102 (618 -> 619, 861 -> 862, 663 -> 664, with no comment of its own); at DAILY-4's merge of
  // point 102 both are composed and the figures below are RE-MEASURED by this census at the merged tree, never a sum: 619 -> 620,
  // 862 -> 863, 664 -> 665.
  // 2026-11-30, S-G1 THE VOICES (R3-7, ruled at chair 112b770c9): primitives/CardVoice.jsx, the one quote slot (cec364233,
  // U4a), brings two FLOORED sizes, the quote's `proseFontSize(FS.xs, mobile)` and the DM's line's `chromeFontSize(FS.xxs,
  // mobile)`: `floored` +2 on /create, /settlements, /gallery, 620 -> 622, 863 -> 865, 665 -> 667 (the MEASURED closures'
  // files +1 on each, CardVoice.jsx newly reached: 183 -> 184, 225 -> 226, 170 -> 171 against the line at b340f50a0; `files`
  // is a FLOOR, asserted only against a collapse, so the rows' floors 162, 206, 151 stand unmoved); `bare`
  // unmoved on every surface (the one bare entry that differs is ExportDraftButton.jsx's alert, moved :104 -> :105 by V-4
  // (F)'s one line); re-measured by this census at the join, against the line at 45e4e1f93. Then R3-8 (chair 2d243dac6): the
  // slot's attribution becomes a byline on its own line, one more `chromeFontSize(FS.xxs, mobile)` site: `floored` +1 on
  // the three, 622 -> 623, 865 -> 866, 667 -> 668; `bare` unmoved; re-measured by this census.
  // 2026-12-06, SITE-DEFECTS B (the sixteenth chair's ruling): the first-visit teaching cards' file
  // (dossier/FirstDossierCallouts.jsx, row T) left the tree with its one `chromeFontSize(FS.micro, mobile)` site:
  // `floored` -1 on the three, 625 -> 624, 870 -> 869, 670 -> 669; `bare` unmoved; re-measured by this census.
  '/forge':                 { roots: 1, files: 162, floored: 193, ruled: 3, bare: 97, owner: 'lane 28 — the create page + the tier picker' }, // 195 -> 193 (2026-12-26: the free enhancement's card is gone, and its two lines); 202 -> 195 (2026-12-25: seven floored lines left: the report form's four and a comment's three are 14 px and more at every width now, last-looks); 194 -> 202 (SAVED ON CREATE, 2026-12-25: Create draws the saved settlement's own page, whose files it now reaches); 196 -> 194 (2026-12-25: AnonTierTeaser's label and a note's label (generate/ClerkNote.jsx) draw at 14 px); 198 -> 196 (VERSIONS, 2026-12-24: the workbench's own undo left); 203 -> 198 (GOODS 3: `serviceComponents.jsx` left); 240 -> 203 (RUN 2, 2026-12-22); 292 -> 240 (FIX 1, re-banked on join 27: fell, no file collapsed and no bare rose)
  // /home ruled 4 -> 2 (SITE-PAGE LANDING 3, 2026-12-08): the landing stopped drawing the shared StateBadge and Badge.
  // /home floored 8 -> 7 (the same seat, step 6): the hero's scroll cue (desk only) is set at 14, no longer floored.
  '/home':                  { roots: 1, files: 19, floored: 4, ruled: 1, bare: 19, owner: 'lane 28 — the landing' }, // 5 -> 4 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk)
  // The Realm lazily mounts the create flow's ClerkNote for its one advisory
  // line, so lane 28's file lands on a route it does not own. One site.
  // ⭐ RE-MEASURED AT THE TRAIN TIP (2026-09-23, the chair; U25): /realm and /map floored 484 -> 485 —
  // EM-E3's advance report adds ONE correctly floored anchor line reached by both routes
  // (src/components/map/AdvanceReport.jsx); attributed by planting the pre-change body.
  // ⭐ RE-MEASURED AT THE TRAIN TIP (2026-09-23, cure lane D2; U79): /realm and /map floored
  // 485 -> 493 and ruled 1 -> 3. THE CAUSE IS AN IMPORT, NOT A SIZE. PlacementDetailCard.jsx
  // resolved a selected settlement by id off the RAW save array, so a selection carrying an
  // EM-F1 phantom's id opened a card over a row the shelf hides; it now resolves through the
  // shelf's own filter, `applyLibraryFilters`, which lives in library/LibraryToolbar.jsx. That
  // one edge brings the toolbar's ALREADY-FLOORED sites (8) and its two written rulings into
  // the map's closure. `bare` holds at 0 on both rows — nothing sub-floor shipped, and not one
  // fontSize was written, moved or ruled by this unit.
  // ⭐ RE-MEASURED AT THE CLOSE (2026-12-02, master 8faa616da merged into the line): /realm and /map floored
  // 495 -> 496. Master's ledger-leak cure, unit 6h (7399f1b54), adds ONE correctly floored line reached by both
  // routes: the campaign share option's sentence that visitors of a shared map do not see the houses a settlement
  // hides by default (MapShareEditor.jsx). Master recorded the same +1 on its own row (493 -> 494, e6f51cc11).
  // `bare` holds at 0 on both rows.
  '/realm':                 { roots: 3, files: 153, floored: 474, ruled: 2, bare: 0, owner: 'lane 28 — generate/ClerkNote.jsx, mounted here' }, // 475 -> 474 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk); 482 -> 475 (the Library's toolbar, 2026-12-24: its search and its sort take the sheet's sizes); 496 -> 482 (RUN 2, 2026-12-22)
  '/map':                   { roots: 3, files: 153, floored: 474, ruled: 2, bare: 0, owner: 'lane 28 — generate/ClerkNote.jsx, mounted here' }, // 475 -> 474 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk); 482 -> 475 (the Library's toolbar, 2026-12-24: its search and its sort take the sheet's sizes); 496 -> 482 (RUN 2, 2026-12-22)

  // floored 991 -> 992 (review wave 2 car 3, 2026-09-19): the Library's sample fork used to
  // answer EVERY null with the purchase modal, so it now renders the estate's refusal notice
  // above the cards — primitives/RefusalNotice.jsx, which mounts generate/ClerkNote.jsx, and
  // ClerkNote carries exactly ONE floored site (`chromeFontSize(FS.xs, mobile)`). The line is
  // FLOORED, not bare: `bare` holds at 0, so nothing sub-floor shipped with it. The same
  // component was already in /create's, /home's and the Realm's closures, which is why this
  // is the only route that moved.
  // floored 992 -> 991 and /gallery 795 -> 794 (browser pass 3, lane 36 cars 3/4/6, 2026-09-19):
  // the dossier closure both routes open lost ONE floored span net — status and key mounts
  // re-expressed through statusCase and the label seams, and the Power tab's raw coup-weight
  // span retired. `bare` holds at 0 on both, so nothing sub-floor shipped; the routes lane 36
  // re-recorded on its own base already carry the move, which is why only these two fell.
  // ⭐ /pricing LEFT THE OWNED LIST (FIX-P5, ODQ §934.63 F9). Its row read
  // `bare: 10, owner: 'lane 28 — the pricing page'`; the ten are cured, so the number is
  // 0 and — by this registry's own law — `owner` goes with it. floored 7 -> 17 is those
  // exact ten sites arriving on a helper, measured on this tree and on the untouched base:
  // /pricing is the ONLY row this lane moves, and every other row below is byte-identical
  // between the two measurements.
  // ⚠ WHAT THIS ROW STILL CANNOT SEE, AND WHERE THAT IS HELD. The scanner judges a literal
  // only when it reads BELOW the 12 px CHROME floor, so the eleven 12 px `<p>` lines the
  // review measured on this page are invisible to it in both directions: they were bare
  // and unreported, and now they are on `proseFontSize` and still uncounted. That half of
  // the cure is pinned in tests/components/publicChromeFloor.census.test.js, which grew a
  // PROSE-floor arm over a named pricing roster for exactly this gap.
  '/feedback':              { roots: 1, files: 21, floored: 0, ruled: 0, bare: 0 }, // RUN 2, 2026-12-22: feedback and support is a page (pop-ups 7, 47668ec1d8); no size of its own stands under a floor
  '/pricing':               { roots: 1, files: 14, floored: 5, ruled: 0, bare: 0 },
  // floored 858 → 860 (2026-11-02, X-45): the same two floored lines of the Institutions card. 861 -> 859 (2026-11-07): see /create.
  // floored 858 → 860 (2026-11-02, X-45): the same two floored lines of the Institutions card.
  // 2026-11-07, PEOPLE-6 LINKS: the Institutions card's face row (one `proseFontSize` site, 0 bare) — +1; the
  // other +1 is red at the base bc4b6423 (the people car's lanes; /admin and /world's +1 there are left red, the base's).
  // PEOPLE-6 LINKS step 2: +1, the NPC card's role row (one `chromeFontSize` site, 0 bare).
  // 2026-11-10, LIBRARY-SIMPLE (owner: "No longer does it advance time."): floored 867 -> 864, the
  // campaign folder's three advance sites left with their controls — the "Advance by" micro-label,
  // the auto-resolve switch's label and the interval select, one `chromeFontSize` each; 0 bare.
  // 2026-11-13, R3-TABS (ruling b1): DefenseTab.jsx's ForceCard loses its provenance badge (one `chromeFontSize` row) —
  // `floored` -1 on /create, /settlements, /gallery, 623 -> 622, 866 -> 865, 668 -> 667; `bare` unmoved; re-measured by this census.
  // 2026-11-20, PAGE-1 MAGIC (F3c): MagicTab.jsx's headline caption (one `chromeFontSize` site) — `floored` 864 -> 865; `bare`
  // unmoved; re-measured by this census at the build's tip.
  // 2026-11-20, PAGE-4's merge of CARD (-2) and MAGIC (+1): 864 -> 863, re-measured by this census at the merged tree.
  // 2026-11-20, PAGE-4's merge of OUTPUT (-1, its Output chip): 863 -> 862, re-measured by this census at the merged tree.
  // 2026-12-01, point 129 U1 (7d69789ef): the owner's Provenance "Seed" row left with its code chip (one `chromeFontSize`
  // site) — `floored` 866 -> 865; `bare` unmoved; re-measured by this census at the committed tip.
  // 2026-12-01, POINT 128 U3 (c) (cc230cb6e; the chair's ruling 128-S6): the session view's list of the DM's rites, its
  // motif chip in SessionMode.jsx (one `chromeFontSize(FS.nano, mobile)` site, FLOORED, compliant) — `floored` 866 -> 867;
  // `bare` holds at 0; re-measured by this census at the tip (censusOfSource on SessionMode.jsx: chrome 9 -> 10, bare 0).
  // 2026-12-02, JOIN B (the fourteenth chair) at the merge of point 128 onto the line 3b04efafc: 129's -1 and 128's +1
  // composed, 865 -> 866 on the line; re-measured by this census at the merged tree, never a sum.
  // 2026-12-02, JOIN B (rulings JB-3 and the start file: re-measured ONCE on the final joined tree, never summed): 124e's
  // refusal sentence under the library's Edit Names field (124e-19, SettlementDetailEditNames.jsx) +1 and 124d's own +1 —
  // `floored` 866 -> 868 (each point's own tip reads 867 against the line's 866); `bare` holds at 0.
  '/settlements':           { roots: 1, files: 206, floored: 236, ruled: 3, bare: 0 }, // 238 -> 236 (2026-12-26: the free enhancement's card is gone, and its two lines); 245 -> 238 (2026-12-25: seven floored lines left: the report form's four and a comment's three are 14 px and more at every width now, last-looks); 265 -> 245 (2026-12-25: the panel that laid an export file beside a campaign left with "Import data", its twenty floored lines with it); 267 -> 265 (2026-12-25: SampleDashboard's label and a note's label (generate/ClerkNote.jsx) draw at 14 px); 286 -> 267 (the Library's lines, its Select bar and its search in the Gallery's form, 2026-12-24: the sizes are the sheet's, 14 px and more, styles/librarySheet.css); 288 -> 286 (VERSIONS, 2026-12-24: the workbench's own undo left); 293 -> 288 (GOODS 3: `serviceComponents.jsx` left); 348 -> 293 (RUN 2, 2026-12-22); 480 -> 348 (FIX 1, re-banked on join 27: fell, no file collapsed and no bare rose);  481 -> 480: the Library detail's line under "Apply Saved Configuration & Regenerate" left with its button (CURES AFTER 11, C5; the owner, 2026-12-19)
  // /compendium files 51 -> 50 with the same T6 cut: the size grid's one helper module left the
  // compendium's import closure when ConfigurationPanel stopped importing it; floored 211 -> 206.
  // floored 208 -> 206 (2026-11-10, COMPENDIUM-HUB H1, the owner's word "Rather than a horizontal
  // scroll … boxes that are flush to each other"): the retired tab row's button label and the retired
  // mode toggle's count badge were the panel's two `chromeFontSize` sites; the landing grid's one
  // `proseFontSize` line replaces the retired Overview card's one. Re-recorded by the row's ritual.
  // floored 206 -> 207 (2026-11-10, COMPENDIUM-INSTITUTIONS H7, the owner: "the institution page should
  // show ALL institutions with their native power backing and services and flows"): the institution
  // card's one fact line (`proseFontSize`, label + registry value). Re-recorded by the row's ritual.
  // floored 207 -> 206 (2026-11-10, COMPENDIUM-INSTITUTIONS-2 c: a floor does not rise): the fact line
  // now sits at FS.sm (12 px, at or above the phone floor at every width), an existing token, so it needs
  // no floor call. Re-recorded by the row's ritual.
  // floored 206 -> 205 (2026-11-10, COMPENDIUM-INSTITUTIONS-2 a2, the chair: "a card's description is never
  // smaller than its fact lines"): the institution card's description now asks proseFontSize for FS.sm
  // (12 px, not below the chrome floor, so the census no longer counts it as floored); it still renders 14 px
  // on a phone and 12 px on desktop, never smaller than the 12 px fact lines. A fall, said here.
  // floored 203 -> 199 (2026-12-08, SITE-PAGE COMPENDIUM 2 and 3, measured by this census: 201 at bf24464a4,
  // 199 at the lane's tip): the front page's tile names and search left their phone sizes for the grammar's
  // stylesheet, and the Institutions cards' description and lead left theirs for the roll's rule C. A fall.
  // floored 199 -> 193 (2026-12-08, SITE-PAGE COMPENDIUM 5, measured by this census: 199 at 2de7961ab, 193 at the
  // entry's build 0fdd271d0): the Tiers & Routes page's band, route, threat and terrain lines left their phone sizes
  // for the grammar's field list and the page's stylesheet. A fall, said here.
  '/compendium':            { roots: 1, files: 50, floored: 123, ruled: 2, bare: 0 }, // 154 -> 123 (RUN 2, 2026-12-22); 157 -> 156, SITE-PAGE COMPENDIUM 13: the A to Z's one floored size (an entry's kind) left for the roll's form; 172 -> 157, SITE-PAGE COMPENDIUM 13: the Living World section's fifteen floored sizes (the keys, the variables', pressures' and systems' readings, the lit lines, the default mark, the presets' summaries and lines, the remnants, the satellites, the goals and their note) left with the old cards and rows for the roll's form; 179 -> 172, SITE-PAGE COMPENDIUM 13: the Operations section's seven floored sizes (the tally, the exempt count, the legend's lines, the scope line, the key, the description, the chips' line) left with the old cards and count line for the roll's form; 180 -> 179, SITE-PAGE COMPENDIUM 13: the Neighbours section's one floored size (the relationship chip) left for the roll's form; 182 -> 180, SITE-PAGE COMPENDIUM 12: the Calamity section's two floored sizes (a flavour's key, the severity note) left for the roll's form; 184 -> 182, SITE-PAGE COMPENDIUM 12: the Stress section's two floored sizes (the boxed lead's label, the table line) left for the roll's form; 186 -> 184, SITE-PAGE COMPENDIUM 12: the Magic and Religion section's two floored sizes (the temper note, the culture chips) left for the roll's form; 192 -> 186, SITE-PAGE COMPENDIUM 12: the Powers section's six floored sizes (an archetype's condition and text, the three lists' notes, the corruption note) left with the old cards and notes for the roll's form; 193 -> 192, SITE-PAGE COMPENDIUM 11: the Economy section's lead line left its floored chrome size for the deck
  // RULED-2/RULED-4 on About (the words pass): floored 7 -> 6, one floored site left the page with its cut words; re-measured by this census.
  '/about/what-this-is':    { roots: 1, files: 16, floored: 0, ruled: 0, bare: 0 }, // 1 -> 0 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk)
  // RULED-1 to RULED-3 and RULED-10 on the Guide (the words pass): floored 13 -> 9, floored sites left the page with its cut words; re-measured by this census.
  '/about/guide':           { roots: 1, files: 12, floored: 0, ruled: 0, bare: 0 },
  '/account':               { roots: 1, files: 46, floored: 5, ruled: 4, bare: 0 }, // 6 -> 5 (2026-12-25: the note under the Account's own switch left with the switch, account/OnOff.jsx); 4 -> 6 (MESSAGES 2, 2026-12-23: Messages writes with the site's own editor, whose two floored lines /account now reaches). 10 -> 4 (RUN 2, 2026-12-22); 11 -> 10 (FIX 1, re-banked on join 27: fell, no file collapsed and no bare rose)
  // floored 86 -> 87 (GREEN-BASE, 2026-11-08, re-measured; red at the base 262e8b255 and on every wave lane): ENGINE-5's
  // engine-cost dashboard line (4b2310b44, AdminAnalyticsPanel.jsx, one floored site, 0 bare).
  // floored 87 -> 68 (telemetry, 2026-12-23): the older Analytics, Client errors and Trends panels are gone; the tables in their place use one size.
  '/admin':                 { roots: 2, files: 29, floored: 70, ruled: 0, bare: 0 }, // 71 -> 70 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk); 69 -> 71: the words (2026-12-24), a reported thing's ID beside its name and the line that a reading is recorded; 68 -> 69: MESSAGES 1 (2026-12-23), the small line of a reported message in the staff's queue
  // floored 655 → 657 (2026-11-02, X-45): the same two floored lines of the Institutions card. 659 -> 657 (2026-11-07): see /create.
  // floored 655 → 657 (2026-11-02, X-45): the same two floored lines of the Institutions card.
  // 2026-11-07, PEOPLE-6 LINKS: the Institutions card's face row (one `proseFontSize` site, 0 bare) — +1; the
  // other +1 is red at the base bc4b6423 (the people car's lanes; /admin and /world's +1 there are left red, the base's).
  // PEOPLE-6 LINKS step 2: +1, the NPC card's role row (one `chromeFontSize` site, 0 bare).
  // 2026-11-13, R3-TABS (ruling b1): DefenseTab.jsx's ForceCard loses its provenance badge (one `chromeFontSize` row) —
  // `floored` -1 on /create, /settlements, /gallery, 623 -> 622, 866 -> 865, 668 -> 667; `bare` unmoved; re-measured by this census.
  // 2026-11-18, CLOSE-DOORS-1B (the close of 2026-11-18): `floored` +3 on /create, /settlements, /gallery, 618 -> 621, 861 -> 864,
  // 663 -> 666; `bare` unmoved; re-measured by this census at 70e557d5b: one floored site each in npcComponents.jsx (BAR7-CARDS,
  // JOIN-17 point 20), DefenseTab.jsx (BAR6-CRIME, point 3) and ResourcesTab.jsx (BIRTH-3, the sixth chair's point 33).
  // 2026-11-20, PAGE-1 MAGIC (F3c): MagicTab.jsx's headline caption (one `chromeFontSize` site) — `floored` 666 -> 667; `bare`
  // unmoved; re-measured by this census at the build's tip.
  // 2026-11-20, PAGE-4's merge of CARD (-2) and MAGIC (+1): 666 -> 665, re-measured by this census at the merged tree.
  // 2026-11-20, PAGE-4's merge of OUTPUT (-1, its Output chip): 665 -> 664, re-measured by this census at the merged tree.
  '/gallery':               { roots: 1, files: 151, floored: 204, ruled: 1, bare: 0 }, // 206 -> 204 (2026-12-26: the free enhancement's card is gone, and its two lines); 213 -> 206 (2026-12-25: seven floored lines left: the report form's four and a comment's three are 14 px and more at every width now, last-looks); 215 -> 213 (VERSIONS, 2026-12-24: the workbench's own undo left); 220 -> 215 (GOODS 3: `serviceComponents.jsx` left); 262 -> 220 (RUN 2, 2026-12-22); 279 -> 262 and 3 -> 1 (NEW WORDS 3, rows 140, 176 and 194: the Gallery's boxed notices and strips gone); 329 -> 279 (FIX 1, re-banked on join 27: fell, no file collapsed and no bare rose)
  // SITE-PAGE FOUNDERS 2 (2026-12-08): the Hall set in the site grammar; the page, its covenant, its rows and its
  // letterbox leave the phone-scale helpers for the grammar's stylesheet and the Hall's own: floored 8 -> 5.
  // NEW WORDS 2, row 29 (2026-12-22): the plate that unfolds takes the roll's own classes and 14 px lines, so its three
  // floored sites leave: floored 3 -> 0; no bare size stands in their place (measured by this census).
  '/founders':              { roots: 1, files: 13, floored: 0, ruled: 0, bare: 0 },
  // SITE-PAGE FOUNDERS (2026-12-08): the First Hundred set in the site grammar; its sizes are the grammar's
  // stylesheet's, so the page leaves Page, PageHeader and the phone-scale helpers: files 6 -> 4, floored 4 -> 0
  // (a fall: the four floored sites left with the inline styles); `bare` unmoved; re-measured by this census.
  '/search':                { roots: 1, files: 0, floored: 0, ruled: 0, bare: 0 }, // the search of the whole site (2026-12-25): its sizes stand in its stylesheet; 0 -> 1 the same day: the site's one refusal notice (RefusalNotice.jsx) stands over a sample that is refused; 1 -> 0 at the join: the notice's own size stands in its sheet now
  '/first-hundred':         { roots: 1, files: 4, floored: 0, ruled: 0, bare: 0 },
  '/roadmap':               { roots: 1, files: 4, floored: 0, ruled: 0, bare: 0 }, // 1 -> 0 (RUN 2, 2026-12-22)
  // '/world' DELETED (point 129, 2026-12-01): the route and its page are retired.
  '/terms':                 { roots: 1, files: 3, floored: 0, ruled: 0, bare: 0 },
  '/privacy':               { roots: 1, files: 3, floored: 0, ruled: 0, bare: 0 },
  '/refunds':               { roots: 1, files: 3, floored: 0, ruled: 0, bare: 0 },
  '/screen':                { roots: 1, files: 14, floored: 31, ruled: 2, bare: 0 },
    // ⭐ floored 4 -> 5 on 2026-09-20 (REVIEW-P F10): the sign-in surface now raises the
    // guarded route's reason through primitives/RefusalNotice.jsx, and ClerkNote's rubric
    // is a chrome line that takes the phone floor. A NEW floored line, not a cured bare one.
  '/signin':                { roots: 1, files: 11, floored: 4, ruled: 1, bare: 0 }, // 5 -> 4 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk)
  '/register':              { roots: 1, files: 11, floored: 4, ruled: 1, bare: 0 }, // 5 -> 4 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk)
  '/reset-password':        { roots: 1, files: 11, floored: 4, ruled: 1, bare: 0 }, // 5 -> 4 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk)
  '/set-new-password':      { roots: 1, files: 7, floored: 3, ruled: 0, bare: 0 }, // 4 -> 3 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk)
  '/verify-email':          { roots: 1, files: 7, floored: 0, ruled: 0, bare: 0 }, // 1 -> 0 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk)
  '/confirm-email':         { roots: 1, files: 7, floored: 0, ruled: 0, bare: 0 }, // 1 -> 0 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk)
  '/checkout/success':      { roots: 1, files: 6, floored: 0, ruled: 0, bare: 0 }, // 4 -> 0 (2026-12-25: its small lines draw at 14 px at every width, above the floor)

  // The retired redirect surfaces. Their ROUTES entries exist so old links still
  // resolve (lib/routes.js `redirectForView`), and AppViews renders nothing for
  // them on purpose — one frame of blank beats one frame of the page being left.
  // `roots: 0` is therefore the correct measurement, not a missing one.
  '/about':                 { roots: 0, files: 0, floored: 0, ruled: 0, bare: 0 },
  '/how-to':                { roots: 0, files: 0, floored: 0, ruled: 0, bare: 0 },
  '/workshop':              { roots: 0, files: 0, floored: 0, ruled: 0, bare: 0 },
  '/compare':               { roots: 0, files: 0, floored: 0, ruled: 0, bare: 0 },
  '/compare/chatgpt':       { roots: 0, files: 0, floored: 0, ruled: 0, bare: 0 },
  '/compare/worldographer': { roots: 0, files: 0, floored: 0, ruled: 0, bare: 0 },
  '/compare/kanka':         { roots: 0, files: 0, floored: 0, ruled: 0, bare: 0 },
  // RULED-4 1.2: the Covenant and the Bounty pages, retired (roots 1, floored 2 each before).
  '/covenant':              { roots: 0, files: 0, floored: 0, ruled: 0, bare: 0 },
  '/bounty':                { roots: 0, files: 0, floored: 0, ruled: 0, bare: 0 },

  // App.jsx's own chrome. It is on the list because it renders on every route and
  // AppViews names none of it — the exact shape of hole this rewrite closes.
  //
  // ⭐ RE-MEASURED BY EM-D1 (2026-09-23), floored 138 -> 143, and the cause is a REACH
  // rather than a new small size. App.jsx's closure now follows one `lazy(() =>
  // import('./components/edit/EditModeShell.jsx'))` edge, so the shell survey reaches the
  // settlement editor's volume for the first time: the door, its two field controls and
  // the two primitives they mount. Every one of the five new sites was ALREADY FLOORED
  // where it lives, and they attribute exactly —
  //   src/components/edit/FreeField.jsx          1
  //   src/components/edit/PoolField.jsx          1
  //   src/components/generate/ClerkNote.jsx      1
  //   src/components/primitives/PortablePopup.jsx 2
  // EM-D1's own leaf contributes ZERO: `EditModeShell.jsx` spells no sub-floor size at
  // all, so it is neither floored nor bare nor ruled here. `bare` stays 0 and `ruled`
  // stays 3 for the same reason, and `files` is a FLOOR the grown tree (61 -> 68) still
  // clears — growth needs no pin, by this registry's own rule above.
  //
  // ⭐ RE-MEASURED AT THE TRAIN TIP (2026-09-23, the chair; judgment 271 / U25), floored 143 -> 144:
  // TWO branches moved this row without seeing each other — EM-D1 re-recorded 138 -> 143 above
  // (the reach into the editor), and EM-D4's surveyor bridge added ONE floored line in
  // src/components/surveyor/InterpretApplyPanel.jsx without touching this census. EM-E3 and
  // EM-F3 were measured at zero for this row with their component bodies planted. `bare`
  // stays 0 and `ruled` stays 3; `files` is a FLOOR the grown tree still clears.
  // (shell) floored 144 -> 145 (BUILD LANE T4, 2026-10-30; the owner's word): the post-generate
  // coach's folded pill is one new, correctly floored chrome site in the app shell. `bare` holds.
  // (shell) floored 145 -> 137 (BUILD LANE W2-SURVEYOR U1, X-22): the door no longer mounts
  // InterviewPanel (its only way in was the retired "Ask the world" link), so its eight floored
  // sites left the shell's subtree. Nothing became bare; `ruled` and `bare` hold.
  // (shell) floored 137 -> 136 (W2-SURVEYOR U2): the chat shell floors its small chrome
  // through ONE chromeFontSize call shared by the turn label and the thinking line. `bare` holds.
  // (shell) floored 136 -> 128 (W2-SURVEYOR U3, X-22(d)(f)): the analyst panel's box, toggle,
  // chips, cost row and thumbs left with the panel (its reply floors its small chrome through one
  // call), and the proposal message adds one. Nothing became bare; `ruled` and `bare` hold.
  // (shell) floored 128 -> 135 (W2-SURVEYOR, the chair's ruling: the Interview keeps a way in
  // BY PHRASE, so the door mounts InterviewPanel again and its SEVEN floored sites return; the
  // U1 note's "eight" counted the shell's retired route hint with them). `bare` holds.
  '(shell)':                { roots: 1, files: 327, floored: 295, ruled: 3, bare: 0 }, // 297 -> 295 (2026-12-26: the free enhancement's card is gone, and its two lines); 298 -> 297 (ONE LOOK, 2026-12-25: a note's label (generate/ClerkNote.jsx) is 14 px at a desk); 328 -> 327 and 303 -> 298 (GOODS 3: `serviceComponents.jsx` left); 305 -> 303 (the merge of VERSIONS, 2026-12-24: the workbench's own undo left); 107 -> 305 and ruled 2 -> 3 (CHRONICLE 2, 2026-12-24): the frame hands the Chronicle the reader of the dossier's pages, which draws them where nobody sees them; no new line of the shell's own. 108 -> 107 (MESSAGES 2, 2026-12-23: the red circle of the unread number is gone, its sized line with it). 127 -> 108 (RUN 2, 2026-12-22); 130 -> 127 (FIX 1, re-banked on join 27: fell, no file collapsed and no bare rose)
});

/**
 * ⛔ THE THRESHOLDS ARE ONE RULE — AND THIS IS THE WHOLE LIST OF EXCEPTIONS.
 *
 * A `// phone-floor:` comment exempts its own line, which makes it an escape
 * hatch unless somebody counts them. Every ruled site's FILE is named here with
 * the reason and the exact number of rulings it carries, so adding a comment
 * somewhere new reds until a reviewer writes down why.
 *
 * All five live rulings are ONE reason, and it is not an exemption from the
 * floor: a shared primitive's size ladder is a table of DESKTOP steps, read later
 * inside the component as `SIZES[size]`. The floor is applied there, at the read,
 * because that is the only place `useIsMobile()` is bound — so the rendered chip
 * does clear 12px on a phone, and the ruling is bookkeeping for a source scanner
 * that cannot follow a table lookup, not a surface left small.
 */
const RULINGS = Object.freeze({
  'src/components/primitives/Badge.jsx': { count: 2, why: 'the desktop size ladder; floored at the `SIZES[size]` read inside Badge' },
  // 'src/components/primitives/Button.jsx' (count 1) deleted, its last ruling cured (CURES LOOK 2, unit (21)): the words' floor of the
  // chair's (12) set every size of the shared Button at 14 px, so none reads below the floor and none is ruled.
  'src/components/primitives/FounderBadge.jsx': { count: 2, why: 'the desktop size ladder; floored at the `SIZES[size]` read inside FounderBadge' },
  // Lane 28's, and it surfaces here only in the composed tree: it is a CLASS ruling on a
  // chromeFontSize call, which the arm collected for the first time in the car above.
  'src/components/generate/FoundingWorlds.jsx': { count: 1, why: 'two- and three-word tag chips glanced at beside the teaser, whose 1.5 line-height alone reads as prose to the shape heuristic' },
  // The one CLASS ruling. `pillStyle` is a detached style factory, so this arm sees
  // no element for it and reads the box as a block card; its single consumer is a
  // `<span role="tooltip">`, which is the inline chip the pill test is about.
  'src/components/BuyThisDossier.jsx': { count: 1, why: 'an inline tooltip pill, consumed on a <span> the source scanner cannot see from a detached factory' },
});

// ── the arms ─────────────────────────────────────────────────────────────────

describe('THE PHONE CHROME FLOOR — a census of the source, on every route the router declares', () => {
  test('the walk is live: it derived routes, parsed their trees, and found sub-floor sizes to judge', () => {
    // ⛔ ANTI-VACUITY, and it is the failure mode a source scanner dies of. A
    // moved tree, a renamed token module or a parser that started throwing all
    // produce an empty walk, and every assertion below passes on nothing. These
    // floors are the measurement at landing, tightened toward reality and never
    // relaxed to admit a budget: 36 routes, 514 component files, 10 sub-floor
    // FS keys (pico nano micro xxs xs 7.5 8.5 9.5 10.5 11.5).
    expect(ROUTES.length, 'the router declared no routes — has src/lib/routes.js moved?')
      .toBeGreaterThanOrEqual(35); // 36 -> 35: the /world route retired, point 129 (the owner's word of 2026-12-01; SIGNED 129-S1)
    expect(
      ROUTES.filter((r) => r.roots.length > 0).length,
      'no route resolved a page component — has AppViews stopped declaring them as lazy() imports?',
    ).toBeGreaterThanOrEqual(26); // 29 -> 28: the /world route retired, point 129 (the owner's word of 2026-12-01; SIGNED 129-S1). 28 -> 26: /covenant and /bounty retired (RULED-4 1.2); SIGNED by the owner 2026-12-08, about 19:32 UTC, in the chair's chat: "Second I sign the two changes." (this floor and the legal pages' version stamp; nothing else of this census)
    expect(CENSUS_FILES.length, 'the census tree is empty — has src/components moved?')
      .toBeGreaterThanOrEqual(604); // 514 -> 613: the live count, banked (CURES AFTER 6, Z-7 point 5 (g)); 613 -> 604 (FIX 1, re-banked on join 27: fell, no file collapsed and no bare rose)
    expect(SUB_FLOOR_KEYS.size, 'no FS token reads below the chrome floor — the token table or the floor moved')
      .toBeGreaterThanOrEqual(10);
    expect(
      CENSUS.chrome.length + CENSUS.prose.length + CENSUS.bare.length + CENSUS.ruled.length,
      'the walk judged almost no sub-floor sizes — the `fontSize` shape it looks for has changed',
    ).toBeGreaterThanOrEqual(978); // 980 -> 978 (2026-12-26: the two lines of the free enhancement's card, WelcomeCreditCard.jsx, which is gone); 987 -> 980 (2026-12-25: the report form's four and a comment's three stand at 14 px and more at every width, last-looks); 1008 -> 987 (2026-12-25: "Import data" and the Account's own switch left with their twenty-one sizes); 1015 -> 1008 (2026-12-25: a note's label (generate/ClerkNote.jsx), and labels of 14 px at every width in AnonTierTeaser, SampleDashboard and the page after a payment, above the floor); 1034 -> 1015 (the Library's lines, its Select bar and its search, 2026-12-24: their sizes are the sheet's now, none under 14 px); 1039 -> 1034 (GOODS 3, 2026-12-24: `serviceComponents.jsx` left with its five sizes); 1058 -> 1039 (telemetry, 2026-12-23: the older admin panels are gone, /admin's 19 floored lines with them). 1192 -> 1058 (signed by the twenty-fifth chair, 2026-12-22: rows of the sheets took lines away; RUN 2). 1340 -> 1192 (FIX 1, re-banked on join 27 with the five route rows below; no bare rose). 2000 -> 1341, the live count (CURES AFTER 6, Z-7 point 5 (g); Y-17 point 2 (d)): the inline sizes that left for style sheets are judged by tests/design/routeSheetFloors.test.js. 1341 -> 1340: the Library detail's one sized line left with its button (CURES AFTER 11, C5)
  });

  test('every route the router declares carries a registry row, by path', () => {
    const missing = SURFACES.map((s) => s.key).filter((k) => !(k in ROUTE_BASELINE));
    expect(
      missing,
      '\nThe router declares route(s) this census has never ruled on. A new page does not get a '
      + 'floor by default and it does not get an exemption by default either — measure it, cure what '
      + 'breaches, and add its row to ROUTE_BASELINE:\n'
      + `${missing.join('\n')}\n`,
    ).toEqual([]);
    const stale = Object.keys(ROUTE_BASELINE).filter((k) => !SURFACES.some((s) => s.key === k));
    expect(
      stale,
      'ROUTE_BASELINE names a route the router no longer declares — delete the stale row',
    ).toEqual([]);
  });

  test('every sub-floor size passes through a helper or carries a written ruling', () => {
    // Only the surfaces no other lane owns are held to zero here; an owned
    // surface is held to its own row by the arm below, which can only fall.
    const owned = new Set(
      Object.entries(ROUTE_BASELINE).filter(([, v]) => v.owner)
        .flatMap(([key]) => SURFACES.find((s) => s.key === key)?.files || []),
    );
    const mine = CENSUS.bare.filter((line) => !owned.has(line.slice(0, line.indexOf(':'))));
    expect(
      mine,
      `\n${mine.length} inline fontSize literal(s) below the ${PHONE_CHROME_FLOOR}px phone chrome floor `
      + 'render at their desktop step on a 375px screen.\n'
      + 'Wrap the size in chromeFontSize(<the FS token>, mobile) — or proseFontSize(...) when the line '
      + 'is a passage — binding `mobile` once per component with useIsMobile() ABOVE any early return.\n'
      + 'If a site genuinely must stay smaller (a box it would overflow), write the reason on its line '
      + 'or the one above as `// phone-floor: <why>`; that is a ruling and a reviewer reads it:\n'
      + `${mine.join('\n')}\n`,
    ).toEqual([]);
  });

  test('each surface matches its registry row, and an owned surface may only shrink', () => {
    const drift = [];
    for (const { key } of SURFACES) {
      const row = ROUTE_BASELINE[key];
      if (!row) continue;                                    // named by the arm above
      const now = MEASURED[key];
      if (now.roots !== row.roots) drift.push(`  ${key}  roots ${row.roots} -> ${now.roots}`);
      if (now.files < row.files) {
        drift.push(`  ${key}  files COLLAPSED ${row.files} -> ${now.files} — the page stopped reaching its own subtree`);
      }
      if (now.floored !== row.floored) drift.push(`  ${key}  floored ${row.floored} -> ${now.floored}`);
      if (now.ruled !== row.ruled) drift.push(`  ${key}  ruled ${row.ruled} -> ${now.ruled}`);
      if (row.owner ? now.bare > row.bare : now.bare !== row.bare) {
        drift.push(`  ${key}  bare ${row.bare} -> ${now.bare}${row.owner ? `  (owned by ${row.owner} — this number may only fall)` : ''}`);
      }
    }
    expect(
      drift,
      '\nROUTE_BASELINE mismatch. Each row is what this census measured on that surface.\n'
      + 'A `floored` number that FELL means a surface stopped being floored or stopped existing — which '
      + '"zero violations" cannot see. One that ROSE means new floored lines; say so.\n'
      + 'A `bare` number that rose on an OWNED surface means new sub-floor sizes shipped behind the name '
      + 'of the lane that is curing the old ones; cure them instead of raising the row.\n'
      + 'Deliberate? Re-measure, re-record the row in the same car, and name the cause in the commit '
      + 'message.\n'
      + `${drift.join('\n')}\n`,
    ).toEqual([]);
  });

  test('every written ruling is registered, with its reason and its count', () => {
    const byFile = new Map();
    // BOTH KINDS. A ruling on a bare literal exempts the site from the floor; a
    // ruling on a helper call overrides the CLASS the site is held to. The second
    // is a smaller act and it is still an act, and it was unregistered for exactly
    // one commit — which is one commit of an exception nobody had to justify.
    for (const line of [...CENSUS.ruled, ...CENSUS.suppressed]) {
      const rel = line.slice(0, line.indexOf(':'));
      byFile.set(rel, (byFile.get(rel) || 0) + 1);
    }
    const unregistered = [...byFile.keys()].filter((f) => !(f in RULINGS));
    expect(
      unregistered,
      '\nA `// phone-floor:` ruling was written in a file RULINGS does not name. The comment exempts its '
      + 'own line from the floor, so it is an escape hatch until someone writes down why it is not one. '
      + 'Cure the site, or add the file to RULINGS with its count and the reason:\n'
      + `${unregistered.join('\n')}\n`,
    ).toEqual([]);
    const counts = Object.fromEntries([...byFile].sort());
    expect(
      counts,
      'RULINGS counts disagree with the tree — a ruling was added, removed or moved. Update the row '
      + '(or delete it when its last ruling is cured) in the same car.',
    ).toEqual(Object.fromEntries(
      Object.entries(RULINGS).sort().map(([f, v]) => [f, v.count]),
    ));
    for (const [file, v] of Object.entries(RULINGS)) {
      expect(v.why.length, `RULINGS['${file}'] must say WHY, in a sentence a reviewer can disagree with`)
        .toBeGreaterThan(30);
    }
  });

  test('every helper call\'s viewport flag is really bound where it is used', () => {
    // A wrapper over an unbound identifier is not a smaller failure than a bare
    // size — it is a ReferenceError on first render, and the sweep that wrote it
    // would have looked exactly as green as a correct one.
    expect(
      CENSUS.outOfScope,
      `\n${CENSUS.outOfScope.length} helper call(s) read a viewport flag that no enclosing scope binds. `
      + 'Bind it with `const mobile = useIsMobile();` in the component that renders the line, above any '
      + 'early return, or pass it in as an argument when the reader is a plain helper rather than a '
      + 'component:\n'
      + `${CENSUS.outOfScope.join('\n')}\n`,
    ).toEqual([]);
  });

  test('no line the rendered walk would call PROSE sits on the chrome helper', () => {
    expect(
      CENSUS.misclassified,
      `\n${CENSUS.misclassified.length} site(s) take the ${PHONE_CHROME_FLOOR}px chrome floor while carrying the shape `
      + `dossierPhoneFloorAllViews classifies as PROSE, whose floor is higher. Written this way the line `
      + 'renders below what the rendered walk demands and reds only once its text passes 45 characters.\n'
      + 'Move it to proseFontSize(...), or record why it is furniture as `// phone-floor: <why>`:\n'
      + `${CENSUS.misclassified.join('\n')}\n`,
    ).toEqual([]);
  });

  test('the detectors discriminate, and the written ruling is honoured (executed controls)', () => {
    // ⛔ WITHOUT THIS, EVERY GREEN ABOVE IS UNREADABLE. Most of the arms above
    // assert an EMPTY list, which is what a detector that has stopped detecting
    // also produces. Each control is a source string this file parses for real.
    const bare = censusOfSource(
      'export const A = () => <div style={{ fontSize: FS.xxs }}>x</div>;', 'control.jsx',
    );
    expect(bare.bare.length, 'a bare sub-floor size is no longer caught').toBe(1);

    const ruled = censusOfSource(
      '// phone-floor: the numeral is painted inside an 18px bar\n'
      + 'export const A = () => <div style={{ fontSize: FS.xxs }}>x</div>;', 'control.jsx',
    );
    expect(ruled.bare, 'a written ruling no longer exempts its site').toEqual([]);
    expect(ruled.ruled.length, 'a written ruling is no longer counted as one').toBe(1);

    const wrapped = censusOfSource(
      'export const A = ({ mobile }) => <div style={{ fontSize: chromeFontSize(FS.xxs, mobile) }}>x</div>;',
      'control.jsx',
    );
    expect(wrapped.bare, 'a wrapped site is reported as bare').toEqual([]);
    expect(wrapped.outOfScope, 'a flag bound as a destructured prop is read as unbound').toEqual([]);
    expect(wrapped.chrome.length).toBe(1);

    const unbound = censusOfSource(
      'export const A = () => <div style={{ fontSize: chromeFontSize(FS.xxs, mobile) }}>x</div>;',
      'control.jsx',
    );
    expect(unbound.outOfScope.length, 'an unbound viewport flag is no longer caught').toBe(1);

    const overFloor = censusOfSource(
      'export const A = () => <div style={{ fontSize: FS.lg }}>x</div>;', 'control.jsx',
    );
    expect(overFloor.bare, 'a size ABOVE the floor is reported — the census has stopped being a floor').toEqual([]);

    const proseOnChrome = censusOfSource(
      'export const A = ({ mobile }) => <p style={{ fontSize: chromeFontSize(FS.xs, mobile), lineHeight: 1.5 }}>x</p>;',
      'control.jsx',
    );
    expect(proseOnChrome.misclassified.length, 'a prose-shaped line on the chrome helper is no longer caught').toBe(1);

    const pill = censusOfSource(
      'export const A = ({ mobile }) => <span style={{ fontSize: chromeFontSize(FS.xs, mobile), '
      + 'lineHeight: 1.5, padding: 2, background: g }}>x</span>;',
      'control.jsx',
    );
    expect(pill.misclassified, 'a padded, grounded pill is misread as prose').toEqual([]);

    // THE PILL IS INLINE. The same box as a <div> is a notice card, not a chip, and
    // the rendered arm holds it to the prose floor — this is the 25-site class.
    const blockCard = censusOfSource(
      'export const A = ({ mobile }) => <div style={{ fontSize: chromeFontSize(FS.xs, mobile), '
      + 'lineHeight: 1.5, padding: 2, background: g }}>x</div>;',
      'control.jsx',
    );
    expect(blockCard.misclassified.length, 'a BLOCK padded card is read as a pill — the inline test is gone').toBe(1);

    // A written ruling moves that site from "unexplained" to "registered", and the
    // two buckets must never both claim it.
    const ruledCard = censusOfSource(
      '// phone-floor: it is really an inline tooltip\n'
      + 'export const A = ({ mobile }) => <div style={{ fontSize: chromeFontSize(FS.xs, mobile), '
      + 'lineHeight: 1.5, padding: 2, background: g }}>x</div>;',
      'control.jsx',
    );
    expect(ruledCard.misclassified, 'a ruled class-override is still reported as unexplained').toEqual([]);
    expect(ruledCard.suppressed.length, 'a ruled class-override is no longer collected for RULINGS').toBe(1);
  });

  test('the derivation reaches the surfaces it is supposed to reach (executed controls)', () => {
    // ⛔ THE ROUTE WALK'S OWN ANTI-VACUITY. Every count above is a property of
    // whatever the derivation returned, and a derivation that quietly stopped
    // resolving `lazy(() => import(…))` would return shells and pass everything.
    // Three anchors, each one a tree this census is known to govern.
    const dossier = CENSUS_FILES.filter((f) => f.startsWith('src/components/new/'));
    expect(
      dossier.length,
      'the derivation reaches no dossier panel — it has stopped following the lazy edge that mounts '
      + 'them, so the eighteen views this census is the source-side twin of are unmeasured',
    // 45 -> 44 (2026-10-30, BUILD-T1): SummaryTab and SummaryTabV2 leave the lazy registry (X-5) and
    // InstitutionsTab joins it (T1-14), a net of one panel fewer.
    ).toBeGreaterThanOrEqual(44);

    const primitives = CENSUS_FILES.filter((f) => f.startsWith('src/components/primitives/'));
    expect(
      primitives.length,
      'the derivation reaches no shared primitive — Button and Badge carry the size ladders RULINGS names',
    ).toBeGreaterThanOrEqual(30);

    // The shell is the half AppViews cannot name, and the half the old hand-listed
    // registry missed entirely. If the cut stopped working it would be the union
    // of every route instead, which is the other way this row goes vacuous.
    expect(SHELL.length, 'the shell closure is empty — App.jsx no longer reaches its own chrome')
      .toBeGreaterThanOrEqual(60);
    expect(
      SHELL.length,
      'the shell closure is as large as the whole census — the AppViews cut stopped working, so the '
      + 'shell row is measuring every route instead of the chrome around them',
    ).toBeLessThan(CENSUS_FILES.length / 2);

    // ⭐ THE EDITOR'S PAGES, AND THE ONE EDGE THEY HANG FROM (U11, the unfreeze, 2026-09-23;
    // judgment 267(4) reserved this widening until the mount landed, and EM-D3c landed it).
    // src/components/edit reaches this census ONLY through App.jsx's single
    // `lazy(() => import('./components/edit/EditModeShell.jsx'))` edge and the shell's own
    // mount of the registry page, so every editor surface is measured on the (shell) row and
    // on no route's — AppViews declares no editor view. Measured at 8b5565922: five files,
    // two floored sites (FreeField.jsx 1, PoolField.jsx 1); the shell, the door and the
    // registry page spell no sub-floor size at all, so they are neither floored nor bare.
    //
    // ⛔ THE EQUALITY IS A REACHABILITY PIN, AND IT NAMES A DEFECT THIS ESTATE ALREADY SHIPPED:
    // DecreeRegistryPage.jsx lived for five hours with NO importer under src (U46) — no reader
    // could open it and no floor instrument could see it, because an unmounted page is absent
    // from every route closure. Such a page is missing from CENSUS_FILES, so it reds HERE, by
    // name, instead of going unmeasured in silence.
    const editorTree = readdirSync(join(ROOT, 'src/components/edit'))
      .filter((f) => /\.jsx?$/.test(f) && !/\.test\./.test(f))
      .map((f) => `src/components/edit/${f}`)
      .sort();
    expect(editorTree.length, 'src/components/edit holds no page — has the editor moved?')
      .toBeGreaterThanOrEqual(5);
    expect(
      editorTree.filter((f) => !CENSUS_FILES.includes(f)),
      '\nAn editor page is in the tree but reaches NO surface the router declares: nothing mounts '
      + 'it, so no reader can open it and no phone floor governs it. Mount it (the edit shell is '
      + 'its home, and App.jsx reaches the shell by one lazy edge) or retire the file:\n',
    ).toEqual([]);

    // The acceptance test this file is the twin of must still reach the census
    // layer, or the two instruments have come apart.
    const twin = importClosure([join(ROOT, ACCEPTANCE_TEST)], FOLLOW_ALL).seen;
    expect(
      [...twin].filter((f) => f.slice(ROOT.length + 1).replace(/\\/g, '/').startsWith(CENSUS_LAYER)).length,
      `${ACCEPTANCE_TEST} reaches nothing inside the census layer — the two instruments have come apart`,
    ).toBeGreaterThanOrEqual(40);
  });
});
