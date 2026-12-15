# Tools of SITE-PAGE COMPENDIUM

- The census of entries and anchors is a test, not a script: `npx vitest run tests/ui/compendiumEntryCensus.test.jsx`
  (`CENSUS_RECORD=1` prints the list it counts; it never writes the pin `tests/ui/compendiumEntryCensus.base.json`).
- Part 0's page measures: the guard's proof tool, `docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs`
  (`build --tree . --work <dir>`, then `take --work <dir> --out <run> --chromium /opt/pw-browsers/chromium --only
  compendium,compendium-tiers,compendium-economy,compendium-powers,compendium-institutions,compendium-magic-and-religion,compendium-stress,compendium-calamity,compendium-neighbours,compendium-operations,compendium-living-world,compendium-a-z,compendium-entry,compendium-custom`).
- The words table (f) script for the sections and the entry is not yet written (the successor's, here).
