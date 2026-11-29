# RANGE-BUILD — THE PLAN FOR POINT 125 (no code changed; for the chair's ruling)

Seat RANGE-BUILD, branch `lane/range-build-2026-11-29`, tree = the line at 45e4e1f93 (point 124 landed).
TOOLS (in `tools/`, as .txt: the comparer of (b), the 288-line injector of the size build, the stale checks of (e); the corpus
harness itself is the chair's `rmeasure/tools/`).
Drafts read: `lane/range-lines-2026-11-28` at 93a1bc3fd. Harness: the chair's `rmeasure/tools/` (births.mjs, build.mjs,
boot.mjs, harness.jsx; plan-C, plan-V). CONFIRMED = I executed it; PLAUSIBLE = I read it.

## (a) WHERE EACH KIND OF LINE GOES

| kind | keys / lines | draw today | home (data file → table) | declaration | stable id |
|---|---|---|---|---|---|
| Daily Life pools | 3 / 12 | view: `dailyLife.js :: pickNameable` → `kernel/proseHash.js :: pickRendezvous` over the line's `id`, key `pickKey` (the town's id, point 124) | `data/dailyLife/{outsiderImpressions,recentChanges,commonerResentments}.js`, the branch's frozen array | `needs`/`excludes` on the row, admitted by `facts/drawDeclared.js :: filterDeclared` | YES: next free id of the branch (P15.., B9.., L16..), banked by `scripts/stable-pick-ids-door.mjs` |
| Dossier state prose | 9 / 36 | view: `stateProseKernel.js :: drawVariant`, rendezvous on `vid` | authored in `docs/content/RECEIPT_POOLS_DOSSIER_STATE.md`, projected by `npm run gen:dossier-prose` into `data/dossierStateProse/{economy,defense,general}.generated.js` (never hand-edited) | `marks` (the draft's "marks" column) | the next `vid`; each also needs an `angle` |
| Seat sentence | 1 / 4 | view: `governanceAccount.js :: arrangementOf(seed,'seat',3)` = hash % 3 (an INDEX) | code in `governanceAccount.js` + `OCCUPIED_SEAT` twins | `resolveDeclared` per twin | NONE: needs ids and a ranked pick FIRST |
| No-draw view pools | 3 / 12 | view, fixed by rule: `crisisStoppedRow.js :: MARK_LINES` (one line a kind); `dmPowerLines.js :: CAPTURE_LINES.none`, `PATRONAGE_LINES.open` (variant by branch/rank) | those two files | per branch | NONE: needs a ranked draw on the town's key (MARK: one wording a town, as ruled) |
| House descriptions | 50 / 200 | BIRTH: `steps/institutionDescDraw.js` → `pickVariant` = fnv(seed:name) % length, STORED in `institutions[].desc` | `data/institutionDescVariants.js :: PAIRS` (37 of the 50 pairs are shared by 2–4 sizes: a line added prints at every size that shares it) | `DESC_VARIANT_DECLARATIONS` (text-keyed) | NONE today; needs ids for a view-time pick |
| Other birth pools | 6 / 24 | BIRTH, stored: guard lines (`safetyProfile.js` STANDARD_PATROL, NO_WATCH_SMALL), `safetyDescLines.js` MIXED_CORNERS, MODERATE_WALLS, `seatHolderLines.js` standing, `foodBalance.js` supply-risk hook | those files | per row | NONE |

"needs: none" in the drafts = the line asks NOTHING NEW of the engine (no new atom, no new fact); its declaration, where it
has one, is in the "marks / branch / twin" column, in the atoms its pool already uses (88 of 288 lines carry one; all 200
house lines carry none). Two lines need `institution: smith` (the supply hook).

## (b) WHAT MOVES — the claim "a line added to a pool re-deals no saved town"

PROVEN for a rendezvous pool (CONFIRMED, executed): `OUTSIDER_IMPRESSIONS.power` + P15–P18 on a scratch worktree, C and V
re-born (900 + 900), every owner tab and a fresh shared page walked by the tree's own `walkDossier`, base vs scratch:
| | C | V |
|---|---|---|
| births, errors | 900, 0 | 900, 0 |
| RECORDS MOVED (sha256 of the born record) | 0 | 0 |
| pages that print the branch on the base | 699 | 722 |
| OWNER pages that print a different line | 192 | 197 |
| fresh SHARED pages that print a different line | 192 | 197 |
| moved pages NOT explained (anything but one old power sentence replaced by one new one) | 0 | 0 |
| moved, thorp/hamlet/village/town/city/metropolis | 39/36/36/27/19/35 | 38/35/42/26/22/34 |

WHY A PAGE MOVES: the pick is BY RANK OVER THE POOL, never by index and never by a stored id: `pickRendezvous` ranks
the admitted lines by `mix32(fnv1a32('<town id>::dailyLife.outsider_impressions::power::<line id>'))`, so a town moves
exactly where one of P15–P18 outranks the line it printed (27% of printing pages; 4 of 15 expected). Nothing of the pick
is in the born record; a FRESH shared page moves with the owner's (a page stamped BEFORE the import was not measured). The claim HOLDS for rendezvous
pools (12 keys, 48 lines).

BROKEN for the birth pools (CONFIRMED by a records-only plant): `PAIRS[92]` (Brickmaker, every size) + its four lines:
born by `births.mjs` on the line and on the plant, C and V: RECORDS MOVED 243 of 900 (C) and 220 of 900 (V), 463 of
1,800; every moved record is a town holding a Brickmaker whose STORED description changed (C 243 of 326 holders, V 220
of 300), none elsewhere (the draw is a pure hash per house, so nothing cascades). The harness's record hash agrees with
`births.mjs`'s on 630 of 630 compared births. So a line added to a birth pool as the pools stand re-deals births; it does
not touch a SAVED town's stored text, but it breaks "no birth may move" and every proof corpus. The cure is a view-time
pick (R5a): births unchanged, the new line chosen where the page prints.. 224 of the 288 lines are in birth pools; the seat sentence (hash % 3) re-deals pages at view.

## (c) GATES AND REGISTERS

On the one-key scratch (CONFIRMED): `tests/lint` whole (one worker; 3,420 tests): 5 red files; each run ALONE on base
and scratch:
- RED BY THE IMPORT, one: `stablePickIds.walker` "NOTHING UNBANKED" (P15–P18 not in the baseline). Door:
  `node scripts/stable-pick-ids-door.mjs --write` banks them in `tests/lint/stablePickIds.baseline.json`.
- Red on BOTH, identical output: `proseComposed` (A0b, the line's list), `proseCorpusBytes` RAW and GZIP (the line's
  list; Daily Life is not in its corpus, figure unchanged), `siteCoherenceRatchet` C1 (the line's list),
  `ledgerCitationIntegrity` (this container has no local `review-fixes-2026-07-08` ref: environment).
- Outside lint, every test file naming the pool alone, base vs scratch: ONE red, `tests/domain/dailyLifeNewLines.test.js`
  (a) (the D5C-2 lines must end their branch); nine others green on both.
- `node scripts/check-observed-shape-readers.mjs` on the scratch: "2206 finding(s), exactly matching the frozen
  inventory", exit 0.
- NOT moved by a data line, moved by each batch's NEW TEST: the lighting census
  (`tests/lint/.lighting-census-baseline.json`, re-frozen by `LIGHTING_CENSUS_REFREEZE=<who> LIGHTING_CENSUS_NOTE=<why>`
  on the walker, in the batch's own commit).
- The four count pins: a Daily Life or house line moves NONE of them (executed for Daily Life; PLAUSIBLE for houses:
  `institutionDescVariants` is not in the dossier corpus). R2 moves `proseComposed`'s corpus pin (3,183 + 36), possibly
  its A0b tallies, and the projection's floor (`dossierStateProseProjection` "never shrinks", 3,191 + 36, the OWNER's);
  `proseWiringCensus` (861 pools) and `proseEntryContradiction` only if a pool is added (none is). THE MERGE WITH THE
  SURVEY: both lanes move `proseComposed`, `proseEntryContradiction`, `proseWiringCensus` (FINAL and TABLE diff them
  today). A count is never merged by hand: R2 is cut AFTER the survey's join, from the joined line, and each pin is
  re-taken by its own measure at R2's tip, with the cause appended to the pin's history line.
- SIZES: a real build of the line and of a scratch tree with 260 of the 288 lines placed in their pools (the 28 lines of
  the seven code-closure pools not placed; their text is about 2.5 KB raw) (CONFIRMED, `npm run build` on both, every
  output chunk compared): FIRST PAINT (`index`) +0; the lazy `data-lazy` chunk 2,028,350 -> 2,049,492 (+21,142 raw,
  +6,712 gzip, +5,729 Brotli); `generation.worker` +15,001 raw (+5,591 gzip) and `customContentPreview.worker` +15,001
  (the house table, where the lines would sit TODAY, in the birth draw); `pdfRender.worker` +1,154. Under R5's view-time
  pick the house lines leave the workers for the lazy chunk that holds the one reader. Every one of these budgets is
  already over; the rise is the OWNER's to sign; each batch measures its own by a build.

## (d) ORDER (each batch its own commit, its own red-first test, records 0 proven on C and V, pages counted and explained)

Words first, then code: the 288 go to an INDEPENDENT WORDS READER (Opus, max effort, its own container) BEFORE any batch
lands; each batch takes only lines the reader passed and the owner has not vetoed. The reader is given: the three draft
files (A, B, C) and D-read.md / D-picks.txt; the rulings (the drafts' STATE.md: a general judgment in at most one line in
four of a key, never of THIS town; never restate the catalogue line; MARK_LINES one wording a town, ranked on its key);
E27's charge and START-RANGE-LINES.txt's hard rule ("nothing the key does not guarantee") and voice; the style law
(`docs/VOICE_AND_TONE.md`, `docs/POOL_WRITING_PROCEDURE.md`); for each key its home WHOLE, its existing lines, its
catalogue line, its pool's declarations (marks) and which sizes share it; section (e) below as FACTS to check, not as
verdicts. It is NOT given my opinion of any line. It returns per line PASS / RE-WORD (with its words) / STRIKE, with the
rule it rests on.

| # | batch | code? | moves | red-first | registers by their doors |
|---|---|---|---|---|---|
| R1 | Daily Life, 3 keys / 12 lines (ids P15–P18, B9–B12, L16–L19) | data only | records 0; pages only where a new id heads the rank (measured: ~1 in 4 printing pages per key) | a named C town whose slot prints the new line (red on the base) | stable-pick-ids door; `dailyLifeNewLines` (a) re-worded with its cause (the D5C-2 lines stay contiguous, no longer last) |
| R2 | Dossier state prose, 9 keys / 36 lines | receipt + `gen:dossier-prose` | records 0; pages where a new vid heads | a named town per desk | `proseComposed` corpus 3,183→3,219 and the A0b tallies (OWNER's ceiling), the projection's floor (3,191 the OWNER's), wiring census unchanged (no new pool) |
| R3a | the seat sentence onto ids and a ranked pick (no new words) | `governanceAccount.js` | records 0; pages move ONCE where the rank head differs from hash % 3 (to be counted, like point 121) | a town whose seat sentence the rank changes | the stable-pick-ids family for the seat and OCCUPIED_SEAT twins |
| R3b | its 4 lines (each with its OCCUPIED_SEAT twin) | data | as R1 | | |
| R4a | MARK_LINES, CAPTURE_LINES.none, PATRONAGE_LINES.open: a ranked draw per rule-branch (no new words) | 2 files | records 0; pages 0 (the existing variant keeps the head where no new line exists) — to prove | | id family |
| R4b | their 12 lines | data | as R1 | | |
| R5a | HOUSES: the view-time pick in the ONE reader (`display/institutionDescShown.js`, survey FINAL's) — rank over the pool's ids (originals = their position, new lines appended); an ORIGINAL at the head prints THE STORED LINE as today, a NEW line at the head prints itself (spoken by `speakTierNoun`), a DM's words always as typed; no birth changes (no new words yet) | 1 leaf + a new data leaf for the added lines (not the worker's table) | records 0; pages 0 (no added line yet) — proven on C and V | | house-desc reader walker; observed-shape; first-paint/lazy bytes |
| R5b–R5f | the 200 house lines, 10 keys (40 lines) a batch | data | records 0; pages where a new line heads (~4 in 7 of the holders) | one named house per batch | the new leaf's id guard; bytes |
| R6 | the other birth pools (24 lines): guard and safety lines in the survey's safety readers; seat-holder desc and the supply-risk hook have NO view reader: a reader each, or the chair parks the 8 lines | per site | records 0 | | |

R1 and R3a/R4a can start at once; R2 waits on the survey's join for the shared pins; R5 and R6 WAIT FOR THE SURVEY's
JOIN (they extend its readers). Each batch: C and V re-born (records 0 of 1,800), pages counted base vs tip with every
moved line explained, `tests/lint` whole at the tip with each red attributed against its base.

## (e) WRONG OR STALE IN THE DRAFTS

Checked by import against 45e4e1f (CONFIRMED unless marked): every one of the 72 keys exists today; every pool's
existing lines match the draft's "existing" column (50 of 50 house pairs equal; the 22 other pools' counts equal; the
draft's PATRONAGE "2" counts `askerLine` as one: not stale). Since the drafts' tree (003fd3b07) the homes changed only in
the pick KEY (point 124: town id, not name) and the economy desk's solvency readers (122-B): no pool's words moved.

1. NO LINE CARRIES A STABLE ID. Every view-time line needs one (Daily Life `<prefix><n>`, dossier `vid` + `angle`); the
   seat, MARK, CAPTURE and PATRONAGE pools have no id family at all yet.
2. THE HOUSE PAIRS ARE SHARED ACROSS SIZES (37 of 50 shared by 2–4 sizes). Three drafted lines name a size:
   Midwife "most of the VILLAGE into the world" (pair shared by town, city, metropolis: false there); Citadel "the whole
   TOWN can be watched" and "the TOWN below" (shared by city, metropolis; right only if the new pick speaks the tier noun,
   which the birth draw does not).
3. THE DRAFTS' "how it is drawn" IS RIGHT that houses and six other pools re-deal births; the E27 order (make the pick
   ranked or view-time FIRST) stands and is now proven by execution (b).
4. The seat sentence is `hash % 3` AT VIEW: a fourth line re-deals most pages unless R3a comes first (the draft said
   "view" and implied no move).
5. `{power}{possessive}` in one PATRONAGE line: a possessive on a power's name, which Daily Life forbids by a walker
   (E133 (3)); for the words reader.
6. `tests/domain/dailyLifeNewLines.test.js` (a) pins the D5C-2 lines LAST in their branch: any append reds it (executed);
   it is re-worded with its cause, not bypassed.
7. Draft citations are by LINE (`outsiderImpressions.js:64-76`), against rule 32; the build cites by symbol.
8. The brief's `git grep plan-C -- scripts tests` finds nothing: the corpus harness is on the chair's record
   (`rmeasure/tools/`), used from there.
9. The survey branches have moved past the pause page (FINAL eadebcbe2, TABLE 7863d064a, both on 14f4acfd7, before
   point 124): their join must take 124 before range's R2/R5/R6 stack on it.
