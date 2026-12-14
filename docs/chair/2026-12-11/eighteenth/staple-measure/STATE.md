# STAPLE MEASURE 1: STATE

## SEATING

- Seat: STAPLE MEASURE 1, a reader seat of the eighteenth chair (session_01FE9mEvDwhxtZM1uJx4E9Mh). It changes no
  source and no test.
- Seated by the chair's message of 22:38 UTC on 2026-12-12, which carries the owner's words of 22:30 and 22:33 UTC
  and the chair's amended reading (A), (B), (C) (E-143 on the record when pushed).
- Start file: `docs/chair/2026-12-11/eighteenth/prompts/START-STAPLE-MEASURE-1.txt` at `63d9fe8a31`.
- Branch: `lane/staple-measure-2026-12-12`, made at the base. Pushed by the explicit refspec only.

## BASE

`07f4e264dc7043758f8424369c29f91f11698a58`, the engine step's lane at ENGINE STEP 4's close. `git rev-parse HEAD` was
read equal to it letter for letter before any work.

## WHAT IS HERE

- `REPORT.md`: questions (1), (2), (3) with (3b), and the proposal (4), with the one table.
- `tools/staple-dump.mjs`, `tools/staple-measure.mjs`, `tools/staple-sites.mjs`: the 720 measures. The dump takes
  about two minutes. Two dumps gave a byte-equal measure output.
- `tools/q1-sites.mjs`, `tools/q1-catalog.mjs`: the census of `src/` for question (1). A helper agent of this seat
  wrote them; the seat read and re-ran them, and their output was equal.

## FOR THE OWNER'S SIGNING

Nothing. A reader moves no figure.

## FOR THE CHAIR'S RULING (named in REPORT.md)

1. The proposal's units U1 to U6, in order.
2. Whether the field row (Subsistence farming, Farmland) on workable ground counts as a starch. The proposal counts
   it, as `localSupplyEvidence.js` already does. Without it, 105 of 120 villages read short of three kinds.
3. The Mesoamerican births (55) name maize as their staple in their own foodways line. The two-grain list reads them
   as bread grain. The proposal reserves maize's place and does not build it.
4. Common grazing land is `required: true` at hamlet and village (240 births), the same forcing as the mill's, of
   herds. It is named and not proposed.

## CLOSE

`STAPLE MEASURE 1 READ <sha>`: the sha is the commit that carries this file. It is given in the close message.

## RESUME PLAN

None is owed: every question is answered. A successor asked for more starts from `tools/staple-dump.mjs` into a
scratch file outside the repository, then the two measure tools.
