# ENGINE CHECK 1 — state (a reader seat of the sixteenth chair; branch `lane/engine-check-2026-12-06`)

Seat: ENGINE CHECK 1 (E1), a reader of the sixteenth chair. Reads by execution; changes no product file.
Branch: `lane/engine-check-2026-12-06`. Pushes only files under `docs/chair/2026-12-05/sixteenth/engine-check/`.
HEAD read: the release join 582b51b569e32d272b3dc85a2a8f2a8026b02b80 (`git merge-base --is-ancestor 582b51b569 HEAD`
holds; the only commits above it are this file's). CONFIRMED = executed in this seat; PLAUSIBLE otherwise. Hours from
`date -u`. Particulars (which flow, how, what the service keeps) are in the seat's final message only (rule 13).
Section written 2026-12-06 21:37 UTC. THE READ IS DONE; nothing follows it.

THE READ: the release as served with the engine switch on (`VITE_ENGINE_REMOTE=true`): flagged client builds of this
tree, served from this machine, against the REAL `handleEngineGenerate` / `handleEngineVersion` of this tree run in
Node behind a local HTTP server (the repository's own e2e loader, `e2e/support/engineFunction.js`), with a recording
double for the database. The stand-in does NOT prove: the platform's own proxy and header handling, real Supabase auth
and row-level security, the deployed function's runtime limits, or the hosted database's functions.

| Guarantee | Word | Evidence (CONFIRMED unless said) |
|---|---|---|
| G1 A client built with the switch on carries no generator. | STANDS | `tests/build/engineAbsentWhenRemote.test.js` whole, source and DIST arms, green on a flagged build made as it asks; the seat's own scan of a flagged build with source maps (every chunk's source list) finds no step registry, no step module but the static step metadata, no generation core and no generation worker. Generator HELPER modules shared with the world pulse and the readers do ship (the design's recorded exposure). |
| G2 The engine service of this tree answers, byte for byte, what the local engine of this tree answers. | AMEND | With the COMMITTED edge bundles it does not (the replay and service-parity files red). Rebuilt in the working tree (three runs, byte-equal, then restored), every replay, freshness and service-parity file is green: the bundle equals the in-process engine on every golden and fence row. Cure: the chair's own planned step, the edge bundles rebuilt and committed at the release's final tree; the seat's figures for this tree are in its message. |
| G3 Every flow on an open page that makes, re-makes, re-derives or previews a town works through the service or says plainly that it does not; none silent, none local, none promising. | AMEND | The rows executed in a browser against the stand-in went through the service; the remainder and its smallest cure are in the seat's message, with the rows not executed. |
| G4 The service serves a visitor within its limits, refuses what its contract refuses, keeps only what its header names. | AMEND | Caps, gate order, refusals and the fail-closed guard behave as the header says against the real handler; the remainder and its smallest cure (a server lane) are in the seat's message. |

## The tests by name (CONFIRMED; committed tree, then fresh bundles in the working tree)
| File | Committed bundles | Fresh bundles |
|---|---|---|
| tests/build/engineAbsentWhenRemote.test.js (VERIFY_ENGINE_REMOTE_DIST=1) | green 10/10 | green 10/10 |
| tests/build/engineBundleReplay.test.js | RED 3 | green 5, 2 skipped by the known-stale rule after asserting bundle = in-process |
| tests/build/landingFixtureFreshness.test.js | green | green |
| tests/edgeFunctions/edgeSharedBundleReproducibility.test.js | RED | green |
| tests/edgeFunctions/{aiCharter,aiGrounding,aiOutputSchema,intentAtlas}Bundle.freshness.test.js | RED (4 files) | green |
| tests/edgeFunctions/analyticsEventsBundle.freshness.test.js | green | green |
| tests/build/engineChunkLazy.test.js | green 19, 14 skipped | not rerun |
| tests/build/engineServiceCore.test.js, engineServiceStoreParity.test.js | RED (1 + 4) | green |
| tests/lib/engineRemote{Rederive,RegenSection,StorePreflight,SurveyorPreview,Transport}.test.js | green 40/40 | not rerun |

## Log
- 2026-12-06 21:18 UTC: seat started; first STATE pushed.
- 2026-12-06 21:37 UTC: the read ended; this file pushed; the edge bundles restored byte-identical (working tree clean).
