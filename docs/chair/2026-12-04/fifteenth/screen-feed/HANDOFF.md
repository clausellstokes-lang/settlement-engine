# SCREEN-FEED handoff (written 2026-12-05 21:13 UTC, from `date -u`; stopped on the owner's order)

Branch `lane/screen-feed-2026-12-05`, cut from `origin/lane/player-files-2026-12-05` at cc0d8157.
The guarantee: every feed a players' audience reads (the screen's player face, the player export's realm snapshot) is read as a file made for players reads it, through `src/domain/display/playersFeedAtRest.js` over the campaign's member records; the owner's faces never read it.

## The unit (six steps and the snapshot addendum) and what exists
1. Red first: `tests/security/screenLetterFeedAtRest.test.jsx` (commit b48e0c4; red at cc0d8157, 3 of 4; the real-campaign arm runs 4 campaigns of 5 births, 12 ticks each). DONE.
2. The cure: `src/domain/display/chroniclersLetter.js :: composeChroniclersLetter` takes `members` and runs the leaf after the audience projection for any audience but 'dm'; `src/components/map/ChroniclersLetterPanel.jsx` hands it the campaign's saves from the store. In the WIP commit; the screen test was green (4 of 4) on this tree. NOT GATED.
3. The feed census with its count pin (beside `(d)` in `tests/security/playerFilesAtRest.test.js`): NOT WRITTEN. Readers found so far: the Player Book (`src/utils/generateWorldBook.js :: collectWorldBook`, through the leaf), the Letter (`chroniclersLetter.js :: composeChroniclersLetter`, the projection's only caller), the Letter's mounts (`DmScreen.jsx`, `HeraldBody.jsx`, the owner's), the rumor tab (`RumorsTab.jsx`, which withholds the feed from the player view), and the player export's snapshot (`src/lib/worldExport.js :: buildWorldExport`). The feed census has one row not yet through the end; the next chair rules on it; detail by message.
4. The absolute assertion in `tests/security/playerFilesAtRest.test.js`: NOT WRITTEN.
5. The mutant (the leaf removed from the Letter reds step 1) and the sweep plant after #144 in `scripts/mutation-sweep.sh`, with its line in `scripts/mutation-coverage-manifest.json`: NOT WRITTEN. Both new test files need manifest lines.
6. Bytes (the chunk carrying the screen, raw and gzip; first paint): NOT MEASURED.
Snapshot addendum: `tests/security/playerExportFeedAtRest.test.js` is in the WIP commit and RED (3 of 3) because its cure is not written. The cure as planned: in the 'player' variant only, the snapshot's lines go through the leaf over the member records; the owner's export does not move.

## Open, in order
1. The export cure, then the DM face's and the owner's export's byte-equality (each test file carries a leaf-swap arm; also hash both at cc0d8157 and at the tip).
2. The feed census with its count pin. 3. The absolute assertion. 4. The snapshot by plant (the test above, green after the cure). 5. The mutant and the sweep plant. 6. Bytes. 7. Gates, reds by name against cc0d8157: `tests/security`, `tests/lint`, the screen's ui tests, the Letter's tests.

## To resume
    git fetch origin lane/screen-feed-2026-12-05 && git worktree add <path> origin/lane/screen-feed-2026-12-05 && cd <path> && npm ci
    sh scripts/gate-tail.sh npx vitest run tests/security/screenLetterFeedAtRest.test.jsx tests/security/playerExportFeedAtRest.test.js
    sh scripts/gate-tail.sh npx vitest run tests/ui/dmScreenWizardNewsPrivacy.test.jsx tests/domain/chroniclersLetter.test.js tests/property/chroniclersLetterGolden.test.js
