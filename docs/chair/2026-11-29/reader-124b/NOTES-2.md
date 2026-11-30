# READER 124b, the second read: "TIP? 124b b0df67792" (lane/stack-124-rename-wip-2026-11-28)

## NOT FINAL: STOPPED FOR ACCOUNT MOVE (06:57 UTC on 2026-11-30, the chair's order, which is the owner's own)
I stopped every run at 06:57 UTC. NO FINAL has been sent on b0df67792.

In this section, **CONFIRMED** means I executed it and **UNVERIFIED** means I did not. The sections below hold every run, its files and
its tools.

### What I judged, and at which sha
At **b0df67792** (the TIP the chair sent at 04:27 UTC):
- **Ancestry** (CONFIRMED): 8b450f0a5, 912d98302, 12f70f4ca, 6d050bd79 and 252d2e985 are ancestors.
- **STOPPER 1, sent 04:47, ruled cures at 04:50:**
  - CONFIRMED: P4, a plain key at factionRename.js:982, passed 40 of 40 and reached every road.
  - CONFIRMED: kind.form stays on the deposed house after an election under law 2, or a coup with demoteIncumbent.
  - UNVERIFIED (by reading only): that road is dormant under law 1.
- **The key probe on 1,800** (CONFIRMED):
  - 0 key differences against 912's own patterns;
  - 0 reader differences, owner's and served, under partial renames and after the coup. V's law_order moves its contributor source id
    only;
  - the 912 baseline moves R5 to R8 and the rest.
- **The 61 forms × 6 sizes through the store** (CONFIRMED): 0 differences.
- **The walker** (CONFIRMED): it reds on each of the six reads planted alone.
- **The merge 12f70f4ca, re-made** (CONFIRMED): the same 3 conflicts, no evil merge. proseWiringCensus is 1/79 red at cd57d136b and
  79/79 at the tip.
- **The vite row 252d2e985** (CONFIRMED): all five conditions; sizes +2,393 / +938 / +690 over 912 and +5,721 / +2,023 / +1,634 over
  the line; the data chunk byte-equal; the eager set 912's + formPatterns.js.
- **The citation re-point** (CONFIRMED): f4049080b's 9 addresses each land on the same window they held at 912. TCD-1 is history at
  eca65c8a (ruled at 05:10).
- **Gates** (CONFIRMED):
  - typecheck:ratchet 167 and domain strict 1113; OSR, writer-reach and wiring all 0; eslint over 44 files 0; the kind tests 46/46;
  - tests/build: the same 13 by name at the line, the row and the tip;
  - tests/lint: the line's three, with my environment's ledger ref fetched;
  - the dependents: 4 files / 6 tests, the same at the line and the tip.
- **STOPPER 2, sent 05:17, ruled at 05:23:**
  - CONFIRMED: powerFor's name tie-break moves C dp-city-126's shared tradition line on the coup arm.
  - UNVERIFIED (by reading): holderOf R3 has the same shape.
- **The coup arm** (CONFIRMED): 105 arms; the second coup is the same on 105.
- **The kind's reach and the SQL twin on 1,800** (CONFIRMED): the kind is served exactly where its row is; SQL equals the client.
- **Sovereign and claimant, the other direction** (CONFIRMED): 360 births, 0 moved.
- **The stale-name census** (CONFIRMED): pre-existing; identical at the line on the 52 towns that hit. Routed to 124e.
- **R4:**
  - CONFIRMED: **C complete**, 900 births and 3,470 powers renamed; every moved line is in a ruled class, 0 residual.
  - UNVERIFIED: **V partial**, 736 of 900 births written and NOT analysed (Vs0 to Vs7: 113, 113, 103, 91, 89, 86, 70, 71). 164 larger
    births are not run. The raw lines and plans are saved in `results2/R4-raw/`; each file's last line may be torn by the stop.

At **89830a326** (the cures, read early):
- CONFIRMED: P4 reds (i4).
- CONFIRMED: M1b, M2, M3, M4 and M5 passed 43 of 43 and reached every road. Sent at 06:05; the chair accepted at 06:08: M1b to M5 must
  red.
- CONFIRMED: the survey merge 2b3267b21 re-made: the same 3 register conflicts, no evil merge.

### What I have NOT judged
- R4 on V's last 164 births, and the V analysis, so no FINAL on b0df67792.
- THE NEXT TIP. The builder's branch stood at **9f386f9ee** at 06:57 UTC. I have not read or run these, beyond their titles (all
  UNVERIFIED):
  - fbd71b462: TCD-1 as `rulingPower.js:225 at eca65c8a`;
  - a82e565e0 and ae5d151ad: (i5), the behavioural guard over every kind, with kind.form pinned to its eight;
  - 6e94dd19b, 419fad84d and 3683817df: ties broken on born position, at powerFor and holderOf R3, with (z2);
  - 9f386f9ee: K8-INVENTORY (iv);
  - the registers 32bd6a707 and 4dc332743;
  - the survey merge's sizes (+5,721 / +2,030 / +1,787 against b340f50a0, the builder's figure).

### The exact next step
1. Ask the chair whether R4's V remainder at b0df67792 is still wanted, now that the next tip supersedes it.
   - If yes: gunzip `results2/R4-raw/*.gz` into a scratch dir. Rebuild the bundle at b0df67792 (`tools2/r124b-r4.jsx` through the
     builder's `build-k3.mjs`, with `rename-harness.jsx`, as `tools/README.md` says). Resume each part with `tools/run-chunks.sh`, which
     resumes from each file's line count.
   - Then aggregate with `tools2/analyze-r4tip.mjs` and `tools2/attribute-r4tip.mjs`.
   - Then send the FINAL on b0df67792: STANDS IF the three ruled cures, which the next tip carries.
2. Judge the next tip, at the builder's sha then:
   - re-run the six mutants (`tools3/mutants.py`: P4 and M1b to M5 must red);
   - check that the new key order moves no page and no record value (the key probe and an R4 sample against b0df67792);
   - run the deposed-house probe (`tools2/r124b-deposed.jsx`, `tools2/r124b-keys.jsx`): no non-governing kind.form;
   - run the flip coup arm (`tools2/r124b-couparm-flip.jsx`) and a flip R4 sample (`tools2/r124b-r4flip.jsx`): C dp-city-126 must not
     move;
   - measure the survey merge's sizes from fresh dists;
   - run the gates and tests/build, and read the TCD-1 text.

   A runner is drafted at `tools3/next-tip.sh` (UNVERIFIED: never run).

### Open questions
- Is R4's V remainder at b0df67792 still needed? (for the chair)
- holderOf R3's name tie-break: read, never seen moving. The builder's 419fad84d says it routes it (UNVERIFIED).
- The dormant law-2 road: dormant by reading only (UNVERIFIED).
- The identity class: my walker splits a link into its own line; the builder's walker does not. So the line counts differ between
  harnesses, while the records are byte-equal (CONFIRMED).
- At about 06:15 the kernel killed a vitest worker of the line's tests/lint run for lack of memory. siteCoherenceRatchet C5, red in
  that run, is green alone (CONFIRMED). Keep at most 4 page workers and no heavy vitest beside them.

The chair's message was read at 04:27 UTC on 2026-11-30. The TIP's record is
`docs/chair/2026-11-27/eleventh/rename/build/TIP-124b.md` at b0df67792, with `R2-SWEEP.md` and `results/` beside it.

- **CONFIRMED** means I executed it; **PLAUSIBLE** means I read it.
- Every hour comes from `date -u`.
- The trees are the tip b0df67792 (`/home/user/wt-tip`), the line 8b450f0a5 (`/home/user/wt-line2`) and 912d98302 (`/home/user/wt-plant`).
- Plants go in a scratch copy of the tip (`/home/user/wt-plant2`). Each plant is restored after its run.
- My harnesses are in `tools2/`. They bundle with the builder's `build-k3.mjs`, run under `rboot-plain.mjs` (jsdom), and use `rename-harness.jsx` as the page walker (`tools/README.md`).
- The renames go through the real zustand + immer slice (`store.getState().renameFaction(i, name)`). The names are my own digit-free word names, "The <Adj> [Second] Compact".
- The builder's R4 used a hand-rolled immer store over `renameFactionImpl`, with "The <Adj> <Noun>" names, at ec7609175.

## Ancestry (CONFIRMED, 04:30 UTC)
8b450f0a5 (the line), 912d98302, 12f70f4ca (the merge), 6d050bd79 and 252d2e985 are all ancestors of b0df67792. The chair's five
conditions are at 98816f59e, on the chair's branch.

## STOPPER sent at 04:47 UTC (two findings)

### (1) The guard's reach (my stands-if 4): CONFIRMED by plant at b0df67792
The writer writes kind keys at two sites:
- `facts/powerKind.js :: kindFromName`;
- `factionRename.js:982`, which sets `kind.dmGuild` and `kind.dmThievesGuild` after the leaf has run.

A search of `src` for writes into a kind finds no third site (PLAUSIBLE). The guard (i3) reads `kindFromName`'s source only.

| plant | where | what it adds | the guard: kind test + pglite test (40 tests) |
|---|---|---|---|
| P2 | kindFromName | `if (kind.occupier) kind.occupiedBy = 'occupier'` | **RED**: (i3) "each key kindFromName can write..." |
| P4 | factionRename.js:982 | `if (kind && kind.occupier) kind.occupiedBy = 'occupier'` | **GREEN, 40 of 40** |
| P5 | formVerdicts.js | `label: String(form)` (the born form inside kind.form) | RED: (a) "the old name nowhere in what travels", on 18 births |
| P6 | factionRename.js:982 | `kind.bornName = oldName` | RED: (j) "only travelling keys served", 4 tests |

Under P4, the key reaches every road (`results2/S3-P4-travels.jsonl`). On 4 of 4 occupier towns, the owner's record, the public road
(`toPublicSafe` default, then `projectShareVeil`) and the DM-full share all hold `occupiedBy`. The towns are C dp-thorp-1, -81, -87 and
dp-hamlet-12. The SQL twin keeps any key without the `dm` prefix: PLAUSIBLE today, CONFIRMED for P2 at 912d98302 in the first read.

The logs are in `results2/S3-plants.txt`; the plant scripts are `tools2/plant.py` and `tools2/restore.py`.

### (2) A governing verdict on a house that no longer governs: CONFIRMED
`rulingPower.js :: withoutGoverningVerdicts` strips `ruler`, `body` and `office`, but not `form`. The kind test's (m) checks those three only.

I took towns with every power renamed through the store and ran two transfers on each:
- an election under density law 2 (`config._densityLawVersion = 2`; `demotesIncumbent` demotes for the lawful passages under register VII);
- a coup with `demoteIncumbent: true`, (m)'s own road.

In both, the deposed house (modifier `fell_from_power`, not governing) keeps `kind.form`. It is served on the public road and the DM-full
share. This held on 10 of the 20 sampled births that have a rival (C every 30th; `results2/S4-deposed-sample30-C.jsonl`,
`results2/S5-keys-sample30-C.jsonl`).

The road is dormant under law 1: no caller passes `demoteIncumbent`, and no world is minted at law 2 today (PLAUSIBLE, by reading
`densityLaw.js` and the callers).

The same class was ruled for ruler, body and office (K3-2 (7), 06:28 UTC): "no governing verdict on a power that does not govern". The
20:14 ruling makes `kind.form` "on the governing power only".

## Holding so far (CONFIRMED on the 30-birth sample; the full 1,800 is running)
My key probe is `tools2/r124b-keys.jsx`. It found:
- **The stored keys** equal 912d98302's own name readers. The oracle is the patterns copied from 912's source, not from `formPatterns.js`:
  `form.row = formKindOf(old)`, `form.family = officeFamilyOfForm(old)`, `order`, `war`, `faith` from the label, the crown at all six
  sizes, `sovereign = SOVEREIGN_WORDS`, `claimant = /claimant/i`. There is no `form` on a non-governing power at rename time.
- **The routed readers** answer the same on the born and the renamed town, on the owner's and the served record. The readers are:
  - holderOf for the owner and the reader (rule, kind, holder, person rule, refused, person);
  - law_order (the score and its contributors);
  - war will (facets and contributors);
  - divineMandateStatus and applyDivineMandate;
  - governmentLawAffinity and governmentLawFit, through governmentFaithOf;
  - sovereignOf;
  - the claimants, also with the seat planted vacant;
  - keeperFormOf, and caretakerFormOf with governmentOf;
  - guildOf;
  - isCrownedForm at every size.
- **Partial renames** (the governing power alone; every power but the governing one) give 0 differences.
- **After the world pulse's coup** (born vs renamed): 0 reader differences.

## Results since the STOPPER (05:04 UTC)

### S5. The key probe on all 1,800 births: CONFIRMED
The summary is `results2/S5-keys-tip-summary.txt`; the per-birth lines are `S5-keys-tip-{C,V}.jsonl.gz`.

| | C | V |
|---|---|---|
| births | 900 | 900 |
| powers renamed through the store (every one changed) | 3,470 | 3,208 |
| `kind.form` | 900, the governing power alone | 900, the governing power alone |

- **The stored keys:** 0 differences against 912d98302's own patterns.
- **The routed readers**, on the owner's and the served record: 0 differences beyond the name itself. V shows `law_order` differences on 32
  towns, but each is only the contributor's source id, `faction.<the name's slug>`, which follows the name. The score, the tag and the
  delta are identical on every one.
- **Partial renames** (162 + 162 births; the governing power alone; every power but it): 0 differences, again beyond the source id.
- **The pulse coup:**
  - kept on both sides: C 381, V 279. At 912d98302 the renamed side kept 0 (my first read), so R5 is cured;
  - re-formed on both sides: C 266, V 351, with the same label;
  - the readers after the coup: 0 differences.
- **Elections under law 2 that demote** (C 266, V 351, 617 in all): the deposed house holds `kind.form` on every one, on the owner's
  record, the public road and the DM-full share. This is STOPPER (2).
- **The readers do fire** on these births (not vacuous):

  | reader | C | V |
  |---|---|---|
  | sovereign | 665 | 582 |
  | guild | 484 | 486 |
  | mandate | 70 | 60 |
  | crown | 16 | 14 |
  | household caretaker | 38 | 107 |
  | war will off 50 | 110 | 143 |
  | claimants (vacant seat planted) | 0 | 1 |

### S5. The per-form probe through the real store: CONFIRMED
The file is `results2/S5-forms-61x6-tip.jsonl.gz` (`tools2/r124b-forms.jsx`). For each of GOVERNMENT_FAMILY's 61 forms, on a host birth of
each size (C dp-<size>-0), I made the host's governing row that form: its name, the government label and governingName. Then every power
was renamed through the store.

- 366 towns, 0 errors.
- The stored form is on the governing row on 366 of 366, and on no other row.
- 0 reader differences, on the owner's record and on the served record.
- The pulse coup: kept on both sides 37, re-formed on both sides 207, with the same labels. The readers after the coup: 0 differences.
- Not vacuous: across the forms the readers take many values. law_order takes 12, holder 28, will 3, law affinity 3, and mandate, crown,
  caretaker and sovereign 2 each.
- The regen's two routed readers (the dual hat, `lordly`) are not in this probe: PLAUSIBLE, by reading.

### S1. The walker reds on each of THE LIST's six: CONFIRMED by plant at the tip
The file is `results2/S1-walker-plants.txt`. I planted each read in its 912d98302 shape, alone, in a new unlisted file in the scratch tree:
- R1's `e.name === 'Occupation Authority'` (two shapes);
- R2's `namesGuild(f?.faction)`;
- R5's `pairLicense(contestKindOf(winner), fromGovernment)`, with `fromGovernment = nameOf(governing)`;
- R6's `.map(nameOf).filter(/claimant/i)`;
- R7's `const form = nameOf(governing); formKindOf(form)`;
- R8's label regex.

Each of the seven plants reds: "zzReaderPlant.js: 1 read(s), not listed". The clean tree passes 3 of 3.

The walker is a ratchet of counts per file. It catches a new read; it cannot see a routed read in a listed file turned back to the name at
the same count. Those six reads are held instead by the key probe and R4, by execution.

### S6. The merge 12f70f4ca: CONFIRMED
I re-made the merge (8728626bf + 8b450f0a5) in a scratch tree:
- **The conflicts:** the same three, townRename.js, docs/content/wiring-census.json and the lighting baseline.
- **Every path that did not conflict** equals 12f70f4ca: no evil merge.
- **The resolutions:**
  - the census and the baseline are the line's copies (12f70f4ca equals 8b450f0a5 on both);
  - townRename.js differs from the line by the K2-8 named-limit paragraph alone, inside the head comment.
- **proseWiringCensus.walker.test.js:**
  - at cd57d136b, the merge plus its registers: 1 failed (5b: "piety -> religionState.js:645", "unaffiliated -> ...:644") | 78 passed,
    the builder's figure;
  - at 12f70f4ca itself: 3 failed (5b twice; car 0, the census stamp, re-taken at cd57d136b);
  - at the tip (6d050bd79 changes the two cite strings 644 -> 647 and 645 -> 648; :647 and :648 hold the two producer writes): 79 of 79.
- **R4 on the births 124c reaches** is covered by my R4 on all 1,800 at the tip, which holds the merge (running).

### S7. The vite row 252d2e985 against the five conditions (fresh dists, my own dump plugin of the emitted graph)
The files are `results2/S7-*.txt`; the tools are `tools2/mkwrap.sh`, `build-one.sh`, `fp-sizes.mjs` and `analyze-graph.py`.

**(1) The importers and chunks: CONFIRMED.**
- formVerdicts.js has 1 static importer in src, `domain/factionRename.js`, and no dynamic one (by search and by the bundled graph).
- Without the row it sits in engine-core (eager). With it, it moves to coherence-lazy, the chunk factionRename.js lands in, so no pin is
  needed.
- 3 modules change chunk: formVerdicts.js, and cultureOfficeTitles.js and officeTitles.js (data -> data-lazy).
- Chunks with a static import of the lazy engine chunk: 45 before and 45 after; 0 gain one, 0 lose one.
- 601 chunks on each side, none on one side only. 461 of the 596 chunks with a unique name re-hash. The builder counts 466 of 601; 5 names
  are duplicated on each side, so the two counts agree if those 5 re-hash.
- One chunk's static import set changes: seatKeeperDisplay drops `data`.

**(2) The note: CONFIRMED by reading.** It gives why, the measure both ways and `@guarded-by tests/build/engineChunkLazy.test.js`. The
row itself has a pointer comment on factionRename.js's line.

**(3) No cited address moves: CONFIRMED.** There are 26 citations of `vite.config.js:<line>` outside docs/chair, naming 22 distinct lines
(34 ... 1138). Each reads the same at 252d2e985^, at 252d2e985 and at the tip.

**(4) The measure: CONFIRMED.**
- First paint, raw / gzip -9 / Brotli:
  - 912d98302: 1,202,617 / 383,793 / 322,364;
  - before the row: 1,216,397 / 387,746 / 325,391;
  - with the row: 1,205,010 / 384,731 / 323,054, which is +2,393 / +938 / +690 over 912.
- The `data` chunk is 163,585 B with sha1 e008de802c64 at 912 and with the row: byte-equal.
- The eager set, read as the src modules of the first-paint chunks (not vite.config.js's own derivation): 912's plus
  `seat/formPatterns.js` alone. Before the row it was that plus cultureOfficeTitles.js, officeTitles.js and formVerdicts.js.
- tests/build under VERIFY_DIST=1, the line and the tip: running.

**(5) Its own commit: CONFIRMED.** 252d2e985 touches vite.config.js alone.

### The chair's rulings received at 05:04 UTC
The chair sent two messages:
- **04:33:** include f4049080b (the 12 citations re-pointed) and the register commit for scripts/mutation-coverage-manifest.json:26.
- **04:50:** both STOPPER findings are ACCEPTED and RULED a cure now:
  1. one writer for kind keys, with a source scan against any other `kind.` assignment; P4 must red;
  2. withoutGoverningVerdicts strips `kind.form` too, with the governing verdicts listed in one place and (m) asserting the whole list.

  Then: "Finish your R4 on 1,800 and the key probe. Then judge the builder's next tip: the two cures with their mutants, the TCD-1
  re-point, and the b340f50a0 merge on top."

### S1. R5 to R8 at 912d98302 against the tip (CONFIRMED; `results2/S1-912-baseline.txt`)
This is the same reader probe at 912 (`tools2/r124b-keys912.jsx`), born vs every power renamed through the store.

| at 912d98302, the readers that moved | C | V |
|---|---|---|
| holderOf (R7, and the appointed rule) | 70 | 51 |
| law_order (R8), by score | 0 | 50 |
| claimants (R6) | 0 | 1 |
| the coup's kept form (R5), kept born -> kept renamed | 381 -> 0 | 279 -> 0 |
| guild (R2) | 34 | 36 |
| war will | 110 | 143 |
| mandate | 70 | 60 |
| crown | 16 | 14 |
| caretaker | 38 | 107 |
| sovereign | 5 | 1 |
| law affinity | 900 (all; my "Compact" names hit the frontier class) | 900 |

At the tip, every one of these is 0 on all 1,800 births, on the owner's and the served record.

### S8. The citation re-point f4049080b and the register 522ff930b (read 05:05 UTC)
- **f4049080b, CONFIRMED by execution.** Each of the 9 distinct re-pointed addresses holds, at f4049080b, the same 7-line window its old
  address held at 912d98302. The cited files:
  - institutionTable.js's cite string `rulingPower.js:224-230 -> 225-231`;
  - causalState.js :369, :380, :306;
  - rulingPower.js :225, :214, :402;
  - religionLegitimacy.js :54;
  - religionState.js :649.
- **522ff930b** changes "rulingPower.js:225" to ":226" inside the manifest's rationale and nothing else.
- **ONE FOR THE CHAIR, CONFIRMED.** TCD-1 records what the instrument REPORTED at the historical sha eca65c8a:
  - the records are `tests/lint/observedShapeReaders.walker.test.js:57` and the manifest;
  - at eca65c8a, rulingPower.js:225 holds `faction?.id`;
  - re-pointed to :226, both now misstate that sha, and the read itself stands at :260 at the tip (:259 at 912);
  - as history it should stay :225, or say "at eca65c8a".

  Sent to the chair at 05:07 UTC.

### S7. tests/build under VERIFY_DIST=1
- **At the row** (wt-merge at 252d2e985, its own dist): 13 failed | 609 passed | 6 skipped. The 13 are the builder's 13 by name:
  - engineBundleReplay x3;
  - engineServiceCore x1;
  - engineServiceStoreParity x4;
  - generationWorkerLazy x1;
  - vendorPdfLazy x4.
- **engineChunkLazy and customContentCharsetLazy**, run alone at the row: every case passes.
- **At the tip** b0df67792: the same 13 by name (`diff` empty).
- **The line:** running.
- **The ceilings, red at 912 already:**
  - the engine chunk is 937,184 B at 912 and at the line, 937,314 at the tip; its ceiling is 909,928;
  - the generation worker is 2,746,933 B at 912, 2,744,285 at the line and 2,750,683 at the tip; its ceiling is 2,579,708.

### STOPPER 2, sent at 05:17 UTC: the coup arm moves a shared line beyond the name, by name order (CONFIRMED)
The run is `tools2/r124b-couparm.jsx` on every 12th C birth: coup, then every power renamed, then every power renamed again, against
the coup-only town.

On C dp-city-126 (owner's and shared, World/Traditions):
"A fair day that blesses the market… in the keeping of the Merchant Guild Council" -> "…in the keeping of the Garnet Accord".

**The cause** (by probe):
- `traditionDescription.js :: powerFor` takes the strongest merchant or craft power, and breaks ties by name (`n(x) < n(y)`).
- The kept coup gives the winner +6, so the seat (24) and Merchant Guilds (18 + 6) tie.
- Renaming flips the alphabetical order.

The builder's coup arm (every 6th birth, dp-city-126 among them) showed shared 0: its second names happened to keep the born order.

The same shape, by reading (PLAUSIBLE, not seen moving): `seat/holderOfSeat.js:315`, holderOf's R3. The class is K8's (i), a view-time
pick keyed on the name; it is not in K8-INVENTORY.md.

### An identity class R4 shows (attributed, not a finding)
On C, so far 16 towns of the partial run: a power born with its house's name ("Merchant oligarchy") becomes a door once renamed.
- **Why:** the house keeps its name, by the institution ledger's design, and the mention linker (`dossier/linkMentions.js`: ambiguous
  names do not link) no longer sees the name twice.
- **The words** are equal; my walker reads the link as its own line ("§P0").
- **Checks:**
  - the records from the real slice and from the builder's `renameFactionImpl` store are byte-equal;
  - the link is there at ec7609175 too;
  - the builder's R4 has no bare-name line at all;
  - the control names "Ashen oligarchy", "Merchant oligarchy Two" and "The Merchant oligarchy" all link.
- This is the identity join of my first read, and the builder's class list omits it.

### The gates at the tip (05:28 UTC, each read by its own exit code through gate-tail; CONFIRMED)
- typecheck:ratchet: 0.
- typecheck:domain:strict: 0.
- check-observed-shape-readers: 0, on the unshallowed history.
- check-writer-reach: 0.
- wiring-census --check: 0.
- eslint over the lane's 44 changed js files (8b450f0a5..b0df67792): 0.
- tests/build under VERIFY_DIST=1: 13 failed by name at the line, at the row and at the tip, all three identical.

### kind.sovereign and kind.claimant, the other direction (CONFIRMED; `tools2/r124b-sovclaim.jsx`)
Every 5th birth of C and V (360). Every power was renamed TO a name holding a sovereign word and the claimant word ("The Royal <Adj>
Claimant Compact"), with the seat planted vacant on both sides.
- `sovereignOf` moved on 0 towns, owner's and served. 106 of the towns had no sovereign at birth, and none has one after.
- The claimants of the vacant seat moved on 0 towns. None of the born towns had a claimant, and none has one after, though every name
  now holds "Claimant".
- So the new name is read nowhere.

### The second coup of the coup arm, C (CONFIRMED)
On 52 arms (11 births have no rival):
- after the coup the seat holds no kind (born towns hold none);
- after rename + rename it holds the full kind with `kind.form`;
- none of the first rename's names is left on the record;
- the second coup is the same as on the coup-only town on 52 of 52: kept or re-formed, the seat's row, the winner's row and the
  re-formed label.

### R4's blind spot, checked: does a renamed page print a power's born name? (`tools2/r124b-oldnames.jsx`)
R4's canon maps the old and the new name to one token, so a stale born name would not count as a moved line. Every 30th birth of C and
V; every line of the renamed owner's and shared pages holding a born name or its display forms as a whole word:
- C (30 towns): only the common word "Guard" in "Guard assessment" (Systems/Defense) and "Guard hire" (Systems/Services). "Guard" is
  also Military/Guard's display form. Beyond that, born names stand only inside house names, which the faction rename does not touch.
- V (30 towns): the common word "Guard" on 9 towns; house names; and ONE REAL STALE NAME, V dp-metropolis-3 (CONFIRMED).
  - Systems/Defense prints "Thieves' Guild (Powerful)" on the owner's AND the shared page after the power "Thieves' Guild" was renamed.
  - The source is the stored string `economicState.safetyProfile.criminalInstitutions[1]`. It names the power: no house of that name
    exists. The faction rename's cascade (`FACTION_RENAME_SURFACES`) does not rewrite it.
  - It is PRE-EXISTING: the same at the line 8b450f0a5 (`tools2/r124b-stale.jsx`, run on both trees). So it is not 124b's kind; it is
    the rename cascade's gap, and the Defense tab then contradicts the Power tab. For the chair to route.
  - **THE CENSUS, all 1,800** (`results2/STALE-census-tip.txt`; `tools2/r124b-stale.jsx`). Every string leaf still holding a born
    power name as a whole word, after every power is renamed. ON THE PUBLIC ROAD, beyond the houses' own names:
    - `economicState.safetyProfile.criminalInstitutions[]`: C 18, V 33 towns ("Thieves' Guild Chapter", "Thieves' Guild
      (Powerful)");
    - `economicState.incomeSources[].source`: C 5, V 4 ("Thieves' Guild Revenue");
    - `relationships[].tension`: V 1 (dp-city-32, "…the head of Council of Syndics's assets").

    Owner-only: `simulationTrace[].causes[].reason` (every town) and `simulationTrace[].downstreamEffects[].target` (C 33, V 121). ALL
    PRE-EXISTING: the census at the line on the 52 towns with a public hit gives identical paths on 18 of 18 C and 34 of 34 V. Not
    124b's kind; the faction rename's cascade surfaces. For the chair to route.
- Stored, owner-only and not served: `simulationTrace[].causes[].reason` keeps the born names ("As the governing power, Merchant
  oligarchy inherits..."). That trace is the cascade's, pre-existing.

### tests/lint at the tip (one run over the directory, 05:29 to 05:59 UTC)
- 4 files failed: proseComposed A0b, proseCorpusBytes GZIP and RAW, siteCoherenceRatchet C1, and ledgerCitationIntegrity.
- The last is MY environment's: `git ls-tree refs/heads/review-fixes-2026-07-08` failed, because the clone held no such local branch.
  With the ref fetched (`origin/review-fixes-2026-07-08`, 235efce1a), it passes 10 of 10 alone at the tip and at the line.
- So the reds are the line's three. The line's whole run is next.

### The chair's rulings at 05:23 and 05:53 UTC
- **STOPPER 2: ACCEPTED.** Name-ordered ties route now to a stable key, a stored id or the born position, at powerFor, holderOf R3
  and every site a scan finds. Each gets a plant that flips the order. A site is a LIMIT until W-10 only if no such key exists.
- **The identity class** (the link-door towns) joins R4's ruled classes.
- **The stale-name find** is ROUTED to point 124e, after 124b lands; it does not hold 124b.
- **TCD-1:** "rulingPower.js:225 at eca65c8a", both cites. The builder pushed it at fbd71b462.

### R4 on C, complete (CONFIRMED; 900 births, 3,470 powers renamed through the real store, 0 not changed, 0 errors)
Lines beyond the name, under my canon (the doubled article and the agreement that follows a plural born name are folded and counted
apart): owner 288 lines on 154 pages, shared 66 on 54. Every line is in a ruled class:

| class | lines | owner | shared | towns |
|---|---|---|---|---|
| the name itself (a plural born name's number or possessive; Foundry's escapes) | 198 | 198 | 0 | 125 |
| the identity class (a power born with its house's name becomes a door) | 58 | 29 | 29 | 29 |
| K8 A30, the honorific pick (LIMIT) | 44 | 22 | 22 | 11 |
| K8 A15, the conflict-hook pick (LIMIT) | 31 | 31 | 0 | 6 |
| the shared page's leaderless line (ruled 05:37) | 15 | 0 | 15 | 15 |
| A5, the door id | 8 | 8 | 0 | 4 |

- 0 unattributed. dp-city-113's Foundry line is the escaped born name `Crown Creditors \(Noble Coalition\)` paired with its new name.
- Counted apart: agreement only, owner 1,010 and shared 92; the doubled article, owner 1,092 lines on 546 towns.
- V: running (8 parts).

## THE NEXT TIP, read early (the cures at 89830a326; `results3/MUTANTS-89830a326.txt`, `tools3/`)
The builder's commits:
- **5c7e352e6:** (i4), red first.
- **c4c30f90b:** the guild verdicts move into kindFromName through `at`.
- **015ea1fab:** (m) asserts form, red first.
- **71c9d87b2:** GOVERNING_VERDICTS = [ruler, body, office, form], read by the writer (governingVerdictsOf) and the stripper
  (withoutGoverningVerdictsOf). A stored governing kind's key ORDER changes (ruler, body, office, form, families...).
- **7a1e11225:** the record of the cures.
- **89830a326:** TCD-1 re-pointed "by meaning" to :260.

My mutants, each against powerKindKeepsOnRename + the pglite test (43 tests), then restored:

| mutant | where | the guard | reaches the public road? |
|---|---|---|---|
| P4 | factionRename.js, `kind.occupiedBy =` | RED (i4) | |
| M1 | replace `if (kind) record.kind = kind;` with a spread | red, but only (i4)'s self-test loses its anchor string | |
| M1b | keep that line; add `record.kind = { ...record.kind, occupiedBy }` | **GREEN 43/43** | yes, owner / public / DM-full 4 of 4 |
| M2 | an alias, `const k2 = kind; k2.occupiedBy =` | **GREEN** | yes, 4 of 4 |
| M3 | `Object.assign(kind, { occupiedBy })` | **GREEN** | yes, 4 of 4 |
| M4 | kindFromName's own `return kind.occupier ? { ...kind, occupiedBy } : kind` | **GREEN** | yes, 4 of 4 |
| M5 | formVerdicts returns `occupied: /occupation/i.test(form)` (nested) | **GREEN** | yes, as kind.form.occupied, 4 of 4 |
| M6 | GOVERNING_VERDICTS without `form` | RED (9 tests) | |

The builder's own M-FORM (the stripper passes form) reds (m).

Sent to the chair at 06:05 UTC: the scan holds P4, as ruled. A behavioural complement would hold the other spellings:
- (i)'s every-key check run over births that hold one power of every kind the writer tells apart (an occupier alone reds M1b to M4);
- kind.form's nested keys pinned to the eight verdicts (M5).

Also sent: TCD-1 at 89830a326 reads :260, not the chair's 05:10 ruling `rulingPower.js:225 at eca65c8a`.

The survey merge 2b3267b21, re-made in a scratch tree (CONFIRMED):
- the same three register conflicts (wiring census, writer-reach baseline, lighting baseline);
- every path that did not conflict equals 2b3267b21;
- the three registers are the line's copies.

## Running (04:34 UTC on)
- **R4 at the tip** on all 1,800 births. Owner and shared pages, born vs every power renamed. Three workers (`tools2/worker.sh`),
  `r124b-r4.jsx`.
- **The key probe** on all 1,800 (`tools2/keys-worker.sh`).

## Still to do
- **R7 and R8** where they hit at 912d98302.
- **The per-form probe** through the real store, on all 61 forms.
- **The coup arm with pages:** coup, rename, rename again; then a second coup.
- **The kind's reach:** the hidden card on a DM share; the SQL twin on every renamed record.
- **The merge 12f70f4ca:** the conflicts re-made; R4 on the 300 births 124c reaches; proseWiringCensus at 12f70f4ca and at 6d050bd79.
- **The vite row 252d2e985** against the chair's five conditions, from fresh dists.
- **The gates.**
- **The builder's citation re-point commit.**
