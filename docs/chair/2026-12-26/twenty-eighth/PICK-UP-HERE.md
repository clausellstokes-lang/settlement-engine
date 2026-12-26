# Pick up here: the twenty-eighth chair's page for whoever comes next

Written 10:52 UTC on 2026-12-26. Read `docs/OPERATING_STANDARD.md` on master, then the last entry of `CHAIR-HANDOFF-TWENTY-EIGHTH.md` beside this file. What is private is with the owner and is never pushed. The page of the chair
before stands at `docs/chair/2026-12-25/twenty-seventh/PICK-UP-HERE.md`. Fetch the lanes first: a head newer than this table means that somebody works there.

## What the owner decided on 2026-12-26

The work on contradictions PAUSES until after the deploy. Everything else is finished, joined, merged and deployed first. Then the contradictions go on, round after round, as the last chair's page says.
Credits are on sale from the deploy on; the monthly plan stays closed. The owner buys one enhancement right after the deploy, before anybody is told.

## Where everything stands

| Lane | What it does | Head | In the join | What is left |
|---|---|---|---|---|
| `join-7-2026-12-25` | the joined copy | 6182f4d720 | itself | its page docs/chair/2026-12-25/join-7/STATE.md says what is in, how each clash was settled, and what the close owes |
| `read-print-2026-12-26` | the printed dossier read by a second pair of eyes, and what that found | 889ab8929e | no | ended, read by the chair, named to the join |
| `face-2026-12-26` | the reader's face, 272_readers_face.sql | be8e882126 | no | ended, read by the chair, named to the join |
| `front-2-2026-12-26` | two links off the Overview | 4c435c4b26 | no | ended, named to the join |
| `pdf-players-2026-12-26` | the print for the players, from what the server serves a reader | not pushed yet | no | ends PLAYERS END: |
| `enhance-engine-2026-12-26` | the server of the Enhancement, 271_enhancements.sql | e019bae7ca | no | ends ENHANCE ENGINE END: |
| `enhance-page-2026-12-26` | its pages, pop-ups, words, and the texts on money and law | 6534673193 | no | ends ENHANCE PAGE END: |
| `own-mark-2026-12-26` | the mark beside words a maker typed, 273_typed_by_the_maker.sql | not pushed yet | no | ends MARK END: |
| `samples-2026-12-26` | the three example settlements and the film's village | not pushed yet | no | ends SAMPLES END: |

Paused, each with a last commit "STOPPED" and a STATE page that says how to go on. NONE of them is joined before the opening:

| Lane | Head |
|---|---|
| `slips-people-2026-12-25` | 12ba7807d5 |
| `conflict-people-2026-12-25` | 15854ec2c3 |
| `r2-persons-2026-12-25` | 129558ebd4 |
| `slips-economy-2026-12-25` | 2cf07f6f36 |
| `r2-force-2026-12-25` | f95079f991 |
| `slips-power-2026-12-25` | 787d833040 |
| `r3-crises-2026-12-26` | b36dd1ccd5 |
| `r3-lands-2026-12-26` | e33fe17e90 |
| `r3-copies-2026-12-26` | 9df77dbe94 |
| `slips-defence-2026-12-25` | 0b291034ef |
| `reads-2026-12-26` | 5771757300 |
| `reads-2-2026-12-26` | 59efa2d45d |

The release's head (merge request 75, open, a draft): `lane/join-2026-11-14`, f4d5d3e1f3.

## In this order

1. What is not yet in the join and not paused: read, then joined, each at a commit the chair names. A lane that says STOPPED goes on from its STATE page.
2. The four example settlements: their words files, the home page's record and their rows of the Gallery, joined last.
3. Nothing new is built. `npm run build:edge-shared` once on the last joined commit, its bundle committed. The lists, goldens and ceilings are made once (the join's page, "what the close owes"; `scripts/close/oldRedsLists.sh`).
   One full run; what it finds is cured.
4. Every line on money, sign-in, consent and law that changed since 111ab3966a is read by the chair (all before it is read); the Privacy policy's version is raised once; the three signings, a commit each, last.
5. The opening-day page for the owner. The merge of request 75; the push and the deploy on the owner's own computer, the list of database changes shown first (205 to the last one); the database, then the functions, then the site.
6. The owner's own purchase on the live site. The monthly plan stays closed.
7. After that: the contradictions again (the paused lanes above), the released code made readable, the recording of a walk through the site, the ties' nudge.

No other pull request is opened. Never master, never forced, never past the hooks. No session touches the live database or the live site.
