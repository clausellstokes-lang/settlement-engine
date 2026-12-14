# SOUTH ASIAN MEASURE 1: STATE

- **Seat:** SOUTH ASIAN MEASURE 1, a reader of the eighteenth chair (the chair is session_01FE9mEvDwhxtZM1uJx4E9Mh).
  It changes no source and no test.
- **Branch:** `lane/south-asian-measure-2026-12-12`, made at `c96026e7cf8e8e2a3c8f7e365c932f699c60a1bc` (the engine
  step's lane at ENGINE STEP 5's close), read by name at 23:51 UTC on 2026-12-12; the branch was absent on the remote.
- **Record read:** `lane/chair-2026-11-08` at `5b4b9a166c738dc170c8a66e67995cc506f20105`: COMMON-EIGHTEENTH, the start
  file, E-143 to E-146; the staple reader's REPORT at `lane/staple-measure-2026-12-12`.
- **Written:** 00:08 UTC on 2026-12-13; the goods by the buckets added at 00:12 UTC (the seating message's item).
- **Pushed:** `31c2a2d5c1` (the report, STATE and tools), then this commit.

## WHERE IT STANDS

All five questions are answered in `REPORT.md`, with one table at its head. Every figure names its tool in `tools/`.

| question | state |
|---|---|
| (1) parity | ANSWERED: level by count; thinner in lines that print with no condition (6 of 17); the `temple` bias dead |
| (2) leaks | ANSWERED: church 70 of 74, bread 74 of 74, beef 29, estate 43; each line traced to its code; the print adds the bare tag "Church" in 134 of 140 |
| (3) coherence | ANSWERED: tanks 3 of 140 outside the profile, street kitchens 0, rice 1; the European houses, the naming list's defects and the goods by the buckets named |
| (4) staple and words | ANSWERED: 14 of 140 wet (rice .8), 126 dry (wheat or millet); the word table by starch and surface for STAPLE BUILD 1; one question for the chair |
| (5) proposal | ANSWERED: U1 to U6 |

## FOR THE CHAIR'S RULING

1. Whether a South Asian town's tanks or irrigation count as wet ground for the staple mix (REPORT (4)).
2. The proposal's units U1 to U6 (REPORT (5)), and the plain word for the abbot and abbess in U1.
3. Named, not South Asian's: eleven dead bias keywords in six cultures, and east_asian `school` reaching only
   "Gladiatorial school" (REPORT (1)); the Arabic culture's pork line (U2).

## FOR THE OWNER'S SIGNING

Nothing is signed by this seat. U4, if ruled, moves stored names of new births (5 of 140 here) and is the owner's to
sign, old beside new. Every unit's visible words are the owner's to veto.

## VISIBLE WORDS CHANGED

None. A reader changes no word.

## FINDINGS SENT BY MESSAGE ONLY

None.

## OPTIONAL FOLLOW-UPS, NOT DONE

- The other four non-European cultures' leak counts (U1 measures them in its unit; `sa-leaks.mjs` reads any culture
  with a one-line change of its filter).
- The compendium rendered (its catalogue entries are culture-blind; read statically only).
- The print's other two variants (draft brief, timeline packet).

## RESUME PLAN

Nothing is left of the five questions. A successor that must re-take a figure: from the repository root, `npm ci`, then
1. `node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-corpus-scan.mjs <scratch>/r2-scan.json`;
2. build the plan: the scan's `south_asian` rows as `{ seed, size, crisis }`, plus `sa1r-<size>-<terrain>` with
   `over: { culture: 'south_asian', terrainOverride: <terrain> }` for six sizes by seven terrains, plus
   `sa1s-<crisis>-<size>` with `over: { culture: 'south_asian' }` for famine, under_siege, religious_conversion and
   plague_onset;
3. `node .../tools/sa-render.mjs <plan.json> <scratch>/render 4`;
4. the readers, each `node .../tools/<tool> <scratch>/render` (sa-leaks with `--cluster`, and `--prefix=r2` for the
   74), `sa-goods.mjs`, and `sa-parity.mjs`, `sa-bias-reach.mjs`, `sa-staple.mjs <plan.json>`.
Scratch stands outside the repository.
