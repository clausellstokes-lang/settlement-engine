# COMPENDIUM TRUE: every sentence of the Compendium says what the forge does

Lane lane/compendium-true-2026-12-25, cut from lane/words-pages-2026-12-25 (start commit f02bb3132e).
The order has 42 points: A (1 to 29) sentences that are untrue, B (30 to 42) what a dossier says and the Compendium does not explain.

## What stands
Nothing but this record yet.

## What is next
The points in their order, section by section: size and region, economy, institutions, magic, powers, crises, the A to Z.

## Red, and why
Many tests are red at the start commit; the same files are run there in a second worktree and the failing names compared.

## How to run the proof again
npm run gen:compendium-data
npx vitest run --maxWorkers=2 tests/ui/compendium* tests/domain/compendium tests/domain/compendiumSearch.test.js tests/domain/supply tests/docs/compendiumDataFreshness.test.js
