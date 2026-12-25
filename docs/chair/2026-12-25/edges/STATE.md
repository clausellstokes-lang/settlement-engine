# EDGES: another edge at every load

Lane: lane/edges-2026-12-25, cut from lane/join-7-2026-12-25 at ba8463c6. The order: a kept record of twelve edges of each kind (the page's
paper, a settlement's sheet with its dark band, the ribbon at the foot, the bookmark), each kind turned on its own at every load; a saved or
shared settlement keeps its own; only the picked edge is drawn; every edge measured.

## What stands
- src/lib/edgeTurn.js: the turn of the document, one number a kind, off the moment the page was loaded (seconds, written in twelves). Nothing on
  the device, nothing from a server. Turn 0 is the edge as it was; the test builds stand at 0 unless a test sets `window.__sfEdgeTurn` before the
  page loads (a number, a number a kind, or 'live').
- src/design/paperNumber.js: `paperOffsets(address, turn)`. The strips were measured at every depth and offset: the two side strips read nowhere
  straight, the head strip in one stretch (700 to 1,146 px) and the foot strip in one (396 to 619 px), at some depths alone. So a turn deals the head
  and the foot inside the room beside that stretch (src/design/paperRooms.js) and no table of addresses is carried.
- The ribbon and the home page's fog: one image, drawn wider and moved along its own noise by a length of the turn (CSS alone).
- The dark band, the home page's four sheets, the forging screen's paper: the seeds in the image's own text moved by a chosen number
  (src/lib/edgeSeeds.js, src/design/edgeSalts.js), laid in the step that first draws the element.

## Next
- Choose and measure the seeds (edgeSalts.js holds stand-ins today: turns over 0 are not all measured), the fog's step, the generator with --check,
  the specs, the pictures.

## Red, and why
- Not yet read.
