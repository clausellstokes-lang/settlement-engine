# How the pictures of LOOK HOUSES PICTURES 1 are taken again

Nothing here is run by any gate. Every path below the repository's root is a scratch path outside it.

1. Two scratch worktrees outside the repository at the commit to photograph, each with the repository's installed
   packages linked in: `live` (the tree as it is) and `twin`. In `twin` only, change the tab's one route line in
   `src/components/dossier/dossierLazyTabs.js` so that `InstitutionsTab` imports
   `../organic/proving/InstitutionsRoll.jsx`. Nothing of either worktree is committed.
2. Build each twice with the rebuild guard's build step:
   `node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build --tree <worktree> --work <scratch>/w<live|twin>`.
3. `node makeTown.mjs <repo> <scratch>/town.json` makes the one town (a city, seed `houses-pictures-1`) and prints its sha256.
4. A second town: `node makeTown.mjs <repo> <scratch>/town2.json houses-pictures-3 city`; `voiceSurvey.mjs <repo> <seeds...>` finds seeds whose houses carry a voice line; `HP_TOWN=<scratch>/town2.json node voiceCut.mjs <out>` takes picture 12.
5. `node measure.mjs` (the measure before the pictures), `node take.mjs <out>` (the pictures and `figures.json`), and
   `node wrapIndent.mjs` (where a wrapped row of names starts). `HP_SCRATCH` names the scratch folder, `HP_REPO` the
   repository, `HP_CHROMIUM` the browser (the container's own by default).
6. For Services, once its twin is built: route `ServicesTab` the same way and add its cuts to `take.mjs`.
