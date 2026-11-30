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

## K6 AND K2-10 (CONFIRMED)
### K6, on the product's own road
The road is the persisted anonymous draft, `mergePersistedState`; 3 towns, each with its id and seed removed:
- **The tip:** the draft is adopted holding the derived id, the rename keeps it, and the next load's normalize keeps it.
  - Lines beyond the name: 0, 0 and 2.
  - The 2 are a "Patron deity" block that my raw before-page lacks and the normalized after-page has: a normalize difference, not a re-deal (PLAUSIBLE).
- **The base:** adopted id-less, re-identified after the rename: 39, 35 and 48 lines beyond the name.

### K2-10, through the real store (a draft, active town with an AI copy; 3 towns)
- **Two town renames back to back:** the copy ends at the last name (10 leaves), with no earlier name. The base loses both.
- **A town rename and a power rename together:** both land. The base loses the town's.
- **A person's rename by `renameNPC`:** the copy follows (2 of 2 towns where the rename applied). The base keeps the old name.

### A NOTE
`editSlice.js :: storedConfigFor`'s K2-11-amended block still says "The column is still preferred", and STATE.md says the same. Under K11 the record's `_config` comes first.

## (d) K5 AND K10 ON RENDERED PAGES (CONFIRMED: 162 born towns, base against tip, 0 render errors)
### The towns and the surfaces
- **The towns:** every non-ASCII-initial town (17), every town with a bracketed person (128, 3 of them shared with the 17), and 20 controls.
- **Per town:** the owner's page (every tab and disclosure), the shared page, the PDF's text and the Foundry files. The analyzer is `probes/analyze-d.mjs.txt`.

### The result
- **37 towns move:** all 17 K5 towns and 20 K10 towns (the tail's 8 + 12).
- **125 towns are unmoved**, the 20 controls among them.
- **Every moved line is explained:**
  - **K10, 77 pairs:** each line that comes is the line that went with the duplicated role taken out.
  - **K5, 667 lines on the 17 towns:**
    - 345 lines that come carry the town's name;
    - the other 232 lines that come are the headings and chips of the desk blocks that now print: "Rule and succession", "The shape of authority", "Crime and the hall", "The place", the ruler chip without "Contested";
    - the 90 lines that go are the unnamed fallbacks ("Debts run up in one house here ...", "Above everything else ...") and the coup chip.
- **0 unexplained lines.**
- **Doubled roles left on the rendered pages** (the regex `\(R\), R` and its near forms, every view of the 162 towns):
  - the base: 55 ("Itzel Hau (the alewife), the alewife, second of Free Elder Council, comes first.");
  - the tip: 0.

## (e) THE TIP's NAMED LIMITS (CONFIRMED unless marked)
- **K2-8 is WIDER than stated.**
  - The test: Hartstadt renamed "Vigil", then renamed "Quillmarsh". Every "Vigil" in the CAMPAIGN became "Quillmarsh": 16 leaves, the news and the pulse history.
  - That includes three OTHER towns' festival lines: "The Great Greening Vigil fell flat in Maghdale" and "Weißworth sets aside The Great Vigil".
  - The same happens with "Hollow" (Llanton) and "Landfall" (Brackenholt).
  - The shields omit traditions and festivals.
  - Introduced by K2-12. On the line, the campaign was never written. Sent as a STOPPER at 20:07 UTC.
- **The K2-8 class across the lived world** (`probes/e-sweep.test.js.txt`; at 61336001e, the baseline for the cure):
  - The test: every town T renamed to W then to "Quillmarsh" by the store, for 8 words W the other members' text holds. The measure counts leaves that differ from a direct T -> "Quillmarsh" rename.
  - All 128 (T, W) pairs move other leaves:
    - Vigil 16 per town; Hollow 4; Landfall 3; Greening 6; Feast 39; Guard 18; Founding 24;
    - Clock 616: the clock labels, "Smuggling Rise Quillmarsh advanced to stage 1/6".
  - Examples: "The Quillmarsh Procession came to nothing in Llanton"; "The Quillmarsh of the Founding was a triumph in Kleinhausen".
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

## THE STOPPER's CURE AT 783384680 (3cadf6f5a: `storedNamesOf`, every stored name shields), JUDGED (CONFIRMED, 21:15 UTC)
- **The gates:** the observed-shape gate exits 0; typechecks 167/167 and 1,113/1,113.
- **Births:** 1,800 of 1,800 identical to d41511438.
- **E1** (Vigil, Hollow, Landfall): the other towns' festival lines are unmoved.
- **The sweep** (16 towns x 8 words):
  - Vigil, Hollow, Landfall, Greening, Feast and Founding: 0 leaves moved outside the town's references (at 61336001e: all moved).
  - **Clock:** 616 per town (the engine's clock labels). This is the named limit's figure.
  - **Guard:** 18 per town. This is a POWER's printed form: Sanctacastra stores "Military/Guard", and the news prints "The Guard is pressing a challenge to the government". Inside the tail's count ("Guard" 320 of its 1,264), but the limit's sentence should say that printed forms of stored names fall under it, not only plain words.
- **The lived 16 and the born 30 + 30, every surface:** identical to 61336001e's results, so the walker over-shields nothing. The old name is left only in the event log; owed (A).

## (A)'s CURE AT d4a33ac51 (`renameTownInEventLog`): A SECOND STOPPER (CONFIRMED, 21:48 UTC; `probes/a-back.test.js.txt`)
The test: a canon town with a DM event, renamed by the store's own action. Towns: dp-town-60 Koltun and dp-city-30 Lagofundus.
- **A -> B -> A:** the chronicle reads "Merchant Guilds took power in Koltun by coup.", "Koltun is now known as Koltun." and "Morrowfen is now known as Koltun.".
- **A -> B -> C:** it reads "Koltun is now known as Ölbrück." and "Morrowfen is now known as Ölbrück.". That is two old names, each "now known as" the one town: it reads as two towns.
- **Where it prints:** the owner's Chronicle, the shared chronicle, the PDF and Foundry.
- **The cause:** every entry is rewritten, the earlier RENAME_SETTLEMENT records included; only the record this rename appends is spared.
- **The DM event's line is right** under today's name.
- Sent to the chair as a STOPPER.

## READY FOR THE NEXT TIP (21:58 UTC): TWO MORE PROBES, EACH TRIED AT d4a33ac51
- **`probes/a-back2.test.js.txt`** (`results/a-back2-d4a33ac51.jsonl`): (A) beyond the builder's two cases.
  - Case "mid": a second DM event under the middle name.
  - Case "contains": a new name that holds the old one ("Koltun" -> "Koltun Vale" -> "Koltun").
  - At d4a33ac51 both repeat the STOPPER. "mid" gives "Koltun is now known as Ölbrück." beside "Morrowfen is now known as Ölbrück.". "contains" gives "Koltun is now known as Koltun.".
  - Both DM lines are right under today's name.
- **`probes/c-reload.test.js.txt`** (`results/c-reload-d4a33ac51.jsonl`): (C/D) across a reload.
  - The library road is renamed by the real slice. The saved entry then goes through JSON and the load's own normalize (`lib/saves.js :: migrateSettlementShape` = `normalizeSettlement`, which keeps unknown keys: `{ ...settlement }`).
  - Then the tick and Apply Saved run, beside the same with no reload.
  - At d4a33ac51 there is no mark yet. The name survives the reload by the record's `config`/`_config`.
- **`probes/c-served.test.js.txt`** (`results/c-served-d4a33ac51.jsonl`): a third road for (c), a RENAMED town served and then imported by another account.
  - The source's library save is renamed by the real slice. Its record is served by the net-current SQL sanitizer (pglite). It is imported as `galleryImportMap.js` builds the entry.
  - At d4a33ac51 the importer's Apply Saved keeps the new name by the served `config.customName`, read from the row column.
  - The importer's decree tick is refused `no_seed`, as before.
  - The new tip's mark, as served and as imported, is read there.

## (A)'s SECOND CURE AT bb7bdcc65 HOLDS (CONFIRMED 22:24 UTC; the TIP is still owed)
The cure: `renameTownInEventLog` passes over every `type === 'RENAME_SETTLEMENT'` row.
- **a-back, 4 canon towns** (dp-town-60, dp-city-30, dp-village-52, golden-master-v3): 4/4 as ruled.
  - A>B>A leaves "A is now known as Morrowfen." and "Morrowfen is now known as A.".
  - A>B>C leaves "A is now known as Morrowfen." and "Morrowfen is now known as Ölbrück.".
  - The DM's line reads today's name: A after the rename back, Ölbrück after the rename on.
  - The coup line exists on 2 of the 4 towns; on the other two the event wrote no line.
- **a-back2**:
  - "mid": a second DM event under Morrowfen reads "... took power in Ölbrück by coup." after Morrowfen>Ölbrück. The first event does too.
  - "contains": Koltun>Koltun Vale>Koltun leaves "Koltun is now known as Koltun Vale." and "Koltun Vale is now known as Koltun.". The DM line is right at each step.
  - The save row's log equals the live log in every case.
- **BOTH NAMES** (the chair's question): outside the rename records no stored line holds an old name. The records read as one chain.
- **Also at bb7bdcc65:** the K12 patch is amended (d65c981ec). Its re-sweep is running: tip+patch and the tip alone.

## (E) THE AMENDED K12 PATCH (d65c981ec), JUDGED ON bb7bdcc65 + THE PATCH (CONFIRMED 22:33-22:44 UTC)
`git apply` is clean. Results are in `results/k12-sweep-bb7bdcc65.json`.
- **The sweep** (C and V, STEP=30, 60 towns, 539 people):
  - Patched: 0 people leave the old name, 539/539 rename back byte for byte, other names move 0.
  - Unpatched: 524/539 people leave the old name, 3,381 leaves. The held K12 is unchanged in the tree.
- **DM-edited homes** (49 towns, 174 homes: goal.short, secret.what, pressureSentence, prominentRelationship.phrasing):
  - Field, ledger value and original all moved: 174/174 each. Splits: 0, where the filed patch at 61336001e had 49/49 towns.
  - In the 4 homes whose engine sentence named the person, the original takes the new name.
- **Revert** (`probes/k12-revert.test.js.txt`, the ledger's own `revertUserEdit`): 174/174 print the engine's sentence under the new name. None holds the old name and none stays marked edited.
- **The patch's own files, each alone on the patched tree:**
  - npcRename 16/16;
  - crisisRenameCascade 9/9;
  - personRenameReachesSentences 4/4;
  - editCorpusRatchet: running.
- **THE EDITED-HOME RULE: THE PATCH TAKES THE POWER'S, THE TOWN TAKES K2-3** (CONFIRMED; `probes/k12-card.test.js.txt`, `probes/k12-other-edits.test.js.txt`, 2/2 towns each).
  - **The two rules:**
    - The patch moves the DM's own words: field and value, by `rekeyUserEdit` (the power's rule, RUNG1B-F8).
    - `townRename.js` keeps the DM's words on every edited home and moves only the original (K2-3 (A)).
  - **The patch's reach:** it does this on four editable paths only (goal.short, secret.what, pressureSentence, prominentRelationship.phrasing). The DM's words on the other registered editable paths that name the person keep the old name: another person's `personality`, `arrivalScene`, `history.founding.reason`.
  - **One card reads both names.** Li Yang's DM-edited goal and personality become "Odalric Venn wants the mine back." beside "Li Yang trusts nobody.".
  - **One edited line, two rules.** "Li Yang holds Qingan together." becomes "Odalric Venn holds Qingan together." under the person's rename. Under the town's rename it stays as typed.
  - **For the owner's yes:** either rule is coherent alone. The patch mixes them, and its own rule runs on 4 of the paths a DM can write.

## (C)/(D) THE OWNER's MARK AT 1aa5d9204 (77db459ac + 1aa5d9204), CONFIRMED 22:49 UTC (the TIP and its rung still owed)
- **The code:**
  - The mark is `nameSetByOwner: <the new name>`. Its one writer is `townRename.js :: renameTownInRecord`.
  - `configWithOwnerName` carries it only while it equals `name`.
  - It is read by `editSlice.js :: storedConfigFor` and by `settlements/helpers.js :: applySavedConfigOf`. `SettlementsPanel.jsx :: onLoad` now calls the latter.
- **c-regen, 6 towns** (`results/c-regen-1aa5d9204.jsonl`):
  - Never renamed: the born tick's hash equals the base's on 6/6 (08169a1ddf, 84e13d1b19, a54ae8f7c7, f76e2fb2f8, 9e8b440110, 5806c14a6c). No name is written into config/_config on the 3 generated towns.
  - Apply Saved after the tick draws fresh, as on the base (Langmark, Qaryahhaven, Qaryahhaven). At 61336001e it wrote the born name.
  - Renamed, library road: the tick, Apply Saved (the detail's copy) and Apply Saved (the store's row) all keep the new name, 6/6.
  - Renamed, map import: Apply Saved keeps the new name (D cured, 6/6). The tick is refused `no_seed`, as at base.
- **c-ticks** (`probes/c-ticks.test.js.txt`): three decree ticks in a row on a renamed town. The name, the mark (live and row) and Apply Saved hold after each tick, 2/2. A never-renamed town gets no mark and no written name, and Apply Saved draws fresh after each tick.
- **c-reload:** after JSON and the load's normalize the mark is still there, and the tick and Apply Saved keep the name (6/6).
- **c-served:** the source's mark is written, but the served record carries NO mark. The code says this is the public top-level allowlist and its SQL twin, and the pglite sanitizer confirms it. The importer's Apply Saved still keeps the new name through the served `config.customName` (K2-11's write); its tick is `no_seed`.
- **editCorpusRatchet on the patched tree** (full log, 23:00 UTC): 3 failed | 5 passed (8).
  - The reds are A3, A4 and A7. Their failing assertions are byte-identical to the base's d41511438 block (`results/editCorpusRatchet-k12patched-bb7bdcc65.block`).
  - These are the line's reds, so the patch adds none. Its rewritten [21, 14] -> [21, 2] passes.

## e72bc7aae (the register's rung 47, acts 1-2; the gallery scrub of the mark, d82d4aa34): JUDGING, 23:07 UTC onward
- **Gates:** observed-shape exit 0; typecheck:ratchet 167/167; domain:strict 1,113/1,113. tests/lint each alone is running.
- **(A):** a-back 4/4 and a-back2 4/4, as at bb7bdcc65 (`results/a-back*-e72bc7aae.jsonl`).
- **(C)/(D):**
  - c-regen 6/6: the born ticks' hashes equal the base's, and the library and map-import roads keep the name.
  - c-ticks 6/6: three ticks in a row. Never-renamed towns get no mark and Apply Saved behaves as at base.
  - c-reload 6/6; c-served 6/6, with no mark served by the public sanitizer.
- **The mark on the DM-full road** (`probes/c-dmfull.test.js.txt`; the net-current `_gallery_dm_full_json`, get_gallery_dossier's projection when gallery_share_dm, in pglite):
  - At 1aa5d9204 the share serves the mark and the import keeps it.
  - At e72bc7aae the share still serves it (its value is the printed name), and the import drops it, 2/2.
  - The public sanitizer never serves it. The map read (get_gallery_map, 088) is public-only.
- **K2-8's shield** (e-sweep, 8 words x 16 towns): identical to 783384680, where the chair accepted it. 6 words move 0 leaves; Clock moves 616 per town and Guard 18 per town (the amended limit).
- **e-limits:** identical to 783384680.
- **K2-10** (k210): identical to 61336001e.
- **The page probes at e72bc7aae** (`results/a-store-e72bc7aae-summary.jsonl`):
  - **Born, C:** 30 towns, 15 canon, the coup applied on 8. Old-name lines printed: the rename's own record 90 times (6 pages x 15); DM-event lines 0, where 783384680 had 48; others 0.
  - **Born, V:** the same at 90/0/0, where 783384680 had 60 DM-event lines.
  - **Lived, 16 towns:** the record 96, others 0. The stored old name is the rename record (targetId, narrativeSummary) and the DM-named town's own column (a named limit).
  - **All three:** other rows 0, other names 0, render errors 0. Rename back is byte for byte save the named homes, now including the mark (`backMark`, named in townRename.js's header).
  - **BOTH NAMES (the chair's question), answered on every page:** no. Outside the rename records no page prints the old name.
- **K12 at e72bc7aae** (the same patch; `results/k12-sweep-e72bc7aae.json`): identical to bb7bdcc65.
  - Patched: 0 left, back 539/539, edited 174/174 with no split.
  - Unpatched: 524/539 left.
- **lint each-alone OFFERED ON zzreader:** `tests/lint/chainPrintSites.walker.test.js` was red at e72bc7aae ("expected [ 'zzreader' ] to deeply equal []"). It is MY probe directory at the worktree root, a reader's artefact: the same file at e72bc7aae in a clean worktree passes 6/6.
  - From here on, lint each-alone runs in CLEAN worktrees (wt-clean, wt-clean2; no zzreader).

## 67bca37e7 (the lighting census by its own door; docs; src unchanged since e72bc7aae): GATES AND BIRTHS, CONFIRMED 23:46-00:09 UTC
- **Gates:**
  - observed-shape exit 0;
  - typecheck:ratchet 167/167;
  - domain:strict 1,113/1,113;
  - tests/lint each alone in two clean worktrees: 228/231. The 3 reds are proseComposed.walker, proseCorpusBytes and siteCoherenceRatchet, their failing assertions identical to d41511438's (`results/lint-67bca37e7-*.block`). ledgerCitationIntegrity is 10/10.
  - `results/lint-each-alone-67bca37e7.tsv`.
- **Births:** C and V, 1,800/1,800 byte-identical to d41511438 (`results/births-67bca37e7.jsonl`).
- **(b) before the load:** on the lived town Hartstadt, B1-B4 are identical to 61336001e. Earlier names hold 0 leaves in memory and in the local cache, and the final name holds 580 (`results/b-beforeload-67bca37e7.jsonl`).
- **Carried by the diff:**
  - Since 61336001e the src diff is SettlementsPanel.onLoad, settlements/helpers.js, townRename.js, importScrub.js, editSlice.js, the two gallery imports and settlementRenameHelpers.js.
  - No view code moved and the births are identical, so (d)'s pages (K5/K10) carry from 61336001e.
  - K6's id line is unchanged in renameTownInRecord.
- **PLAUSIBLE (read):** a table-authored chronicle line is always typed `TABLE_INCIDENT` (tableLedger.js, pendingEditIntents.js), so none can fall under the `RENAME_SETTLEMENT` exemption.
- **K6 at 67bca37e7** (the draft road, `results/k6-draft-road-67bca37e7.jsonl`): identical to 61336001e's filed measure, with the same adopted ids. CONFIRMED.

## THE TIP: "TIP? 124c fa8aca216" (the chair relayed it at 00:34 UTC on 2026-11-30): JUDGED, 00:36 UTC
- **What fa8aca216 is:** DOCS ONLY over 67bca37e7 (`git diff 67bca37e7 fa8aca216 -- . ':(exclude)docs'` is empty): TIP-124c.md, STATE.md and two lint records.
  - The code and registers are 67bca37e7's, judged above (gates, births, (b), K6); the probes at e72bc7aae run the same src.
- **The TIP's named limits, against my runs:**
  - The shield's limit: Clock 616 and Guard move, identical to the sweep accepted at 783384680.
  - K2-12's left campaign: 580 leaves, the same count as (b)'s campaign. The failed load and its repair, and the content preview: e-limits, identical.
  - K11 struck: the map-import tick is refused no_seed at base and tip (c-regen).
  - The mark: no public road (c-served); it survives a reload (c-reload); the DM-full share carries it and the gallery import scrubs it (c-dmfull).
  - The gates: 228/231 with the same three reds.
- **PLAUSIBLE (not re-run by me):**
  - the TIP's population counts (1,264 bare words in 18,608 leaves; K2-8's 4,159 of 5,898);
  - the mark through the account export and import;
  - the other property reds it names (dmLayerGoldenIsolation A7, dossierProseManifest), said red on the base too.
- **Rung 47's false `why` sentence** is named in the TIP for a later instrument seat, by the chair's word. It is not a reader finding.

### THE FINAL, AS SENT
READER 124c FINAL (00:36 UTC): 124c at fa8aca216 (code and registers at 67bca37e7) STANDS. Notes: lane/reader-124c-2026-11-29 (this file), docs/chair/2026-11-29/reader-124c/NOTES.md. My runs, the real store; base d41511438.

HOLDS (CONFIRMED):
- Gates at 67bca37e7: observed-shape exit 0; typechecks 167/167, 1,113/1,113; tests/lint each alone 228/231 in clean worktrees, the three reds' assertions identical to the base's. Births 1,800/1,800 byte-identical.
- (A): A>B>A leaves "Koltun is now known as Morrowfen." and "Morrowfen is now known as Koltun."; A>B>C a chain; a second DM event, and a name holding the old (Koltun Vale and back): 4/4 each.
- BOTH NAMES: no. On 60 born and 16 lived towns the old name prints only in the rename record (C 90, V 90, lived 96 lines; DM lines 0, were 48 and 60 at 783384680; others 0), on every page (owner's, shared, campaign, PDF, Foundry).
- (a) other rows and planted names unmoved; rename back byte for byte save the named homes (id, both config homes, the mark).
- K2-8's shield: identical to 783384680 (6 of 8 words 0; Clock 616, Guard 18 per town, the amended limit).
- (b) four orders before the load: earlier names 0 leaves, in memory and cache.
- (C/D): never-renamed ticks byte-identical to the base (6/6), Apply Saved as there; renamed towns keep the name on the library and map-import roads (6/6), across three ticks and a reload; the public sanitizer serves no mark; the DM-full share serves it and both gallery imports drop it (at 1aa5d9204 the import kept it). No third config road.
- K2-10, K6's draft road, (e)'s limits and the TIP's (580 left-campaign leaves; the preview; K11 struck): as run. Its counts I did not re-run (1,264; 4,159): PLAUSIBLE. (d)'s pages carry: no view code moved, births identical (PLAUSIBLE, by diff).
- (g) as reported: 06e333035's -47; 6c270dcfb's `veiled` a dead binding.
NOTE: e72bc7aae's chainPrintSites red was my probe directory; clean, 6/6.

K12 (the amended patch on the tip): applies clean; 60 towns, 539 people: 0 left, back 539/539, others 0; DM-edited homes move field, value and original together (174/174), a revert prints the new name (174/174); its files green save the ratchet's three line reds, byte-identical to the base. Sound in what it claims; one choice is the owner's: it takes the power's rule (RUNG1B-F8: the DM's own words move) where the town's rename keeps them (K2-3), and on four editable paths only. So one card reads "Odalric Venn wants the mine back." beside the DM's "Li Yang trusts nobody." (2/2), and one edited line follows a person's rename but not the town's. Either rule alone is coherent; the patch mixes them.

NOT CHECKED: the whole suite; laid-out PDF bytes and the Foundry zip (read: the PDF tree's text, the module files); cloud rows; the map canvas, RealmInspector, the campaign PDF (leaf counts only); a rename during an advance; two people of one name; a lifecycle "New X" after an owner's rename (the DM-full share would then serve a former name: PLAUSIBLE).
