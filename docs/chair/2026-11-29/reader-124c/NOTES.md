# READER 124c: running notes (the independent reader of point 124c, "the rename's tail")

Tip read: 61336001e (`lane/stack-124c-rename-tail-2026-11-29`), base d41511438. Seated by the twelfth chair at 19:03 UTC on
2026-11-29. CONFIRMED means executed by me; PLAUSIBLE means read. Every hour is from `date -u`. My probes live in scratch
worktrees (`wt-tip` at 61336001e, `wt-base` at d41511438, `wt-k12` = the tip + the K12 patch). None of them is in `src` or
`tests`. Copies are in `probes/` (`.txt`); results are in `results/`.

## (f) THE GATES (CONFIRMED by my runs at 61336001e, main checkout clean)
- `node scripts/check-observed-shape-readers.mjs`: exit 0 (19:12 UTC).
- `npm run typecheck:ratchet`: 167 errors, ceiling 167, exit 0 (19:12).
- `npm run typecheck:domain:strict`: 1,113 errors, ceiling 1,113, exit 0 (19:13).
- `tests/lint`, each file alone: in flight. At 189 of 231 files, the reds are:
  - `ledgerCitationIntegrity`: an environment red. The local ref `refs/heads/review-fixes-2026-07-08` was missing; I fetched it, and the file is re-run at the end.
  - `proseComposed`: 1 red.
  - `proseCorpusBytes`: 2 reds.
  - These are checked against d41511438 below.

## BIRTHS (CONFIRMED)
- Every birth of plan-C and plan-V: the born record's sha1 on 61336001e against d41511438: 1,800 of 1,800 identical.
- C has 8 towns whose name opens on a non-ASCII capital, and V has 9 (the K5 set).
- Bracketed people: C 126 on 61 towns, V 137 on 67.

## (a) THE RENAME BY THE STORE's OWN ACTION, ON THE LIVED WORLD (CONFIRMED: 16 of 16 towns, 0 render errors)
### The harness (mine)
- The real store `src/store/index.js` with every slice. Supabase is unconfigured, so the saves and the campaigns take their local writers.
- A lived world: producer 2's recipe, with each month applied by `campaignPulseHelpers.js :: applyWorldPulseResultToState`.
- My plants:
  - a person "Ida <town>" in every town;
  - the next town's first power renamed "<town> Compact" (both by the product's own writers);
  - town 5 DM-named "Brackenholt" at creation;
  - an AI copy on every save;
  - each row's `config` column as the library save writes it.
  - In the campaign's stores "Ida X" stands 137 times and "X Compact" 66 times, so the shields are exercised.
- Even-numbered towns are the active save.
- The act: `useStore.getState().renameSettlement(id, 'Morrowfen')`.
- Then every surface is rendered from the store's state:
  - the owner's page (OutputContainer with its saveId, every tab and disclosure);
  - the shared page (the stamp re-composed as `lib/saves.js` does, `toPublicSafe` -> `projectShareVeil`, the allowlisted chronicle);
  - WizardNews, ChronicleScrollback, AdvanceReport, ChroniclersLetter, WorldPulse, Timelapse, RealmDashboard, RealmStrip, RumorsTab, and the Herald's two registers;
  - the PDF (SettlementPDF's tree, with props as `generateSettlementPDF` builds them);
  - the Foundry module's files.
- Then a rename back by the same action, and the store diffed whole.

### The results
- **Stored leaves holding the old name bare:**
  - record 0, campaigns 0, the active view and AI copy 0, the local save and campaign caches 0;
  - the row: the canon flavour row (16 rows: `targetId` and `narrativeSummary`);
  - `row.config.customName` on the DM-named town (1). That is K2-11 amended's ruled state: no served RPC returns the column (by grep), and it prints nowhere.
- **Other rows:** 0 moved. **Other towns' names:** 0 moved, planted shields included.
- **The new name:** 4,175 printed lines, and 2,084 times in the campaign.
- **Printed with the old name: ONLY the canon flavour row the rename itself writes**, "Hartstadt is now known as Morrowfen.":
  - the owner's Chronicle: 16;
  - the SHARED page's chronicle: 16;
  - the PDF: 16;
  - Foundry: 32.
- **The rename back** is byte for byte, save for:
  - K2-11's named homes (`config.customName` and `_config.customName` now hold the born name);
  - the two canon flavour rows;
  - `editedAt` and `timestamp`;
  - and nothing else, on 16 of 16 towns.

## (b) RENAMES BEFORE THE CAMPAIGNS LOAD (CONFIRMED on Hartstadt and Brackenholt)
Run through the real `loadCampaigns` delegate and `runCampaignLoad`, with the campaign as the device cached it.
- **B1.** The rename starts the load itself. Once loaded, the old name is bare in memory 0 and in the persisted cache 0, and the new name stands.
- **B2.** The load is in flight (as App starts it) and the rename comes during it: the same result.
- **B3.** A to B to C before the load ends: A 0, B 0, C present, and the record holds C.
- **B4.** A to B to A before the load ends: the four stores are byte for byte the cached campaign's.

## (c) K11 ON THE PRODUCT's REAL MAP-IMPORT ROAD (CONFIRMED, base and tip alike, 4 towns: golden-master-v3, C dp-town-2, dp-city-21, dp-village-52)
- **The road:**
  - the member record a gallery map serves is the SQL sanitizer's output (`get_gallery_map` -> `_gallery_sanitize_public_json(s.data)`, net-current at migration 210, run in pglite);
  - the import entry is built line for line as `galleryImportMap.js` builds it.
- **The served record holds NO `_config` and NO `_seed`** (as `tests/security/gallerySeedLeak.pglite.test.js` already pins).
- **So the imported record holds neither, and the row's `seed` is null.**
- **The tick:** the staged add decree is REFUSED at staging (`stageAddDecreeIntent` -> `{ ok: false, reason: 'no_seed' }`). The tick then mints nobody and does not re-derive (`rederived: false`, minted 0). The library-saved twin re-derives and mints.
- **THEREFORE:**
  - K11-MEASURE's harm ("a map-imported town's first tick forces its stress and overwrites its `_config`, 4 keys to 32") cannot occur on the product's road;
  - 82b21595f changes nothing there;
  - `tests/store/mapImportedTickIsTheLibrarys.test.js` proves a fixture the product never builds (an imported record holding the born `_config` and `_seed`);
  - the TIP's K11 limit ("a map-imported town that has ALREADY ticked holds the resolved `_config`") is false of the real road.
- **Separately (not 124c's, pre-existing):** a map-imported (or standalone gallery-imported) town cannot stage a roster decree at all (`no_seed`).
