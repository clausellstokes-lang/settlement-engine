# TONIGHT: the state of the lane

Lane: lane/tonight-2026-12-25, from lane/coherence-2026-12-24 at 70f48e47.

## What stands

- The composer (`src/domain/summary/tonightSheet.js`, `tonightPressing.js`): the maker's own sheet, asked for with
  `{ audience: 'owner' }`. Any other audience, or none, gets the page as it was.
- The three printers: the screen (`components/TonightSheet.jsx`), the PDF chapter, the journal page.
- The proof: `node docs/chair/2026-12-25/tonight/proof.mjs 0 3 110` (and 1 3 110, 2 3 110, side by side).

## What is next

- A test for each rule (T1 to T5), the walkers' registers, the breaker's read, the gates.

## What is red and why

- Fifteen named tests are red on the base commit itself (listed at the end of the work).
