# READER 128: NOTES (the evidence behind each finding; CONFIRMED = executed or rendered by this seat)

Base `B` = 08bbea4e7 (the line). Tip `T` = 0ec4cf5fe (the change). Scratch logs and probe outputs are named where they were
read; the tools that produced them are in `tools/`.

## N1. STOPPER: a new red at the tip (CONFIRMED; sent to the chair at once)
`tests/domain/contentSamplePreview.test.js` › "custom-content sample preview > uses canonical unsaved activation paths and
labels their real limits": B 11 of 11 green; T 1 failed / 10 passed, `TypeError: Cannot read properties of null (reading
'startWeekOfYear')`. Cause: U3 (a) 72efaa5fb, `src/domain/traditions/customFounding.js :: adaptCustomTradition` now gives
`window: null`; the test reaches it through `src/domain/content/contentSampleCategoryFixtures.js :: traditionFixture` and
still asserts the seeded week is 1..52. It names `contentSamplePreview`, not `customFounding`, so it was outside the
builder's governing set (833 files) and outside the 85 files run for U3/U5. 72efaa5fb's message names the Content Studio
receipt but not this test.

## N2. A register row made false by U3 (a) (CONFIRMED by reading; no walker reads it)
`src/domain/worldPulse/habitForkRegistry.js` row HBF-101 (`adaptCustomTradition`) still says a DM's rite's
`startWeekOfYear` "is seeded off the tradition's OWN id (randInt(0,51)+1)". At T the function draws nothing (the
`createPRNG` site is gone: 128-S3's entropy pins 36→35, 47→46). Also stale: the comments `src/pdf/variants.js` ("dark ⇒ no
chapter") and `src/pdf/SettlementPDF.jsx` above `litTraditions` ("any export while the traditions layer is DARK ⇒ no
chapter"), which U3 (b) made untrue for an unlit canon town with the DM's rites.

## N3. U4 does not hold through a people reroll (CONFIRMED, executed on B and T)
Probe `.reader-scratch/u4regen*.probe.test.js` (scratch, tools/probes/u4regen.probe.test.js.txt): 25 born towns (C towns 0..24 and V cities
0..14 that hold a card wearing a coherence-overlay row); that card is kept as the product keeps it (a DM edit sets
`_authored: true`, `src/domain/userEdits.js :: applyUserEdit`; rebalance keeps canon), then
`generateSettlementPipeline.js :: regenNPCsPipeline` with 12 seeds each (300 rerolls):
- T: 47 of 300 rerolls hold a "How they deal" line twice; 44 of them are the KEPT card's line taken again by a fresh card.
- B: 61 of 300; 36 of them the kept card's line.
Mechanism (read): the reroll runs `enrichNpcCoherence(view)` over the FRESH roster only, then `mergePreservedNpcs` seats the
keepers, so a keeper's line is never in the guard's held set (`narrativeGenerator.js :: enrichNpcCoherence`,
`heldByOthers(dealingNow, idx)`). The guard raises the keeper collisions (36 → 44): it moves fresh cards off each other's
rows onto other rows of the same mode, the keeper's among them. The same result with `pinned: true`.

## N4. U3 on the screen's surfaces, B against T (CONFIRMED; tools/probes/u3surf, 6 towns × lit/unlit × 4 libraries)
Every generated row is identical on B and T (owner's tab, player view, shared page, search); only the DM's rites change:
"Kept in Deepwinter, the fourth week." (B, an invented season) → no calendar line (T); the session sheet gains a section
"Traditions" listing the DM's rites in an unlit town, none in a lit town. The shared page shows no DM rite in any of the
168 readings (B and T). Odd libraries (null, a string, `{}`, an empty name, a bad motif) crash no surface on B or T; a
nameless row prints as "Custom tradition" (B and T; the admission manifest requires a name).

## N5. U5 under wide plants (CONFIRMED; tools/probes/u5bag, u5pdf)
- The frozen card's bag is EXACTLY `{ phase, customTraditions }`, the rites the store's own array (identity), with every live
  value planted (the working settlement, the AI copy, the system state, the event log, the store's phase, the other custom
  categories, prefs, a live campaign and world, the props' world and graph): none crosses, by identity or by text.
  No library, an empty one, a non-array, odd rows: the bag keeps two keys and the click does not fail.
- Through the real exporter: a planted unauthored field on a rite (`secretNote`, `createdBy`, `dmOnly`) reaches nothing in the
  document's props; the library moves the quote of NO non-rite card (8 towns, unlit and lit twins: 0 of 3–8 cards each);
  in an unlit town only rite cards move.
- AFTER FREEZING: the frozen PDF follows the library at the click. A rite renamed prints the new name; a rite deleted
  removes the chapter. The card's only words are "Frozen until …. Reactivate or export." and the button's title "Export this
  settlement as a PDF, yours to keep even while frozen": nothing tells the DM the rites chapter is read live.

## N6. The AI grounding still carries U1's old lines (CONFIRMED by grep; a NAMED LIMIT, not this lane's door)
`supabase/functions/_shared/aiGroundingBundle.js` holds "The players arrive as this decision is being forced." and
"someone the players will recognise"; `engineBundle.js` holds those and "the players have already met them", "hired the
party", "approached the party seeking". The bundles were last built 2026-11-19 and their freshness tests are red on B and
T alike (the same 8 failures): the line's own state. U1 reaches the edge surfaces only at the bundle rebuild.

## Pending (UNVERIFIED until run)
Q1's diff; the second-person arrival class sized on the corpus; Q3 on the rendered pages; registers by their doors; the
builds; a unit archive rebuilt; the mutants' verdicts.
