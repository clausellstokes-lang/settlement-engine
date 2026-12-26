# Pick up here: the twenty-eighth chair's page for whoever comes next (kept up while the work goes on)

Read `docs/OPERATING_STANDARD.md` on master, then the last entry of `CHAIR-HANDOFF-TWENTY-EIGHTH.md` beside this file. What is private is with the owner and is never pushed. The page of the chair before
stands at `docs/chair/2026-12-25/twenty-seventh/PICK-UP-HERE.md`. Fetch the lanes first: a head newer than this table means that somebody works there.

## What the owner decided on 2026-12-26

The work on contradictions PAUSES until after the deploy. Everything else is finished, joined, merged and deployed first. Then the contradictions go on, round after round, as the last chair's page says.

## Where everything stands

THE JOINED COPY: `lane/join-7-2026-12-25`, 111ab3966a. Its own page `docs/chair/2026-12-25/join-7/STATE.md` says what is in, how each clash was settled, and what the close owes, with each command.

Working now, and joined in about this order:

| Lane | What it does | Head | State, and what comes next |
|---|---|---|---|
| `pdf-frame-2026-12-26` | the printed dossier in the look of the site | 4fea7c78ef | ended, looked at whole; being joined; read at the same time on `read-print-2026-12-26` |
| `front-2026-12-25` | the look of the site; the card of a shared settlement | the commit after ddcceed445 | whole; joined next |
| `face-2026-12-26` | the reader's face, `272_readers_face.sql` | 7e17bb3d9c | at work; ends "FACE END:" |
| `pdf-players-2026-12-26` | the print for the players, from what the server serves a reader | begins | cut from the print's head; ends "PLAYERS END:" |
| `enhance-engine-2026-12-26` | the server of the Enhancement, `271_enhancements.sql` | 269d1e5254 | the contract stands; at work on the later orders; ends "ENHANCE ENGINE END:" |
| `enhance-page-2026-12-26` | its pages, pop-ups, words, and the texts on money and law | 592ffe2466 | the page was looked at; at work on the later orders; ends "ENHANCE PAGE END:" |
| `samples-2026-12-26` | the three example settlements and the film's village | not pushed yet | forged again and laid out by hand; their prose is written next; ends "SAMPLES END:" |

Paused, each with a last commit "STOPPED" and a STATE page that says how to go on. NONE of them is joined before the opening:

| Lane | Head | | Lane | Head |
|---|---|---|---|---|
| `slips-people-2026-12-25` | 12ba7807d5 | | `r3-crises-2026-12-26` | b36dd1ccd5 |
| `conflict-people-2026-12-25` | 15854ec2c3 | | `r3-lands-2026-12-26` | e33fe17e90 |
| `r2-persons-2026-12-25` | 129558ebd4 | | `r3-copies-2026-12-26` | 9df77dbe94 |
| `slips-economy-2026-12-25` | 2cf07f6f36 | | `reads-2026-12-26` | 5771757300 |
| `r2-force-2026-12-25` | f95079f991 | | `reads-2-2026-12-26` | 59efa2d45d |
| `slips-power-2026-12-25` | 787d833040 | | `slips-defence-2026-12-25` | 0b291034ef, cleared, waits with the others |

The release's head (merge request 75, open, a draft): `lane/join-2026-11-14`, f4d5d3e1f3.

## In this order

1. The card, the print and the players' print, the reader's face, the Enhancement: read, then joined, each at a commit the chair names.
2. The four example settlements: their prose written without changing a fact, what contradicts itself in them put right by the record; their words files, the home page's record and their rows of the Gallery on a lane; joined.
3. Nothing new is built. The ranks of the powers are measured once more. `npm run build:edge-shared` once on the last joined commit, its bundle committed. The lists, goldens and ceilings are made once (the join's page,
   "what the close owes"; `scripts/close/oldRedsLists.sh`). One full run; what it finds is cured.
4. Every line on money, sign-in, consent and law that changed since bc09b96a62 is read by the chair; the Privacy policy's version is raised once; the three signings, a commit each, last.
5. The opening-day page for the owner. The merge of request 75; the push and the deploy on the owner's own computer, the list of database changes shown first (205 to the last one); the database, then the functions, then the site.
6. The owner's own purchase on the live site; then credits are opened. The monthly plan stays closed.
7. After that: the contradictions again (the paused lanes above), the released code made readable, the recording of a walk through the site, the ties' nudge.

No other pull request is opened. Never master, never forced, never past the hooks. No session touches the live database or the live site.
