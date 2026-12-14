# FIRST PAINT 1: STATE

A builder seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB). The lane:
`lane/first-paint-2026-12-14`, made at `728f4b5e7c1866c2048bc5ca046e8668b268dc40` (the fifth join's tip after merge 23).
The start file: `docs/chair/2026-12-13/nineteenth/prompts/START-FIRST-PAINT-1.txt` on the chair's record at
`f361addf0556e036238d29cb89d17477414d2a2e` (sha256 `250c4e9ff3f5e1196d0e402f6a9511415a190ebdc8d9bb6093e89a60d2161891`,
matched). Seated at about 05:40 UTC on 2026-12-14.

## UNIT 1, THE BASE (05:59 UTC)

- `git rev-parse HEAD` = `728f4b5e7c1866c2048bc5ca046e8668b268dc40`, the commit the seating message names; the lane did
  not exist on the remote at seating.
- `npm ci`: exit 0.
- The three push gates (typecheck:ratchet, typecheck:domain:strict, lint) run in the hook at the first push.

## THE TABLE OF UNITS

| unit | what | state |
|---|---|---|
| 1 | the base | this commit |
| 2 | the measure | next |
| 3 | the two lazy chunks leave the first page | to build |
| 4 | the supply's tables (row A1) | to build after 3 |
| 5 | the close | |

## RESUME PLAN

A successor on another account starts here alone. Read COMMON
(`docs/chair/2026-12-13/nineteenth/COMMON-NINETEENTH.md` on `lane/chair-2026-11-08`) and the start file above whole; then
this file. Make the checkout at this lane's remote tip, `npm ci`, `npm run build`, then run the files under
`tests/build` by name with `VERIFY_DIST=1` (`sh scripts/gate-tail.sh`). Go on from the first unit of the table above
that is not BUILT.
