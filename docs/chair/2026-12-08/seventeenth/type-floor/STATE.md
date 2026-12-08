# TYPE-FLOOR 1: STATE

STATE: base `42626583b7535db1098c9b16f2c7da27aa54f4ef` (`git rev-parse HEAD` at seating; the doors' debts lane). Branch `lane/type-floor-2026-12-08`. Seated 2026-12-08 by the seventeenth chair. Start file: `docs/chair/2026-12-08/seventeenth/prompts/START-TYPE-FLOOR-1.txt` on `lane/chair-2026-11-08` (read at 1511f48a2). No product file is changed by part 0. CONFIRMED = executed in this seat's container.

CLOSED `TYPE-FLOOR 1 STOP part 1` (the seat's own context line, 120,000, reached on the ruling's arrival). Part 0 DONE at 096b844993 and ACCEPTED by the chair (T-41, its message of 2026-12-08 19:34 UTC). Part 1 NOT BEGUN: no product file changed. A successor starts at PART 1 below.

## TOOLS
- `tools/floorProbe.mjs` (this lane): part 0 (e). Applies the proposed floor IN THE BROWSER ONLY to every run under it and measures what breaks. Runs the census lane's collector and the proof tool's still-making from a worktree of the census lane (not copied): `git worktree add --detach ../census origin/lane/rebuild-census-2026-12-08 && ln -s $PWD/node_modules ../census/node_modules`, then `node docs/chair/2026-12-08/seventeenth/type-floor/tools/floorProbe.mjs --census ../census --tree . --out <f.json> [--only a,b] [--width 1440]` (dev servers on 5393, 5394; about 2 minutes for four pages).
- The census's trace on the sample's two pages, from the same worktree: `node ../census/docs/chair/2026-12-08/seventeenth/rebuild-census/tools/census.mjs trace --tree . --out <dir> --only compendium,compendium-entry --chromium /opt/pw-browsers/chromium` (CONFIRMED on this base: hub 50 runs, 35 under 14; entry 241, 232; each one more than SIZES.md for the dev server's own "flags" button).

## (a) THE SIZES AS THEY ARE SET

The token table (`src/design/tokens.js:751`, re-exported as `FS` by `src/components/theme.js:131`): 30 named sizes, all numbers (px). How a component takes each, counted over `src/` by a scan of every `FS.x` / `FS['x']` (whole tree, dossier included): "number" a number in an inline style or a style object; "phone helper" inside `proseFontSize(...)` or `chromeFontSize(...)` (`src/design/proseScale.js`); "by width" one of two tokens chosen by `mobile ? a : b`; "arithmetic" a sum, product or `Math.*` on the token; "string" built into a px string. No token is read as a string and no stylesheet reads a token (`src/index.css` sets 2 literal px font sizes of its own).

| token | px | number | phone helper | by width | arithmetic | string | files |
|---|---|---|---|---|---|---|---|
| FS['14'] | 14 | 29 | 0 | 1 | 0 | 0 | 18 |
| FS['16'] | 16 | 9 | 0 | 0 | 0 | 0 | 9 |
| FS['18'] | 18 | 11 | 0 | 0 | 0 | 0 | 10 |
| FS['22'] | 22 | 9 | 0 | 1 | 0 | 0 | 10 |
| FS['26'] | 26 | 2 | 0 | 1 | 0 | 0 | 3 |
| FS['28'] | 28 | 6 | 0 | 1 | 0 | 0 | 7 |
| FS['32'] | 32 | 3 | 0 | 1 | 0 | 0 | 3 |
| FS['34'] | 34 | 0 | 0 | 2 | 0 | 0 | 2 |
| FS['36'] | 36 | 3 | 0 | 0 | 0 | 0 | 3 |
| FS['44'] | 44 | 0 | 0 | 1 | 0 | 0 | 1 |
| FS['58'] | 58 | 0 | 0 | 1 | 0 | 0 | 1 |
| FS.pico | 7 | 0 | 35 | 0 | 0 | 0 | 10 |
| FS.nano | 8 | 1 | 14 | 0 | 0 | 0 | 8 |
| FS.micro | 9 | 32 | 253 | 1 | 0 | 0 | 88 |
| FS.xxs | 10 | 39 | 633 | 2 | 0 | 0 | 210 |
| FS.xs | 11 | 79 | 1007 | 4 | 1 | 0 | 317 |
| FS.sm | 12 | 751 | 99 | 18 | 2 | 0 | 281 |
| FS.md | 13 | 133 | 22 | 11 | 0 | 0 | 95 |
| FS.lg | 15 | 111 | 2 | 4 | 0 | 0 | 85 |
| FS.xl | 17 | 38 | 0 | 4 | 4 | 0 | 36 |
| FS.xxl | 20 | 19 | 0 | 1 | 0 | 0 | 13 |
| FS.h1 | 24 | 3 | 0 | 0 | 0 | 0 | 2 |
| FS['7.5'] | 7.5 | 0 | 0 | 0 | 0 | 0 | 0 |
| FS['8.5'] | 8.5 | 0 | 1 | 0 | 0 | 0 | 1 |
| FS['9.5'] | 9.5 | 0 | 0 | 0 | 0 | 0 | 0 |
| FS['10.5'] | 10.5 | 0 | 6 | 0 | 0 | 0 | 6 |
| FS['11.5'] | 11.5 | 4 | 24 | 0 | 0 | 0 | 18 |
| FS['12.5'] | 12.5 | 22 | 12 | 0 | 0 | 0 | 16 |
| FS['13.5'] | 13.5 | 5 | 2 | 0 | 0 | 0 | 5 |
| FS['14.5'] | 14.5 | 2 | 0 | 0 | 0 | 0 | 1 |

The runs each sizes under 14 px at 1440, from SIZES.md (c) (not counted again; the census's classes as they ran, before T-38's reclassing by REBUILD-GUARD 4; dossier runs apart):

| what sets it | runs at 1440 | by class (census) | how |
|---|---|---|---|
| `FS.sm` 12 | 4,473 | unclassed 3,096, shell 536, reading 350, control 285, working 167, mark 37, heading 2 | number 4,078, phone helper 380, by width 15; 59 files |
| `FS.xs` 11 | 1,515 | unclassed 1,061, reading 223, mark 97, control 74, working 46, heading 13, shell 1 | chrome helper 1,147, prose helper 303, number 65; 51 files (dossier 2) |
| `FS.xxs` 10 | 866 | unclassed 403, control 301, working 100, reading 58, mark 4 | chrome helper 799, prose helper 66, number 1; 13 files (dossier 4) |
| `FS.md` 13 | 487 | unclassed 263, reading 112, control 54, heading 37, working 18, mark 3 | number 475, by width 10, prose helper 2; 23 files |
| `FS['12.5']` | 408 | unclassed 334, reading 73, mark 1 | number; 6 files |
| `FS['11.5']` | 60 | unclassed 58, reading 2 | prose helper; 1 file (CatalogTabs) |
| `FS.micro` 9 | 4 | control 2, unclassed 2 | chrome helper; 2 files |
| LITERAL 12 px | 573 | shell 474, control 98, working 1 | `primitives/Button.jsx:170` size map through a style object (and `footer/LegalRibbonRow.jsx:183`); 5 files |
| LITERAL 11 px | 299 | control 257, unclassed 20, mark 15, working 4, reading 3 | Button's size map `sm: FS.xs` read as 11 px through a style object (Button.jsx:131, :170); 9 files (dossier 18) |
| LITERAL 13 px | 101 | control 65, reading 24, heading 11, mark 1 | style objects, 8 files |
| LITERAL 13, 12, 11, 12.5 px | 34 | working 20, reading 13, unclassed 1 | one file's style objects |
| LITERAL 11, 13 px | 14 | mark 14 | 1 file |
| LITERAL 9, 10, 7.92 px | 4 | unclassed 2, reading 1, mark 1 | 3 files (7.92: a scaled glyph in SurveyorGlossary) |

On the sample (the census's trace on this base, 1440), every run under 14 by its line: the entry `/compendium/arch-merchant-republic` (232): `compendium/primitives.jsx:28` the ladder's value lines `FS.sm` 12 px, 40; `CatalogTabs.jsx:152` an archetype's name `FS.md` 13, 30; `primitives.jsx:18` the category tag `chromeFontSize(FS.xs)` 11, 30 (a MARK by T-38); `CatalogTabs.jsx:155` the conditions line `chromeFontSize(FS.xxs)` 10, 30; `primitives.jsx:27` a ladder's label `FS.sm` 12, 30; `CatalogTabs.jsx:156` an archetype's description `proseFontSize(FS['11.5'])` 11.5, 30; `primitives.jsx:70` the stance label `chromeFontSize(FS.xs)` 11, 10; `primitives/Button.jsx:170` "Back", "All" 11, 8; the intro and notes `CatalogTabs.jsx:138, 167, 171, 176`, `primitives.jsx:67` 11 and 12, 6; `primitives/PageHeader.jsx` the eyebrow 11, 1 (MARK); the shell 15 at 12 (at its floor). The hub `/compendium` (35): the painted tiles' kickers ("The world") `CompendiumDashboard.jsx:93` `chromeFontSize(FS.xxs)` 10, 10 (MARK: an eyebrow over a heading); the tiles' counts `:103` 12, 7 (MARK, at its floor); the eyebrow 11, 1 (MARK); a `Pill` "Available at launch" 11, 1 (MARK: a chip); the shell 15 at 12.

## (b) HOW THE PHONE'S FLOORS ARE HELD TODAY

Helpers: `src/design/proseScale.js`: `proseFontSize(desk, mobile)` = 14 px floor under the phone breakpoint (`PHONE_PROSE_FLOOR`), `chromeFontSize(desk, mobile)` = 12 px (`PHONE_CHROME_FLOOR`); both the identity at desk. The flag is `useIsMobile()` (`src/hooks/useIsMobile.js`, under 640 px). No stylesheet holds a phone floor. Tests that hold them, by name: `tests/components/phoneChromeFloor.census.test.js` (the routes' census: every `fontSize` of each route's closure, bare / chrome / prose, may only shrink), `tests/components/publicChromeFloor.census.test.js` (the public roster, 13 files; one ruled exception, the painted Sign In slip), their scanner `tests/components/phoneFloorCensus.shared.mjs` (`HELPERS = chromeFontSize, proseFontSize`), `tests/components/dossierPhoneProse.test.jsx`, `tests/components/dossierPhoneFloorAllViews.test.jsx`, `tests/lint/proseNumerics.test.js`; readers of the helper: `surveyorProposalCard.test.jsx`, `accountShareTakeDown.test.jsx`.

THE FLOOR UNDONE BY A CALLER (the chair's fact): the shape "a floored component spreads its caller's `style` after its own floor" is NOT the one way; it is one shape in EIGHT places, seven files (CONFIRMED by a scan of every object literal holding a floored `fontSize` followed by a spread): `primitives/Button.jsx:195`, `primitives/Badge.jsx:58`, `primitives/Pill.jsx:42`, `primitives/FounderBadge.jsx:58`, `primitives/EditableText.jsx:227`, `account/UnreadMessageBadge.jsx:30`, `map/AddressChain.jsx:49` and `:110`. The scan's nine other spreads after a floor are house constants with no font size (`FLUSH`, `GOLD_TINT`, `serif`, Pricing's `ink`): harmless. Only Button's is measured to fire today (34 runs on Create at 390, the census lane's point 4); whether a caller of the other seven passes a `fontSize` is UNVERIFIED (a one-line search finds none; multi-line calls not read). A second way, not a spread: the scanner reads `fontSize: helper(LITERAL, flag)` only; any other wrapper is invisible to it (see (c)).

## (c) THE MECHANISM, PROPOSED

Two pure functions beside the phone's in `src/design/proseScale.js`: `deskWorkingSize(size, desk)` = `desk ? max(size, 14) : size` and `deskMarkSize(size, desk)` = `desk ? max(size, 12) : size`, where `desk` is true only at desk width (not `useIsMobile()`) AND inside a page family that has taken the floor: a small context, `useDeskFloor()`, false by default, true under a `<DeskFloor>` set at the sample's page root (the Compendium's). Each site of the sample wraps its present expression whole, as the outermost call: `fontSize: deskWorkingSize(proseFontSize(FS['11.5'], mobile), deskFloor)`. At 390 both are the identity over the present value, so every phone pixel is what it was; outside a floored family (the dossier, every other page) the flag is false, so a shared component (Button, Pill, PageHeader) can take the floor in its own line and move ONLY the families that opted in. Arithmetic: untouched, since the wrapper takes the final number (no site of the sample does arithmetic on a size; 7 sites in the whole tree do). Lines: about 20 sites on the sample (CatalogTabs 8, compendium/primitives 6, CompendiumDashboard 1, Button 1, Pill 1, PageHeader 1, the page root 1) plus about 25 lines in proseScale.js and a new context file; and about 5 lines in `tests/components/phoneFloorCensus.shared.mjs` so the scanner judges a desk wrapper by its inner expression (WITHOUT that, wrapping a site hides it from both phone censuses: a fall that is not a cure; the chair rules whether that test file is mine to touch). THE SPREAD DOOR: the mechanism LEAVES it as it is (a caller's `fontSize` in `style` still overrides the floor at phone and at desk); closing it moves 390 pixels (the 34 runs), which is the later unit's.
REJECTED: the token table as CSS variables raised by a desk media query: one file, but it moves every use of a token at once (marks, the dossier, every page), turns the numbers into strings the phone helpers and the 7 arithmetic sites cannot compare, and cannot tell a mark from working text.

TWO RULINGS ASKED. (1) A paragraph on a page that is not a reading page (the entry's intro and notes; 6 runs at 11 and 12; 3 of the ladder's 40 value lines read "reading" only by their length): proposed WORKING, 14 px sans, until its page's wave gives it the serif; otherwise a 12 px paragraph sits under 14 px rows. (2) Button, Pill and PageHeader: proposed to take the floor in their own line under the family flag (the sample only moves); the alternative, leaving them to part 2, leaves the entry's "Back" and "All" at 11 and the red-first arm cannot go green.

## (e) WHAT WOULD BREAK (CONFIRMED, `floorProbe.mjs`, dev servers on this base, 1440 and 768)
| page | width | raised (runs) | breaks found | other effect |
|---|---|---|---|---|
| the Compendium hub | 1440 | 13 (marks: 10 kickers 10 to 12, 1 eyebrow, 1 chip; 1 dev-only) | none: no sideways scroll, nothing clipped, no label wraps, the tiles' height unchanged (page 880 to 881 px) | |
| the entry | 1440 | 217 (186 working, 31 marks) | none: no sideways scroll, nothing clipped, no control's label wraps, no label spills its box (the stance labels' 104 px and the ladder's labels hold) | 12 full-width lines take one more line (conditions, names, descriptions); page 2,986 to 3,402 px (+14%) |
| the entry | 768 | 223 | none | 9 full-width lines take one more line; page 3,776 to 4,224 px |
| Create, Advanced | 1440 | 90 | none | page 2,211 to 2,301 px |
| Create, Advanced | 768 | 96 | none (two help lines under "Random" and an archetype reflow to 2 lines in a 720 px box; the probe flagged them only for a `min-width: 0`) | page 2,240 to 2,478 px |
| Pricing | 1440 | 139 | 3 labels of the comparison table's first column (a box 320 px, min-width 240) wrap to two lines: "Share your settlements to the community Gallery", "Pay-per-use narrative refinement (credit packs)", "A chronicle that writes itself" with its mark | one answer under the questions takes a line more; page 3,425 to 3,641 px |
| Pricing | 768 | 145 | the same 3; and the chair's note "A chair is given, never sold..." (box 391, min-width 300) to 2 lines | page 3,823 to 4,139 px |
Nothing would overflow or be cut on any of the four. The probe's rule: marks and the shell to 12, everything else in the body to 14 (paragraphs included, ruling (1)).

## (f) THE PINS
No stored picture is in the repository: the e2e specs write pictures to paths (`landing-realm-capture.spec.js`, `arrow-header.spec.js`) and compare none to a baseline; the only snapshots are the PDF's (`tests/pdf/__snapshots__`), which no screen size reaches. What reads a size or a page's pixels:
- The proof tool (`rebuild-guard/tools/proofPages.mjs`): the hub and the entry move at 1440 (the entry is in its fixed set); at 390 nothing; the other fixed pages (Create, Pricing, Terms, the public frame) equal if the family flag holds (UNVERIFIED until part 1).
- The census (`rebuild-census/tools/census.mjs`) and REBUILD-GUARD 4's floor test (being built): their figures for the hub and the entry fall at 1440; nothing rises.
- `tests/components/phoneChromeFloor.census.test.js`, `publicChromeFloor.census.test.js` (scanner `phoneFloorCensus.shared.mjs`): read every `fontSize` site's form; a wrapped site would vanish from their counts unless the scanner is taught (c). Their registry rows would then be EQUAL (each site still judged by its inner expression). Note: `phoneChromeFloor.census` is RED on the census lane's base already (REBUILD-GUARD 4's point 4: `/create 624 -> 625` and others), not this lane's.
- `tests/design/compendiumHubPhone.test.jsx` (the hub at phone width), `tests/design/compendiumTierWord.test.jsx`, `compendiumTierEntryAnchor.test.jsx`, the `tests/ui/compendium*.test.jsx` family and `catalogTabsRestore.test.jsx` (render CatalogTabs), `tests/lint/launchPillHostWrap.walker.test.js` (Pill, the hub), `tests/lint/houseDescReader.walker.test.js`, `finalLinesPrintGate.walker.test.js`, `institutionLabelSeam.census.test.js`, `tests/copy/tierWord.census.test.js`, `tests/security/houseDescReadCensus.test.js` (read CatalogTabs' source), `tests/helpers/doorSites/guide.js` with `doorsGuideCatalogFaith.test.jsx` (a door table names CatalogTabs: run with `doorSites.walker` before and after), Button's and Pill's readers (about 40 files; run by name in part 1), `tests/lint/styleShorthandLonghand.walker.test.js`, `tests/lint/sizeBaseline.test.js` (lines per file), the lint rule `visual-budget/no-raw-fontsize` (a helper call passes).
- `tests/design/contrast.test.js` and `tests/lint/pageClashCensus.walker.test.js`: run by name in part 1; size does not enter either's figure (UNVERIFIED until run).
FOR THE OWNER'S SIGNING: the sizes in SIZES-OLD-NEW.md; no stored picture moves (there is none); the token table's 30 values do not change.

## THE CHAIR'S RULINGS ON PART 0 (T-41, by message, 2026-12-08 19:34 UTC; quoted in substance)
1. THE MECHANISM as proposed in (c): two wrappers by class (working 14, mark 12) around each site's present expression, acting only under a family flag set at a family's root and only at desk width; flag off or at 390, every site answers what it answers today. Conditions: (a) ONE REGULAR SHAPE a script can apply at every site (part 2 is done by script from the census's list of page, class, run, source line); STATE says, for the sample's sites, how many are in a component's body and how many are style objects at a module's scope, and what was done with the second kind; (b) the flag is read once in a component, never passed down as a prop through the dossier's files; (c) the spread door stays, BUT if inside the sample's family a caller's style undoes the desk floor (the red arm shows it), cure THAT site at the caller and say so.
2. A paragraph on a page that is not a reading page is WORKING text: floor 14, in its present face (no face changes in this wave). A Compendium entry is a WORKING page: its paragraphs and lists take 14.
3. YES: Button, Pill and PageHeader take the floor under the family flag in part 1, one line each; flag off they answer as today; the proof tool's other fixed pages equal to the pixel at both widths, said with the count.
4. YES: `tests/components/phoneFloorCensus.shared.mjs` may be taught to read THROUGH the wrapper by the smallest edit. Proof: both phone censuses' figures before and after, row for row (no site lost, none gained); one plant: a bare literal under the floor inside a wrapper is still counted.
5. PICTURES (new step): when the sample is green, ONE commit of their own under `type-floor/pictures/`: the entry and the hub at 1440, base beside tip, the top of each page and one screen from the middle showing a table or list and a row of chips; a viewport each, never a whole page; JPEG quality 70; at most ten files, each under 200 KB; a short README in a visitor's words. Push, and SEND THE CHAIR THAT COMMIT'S SHA AT ONCE. Remove them in the commit before the close.
6. `SIZES-OLD-NEW.md`: add each sample page's length before and after at 1440 (measured in part 0: the entry's body 2,986 to 3,402 px, the hub's 880 to 881, by the probe, not yet by the build). Pricing's three wrapping labels stay listed as a part-2 row.

## PART 1: THE RESUME PLAN (for a successor; nothing of it is built)
Setup: COMMON-FOURTEENTH point 4; this lane's tip; the census worktree as in TOOLS above.
1. RED FIRST: a test (e.g. `tests/design/typeFloorSample.test.jsx`) rendering the entry (`/compendium/arch-merchant-republic`, the Compendium page with that entry open) and the hub at desk (`useIsMobile` false), collecting every element's inline `fontSize` in `<main>` and asserting none under 14 except the marks (tag, eyebrow, tile kicker, tile count, the launch chip, at 12). Show it RED on 096b844993. (jsdom reads inline styles; it is the census's class rule that decides marks: name the mark sites by their data attributes or roles, not by size.)
2. THE MECHANISM: in `src/design/proseScale.js` add `DESK_WORKING_FLOOR = 14`, `DESK_MARK_FLOOR = 12`, `deskWorkingSize(size, desk)`, `deskMarkSize(size, desk)` (pure; identity when `desk` is false). A context leaf with zero imports of the token module (proseScale.js's header says why) for `<DeskFloor>` and `useDeskFloor()` = the provider's value AND `!useIsMobile()`; default false. Set `<DeskFloor>` once at the Compendium page's root.
3. THE ONE SHAPE (ruling 1a): every site becomes `fontSize: deskWorkingSize(<present expression>, deskFloor)` or `deskMarkSize(...)`, with `const deskFloor = useDeskFloor();` once at the top of the component. A style object at module scope cannot read a hook: move its `fontSize` into the element's style as `{ ...STYLE, fontSize: deskX(STYLE.fontSize, deskFloor) }` (one regular shape). Count both kinds in STATE.
   Sites (part 0 (a)): CatalogTabs.jsx 138, 152, 155, 156, 167, 171, 173, 176; compendium/primitives.jsx 18 (MARK), 27, 28, 52, 67, 70, 71; CompendiumDashboard.jsx 93 (MARK; 103 is already 12, MARK); primitives/Button.jsx (its own size line, working), primitives/Pill.jsx (MARK), primitives/PageHeader.jsx eyebrow (MARK). Read each line again on the tip before editing (lines may have moved).
4. TEACH THE SCANNER: `tests/components/phoneFloorCensus.shared.mjs` `censusOfSource`: when the value is a call to `deskWorkingSize`/`deskMarkSize`, judge its first argument in its place (both the `fontSize` path at :214 and the one at :307). Proof: run both phone censuses before and after and compare their per-route figures row for row; plant `fontSize: deskWorkingSize(11, deskFloor)` in a file of a route: still counted bare; restore, sha256 equal.
5. GATES (T-2), each through `sh scripts/gate-tail.sh ... > file`: the new test; both phone censuses; `tests/design/compendiumHubPhone.test.jsx`, `compendiumTierWord.test.jsx`, `compendiumTierEntryAnchor.test.jsx`, every `tests/ui/compendium*.test.jsx`, `catalogTabsRestore.test.jsx`, `tests/lint/launchPillHostWrap.walker.test.js`, `houseDescReader.walker.test.js`, `finalLinesPrintGate.walker.test.js`, `institutionLabelSeam.census.test.js`, `tests/copy/tierWord.census.test.js`, `tests/security/houseDescReadCensus.test.js`, `tests/components/doorsGuideCatalogFaith.test.jsx` with `tests/components/doorSites.walker.test.js` before and after, Button's and Pill's readers by name (search them again), `tests/design/contrast.test.js`, `tests/lint/pageClashCensus.walker.test.js`, `tests/lint/styleShorthandLonghand.walker.test.js`, `tests/lint/sizeBaseline.test.js`; the anchor walker and the sovereignty walker by name with their figures before and after (a new test file); `npx eslint` on every changed file. One plant in the sweep (e.g. drop one wrapper: the red arm reds).
6. PROOF: `proofPages.mjs build/take/compare` base 096b844993 beside the tip, `--fixed` plus the hub (`--only compendium,create,pricing,terms,compendium-entry,public-frame`): at 390 every page equal to the pixel; at 1440 only the hub and the entry move; Create, Pricing, Terms and the public frame equal (count them). Census `take`/`sizes` for `compendium,compendium-entry` before and after by class: none rises.
7. PICTURES (ruling 5), then SHA to the chair at once; then remove them; `SIZES-OLD-NEW.md` lengths (ruling 6); merge the join (COMMON-REBUILD 11); close `TYPE-FLOOR 1 SAMPLE <sha>`.

## NEXT STEP
TYPE-FLOOR 2 (below) built part 1; see its close.

# TYPE-FLOOR 2

Seated 2026-12-08 by the seventeenth chair as TYPE-FLOOR 1's successor; tip at seating `d5a7a2ae29b330ea535172a9168b2adc23ca0b91` (`git rev-parse HEAD`). Builds PART 1 by the resume plan, in the order the seating prompt gives: (i) red arm; (ii) steps 2 and 3; (iii) pictures, sha to the chair at once; (iv) steps 4, 5, 6; (v) step 7's remainder. CONFIRMED = executed in this seat's container.

## (i) THE RED-FIRST ARM (step 1)
`tests/design/typeFloorSample.test.jsx`: renders `CompendiumPanel standalone` with `routeEntry="arch-merchant-republic"` (the entry) and without (the hub), `useIsMobile` false; every element owning text is judged at its nearest inline `fontSize` against 14 (working) or 12 (mark). Marks are named by place: the tile's `data-tile-kicker`/`data-tile-count`, an eyebrow over an `h1`/`h2`, an uppercase-lettered tag of at most 24 characters, the "Available at launch" chip.
- RED at the base (d5a7a2ae29, product files equal to 096b844993): CONFIRMED, 2 of 2 failed. The entry: 216 runs under their floor (working 12 px 73, 13 px 30, 11.5 px 30, 10 px 30, 11 px 22 ["Back", the intro and notes, the stance labels], marks at 11 px 31); the hub: 12 (the kickers at 10, 10; the eyebrow and the launch chip at 11).

## (ii) THE MECHANISM AND THE ONE SHAPE (steps 2 and 3)
- `src/design/proseScale.js`: `DESK_WORKING_FLOOR` 14, `DESK_MARK_FLOOR` 12, `deskWorkingSize(size, desk)`, `deskMarkSize(size, desk)`, pure, identity when `desk` is false.
- `src/design/deskFloor.js` (new, no JSX, no import of the token module): `<DeskFloor>` and `useDeskFloor()` = the provider's value AND `!useIsMobile()`; default false. Set ONCE, at `CompendiumPanel`'s standalone root (`src/components/CompendiumPanel.jsx`), so every Compendium page is the family; the flag is read with one `const deskFloor = useDeskFloor();` at the top of each component and never passed as a prop.
- THE ONE SHAPE at every site: `fontSize: deskWorkingSize(<present expression>, deskFloor)` or `deskMarkSize(...)`, the wrapper outermost. 20 sites: WORKING 16 (`CatalogTabs.jsx` PowerTab_ 9: the intro, the no-match line, the archetype's name, conditions and description, the four notes; `compendium/primitives.jsx` 6: Row's label and value, Card's body, BandLadder's blurb, rung name and reading; `primitives/Button.jsx` 1, its size line), MARK 4 (`primitives.jsx` Tag; `CompendiumDashboard.jsx` the tile kicker; `primitives/Pill.jsx`; `primitives/PageHeader.jsx` the eyebrow). IN A COMPONENT'S BODY: 20. A STYLE OBJECT AT A MODULE'S SCOPE: 0 (Button's size map is at module scope but is read in the body's `fontSize` line, which is the site; nothing moved). Beyond part 0's list: `CatalogTabs.jsx` the no-match line ("No archetypes match the current filter.", on the entry when a filter empties it), same shape. Not wrapped: `primitives.jsx` Card's `sub` chip (10 px; it prints on no page of the sample) and `CompendiumDashboard.jsx` the tile count (12, at its floor).
- No caller undoes the floor on the sample (ruling 1c): the arm went green with no caller touched. CONFIRMED.
- THE ARM: GREEN at this commit, 2 of 2 (`tests/design/typeFloorSample.test.jsx`, gate-tail exit 0). CONFIRMED. `npx eslint` on the ten changed files: exit 0. CONFIRMED.

## (iii) THE PICTURES (ruling 5)
Commit `859d500e4616f226ccf82e3b7f578e539c39ddd6`, its own, pushed; its sha SENT to the chair at once (delivered). `pictures/`: 10 JPEGs at quality 70, each under 200 KB (largest 197,973 bytes), the hub (top; the grid with its kickers and launch chip) and the entry (top; the ladders' rows; the archetypes' cards with their chips) at 1440, base (d5a7a2ae29) beside tip (473cf071df), each the top 820 px of one viewport; `README.md` in a visitor's words. Taken by `tools/pictures.mjs` (committed with step 4) from the proof tool's production builds (`proofPages.mjs build --tree ../base|../tip --work <w>`; `pictures.mjs --dist <w>/e2e --label base|tip --out <dir>`). TO BE REMOVED in the commit before the close.
SEEN IN THE PICTURES (for (e)): on the entry's ladders, the rung name "Legitimacy Crisis" at 14 px is wider than its 104 px column, so its reading line starts 6 px to the right of its siblings' (BandLadder's `minWidth:104`); nothing overflows or wraps under a control.

## (iv) STEP 4: THE SCANNER TAUGHT
`tests/components/phoneFloorCensus.shared.mjs`: `DESK_WRAPPERS` and `throughDesk`, and both `fontSize` paths (`censusOfSource`, `proseFloorCensusOfSource`) read `throughDesk(node.value)`: a desk wrapper is judged by its first argument in its place (5 lines).
- WITHOUT IT (tip, scanner untaught): the chrome census's route rows FELL by the wrapped sites (`/compendium` floored 203 -> 192, `/pricing` 19 -> 17, `/account` 107 -> 105, and every route that reaches Button, Pill or PageHeader by one): a fall that is not a cure. CONFIRMED.
- WITH IT, ROW FOR ROW: `censusOfSource` and `proseFloorCensusOfSource` per file over all of `src/` (2,732 files), base (base scanner) beside tip (taught scanner): EQUAL in every field of every file; one new row, `src/design/deskFloor.js`, all zeros. CONFIRMED (a scratch dump, `percensus.mjs`, not committed: it imports the shared module and prints each file's seven and three counts). Both phone censuses run at base and at tip: the same one red at both, `phoneChromeFloor.census.test.js` "each surface matches its registry row", with the SAME mismatch rows at both (pre-existing on the base: `/create` floored 624 -> 625, `/settlements` 869 -> 870, `/realm` and `/map` roots 2 -> 3 and floored 496 -> 497, `/gallery` 669 -> 670); `publicChromeFloor.census.test.js` green at both. CONFIRMED.
- THE PLANT: `fontSize:deskWorkingSize(11, deskFloor)` on `compendium/primitives.jsx` Row's label: the chrome census counts it bare (`primitives.jsx:30 11px`, `/compendium bare 0 -> 1`); restored, sha256 equal. CONFIRMED.

## (iv) STEP 5: THE GATES BY NAME
ONE run of 62 files at the base (`../base`, d5a7a2ae29) and 63 at the tip (the same and the new arm), each through `sh scripts/gate-tail.sh npx vitest run <files>`: base 4 files red, 5 tests (601 passed); tip 4 files red, 5 tests (603 passed: the arm's 2 added). THE SAME FIVE AT BOTH, with byte-equal assertion diffs but one figure: `dossierPhoneFloorAllViews.test.jsx` (desktop walk vs DESKTOP_BASELINE; phone walk), `phoneChromeFloor.census.test.js` (the registry rows above), `proseNumerics.test.js` (the debt list), `sovereigntyLightingContract.walker.test.js` ("the estate's file count", pinned 3996: base 4159, tip 4160, the new `src/design/deskFloor.js`). None is this lane's: all five red on the base. CONFIRMED.
THE FILES (every one green at the tip but those five): the arm `tests/design/typeFloorSample.test.jsx`; both phone censuses; `compendiumHubPhone`, `compendiumTierWord`, `compendiumTierEntryAnchor` (tests/design); all 18 `tests/ui/compendium*.test.jsx`; `catalogTabsRestore`; `launchPillHostWrap`, `houseDescReader`, `finalLinesPrintGate` walkers, `institutionLabelSeam.census`, `tierWord.census`, `houseDescReadCensus`; `doorsGuideCatalogFaith` with `doorSites.walker` (green at base and at tip); `contrast.test.js`; `pageClashCensus.walker`; `styleShorthandLonghand.walker`; `sizeBaseline.test.js`; the anchor walker `negativeAssertionAnchor.walker` (green at both) and the sovereignty walker (4159 -> 4160, red at both); and every test that reads a changed file, by search for its path (`proseScale`, `primitives/Button|Pill|PageHeader`, `compendium/CatalogTabs|CompendiumDashboard|primitives`, `CompendiumPanel`): 46 more, among them `dossierPhoneProse`, `dossierPhoneFloorAllViews`, `surveyorProposalCard`, `accountShareTakeDown`, `proseNumerics`. `npx eslint` on every changed file: exit 0.
THE PLANT IN THE SWEEP: the wrapper dropped from the archetype's name (`CatalogTabs.jsx`, `fontSize:FS.md`): the arm REDS (1 of 2 failed, the entry); restored from a copy, sha256 equal. CONFIRMED.

## (iv) STEP 6: THE PROOF AND THE CENSUS
THE PROOF TOOL (`../guard` = `lane/rebuild-guard-2026-12-08` at 46dc6f4701; `proofPages.mjs build --tree ../base|../tip`, `take` the whole list, `compare`): base d5a7a2ae29 beside tip 473cf071df (no product file changed after it), 150 of 150 taken at each. **150 page-widths compared; 14 differ, ALL at 1440 and ALL in the Compendium**: the hub (height 1,042 -> 1,043), the entry (3,148 -> 3,564), and the eleven section pages and Custom content (each takes the floor through the shared Row, Card, BandLadder, Button, Pill and PageHeader under the family's one root flag). **Every page at 390 EQUAL to the pixel (75 of 75); every page outside the Compendium EQUAL at 1440 (61 of 61), among them the fixed set's Create, Pricing, Terms and the public frame (4 of 4 at both widths). Printed text EQUAL on all 150; words equal on all 150.** CONFIRMED.
THE CENSUS'S FLOOR TEST (`typeFloor.guard.mjs check`, census lane fc79534cc6, on the same two builds, 68 pages at 1440): base GREEN, no figure rose; tip GREEN, **no figure rose, 34 fell**, all on Compendium pages. CONFIRMED. The sample by class, runs under their class's floor (census `take --only compendium,compendium-entry --widths 1440`): THE ENTRY before working 207, control 8, mark 1; after **working 30**, control 0, mark 0. THE HUB before mark 1, reading 1, control 11; after mark 0, **reading 1, control 11**. None rose.
WHAT THE CENSUS STILL COUNTS, AND WHY (for the chair): (1) the entry's 30 are the CATEGORY TAGS ("ECONOMIC"), now at 12: a mark by T-38 and by this lane's arm, but the census classes them WORKING (inside the card's flex row the tag's display is `block`, so the census's chip-shape test, which asks for `inline`, misses it, and the entry is the working page). (2) The hub's 11 "control" are the tiles' kickers ("The world") and the "Available at launch" chip, now at 12: marks by T-38, classed CONTROL because they sit inside the tile's link. (3) The hub's 1 "reading" is the subtitle under the title, 15 px italic, a `p` (reading floor 16); by ruling 2 a paragraph of a non-reading page is working (floor 14), which it clears. Each is the census's classing, not a size this wave sets: A RULING IS ASKED (teach the census, or raise those runs to 14).

## (v) THE REMAINDER OF STEP 7
- THE LOOK did not move between (iii) and here (no product file changed after 473cf071df): no second set of pictures.
- `SIZES-OLD-NEW.md`: the page lengths by the build, added with step 6.
- THE PICTURES REMOVED in this commit (they stay in history at 859d500e46).
- THE JOIN MERGED: `lane/fourth-join-2026-12-06` at `cbf3ae2d018dad15c5bdca6c0d079b110c55a0b4` (the join moved from bb9cd097ce at seating), merge commit `9811dea234`; NO CONFLICT (174 files from the join; of this lane's files it touched `CompendiumPanel.jsx` and `phoneChromeFloor.census.test.js`, merged clean). GATES AGAIN: the same 63 files at the join's tip (`../join`, 62 without the arm) and at the merged tip: join 5 files red, 6 tests; merged 5 files red, 6 tests (the arm's 2 green): THE SAME SIX, assertion diffs byte-equal but the sovereignty walker's estate count (join 4165, merged 4166: `src/design/deskFloor.js`). New red at the join itself: `negativeAssertionAnchor.walker.test.js` "no NEW un-anchored negative" (red at the join's tip without this lane; equal diff after the merge, so the arm's file adds none). The phone censuses' per-file figures, join (its scanner) beside merged (taught): EQUAL in every file, one new all-zero row (`deskFloor.js`). CONFIRMED.

## TYPE-FLOOR 2: CLOSE
CLOSED `TYPE-FLOOR 2 SAMPLE 9811dea234`. Part 1, the sample, is BUILT: at desk width the Compendium's entry and hub set no working text under 14 px and no mark under 12 (the arm, green; red at the base); every page at 390 is what it was; only Compendium pages move at 1440.
FOR THE CHAIR'S RULING: (1) the census's classes on the sample (step 6: the 30 category tags classed working, the hub's 11 kickers and chip classed control, the hub's subtitle classed reading); (2) the whole Compendium family moved at 1440 through the shared primitives under the one root flag (11 section pages and Custom content beside the entry and hub), partly floored: a section's own sites (TiersTab, EconomyTab, the institutions' list and others) are part 2's; (3) "Legitimacy Crisis" at 14 is wider than BandLadder's 104 px column (its line starts 6 px right of its siblings').
FOR THE OWNER'S SIGNING: `SIZES-OLD-NEW.md` (the sizes; the entry 3,148 -> 3,564 px, the hub 1,042 -> 1,043 by the build). No stored picture, golden or pin re-recorded; the census's baseline may be lowered through its own door (34 figures fell), which is the census lane's, not done here.
NEXT: part 2 (the rest of the site, family by family, by the same shape) after the owner's signing.

## THE CHAIR'S RULINGS ON THE SAMPLE (by message, 2026-12-08 20:53 UTC; in substance)
PART 1 IS ACCEPTED as the owner's sample (9811dea234; the lane's tip 9b2cf7d552). THE LANE JOINS NOTHING YET: the Compendium's own page lane is putting those components back together in the grammar, and the floor is then applied only to the runs the census still finds under it.

### FOR THE CENSUS'S NEXT SEAT
The census is taught; the type is not raised. Its next seat does this after the page lanes close:
1. A CATEGORY TAG is a MARK whatever its box. On the entry, 30 tags ("ECONOMIC") now at 12 px are classed working, because their display inside the card's flex row is `block` and the chip-shape test asks for `inline`.
2. A KICKER AND A CHIP INSIDE A TILE'S LINK are MARKS. The link is the control, and its name is the control's label. On the hub, the 10 kickers ("The world", "How it works") and the "Available at launch" chip, 11 in all, now at 12 px, are classed control.
3. A SUBTITLE UNDER A TITLE is READING text. On the hub, the one subtitle ("How the simulator builds and runs a settlement...", 15 px) stands under the reading floor of 16. Its page's own lane raises it, in the grammar; this lane does not.

### THE FAMILY, NOTED
The one root flag at CompendiumPanel also moves the eleven Compendium section pages and the Custom content page at 1440, in part: through the shared Row, Card, BandLadder, Button, Pill and PageHeader only. That is why the lane joins nothing yet.

### WHAT WOULD BREAK (for the Compendium's page lane)
BandLadder's rung-name column is 104 px wide (`minWidth:104`). Its longest name, "Legitimacy Crisis", is wider than that at 14 px, so its reading line starts 6 px right of its siblings'. Nothing overflows or wraps under a control.

## TYPE-FLOOR 2: BUILT
Closed `TYPE-FLOOR 2 BUILT` (this commit). Nothing more is asked of this lane until the owner has signed the sizes (`SIZES-OLD-NEW.md`).
