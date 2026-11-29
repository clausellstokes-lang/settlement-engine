<!-- ======================================================================
FOR A FRESH READER ON ANOTHER ACCOUNT — how to finish from this branch alone
(the chair's ask, kept current). Branch: lane/reader-ids-design-2026-11-29.
STATE: the review is COMPLETE. Verdict below = STANDS IF AMENDED; K = stretched key.

HOW TO RUN THE PROBES (they live in probes/*.mjs.txt — drop the .txt to run):
  1. `npm ci && npx husky` in the checkout.
  2. Cut two scratch worktrees OUTSIDE the repo and symlink node_modules into each:
       git worktree add --detach <SCRATCH>/wt-base HEAD
       git worktree add --detach <SCRATCH>/wt-writer HEAD
       ln -s <repo>/node_modules <SCRATCH>/wt-base/node_modules   (same for wt-writer)
  3. In wt-writer, add src/domain/entityIds.js = probes/entityIds.js.txt, and splice
     `stampBirthIds(finalCtx.settlement, seed)` as the LAST write of the birth in
     generateSettlementPipeline.js (after withConflictRelations). IDS_MODE=stretch is the build's rule.
  4. The plans: `git show origin/lane/chair-2026-11-08:docs/chair/2026-11-27/eleventh/rmeasure/tools/plan-C.json` (and plan-V).
  5. Runner: `node probes/run-corpus.mjs <wt> <plan.json> <probe.mjs> <out.jsonl> <k> <of>` shards k-of-`of`.
     - probe-births.mjs  -> (a) opacity + (d) stripped-equal + the four shares. analyze-births.mjs / attack-a.mjs read the jsonl.
     - seed-oracle.mjs <wt> <planDir> <C|V> <idx>  -> (b) the oracle end to end on one town.
     - probe-life.mjs    -> (f) rename, coup, rederive, round trip, DM-full.
     - views.mjs         -> (c) owner-vs-reader view-time draws (run with of=5 for a 1-in-5 sample).
     - oldtown.mjs       -> (e) old-town mint == birth, two devices, unsaved rename.
     - firstuse.mjs      -> (f) the honorific re-deal.
  6. The gates (need a DEEP clone — `git fetch --deepen=1000` so the observed-shape genesis commit is present):
       (cd wt-base|wt-writer && node scripts/check-observed-shape-readers.mjs; echo $?)
       (cd wt-base|wt-writer && node scripts/check-writer-reach.mjs; echo $?)
WHAT IS LEFT (all PLAUSIBLE, none blocks the verdict): the voices power card + conflict-hook re-deal
counts (voices lane tip f3d2c0009, a tree I did not cut); people's-id leaks (design's zz_ids_people/
zz_veiled_faces); the goldens re-record + edge-bundle rebuild (I build nothing); lineage + stored-veil-delta
counts (no hosted database). GPU rates are ESTIMATE.
====================================================================== -->

# THE RULING READER ON IDS-DESIGN (W-10 as amended) — READER IDS-DESIGN, 2026-11-29

> Independent reader, started by the twelfth chair. I built NOTHING under `src` or `tests`; I wrote only these
> notes and scratch probes (under my scratchpad, not committed to the tree — the raw outputs are named per claim
> below and can be regenerated from the probes). Every claim is **CONFIRMED** (I executed it; the probe/command is
> named) or **PLAUSIBLE** (I read it, did not execute) or **ESTIMATE** (marked). Clock from `date -u`.
>
> Read against the design at `lane/ids-design-2026-11-29` **f09cb87e2** (the amendment that added IDS-8, the
> stretch's 2,560-round correction, the veiled faces and the view seeds). Checkout: `lane/reader-ids-design-2026-11-29`
> at 4f59c1358. Scratch trees: `wt-base` (the tip), `wt-writer` (the tip + my own id writer `src/domain/entityIds.js`
> built AS THE DESIGN SPECIFIES: `eid = <h|p>_ + 16 hex of sha256("<K>|eid|<kind>|<n>")`, `K = sha256` iterated over
> `"<seed>|ids"`, stamped as the LAST write of the birth). Proof corpora: the chair's `plan-C.json` / `plan-V.json`
> (900 births each, every size), on `lane/chair-2026-11-08`.

## VERDICT: **THE DESIGN STANDS IF AMENDED.** The amendments are STATEMENTS and two Q-rulings, not repairs of the
core. Every security- and correctness-critical claim I could execute held. On **K: BUILD THE STRETCHED KEY** (I agree
with the design; a per-town minted secret costs a migration and breaks the typed-seed promise to defend against an
adversary who, holding the seed, already has everything). The amendments:

- **A1 (state it — the coup, Q4).** After IDS-4/7 a coup that re-forms the government **keeps the seat row's `eid`**
  (the row is spread `...seat`). I measured 266 C / 351 V towns where a surviving `eid` labels a row the coup renamed.
  This is not a leak and not a page freeze (the first-use picks still re-deal through their OTHER key half — the
  holder's person id, the voices' kind-from-name), but it IS a behaviour change from today: today a coup that renames
  the government re-keys those picks by name; after the switch the `eid`-keyed half holds. The design must STATE "a
  coup that keeps the seat row keeps that row's `eid`-keyed picks" and the owner signs it with the goldens. (CONFIRMED,
  `out/life-*.jsonl`: coup tried on 647 C / 630 V towns, **0 rows lose an `eid`, 0 duplicate `eid`** — uniqueness
  survives the coup.)
- **A2 (rule Q6 + guard Q7 — the re-derivation).** IDS-1/2 stamp `eid` by **birth index** at EVERY birth, and a
  world-fact re-derivation IS a fresh birth, so after a roster-changing edit an `eid` names a DIFFERENT house
  (CONFIRMED, `out/life-*.jsonl`: 540 field-runs of terrain/threat/culture changes, **7,527 C / 9,484 V** index→other-house
  collisions; roster unchanged on only 239 C / 194 V of 540). The design acknowledges this (Q6) and defers the
  "carry ids onto matched rows" to after release. **That deferral is SOUND only because no stored `eid` reference
  crosses a re-derivation in this release.** So Q7 must be ruled WITH it: the veil's addresses must STAY ON NAME this
  release (the design's §4.5 default — `entityIdFor` takes `entity.id`, and `eid` is not `id`, so nothing moves). If
  the share veil moves its stored addresses to `eid` in this release, a stored hide survives a DM's world-fact edit
  pointing at the wrong house. Rule: Q6 deferred, Q7 = addresses stay on name until the carry lands.
- **A3 (correct a number — the content-oracle floor).** The design sets the stretch to ~2,560 rounds to match "a
  thorp's 2.1 ms aborted birth." The real content-oracle floor is **~6 µs a guess**, not 2 ms: an attacker who
  reimplements only the first pipeline step (`createPRNG(seed::resolveConfig)` + the few draws that fix the SERVED
  population/tier) rejects a wrong seed in ~6 µs (CONFIRMED, `createPRNG` + 6 draws = 6.15 µs; and the served town
  `id` = FNV-1a of the seed is cheaper still at 0.49 µs). This does not weaken the design — it STRENGTHENS its own
  conclusion: "the stretch is a margin, not a wall; the wall is the entropy." It also means the stretch's exact
  round-count is **not security-critical** (any value ≳ the content floor is fine, and the owner pays it once at
  birth, never a reader), so 160 or 2,560 is a performance choice, not a security one. The entropy raise (6→13) is the
  real and sufficient defence for minted seeds; a typed seed is lost to the ~6 µs content check regardless, which is
  the owner's-word item the design already names.

Nothing else I ran asks for an amendment. The remaining findings CONFIRM the design.

---

## (a) THE ENTITY ID IS OPAQUE — CONFIRMED (`probes/attack-a.mjs`, `out/attack-a.json`; 1,800 towns, my own writer, K stretched)
On C (900) and V (900), default veil, every hideable house hidden:
| attack | C | V |
|---|---|---|
| ids made / distinct lengths | 37,877 / 1 (18 chars) | 36,307 / 1 |
| collisions in a town / across the corpus | **0 / 0** | **0 / 0** |
| lexical order of served ids vs born order (concordance) | 0.4978 | 0.4981 (a coin) |
| first hex by birth-index decile, χ² (15 d.f.; 25.0 = 5% line) | 6.3–24.4 | 7.9–22.1 (no decile over) |
| the catalogue tried (every name, slug, catalogue id, three constructions) | **0 of 309,663** | **0 of 297,891** |
| wrong keys a reader has (served id, '', 'null', the town-id tail, each straight+stretched, every counter) | **0 of 778,140** | **0 of 751,980** |
| TWO/FOUR shares of one town: a shown row keeps ONE value | 101,663 / 101,663 | 97,936 / 97,936 |
| a hidden house's `eid` served anywhere ELSE on share A (counting leak) | **0** | **0** |
- `n` once ANY preimage is known: with the **seed** known the whole map opens (every `eid` maps to its counter,
  32,849/32,849 C; the gaps count hidden houses exactly on 338/402 C, 283/363 V). Without the seed, one known
  preimage gives one `(kind,n)` pair and nothing about any other id (sha256). **So `n` leaks only through the seed** —
  exactly the ceiling (1)(b) names.
- **16 hex is enough**: 0 collisions in 74,184 ids; the walk-past guard never fired. 64 bits with a per-town keyspace
  of ≤ a few hundred rows is far from the birthday bound.
- **MY OWN EXTRA (folds into Q6):** `K = f(seed)` alone, so `eid(kind,n)` is a pure function of the seed — **byte-identical
  across my C and V towns that share a seed** (900/900 id-sequences equal on the shared prefix). In the product two
  real shares of one town have the same seed AND config (identical rosters — safe), and two forked towns have different
  seeds (anon-fork salt). The only in-product way to get same-seed-different-roster is a world-fact re-derivation —
  which is Q6. Not a veil leak (needs the seed to read `n`), but the design should know the sequence is seed-global.

## (b) THE SEED'S ORACLE — CONFIRMED END TO END on towns of MY choosing (`probes/seed-oracle.mjs`)
From the SERVED record alone (the product's own `projectShareVeil(galleryPayloadFor(born))`, default veil), I recovered
the seed from the served `id` via the corpus-shaped dictionary (`dp-<size>-<0..399>`, 2,400 words — the realistic
attack, no keyspace search), regenerated from the served `config`, and got back what the veil hid:
- **C dp-metropolis-6:** all **8** hidden houses (Smuggling network, Multiple criminal factions, Front businesses,
  Underground network, Underground city, Whisper market, Black market bazaar, Assassins' guild) + 92 people's stripped
  secret/goal/plotHooks; core (institutions/powerStructure/npcs) byte-equal modulo `eid`. recover 3.6 ms, regen 425 ms.
- **C dp-metropolis-25:** 5 hidden houses + 87 people. **V dp-town-46:** the hidden power (The Independent Bloc).
- **The attacker-side arithmetic** (all CONFIRMED rates on this box, under load; GPU figures ESTIMATE):
  - native sha256 ≈ 0.96 µs/hash (node createHash); FNV-1a ≈ 0.49 µs; regeneration 40–450 ms median by size; the
    content floor ≈ **6 µs** (first-step replay vs served population — A3 above).
  - stretch cost: 160 rounds ≈ 0.3 ms, 2,560 rounds ≈ 5.9 ms (createHash) — paid once per guess by an attacker, once
    per birth by the owner.
  - **The order that follows from this:** the FNV town-id oracle (0.49 µs) → closing the served id (option 3) raises
    the floor to the ~6 µs first-step check → neither is a wall; the entropy (2^67 at 13) is the wall for minted
    seeds, and a typed seed has no wall but the owner's word. So the stretch is the right salt for `eid` (it keeps the
    `eid` from being a NEW sub-content-cost oracle once the id is closed), and a per-town secret is the WRONG trade
    (migration + typed-seed promise + goldens churn to hide only what regeneration already shows).

## (c) THE VIEW-TIME DRAWS — THE PRODUCT FAULT CONFIRMED, THE FIX CONFIRMED (`probes/views.mjs`, 360 towns, every 5th)
Six seeders read `_seed ?? id` RAW; the served (reader) record has no `_seed`, so it falls to `id`:
| owner page == reader page TODAY | C (180) | V (180) |
|---|---|---|
| town map v1 | **0** | **0** |
| town map v2 | 46 | 10 |
| spatial substrate | 0 | 0 |
| interiors (first house) | 0 | 0 |
| founding traditions (genesis) | 180 | 180 |
- **The fault is real and total for v1/substrate/interiors: the players see a different town map than the DM, on
  every town.** (genesis already keys on the id via `pickKeyOf` for ≥0.10.0 towns — 180/180 — so only its pre-0.10.0
  arm needs IDS-8.)
- **The design's fix works:** reader == owner-reseeded-from-its-id on **99/99 C and 112–113/113 V unhidden towns** for
  v1, v2, substrate, traditions, interiors. So "every view-time draw seeded by one value, the same on both pages and
  not the seed — the stored id through `pickKeyOf`" is CONFIRMED sufficient.
- **The cost the owner re-deals once (IDS-8):** owner's v1 map, interiors, substrate change on EVERY town
  (owner==owner-by-id: 0/180 for v1 and interiors). The reader's page does not change (it already reads the id). So
  IDS-8 aligns the owner TO the reader — the only possible direction (the reader must never hold `_seed`). **IDS-8 is
  necessary, and the amendment correctly added it.**

## (d) NOTHING ELSE MOVES — CONFIRMED (`probes/probe-births.mjs`, `probes/analyze-births.mjs`; base vs my writer)
**1,800 of 1,800** born records equal today's byte for byte with every `eid` stripped DEEP. 547 C / 633 V records hold
`eid` beyond the two rosters, all in `defenseProfile.institutions.*[]` (the Defense copies ARE the roster rows by
reference): 3,031 C / 2,975 V copies — LL-5's second-home match solved at birth, by id. Equal RAW: 0 (the writer does
write the ids). 74,184 ids, all of the shape `^[hp]_[0-9a-f]{16}$`.

## (e) OLD TOWNS — CONFIRMED (`probes/oldtown.mjs`; 1-in-3 sample, 432 towns)
- IDS-2: an old record (born, `eid` stripped) re-minted by stored-roster index from the stretched key gives ids
  **EQUAL to a fresh birth's: 216/216 C, 216/216 V.**
- **Two devices** loading the same old record mint the SAME ids: 216/216 (deterministic — same stored seed, same
  stored roster order → same K → same ids).
- A reload after an UNSAVED rename re-mints the same ids: 216/216 (the mint reads the index, never the name).
- The window / served record / frozen snapshot: a served record never holds `_seed` (CONFIRMED on 1,800 shares:
  seedServed 0), so a reader's load can never number a veiled roster — the amended rule 3's "on the owner's stored
  record only" holds by the record's own content. The window (owner id-keyed, reader name-keyed until his next save)
  is Q1, a ruling not a measure.

## (f) FIRST USES, SECOND HOMES, THE SHARE VEIL
- **Rename (every power, the DM writer):** ids unchanged **900/900 C and V** (`out/life-*.jsonl`). A rename moves no `eid`.
- **Honorific A30 (`probes/firstuse.mjs`, MY execution):** 27,360 C / 26,178 V cards; the switch (name-key→id-key)
  re-deals **11,310 on 781 C towns, 10,883 on 773 V** (design: 11,538/785, 10,670/779 — same magnitude, my card→row
  `eid` mapping is approximate). After a rename the honorific moves by the **id key on 0 power-seat cards** (both
  corpora) vs 6 C / 24 V by the name key: **the id key holds the pick stable across a rename. CONFIRMED.**
- **Conflict hook A15 / voices power card:** PLAUSIBLE (read the design; the voices measure is on the voices lane's
  tip `f3d2c0009`, a separate tree I did not cut). The id mechanism that carries them is the same one I confirmed for
  the honorific.
- **DM-full share:** keeps the ids (900/900), leaks no `_seed` (0/900) — the owner's own opt-in serves hidden houses,
  as designed.
- **People's ids (share-veil items):** 302 C / 232 V people spelling a renamed power's born name, and the veiled
  faces counting hidden houses (1,556/1,558 C, 1,361/1,361 V) — PLAUSIBLE (the design's `zz_ids_people` /
  `zz_veiled_faces`, CONFIRMED there). My attack-a confirms the `eid` ITSELF carries no such leak (0 beyond-roster).
  These are the SHARE VEIL's to cure, as the design routes them, not the ids'.

## (g) THE INSTRUMENTS — CONFIRMED by my own runs
| gate | tree | exit | reading |
|---|---|---|---|
| `check-observed-shape-readers.mjs` | tip | **0** | 2206, exactly the frozen inventory (`out/osr-tip.txt`) |
| `check-observed-shape-readers.mjs` | tip + writer | **0** | 2206 — the writer makes `eid` a WRITTEN key, no new read, no governed step here (`out/osr-writer.txt`) |
| `check-observed-shape-readers.mjs` | reader, no writer / reader + writer | 1 / 0 | the design's `osr-1`/`osr-2` (NEW `eid` ceiling 0 → exit 1; with the writer → exit 0): corroborated by the gate's own law (it flags reads of keys no producer writes) and my tip+writer=0 |
| `check-writer-reach.mjs` | tip | **0** | HOLD, judged 12726 · DARK 1406 (`out/wr-tip.txt`) |
| `check-writer-reach.mjs` | tip + writer | **1** | judged 12734 (+8) · DARK 1414 (+8); the **8 DARK `eid` rows** (institutions, factions, charter, garrison, magicDef, mercenary, walls, watch), each "Ceiling 0: light it, add a row naming its door, or bank it through the governed door" (`out/wr-writer.txt`) |
So the design's instrument story is exact: **the observed-shape register does NOT move** (shrink-only, untouched), and
the governed step is at **writer-reach** — eight DARK rows added by its own door in the writer's commit, with the
owner's sign as every DARK row. No ceiling raised by hand. The engine-bundle replay and the goldens: the writer moves
the committed edge bundle's replay (the owner's rebuild) and the goldens (re-recorded with one cause) — I did not
re-record goldens (I build nothing), read PLAUSIBLE from the design's 5.2 run.

**The build order IDS-0..8:** each unit is landable alone with a red-first test as specified, EXCEPT IDS-8 must land
with (or before) the view-seed goldens re-record (it moves the owner's maps/interiors/substrate on every town), and
IDS-6/7 land after the leak cure / voices lane as the design states. IDS-0 (the guard) is red at the tip; IDS-1 green
after it. The order is sound.

## (h) THE DESIGN'S OPEN QUESTIONS (§7), my answer to each
1. **The window (old-town owner page vs reader page before the owner's next save).** RULING, not a measure. Accept it:
   writing ids to the local row at load is a write the owner did not make, and the window closes at his next save with
   no reader harm (a reader keys by name meanwhile, today's behaviour). Recommend: accept; do not auto-write at load.
2. **Is the mint time readable?** Not from a served record (28 served top-level keys, no time: CONFIRMED on dp-city-149
   in the design; I confirm served keys = 28 and none is a timestamp). The gallery's `published_at`/`updated_at` bound
   it from above (PLAUSIBLE, the migration). Settles a minted seed's cost: with the entropy raise to 13 the mint time
   barely matters (2^67 host bits).
3. **Lineage seeds** (`lineage:<campaignId>:<satellite.id>`): PLAUSIBLE public if both are served. Not re-run. The
   stretch does not help a lineage seed any more than a typed one — it is a known-structure seed, owner's-word class.
4. **Coup keeps the row's `eid`:** CONFIRMED clean (0 lost, 0 dup; 266/351 rows relabelled under a kept id). See
   amendment A1 — state the behaviour, owner signs with the goldens.
5. **`mintClaimedId` starts at `claimed.size`** (a removed newcomer's id re-dealt): pre-existing, not re-run; the
   design's `eid` for a DM newcomer is WebCrypto-random (no counter), so this does not reach `eid`. PLAUSIBLE OK.
6. **Re-derivation with a changed roster:** CONFIRMED the problem is real and large (A2: 7,527 C / 9,484 V index→other
   collisions). RULING: defer the carry to after release (as the design proposes) AND rule Q7 with it (veil addresses
   stay on name this release) so no stored `eid` crosses a re-derivation.
7. **Stored veil deltas keyed by slug:** no hosted database from a seat; I could not count rows. Rule it OUT of this
   release (A2): keep addresses on name.
8. **People's ids:** after the release or a unit of their own, measured first (the person picks re-deal). Agree.
9. **The residuals under the id key** (A15's spoken forms, the voices' 13 kind-reads): the voices/K3 lane's, under the
   stored kind — not the ids'. PLAUSIBLE from the design.
10. **The committed engine bundle:** until the owner rebuilds it an engine-generated birth carries no `eid` and IDS-2
    mints them at the owner's first load, the same function → the same values (I CONFIRMED IDS-2 = birth, 432/432, so
    the mint-at-load path reproduces a birth's ids). The rebuild is the owner's hand.

## WHAT I DID NOT CHECK (honesty)
- The voices power card and the conflict hook re-deal counts (different branch `f3d2c0009` / design's own run) — PLAUSIBLE.
- People's-id leaks (302/232, veiled faces) — PLAUSIBLE from the design's `zz_ids_people`/`zz_veiled_faces`; my attack
  confirms the `eid` itself carries none.
- The goldens' re-record and the edge-bundle rebuild (I build nothing) — PLAUSIBLE from the design's 5.2.
- Lineage and the stored-veil-delta counts (no hosted database) — PLAUSIBLE / out of reach.
- GPU rates are ESTIMATE (order of magnitude), not measured on hardware.

---

# SECOND READ — attacking the design's amending commit eed0ee5e6 (§9), 2026-11-29

The chair ruled on my first verdict and the designer met it in §9 (R1–R6, incl. the carry as IDS-2b). The chair sent me
to ATTACK §9's carry rule, not take it. I reimplemented the carry independently (`probes/carry-attack.mjs.txt`, my own
`myCarry`, not the designer's) and ran the edge cases.

## ONE NEW FINDING — the carry's match ORDER (a STANDS-IF-AMENDED item, not a stopper)
§9's `carryIds` matches a surviving row by **kind + name + occurrence**. It does not say WHICH name (the born name or the
DM's current one) nor WHERE the carry sits relative to the store re-applying the DM's name edits. The designer's own R4
run used `before = the BORN record` (no DM rename), so it never hit this. W-10's whole premise (K8) is that a **rename**
is the common case the ids exist to survive — so a DM who renames a power and THEN changes a world fact (re-derive) is
exactly the path the ids must hold across.

**CONFIRMED (`probes/carry-attack.mjs.txt`, 90 C + 90 V towns, every 10th, with a governing power):**
- `rederive` re-runs the pipeline, so the re-derived roster carries the **born** names again; the DM's rename is a plain
  root, not re-applied by `rederive` (my run: `derivedHasBornName` true, `derivedHasRenamed` false).
- Carry with `before = the DM's RENAMED stored record` (the realistic rederive input) vs the born-name derived rows:
  the renamed governing power **loses its eid — FRESH on 85 of 85 C, 67 of 67 V** of the towns whose roster kept the born
  gov name (the rest are runs where the world-fact change itself replaced the governing power — genuinely new). Its
  eid-keyed picks (honorific, voices) then re-deal — the "a rename keeps the page" guarantee **breaks** for a
  renamed-then-reconfigured town.
- Carry matched against the **born** record instead carries the eid on **85/85 C, 67/67 V**. So the mechanism is sound;
  only the match ORDER is unstated.

**THE AMENDMENT (numbered, continuing the first read):**
- **A4 — state the carry's match order.** The carry must match on the name both records share at carry time: either
  (a) run `carryIds` AFTER the store re-applies the DM's name edits to the re-derived record (both sides carry the
  current name), or (b) match the carry against the record's ORIGINAL born names on both sides and re-apply renames
  after. As §9 is written (carry inside `rederive`, before re-apply), every renamed surviving entity loses its eid.
  Fix the spec to say which; the mechanism already works once the order is right.

## §9's OTHER CLAIMS — CONFIRMED / corroborated
- **R4 headline (0 ids on another entity carried; honorific carried == name):** the designer's committed raw
  (`results/raw/rr-*.jsonl`, 540 runs/corpus) shows 0 on another entity, 0 dup, 0 removed-id reused; my independent
  carry reproduces the born-match carry (gov eid carried 100% under born-match), so the mechanism is CONFIRMED for the
  no-rename case. The honorific-by-index is ~50× worse than the name on C (2,265 vs 40) — so the carry genuinely must
  land in this release, as §9 places it (IDS-2b before the first uses).
- **The occurrence disambiguator never fires in practice:** 0 towns of 180 have two houses of one name (my run). It is a
  safety belt, untested by real corpus data — fine, but note it rests on house names being unique.
- **R2 (the content floor):** my first-step replay is **~5.5–5.9 µs/guess** (C-style no priority roll, V-style five
  rolls); the designer measured ~9.5–10.6 µs (a fuller compare-and-reject over 20k seeds). Both µs-scale: SAME
  conclusion — the entropy raise (2^67) is the wall, the stretch round-count is a performance choice. The designer's
  owner-sentence table (5 min / 6 months / 32 yr … by what the attacker knows of the mint) follows; owner's to read.
- **R3 (coup keeps the seat eid):** matches my first read (266 C / 351 V relabelled under a kept id, 0 lost, 0 dup);
  stated for the owner's golden signing. OK.
- **R5 (IDS-8 new vs old):** by construction `viewSeedOf` returns `_seed ?? id` for an old (`s_…`) town, identical to
  today, so the owner's old-town views cannot move (the designer measured 1,260/1,260); a new (`t_…`) town seeds both
  pages from its stored random id, so owner==reader exactly as my first read's `readerEqOwnerById` (99/180 C, 112/180 V,
  the rest differ only by what the veil hides). The old-town reader≠owner map mismatch is the NAMED LIMIT — correct.
- **Q7 (addresses on names):** `entityIdFor` takes `entity.id`; `eid` is not `id`; nothing moves. Confirmed; no stored
  eid reference crosses a re-derivation this release, which is what makes the Q6 deferral (now IDS-2b) consistent.

## WHAT I DID NOT RE-RUN (PLAUSIBLE)
The voices "worse in 72 / better in 60" (voices tree `f3d2c0009`, not cut): the designer's shared-ranking explanation is
consistent with a new row's fresh key perturbing the plan either way, and my data shows surviving-row keys are equal —
but I did not independently run the voices tree, so whether a SURVIVING row's carried eid ever re-ranks for a reason
other than a new row is PLAUSIBLE, not CONFIRMED. The removed-then-reborn and import edges I reasoned (a reborn row has
no match in `before` → fresh id; an import drops `_seed` and carries its eids, mints nothing) but did not run to numbers.

## SECOND-READ VERDICT: STANDS IF AMENDED (add A4 — state the carry's match order). The core and every other §9 claim hold.
