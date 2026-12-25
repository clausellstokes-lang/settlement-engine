# EDGES: another edge at every load

Lane: lane/edges-2026-12-25, cut from lane/join-7-2026-12-25 at ba8463c6. The order: a kept record of twelve edges of each kind (the page's
paper, a settlement's sheet with its dark band, the ribbon at the foot, the bookmark), each kind turned on its own at every load; a saved or
shared settlement keeps its own; only the picked edge is drawn; every edge measured.

## What stands
- THE TURN, src/lib/edgeTurn.js: one number a kind for the document, off the moment it was loaded (the seconds, written in twelves), so 20,736
  combinations go round and two loads 1 to 11 seconds apart part in all four kinds. Nothing on the device, nothing from a server. Turn 0 is the
  edge as it was; the test builds stand at 0 unless a test sets `window.__sfEdgeTurn` (a number, a number a kind, or 'live').
- A SETTLEMENT: a fresh one takes the load's turn. A saved one (/settlements/<id>, its previews with it) and a shared one (/gallery/<slug>,
  ?slug=) take numbers made from the id or the slug. One saved from a draft keeps the draft's edge until the next load, in the Library too.
- THE PAGES' PAPER, src/design/paperNumber.js: a turned side is dealt from the address and the turn inside the measured room of its strip
  (src/design/paperRooms.js). The two side strips read nowhere straight; the head strip in one stretch, the foot strip in one, at some depths
  alone. So no table of addresses is carried and every address is covered, those of saved settlements and new pages too.
- THE DARK BAND, THE HOME PAGE'S FOUR SHEETS AND ITS FOG, THE FORGING SCREEN'S PAPER: the seeds in the image's own text are moved by a measured
  number (src/lib/edgeSeeds.js, src/design/edgeSalts.js) in the step that first draws the element. A turned dark head has three waves a tile where
  the first has two: with two, every head that did not read straight was the same picture.
- THE RIBBON (and the home page's little bar, by the same rule): one image, drawn wider and moved 390 px a turn; CSS alone, no cost in the trace.
- THE POP-UPS on paper (go to, account, how it was made) and the page of a shared settlement that is gone: the page's turn, by their own names.
  The sign-in pop-up wears no paper (the owner's word of 2026-12-19, "the only place it's allowed to be geometric"), so nothing turns there.
- THE RECORD, scripts/generate-edge-turns.mjs: writes the two generated files; --check (no browser; tests/build/edgeTurns.test.js) reads every
  address of the site at eleven turns and every width from 320 to 3,840 px; --measure opens a browser and measures every image anew (one minute).

## Measured (longest run inside 4 px, in px; 200 reads as a straight line)
- Turned: ribbon 180 at most, dark head 188, dark foot 140, home sheets 194, forging 182; fog 292 (its first edge: 307).
- The first edges, left as they were: dark head 390 (at a phone 362), forging 239 at a desk, fog 307.

## How to run the proof
- npx vitest run tests/build/edgeTurns.test.js tests/build/paperEdge.test.js tests/build/washOutlines.test.js tests/design/paperEdgeLaw.test.js
- node scripts/generate-edge-turns.mjs --check (or --measure, with EDGE_BROWSER=<a chromium> where Playwright's own is not installed)
- npx playwright test edges-turn edges-twelve --project=chromium --trace off, the engine server on 5180 as playwright.config.js starts it. Reloading
  specs want a machine that is not full.

## Next
- The specs of the first edge at turn 0, the pictures, the size of the first page, the merge of join-7's newest head.
