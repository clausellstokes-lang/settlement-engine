# ACCEPT READ B: the tools, and what changed from the cold-read pilot's (2026-12-04)

These are the cold-read pilot's tools (`lane/cold-read-pilot-2026-11-30`, `docs/chair/2026-11-30/cold-read-pilot/tools/`),
brought up to the tree read: `lane/close-2026-12-02` at 9ef2cdc3a. They read and render; they change nothing in `src/` or
`tests/`.

## Running them

`sh run.sh <line|prod> <out dir> <owner|player|pdf> <plan> [ids]`. Each call runs ONE render file under its own vitest config (one heavy
run at a time). `prod` copies these tools into production's worktree (`$PROD`, default `/home/user/prod`, master 813e14228) at the same
depth and overlays `prod/*`. Then run `node analyze.mjs <line out> <prod out> <plan> > report.txt` (the machine). `<plan>` is either
`../plan.json` (the ten towns, with their full configurations) or `plan.work.json` (the same rows, bare).

## What changed, file by file

- **birth.shared.mjs**: three changes, so a town is born as a DM's own forge births it (read in
  `src/store/settlementGenerateAction.js :: generateSettlementAction`):
  1. **The default slider mode.** The store ships `randomSliderMode: true`, and the action then spreads `_randomizePriorities: true`, so the
     five priorities are rolled per seed. The pilot, like the sameness census it copied, births with flat 50s, which is not the default control state.
  2. **The content runtime through the action's own door**: `loadSettlementContentRuntimeOptions(state)` over the custom-content slice
     at rest (no custom content, no campaign).
  3. **The action's post-birth steps**: the worker op's `carryLockedRosterThroughGenerate(null, fresh, null)`, then
     `activateLatentPantheon` (that is what `activateFaithIfEntitled` calls; it writes `config.primaryDeityRef` and the deity snapshots).
     `carryLockedSections` and `reconcileSettlementChange` are identities for a first forge, so they are not called.
  The public prose is stamped as the pilot stamped it. **prod/birth.shared.mjs** is the same birth on master, with no stamp, because master
  has no `publicProse.js` and its save path writes the record as born.
- **store.shared.mjs** (new): `tests/components/pageCensusWalk.shared.mjs :: storeFor`, copied verbatim, so both trees render with
  the same store (master lacks that file).
- **owner.render.jsx / player.render.jsx / pdf.render.jsx**: import paths for this depth; rows keyed by `id`; a `CRP_ONLY` filter;
  each process records its console errors. Production's copies:
  - **prod/player.render.jsx** renders master's own party-link body, `PublicDossierView dossier showHeader={false}` (as master's
    `GalleryDetail.jsx` does), because master has no `PartyLinkView`. GalleryDetail's vote, comment and report chrome is not rendered.
  - **prod/pdf.render.jsx** composes the props as master's `generateSettlementPDF` does: `normalizeSettlement` alone, with no print-record
    seam and no primary stress.
- **walk.shared.mjs**: the pilot's, unchanged.
- **analyze.mjs**: rewritten around the chair's list for this read:
  - the owner-versus-players diff;
  - every count beside a headed list, against the list;
  - each configured setting on every surface;
  - the magic word scan when magic is off;
  - the governed theme patterns;
  - Christian-European and other cultures' words, each classed against point 127's rows;
  - the PDF against the page;
  - negation candidates;
  - raw keys, cut text and console errors on both trees;
  - (S2) view by view against production, with the section labels production prints that the line does not;
  - one person, two titles;
  - each window's repeats.

## Limits of the instrument

- jsdom, not a browser, and no phone.
- The owner's chrome line "Your free account is at its save limit…" comes from the census store's state, not from a DM's.
- Production's players' page is master's dossier body without its gallery chrome.
