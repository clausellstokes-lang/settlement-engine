# EDGES: another edge at every load

Lane: lane/edges-2026-12-25, cut from lane/join-7-2026-12-25 at ba8463c6; its head 5a4a0a8f is in. The lane is at its end. The order: a kept record of twelve edges of each kind (the page's
paper, a settlement's sheet with its dark band, the ribbon at the foot, the bookmark), each kind turned on its own at every load; a saved or
shared settlement keeps its own; only the picked edge is drawn; every edge measured.

## What stands
- THE TURN, src/lib/edgeTurn.js: one number a kind for the document, off the moment it was loaded (the seconds, written in twelves), so 20,736
  combinations go round and two loads 1 to 11 seconds apart part in all four kinds. Nothing on the device, nothing from a server. Turn 0 is the
  edge as it was; the test builds stand at 0 unless a test sets `window.__sfEdgeTurn` (a number, a number a kind, or 'live').
- A SETTLEMENT: a fresh one takes the load's turn. A saved one (/settlements/<id>, its previews with it) and a shared one (/gallery/<slug>,
  ?slug=) take numbers made from the id or the slug. One saved from a draft keeps the draft's edge until the next load, in the Library too;
  one opened from the Library wears its own under Forge's address as well.
- THE PAGES' PAPER, src/design/paperNumber.js: a turned side is dealt from the address and the turn inside the measured room of its strip
  (src/design/paperRooms.js). The two side strips read nowhere straight; the head strip in one stretch, the foot strip in one, at some depths
  alone. So no table of addresses is carried and every address is covered, those of saved settlements and new pages too. The heads and the feet of
  one address stand evenly apart, one in each eleventh of the room.
- THE DARK BAND, THE HOME PAGE'S FOUR SHEETS AND ITS FOG, THE FORGING SCREEN'S PAPER: the seeds in the image's own text are moved by a measured
  number (src/lib/edgeSeeds.js, src/design/edgeSalts.js) in the step that first draws the element. A turned dark head has three waves a tile where
  the first has two (on a phone two and one): with two, every head that did not read straight was the same picture. A turned band's tile holds no
  end of the foot, and its slices are its own (--wash-dark-slice-in, --wash-dark-band-in): THE NOTCH AND THE SIDES, below.
- THE RIBBON (and the home page's little bar, by the same rule): one image, drawn wider and moved 390 px a turn; CSS alone, no cost in the trace.
- THE POP-UPS on paper (go to, how it was made) and the page of a shared settlement that is gone: the page's turn, by their own names.
  The sign-in pop-up wears no paper (the owner's word of 2026-12-19, "the only place it's allowed to be geometric"), so nothing turns there. THE ACCOUNT MENU KEEPS ITS FIRST EDGE at every load: its bands (32 px, 6 at its head) are
  thinner than any the strips were measured at.
- THE RECORD, scripts/generate-edge-turns.mjs: writes the two generated files; --check (no browser; tests/build/edgeTurns.test.js) reads every
  address of the site at eleven turns and every width from 320 to 3,840 px; --measure opens a browser and measures every image anew (one minute).

## Measured (longest run inside 4 px, in px; 200 reads as a straight line)
- Turned: ribbon 180 at most, dark head 189, dark foot 161, home sheets 194, forging 182; fog 292 (its first edge: 307).
- A turned band's foot stands bare over 15 px at most (the first one's: 47, on a phone 34); its sides wander 9 px at the least, on a phone 7, their longest
  run 47 hundredths of the bar's height (the first one's: 52, on a phone 82, and 4 px of wander there).
- The first edges, left as they were: dark head 390, on a bar of 55.6 px 485 (at a phone 362), forging 239 at a desk, fog 307.

## How to run the proof
- npx vitest run tests/build/edgeTurns.test.js tests/build/paperEdge.test.js tests/build/washOutlines.test.js tests/design/paperEdgeLaw.test.js
- node scripts/generate-edge-turns.mjs --check (or --measure, with EDGE_BROWSER=<a chromium> where Playwright's own is not installed)
- npx playwright test edges-turn edges-twelve --project=chromium --trace off, the engine server on 5180 as playwright.config.js starts it. Reloading
  specs want a machine that is not full.

## Proved
- At turn 0 the edge is the one it was: paper-edge-straightness, dossier-bar-box-joint, dossier-sheet-head, dossier-box-outline,
  dossier-bookmarks-box, footer-strip-fade, paper-ends-with-its-text, every-page-uses-its-paper, corner-buttons-box, saved-head-strip,
  signin-boxes, gallery-card-foot, landing-fog, ribbon-one-on-every-page: green (five were red on a full machine and are green alone).
- e2e/edges-turn.spec.js (another load, another edge; the same after scrolling, another page and Back; a saved settlement at ten loads and on a
  phone; a shared one; a fresh one saved, opened from the Library and loaded again; nothing on the device; one image from the first frame): 9 of 9.
- e2e/edges-twelve.spec.js (the measures at the eleven other turns; eleven cases, about ten minutes at two workers, each kind by itself 1 to 2).
- On the built site: a shared sample wears one edge at four loads, and every element one image from its first frame.
- Looked at, at five turns: Terms, the Compendium's Economy, the home page, a settlement's Overview with its bookmark and the ribbon, at 1,440, 1,920, 820
  and 402 (the home page's lower part does not stand on a phone). twelve-dossier-heads.jpg, twelve-page-heads.jpg.
- The first page: 1,145,455 bytes of script before, 1,146,819 after (375,392 and 376,191 packed); no file more; its styles as they were. The home
  page's painting, by the browser's trace, as before (6.8 to 7.9 s of drawing work over a whole scroll, 7.7 to 8.1 before); memory within 0.3 MB.
- Types 167, strict types 1113, lint, the build, boot-smoke.

## Red, and why
- e2e/pinned-footer.spec.js, "a nearest-aligned scroll" (2): red over the start commit too.
- tests/security/sessionNoticesReadThePage.test.jsx, the full face: red now and then, over join-7's own head too: the powers' "What they say" is
  fetched by the first page drawn, and the test does not wait for it as it does for the voices.
- The rest of the reds in the files that name what this lane changed stand over the start commit (tests/lint/observedShapeReaders among them).

## Known, and left as it was
- The compendium's and the guide's heads are shallow, so their twelve lie within 395 px of the strip, 34 px apart at the least; other pages' 123.
- The first dark band keeps the bare notch in its foot where its two tiles meet, and on a phone its straight right side: number 0 stays as it was.
- The first edges read as before, the straight ones too (the dark head's run of 390 px): turn 0 was to stay exactly as it was. So one load in
  twelve, and one settlement in twelve, wears it.
- The page's own turn is the same again when two loads lie a whole number of twelves of seconds apart; another kind parts then.
- A preview of a saved settlement wears that settlement's edge (it had one of its own address before).

## CURES OF THE SECOND READERS: DONE at 094fa1e1
1. The bar's dark, whatever stands between it and the card. The card finds the bar by its mark, not as its nearest sibling; it reads its lift again
   as a question or a notice comes or goes; and where a card stands and no band was laid the sheet of style draws the first edge.
   e2e/edges-turn.spec.js (f), at the first edge and at a turned one: the question open as the card is mounted, the refusal's notice open as it is
   mounted, no band laid at all: the band is there, the bar's middle is painted dark, and once the question or the notice has gone the card begins
   at the bar's top. Red over 9ec9b825 at its first step (no band).
2. A settlement keeps the draft's edge only where a draft was saved here (store/settlementSliceHelpers.js, where every save of a draft lands). One
   opened from the Library wears its own under Forge's address, its paper, bookmark and dark band. e2e/edges-turn.spec.js (c), "no draft here":
   Library, Forge, Back (Forge's form has a step of its own, so Back twice): the same at each. Red over 9ec9b825 under Forge's address.
   tests/build/edgeTurns.test.js holds the same without a browser.
3. The heads and the feet of an address stand evenly apart: two turned heads 34 px at the least on the Compendium and the Guide, 123 elsewhere; a
   turned one half of that from the first. --check names any two that lie closer (tests/build/edgeTurns.test.js: none of 467 addresses, and the
   Guide's old 981 and 983 are named). Turn 0 as it was. e2e/edges-twelve.spec.js, the pages' four cases, green on the new places.
4. The home page's 22 images: all taken off, the styles worked out once, all read, then all written, one listener; at the first edge nothing at all
   (tests/ui/edgeSeeds.test.jsx).
5. The account menu keeps its first edge (above). The strips are measured at the other pop-ups' 80 px now.
Run once more: edges-turn, paper-edge-straightness, dossier-sheet-head, footer-strip-fade, saved-on-create: 53 of 53. 182 test files that name what was
changed: no red that does not stand over 9ec9b825 too. The entry is 1,364 bytes larger than before the lane (799 packed).

## THE NOTCH AND THE SIDES: DONE at adb63c7d
1. The notch at every number was no noise: the two ramps that turn the foot inward at the band's ends lay in the tile that repeats, so every joint of
   two tiles was bare, whatever the seeds. At the numbers 1 to 11 the ramps are drawn once, at the band's two ends, and the tile between holds noise
   alone. All eleven were dealt again, at a desk and on a phone, among some thousands: by the measures that stood, by the new ones, and by their
   difference from one another.
2. The two sides are measured over the bar's height at half strength: 6 px of wander at the least and no run longer than half the bar. On a phone the
   glass cuts them, so the edge itself is measured, with room beside it. (The old number 1 had a side of 1 px at a desk.)
3. Found on the way: the record drew the bar 62 px tall, and the page's stands at 55.6; the picture is scaled by its bar, so a head that passed at 62
   could read straight at 55.6. The record is read at 55.6, 62 and 70 px now, and all eleven hold at each. And on a phone a tile with one wave
   alone does not meet its neighbour (the browser stitches none): the turned heads have two there, and a step from one column to the next is a fault.
Held by scripts/generate-edge-turns.mjs (its record: bare, side, wander, step), tests/build/edgeTurns.test.js, and
e2e/edges-twelve.spec.js on the page, at 1,440, 1,920 and 402, made and saved: 4 of 4 (about five minutes);
at each width no place of the foot stands bare at more than 4 of the eleven, and by the first band's slices the notch is found (its presence control).
A saved settlement: the band's picture hangs on its number alone, not on its address, so its number's measures are the ones above; what its address
deals is the paper, and the same spec reads the band on the papers of two more addresses a number, those whose own number it is.
Number 0: the band drawn by the start commit's sheet of style and by this one, at 1,440, 1,920, 820, 402 and 390 and at one and two pixels a point: no
pixel differs. Looked at: the twelve side by side at a desk and on a phone (twelve-dossier-heads.jpg).
Run once more: dossier-sheet-head, dossier-bar-box-joint, dossier-box-outline, dossier-bookmarks-box, edges-turn, saved-on-create, saved-head-strip: 53 of
53 (two of them red on a full machine and green in a second run; the shared faces want the second server on 5174). 269 test files that name what was
changed: 17 reds, 16 of them over 2f34a4e8 too, and tests/security/sampleBothRoads.pglite.test.jsx once on a full machine, green by itself. The build
and boot-smoke: green.
