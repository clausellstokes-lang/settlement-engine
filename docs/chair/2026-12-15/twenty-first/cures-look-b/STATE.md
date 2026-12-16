# CURES LOOK B 1: STATE

Seat: CURES LOOK B 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK).
Lane: `lane/cures-look-b-2026-12-16`, made at `eafdbfab9d96666a04d208396e4716a8e28afa3b` (THE THIRD MERGE, the tip of
`lane/fifth-join-2026-12-13` read by name at seating). Seated 2026-12-16 about 03:10 UTC.
Orders: the seating message (to stand at `docs/chair/2026-12-15/twenty-first/prompts/START-CURES-LOOK-B-1.txt` on the
record), its point 5: units (26), (18), (19), (20), (23), (24), (33), (32), (34), each pushed alone, in that order. Fast
track (X-7 point 2 (c) to (i)): no red-first proof, no plant, no walker run for the look; no word changed save where (26)
and (24) say; every press does what it does today save where (26) and (24) say.

## UNITS

| unit | what | state |
|---|---|---|
| (26) | Create's first screen signed in: "Forge a town" and "Designer mode" on one row; "Set the details yourself." and the rules between them gone | BUILT (this push) |
| (18) | the main button's gold on paper `#AE8222`, today's gold on a painting or the dark | not begun |
| (19) | the phone bottom bar's chevron after "Create": its purpose found; kept or gone | not begun |
| (20) | the phone's section tabs: a fade at an edge with tabs beyond it | not begun |
| (23) | the phone's actions menu on a settlement's page: 44 px rhythm, the paper laid over the text | not begun |
| (24) | the cartographer card removed completely; each moment it served met | not begun |
| (33) | the paper's headroom on first load at the desk, by a settlement page's own room | not begun |
| (32) | the like's mark a thumbs-up on the Gallery's listings | not begun |
| (34) | the sheets' titles in Lora, as Pricing's and the Gallery's | not begun |

## UNIT (26)

`src/components/HomeHero.jsx`: a new prop `beside` (a node). When given, the forge button and it stand in one flex row
(wrapping, centred, a gap of `SP.md`), the refusal and error notices under the row as before, and the hero's bottom
ornament rule is not drawn. With no `beside` the row is `display: contents` and the ornament is drawn: every other
caller is drawn as before. `src/components/generate/WizardEmptyState.jsx`: on the paper (`onPaper`, the merged signed-in
card) the hero takes "Designer mode" as `beside`; the gold `hr` and the line "Set the details yourself." are not drawn.
Off the paper (no caller today) the screen is as it was. The signed-out screen (no Designer mode) is unchanged.
MEASURED in the e2e dev build with a stand-in member: at 1440 both at y 310, forge 115 wide, Designer mode 127 wide, a
12 px gap; at 390 and at 360 both still on one row (x 53 and 180 at 360). No wrap seen.
Ran by name: `createFirstOneControl`, `createFirstFloor`, `createFirstScreen.guards`, `refusalSaysItOnce`,
`wizardEmptyStateReplay`, `wizard.smoke`, `generateWizard.smoke`, `wizardEmptyState.proofPair`,
`publicChromeFloor.census`: 54 of 66 pass; the 12 red are red on the base too (TO FIX AFTERWARDS 1).

## CHOICES MADE, FOR STRIKING

1. (26) the gap between the two buttons is `SP.md` (12 px); the row wraps if it ever must, with nothing between the rows.
2. (26) the hero's own foot rule (a 1 px gradient hairline under the CTA) is taken as one of "the rules between the two
   buttons" and goes with the gold rule when the screen sets a control beside the forge.

## SIGNED BY THE SEAT (N-96)

1. `tests/components/createFirstOneControl.test.jsx` (i): old `expect(container.textContent).toContain('Set the details
   yourself.')`; new `.not.toContain(...)`, plus the two buttons share one flex row and no `hr` stands in the section.
   Cause: the owner struck the line and ordered the one row (26).
2. `tests/components/createFirstScreen.guards.test.jsx`: the member's walk list, old `must.push('Set the details
   yourself.', 'Designer mode')`, new `must.push('Designer mode')`. Cause: the line is no longer printed (26).
3. `tests/ui/wizard.smoke.test.jsx`, `tests/ui/generateWizard.smoke.test.jsx`: the HomeHero stub, old `default: () =>
   null`, new `default: ({ beside = null }) => beside`. Cause: "Designer mode" now stands inside the hero's row (26).

## TO FIX AFTERWARDS

1. Red on the base `eafdbfab` and on this lane alike (12): `tests/components/createFirstScreen.guards.test.jsx`, the
   visitor's census, the eight "Visit <name>" acts, the old component's markup (idle, with a refusal) and the ground's
   table line for `first`. Not this seat's.

## RESUME PLAN (for a successor on another account)

1. Read the seating message (`docs/chair/2026-12-15/twenty-first/seats/` on `lane/chair-2026-11-08`), COMMON-TWENTIETH,
   COMMON-TWENTY-FIRST, the STYLE GUIDE, and X-7 onward of `CHAIR-HANDOFF-TWENTY-FIRST.md` there.
2. Fast-forward to this branch's remote tip; `npm ci`. For a look in a browser: `npx vite --mode e2e --port 5173`, a
   stand-in member by `localStorage.settlement_mock_auth` (see `e2e/create-search-echo.spec.js`).
3. Next unit: the first row of the table above whose state is "not begun", in the table's order. Push each alone by
   `git push origin HEAD:refs/heads/lane/cures-look-b-2026-12-16`; then one line to the chair.
