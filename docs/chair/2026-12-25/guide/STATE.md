# The style guide made true: where it stands

Branch `lane/guide-2026-12-25`, cut from the join (dab53c80d9) with part two of the guide on top (460438f7).

## What stands

- E, the four small cures on the site, with their tests.
- C, the test: a size that grows with the window is held by both its ends, and by what it comes to at a named width.
- A and B, part one of the guide: written against the code of this lane and of the lanes that are not joined yet.

## What is next

A second reading of the whole guide. D: the other documents. F: the proof.

## What is red and why

`tests/docs/brandAndStyle.test.js`: the rows named under "Rows that wait for a lane", and five examples of part two whose wording is joined
later (general.generated.js, tensions.js, income.js, narrativeText.js, defense.generated.js). With the files of those lanes laid over
this one in a folder of its own, all 12 are green.

## Rows that wait for a lane

- lane/wide-dossier: "1 rem on a dossier page", "The paper of a dossier, at most" (src/styles/dossierFrame.css); "The same beside the words of
  a tie or an event" (src/styles/editKitPage.css).
- lane/account: "Between the two words", "The text beside them, at least" (src/components/account/OnOff.jsx).
- lane/leaving-create: "Leave without saving?" once the page is scrolled, "The leaving question's button beside its words, 32 px away"
  (src/styles/inPlaceQuestion.css).
- Files the guide names that are not here yet: src/styles/dossierFrame.css, src/components/account/OnOff.jsx,
  src/components/generate/LeaveQuestion.jsx (lane/leaving-create), src/components/townPages/TraitField.jsx (lane/trait-choices).

## How to run it again

`GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/docs/brandAndStyle.test.js`
