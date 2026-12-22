/**
 * Fail-closed baseline envelopes for the observed-shape ratchet.
 *
 * The baseline is an executable governance input, not a bag of ceilings.  A
 * malformed row, missing migration genesis, disabled sentinel, or unbound scan
 * path must stop the gate before the expensive producer corpus executes.
 *
 * ── ⭐⭐ EIGHT IDENTITY DEFINITIONS LIVE HERE, AND ONLY ONE IS THE AUTHORITY ──
 *
 * `BASELINE_SCHEMA` is **49**: schema 48's tagged numeric heuristic-leaf envelope, tag law and roster UNCHANGED, re-governed to
 * THE TEXT CLEANER'S LOCKFILE BUMP (DIAL 1, 2026-12-22): 381a4a9d95 moves dompurify 3.4.17 -> 3.5.1 in `package-lock.json`
 * alone, `package.json` byte-identical; the lockfile is a DELIBERATE detector source, so only a migration binds its bytes. Nothing
 * is declared. THE REGISTER HAS NOT FOLLOWED THE TREE SINCE 96a8664b8b (2026-12-05), so the rung also meets the reads that landed
 * since then; each is decided in act 2's review and none here. Its full rationale lives beside `TEXT_CLEANER_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_CLOSE_MERGE_BASELINE_SCHEMA` is **48**: schema 47's tagged numeric heuristic-leaf envelope, tag law, roster and bank (85/58) UNCHANGED,
 * re-governed to THE CLOSE (the fourteenth chair's START-CLOSE, 2026-12-02: master 8faa616da merged into the working line).
 * Two causes, one rung: (1) THE `ws` ADVISORY LOCKFILE BUMP master carried (#77, its own schema-29 rung on master's register):
 * `package-lock.json` moves ws 8.21.0 -> 8.23.1 (GHSA-37g9-w4hg-h9qr), `package.json` byte-identical; the lockfile is a
 * DELIBERATE detector source, so only a migration binds its bytes; (2) master's ledger-leak cure moved TWO rows of the
 * scanned galleryVeil.js, both admitted by cause and no other row: `fields on institution` 1 -> 2 (unit 6, LL-7: a second
 * read of the institution card kind's own descriptor, `instKind.fields`, the cause of the row already frozen) and
 * `idOf on institution` 10 -> 9 (6g: the re-check `instKind.idOf(i)` at the removal replaced by the records decided once,
 * a lawful shrink). Nothing declared. Its full rationale lives beside `CLOSE_MERGE_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_RENAME_TAIL_BASELINE_SCHEMA` is **47**: schema 46's tagged numeric heuristic-leaf envelope and tag law UNCHANGED, re-governed to
 * THE RENAME TAIL's TWO SAVE-TIME WRITERS (point 124c; the twelfth chair's rulings of 21:28 and 21:33 UTC on 2026-11-29): TWO
 * declarations of the save-time-writer class, `nameSetByOwner on settlement` (writer townRename.js :: renameTownInRecord, the
 * owner's rename mark) and `type on eventLog` (writer store/settlementRenameHelpers.js, the canon chronicle's flavor rows,
 * the rename's own record among them); the corpus never renames and never commits a flavor row. The roster 17 -> 19, the
 * bank 79/53 -> 85/58: the two new rows (src/domain/townRename.js x1 each) and the identity's three ordinary rows
 * (NarrativeArchivePanel.jsx x1, dossier/chronicleFeed.js x2, events/mutate.js x1) admitted TAGGED; nothing else moves. Its
 * full rationale lives beside `RENAME_TAIL_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_FORTUNE_MERITS_BASELINE_SCHEMA` is **46**: schema 45's tagged numeric heuristic-leaf envelope and tag law UNCHANGED, re-governed to
 * THE FORTUNE MERITS WRITER'S ADMISSION (the chair's ruling of 22:18 UTC 2026-11-20 on the fortune lane; FORTUNE U5a-CURE item 2, route B):
 * ONE declaration of the conditional-generator-branch class, `merits on breakdown` (writer fortune/fortuneMerits.js,
 * which writes the key only under the fortune law, `_fortuneLawVersion: 2`, which the corpus's CONFIGS never carry);
 * the roster 16 -> 17, the bank 78/52 -> 79/53, and its one row (src/domain/fortune/fortuneMerits.js x1) admitted
 * TAGGED; nothing else moves. Its full rationale lives beside `FORTUNE_MERITS_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_LAST_CLOSE_BASELINE_SCHEMA` is **45**: schema 44's tagged numeric heuristic-leaf envelope, tag law, roster and bank (78/52)
 * UNCHANGED, re-governed to THE LAST CLOSE (the chair's ruling CL26 of 2026-11-18, carried from the first close; the owner's word "Yes to both", 2026-11-18 about 19:07 UTC): the rounds' eleven new reads since the
 * register was last frozen (e56e112e2) ADMITTED BY CAUSE, each with its class in the instrument's vocabulary and its
 * landing; nothing declared, nothing gone. Its full rationale lives beside `LAST_CLOSE_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_FINAL_PASS_BASELINE_SCHEMA` is **44**: schema 43's tagged numeric heuristic-leaf envelope, tag law, roster and bank (78/52)
 * UNCHANGED, re-governed to THE CLOSE'S FINAL PASS (the chair's ruling OR2 of 2026-11-15, its law carried to the FINAL PASS at f76fe38fd): one lawful shrink and one row recorded as uncured
 * instrument erosion. Its full rationale lives beside `FINAL_PASS_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_CLOSE_ROUND_BASELINE_SCHEMA` is **43**: schema 42's tagged numeric heuristic-leaf envelope, tag law, roster and bank (78/52)
 * UNCHANGED, re-governed to THE CLOSE OF THE ROUND OF 2026-11-14/15 (the chair's ruling OR2 of 2026-11-15; the
 * chair's record 456): ONE rung, the round's causes, every moved row with one — the lawful shrinks retire with
 * cause, the rows the detector lost while their reads still stand are recorded as UNCURED INSTRUMENT EROSION, and
 * the round's new reads are admitted by cause with class and lane. Its full rationale lives beside
 * `CLOSE_ROUND_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_AGREE_TIER_SEED_BASELINE_SCHEMA` is **42**: schema 41's tagged numeric heuristic-leaf envelope, tag law, roster and bank (78/52)
 * UNCHANGED, re-governed to THE AGREEMENT LANE'S TIER SEED (STYLE-2-MERGE point 47, COHERENCE-AGREE; the chair's
 * ruling on STOP 47a, 2026-11-13): ONE rung, ONE cause — the agreement lane's generation moved the tier seed's
 * town out of the overlap, so producer 2b's seed is re-searched by its own rule (osr-tier-14 -> osr-tier-19) in the
 * corpus builder, a detector source. Its full rationale lives beside `AGREE_TIER_SEED_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_PLAYED_WORLDS_BASELINE_SCHEMA` is **41**: schema 40's tagged numeric heuristic-leaf envelope, tag law and corpus
 * definition UNCHANGED, re-governed to THE PLAYED-WORLDS WRITER'S ADMISSION (STYLE-2-MERGE closing act 5, the
 * chair's FINAL RULING of 2026-11-09 21:2x: "a TRUE schema change, admitted by the ONE rung at the final tip"):
 * ONE rung, ONE cause — a NEW writer class, `played-worlds-writer` ("a writer that runs only in campaign time
 * and is dormant in the birth corpus"), and its FIRST declaration, `outcome on outcome` (writer
 * `src/domain/worldPulse/convergence.js`, the minted proposal record behind interventionActive), the writer
 * behind `src/domain/display/newsBody.js :: itemSettlementIds`. The roster 15 -> 16, the bank 77/51 -> 78/52,
 * and the one row (newsBody.js x1, admitted ordinary at 40) TAGGED; nothing else moves. Its full rationale
 * lives beside `PLAYED_WORLDS_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_PUBLIC_PROSE_BASELINE_SCHEMA` is **40**: schema 39's tagged numeric heuristic-leaf envelope, tag law and corpus
 * definition UNCHANGED, re-governed to THE PUBLIC PROSE WRITER'S ADMISSION (lane SW-B7b PROJECTION, the
 * chair's grant of 2026-11-09 13:5x, STYLE-RULINGS-2 B10(a)): ONE rung, ONE cause, ONE declaration of the
 * save-time-writer class, `publicProse on settlement` (writer `src/lib/saves.js`, the cloud row builder
 * that stamps the public prose projection; the corpus executes generation and never the save path). The
 * roster 14 -> 15, the bank 76/50 -> 77/51, and the one new row (src/domain/display/publicProse.js x1)
 * admitted TAGGED (RETIRED). Its full rationale lives beside `PUBLIC_PROSE_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_TRAIN_CAR4_BASELINE_SCHEMA` is **39**: schema 38's tagged numeric heuristic-leaf envelope, tag law, roster and
 * corpus definition UNCHANGED, re-governed to MERGE-TRAIN AT THE ALLEGIANCE-CAR4 MERGE (824a8ce2f; the
 * chair's ruling of 2026-11-09): ONE rung, TWO causes, every moved row with exactly one and its class.
 * Cause 1, the goals rebuilt (03ff59084, A9): 7 rows ADMITTED (class I, `… on intent` at envoyEncounter.js),
 * 4 retired by repair (class R, npcGenerator.js's retired goal draw, `_government` 3 -> 1) and 16 GONE as
 * UNCURED INSTRUMENT EROSION (class E, recorded as such, not a repair: warSeatBooks.js `on facets`,
 * drawDeclared.js / factVocabulary.js `on merchant`). Cause 2, the structural fingerprint re-based
 * (0a18ff311): 1 row ADMITTED (class I, `family on intent`). Nothing is declared; the bank holds at 76/50
 * (RETIRED). Its full rationale lives beside `TRAIN_CAR4_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_TRAIN_CAR3_BASELINE_SCHEMA` is **38**: schema 37's tagged numeric heuristic-leaf envelope, tag law, roster and
 * corpus definition UNCHANGED, re-governed to MERGE-TRAIN AT THE ALLEGIANCE-CAR3 MERGE (c6ded8e3a; the
 * chair's ruling of 2026-11-09): ONE rung, TWO causes, every moved row with exactly one. Cause 1, the dial
 * e9070d614 (ALLEGIANCE_TUNING.organizedCrime 0.10 -> 0.05, the corpus's year re-dealt; CONFIRMED by a
 * single-revert scan of the merged tip): 13 rows ADMITTED (`nearbyResourcesState on config`,
 * `resourceHistory on settlement`, the rows rung 37 retired) and 5 GONE (pulse reads whose writers the
 * re-dealt year reaches). Cause 2, the bought watch a63effa93 (the read moved behind isOustedNpc): 1 GONE,
 * `ousted on npcs` at corruption.js. Nothing is declared; the bank holds at 76/50 (RETIRED). Its full rationale
 * lives beside `TRAIN_CAR3_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_TRAIN_CAR2_BASELINE_SCHEMA` is **37**: schema 36's tagged numeric heuristic-leaf envelope, tag law, roster and
 * corpus definition UNCHANGED, re-governed to MERGE-TRAIN AT THE ALLEGIANCE-CAR2 MERGE (f51058995; the
 * chair's ruling of 2026-11-09): ONE rung, ONE cause. The car's own rung 36 (the guild's push, bbb1a4abc,
 * A3: castPowers.js weights hidden agents in the rank deal, so the corpus's year re-deals) is re-minted
 * here: 13 rows GONE (`nearbyResourcesState on config`, `resourceHistory on settlement` — the re-dealt year
 * reaches their writers again); nothing new, nothing declared, the bank holds at 76/50 (RETIRED). Its full rationale
 * lives beside `TRAIN_CAR2_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_TRAIN_CAR1_BASELINE_SCHEMA` is **36**: schema 35's tagged numeric heuristic-leaf envelope, tag law, roster and
 * corpus definition UNCHANGED, re-governed to MERGE-TRAIN AT THE ALLEGIANCE-CAR1 MERGE (e5f88930b; the
 * chair's ruling of 2026-11-09, the public-veil option-B idiom): ONE rung, TWO causes, every moved row with
 * exactly one. The car minted three rungs after schema 32: its 33 IS the veil merge this line already
 * minted as 35 and is NOT re-minted; its 34 and 35 are re-minted here as one. Cause 1, the hidden
 * allegiance (5902f1a4a, the car's rung 34): 11 rows ADMITTED (the allegiance's sub-fields read on the
 * allegiance; the retired mark's readers), 17 GONE (the same sub-fields on corruptTies; the year over the
 * new cast), 1 INCREASED (`migrationReports on settlement`, 2 -> 4). Cause 2, the J-19 cure (d131ab158,
 * the car's rung 35: the corpus's year re-dealt): 13 rows ADMITTED (`nearbyResourcesState on config`,
 * `resourceHistory on settlement`). Nothing is declared; the bank holds at 76/50 (RETIRED). Its full rationale lives
 * beside `TRAIN_CAR1_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_WAVE_VEIL_BASELINE_SCHEMA` is **35**: schema 34's tagged numeric heuristic-leaf envelope, tag law and roster,
 * re-governed to MERGE-WAVE AT THE FIX-PUBLIC-VEIL MERGE (7e65c7bec; the chair's ruling of 2026-11-08,
 * option B): ONE rung, TWO causes, every row with exactly one. Cause 1, the corpus definition gains
 * producer 1b′ (the infiltrated topology, the veil lane's own rung 32), which moves no row (measured
 * NEW 0 · GONE 0 on the lane). Cause 2, the veiled re-deal (the veil lane's rung 33): 4 rows ADMITTED
 * (`covert on impairments`), 13 GONE (the re-dealt year now observes nearbyResourcesState and
 * resourceHistory). Nothing is declared; the bank holds at 76/50 (RETIRED). Its full rationale lives beside
 * `WAVE_VEIL_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_WAVE_FOOD_BASELINE_SCHEMA` is **34**: schema 33's tagged numeric heuristic-leaf envelope, tag law, roster
 * and corpus definition UNCHANGED, re-governed to MERGE-WAVE AT THE FIX-FOOD-ISOLATION MERGE (c6e8a4ad6;
 * the chair's ruling of 2026-11-08: one rung per cause): ONE new row ADMITTED with attribution by cause —
 * `nearbyResourcesState on config` at src/generators/foodGenerator.js, the land arithmetic's depletion arm, foodGenerator's own
 * existing read newly observed on the isolation receipt's call path (the lane's §S4). Nothing goes,
 * nothing is declared and the bank holds at 76/50. Its full rationale lives beside
 * `WAVE_FOOD_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_WAVE_W2_BASELINE_SCHEMA` is **33**: schema 32's tagged numeric heuristic-leaf envelope, tag law, roster
 * and corpus definition UNCHANGED, re-governed to MERGE-WAVE AT THE W2 DEF MERGE (82a4e2856; the
 * chair's ruling of 2026-11-08: one rung per cause): ONE new row ADMITTED with attribution by cause —
 * `direction on stress` at src/domain/migrationDirection.js, whose receiver the W2 DEF composition
 * grounds to the `stress` shape (its DS-DEF-3/-8 desks read settlement.stress entries inline); the
 * writer is W0-1's draw (343bd4eec) and no corpus seed draws a mass migration. Nothing goes, nothing
 * is declared and the bank holds at 76/50. Its full rationale lives beside `WAVE_W2_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_CAR_MERGE_BASELINE_SCHEMA` is **32**: schema 31's tagged numeric heuristic-leaf envelope, tag law, roster
 * and corpus definition UNCHANGED, re-governed to MERGE-CAR: the people car merged into the
 * integration branch over the rung-2 landing (the chair's brief, 2026-11-08: "the car's genesis at
 * schema 31 STANDS; the integration side's schema-30 reads — R2's census readers — admitted at a new
 * rung by cause, none declared"). 15 new rows ADMITTED with attribution by cause, 12 go; nothing is
 * declared and the bank is 76/50 (the census readers' `stresses on settlement` erosion). Its full
 * rationale lives beside `CAR_MERGE_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_PEOPLE_LANDING_BASELINE_SCHEMA` is **31**: schema 30's tagged numeric heuristic-leaf envelope, tag law, roster
 * and corpus definition UNCHANGED, re-governed to THE PEOPLE CAR'S LANDING (the owner's charter, ODQ
 * §934.105; lanes 2-5B merged, the landing seat PEOPLE-LAND, 2026-11-07): the NPC grouping
 * `settlement.factions` and the per-NPC faction fields leave the record at the v2 boundary (M-2, M-7).
 * A NEW GENESIS: MERGE-234's textually merged schema-30 register (c7d552370) fails the history
 * walk, so the rung is cut from a restored consistent schema-30 predecessor (8dd30106b's bytes).
 * Every new row is ADMITTED WITH ATTRIBUTION by lane cause (the schema-24 posture); the migration's
 * v1 reads are one review class; nothing is declared and the bank holds at 77/51. Its full rationale
 * lives beside `PEOPLE_LANDING_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_PEOPLE_CAST_BASELINE_SCHEMA` is **30**: schema 29's tagged numeric heuristic-leaf envelope, tag law, roster
 * and corpus definition UNCHANGED, re-governed to THE PEOPLE CAR'S CAST (the owner's charter, ODQ
 * §934.105; lane PEOPLE-1 CAST, 2026-11-07): one face per face-bearing house with house-keyed ids,
 * `institution`, `title`, `memberships` and a rank-placed `importance`; the named roster and the
 * rung stamps retired from birth. The corpus's year over the new cast fires different simulation
 * branches, so 19 ordinary rows are admitted with attribution and 0 go (the schema-24
 * shape); nothing is declared and the bank holds at 77/51. Its full rationale lives beside
 * `PEOPLE_CAST_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_MIGRATION_DIRECTION_BASELINE_SCHEMA` is **29**: schema 28's tagged numeric heuristic-leaf envelope, tag law, corpus
 * and register, re-governed to THE MIGRATION-DIRECTION DECLARATION (the chair's ruling of
 * 2026-11-07 03:55 UTC, ODQ §934.105, on lane WIRING-W0). R-W7 (e) declared a mass migration's
 * direction once, on `stress[].direction`, and projects it onto the resolved config in
 * `generators/steps/stressConfirmPass.js`; the one guarded read of that projection
 * (`src/domain/migrationDirection.js`) has no observed writer because no corpus world draws a
 * `mass_migration`. ONE declaration of the fifth class (`migrationDirection on config`), the
 * roster 13 -> 14, the bank 76/50 -> 77/51; the one new row is admitted tagged and nothing else
 * moves. Its full rationale lives beside `MIGRATION_DIRECTION_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_TIER_COVERAGE_BASELINE_SCHEMA` is **28**: schema 27's tagged numeric heuristic-leaf envelope, tag law,
 * thirteen-identity roster and register ALL UNCHANGED, re-governed to THE TIER-CHANGE COVERAGE
 * PASS (the chair's corpus-coverage ruling of 2026-11-06 on LANDING-8's record, the militia
 * precedent). LANDING-7 lane B's R-B1 (2168ffdba) made the promotion window read the next tier's
 * stamp cut, so producer 2's pulse — whose populations never move within twelve intervals — no
 * longer mints the town -> city candidate that was the corpus's only observation of `tierChange`
 * and of `fromTier`/`toTier`/`direction` on `proposalPayload`: seven reader identities read as
 * findings while every reader still stands. The corpus builder gains producer 2b (its own
 * one-save pulse over `osr-tier-14`, a town generated over the city cut; a bounded view of its
 * tier candidates, roots only), which restores the observation; the live scan then reproduces the
 * schema-27 register. The builder is a detector source, so only a migration binds its new bytes.
 * Its full rationale lives beside `TIER_COVERAGE_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_WINDOW_RUNG1_BASELINE_SCHEMA` is **27**: schema 26's tagged numeric heuristic-leaf envelope and tag law,
 * re-governed to THE RUNG-1 WINDOW (the chair's rulings on lane LANDING-2b's STOP, 2026-11-04):
 * the window the landing lands — the CRISIS car and the rung-1 fix lanes. Four things move at
 * once. The crisis car's derived `cast` on every stress entry dropped `stressors` off its three
 * proposal-clone siblings (28/35 = 0.8000 -> 28/36 = 0.7778), so the shape-family theta goes
 * 0.80 -> 0.76, the narrowest value that restores exactly that family. The window's generation
 * lanes left the corpus no Underground network (the one carrier of `facets`) and no short pulse
 * settlement (half of `issues`), so the corpus builder gains a TOPOLOGY pass (producer 1d, roots
 * only) that brings both shapes back and creates nothing new. The crisis cast's temporary person
 * is DECLARED — `temporary`, `temporaryKind`, `crisisIds on npcs`, the roster 10 -> 13. And the
 * window's other new and grown rows are ADMITTED as ordinary debt under attributed review notes.
 * Its full rationale lives beside `WINDOW_RUNG1_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_FED_WORLD_BASELINE_SCHEMA` is **26**: schema 25's tagged numeric heuristic-leaf envelope, tag law and
 * ten-identity roster UNCHANGED, re-governed to THE FED WORLD (the chair's ruling (i) on lane
 * OSR-RUNG's STOP, 2026-11-03, ODQ §934.104). FOOD-1 (b2aa5f5fa) and FOOD-2 (a7f13fef4) made the
 * corpus's sample worlds feed themselves, and two things followed. The `issues` shape thinned
 * from 186 rows to 30, under `MIN_ROWS`, so the detector stopped judging it; the corpus builder
 * gains a famine TOPOLOGY pass (roots only, the schema-17 shape) that brings it back to 49 rows
 * and creates nothing new. And the main pulse stopped reaching tier drift, depletion and
 * `resourceHistory`, so 22 reads in 17 files lost the shapes that resolved them; every stimulus
 * that reaches those writers re-deals 13–197 rows and still misses `outcome.tierChange`, so the
 * rows are ADMITTED as ordinary debt under the review's notes (the schema-24 shape), for an
 * engine lane to cure. Four rows go and two shrink in the same reconciliation. Its full rationale
 * lives beside `FED_WORLD_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_ADVISORY_LOCKFILE_BASELINE_SCHEMA` is **25**: schema 24's tagged numeric heuristic-leaf envelope, tag law,
 * ten-identity roster and register ALL UNCHANGED, re-governed to THE 2026-10 ADVISORY
 * LOCKFILE BUMP (the chair's ruling of 2026-10-23 on the fix lane's STOP, under the
 * schema-13 precedent — TE-MINT-1, ODQ §783.3/§821/§825). `npm audit --audit-level=high
 * --omit=dev` turned CI's `Gate / validation` red on advisories published after master's
 * last green run — `dompurify` <= 3.4.16 (critical: GHSA-55q2-fjhq-7xh7 and four related
 * XSS advisories) and `fflate` 0.8.0–0.8.2 (moderate: GHSA-px8p-9vwx-vf98) — so
 * `package-lock.json` moves dompurify 3.4.12 -> 3.4.17 and fflate 0.8.2 -> 0.8.3 (version,
 * resolved, integrity; nothing else) while `package.json` stays BYTE-IDENTICAL. The lockfile
 * is a DELIBERATE detector source, because a dependency bump can move the parser the scan
 * runs on, so the shrink-only `--write` refuses it by design and only a migration can bind
 * its new bytes. Like 13, nothing the scanner FINDS may move at such a rung. Its full
 * rationale lives beside `ADVISORY_LOCKFILE_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_CORPUS_REDEAL_BASELINE_SCHEMA` is **24**: schema 23's tagged numeric heuristic-leaf
 * envelope, tag law and ten-identity roster UNCHANGED, re-governed to a register that ADMITS THE URBAN BAND'S
 * CORPUS RE-DEAL (ODQ §934.86 and its addendum 2). The same-seed shift re-dealt the AO-0
 * corpus's year, so the heuristic now OBSERVES shapes it bound differently before — the
 * institution-flags `inst`, the undercity's `facets`, a partial `originContext` — and 53 rows
 * of reads land against them: name collisions with same-named records and keys written only
 * on branches this year does not reach. They are ADMITTED as ordinary debt under the
 * migration review's per-row notes; nothing is declared, so the roster and the bank (69/45)
 * hold. One row shrinks. Its full rationale lives beside `CORPUS_REDEAL_TARGET_SCHEMA` in
 * `migrate-observed-shape-readers.mjs`.
 *
 * `RETIRED_EDIT_MODE_READERS_BASELINE_SCHEMA` is **23**: schema 22's tagged numeric heuristic-leaf envelope
 * re-governed to a register that ADMITS THE EDIT MODE'S SAVE-TIME READERS. Four rows
 * land at two identities the GENERATION corpus can never observe a writer for —
 * `kind on settlement`, the phantom counterparty's discriminant, minted by
 * `mintPhantom` onto the record that IS the save blob; and `decrees on settlement`,
 * the decree registry, assigned by `commitRegistry` in the store — and BOTH are
 * DECLARED, which makes it the first rung since 11 to grow the roster and the first
 * ever to grow it by two. Declaring by IDENTITY also tags the one ordinary
 * `decrees on settlement` row the estate already carried, so the bank goes 61/40 to
 * 69/45 over a roster of ten. Its full rationale lives beside
 * `EDIT_MODE_READERS_TARGET_SCHEMA` in `migrate-observed-shape-readers.mjs`.
 *
 * ⚠ THIS SENTENCE NAMED **15** THROUGH EIGHT RUNGS, which is the stale-twin class the
 * bank fence exists to refuse elsewhere; the schema-15 paragraph it displaced is kept
 * verbatim below under its own retired name rather than deleted.
 *
 * `RETIRED_STABLE_CORE_BASELINE_SCHEMA` is **15**: schema 14's tagged numeric heuristic-leaf envelope
 * re-governed to a DETECTOR THAT NO LONGER CALLS A RECORD A MAP. Like 11 and 14,
 * this rung binds a repaired detector; unlike either, the repair is to the
 * CLASSIFIER the corpus is built from rather than to a door the gate consults,
 * and it adds no identity, no exemption and no filter.
 *
 * WHAT WAS BROKEN (R-T8-OSR, measured by lane T8). The corpus builder collapses a
 * node into an id-keyed map on three branches. Two quantify over EVERY key —
 * `exactIdKeys` proves key ≡ value.id; `allObject`/`allArray` require the whole
 * node to be homogeneous — but the CHURN branch judged a node by a CORNER of it:
 * two traversable keys seen on under 80 % of its instances sufficed, whatever the
 * rest of the node did, so a fixed record carrying two optional ledgers was
 * classified as a map. That is not a mislabel that stays put. The collapsed
 * children are observed a second time under the node's `/dynamic` path, leaf
 * shape names deliberately ignore `dynamic` segments, and so the GRANDCHILDREN's
 * keys land on the record's own shape — which can then cross the reader ratchet's
 * too-thin-to-judge floor and start judging every read against a key union it
 * never had. The churn branch now carries the guarantee its two siblings already
 * had: a node at least `SCHEMA_PRESENCE` of whose keys are schema keys is a
 * RECORD WITH OPTIONAL FIELDS and cannot be collapsed.
 *
 * ⭐ NOTHING THE SCANNER FINDS MOVES AT THIS RUNG, and that is measured rather
 * than hoped: the cure is classification-only, and the live inventory at the
 * cured tip reproduces the schema-14 register ROW FOR ROW — 1,999 reads / 1,412
 * identities / 388 files, violations 0, stale 0. The rung exists because the
 * detector's BYTES moved, which is exactly the case the shrink-only `--write`
 * refuses by design — frozen numbers taken under one detector do not mean the
 * same thing under another, even when they happen to be equal. The identity
 * grammar, topology inventory, envelope law and the nine-identity bank are all
 * schema 9's, untouched.
 *
 * `RETIRED_PRESET_LIGHT_BASELINE_SCHEMA` is **14**: schema 13's tagged numeric
 * heuristic-leaf envelope re-governed to a DETECTOR THAT COULD NOW SEE THE PATH
 * IT WAS WRITTEN TO WATCH. Clause 4 of the virtual-dormant-writer door read a
 * WINDOW of the flag manifest sliced between the `DEFAULT_SIMULATION_RULES` and
 * `ENGINE_GATED_VIRTUAL_RULE_KEYS` declarations, and the entire preset table sat
 * beyond that slice — 41 of the manifest's 52 `<x>Enabled: true` lights outside
 * the window, 11 inside — so the clause could not fire for its own subject. It
 * became 4a (the defaults, unchanged) plus 4b, which reads the WHOLE executed
 * manifest. Its reconciliation moved not one row.
 *
 * `RETIRED_DEAD_DEPENDENCY_BASELINE_SCHEMA` is **13**: schema 14's predecessor,
 * frozen. Never redefined, never deleted.
 *
 * `RETIRED_GENESIS_TIES_BASELINE_SCHEMA` is **12**: schema 13's tagged numeric
 * heuristic-leaf envelope re-governed to a DEPENDENCY THAT LEFT, the first rung
 * whose delta was driven by neither the detector nor the inventory.
 * `three@0.185.1` was a PRODUCTION dependency with zero importers under every
 * module syntax — the portrait 3D view layer it once served is gone — so
 * E-STRIP4-4 (chair order TE-MINT-1, ODQ §783.3/§788.2(d)/§821) dropped it.
 * `package.json` and `package-lock.json` are DELIBERATE detector sources there,
 * because a dependency bump can move the parser the scan runs on. Its
 * reconciliation was 1,413 rows carried unchanged and zero
 * new/decreased/gone/increased.
 *
 * `RETIRED_TREASURY_ADMISSION_BASELINE_SCHEMA` is **11**: schema 12's tagged
 * numeric heuristic-leaf envelope
 * re-governed to a SUBJECT TREE that grew a new reader, which makes this rung a
 * third kind again. 9 and 10 were envelope re-reconciliations that declared
 * nothing; 11 bound a repaired DETECTOR; this one changes no detector SEMANTICS
 * at all — its three-path delta is the bump, this rung, and the checker's
 * live-validator binding — and exists solely because the shrink-only `--write`
 * cannot express INVENTORY GROWTH. The T5 GENESIS train landed
 * `src/domain/instantWorld/genesisDiplomacy.js`, which reads three keys the
 * generation corpus never observes — `_slot on save` and `tier on save`, both
 * written by the COMPOSER (`src/lib/instantWorld/composeInstantWorld.js`), and
 * `neighbourNetwork on settlement`, the already-declared M9 save-time identity
 * this module now also writes at compose time. Chair ruling ODQ §819 admits all
 * three; the third carries the explained-writer tag BY RULE, as its 24 siblings
 * do. The identity grammar, topology inventory, envelope law and the bank's
 * nine DECLARED identities all remain unchanged — no mechanism is added and no
 * exemption is declared, because bank-by-rule tags a row from the existing
 * declaration rather than minting a new one.
 *
 * `RETIRED_PROSE_REGEN_BASELINE_SCHEMA` is **10**: schema 11's predecessor,
 * frozen. Never redefined, never deleted.
 *
 * `RETIRED_EPOCH_DARK_CORPUS_BASELINE_SCHEMA` is **9**: schema 8's tagged numeric
 * envelope re-governed to the landed post-EP-1 truth — the dark
 * `advanceEpochEnabled` corpus decision, two package.json script additions, one
 * moved unscanned generated-source input, and a bank grown by the four declared
 * eventLog explained-writer identities. Retired, never redefined, never deleted.
 *
 * `RETIRED_CORPUS_COVERAGE_BASELINE_SCHEMA` is **8**: schema 7's tagged numeric
 * inventory after the shared builder gained an opt-in scalar second consumer.
 * Retired, never redefined, never deleted.
 *
 * `RETIRED_BANKED_EXPLAINED_WRITER_BASELINE_SCHEMA` is **7**: schema 6's
 * numeric inventory with explained-writer findings re-admitted and BANKED BY
 * RULE in sparse `rowTags`. Retired, never redefined, never deleted.
 *
 * `RETIRED_SURFACE_FILTERED_LEAF_BASELINE_SCHEMA` is **6**: the same numeric
 * identity after M6, M11, M12 and the retired clear-outright M8/M9 behavior.
 * Retired, never redefined, never deleted.
 *
 * `RETIRED_FILTERED_LEAF_BASELINE_SCHEMA` is **5**: the same spelling narrowed
 * by only M6 and M8/M9 — schema 6's predecessor. Retired, never redefined,
 * never deleted.
 *
 * `RETIRED_UNFILTERED_LEAF_BASELINE_SCHEMA` is **4**: the SAME spelling with the
 * detector's RAW output. Retired, never redefined, never deleted.
 *
 * `RETIRED_EXACT_BASELINE_SCHEMA` is **3**: the exact per-site identity
 * (`<key> on <shape> @ <origin> # <semantic-site>`), always singular. It is
 * RETIRED, never redefined and never deleted — CR-OSR-FREEZE-1 keeps the exact
 * scanner a TARGETED INSTRUMENT, and redefining schema 3 in place would falsify
 * every recorded reference to it (the no-history-rewriting ethos).
 *
 * ⚠ `validateSchema3Baseline` and its `validateMigrationReceipt` are
 * DELIBERATELY NOT SHARED with the leaf pair below. The duplication is the
 * point: a retired definition that a live definition can move is not retired.
 * This is not the doubled-law shape CR-OSR-FREEZE-8 refuses — that was one LIVE
 * law with two homes and one test. Here the live row law has exactly ONE home
 * (`assertBaselineRow`, consumed by both the envelope validator and the gate's
 * `rowOf`), and each definition carries its own executed pins.
 *
 * ⚠⚠ SCHEMAS 4 THROUGH 10 *DO* SHARE ONE ENVELOPE VALIDATOR, AND THAT IS THE
 * OPPOSITE CALL FOR THE OPPOSITE REASON. Schema 3's shape genuinely differs
 * (exact identity, thirteen-field sentinel, `count === 1`), so a shared
 * validator would have had to be a parameterised superset of two different
 * laws. The seven leaf schemas have the same numeric envelope law and identity
 * grammar; schemas 7 through 10 share the same tagged extension too. Only the
 * finding-set PRODUCER differs, so seven copies would be one live law with seven
 * homes, which is exactly the
 * CR-OSR-FREEZE-8 shape. The one thing that must not be shared is the schema
 * NUMBER, so `validateLeafBaseline` takes it as an argument and each entry
 * point pins its own; a pin proves each refuses the others' numbers.
 *
 * ⚠⚠ WHY SCHEMA 4 EXISTED AT ALL (CR-OSR-FREEZE-3-R1, measured): schema 3 IS the
 * exact per-site identity by definition, so its validator refuses 2168/2168
 * heuristic rows, and the exact detector cannot complete a full-tree scan (it
 * walls at `src/data/constants.js:56`, abstract-state growth 16385 > 16384).
 * Minting a fourth schema is what let the heuristic leg become the authority
 * without either weakening schema 3 or shipping a scan that cannot finish.
 *
 * ⚠⚠ WHY SCHEMA 5 EXISTED (CR-OSR-FREEZE-6-R2, measured): a detector change is
 * not lane-executable. `check-observed-shape-readers.mjs` refuses any run whose
 * live detectorTree digest differs from the frozen one, `--write` THROWS on a
 * clean committed tree, and `--migrate-schema=<live>` is refused as ordinary
 * maintenance. Every governed scanner path is inside that digest, so the ONLY
 * lawful way to change what the detector reports is to mint a new schema. Five
 * pending changes were each individually not worth a mint and together plainly
 * were; that was the first consolidated mint.
 *
 * ⚠⚠ WHY SCHEMA 6 EXISTS (CR-OSR-SCHEMA-6, measured): the same forcing
 * mechanism, a second time, and for a class the first mint did not reach. The
 * byte-frozen detector predates two surfaces that are not domain data at all —
 * a DOM-GLOBAL RECEIVER (`window.history.replaceState`, where `window`
 * grounds to nothing and the ungrounded single-home rule then binds `history`
 * to the settlement history container) and a LANGUAGE-SURFACE member the
 * frozen `BUILTIN_MEMBERS` set does not list (`toLocaleString`). Neither can
 * be cured in the detector, which is byte-frozen to blob 0310fa9f, so both
 * land as post-filters — M11 and M12 — exactly as M6 did. Batched behind them,
 * three EXPLAINED-WRITER entries and three prose corrections that could never
 * have justified a mint of their own ride for free. The genesis is a PURE
 * SHRINK: no identity is added, so the migration ledger carries no contested
 * row.
 *
 * ⚠⚠ WHY SCHEMA 9 EXISTS (measured): the same forcing mechanism a fourth time,
 * and this time NOTHING IN THE INSTRUMENT MOVED FIRST — the estate moved under
 * a frozen instrument. Three landed changes each fall inside a digest this
 * envelope binds: the corpus builder now holds `advanceEpochEnabled` dark by a
 * declared decision, `package.json` gained two npm scripts (a governed scanner
 * input, with the lockfile untouched), and one `.generated.js` subject input
 * changed — a SUBJECT-BUT-UNSCANNED path, so it moves `unscannedInputDigest`
 * rather than `detectorDigest`. Any one of the three makes the gate return 1
 * and an ordinary `--write` THROW, so the re-freeze is only expressible as a
 * mint. Riding with it: the bank grows by the four declared eventLog
 * explained-writer identities whose writer is the store/command layer the
 * generation corpus never runs. Unlike schema 8, this target does NOT assert a
 * same-only topology invariant: the mint is cut at a later tip than the one it
 * was measured at, so legitimate landings may move rows and each one is
 * reconciled through its own reviewed, accepted, noted decision instead.
 *
 * ⚠⚠ WHY SCHEMA 10 EXISTS (measured): the same forcing mechanism a FIFTH time,
 * and the cleanest instance of it yet — the estate moved under a frozen
 * instrument and NOTHING about the instrument's law needed to change. Two of the
 * thirteen SUBJECT-BUT-UNSCANNED generated sources were regenerated
 * (`dossierStateProse/defense.generated.js`, `general.generated.js`), moving
 * `unscannedInputDigest`; and `package.json` gained one lint-staged binding,
 * moving `detectorDigest`, with the lockfile untouched. Either alone makes the
 * gate return 1 and every governed `--write` THROW, so the re-freeze is again
 * only expressible as a mint. ⭐ THE POINT WORTH KEEPING: schema 9's whole
 * apparatus for this class — reviewable unscanned movement recorded by NAMED
 * PATH, and a retained-input count derived from the target's own law rather than
 * hard-coded — was built for exactly this recurrence, and carried it with no new
 * law at all. This mint declares NO new identity, moves NO threshold, changes NO
 * filter and grows NO bank; it re-reconciles the envelope and nothing else.
 */
import {
  FULL_GIT_SHA,
  SHA256,
  assertManifest,
  assertTreeRelations,
  canonicalJson,
  digestOf,
  governedLegacyAlgorithmOf,
  isFindingSite,
  LEGACY_ALGORITHM_BASE_SHA,
  scannerToolDigestOf,
} from './observed-shape-governance.mjs';

/** The RETIRED bank-by-rule tagged definition. Schema 8 keeps its tagged
 *  topology envelope while binding the opt-in scalar consumer. Never redefined. */
export const RETIRED_BANKED_EXPLAINED_WRITER_BASELINE_SCHEMA = 7;
/** The RETIRED corpus-coverage definition — schema 9's predecessor. Same tagged
 *  topology envelope; schema 9 re-governs it to the landed post-EP-1 inputs and
 *  a bank grown by four declared identities. Never redefined, never deleted. */
export const RETIRED_CORPUS_COVERAGE_BASELINE_SCHEMA = 8;
/** The RETIRED epoch-dark definition — schema 10's predecessor. Same tagged
 *  topology envelope and the same eight-identity bank; schema 10 re-governs it
 *  to the regenerated prose leaves and the added lint-staged binding, declaring
 *  nothing new. Never redefined, never deleted. */
export const RETIRED_EPOCH_DARK_CORPUS_BASELINE_SCHEMA = 9;
/** The RETIRED prose-regen definition — schema 11's predecessor. Same tagged
 *  topology envelope and the same eight-identity bank; schema 11 re-governs it
 *  to a REPAIRED detector and grows the bank by one. Never redefined, never
 *  deleted — a live baseline is validated against BASELINE_SCHEMA, and this
 *  constant exists so a schema-10 PREDECESSOR is still validated as schema 10
 *  after the live number moves past it. */
export const RETIRED_PROSE_REGEN_BASELINE_SCHEMA = 10;
/** The RETIRED treasury-admission definition — schema 12's predecessor. Same
 *  tagged topology envelope and the same NINE-identity bank; schema 12 re-governs
 *  it to a subject tree that grew a new reader and admits three inventory rows the
 *  shrink-only re-freeze cannot express (ODQ §819). Never redefined, never
 *  deleted — a live baseline is validated against BASELINE_SCHEMA, and this
 *  constant exists so a schema-11 PREDECESSOR is still validated as schema 11
 *  after the live number moves past it. */
export const RETIRED_TREASURY_ADMISSION_BASELINE_SCHEMA = 11;
/** The RETIRED genesis-ties definition — schema 13's predecessor. Same tagged
 *  topology envelope, the same nine-identity bank and the SAME 1,413 identities;
 *  schema 13 re-governs it to the dropped `three` production dependency and moves
 *  no row at all. Never redefined, never deleted — a live baseline is validated
 *  against BASELINE_SCHEMA, and this constant exists so a schema-12 PREDECESSOR is
 *  still validated as schema 12 after the live number moves past it. */
export const RETIRED_GENESIS_TIES_BASELINE_SCHEMA = 12;
/** The RETIRED dead-dependency definition — schema 14's predecessor. Same tagged
 *  topology envelope, the same nine-identity bank and the SAME identities; schema 14
 *  re-governs it to the WIDENED clause 4 of the virtual-dormant-writer door (E-T2-7)
 *  and, like 13, moves no row at all. Never redefined, never deleted — a live baseline
 *  is validated against BASELINE_SCHEMA, and this constant exists so a schema-13
 *  PREDECESSOR is still validated as schema 13 after the live number moves past it. */
export const RETIRED_DEAD_DEPENDENCY_BASELINE_SCHEMA = 13;
/** The RETIRED preset-light definition — schema 15's predecessor. Same tagged topology
 *  envelope, the same nine-identity bank and the SAME 1,412 identities; schema 15
 *  re-governs it to the churn rule's STABLE-CORE GUARD (R-T8-OSR) and, like 13 and 14,
 *  moves no row at all. Never redefined, never deleted — a live baseline is validated
 *  against BASELINE_SCHEMA, and this constant exists so a schema-14 PREDECESSOR is
 *  still validated as schema 14 after the live number moves past it. */
export const RETIRED_PRESET_LIGHT_BASELINE_SCHEMA = 14;
/** The RETIRED stable-core definition — schema 16's predecessor. Same tagged topology
 *  envelope, the same nine-identity bank and the SAME 1,409 identities; schema 16
 *  re-governs it to the virtual-dormant-writer door's SHAPE-SCOPED clause 1 and its
 *  COMPANION-GATE clause 2, and, like 13, 14 and 15, moves no row at all. Never
 *  redefined, never deleted — a live baseline is validated against BASELINE_SCHEMA, and
 *  this constant exists so a schema-15 PREDECESSOR is still validated as schema 15 after
 *  the live number moves past it. */
export const RETIRED_STABLE_CORE_BASELINE_SCHEMA = 15;
/** The RETIRED companion-gate definition — schema 17's predecessor. Same tagged topology
 *  envelope and the same nine-identity bank; schema 17 re-governs it to a CORPUS that can
 *  finally observe a stress-gated writer, and it is the FIRST rung since 8 whose subject is
 *  the corpus builder rather than the door. Unlike 13, 14, 15 and 16 it therefore DOES move
 *  rows — twelve of them, every one a DELETION, measured before the rung was cut. Never
 *  redefined, never deleted — a live baseline is validated against BASELINE_SCHEMA, and this
 *  constant exists so a schema-16 PREDECESSOR is still validated as schema 16 after the live
 *  number moves past it. */
export const RETIRED_COMPANION_GATE_BASELINE_SCHEMA = 16;
/** The RETIRED stress-topology definition — schema 18's predecessor. Same tagged topology
 *  envelope, the same nine-identity declared bank and the SAME 1,397 identities; schema 18
 *  re-governs it to a migration receipt whose SUBJECT COMMIT lives inside the lineage that
 *  carries the register, and, like 13, 14, 15 and 16 — and unlike 17 — it moves no row at
 *  all. Never redefined, never deleted — a live baseline is validated against
 *  BASELINE_SCHEMA, and this constant exists so a schema-17 PREDECESSOR is still validated
 *  as schema 17 after the live number moves past it. */
export const RETIRED_STRESS_TOPOLOGY_BASELINE_SCHEMA = 17;
/** The RETIRED lineage-reanchor definition — schema 19's predecessor. Same tagged
 *  topology envelope; schema 19 re-governs it to a declared M8/M9 bank that has lost an
 *  entry, because the owner's 2026-09-17 order deleted that entry's WRITER. Unlike 18 it
 *  DOES move rows — six of them, five GONE and one DECREASED, every one an estate shrink
 *  the lock-control deletion caused rather than anything the instrument decided. Never
 *  redefined, never deleted — a live baseline is validated against BASELINE_SCHEMA, and
 *  this constant exists so a schema-18 PREDECESSOR is still validated as schema 18 after
 *  the live number moves past it. */
export const RETIRED_LINEAGE_REANCHOR_BASELINE_SCHEMA = 18;
/** The RETIRED exemption-retirement definition — schema 20's predecessor. Same tagged
 *  topology envelope and the same eight-identity declared bank; schema 20 re-governs it to
 *  a `--write` that REFUSES to freeze a bank its hand-owned twins do not already state —
 *  the walker's literal module on every write and, at a rung, the rung's own declared
 *  post-bank. Like 13, 14, 15, 16 and 18 — and unlike 17 and 19 — it moves no row at all:
 *  the fence is a law on the WRITE, not on the detector, and the register it re-freezes is
 *  byte-identical in inventory and rowTags. Never redefined, never deleted — a live
 *  baseline is validated against BASELINE_SCHEMA, and this constant exists so a schema-19
 *  PREDECESSOR is still validated as schema 19 after the live number moves past it. */
export const RETIRED_EXEMPTION_RETIREMENT_BASELINE_SCHEMA = 19;
/** The RETIRED bank-fence definition — schema 21's predecessor. Same tagged topology
 *  envelope, the same eight-identity declared roster and the same fence on the write;
 *  schema 21 re-governs it to a register that ADMITS THREE ROWS, the reads DS-REL-1's list
 *  assembler makes of three save-time keys the generation corpus can never observe a writer
 *  for. Unlike 20 — and like 17 and 19 — it MOVES ROWS: three NEW, all in one new file, and
 *  one of them is a declared identity, so it is also the first rung to GROW the bank
 *  (60/39 -> 61/40) and therefore the fence's first real exercise. Never redefined, never
 *  deleted — a live baseline is validated against BASELINE_SCHEMA, and this constant exists
 *  so a schema-20 PREDECESSOR is still validated as schema 20 after the live number moves
 *  past it. */
export const RETIRED_BANK_FENCE_BASELINE_SCHEMA = 20;
/** The RETIRED relationships-mount definition — schema 22's predecessor. Same tagged
 *  topology envelope, the same eight-identity declared roster and the same fence on the
 *  write; schema 22 re-governs it to a register that FOLLOWS DS-REL-1's list assembler DOWN
 *  A LAYER. The owner's ODQ §934.16 ruled that a domain-side reader of the relationship keys
 *  is bought with a governed register migration rather than refused, so the assembler moved
 *  from `src/components/new/` to `src/domain/display/stateProse/` and its rows move with it;
 *  ODQ §934.18 then retired the printed Relationships block's read of a key nothing writes.
 *  Unlike 21 it adds NO identity to any file it did not already convict — it MOVES two rows
 *  and DELETES two — and the bank does not move at all (61/40 both sides), because
 *  `neighbourNetwork on settlement` changes address and not count. Never redefined, never
 *  deleted — a live baseline is validated against BASELINE_SCHEMA, and this constant exists
 *  so a schema-21 PREDECESSOR is still validated as schema 21 after the live number moves
 *  past it. */
export const RETIRED_RELATIONSHIPS_MOUNT_BASELINE_SCHEMA = 21;
/** The RETIRED domain-reader definition — schema 23's predecessor. Same tagged topology
 *  envelope and the same fence on the write; schema 23 re-governs it to a register that ADMITS
 *  THE EDIT MODE'S SAVE-TIME READERS — four rows at `kind on settlement` and
 *  `decrees on settlement`, both of them DECLARED, which takes the roster from EIGHT to TEN and
 *  the bank from 61/40 to 69/45. Unlike 22 it adds rows rather than moving them, and unlike 21
 *  it grows the ROSTER rather than only the tagged row count. Never redefined, never deleted — a
 *  live baseline is validated against BASELINE_SCHEMA, and this constant exists so a schema-22
 *  PREDECESSOR is still validated as schema 22 after the live number moves past it. */
export const RETIRED_DOMAIN_READER_BASELINE_SCHEMA = 22;
/** The RETIRED edit-mode-readers definition — schema 24's predecessor. Same tagged topology
 *  envelope, roster and fence; schema 24 re-governs it to a register that ADMITS THE URBAN BAND'S
 *  CORPUS RE-DEAL — 53 ordinary rows the re-dealt AO-0 year exposes, one shrunk row, no
 *  declaration, the bank unmoved at 69/45. Never redefined, never deleted — a live baseline is
 *  validated against BASELINE_SCHEMA, and this constant exists so a schema-23 PREDECESSOR is
 *  still validated as schema 23 after the live number moves past it. */
export const RETIRED_EDIT_MODE_READERS_BASELINE_SCHEMA = 23;
/** The RETIRED corpus-redeal definition — schema 25's predecessor. Same tagged topology
 *  envelope, roster, fence and the SAME register row for row; schema 25 re-governs it to the
 *  2026-10 advisory lockfile bump (dompurify 3.4.17, fflate 0.8.3) and moves no row at all,
 *  exactly as 13 re-governed 12 to the dropped `three`. Never redefined, never deleted — a
 *  live baseline is validated against BASELINE_SCHEMA, and this constant exists so a
 *  schema-24 PREDECESSOR is still validated as schema 24 after the live number moves past it. */
export const RETIRED_CORPUS_REDEAL_BASELINE_SCHEMA = 24;
/** The RETIRED advisory-lockfile definition — schema 26's predecessor. Same tagged topology
 *  envelope, roster and fence; schema 26 re-governs it to the fed world, with a corpus that
 *  observes `issues` again and a register that admits the 22 rows the fed world's pulse no
 *  longer resolves. Never redefined, never deleted — a live baseline is validated against
 *  BASELINE_SCHEMA, and this constant exists so a schema-25 PREDECESSOR is still validated as
 *  schema 25 after the live number moves past it. */
export const RETIRED_ADVISORY_LOCKFILE_BASELINE_SCHEMA = 25;
/** The RETIRED fed-world definition — schema 27's predecessor. Same tagged topology envelope
 *  and fence; schema 27 re-governs it to the rung-1 window, with a narrower-by-one-step theta,
 *  a corpus that observes `facets` and `issues` again, and a roster of thirteen. Never
 *  redefined, never deleted — a live baseline is validated against BASELINE_SCHEMA, and this
 *  constant exists so a schema-26 PREDECESSOR is still validated as schema 26 after the live
 *  number moves past it. */
export const RETIRED_FED_WORLD_BASELINE_SCHEMA = 26;
/** The RETIRED rung-1-window definition — schema 28's predecessor. Same tagged topology
 *  envelope, theta, roster, fence and the SAME register row for row; schema 28 re-governs it to
 *  the corpus builder's tier-change coverage pass (producer 2b). Never redefined, never deleted —
 *  a live baseline is validated against BASELINE_SCHEMA, and this constant exists so a schema-27
 *  PREDECESSOR is still validated as schema 27 after the live number moves past it. */
export const RETIRED_WINDOW_RUNG1_BASELINE_SCHEMA = 27;
/** The RETIRED tier-coverage definition — schema 29's predecessor. Same tagged topology
 *  envelope, theta, corpus and fence; schema 29 re-governs it to one more declared identity
 *  (`migrationDirection on config`) and that identity's one row. Never redefined, never deleted —
 *  a live baseline is validated against BASELINE_SCHEMA, and this constant exists so a schema-28
 *  PREDECESSOR is still validated as schema 28 after the live number moves past it. */
export const RETIRED_TIER_COVERAGE_BASELINE_SCHEMA = 28;
/** The RETIRED migration-direction definition — schema 30's predecessor. Same tagged topology
 *  envelope, theta, roster, corpus definition and fence; schema 30 re-governs it to the people
 *  car's cast and the rows that cast's year admits. Never redefined, never deleted — a live
 *  baseline is validated against BASELINE_SCHEMA, and this constant exists so a schema-29
 *  PREDECESSOR is still validated as schema 29 after the live number moves past it. */
export const RETIRED_MIGRATION_DIRECTION_BASELINE_SCHEMA = 29;
/** The RETIRED people-cast definition — schema 31's predecessor. Same tagged topology envelope,
 *  theta, roster, corpus definition and fence; schema 31 re-governs it to the people car's landing.
 *  Never redefined, never deleted, so a schema-30 PREDECESSOR is still validated as schema 30. */
export const RETIRED_PEOPLE_CAST_BASELINE_SCHEMA = 30;
/** The RETIRED people-landing definition — schema 32's predecessor (the car's genesis). Same tagged
 *  topology envelope, theta, roster, corpus definition and fence; schema 32 re-governs it to MERGE-CAR,
 *  the census readers' reads admitted by cause. Never redefined, never deleted, so a schema-31
 *  PREDECESSOR is still validated as schema 31. */
export const RETIRED_PEOPLE_LANDING_BASELINE_SCHEMA = 31;
/** The RETIRED car-merge definition — schema 33's predecessor. Same tagged topology envelope, theta,
 *  roster, corpus definition and fence; schema 33 re-governs it to MERGE-WAVE at the W2 DEF merge, the
 *  one grounded read admitted by cause. Never redefined, never deleted, so a schema-32 PREDECESSOR is
 *  still validated as schema 32. */
export const RETIRED_CAR_MERGE_BASELINE_SCHEMA = 32;
/** The RETIRED W2-merge definition — schema 34's predecessor. Same tagged topology envelope, theta,
 *  roster, corpus definition and fence; schema 34 re-governs it to MERGE-WAVE at the FIX-FOOD-ISOLATION
 *  merge. Never redefined, never deleted, so a schema-33 PREDECESSOR is still validated as schema 33. */
export const RETIRED_WAVE_W2_BASELINE_SCHEMA = 33;
/** The RETIRED food-isolation definition — schema 35's predecessor. Schema 35 re-governs it to MERGE-WAVE
 *  at the FIX-PUBLIC-VEIL merge (the corpus's producer 1b′ and the veiled re-deal). Never redefined, never
 *  deleted, so a schema-34 PREDECESSOR is still validated as schema 34. */
export const RETIRED_WAVE_FOOD_BASELINE_SCHEMA = 34;
/** The RETIRED public-veil definition — schema 36's predecessor. Schema 36 re-governs it to MERGE-TRAIN at
 *  the ALLEGIANCE-CAR1 merge (the hidden allegiance and the J-19 re-deal). Never redefined, never deleted,
 *  so a schema-35 PREDECESSOR is still validated as schema 35. */
export const RETIRED_WAVE_VEIL_BASELINE_SCHEMA = 35;
/** The RETIRED allegiance-car1 definition — schema 37's predecessor. Schema 37 re-governs it to MERGE-TRAIN
 *  at the ALLEGIANCE-CAR2 merge (the guild's push re-dealing the year). Never redefined, never deleted, so a
 *  schema-36 PREDECESSOR is still validated as schema 36. */
export const RETIRED_TRAIN_CAR1_BASELINE_SCHEMA = 36;
/** The RETIRED allegiance-car2 definition — schema 38's predecessor. Schema 38 re-governs it to MERGE-TRAIN
 *  at the ALLEGIANCE-CAR3 merge (car 3's dial re-dealing the year; the bought watch). Never redefined, never
 *  deleted, so a schema-37 PREDECESSOR is still validated as schema 37. */
export const RETIRED_TRAIN_CAR2_BASELINE_SCHEMA = 37;
/** The RETIRED allegiance-car3 definition — schema 39's predecessor. Schema 39 re-governs it to MERGE-TRAIN
 *  at the ALLEGIANCE-CAR4 merge (the goals rebuilt; the structural fingerprint re-based). Never redefined,
 *  never deleted, so a schema-38 PREDECESSOR is still validated as schema 38. */
export const RETIRED_TRAIN_CAR3_BASELINE_SCHEMA = 38;
/** The RETIRED allegiance-car4 definition — schema 40's predecessor. Schema 40 re-governs it to the public
 *  prose writer's admission (SW-B7b). Never redefined, never deleted, so a schema-39 PREDECESSOR is still
 *  validated as schema 39. */
export const RETIRED_TRAIN_CAR4_BASELINE_SCHEMA = 39;
/** The RETIRED public-prose definition — schema 41's predecessor. Schema 41 re-governs it to the played-worlds
 *  writer's admission (the chair's FINAL RULING 21:2x). Never redefined, never deleted, so a schema-40
 *  PREDECESSOR is still validated as schema 40. */
export const RETIRED_PUBLIC_PROSE_BASELINE_SCHEMA = 40;
/** The RETIRED played-worlds definition — schema 42's predecessor. Schema 42 re-governs it to the agreement
 *  lane's tier seed (STOP 47a). Never redefined, never deleted, so a schema-41 PREDECESSOR is still validated
 *  as schema 41. */
export const RETIRED_PLAYED_WORLDS_BASELINE_SCHEMA = 41;
/** The RETIRED tier-seed definition — schema 43's predecessor. Schema 43 re-governs it to the close of the round
 *  of 2026-11-14/15 (OR2). Never redefined, never deleted, so a schema-42 PREDECESSOR is still validated as
 *  schema 42. */
export const RETIRED_AGREE_TIER_SEED_BASELINE_SCHEMA = 42;
/** The RETIRED close-of-round definition — schema 44's predecessor. Never redefined, never deleted, so a schema-43
 *  PREDECESSOR is still validated as schema 43. */
export const RETIRED_CLOSE_ROUND_BASELINE_SCHEMA = 43;
/** The RETIRED final-pass definition — schema 45's predecessor. Never redefined, never deleted, so a schema-44
 *  PREDECESSOR is still validated as schema 44. */
export const RETIRED_FINAL_PASS_BASELINE_SCHEMA = 44;
/** The RETIRED last-close definition — schema 46's predecessor. Never redefined, never deleted, so a schema-45
 *  PREDECESSOR is still validated as schema 45. */
export const RETIRED_LAST_CLOSE_BASELINE_SCHEMA = 45;
/** The RETIRED fortune-merits definition — schema 47's predecessor. Never redefined, never deleted, so a schema-46
 *  PREDECESSOR is still validated as schema 46. */
export const RETIRED_FORTUNE_MERITS_BASELINE_SCHEMA = 46;
/** The RETIRED rename-tail definition — schema 48's predecessor. Never redefined, never deleted, so a schema-47
 *  PREDECESSOR is still validated as schema 47. */
export const RETIRED_RENAME_TAIL_BASELINE_SCHEMA = 47;
/** The RETIRED definition of THE CLOSE, schema 49's predecessor. Never redefined, never deleted, so a schema-48
 *  PREDECESSOR is still validated as schema 48. */
export const RETIRED_CLOSE_MERGE_BASELINE_SCHEMA = 48;
export const BASELINE_SCHEMA = 49;
/** The RETIRED exact per-site definition. Never redefined, never deleted. */
export const RETIRED_EXACT_BASELINE_SCHEMA = 3;
/** The RETIRED UNFILTERED heuristic-leaf definition — schema 5's predecessor.
 *  Same identity grammar, raw detector output. Never redefined, never deleted. */
export const RETIRED_UNFILTERED_LEAF_BASELINE_SCHEMA = 4;
/** The RETIRED M6-and-M8/M9-only filtered definition — schema 6's predecessor.
 *  Same identity grammar, two post-filters instead of four. Never redefined,
 *  never deleted. */
export const RETIRED_FILTERED_LEAF_BASELINE_SCHEMA = 5;
/** The RETIRED surface-filtered definition. Schema 7 keeps its numeric inventory
 *  and adds sparse BANK-BY-RULE metadata beside it. Never redefined. */
export const RETIRED_SURFACE_FILTERED_LEAF_BASELINE_SCHEMA = 6;
export const MIN_ROWS = 40;
export const ORIGIN_MIN_ROWS = 8;

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CANONICAL_SRC_PATH = /^src\/(?!.*(?:^|\/)\.\.?(?:\/|$))(?!.*\/\/)[^\\\0]+$/;
const REQUIRED_POSITIVE_SENTINEL = [
  'usableShapes', 'totalKeys', 'usableOrigins', 'originKeys', 'transitions',
  'resolvedReads', 'resolvedOrigins',
];
const REQUIRED_ZERO_SENTINEL = [
  'corpusDepthTruncations', 'resolverDepthTruncations', 'depthTruncations',
  'corpusCycleCuts', 'resolverCycleCuts', 'cycleCuts',
];
const REQUIRED_RECEIPT_DIGESTS = [
  'bundleDigest', 'reportDigest', 'reviewDigest', 'predecessorBaselineDigest',
  'predecessorBaselineTextSha256', 'predecessorInventoryDigest',
  'legacyArtifactDigest', 'currentArtifactDigest', 'sourceTreeDigest',
  'scanTreeDigest', 'detectorTreeDigest', 'executionTreeDigest', 'corpusDigest',
  'scanConfigDigest', 'targetInventoryDigest', 'currentFindingsDigest',
  'legacyDetectorDigest', 'legacyScannerToolDigest', 'currentDetectorDigest',
  'currentScannerToolDigest',
];
const REQUIRED_RECEIPT_SHAS = [
  'subjectSha', 'legacyScannerSha', 'currentScannerSha', 'legacyAlgorithmBaseSha',
];

function assertObject(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`observed-shape baseline ${label} must be an object`);
  }
  return value;
}

function assertExactKeys(value, label, expected) {
  assertObject(value, label);
  const actual = Object.keys(value).sort();
  const wanted = [...expected].sort();
  if (canonicalJson(actual) !== canonicalJson(wanted)) {
    throw new Error(`observed-shape baseline ${label} has noncanonical fields: ${canonicalJson(actual)}`);
  }
}

function positiveSafeInteger(value, label) {
  if (!Number.isSafeInteger(value) || value < 1) {
    throw new Error(`observed-shape baseline ${label} must be a positive safe integer; received ${JSON.stringify(value)}`);
  }
  return value;
}

function nonNegativeSafeInteger(value, label) {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error(`observed-shape baseline ${label} must be a non-negative safe integer; received ${JSON.stringify(value)}`);
  }
  return value;
}

export function parseExactBaselineIdentity(identity) {
  if (typeof identity !== 'string' || !identity) {
    throw new Error('observed-shape baseline identity must be a nonempty string');
  }
  const siteSeparator = identity.lastIndexOf(' # ');
  const originSeparator = identity.lastIndexOf(' @ ', siteSeparator - 1);
  const site = identity.slice(siteSeparator + 3);
  if (siteSeparator < 1 || originSeparator < 1 || siteSeparator <= originSeparator + 3
    || !isFindingSite(site)) {
    throw new Error(`observed-shape baseline identity is malformed: ${JSON.stringify(identity)}`);
  }
  const encodedSiteKey = site.slice(site.lastIndexOf('|key=') + 5);
  let key;
  try {
    key = decodeURIComponent(encodedSiteKey);
  } catch (error) {
    throw new Error(`observed-shape baseline identity has an invalid encoded key: ${JSON.stringify(identity)}`, { cause: error });
  }
  const prefix = `${key} on `;
  if (!identity.startsWith(prefix) || originSeparator <= prefix.length) {
    throw new Error(`observed-shape baseline identity is malformed: ${JSON.stringify(identity)}`);
  }
  const parsed = {
    key,
    shape: identity.slice(prefix.length, originSeparator),
    origin: identity.slice(originSeparator + 3, siteSeparator),
    site,
  };
  if (!parsed.key || !parsed.shape || !parsed.origin || !isFindingSite(parsed.site)) {
    throw new Error(`observed-shape baseline identity is malformed: ${JSON.stringify(identity)}`);
  }
  if (encodedSiteKey !== encodeURIComponent(parsed.key)
    || `${parsed.key} on ${parsed.shape} @ ${parsed.origin} # ${parsed.site}` !== identity) {
    throw new Error(`observed-shape baseline identity is noncanonical: ${JSON.stringify(identity)}`);
  }
  return parsed;
}

/**
 * ⭐ THE LEAF IDENTITY (schemas 4 and 5): `<key> on <shape>`, one ` on ` separator and
 * no interior whitespace on either side. Both halves are minted by
 * `artifactIdentityOf('legacy-leaf', …)` as `${key} on ${shapes.join('|')}`,
 * and `assertLegacyFinding` already pins `shapes.length === 1`, so a `|` can
 * only reach a row through a spelling this module does not mint. MEASURED over
 * both real inventories (the schema-2 predecessor's 1,296 distinct identities
 * and the live heuristic scan's 840): every one matches, none carries `|`.
 *
 * ⚠ The exact schema-3 spelling is REFUSED here, structurally rather than by a
 * blocklist: `<key> on <shape> @ <origin> # <site>` carries interior spaces, so
 * `\S+ on \S+` cannot match it. A schema-3 row hand-pasted into a leaf
 * baseline therefore fails closed instead of being read as a leaf identity
 * whose "shape" is a truncated origin.
 *
 * ⚠⚠ NEITHER SCHEMA 5 NOR SCHEMA 6 CHANGED THIS GRAMMAR, AND THAT IS WHY BOTH
 * THE 4→5 AND 5→6 MIGRATIONS ARE RECONCILIATIONS RATHER THAN RE-SPELLINGS: the
 * alphabet is identical, so the predecessor's rows and the target's rows are
 * directly comparable and the whole review is `predecessorRows`. What each
 * schema changed is which findings the instrument EMITS, not how any of them is
 * addressed.
 */
const LEAF_IDENTITY = /^(\S+) on (\S+)$/;

export function parseLeafBaselineIdentity(identity) {
  if (typeof identity !== 'string' || !identity) {
    throw new Error('observed-shape baseline identity must be a nonempty string');
  }
  const match = LEAF_IDENTITY.exec(identity);
  if (!match) {
    throw new Error(`observed-shape baseline heuristic identity is malformed: ${JSON.stringify(identity)}.`
      + ` Schema-${BASELINE_SCHEMA} rows are "<key> on <shape>". The exact`
      + ' "<key> on <shape> @ <executed-origin> # <semantic-site>" spelling belongs to the'
      + ` RETIRED schema-${RETIRED_EXACT_BASELINE_SCHEMA} exact definition and cannot be frozen here.`);
  }
  const parsed = { key: match[1], shape: match[2] };
  if (`${parsed.key} on ${parsed.shape}` !== identity) {
    throw new Error(`observed-shape baseline identity is noncanonical: ${JSON.stringify(identity)}`);
  }
  return parsed;
}

/**
 * ⭐⭐ CR-OSR-FREEZE-8 — THE ONE HOME OF THE LIVE ROW LAW.
 *
 * Two copies of the `count` law used to exist — one inside this module's
 * inventory validation and one inside the gate's `rowOf` — and only the first
 * was tested. An untested twin is the recorded unreachable-arm shape: it can
 * drift arbitrarily far from its sibling and nothing reds. The gate's `rowOf`
 * now DELEGATES here, so there is exactly one live definition and both callers
 * exercise it.
 *
 * ⚠ THE LAW ITSELF CHANGED WITH THE SCHEMA, AND THAT IS NOT A WEAKENING. Schema
 * 3's law was `count === 1`, because an exact per-SITE identity is singular by
 * construction. A heuristic leaf identity is a MULTIPLICITY — one `<key> on
 * <shape>` legitimately covers several reads in one file (MEASURED: up to 24 in
 * the schema-2 predecessor, up to 10 in the live heuristic scan). So the leaf
 * schemas pin a positive safe integer, and the anti-swap property is carried by
 * the IDENTITY being frozen per file rather than by the count being 1.
 */
export function assertBaselineRow(row, file = '') {
  if (!row || typeof row !== 'object' || Array.isArray(row)) {
    throw new Error(`observed-shape baseline: row for "${file}" is the RETIRED count-only form (${JSON.stringify(row)}).`
      + ' Rows are now {"<key> on <shape>": multiplicity} so an identity SWAP at constant count reds.'
      + ' Re-freeze with `node scripts/check-observed-shape-readers.mjs --write`.');
  }
  const entries = Object.entries(row);
  if (!entries.length) throw new Error(`observed-shape baseline: row for "${file}" is empty.`);
  for (const [identity, count] of entries) {
    parseLeafBaselineIdentity(identity);
    if (!Number.isSafeInteger(count) || count < 1) {
      throw new Error(`observed-shape baseline: multiplicity for "${file}" / ${JSON.stringify(identity)}`
        + ` must be a positive safe integer; received ${JSON.stringify(count)}.`);
    }
  }
  return row;
}

function validateMigrationReceipt(receipt, baseline) {
  assertObject(receipt, 'migrationReview');
  assertExactKeys(receipt, 'migrationReview', [
    ...REQUIRED_RECEIPT_DIGESTS, ...REQUIRED_RECEIPT_SHAS,
  ]);
  for (const key of REQUIRED_RECEIPT_DIGESTS) {
    if (!SHA256.test(receipt[key] || '')) {
      throw new Error(`observed-shape baseline migrationReview.${key} must be a SHA-256 digest`);
    }
  }
  for (const key of REQUIRED_RECEIPT_SHAS) {
    if (!FULL_GIT_SHA.test(receipt[key] || '')) {
      throw new Error(`observed-shape baseline migrationReview.${key} must be a full Git SHA`);
    }
  }
  if (receipt.legacyAlgorithmBaseSha !== LEGACY_ALGORITHM_BASE_SHA) {
    throw new Error('observed-shape baseline migration receipt names an ungoverned legacy algorithm');
  }
  if (receipt.subjectSha !== receipt.currentScannerSha
    || receipt.subjectSha !== receipt.legacyScannerSha
    || receipt.detectorTreeDigest !== receipt.currentDetectorDigest
    || receipt.detectorTreeDigest !== receipt.legacyDetectorDigest) {
    throw new Error('observed-shape baseline migration receipt does not bind one committed detector execution');
  }
  const legacyAlgorithm = governedLegacyAlgorithmOf(baseline.manifests.detectorTree);
  const expectedCurrentToolDigest = scannerToolDigestOf({
    scannerSha: receipt.currentScannerSha,
    detectorTreeDigest: receipt.currentDetectorDigest,
  });
  const expectedLegacyToolDigest = scannerToolDigestOf({
    scannerSha: receipt.legacyScannerSha,
    detectorTreeDigest: receipt.legacyDetectorDigest,
    legacyAlgorithm,
  });
  const expectedScanConfigDigest = digestOf({
    corpusGraphSchema: 2,
    minRows: baseline.minRows,
    originMinRows: baseline.originMinRows,
  });
  if (receipt.currentScannerToolDigest !== expectedCurrentToolDigest
    || receipt.legacyScannerToolDigest !== expectedLegacyToolDigest
    || receipt.scanConfigDigest !== expectedScanConfigDigest) {
    throw new Error('observed-shape baseline migration receipt has unreconstructable scanner-tool or scan-config provenance');
  }

  // At migration genesis the baseline is frozen against the schema-2 subject
  // commit itself. Later shrink-only maintenance advances frozenAtSha while the
  // immutable migration receipt remains unchanged, so only the genesis envelope
  // can (and must) prove these artifact-to-baseline relations directly.
  if (baseline.frozenAtSha === receipt.subjectSha) {
    if (receipt.scanTreeDigest !== baseline.manifests.scanTree.digest
      || receipt.sourceTreeDigest !== baseline.manifests.sourceTree.digest
      || receipt.detectorTreeDigest !== baseline.manifests.detectorTree.digest
      || receipt.executionTreeDigest !== baseline.manifests.executionTree.digest
      || receipt.targetInventoryDigest !== digestOf(baseline.inventory)) {
      throw new Error('observed-shape migration-genesis receipt disagrees with its frozen manifests or target inventory');
    }
  }
  return receipt;
}

function validateSentinel(sentinel) {
  assertExactKeys(sentinel, 'sentinel', [
    ...REQUIRED_POSITIVE_SENTINEL, ...REQUIRED_ZERO_SENTINEL,
  ]);
  for (const key of REQUIRED_POSITIVE_SENTINEL) positiveSafeInteger(sentinel[key], `sentinel.${key}`);
  for (const key of REQUIRED_ZERO_SENTINEL) {
    nonNegativeSafeInteger(sentinel[key], `sentinel.${key}`);
    if (sentinel[key] !== 0) {
      throw new Error(`observed-shape baseline sentinel.${key} must be zero; traversal loss cannot be frozen`);
    }
  }
  return sentinel;
}

function validateStats(stats, scanTree, sentinel) {
  assertObject(stats, 'scanStats');
  for (const key of ['files', 'reads', 'resolved', 'resolvedOrigins']) {
    positiveSafeInteger(stats[key], `scanStats.${key}`);
  }
  nonNegativeSafeInteger(stats.unresolved, 'scanStats.unresolved');
  if (stats.files !== scanTree.entries.length
    || stats.reads !== stats.resolved + stats.unresolved
    || stats.resolved !== sentinel.resolvedReads
    || stats.resolvedOrigins !== sentinel.resolvedOrigins) {
    throw new Error('observed-shape baseline scanStats disagree with its scan tree or sentinel');
  }
  for (const key of [
    'depthTruncations', 'cycleCuts', 'computedRecordUnknown', 'objectValuesRecordUnknown',
  ]) {
    nonNegativeSafeInteger(stats[key], `scanStats.${key}`);
    if (stats[key] !== 0) throw new Error(`observed-shape baseline scanStats.${key} must be zero`);
  }
  return stats;
}

function validateInventory(inventory, scanTree) {
  assertObject(inventory, 'inventory');
  const files = Object.keys(inventory);
  if (!files.length) throw new Error('observed-shape baseline inventory must not be empty');
  const scanPaths = new Set(scanTree.entries.map((entry) => entry.path));
  let identities = 0;
  for (const file of files) {
    if (!CANONICAL_SRC_PATH.test(file) || !scanPaths.has(file)) {
      throw new Error(`observed-shape baseline inventory file is not a canonical scanned source: ${JSON.stringify(file)}`);
    }
    const row = assertObject(inventory[file], `inventory row ${file}`);
    const entries = Object.entries(row);
    if (!entries.length) throw new Error(`observed-shape baseline inventory row is empty: ${file}`);
    for (const [identity, count] of entries) {
      parseExactBaselineIdentity(identity);
      if (count !== 1) {
        throw new Error(`observed-shape baseline exact identity count must be exactly 1: ${file} / ${identity}`);
      }
      identities += 1;
    }
  }
  return identities;
}

/**
 * ⛔ RETIRED — the exact per-site definition. Kept executable so historical
 * schema-3 envelopes and the exact instrument's targeted receipts stay
 * verifiable; NEVER redefined in place. The live authority is
 * `validateSchema10Baseline` below.
 */
export function validateSchema3Baseline(baseline) {
  assertExactKeys(baseline, 'schema-3 envelope', [
    '_doc', 'corpusMeta', 'digests', 'frozen', 'frozenAtSha', 'identities',
    'inventory', 'manifests', 'migrationReview', 'minRows', 'originMinRows',
    'scanStats', 'scannerProvenance', 'schema', 'sentinel', 'total',
  ]);
  if (baseline.schema !== RETIRED_EXACT_BASELINE_SCHEMA) throw new Error('observed-shape baseline is not schema 3');
  if (!Array.isArray(baseline._doc) || !baseline._doc.length
    || baseline._doc.some((line) => typeof line !== 'string' || !line)) {
    throw new Error('observed-shape baseline documentation is malformed');
  }
  if (!DATE.test(baseline.frozen || '') || !FULL_GIT_SHA.test(baseline.frozenAtSha || '')) {
    throw new Error('observed-shape baseline freeze provenance is malformed');
  }
  if (baseline.minRows !== MIN_ROWS || baseline.originMinRows !== ORIGIN_MIN_ROWS) {
    throw new Error('observed-shape baseline threshold constants drifted');
  }
  assertObject(baseline.corpusMeta, 'corpusMeta');
  if (!Object.keys(baseline.corpusMeta).length) throw new Error('observed-shape baseline corpusMeta is empty');
  assertExactKeys(baseline.manifests, 'manifests', [
    'detectorTree', 'executionTree', 'scanTree', 'sourceTree',
  ]);
  for (const [name, manifest] of Object.entries(baseline.manifests)) assertManifest(manifest, name);
  assertTreeRelations(baseline.manifests);
  const sentinel = validateSentinel(baseline.sentinel);
  validateStats(baseline.scanStats, baseline.manifests.scanTree, sentinel);
  const identities = validateInventory(baseline.inventory, baseline.manifests.scanTree);
  if (baseline.total !== identities || baseline.identities !== identities) {
    throw new Error(`observed-shape baseline totals are inconsistent: total=${baseline.total}, identities=${baseline.identities}, rows=${identities}`);
  }
  const receipt = validateMigrationReceipt(baseline.migrationReview, baseline);
  assertExactKeys(baseline.scannerProvenance, 'scannerProvenance', [
    'detectorDigest', 'executionTreeDigest', 'scanTreeDigest', 'sourceTreeDigest',
    'unscannedInputDigest',
  ]);
  const scannedPaths = new Set(baseline.manifests.scanTree.entries.map((entry) => entry.path));
  const expectedProvenance = {
    detectorDigest: baseline.manifests.detectorTree.digest,
    executionTreeDigest: baseline.manifests.executionTree.digest,
    scanTreeDigest: baseline.manifests.scanTree.digest,
    sourceTreeDigest: baseline.manifests.sourceTree.digest,
    unscannedInputDigest: digestOf(baseline.manifests.sourceTree.entries
      .filter((entry) => !scannedPaths.has(entry.path))),
  };
  if (canonicalJson(baseline.scannerProvenance) !== canonicalJson(expectedProvenance)
    || receipt.currentDetectorDigest !== expectedProvenance.detectorDigest) {
    throw new Error('observed-shape baseline scanner provenance disagrees with its manifests or migration genesis');
  }
  assertExactKeys(baseline.digests, 'digests', [
    'corpusMeta', 'inventory', 'manifests', 'migrationReview', 'scanStats', 'sentinel',
  ]);
  for (const [name, value] of Object.entries({
    corpusMeta: baseline.corpusMeta,
    inventory: baseline.inventory,
    manifests: baseline.manifests,
    migrationReview: baseline.migrationReview,
    scanStats: baseline.scanStats,
    sentinel: baseline.sentinel,
  })) {
    if (!SHA256.test(baseline.digests[name] || '') || baseline.digests[name] !== digestOf(value)) {
      throw new Error(`observed-shape baseline ${name} digest mismatch`);
    }
  }
  return baseline;
}

/* ══ HEURISTIC-LEAF ENVELOPES — 4–9 retired, 10 live ═══════════════════════ */

/**
 * ⛔ RETIRED — the UNFILTERED heuristic-leaf definition (CR-OSR-FREEZE-3-R1).
 * Kept executable so the committed schema-4 genesis stays verifiable and so the
 * schema-4 → schema-5 migration validates its own predecessor envelope with the
 * governed law rather than an ad-hoc one. NEVER redefined in place.
 */
export function validateSchema4Baseline(baseline) {
  return validateLeafBaseline(baseline, RETIRED_UNFILTERED_LEAF_BASELINE_SCHEMA);
}

/**
 * ⛔ RETIRED — the M6-and-M8/M9-only filtered definition (CR-OSR-FREEZE-6-R2).
 * Kept executable for the same two reasons schema 4's validator is: the
 * committed schema-5 genesis stays verifiable, and the schema-5 → schema-6
 * migration validates its own predecessor envelope with the governed law rather
 * than an ad-hoc one. NEVER redefined in place.
 */
export function validateSchema5Baseline(baseline) {
  return validateLeafBaseline(baseline, RETIRED_FILTERED_LEAF_BASELINE_SCHEMA);
}

/** ⛔ RETIRED — the surface-filtered numeric heuristic-leaf definition. */
export function validateSchema6Baseline(baseline) {
  return validateLeafBaseline(baseline, RETIRED_SURFACE_FILTERED_LEAF_BASELINE_SCHEMA);
}

/** ⛔ RETIRED — schema 6's numeric rows plus the re-admitted explained-writer
 *  rows, with sparse content-addressed row tags. */
export function validateSchema7Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_BANKED_EXPLAINED_WRITER_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/**
 * ⛔ RETIRED — schema 7's tagged numeric topology envelope after the governed
 * builder gained its opt-in scalar second consumer. Kept executable for the
 * same two reasons every retired validator is: the committed schema-8 genesis
 * stays verifiable, and the schema-8 → schema-9 migration validates its own
 * predecessor envelope with the governed law rather than an ad-hoc one.
 * NEVER redefined in place.
 */
export function validateSchema8Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_CORPUS_COVERAGE_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/**
 * ⛔ RETIRED — schema 8's tagged numeric topology envelope re-governed to the
 * landed post-EP-1 detector and unscanned inputs, with the bank grown by the
 * four declared eventLog explained-writer identities. Kept executable for the
 * same two reasons every retired validator is: the committed schema-9 genesis
 * stays verifiable, and the schema-9 → schema-10 migration validates its own
 * predecessor envelope with the governed law rather than an ad-hoc one.
 * NEVER redefined in place.
 */
export function validateSchema9Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_EPOCH_DARK_CORPUS_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The LIVE authority — schema 9's tagged numeric topology envelope and its
 *  eight-identity bank, unchanged, re-governed to the two regenerated
 *  subject-but-unscanned prose leaves and the added package.json lint-staged
 *  binding. Nothing is declared, retuned or widened by this rung. */
export function validateSchema10Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_PROSE_REGEN_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 10's tagged numeric topology envelope re-governed
 *  to the repaired detector and a bank grown to nine. Re-bound to its own LITERAL
 *  now that the authority has moved to 12, exactly as `validateSchema10Baseline`
 *  was when 11 landed: a retired validator that reads `BASELINE_SCHEMA` stops
 *  validating the rung it is named after the moment the number moves. */
export function validateSchema11Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_TREASURY_ADMISSION_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 11's tagged envelope grown by the three genesis rows.
 *  Re-bound to its own LITERAL now that the authority has moved to 13, exactly as its
 *  predecessors were: a retired validator that reads `BASELINE_SCHEMA` stops validating
 *  the rung it is named after the moment the number moves. */
export function validateSchema12Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_GENESIS_TIES_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 12's tagged envelope re-governed to the dropped
 *  `three` production dependency. Re-bound to its own LITERAL now that the authority
 *  has moved to 14, exactly as its predecessors were: a retired validator that reads
 *  `BASELINE_SCHEMA` stops validating the rung it is named after the moment the
 *  number moves. */
export function validateSchema13Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_DEAD_DEPENDENCY_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 13's tagged envelope re-governed to the WIDENED
 *  clause 4 of the virtual-dormant-writer door. Re-bound to its own LITERAL now that
 *  the authority has moved to 15, exactly as its predecessors were: a retired
 *  validator that reads `BASELINE_SCHEMA` stops validating the rung it is named after
 *  the moment the number moves. */
export function validateSchema14Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_PRESET_LIGHT_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 15's tagged envelope re-governed to the churn rule's
 *  stable-core guard. Re-bound to its own LITERAL now that the authority has moved to 16,
 *  exactly as its predecessors were: a retired validator that reads `BASELINE_SCHEMA`
 *  stops validating the rung it is named after the moment the number moves. */
export function validateSchema15Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_STABLE_CORE_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 16's tagged envelope re-governed to the
 *  virtual-dormant-writer door's shape-scoped clause 1 and its companion-gate clause 2.
 *  Re-bound to its own LITERAL now that the authority has moved to 17, exactly as its
 *  predecessors were: a retired validator that reads `BASELINE_SCHEMA` stops validating
 *  the rung it is named after the moment the number moves. */
export function validateSchema16Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_COMPANION_GATE_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 17's tagged envelope re-governed to a corpus that can
 *  observe a stress-gated writer. Re-bound to its own LITERAL now that the authority has
 *  moved to 18, exactly as its predecessors were: a retired validator that reads
 *  `BASELINE_SCHEMA` stops validating the rung it is named after the moment the number
 *  moves. */
export function validateSchema17Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_STRESS_TOPOLOGY_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** RETIRED — schema 18's tagged envelope re-governed to a declared M8/M9 bank of EIGHT
 *  rather than nine. Bound to its own LITERAL, exactly as every retired validator above is:
 *  a retired validator that reads `BASELINE_SCHEMA` stops validating the rung it is named
 *  after the moment the number moves. */
export function validateSchema18Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_LINEAGE_REANCHOR_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 19's tagged envelope, re-governed by schema 20 to a write
 *  that refuses to strand the bank's hand-owned twins. Re-bound to its own LITERAL now that
 *  the authority has moved to 20, for the same reason as every retired validator above. */
export function validateSchema19Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_EXEMPTION_RETIREMENT_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 20's tagged envelope, re-governed by schema 21 to a
 *  register that admits the relationships assembler's three rows. Re-bound to its own
 *  LITERAL now that the authority has moved to 21, for the same reason as every retired
 *  validator above. */
export function validateSchema20Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_BANK_FENCE_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 21's tagged envelope, re-governed by schema 22 to a
 *  register that follows the relationships assembler down into `src/domain`. Re-bound to
 *  its own LITERAL now that the authority has moved to 22, for the same reason as every
 *  retired validator above. */
export function validateSchema21Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_RELATIONSHIPS_MOUNT_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 22's tagged envelope, re-governed by schema 23 to a register
 *  that admits the edit mode's four save-time reads and declares their two identities. Re-bound
 *  to its own LITERAL now that the authority has moved to 23, for the same reason as every
 *  retired validator above. */
export function validateSchema22Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_DOMAIN_READER_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 23's tagged envelope, re-governed by schema 24 to a register
 *  that admits the urban band's corpus re-deal. Re-bound to its own LITERAL now that the
 *  authority has moved to 24, for the same reason as every retired validator above. */
export function validateSchema23Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_EDIT_MODE_READERS_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 24's tagged envelope, re-governed by schema 25 to the
 *  2026-10 advisory lockfile bump. Re-bound to its own LITERAL now that the authority has
 *  moved to 25, for the same reason as every retired validator above. */
export function validateSchema24Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_CORPUS_REDEAL_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 25's tagged envelope, re-governed by schema 26 to the fed
 *  world. Re-bound to its own LITERAL now that the authority has moved to 26, for the same
 *  reason as every retired validator above. */
export function validateSchema25Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_ADVISORY_LOCKFILE_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 26's tagged envelope, re-governed by schema 27 to the
 *  rung-1 window. Re-bound to its own LITERAL now that the authority has moved to 27, for the
 *  same reason as every retired validator above. */
export function validateSchema26Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_FED_WORLD_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 27's tagged envelope, re-governed by schema 28 to the
 *  tier-change coverage pass. Re-bound to its own LITERAL now that the authority has moved to
 *  28, for the same reason as every retired validator above. */
export function validateSchema27Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_WINDOW_RUNG1_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 28's tagged envelope, re-governed by schema 29 to the
 *  migration-direction declaration. Re-bound to its own LITERAL now that the authority has moved
 *  to 29, for the same reason as every retired validator above. */
export function validateSchema28Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_TIER_COVERAGE_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 29's tagged envelope, re-governed by schema 30 to the people
 *  car's cast. Re-bound to its own LITERAL now that the authority has moved to 30, for the same
 *  reason as every retired validator above. */
export function validateSchema29Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_MIGRATION_DIRECTION_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 30's tagged envelope, re-governed by schema 31 to the people
 *  car's landing. Re-bound to its own LITERAL now that the authority has moved to 31. */
export function validateSchema30Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_PEOPLE_CAST_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 31's tagged envelope (the people car's genesis), re-governed by
 *  schema 32 to MERGE-CAR. Re-bound to its own LITERAL now that the authority has moved to 32. */
export function validateSchema31Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_PEOPLE_LANDING_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 32's tagged envelope (MERGE-CAR), re-governed by schema 33 to
 *  MERGE-WAVE at the W2 DEF merge. Re-bound to its own LITERAL now that the authority has moved to 33. */
export function validateSchema32Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_CAR_MERGE_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 33's tagged envelope (MERGE-WAVE, W2 DEF), re-governed by schema 34 to
 *  MERGE-WAVE at the FIX-FOOD-ISOLATION merge. Re-bound to its own LITERAL now that the authority has moved. */
export function validateSchema33Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_WAVE_W2_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 34's tagged envelope (MERGE-WAVE, FIX-FOOD-ISOLATION), re-governed by
 *  schema 35 to MERGE-WAVE at the FIX-PUBLIC-VEIL merge. Re-bound to its own LITERAL. */
export function validateSchema34Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_WAVE_FOOD_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 35's tagged envelope (MERGE-WAVE, FIX-PUBLIC-VEIL), re-governed by
 *  schema 36 to MERGE-TRAIN at the ALLEGIANCE-CAR1 merge. Re-bound to its own LITERAL. */
export function validateSchema35Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_WAVE_VEIL_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 36's tagged envelope (MERGE-TRAIN, ALLEGIANCE-CAR1), re-governed by
 *  schema 37 to MERGE-TRAIN at the ALLEGIANCE-CAR2 merge. Re-bound to its own LITERAL. */
export function validateSchema36Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_TRAIN_CAR1_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 37's tagged envelope (MERGE-TRAIN, ALLEGIANCE-CAR2), re-governed by
 *  schema 38 to MERGE-TRAIN at the ALLEGIANCE-CAR3 merge. Re-bound to its own LITERAL. */
export function validateSchema37Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_TRAIN_CAR2_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 38's tagged envelope (MERGE-TRAIN, ALLEGIANCE-CAR3), re-governed by
 *  schema 39 to MERGE-TRAIN at the ALLEGIANCE-CAR4 merge. Re-bound to its own LITERAL. */
export function validateSchema38Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_TRAIN_CAR3_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 39's tagged envelope (MERGE-TRAIN, ALLEGIANCE-CAR4), re-governed by
 *  schema 40 to the public prose writer's admission (SW-B7b). Re-bound to its own LITERAL. */
export function validateSchema39Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_TRAIN_CAR4_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 40's tagged envelope (SW-B7b, the public prose writer), re-governed by
 *  schema 41 to the played-worlds writer's admission. Re-bound to its own LITERAL. */
export function validateSchema40Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_PUBLIC_PROSE_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 41's tagged envelope (the played-worlds writer), re-governed by schema 42
 *  to the agreement lane's tier seed (STOP 47a). Re-bound to its own LITERAL. */
export function validateSchema41Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_PLAYED_WORLDS_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 42's tagged envelope (the agreement lane's tier seed), re-governed by schema 43
 *  to the close of the round of 2026-11-14/15 (OR2). Re-bound to its own LITERAL. */
export function validateSchema42Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_AGREE_TIER_SEED_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 43's tagged envelope (the close of the round), re-governed by schema 44 to the
 *  close's final pass. Re-bound to its own LITERAL. */
export function validateSchema43Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_CLOSE_ROUND_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 44's tagged envelope (the close's final pass), re-governed by schema 45 to the
 *  last close. Re-bound to its own LITERAL. */
export function validateSchema44Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_FINAL_PASS_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 45's tagged envelope (the last close), re-governed by schema 46 to the fortune
 *  merits writer's admission. Re-bound to its own LITERAL. */
export function validateSchema45Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_LAST_CLOSE_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 46's tagged envelope (the fortune merits writer's admission), re-governed by schema 47 to
 *  the rename tail's two save-time writers. Re-bound to its own LITERAL. */
export function validateSchema46Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_FORTUNE_MERITS_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority — schema 47's tagged envelope (the rename tail's two save-time writers), re-governed by schema 48
 *  to THE CLOSE (the `ws` advisory lockfile and master's ledger-leak cure merged into the line). Re-bound to its own LITERAL. */
export function validateSchema47Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_RENAME_TAIL_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The RETIRED authority, schema 48's tagged envelope (THE CLOSE), re-governed by schema 49 to the text cleaner's lockfile
 *  bump. Re-bound to its own LITERAL. */
export function validateSchema48Baseline(baseline) {
  return validateLeafBaseline(
    baseline,
    RETIRED_CLOSE_MERGE_BASELINE_SCHEMA,
    { tagged: true },
  );
}

/** The LIVE envelope validator, bound to `BASELINE_SCHEMA` (schema 49, the text cleaner's lockfile bump). */
export function validateSchema49Baseline(baseline) {
  return validateLeafBaseline(baseline, BASELINE_SCHEMA, { tagged: true });
}

/** The heuristic detector emits exactly these four telemetry fields. Requiring
 *  the key set EXACTLY (a total positive predicate, never a blocklist of
 *  exact-only fields) means a mode mix-up — an exact-origin stats record pasted
 *  into a schema-4 envelope — fails closed instead of validating on a subset. */
const HEURISTIC_STATS_KEYS = ['files', 'reads', 'resolved', 'unresolved'];
/** `scanSentinelOf('legacy-leaf', …)` returns exactly these three. */
const HEURISTIC_SENTINEL_KEYS = ['usableShapes', 'totalKeys', 'resolvedReads'];

function validateHeuristicSentinel(sentinel) {
  assertExactKeys(sentinel, 'sentinel', HEURISTIC_SENTINEL_KEYS);
  for (const key of HEURISTIC_SENTINEL_KEYS) positiveSafeInteger(sentinel[key], `sentinel.${key}`);
  return sentinel;
}

function validateHeuristicStats(stats, scanTree, sentinel) {
  assertExactKeys(stats, 'scanStats', HEURISTIC_STATS_KEYS);
  for (const key of ['files', 'reads', 'resolved']) {
    positiveSafeInteger(stats[key], `scanStats.${key}`);
  }
  nonNegativeSafeInteger(stats.unresolved, 'scanStats.unresolved');
  if (stats.files !== scanTree.entries.length
    || stats.reads !== stats.resolved + stats.unresolved
    || stats.resolved !== sentinel.resolvedReads) {
    throw new Error('observed-shape baseline scanStats disagree with its scan tree or sentinel');
  }
  return stats;
}

function validateHeuristicInventory(inventory, scanTree) {
  assertObject(inventory, 'inventory');
  const files = Object.keys(inventory);
  if (!files.length) throw new Error('observed-shape baseline inventory must not be empty');
  const scanPaths = new Set(scanTree.entries.map((entry) => entry.path));
  let identities = 0;
  let total = 0;
  for (const file of files) {
    if (!CANONICAL_SRC_PATH.test(file) || !scanPaths.has(file)) {
      throw new Error(`observed-shape baseline inventory file is not a canonical scanned source: ${JSON.stringify(file)}`);
    }
    for (const count of Object.values(assertBaselineRow(inventory[file], file))) {
      identities += 1;
      total += count;
      if (!Number.isSafeInteger(total)) {
        throw new Error('observed-shape baseline inventory totals exceed safe integer range');
      }
    }
  }
  return { identities, total };
}

/**
 * ⭐⭐ THE HEURISTIC-LEAF MIGRATION RECEIPT — ONE GOVERNED HEURISTIC DETECTOR.
 *
 * Deliberately NOT the schema-3 receipt validator with a flag: see the module
 * header. The key set is identical (so the receipt stays one shape across all
 * three definitions and `validateGovernedMigration` needs no new assembly), but
 * the EQUALITIES are stronger, and they say what the leaf schemas actually
 * claim:
 *
 *   schema 3    "current" = the exact detector, "legacy" = the governed heuristic
 *               detector; the two tool digests DIFFER (only the legacy one folds
 *               in `legacyAlgorithm`).
 *   schema 4-9  there is no second detector. The heuristic leg IS the current
 *               authority, so current* === legacy* in EVERY field — including the
 *               artifact digest and the scanner-tool digest, which must both
 *               reconstruct from the FROZEN legacy algorithm. A receipt naming an
 *               exact-detector tool digest as "current" is refused: that would be
 *               a leaf baseline claiming provenance from an instrument that
 *               cannot complete a full-tree scan.
 *
 * ⭐ WHERE THE LEAF POST-FILTERS ARE CONTENT-ADDRESSED, since they are not a
 * field of their own: `SHAPE_FAMILY_FILTER`, `CLASS_A_PROTECTED_IDENTITIES`,
 * `DOM_GLOBAL_RECEIVER_ROOTS`, `LANGUAGE_SURFACE_RESIDUAL_KEYS` and
 * `EXPLAINED_WRITER_EXEMPTIONS` all live in `check-observed-shape-readers.mjs`,
 * which is one of the eleven governed `scannerToolFiles()` paths and therefore
 * inside `detectorTreeDigest` — a field this receipt binds and the gate compares
 * against the live tree on every run. Retuning a threshold, widening a declared
 * root set or adding an exemption MOVES that digest and reds the gate, exactly
 * as editing the detector does. The filters are governed by the same mechanism
 * as the detector, not by a second one.
 */
function validateHeuristicMigrationReceipt(receipt, baseline) {
  assertObject(receipt, 'migrationReview');
  assertExactKeys(receipt, 'migrationReview', [
    ...REQUIRED_RECEIPT_DIGESTS, ...REQUIRED_RECEIPT_SHAS,
  ]);
  for (const key of REQUIRED_RECEIPT_DIGESTS) {
    if (!SHA256.test(receipt[key] || '')) {
      throw new Error(`observed-shape baseline migrationReview.${key} must be a SHA-256 digest`);
    }
  }
  for (const key of REQUIRED_RECEIPT_SHAS) {
    if (!FULL_GIT_SHA.test(receipt[key] || '')) {
      throw new Error(`observed-shape baseline migrationReview.${key} must be a full Git SHA`);
    }
  }
  if (receipt.legacyAlgorithmBaseSha !== LEGACY_ALGORITHM_BASE_SHA) {
    throw new Error('observed-shape baseline migration receipt names an ungoverned legacy algorithm');
  }
  if (receipt.subjectSha !== receipt.currentScannerSha
    || receipt.subjectSha !== receipt.legacyScannerSha
    || receipt.detectorTreeDigest !== receipt.currentDetectorDigest
    || receipt.detectorTreeDigest !== receipt.legacyDetectorDigest) {
    throw new Error('observed-shape baseline migration receipt does not bind one committed detector execution');
  }
  if (receipt.currentArtifactDigest !== receipt.legacyArtifactDigest
    || receipt.currentScannerToolDigest !== receipt.legacyScannerToolDigest) {
    throw new Error(`observed-shape schema-${baseline.schema} migration receipt does not bind ONE heuristic authority:`
      + ' the current artifact and scanner tool must be the governed legacy-leaf detector itself');
  }
  const legacyAlgorithm = governedLegacyAlgorithmOf(baseline.manifests.detectorTree);
  const expectedLegacyToolDigest = scannerToolDigestOf({
    scannerSha: receipt.legacyScannerSha,
    detectorTreeDigest: receipt.legacyDetectorDigest,
    legacyAlgorithm,
  });
  const expectedScanConfigDigest = digestOf({
    corpusGraphSchema: 2,
    minRows: baseline.minRows,
    originMinRows: baseline.originMinRows,
  });
  if (receipt.legacyScannerToolDigest !== expectedLegacyToolDigest
    || receipt.scanConfigDigest !== expectedScanConfigDigest) {
    throw new Error('observed-shape baseline migration receipt has unreconstructable scanner-tool or scan-config provenance');
  }

  // At migration genesis the baseline is frozen against the subject commit
  // itself. Later shrink-only maintenance advances frozenAtSha while the
  // immutable migration receipt remains unchanged, so only the genesis envelope
  // can (and must) prove these artifact-to-baseline relations directly.
  if (baseline.frozenAtSha === receipt.subjectSha) {
    if (receipt.scanTreeDigest !== baseline.manifests.scanTree.digest
      || receipt.sourceTreeDigest !== baseline.manifests.sourceTree.digest
      || receipt.detectorTreeDigest !== baseline.manifests.detectorTree.digest
      || receipt.executionTreeDigest !== baseline.manifests.executionTree.digest
      || receipt.targetInventoryDigest !== digestOf(baseline.inventory)) {
      throw new Error('observed-shape migration-genesis receipt disagrees with its frozen manifests or target inventory');
    }
  }
  return receipt;
}

/**
 * The heuristic-leaf envelope. Same 16 keys as schema 3; leaf identities with
 * multiplicity, heuristic telemetry, and a one-detector migration receipt.
 *
 * ⚠ `schema` IS AN ARGUMENT, NOT A CONSTANT READ FROM MODULE SCOPE. Schemas 4
 * through 9 share this law exactly (see the module header for why sharing is
 * right here and wrong for schema 3); what must never be shared is WHICH number
 * each accepts, so each entry point below supplies its own and a pin drives
 * every direction of the refusal.
 */
function validateRowTags(rowTags, inventory) {
  assertObject(rowTags, 'rowTags');
  for (const [file, row] of Object.entries(rowTags)) {
    if (!CANONICAL_SRC_PATH.test(file) || !Object.hasOwn(inventory, file)) {
      throw new Error(`observed-shape baseline rowTags file has no matching inventory row: ${JSON.stringify(file)}`);
    }
    assertObject(row, `rowTags row ${file}`);
    if (!Object.keys(row).length) {
      throw new Error(`observed-shape baseline rowTags row is empty: ${file}`);
    }
    for (const [identity, tag] of Object.entries(row)) {
      parseLeafBaselineIdentity(identity);
      if (!Object.hasOwn(inventory[file], identity)) {
        throw new Error(`observed-shape baseline rowTags address has no matching inventory identity: ${file} / ${identity}`);
      }
      assertExactKeys(tag, `rowTags[${JSON.stringify(file)}][${JSON.stringify(identity)}]`, [
        'reason', 'rule',
      ]);
      if (tag.rule !== 'explained-writer') {
        throw new Error(`observed-shape baseline rowTags rule must be "explained-writer": ${file} / ${identity}`);
      }
      if (typeof tag.reason !== 'string' || tag.reason !== tag.reason.trim()
        || tag.reason.length < 1 || tag.reason.length > 240
        || [...tag.reason].some((character) => {
          const code = character.charCodeAt(0);
          return code <= 31 || code === 127;
        })) {
        throw new Error(`observed-shape baseline rowTags reason must be a 1-240 character trimmed single-line string: ${file} / ${identity}`);
      }
    }
  }
  return rowTags;
}

function validateLeafBaseline(baseline, schema, { tagged = false } = {}) {
  assertExactKeys(baseline, `schema-${schema} envelope`, [
    '_doc', 'corpusMeta', 'digests', 'frozen', 'frozenAtSha', 'identities',
    'inventory', 'manifests', 'migrationReview', 'minRows', 'originMinRows',
    ...(tagged ? ['rowTags'] : []),
    'scanStats', 'scannerProvenance', 'schema', 'sentinel', 'total',
  ]);
  if (baseline.schema !== schema) {
    throw new Error(`observed-shape baseline is not schema ${schema}`);
  }
  if (!Array.isArray(baseline._doc) || !baseline._doc.length
    || baseline._doc.some((line) => typeof line !== 'string' || !line)) {
    throw new Error('observed-shape baseline documentation is malformed');
  }
  if (!DATE.test(baseline.frozen || '') || !FULL_GIT_SHA.test(baseline.frozenAtSha || '')) {
    throw new Error('observed-shape baseline freeze provenance is malformed');
  }
  if (baseline.minRows !== MIN_ROWS || baseline.originMinRows !== ORIGIN_MIN_ROWS) {
    throw new Error('observed-shape baseline threshold constants drifted');
  }
  assertObject(baseline.corpusMeta, 'corpusMeta');
  if (!Object.keys(baseline.corpusMeta).length) throw new Error('observed-shape baseline corpusMeta is empty');
  assertExactKeys(baseline.manifests, 'manifests', [
    'detectorTree', 'executionTree', 'scanTree', 'sourceTree',
  ]);
  for (const [name, manifest] of Object.entries(baseline.manifests)) assertManifest(manifest, name);
  assertTreeRelations(baseline.manifests);
  const sentinel = validateHeuristicSentinel(baseline.sentinel);
  validateHeuristicStats(baseline.scanStats, baseline.manifests.scanTree, sentinel);
  const { identities, total } = validateHeuristicInventory(
    baseline.inventory,
    baseline.manifests.scanTree,
  );
  if (tagged) validateRowTags(baseline.rowTags, baseline.inventory);
  if (baseline.total !== total || baseline.identities !== identities) {
    throw new Error(`observed-shape baseline totals are inconsistent: total=${baseline.total}, identities=${baseline.identities}, rows=${identities}, counts=${total}`);
  }
  const receipt = validateHeuristicMigrationReceipt(baseline.migrationReview, baseline);
  assertExactKeys(baseline.scannerProvenance, 'scannerProvenance', [
    'detectorDigest', 'executionTreeDigest', 'scanTreeDigest', 'sourceTreeDigest',
    'unscannedInputDigest',
  ]);
  const scannedPaths = new Set(baseline.manifests.scanTree.entries.map((entry) => entry.path));
  const expectedProvenance = {
    detectorDigest: baseline.manifests.detectorTree.digest,
    executionTreeDigest: baseline.manifests.executionTree.digest,
    scanTreeDigest: baseline.manifests.scanTree.digest,
    sourceTreeDigest: baseline.manifests.sourceTree.digest,
    unscannedInputDigest: digestOf(baseline.manifests.sourceTree.entries
      .filter((entry) => !scannedPaths.has(entry.path))),
  };
  if (canonicalJson(baseline.scannerProvenance) !== canonicalJson(expectedProvenance)
    || receipt.currentDetectorDigest !== expectedProvenance.detectorDigest) {
    throw new Error('observed-shape baseline scanner provenance disagrees with its manifests or migration genesis');
  }
  assertExactKeys(baseline.digests, 'digests', [
    'corpusMeta', 'inventory', 'manifests', 'migrationReview',
    ...(tagged ? ['rowTags'] : []), 'scanStats', 'sentinel',
  ]);
  for (const [name, value] of Object.entries({
    corpusMeta: baseline.corpusMeta,
    inventory: baseline.inventory,
    manifests: baseline.manifests,
    migrationReview: baseline.migrationReview,
    ...(tagged ? { rowTags: baseline.rowTags } : {}),
    scanStats: baseline.scanStats,
    sentinel: baseline.sentinel,
  })) {
    if (!SHA256.test(baseline.digests[name] || '') || baseline.digests[name] !== digestOf(value)) {
      throw new Error(`observed-shape baseline ${name} digest mismatch`);
    }
  }
  return baseline;
}
