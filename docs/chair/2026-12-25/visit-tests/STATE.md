# The "Visit" buttons: their tests and their last loose ends

Lane: lane/visit-tests-2026-12-25. Start commit: e604dbd5d4.

## What stands

1. The Chronicle's line "From the sample settlement Cnocby." is written again. A visited sample is known by its seed and its mark
   (src/lib/sampleVisit.js, sampleOf), so every way of saving hands it over as "forged" and the writer
   (src/components/changeLog/createdLines.js) still says where it came from.
2. The comments that named the old button say "Visit Cnocby".

3. The tests named in the start commit, and the others that held the old buttons, hold the new truth.
4. New: tests/components/visitSample.test.jsx (each button twice, two visitors and a member, one Cnocby everywhere, no row, the
   Chronicle's line by every way of saving) and e2e/visit-samples.spec.js (every button pressed in a browser).

## What is next

The end of the browser walk, the comments of src/data/sampleSettlements.js, the whole named run beside the start commit, the last gates.

## What is red

Only what was red at the start commit's parent too; the list comes with the last commit.
