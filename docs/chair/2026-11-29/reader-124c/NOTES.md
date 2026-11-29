# READER 124c: notes (the independent reader of point 124c, "the rename's tail")

Tip read: 61336001e (`lane/stack-124c-rename-tail-2026-11-29`), base d41511438. Seated by the twelfth chair at 19:03 UTC on
2026-11-29. CONFIRMED means executed by me; PLAUSIBLE means read. Every hour is from `date -u`.

My probes ran in scratch worktrees:
- `wt-tip` at 61336001e;
- `wt-base` at d41511438;
- `wt-k12` = the tip + the K12 patch;
- `wt-3d1b50ef2` and `wt-c5bf2d887`, for (g).

None of them is in `src` or `tests`. Copies are in `probes/` (`.txt`); results are in `results/`.

## (f) THE GATES (CONFIRMED by my runs at 61336001e, main checkout clean)
- **The observed-shape gate** (`node scripts/check-observed-shape-readers.mjs`): exit 0.
- **`typecheck:ratchet`:** 167 errors, ceiling 167, exit 0.
- **`typecheck:domain:strict`:** 1,113 errors, ceiling 1,113, exit 0.
- **`tests/lint`, each file alone:** 227 of 231 green.
  - `proseComposed` (1), `proseCorpusBytes` (2) and `siteCoherenceRatchet` (1) are red on d41511438 too. Their whole failure blocks, with every figure, are byte-identical between base and tip. These are the line's.
  - `ledgerCitationIntegrity` is an environment red. It needs the local ref `refs/heads/review-fixes-2026-07-08`; once fetched, it is 10 of 10 on both trees.
  - This is exactly the TIP's statement.
- **`tests/property/editCorpusRatchet`:** see the end of this file.
- **The pre-push hook** passed on my branch: the two typechecks and eslint.

## BIRTHS (CONFIRMED)
- Every birth of plan-C and plan-V: the born record's sha1 on the tip against d41511438: 1,800 of 1,800 identical.
- Towns whose name opens on a non-ASCII capital: C 8, V 9.
- Bracketed people: C 126 on 61 towns, V 137 on 67.

## (a) A RENAME BY THE STORE's OWN ACTION
### The harness (mine)
- **The store:** the real `src/store/index.js`, every slice. Supabase is unconfigured, so the local writers run.
- **The act:** `useStore.getState().renameSettlement(id, 'Morrowfen')`.
- **Then every surface is rendered from the store's state:**
  - the owner's page (OutputContainer with its saveId: every tab and disclosure);
  - the shared page (the stamp re-composed as `lib/saves.js` does, `toPublicSafe` -> `projectShareVeil`, the allowlisted chronicle);
  - for lived towns, nine campaign surfaces and the Herald's two registers;
  - the PDF (SettlementPDF's tree, props as `generateSettlementPDF` builds them);
  - the Foundry module's files.
- **Then a rename back** by the same action, and the store diffed whole.

### On the lived world (16 of 16 towns, 0 render errors)
- **The world:** producer 2's recipe, with each month applied by `applyWorldPulseResultToState`.
- **My plants:**
  - "Ida <town>" in every town;
  - the next town's first power renamed "<town> Compact";
  - town 5 DM-named "Brackenholt";
  - an AI copy on every save;
  - the row's `config` column as the library writes it.
  - Shields are exercised: 137 "Ida X" leaves and 66 "X Compact" leaves in the campaign.
- **Stored leaves holding the old name bare:**
  - record 0, campaign 0, active view and AI copy 0, local caches 0;
  - the row: only the canon flavour row (16), and the DM-named town's `row.config.customName` (1). That is K2-11 amended's ruled state; no served RPC returns that column (grep).
- **Other rows:** 0 moved. **Other towns' names:** 0 moved.
- **Printed with the old name:** only "Hartstadt is now known as Morrowfen.", the canon flavour row the rename itself writes:
  - owner's Chronicle 16;
  - SHARED chronicle 16;
  - PDF 16;
  - Foundry 32.
- **Rename back:** byte for byte, save K2-11's named homes, the flavour rows and the timestamps. Nothing else, 16 of 16.

### On born towns (every 30th birth: C 30 + V 30, half of them canon, 0 errors)
- **Stored:** record 0, AI copy 0, local caches 0. Other rows 0.
- **Printed with the old name:** ONLY the town's own event log:
  - the canon flavour row (15 + 15);
  - AND a DM event's line. "Merchant Guilds took power in Koltun by coup." (`CHANGE_RULING_POWER`, applied by the store's own `applyEvent`) keeps the OLD name after the rename, on 8 of 8 C towns and 10 of 10 V towns where the event applied. It prints on the owner's Chronicle, the shared chronicle, the PDF timeline and Foundry.
- **Rename back:** byte for byte save the named exceptions (0 extra paths).
- **FINDING (pre-existing, unnamed in the TIP): the save's `campaignState.eventLog` is a home of the town's name the rename does not reach.**
  - K2-12's ground ("a dated line as much as a standing one") covers it.
  - The lived corpus could not show it, because the pulse writes no eventLog.
  - Any cure must keep the flavour row as it is.

## (b) RENAMES BEFORE THE CAMPAIGNS LOAD (CONFIRMED on Hartstadt and Brackenholt)
These run through the real `loadCampaigns` delegate and `runCampaignLoad`.
- **B1.** The rename starts the load: old name 0 in memory and in the persisted cache.
- **B2.** The load is in flight: the same result.
- **B3.** A to B to C before the load ends: A 0, B 0, and the record holds C.
- **B4.** A to B to A: the stores are byte for byte the cache's.

## (c) K2-11 AND K11 (CONFIRMED)
### K11 on the product's real map-import road (4 towns, base and tip alike)
- **The road:** `get_gallery_map` serves `_gallery_sanitize_public_json(s.data)` (net-current at migration 210, run in pglite). The served record holds NO `_config` and NO `_seed`.
- **The import entry**, built line for line as `galleryImportMap.js` builds it, holds neither, and its `seed` is null.
- **The tick:** the add decree is refused at staging (`no_seed`). The tick mints nobody and does not re-derive.
- **So:**
  - K11-MEASURE's harm (the first tick forces the stress and writes the resolved `_config`) cannot occur on the real road;
  - 82b21595f changes nothing there;
  - the K11 test proves a fixture the product never builds;
  - the TIP's K11 limit is false of the real road.
- **Separately (pre-existing):** a map-imported town cannot stage a roster decree at all.

### Regeneration after a rename (6 towns: generated and DM-named)
- **Library saves:** the tick's re-derived town is named "Morrowfen", and "Apply Saved Configuration & Regenerate" (`_config || row.config`, as SettlementsPanel :: onLoad does) births "Morrowfen". On the base, the tick reverts to the born name.
- **Map-imported towns:** Apply Saved Configuration reads the ROW column, because the record has no `_config`. After the rename it births the source's DM name ("Fordwick", "Brackenholt", "Ashby Cross") or a fresh draw. The rename does not survive there.
- The TIP's road note ("Apply Saved Configuration, where the record comes first") is true for library saves and is wider for imported towns.

### FINDING: a town that was NEVER renamed is changed by its first decree tick (3 of 3 generated towns)
- The tip writes `config.customName` and `_config.customName` (the born name) into the re-derived record. That is K2-11 amended: `storedConfigFor` always carries the record's name. Nothing else moves.
- **Afterwards**, "Apply Saved Configuration & Regenerate" births a town of the SAME name: "Schwarzwalde", "Qingan", "Uaxacich". The base draws a fresh name ("Langmark", "Qaryahhaven") before and after the tick.
- "Born towns' ticks unmoved" holds only with that key set aside.
- **No third road** writes a save row's `config` differently. By grep of every `saves.save` caller, the lineage birth's column is its `_config`.

## (d) K5 AND K10 ON RENDERED PAGES: see the end of this file (the run is in flight)

## (e) THE TIP's NAMED LIMITS (CONFIRMED unless marked)
- **K2-8 is WIDER than stated.**
  - The test: Hartstadt renamed "Vigil", then renamed "Quillmarsh". Every "Vigil" in the CAMPAIGN became "Quillmarsh": 16 leaves, the news and the pulse history.
  - That includes three OTHER towns' festival lines: "The Great Greening Vigil fell flat in Maghdale" and "Weißworth sets aside The Great Vigil".
  - The same happens with "Hollow" (Llanton) and "Landfall" (Brackenholt).
  - The shields omit traditions and festivals.
  - Introduced by K2-12. On the line, the campaign was never written. Sent as a STOPPER at 20:07 UTC.
- **A campaign the town LEFT** (re-homed by the product's `addToCampaign`): it keeps the old name in 580 leaves, and the new campaign has 0. True as stated.
- **A failed load:** the campaign is not written. A later good load brings 580 old-name leaves, and the named repair (back and forward) clears them. True as stated.
- **K2-9 (b):** 0 private-use leaves in the lived world (and 0 of 1,800 births, by the tail). True as stated.
- **The preview road:** the fixture reads `save.config` first, so it holds the old DM name. The panel prints the seed and two counts (`CampaignContentBindingLifecycle.jsx`). A person sees neither name. True as stated (PLAUSIBLE: read).
- **The canon flavour row** "X is now known as Y." is the one line of the old name on a lived town's pages, by design (`renameSettlementImpl`). It is unnamed in the TIP, and it is printed on the SHARED page too. It contradicts K2-12's ground ("the product has no sentence that says a town was renamed"). That is for the chair.

## (g) READER 124's (D) (CONFIRMED)
- **06e333035 (the lighting census, 124-join).** My per-file dump of the walker's own classifier, at 3d1b50ef2 and at c5bf2d887:
  - files +5: the five new files, +22 titles and +14 suite titles;
  - parked +2: `tests/domain/dossierSearchTraditions.test.js` (8 titles) and `tests/security/traditionDescriptionSharedPage.test.js` (61 titles), both by `TEST_UNREGISTERED:it`, which is K1b-1 (a)'s loops;
  - titles: 22 - 69 = -47. Suite titles: 14 - 21 = -7.
  - The commit left unsaid that 69 titles went dark. K1b-7 restored them. At the tip the walker is 34 of 34.
- **6c270dcfb's `veiled` (line 730 of the security file).** It is a dead binding: the second case shadows it with `veiled1`, and the first case never reads it.
  - With the line deleted, the file stays 64 of 64.
  - eslint does not flag it.
  - It is the line's; a NOTE.

## K12's PATCH (`WIP-K12-person-sentences.patch`, sha256 5842393d…; applied on the tip in scratch)
- **It applies cleanly.** Every person of 60 towns renamed alone, by the patched writer (539 people):
  - old name left 0 (unpatched: 524 people, 3,381 leaves);
  - possessive left 0;
  - rename back byte for byte 539 of 539;
  - other names moved 0.
- **Its test passes, and the only red among the 8 touching files is the owner-gated pin.**
- **NOT SOUND ON DM-EDITED HOMES (49 of 49 towns).** Four of its homes are ledger-editable: `npc.goal.short`, `npc.secret.what`, `pressureSentence` and `prominentRelationship.phrasing`. The patch rewrites the FIELD, but not `_userEdits[path].value` and not `.originalValue`:
  - the field and its ledger disagree;
  - a revert prints the old name.
  - It follows neither the town's rule (K2-3: the DM's words stay, the original follows) nor the power's (RUNG1B-F8 `rekeyUserEdit`: both homes move).
- **It leaves `NPC_NON_CASCADED_SURFACES` stale** (12 of 14 entries become false).
- **`interSettlementRelationships[].description` is not reached** (PLAUSIBLE: no birth carries it).
