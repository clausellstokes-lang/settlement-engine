# STRICT A 1: STATE

The seat: STRICT A 1, a builder seat of the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK). The lane:
`lane/strict-a-2026-12-16`, made at the third merge's tip `eafdbfab9d96666a04d208396e4716a8e28afa3b` (the tip of
`lane/fifth-join-2026-12-13` read by name at seating). Pushed only by `git push origin
HEAD:refs/heads/lane/strict-a-2026-12-16`. No pull request, ever.

The unit: the strict pass's unit A, the landing at `/home` (`prompts/STRICT-A-LANDING.txt` and
`prompts/START-STRICT-PASS.txt` on the chair's record, `lane/chair-2026-11-08`; the start file's sha256 was
`ced2578120c627d5fcfd6aa7bc82468f0fa1a95ba6dd923e60c28256c721a45d` at seating, and matched). The seating message's
overrides (i) to (ix) stand over both files. The chair's entries read at seating: X-7 to X-9 of
`docs/chair/2026-12-15/twenty-first/CHAIR-HANDOFF-TWENTY-FIRST.md`.

## WHERE IT STANDS

1. MEASURED FIRST (the running page, 1,440 and 390, signed out): the forty ruled lines stand built on the base as
   SITE-PAGE LANDING 10 and 11 left them; none is untrue of the page. Nothing under 14 px at 1,440; at 390 the shared
   button at 13 px; one quiet line under 4.5 to 1 (the hero's free line at 390, 4.31). Figures in `TABLE.md`.
2. THE TABLE, whole: `TABLE.md` beside this file (77 rows; 5 rewritten, 3 held).
3. THE TABLE PUSHED at `8c54546c22fb99526d90fbc9bae4ad420421fc39`; the chair sent one line.
4. THE SECOND PEN read it before the build: 22 marks, 3 taken (all into held drafts), each answered in `TABLE.md`.
5. THE BUILD: the five rewritten rows, built in one commit with their pins (below), pushed at
   `96ccfef0d`.
6. THE COMPARE SECTION (the chair's order of 03:43 UTC, by the owner's word, filed as `orders/ORDER-0343-STRICT-A-1.txt`
   on the record): About's "How SettlementForge compares" names no peer; each rung is the kind of tool it compares.
   It reached this seat through the record after the landing's build was made: the order said FIRST, and this seat's
   slip is that it read the record for newer entries only after its build (seating point 8 asks it before each unit).
   NOT FAST TRACK: the chair reads it whole before it joins.

## THE COMPARE SECTION, OLD BESIDE NEW (`src/components/about/CompareSection.jsx`; the peers' names left out here)

| Place | Old | New |
|---|---|---|
| First rung's head | "[a peer's name] and map-first tools" | "Map-first tools" |
| First rung's paragraph | "[The peer] is a first-class map and hex editor, and it will populate a city with NPCs and shops as it draws. What it does not do is move time forward or tell you why the place is the way it is. Draw the world there, then ..." | "A map-first tool is a fine map and hex editor, and some will fill a city with NPCs and shops as they draw. Most do not move time forward or tell you why the place is the way it is. Draw the world there, then ..." (the rest word for word) |
| Second rung's head | "[a peer's name] and campaign wikis" | "Campaign wikis" |
| Second rung's paragraph | "[The peer] is excellent at organizing and cross-linking the lore you already have. It does not generate settlements, and it does not run time forward. Use SettlementForge to forge coherent settlements and export the brief, then store and interlink them in [the peer] as your living campaign bible." | "A campaign wiki is excellent at organizing and cross-linking the lore you already have. It does not build settlements for you, and it does not run time forward. Use SettlementForge to forge coherent settlements and export the brief, then store and interlink them in your wiki as your living campaign bible." |
| The section's heading | "How SettlementForge compares" | (unchanged) |

No line of ours there is a held kind. The voice register's row for the second paragraph left with its line (the
register only shrinks: 1 row and 1 line fewer). Pins kept: "history inside its settlements" and
"<strong>forge</strong>" (`tests/copy/wordsBuildC.pins.test.js`). Out of scope and unchanged, as ordered: the old
addresses' entries in `src/lib/routes.js` and `src/lib/seo.js`.

7. READ AND ACCEPTED by the chair at 04:15 UTC (both pushes join in the fifth merge). The held rows ruled at 04:17
   UTC (`TABLE.md`): C3 for the owner, D15 and F8 stay. THE UNIT IS DONE; new work comes by the chair's message.

## THE BUILD'S MOVES, OLD BESIDE NEW (for the owner's veto)

| Row | Where | Old | New | File |
|---|---|---|---|---|
| C10 | The narrate refusal's head (nothing forged) | "Nothing to narrate yet" | "No settlement to narrate" | `src/copy/en.js` (`refusals.narrateNeedsTown`, raised by the landing alone) |
| D2 | The Realm stop's door mark | "Under development", printed, hidden from speech | the same words, printed and heard; the road's line, dot and labels stay hidden | `src/components/home/LandingBelowFold.jsx` (`Waypoint`) |
| E5 | A published row's votes (three or more rows; not reached today) | "1 votes"; a figure below 0 as it is | "1 vote"; "{n} votes"; no lower than 0, as the Gallery prints it | `src/copy/landing.js` (`commons.voteOne`), `LandingBelowFold.jsx` |
| E6 | A published row's population | "1840" | "Population 1,840" | `LandingBelowFold.jsx` (the key `brief.population`) |
| E7 | A published row's button | "Open" | "Open Ashford-on-Vell" | `src/copy/landing.js` (`commons.open`) |

## PINS MOVED WITH THEIR STRINGS (for the one signing)

| Test | Old | New |
|---|---|---|
| `tests/ui/homeLanding.test.jsx`, "three or more real published rows" | three buttons named `landing.commons.open` ("Open"); Pellmoor's 3 votes | three named `/^Open /`, each "Open {row name}"; Pellmoor's 1 vote read as "1 vote" and never "1 votes"; "Population 1,840" |
| `tests/ui/homeLanding.test.jsx`, "visible waypoints stay contiguous" | (no assertion of the mark's speech) | ADDED: every door mark in `#realm` stands outside any `aria-hidden` |
| `tests/components/sellingDoors.test.jsx`, rows 40/41 | the mark's hidden marker's text starts "The RealmCartographer" | RE-AIMED: the mark is outside any `aria-hidden`, and its label row's text starts "The RealmCartographer" |

## SIGNED BY THE SEAT (N-96)

- `tests/ui/homeLanding.test.jsx`: one input of the published-rows case, Pellmoor's net votes 3 to 1, so the case reads
  the singular; the cause: row E5.
- `tests/components/sellingDoors.test.jsx`: one finder re-aimed from the hidden marker to the label row, the line it
  reads unchanged; the cause: row D2.

## TO FIX AFTERWARDS (reds that are not this seat's, red on the base `eafdbfab` too)

- `tests/ui/homeLanding.test.jsx`, "desk: the closer's tier cards and its marker are the base's drawing": the card's
  corner reads '' where the case wants '8px'.
- `tests/lint/presumedThings.walker.test.js`: four cases (ARM 1 twice, ARM 3 twice).

## FOR THE CHAIR

- C7, a held kind's fact: the narration's card prints "5 credits", the default model's price; a fast model's is 2.
- D12: the Chronicle's own word "stressor" is the machinery's; it is the Chronicle's surface, not this one.
- The landing strings' file keeps nine strings no part of the page reads (`TABLE.md`, its last part of PART ONE); two
  are pinned by tests. Their removal is a follow-up, not built.

## RESUME PLAN (for a successor on another account, which holds none of this session)

1. Read COMMON-TWENTIETH.md, COMMON-TWENTY-FIRST.md, `prompts/STRICT-A-LANDING.txt`, `prompts/START-STRICT-PASS.txt`
   on `lane/chair-2026-11-08`, and the chair's file's entries newer than X-9 that name STRICT A or this lane.
2. `git fetch origin lane/strict-a-2026-12-16` and stand at its tip; read `TABLE.md` and this file.
3. If the build is not pushed: build the five rows REWRITTEN in `TABLE.md` (C10, D2, E5, E6, E7), each with its pin
   moved in the same commit; run the tests that pin the landing's strings by name, the app-voice walker, and `npm run
   check:tail` once; push by the explicit refspec; send the chair one close line.
4. Nothing HELD is built (C3, D15, F8) without the chair's ruling of that very line.
