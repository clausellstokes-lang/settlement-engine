# TYPE-FLOOR 1: STATE

STATE: base `42626583b7535db1098c9b16f2c7da27aa54f4ef` (`git rev-parse HEAD` at seating; the doors' debts lane). Branch `lane/type-floor-2026-12-08`. Seated 2026-12-08 by the seventeenth chair. Start file: `docs/chair/2026-12-08/seventeenth/prompts/START-TYPE-FLOOR-1.txt` on `lane/chair-2026-11-08` (read at 1511f48a2). No product file is changed by part 0. CONFIRMED = executed in this seat's container.

PART 0 DONE; WAITING FOR THE CHAIR'S RULING. Part 1 not begun.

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

## NEXT STEP
Wait for the chair's ruling on (c) and the two rulings asked. Then part 1 per the start file.
