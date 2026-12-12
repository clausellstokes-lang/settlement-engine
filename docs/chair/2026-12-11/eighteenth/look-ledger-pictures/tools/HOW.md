# How the pictures of LOOK LEDGER PICTURES 1 are taken again

Nothing here is run by any gate. Every scratch path is outside the repository. The method and its first tools are LOOK
HOUSES PICTURES 1's (`lane/dossier-look-houses-pictures-2026-12-11`, its `tools/`); the changes are said below.

1. Two scratch worktrees at the commit, each with the repository's installed packages linked in: `live` as it is, and
   `twin`, where `src/components/dossier/dossierLazyTabs.js` imports `../organic/proving/EconomicsLedger.jsx` for
   `EconomicsTab` and `../organic/proving/ResourcesLedger.jsx` for `ResourcesTab` (CHANGED: two route lines, not one).
2. Build each: `node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build --tree <worktree> --work <scratch>/w<live|twin>`.
3. `node survey.mjs <repo> <seed:tier[:stress+stress]>...` (NEW) prints what each candidate town holds of the ledger's
   kinds; `node makeTown.mjs <repo> <scratch>/town.json ledger-pictures-202 city`, `... town2.json ledger-pictures-s17 city
   under_siege,famine`, `... town3.json ledger-pictures-m33 metropolis` (CHANGED: an optional list of stresses).
4. `node measure.mjs` (CHANGED: both tabs, both audiences, both widths; figures and words compared; faces), then in an
   empty folder `node take.mjs .`, `node link.mjs .`, `python3 compose.py spec.json`. `ledgerApp.mjs` is the houses'
   `housesApp.mjs` with `openTab` taking the tab's name (CHANGED). `HP_SCRATCH`, `HP_REPO`, `HP_CHROMIUM` as before.
