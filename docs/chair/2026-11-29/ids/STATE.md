# IDS-DESIGN: STATE (for a fresh seat resuming from this branch alone)

Branch `lane/ids-design-2026-11-29`. The design: `IDS-DESIGN.md` beside this file; **section 9 holds the FINAL rulings and
the FINAL build order** (sections 0 to 8 are the measured record they rest on). Probes: `probes/` (each `.txt` is a
runnable file renamed; the `zz_*.test.js.txt` ones go into `tests/domain/` of a SCRATCH worktree, run with
`PLAN=<plan-C.json|plan-V.json> OUT=<file.jsonl> npx vitest run tests/domain/<file>`). Results: `results/` (summaries) and
`results/raw/` (per-town rows). The corpora: `git show origin/lane/chair-2026-11-08:docs/chair/2026-11-27/eleventh/rmeasure/tools/plan-C.json`
(and `plan-V.json`). The page harness: `probes/cfg-harness.jsx.txt` with the record's `rename/tools/rename-harness.jsx`
and `rboot-plain.mjs` (chair branch) and `rename/build/tools/build-k3.mjs`. Nothing under `src` or `tests` was changed.
THE RULING READER: "THE DESIGN STANDS IF AMENDED" (`lane/reader-ids-design-2026-11-29` at 8da4d46c6); the amendments are
met in section 9. **THE BUILD IS NOT THIS SEAT's**: it begins after 124b lands, by a seat the chair starts from this branch.

## THE FINAL RULINGS (the chair, on the reader's verdict)
- **R1. K = THE STRETCHED KEY OF THE SEED** (`sha256` iterated over `"<seed>|ids"`; about 160 rounds suffice). No
  per-town secret.
- **R2. THE ENTROPY IS THE WALL**: the page's own first-step check costs about 10 µs a guess (CONFIRMED, 120 of 120
  populations reproduced), so the stretch's rounds are a performance choice. `SEED_ENTROPY_LEN` 6 -> 13 (red first at 6,
  green at 13, 1,800 of 1,800 fixed-seed births unchanged). The owner's sentence on an existing minted seed: section 9.
- **R3. A COUP KEEPS THE SEAT ROW's `eid`** and with it that row's `eid`-keyed picks: a behaviour change, stated; the
  goldens that show it are the owner's to sign.
- **R4. THE CARRY IN THIS RELEASE (IDS-2b), BEFORE THE FIRST USES**: after `rederive`, a row matching the record before
  it by KIND, NAME and OCCURRENCE keeps its `eid`; every other row takes a fresh one in the re-derivation's domain;
  written on the row object (the Defense copies follow). Proved on 540 + 540 runs: 0 ids on another entity, 0 duplicates,
  0 removed ids reused; the honorific equal to the name key in every run (by index: 2,265 | 2,995 against 40 | 252). The
  voices' card under the carry: worse than the name key in 72 runs, better in 60, equal in 197 (a new row's key re-rolls
  their shared ranking either way). THE RULE IS SUBJECT TO THE READER's NARROW READ (asked by the chair: a renamed row
  re-derived; two rows of one name and kind when one is removed; a row removed and born again; a coup; an import): if it
  finds a hole, this seat amends the rule.
- **Q7. THE VEIL's ADDRESSES AND THE DOOR ID STAY ON NAMES** this release.
- **R5. IDS-8 FOR NEW TOWNS ONLY**: `viewSeedOf(s) = isNewTownId(s.id) ? s.id : (s._seed ?? s.id)` (a new town's stored
  random id `t_` + 16 hex). Old towns' owner pages: 0 of 1,260 views moved (C and V). THE OLD-TOWN MAP MISMATCH (a
  reader's v1 map equal to the owner's on 0 of 360) IS A NAMED LIMIT OF THE RELEASE, told to the owner; an opt-in "match my
  players' map" is named for after.
- **R6.** The random stored id for new towns (minted beside `generateSeed` in `kernel/prng.js`); the two sentences; the
  count query: as ruled.

## THE BUILD's ORDER (FINAL; each unit its own commit, red first, its proof in section 6 and 9)
1. The entropy raise and the random new-town id: first, on the leak's lane or the line, as ruled.
2. **IDS-0** the guard (test only) → **IDS-1** the writer (`domain/entityIds.js`, the stretched key; writer-reach's eight
   DARK rows by its door; the fork census and the espionage fence re-recorded) → **IDS-2** old towns minted at the owner's
   load where `_seed` is held → **IDS-2b** the carry → **IDS-3** the later writers (event rows by the event's id, a tier's
   rows, a DM newcomer's random `eid`, the coup keeps, imports carry).
3. The first uses: **IDS-4** the honorific → **IDS-5** the conflict hook → **IDS-8** the view seeders, new towns only →
   **IDS-6** the second homes (after the leak's cure) → **IDS-7** the voices' power card (after the voices lane).

## WHAT GOES TO THE SHARE VEIL (not the ids')
- The served veiled faces count the hidden houses (1,556 of 1,558 C, 1,361 of 1,361 V; introduced by `48bcc1f3e`, not on
  master): a hidden house's people should leave the served record with it.
- A renamed power's born name in served person ids (`npc_power_<born slug>`: 302 people on 243 C towns, 232 on 180 V).
- The veiled faces' ids made from the stretched key (not `sha256(seed|slug)`) in the veil's cure.
- Its allow-list: `eid` on `institutions[]`, `powerStructure.factions[]`, `defenseProfile.institutions.*[]`; its addresses
  stay on names (Q7).

## WHAT THE OWNER SIGNS AND DECIDES
- The goldens and reference records the writer moves (one cause stated), writer-reach's eight DARK rows, the coup's
  behaviour change (R3).
- The rebuild of the committed edge bundles: `engineBundle.js` (the writer), and `engineBundle.js`,
  `aiOutputSchemaBundle.js`, `aiCharterBundle.js` (the entropy raise). A seat never rebuilds an edge bundle.
- The sizes (`tools/sizes.mjs` on a fresh build, in IDS-1; not yet measured).
- The two sentences (the seed field; the share dialog) for his veto; the shape-only count query of towns already public
  with a guessable seed, to run himself; telling their owners (no other cure).
- The old towns' map mismatch as a named limit; the opt-in after the release.

## STILL OPEN (each with its measure; section 7)
Q1 the window between an old town's owner load and his next save (the reader recommends: accept); Q2 the mint time
(no served field; the gallery's `published_at` bounds it, PLAUSIBLE); Q3 lineage seeds; Q5 `mintClaimedId` can re-deal a
removed newcomer's layer id (does not reach `eid`); Q8 people's ids (after the release or a unit measured first); Q9 the
residuals under the id key (spellings; the voices' kind-from-name, K3's); Q10 the engine bundle until rebuilt (IDS-2 mints
the same values at load: the reader CONFIRMED 432 of 432).

## NEXT FOR THIS SEAT
- Answer the ruling reader's narrow read of the carry rule (R4) if it finds a hole: amend the rule, re-run
  `probes/zz_rederive_uses.test.js.txt` and `zz_rederive_voices.test.js.txt`, push.
- Nothing else is this seat's: the build starts after 124b, by the chair's seat.
