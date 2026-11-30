# SAMENESS-MEASURE: RESULTS (2026-11-30)

The seat SAMENESS-MEASURE is a read-only measuring seat of the twelfth chair. It measured on the line's tip `8b450f0a5` (lane/join-2026-11-14), on branch `lane/sameness-measure-2026-11-30`. The births ran from 03:44 to 04:17 UTC by `date -u`. No file in `src/` or `tests/` was edited. The births are the product's own: `generateSettlementPipeline(birthConfig(config), null, { seed, customContent: {} })`, the same path the rename lineage used for C and V. The page is the product's own `OutputContainer`. Every group and sub-tab is clicked and every disclosure is opened, by the walk that `scripts/census/sameness-census.render.census.jsx` uses (copied verbatim except for vitest's `expect`).

**Every figure below is CONFIRMED, meaning it was executed.** Both corpora are complete: 900 of 900 births each, 0 errors, 150 of each size. Two checks were run:
- A second run of the analyser gives byte-identical output (`cmp`).
- Three re-births (V dp-village-0, dp-village-1, dp-metropolis-130) print views and facts identical to the corpus run.

Statements marked PLAUSIBLE were read but not run.

## The corpora

**C and V** are RENAME-TAIL's plans (`docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-{C,V}.json`). Each is 900 rows, `dp-<size>-<i>`, i = 0..149 for each of the six sizes.
- **C** passes only `settType`.
- **V** passes the full form: every dial random, population 1500.

Each corpus has **one configuration per size**. So a window cannot be both "within one configuration" and of mixed sizes. I read "one configuration" as one corpus: a window never mixes C and V, and it mixes sizes freely.

## THE CLASSIFICATION RULE

Each printed sentence is keyed on `tab | component chain | last data-testid | text`. It is classed by `tools/analyze.mjs :: RULES`; the first match wins.

**S, SIGNATURE:**
- Any sentence opening on a quotation mark.
- From the NPC cards:
  - "How they deal …" (the voice);
  - "Wants …" (the goal);
  - "Secret: …";
  - the unprefixed situation line.
- From hooks:
  - the plot-hook cards and the source-card lines;
  - the crisis hook.
- Daily-life moments (`daily-life-engine`).
- Every desk prose block (`…>ProseBlock`).
- The Overview's description lines (identity line, arrival scene, crisis pressure, the untagged Overview text and its Section2 text).
- The crisis description and its "if nothing is done" line.
- The two tagged tab headlines (`economics-header-prose`, `power-governance-account`).

**X, STRUCTURAL:**
- Labels, by the product door's own `classOf` rule: no sentence end and under 60 characters, or table cells run together.
- The page's own captions: any sentence written as a literal or as JSX text in `src/components/**` or `src/copy/**`, plus the door's `notDrawnSentences` (role titles and fixed captions). A drawn family is exempt from this rule.
- Table and list rows: services, institution face / backs / services, power and faction rows, resources, magic, foundations, crisis cast / stake / lever / see-first, NPC fields (Flaw, Temperament, Disposition, Standing), card lines and ties.
- Teasers and Notes.

**B, UNCLEAR, counted in BOTH the signature and the structural counts:**
- Institution descriptions and force descriptions (catalogue text).
- Relationship-card prose and conflict cards.
- Traditions.
- History events, founding and tensions.
- The faith line.
- The NPC "Constraint:".
- Untagged state prose of Defense, Economics, Power ("The seat is not in criminal hands."), Outlook and Services.
- Any key no rule names. There were 0 such keys in C and 0 in V.

**Masking.** Every sentence is masked to slots from the born record's own facts (`harness.jsx :: factsOf`), in two passes, longest match first and on whole words:
- the town ⟨T⟩, a person ⟨N⟩ (the full name and each word longer than three letters: the product mask's rule) and an institution or power ⟨I⟩, case-sensitive;
- a quarter or landmark ⟨P⟩ and a good or resource ⟨G⟩, ignoring case;
- the size word to ⟨S⟩ and digits to 0. These two are not own-fact slots.

**Sentences.** Sentences are cut by the census's split and floor: at least 25 characters with a space. A sentence must also keep at least three words outside the slots.

**Where an owner ruling would move the numbers: the B bin.** Relationships, institution and force descriptions, history, and the state prose are the families I could not place without a judgment. They are counted in both, and every table shows S alone beside S+B. I did not stop on this: the brief's own family list draws S, and B is reported both ways.

## THE HEADLINES (C | V)

| measure | C | V |
|---|---:|---:|
| 1. Towns where a masked prose sentence (S or B) prints twice across the tabs | 100% | 100% |
| 1. … signature only (S), with the Overview's echoes of other tabs set aside | **33.3%** (same words: 14.9%) | **35.0%** (14.3%) |
| 1. … every sentence, captions included | 100% (the Notes caption prints on two tabs) | 100% |
| 2. Windows with 0 / 1 / 2 / 3+ signature (S or B) repeats | 0 / 0 / 0 / **100%** | 0 / 0 / 0 / **100%** |
| 2. Repeated signature templates in a window: mean, S or B (S only) | 802 (414) | 734 (377) |
| 2. … of which some pair of towns prints the line the same, S only | 321 | 287 |
| 2. Structural (X or B) repeats in a window: mean | 981 | 920 |
| 3. The hottest signature template (S): NPC secret templates | 58.9% of towns (≈0.97 of towns and cities) | 58.9% |
| 3. Share of all window repeats explained by the top 10 / 20 / 50 (S) | 2.4% / 4.7% / 11.3% | 2.6% / 5.1% / 12.2% |
| 4. Top 20 (S), window printings where an own-fact slot differs | **62.7%** (62.3% leaving the town's name aside) | **57.7%** (57.7%) |

**What the numbers say**

**Window repeats are certain.** Every window of every reading repeats 3 or more templates. In a mixed 10-town window, about 400 strict-signature templates print in two or more towns. Most of these reach the window by volume: towns, cities and metropolises print the NPC secret, goal and plot-hook pools almost whole. The secret, goal and plot-hook templates print in 0 to 3% of thorps and in 85 to 100% of metropolises.

**The repeats are long-tailed.** The top 50 templates explain only 11 to 12% of window repeats, and 4,750 (C) or 5,168 (V) distinct templates repeat. No short fix list would remove most of them.

**What a DM sees again, by kind of line:**
- **The NPC secret and goal templates** are the hottest, but they carry a name slot. The names differ in 85 to 100% of pairs, so these lines read differently.
- **The plot-hook lines** (8 of C's top 20, 10 of V's) carry no own-fact slot. They read word for word the same in every pair (0% differ). This is the class a DM meets verbatim.
- **Within a town**, the strict repeats with the Overview set aside are mainly:
  - two NPCs given the same "Wants …" template;
  - the NPC card's "Hidden allegiance answers to …" line.

  With B included, the relationship pool dominates: the same relationship sentence for two pairs of people in one town: up to 22% of towns in C and 17% in V for a single template.

PLAUSIBLE (read, not run): the hook and secret pools are dealt per NPC without a town-wide no-repeat across NPCs of different towns, which is what a pool draw implies. I did not read the dealing code.

## REPRODUCE

From a checkout of `8b450f0a5` or later, with this branch's `docs/chair/2026-11-30/sameness/` folder:

```sh
npm ci --ignore-scripts --no-audit --no-fund
T=$PWD/docs/chair/2026-11-30/sameness/tools; P=$PWD/docs/chair/2026-11-28/twelfth/rename-tail/tools/plans; W=/some/scratch
node $T/build.mjs $PWD $W/h.mjs $T/harness.jsx                       # the bundle (esbuild, writes nothing in the tree)
for X in C V; do sh $T/run.sh $PWD $W/h.mjs $P/plan-$X.json $W/$X.jsonl 0 900 30; done   # births + pages (shardable by from/to)
node --max-old-space-size=8192 $T/analyze.mjs C docs/chair/2026-11-30/sameness/results/C.json $W/C*.jsonl
node --max-old-space-size=8192 $T/analyze.mjs V docs/chair/2026-11-30/sameness/results/V.json $W/V*.jsonl
node $T/render.mjs docs/chair/2026-11-30/sameness/results/C.json docs/chair/2026-11-30/sameness/results/V.json > docs/chair/2026-11-30/sameness/results/TABLES.md
```

**Run details:**
- The windows: `WINDOW_SEED=20261130` (the default), mulberry32, 1,000 windows of 10 distinct towns drawn uniformly from the corpus's 900. A window of one size is redrawn: none were, and the mean is 5.09 sizes a window.
- These results ran as eight shards on 4 cores in 33 minutes. The raw jsonl (314 MB, unmasked pages) is not committed: it is reproducible from the plans.
- The analyser is a pure function of the jsonl, whatever the shard order (it dedupes by seed and sorts).

**The files:**
- `results/C.json` and `results/V.json`: every figure, the 10-worst lists, the 50-template hot lists with their per-size shares, the top-20 pair tables, the class census, and the first three windows' seeds.
- `results/TABLES.md`: the tables below, regenerated by `render.mjs`.

## FOLLOW-UPS 5–7 (the chair, 2026-11-30 04:21 UTC; same births, same seed; tables T6–T8 at the end)

All figures here are CONFIRMED (executed) unless a line says PLAUSIBLE. The first run's figures (T1–T5) are unchanged: the analyser only gained sections, and the re-rendered TABLES.md is byte-identical.

### (5) Reads the same: measure 2 unmasked, S only

A repeat counts only when a printed S sentence is the same word for word, names and numbers included, in two or more towns of the window.

| | C | V |
|---|---:|---:|
| windows with 0 / 1 / 2 / 3+ verbatim S repeats | 0 / 0 / 0 / **100%** | 0 / 0 / 0 / **100%** |
| mean verbatim S repeats per window (median, p10–p90) | **318.6** (313, 172–468) | **284.6** (282, 151–421) |
| … printed in 3+ of the window's towns, mean | 116.4 | 98.5 |
| plot-hook share of the verbatim repeats | 36.0% | 38.8% |
| NPC voice ("How they deal") share | 23.4% | 23.3% |
| NPC secret share (slotless secrets only, since a named secret differs) | 20.2% | 19.8% |

All 20 of V's 20 most frequent verbatim S sentences are plot hooks, and 19 of C's (C's 16th is the Overview's market-levies tension line). Each repeats in 90 to 99.6% of windows. The top one is "Someone keeps paying off their small debts around the place before they can, and has left no name." It repeats in 99.6% of windows and prints in 52% of C's towns (50% of V's). The full list is in T6.

### (6) Within a town: the 33–35% of towns

Families on the page (S only, the Overview's echoes set aside). The shares are of all towns, C | V:
- **npc-goal: 25.0% | 21.7%.** This is 75% | 62% of the repeating towns and 77% | 71% of the repeats. Two people of one town take the same "Wants …" wording with a different power or person in the slot.
- **overview-desc: 14.9% | 14.3%.** This family supplies every word-for-word repeat. The crisis or tension sentence the Overview prints is also printed on History (TensionRow) and on Outlook ("Active Stress Effects"). It is one stored fact shown on three tabs, not a dealing.
- **npc-situation: 11.2% | 14.1%.** This is almost all the NPC card's badge line "Hidden allegiance answers to ⟨I⟩, through ⟨N⟩" (`src/components/new/npcComponents.jsx :: NPCInlineCard`). It is a label with name slots. My rule classed it S only because it runs past 60 characters without a sentence end, so it is a structural line in fact.
- **npc-secret: 0 | 0.1%.**

**The page walk cannot see one repeat kind.** The walk keeps a line once per tab, so two cards printing the same line on one tab read as one there. I therefore counted the born records directly (`tools/record-harness.jsx`, the same 900 + 900 births, no page). The shares below are towns where two people of one town hold the line, word for word | masked, C then V:

| field | C | V | guard in the code | status |
|---|---|---|---|---|
| plot hook | 0% / 0% | 0% / 0% | yes: `src/generators/hookVariety.js :: drawUnique` over the town-scoped `hookRegistry.titles` and themes. `src/generators/npcGenerator.js` builds the registry once per roster. `npcGenerator.js :: drawLoyalty` uses it for `generatePlotHook` and `drawPersonHook`. A repeat is allowed only when the pool is spent. | CONFIRMED: read, and run (0 of 1,800 towns) |
| secret | 0% / 0% | 0% / 0.1% | yes: REVIEW-INTAKE-4's held refusal. `hookRegistry.secrets` is handed to `generateFactionLeaderSecret`, and the title secrets are filtered on it (`npcGenerator.js`, the secret draw above `drawPersonHook`). | CONFIRMED: read and run |
| goal (short or long) | 0% / **28.3%** | 0% / **26.4%** | yes, two layers. The filled text is refused if held (`src/generators/people/goals.js :: cellCandidates`, `held.has(text)`). The WORDING, names masked, is rotated by GR1's pass two (`goals.js :: dealGoals`). That pass's rungs (ii) to (iv) admit a wording twice by design: held once by someone not of its house, twice-same-power, and "exhausted". Cities reach 70% / 61%, metropolises 99% / 93%. | CONFIRMED: read and run |
| dealing ("How they deal") | **9.3% / 9.3%** | **7.2% / 7.2%** | **none.** `src/data/npcData.js :: dealingLineFor` is pure and draw-free, keyed on disposition × the first trait family. It is called from `npcGenerator.js :: pickTitle`. Titled faces take `pickFromArray(titled.presentations)`, also with no held refusal. Cities reach 22% / 18%, metropolises 30% / 20%. | CONFIRMED: read and run |

**Where a within-town no-repeat guard would sit.** None of these is built or run, so all three locations are PLAUSIBLE.
- **The dealing line:** in `src/generators/npcGenerator.js :: pickTitle`, at its `behaviour:` field, with a town-scoped set in `hookRegistry` beside `tells` and `speech`, which already go through `drawUnique`. The fall-through would be the next trait's family line, then the disposition's base line. The titled branch (`titled.presentations`) would need the same set.
- **The goal wording:** in `src/generators/people/goals.js :: dealGoals`, pass two (GR1's rung order). This is a RULED design (GR1, the chair's rule; the code comments carry it). Tightening it is a ruling for the chair or the owner, not a repair.
- **The Overview / History / Outlook triple:** this is display, not a deal. The place to decide it is the Outlook tab's stress-effects section (`ViabilityTab`), which reprints the History tension.

### (7) Slotless signature templates

Of the S templates, **71.3% (C) and 69.2% (V)** carry no own-fact slot: no name, good, place or institution.
- They make **73.2% (C) and 72.0% (V)** of all S printings.
- They make **94.5% (C) and 95.3% (V)** of the verbatim window repeats from (5).

By family, the slotless printings are:
- plot hooks: 31%
- NPC voice: 20%
- the slotless NPC secrets: 18%
- goals: 9%
- the rest: Overview, daily life, desk prose and the others

So a slot-bearing S line almost never repeats word for word across a window; the verbatim window repeats a DM meets are the slotless pools.

**The re-run commands (5–7):**

```sh
node --max-old-space-size=8192 $T/analyze.mjs C docs/chair/2026-11-30/sameness/results/C.json $W/C*.jsonl      # adds verbatim / withinFamilies / slotless
node --max-old-space-size=8192 $T/analyze.mjs V docs/chair/2026-11-30/sameness/results/V.json $W/V*.jsonl
node $T/build.mjs $PWD $W/r.mjs $T/record-harness.jsx
for X in C V; do sh $T/run.sh $PWD $W/r.mjs $P/plan-$X.json $W/rec-$X.jsonl 0 900 150; done                    # records only, ~3 minutes
for X in C V; do node $T/analyze-rec.mjs $X docs/chair/2026-11-30/sameness/results/$X-records.json $W/rec-$X.jsonl; done
node $T/render2.mjs docs/chair/2026-11-30/sameness/results/{C,V}.json docs/chair/2026-11-30/sameness/results/{C,V}-records.json > docs/chair/2026-11-30/sameness/results/TABLES-2.md
```

## T1. Within a town (share of towns where a masked sentence prints twice or more across the tabs)

| reading | C: any repeat | C: same words | C: on two tabs | V: any repeat | V: same words | V: on two tabs |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| every sentence, all tabs | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| every sentence, Overview's echoes set aside | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| prose (S or B), all tabs | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| prose (S or B), Overview's echoes set aside | 64.9% | 64.9% | 64.9% | 75.1% | 75.0% | 75.0% |
| signature only (S), all tabs | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% | 100.0% |
| signature only (S), Overview's echoes set aside | 33.3% | 14.9% | 14.9% | 35.0% | 14.3% | 14.3% |

### The 10 worst, prose (S or B), all tabs

| # | C: towns | C: template (class · family · where) | V: towns | V: template (class · family · where) |
| ---: | ---: | --- | ---: | --- |
| 1 | 22.0% | ⟨N⟩ has refused ⟨N⟩ a small favour for the first time in years. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) | 17.2% | ⟨N⟩ has refused ⟨N⟩ a small favour for the first time in years. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) |
| 2 | 21.1% | ⟨N⟩ has offered to clear what is left of the debt in one payment. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) | 16.1% | ⟨N⟩ has begun to act like someone who considers the debt paid. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) |
| 3 | 21.1% | ⟨N⟩ would rather be repaid in favours. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) | 15.7% | ⟨N⟩ has offered to clear what is left of the debt in one payment. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) |
| 4 | 19.9% | ⟨N⟩ has never asked for it back. (B · relationship · World/Relationships) | 15.7% | ⟨N⟩ would rather be repaid in favours. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) |
| 5 | 19.8% | ⟨N⟩ borrowed ⟨N⟩'s good name to win a post. (B · relationship · World/Relationships) | 15.7% | The balance between ⟨N⟩ and ⟨N⟩ has recently shifted. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) |
| 6 | 19.6% | ⟨N⟩ has begun to act like someone who considers the debt paid. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) | 15.7% | ⟨N⟩ has noticed; ⟨N⟩ has not, yet. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) |
| 7 | 19.4% | ⟨N⟩ nursed ⟨N⟩ through a winter fever when no one else would come. (B · relationship · World/Relationships) | 14.9% | ⟨N⟩ nursed ⟨N⟩ through a winter fever when no one else would come. (B · relationship · World/Relationships) |
| 8 | 19.4% | ⟨N⟩ still owes the debt and still knows it. (B · relationship · World/Relationships) | 14.9% | ⟨N⟩ still owes the debt and still knows it. (B · relationship · World/Relationships) |
| 9 | 19.2% | ⟨N⟩ owes ⟨N⟩ a large sum in coin, borrowed in a bad year and repaid in small amounts ever since. (B · relationship · World/Relationships) | 14.8% | ⟨N⟩ and ⟨N⟩ each hold information or resources the other needs. (B · relationship · World/Relationships) |
| 10 | 18.4% | The balance between ⟨N⟩ and ⟨N⟩ has recently shifted. (BS · overview-desc,relationship · Summary/Overview + World/Relationships) | 14.8% | They cooperate efficiently and neither trusts the other at all. (B · relationship · World/Relationships) |

### The 10 worst, signature only (S), all tabs

| # | C: towns | C: template (class · family · where) | V: towns | V: template (class · family · where) |
| ---: | ---: | --- | ---: | --- |
| 1 | 13.2% | Crime is rising faster than those in charge can answer it, and some talk of taking the law into their own han… (BS · overview-desc,history-tension · Summary/Overview + World/History) | 14.1% | Hidden allegiance answers to ⟨I⟩, through ⟨N⟩ (SX · label,npc-situation · World/NPCs) |
| 2 | 12.4% | The ⟨I⟩ has been debating market levies for three months. (S · overview-desc,headline · Summary/Overview + Systems/Power) | 13.6% | Crime is rising faster than those in charge can answer it, and some talk of taking the law into their own han… (BS · overview-desc,history-tension · Summary/Overview + World/History) |
| 3 | 12.4% | The merchants have argued against every one of them, and nothing has been settled yet. (S · overview-desc,headline · Summary/Overview + Systems/Power) | 12.6% | Guild and non-guild traders are fighting over who may sell what, and over a say in how the place is run (BS · overview-desc,history-tension · Summary/Overview + World/History) |
| 4 | 11.8% | Guild and non-guild traders are fighting over who may sell what, and over a say in how the place is run (BS · overview-desc,history-tension · Summary/Overview + World/History) | 6.6% | The right of the current authority to rule is openly and widely questioned, and no one can agree on who, if a… (BS · overview-desc,history-tension · Summary/Overview + World/History) |
| 5 | 11.2% | Hidden allegiance answers to ⟨I⟩, through ⟨N⟩ (SX · npc-situation,label · World/NPCs) | 6.4% | What exists now was built after, by different people, with different assumptions, over different rubble" (SX · overview-desc,history-row · Summary/Overview + World/History) |
| 6 | 8.6% | Wants Bring the ⟨I⟩ a piece of news before anyone else does. (S · npc-goal · World/NPCs) | 6.1% | "An ordinary place that has outlasted grander neighbours by getting the small things right, year after year" (S · quote · Summary/Overview + World/History) |
| 7 | 8.1% | Wants Be asked for an opinion by those who lead the ⟨I⟩, once, this season. (S · npc-goal · World/NPCs) | 5.9% | The settlement owes a heavy debt to an outside power, and the power is preparing to collect (BS · overview-desc,history-tension · Summary/Overview + World/History) |
| 8 | 7.0% | Wants Take on the work in the ⟨I⟩ that no one else wants, and do it without complaint. (S · npc-goal · World/NPCs) | 5.3% | Wants Be in the room the next time the ⟨I⟩ must decide something that matters. (S · npc-goal · World/NPCs) |
| 9 | 6.9% | Wants Be in the room the next time the ⟨I⟩ must decide something that matters. (S · npc-goal · World/NPCs) | 5.3% | Wants Bring the ⟨I⟩ a piece of news before anyone else does. (S · npc-goal · World/NPCs) |
| 10 | 6.8% | News of approaching danger divides the community on how to respond (BS · overview-desc,history-tension · Summary/Overview + World/History) | 5.2% | The most devout households want a say over who may trade and when, and not everyone here agrees. (S · overview-desc,headline · Summary/Overview + Systems/Power) |

### The 10 worst, prose (S or B), the Overview's echoes set aside

| # | C: towns | C: template (class · family · where) | V: towns | V: template (class · family · where) |
| ---: | ---: | --- | ---: | --- |
| 1 | 19.9% | ⟨N⟩ has never asked for it back. (B · relationship · World/Relationships) | 15.0% | ⟨N⟩ has refused ⟨N⟩ a small favour for the first time in years. (BS · relationship,overview-desc · World/Relationships + Summary/Overview) |
| 2 | 19.8% | ⟨N⟩ borrowed ⟨N⟩'s good name to win a post. (B · relationship · World/Relationships) | 14.9% | ⟨N⟩ nursed ⟨N⟩ through a winter fever when no one else would come. (B · relationship · World/Relationships) |
| 3 | 19.6% | ⟨N⟩ has refused ⟨N⟩ a small favour for the first time in years. (BS · relationship,overview-desc · World/Relationships + Summary/Overview) | 14.9% | ⟨N⟩ still owes the debt and still knows it. (B · relationship · World/Relationships) |
| 4 | 19.4% | ⟨N⟩ nursed ⟨N⟩ through a winter fever when no one else would come. (B · relationship · World/Relationships) | 14.8% | ⟨N⟩ and ⟨N⟩ each hold information or resources the other needs. (B · relationship · World/Relationships) |
| 5 | 19.4% | ⟨N⟩ still owes the debt and still knows it. (B · relationship · World/Relationships) | 14.8% | They cooperate efficiently and neither trusts the other at all. (B · relationship · World/Relationships) |
| 6 | 19.2% | ⟨N⟩ has offered to clear what is left of the debt in one payment. (BS · relationship,overview-desc · World/Relationships + Summary/Overview) | 14.7% | The balance between ⟨N⟩ and ⟨N⟩ has recently shifted. (BS · relationship,overview-desc · World/Relationships + Summary/Overview) |
| 7 | 19.2% | ⟨N⟩ would rather be repaid in favours. (BS · relationship,overview-desc · World/Relationships + Summary/Overview) | 14.7% | ⟨N⟩ has noticed; ⟨N⟩ has not, yet. (BS · relationship,overview-desc · World/Relationships + Summary/Overview) |
| 8 | 19.2% | ⟨N⟩ owes ⟨N⟩ a large sum in coin, borrowed in a bad year and repaid in small amounts ever since. (B · relationship · World/Relationships) | 14.2% | ⟨N⟩ has never asked for it back. (B · relationship · World/Relationships) |
| 9 | 18.1% | ⟨N⟩ has begun to act like someone who considers the debt paid. (BS · relationship,overview-desc · World/Relationships + Summary/Overview) | 14.1% | Hidden allegiance answers to ⟨I⟩, through ⟨N⟩ (SX · label,npc-situation · World/NPCs) |
| 10 | 17.9% | ⟨N⟩ owes ⟨N⟩ for an old kindness. (B · relationship · World/Relationships) | 14.1% | ⟨N⟩ owes ⟨N⟩ a large sum in coin, borrowed in a bad year and repaid in small amounts ever since. (B · relationship · World/Relationships) |

### The 10 worst, signature only (S), the Overview's echoes set aside

| # | C: towns | C: template (class · family · where) | V: towns | V: template (class · family · where) |
| ---: | ---: | --- | ---: | --- |
| 1 | 11.2% | Hidden allegiance answers to ⟨I⟩, through ⟨N⟩ (SX · npc-situation,label · World/NPCs) | 14.1% | Hidden allegiance answers to ⟨I⟩, through ⟨N⟩ (SX · label,npc-situation · World/NPCs) |
| 2 | 8.6% | Wants Bring the ⟨I⟩ a piece of news before anyone else does. (S · npc-goal · World/NPCs) | 5.3% | Wants Be in the room the next time the ⟨I⟩ must decide something that matters. (S · npc-goal · World/NPCs) |
| 3 | 8.1% | Wants Be asked for an opinion by those who lead the ⟨I⟩, once, this season. (S · npc-goal · World/NPCs) | 5.3% | Wants Bring the ⟨I⟩ a piece of news before anyone else does. (S · npc-goal · World/NPCs) |
| 4 | 7.0% | Wants Take on the work in the ⟨I⟩ that no one else wants, and do it without complaint. (S · npc-goal · World/NPCs) | 4.7% | Wants Take on the work in the ⟨I⟩ that no one else wants, and do it without complaint. (S · npc-goal · World/NPCs) |
| 5 | 6.9% | Wants Be in the room the next time the ⟨I⟩ must decide something that matters. (S · npc-goal · World/NPCs) | 4.6% | Wants Be asked for an opinion by those who lead the ⟨I⟩, once, this season. (S · npc-goal · World/NPCs) |
| 6 | 4.9% | Wants Learn what ⟨N⟩ has been saying about them, and to whom. (S · npc-goal · World/NPCs) | 3.4% | Wants Learn what ⟨N⟩ has been saying about them, and to whom. (S · npc-goal · World/NPCs) |
| 7 | 4.7% | Wants Win over one of ⟨N⟩'s friends. (S · npc-goal · World/NPCs) | 3.1% | Wants Win over one of ⟨N⟩'s friends. (S · npc-goal · World/NPCs) |
| 8 | 4.4% | Wants Learn how decisions are really made in the ⟨I⟩, and whose word settles them. (S · npc-goal · World/NPCs) | 2.9% | Wants Learn how decisions are really made in the ⟨I⟩, and whose word settles them. (S · npc-goal · World/NPCs) |
| 9 | 4.2% | Wants Find the weak spot in what ⟨N⟩ is doing, and press on it. (S · npc-goal · World/NPCs) | 2.8% | Wants Keep ⟨N⟩ from getting the thing they want most this season. (S · npc-goal · World/NPCs) |
| 10 | 4.0% | Wants Keep ⟨N⟩ from getting the thing they want most this season. (S · npc-goal · World/NPCs) | 2.8% | Wants Find the weak spot in what ⟨N⟩ is doing, and press on it. (S · npc-goal · World/NPCs) |

## T2. The campaign window (1000 windows of 10 towns, seed 20261130, mulberry32; mixed sizes)

Windows redrawn for being one size: C 0, V 0. Mean sizes in a window: C 5.09, V 5.09. First window: C dp-town-8, dp-village-109, dp-village-147, dp-hamlet-120, dp-village-59, dp-town-37, dp-thorp-144, dp-village-113, dp-village-57, dp-town-117.

| count | corpus | 0 | 1 | 2 | 3+ | mean | p10 | median | p90 | max |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SIGNATURE (S and B): templates in 2+ towns | C | 0.0% | 0.0% | 0.0% | 100.0% | 801.57 | 499 | 796 | 1093 | 1488 |
| SIGNATURE (S and B): templates in 2+ towns | V | 0.0% | 0.0% | 0.0% | 100.0% | 733.89 | 449 | 725 | 1018 | 1362 |
| SIGNATURE (S and B): ... of which some pair reads the same | C | 0.0% | 0.0% | 0.0% | 100.0% | 538.84 | 302 | 530 | 776 | 1094 |
| SIGNATURE (S and B): ... of which some pair reads the same | V | 0.0% | 0.0% | 0.0% | 100.0% | 482.55 | 267 | 476 | 709 | 990 |
| SIGNATURE (S and B): ... in 3+ towns | C | 0.0% | 0.0% | 0.0% | 100.0% | 353.55 | 164 | 338 | 561 | 930 |
| SIGNATURE (S and B): ... in 3+ towns | V | 0.0% | 0.0% | 0.0% | 100.0% | 307.14 | 143 | 297 | 488 | 801 |
| signature, S only: templates in 2+ towns | C | 0.0% | 0.0% | 0.0% | 100.0% | 413.81 | 249 | 410 | 574 | 799 |
| signature, S only: templates in 2+ towns | V | 0.0% | 0.0% | 0.0% | 100.0% | 376.62 | 227 | 374 | 528 | 705 |
| signature, S only: ... of which some pair reads the same | C | 0.0% | 0.0% | 0.0% | 100.0% | 320.87 | 176 | 318 | 467 | 661 |
| signature, S only: ... of which some pair reads the same | V | 0.0% | 0.0% | 0.0% | 100.0% | 287.08 | 155 | 284 | 423 | 591 |
| signature, S only: ... in 3+ towns | C | 0.0% | 0.0% | 0.0% | 100.0% | 159.41 | 68 | 149 | 267 | 466 |
| signature, S only: ... in 3+ towns | V | 0.0% | 0.0% | 0.0% | 100.0% | 135.88 | 54 | 126 | 233 | 405 |
| STRUCTURAL (X and B): templates in 2+ towns | C | 0.0% | 0.0% | 0.0% | 100.0% | 980.95 | 614 | 1001 | 1297 | 1585 |
| STRUCTURAL (X and B): templates in 2+ towns | V | 0.0% | 0.0% | 0.0% | 100.0% | 919.82 | 564 | 923 | 1255 | 1584 |
| STRUCTURAL (X and B): ... of which some pair reads the same | C | 0.0% | 0.0% | 0.0% | 100.0% | 744.61 | 442 | 758 | 1003 | 1265 |
| STRUCTURAL (X and B): ... of which some pair reads the same | V | 0.0% | 0.0% | 0.0% | 100.0% | 692.97 | 401 | 693 | 970 | 1233 |
| STRUCTURAL (X and B): ... in 3+ towns | C | 0.0% | 0.0% | 0.0% | 100.0% | 518.15 | 257 | 508 | 789 | 1089 |
| STRUCTURAL (X and B): ... in 3+ towns | V | 0.0% | 0.0% | 0.0% | 100.0% | 451.9 | 228 | 433 | 695 | 974 |

## T3. The hot list, signature only (S): the 50 templates by the share of towns printing them

**C.** Window repeats: 413810 over 1000 windows (4750 distinct templates). The top 10 / 20 / 50 of this list explain **2.4% / 4.7% / 11.3%** of them (the 10 / 20 / 50 templates with the most window repeats would explain 2.4% / 4.7% / 11.3%).

| # | all | thorp | hamlet | village | town | city | metro | class · family | template | example |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| 1 | 58.9% | 0.03 | 0.20 | 0.45 | 0.92 | 0.97 | 0.97 | S · npc-secret | Secret: Knows something about ⟨N⟩ that ⟨N⟩ believes no one else knows, and has been deciding for months whether to use … | Secret: Knows something about Nora Fischer that Nora Fischer believes no one else knows, and has been deciding for mont… |
| 2 | 58.6% | 0.02 | 0.19 | 0.43 | 0.89 | 0.99 | 1.00 | S · npc-secret | Secret: Has been reading ⟨N⟩'s correspondence through an intermediary. | Secret: Has been reading Podromissa Attaleiates's correspondence through an intermediary. |
| 3 | 58.6% | 0.01 | 0.20 | 0.43 | 0.88 | 1.00 | 0.99 | S · npc-secret | Secret: Was present when ⟨N⟩ did something they've never accounted for publicly. | Secret: Was present when Sigrid Bauer did something they've never accounted for publicly. |
| 4 | 57.2% | 0.00 | 0.16 | 0.44 | 0.91 | 0.97 | 0.96 | S · npc-secret | Secret: Owes ⟨N⟩ a debt from before either of them held their current position: one that ⟨N⟩ has never formally called … | Secret: Owes Lakshmi Deshpande a debt from before either of them held their current position: one that Lakshmi Deshpand… |
| 5 | 51.9% | 0.01 | 0.05 | 0.21 | 0.85 | 1.00 | 1.00 | S · hook | Someone keeps paying off their small debts around the place before they can, and has left no name. | = |
| 6 | 48.8% | 0.00 | 0.02 | 0.09 | 0.83 | 0.99 | 1.00 | S · hook | They have promised the same order to two buyers, and both are due to collect on the same morning. | = |
| 7 | 44.6% | 0.33 | 0.37 | 0.36 | 0.41 | 0.58 | 0.63 | S · headline | ⟨T⟩ tolerates the ⟨I⟩, and no more. | Rossford tolerates the Elder Council, and no more. |
| 8 | 42.0% | 0.00 | 0.03 | 0.05 | 0.57 | 0.91 | 0.96 | S · npc-goal | Wants Take on the work in the ⟨I⟩ that no one else wants, and do it without complaint. | Wants Take on the work in the Elder Council that no one else wants, and do it without complaint. |
| 9 | 41.9% | 0.02 | 0.01 | 0.16 | 0.58 | 0.81 | 0.93 | S · hook | Two neighbours have each asked them to stand witness in the same dispute, on opposite sides. | = |
| 10 | 41.8% | 0.00 | 0.01 | 0.04 | 0.55 | 0.93 | 0.98 | S · npc-goal | Wants Be asked for an opinion by those who lead the ⟨I⟩, once, this season. | Wants Be asked for an opinion by those who lead the Feudal Stewardship, once, this season. |
| 11 | 41.1% | 0.00 | 0.04 | 0.12 | 0.47 | 0.87 | 0.97 | S · npc-goal | Wants Bring the ⟨I⟩ a piece of news before anyone else does. | Wants Bring the Elder Council a piece of news before anyone else does. |
| 12 | 40.8% | 0.00 | 0.03 | 0.09 | 0.51 | 0.89 | 0.94 | S · npc-goal | Wants Be in the room the next time the ⟨I⟩ must decide something that matters. | Wants Be in the room the next time the Elder Council must decide something that matters. |
| 13 | 40.4% | 0.00 | 0.05 | 0.14 | 0.51 | 0.75 | 0.97 | S · hook | Their landlord has doubled the rent and will lower it only if they report on the family next door. | = |
| 14 | 38.7% | 0.02 | 0.01 | 0.14 | 0.57 | 0.66 | 0.92 | S · hook | Their son has been seen at night with people who do not work, and comes home with coin. | = |
| 15 | 38.4% | 0.01 | 0.06 | 0.16 | 0.48 | 0.69 | 0.90 | S · hook | Their apprentice has been talking to a rival, and came back with an offer to buy them out. | = |
| 16 | 38.0% | 0.02 | 0.03 | 0.12 | 0.37 | 0.81 | 0.92 | S · npc-goal | Wants Learn what ⟨N⟩ has been saying about them, and to whom. | Wants Learn what Faris al-Aziz has been saying about them, and to whom. |
| 17 | 37.7% | 0.02 | 0.02 | 0.21 | 0.41 | 0.75 | 0.86 | S · hook | Their spouse has been making payments to someone every month for years, and will not say who. | = |
| 18 | 37.4% | 0.00 | 0.03 | 0.16 | 0.34 | 0.77 | 0.95 | S · hook | They have seen the same unmarked cart pass their door three nights running, and have not wondered why. | = |
| 19 | 36.8% | 0.00 | 0.08 | 0.11 | 0.44 | 0.73 | 0.85 | S · npc-goal | Wants Find the weak spot in what ⟨N⟩ is doing, and press on it. | Wants Find the weak spot in what Jana al-Aziz is doing, and press on it. |
| 20 | 36.4% | 0.03 | 0.06 | 0.10 | 0.35 | 0.79 | 0.87 | S · npc-goal | Wants Keep ⟨N⟩ from getting the thing they want most this season. | Wants Keep Stephanos Alexios from getting the thing they want most this season. |
| 21 | 36.2% | 0.00 | 0.00 | 0.05 | 0.67 | 0.71 | 0.73 | S · headline,overview-desc | The merchants have argued against every one of them, and nothing has been settled yet. | = |
| 22 | 36.2% | 0.00 | 0.00 | 0.05 | 0.67 | 0.71 | 0.73 | S · headline,overview-desc | The ⟨I⟩ has been debating market levies for three months. | The Elder Council has been debating market levies for three months. |
| 23 | 36.0% | 0.01 | 0.03 | 0.15 | 0.31 | 0.74 | 0.93 | S · hook | Someone has been asking the neighbours what time they leave in the morning and when they come home. | = |
| 24 | 35.8% | 0.02 | 0.01 | 0.15 | 0.30 | 0.76 | 0.90 | S · hook | None of them knew each other. | = |
| 25 | 35.8% | 0.02 | 0.01 | 0.15 | 0.30 | 0.76 | 0.90 | S · hook | Three different people have asked them the same unusual question. | = |
| 26 | 35.7% | 0.02 | 0.01 | 0.13 | 0.34 | 0.73 | 0.92 | S · hook | A family they look after has stopped answering the door, and the shutters have stayed closed for a week. | = |
| 27 | 35.4% | 0.45 | 0.35 | 0.28 | 0.21 | 0.40 | 0.44 | S · overview-desc | Sited on a route already worn deep before anyone built here; a road that old is not soon abandoned. | = |
| 28 | 35.2% | 0.02 | 0.03 | 0.13 | 0.33 | 0.70 | 0.90 | S · hook | Someone left an item in their care and hasn't returned. | = |
| 29 | 35.2% | 0.02 | 0.03 | 0.13 | 0.33 | 0.70 | 0.90 | S · hook | The absence is now suspicious. | = |
| 30 | 35.1% | 0.01 | 0.01 | 0.17 | 0.28 | 0.68 | 0.95 | S · hook | A traveller passed through asking which nights their door is left unbarred, and was gone by morning. | = |
| 31 | 35.1% | 0.00 | 0.03 | 0.12 | 0.39 | 0.68 | 0.88 | S · npc-goal | Wants Win over one of ⟨N⟩'s friends. | Wants Win over one of Grainne Quinn's friends. |
| 32 | 34.9% | 0.03 | 0.01 | 0.11 | 0.32 | 0.69 | 0.93 | S · hook | They found a name scratched into their door overnight, and it belongs to someone who died last winter. | = |
| 33 | 34.9% | 0.01 | 0.01 | 0.15 | 0.43 | 0.65 | 0.85 | S · hook | They found something hidden in a place it shouldn't be. | = |
| 34 | 34.9% | 0.01 | 0.01 | 0.15 | 0.43 | 0.65 | 0.85 | S · hook | They haven't told anyone. | = |
| 35 | 34.9% | 0.01 | 0.02 | 0.13 | 0.33 | 0.68 | 0.92 | S · hook | They overheard two people they know settle a bribe, and do not know whom to tell. | = |
| 36 | 34.9% | 0.02 | 0.03 | 0.15 | 0.29 | 0.68 | 0.93 | S · hook | They saw an accident that was no accident, and the person responsible knows they saw it. | = |
| 37 | 34.4% | 0.01 | 0.05 | 0.07 | 0.39 | 0.67 | 0.87 | S · hook | A cousin has arrived to stay without warning, and spends every day watching one particular house. | = |
| 38 | 34.2% | 0.01 | 0.02 | 0.11 | 0.24 | 0.74 | 0.93 | S · hook | Their predecessor left something behind (in a place where it shouldn't have been), and they haven't reported finding it. | = |
| 39 | 34.2% | 0.00 | 0.00 | 0.10 | 0.33 | 0.70 | 0.92 | S · hook | They married a couple in secret at one family's request, and the other family has just found out. | = |
| 40 | 34.1% | 0.46 | 0.51 | 0.28 | 0.21 | 0.27 | 0.31 | S · desk-prose | The ⟨S⟩ is plainly comfortable. | The thorp is plainly comfortable. |
| 41 | 33.9% | 0.00 | 0.01 | 0.07 | 0.27 | 0.77 | 0.91 | S · hook | The competitor hasn't noticed yet. | = |
| 42 | 33.9% | 0.00 | 0.01 | 0.07 | 0.27 | 0.77 | 0.91 | S · hook | They have been slowly acquiring a controlling interest in a competitor through intermediaries. | = |
| 43 | 33.8% | 0.00 | 0.01 | 0.15 | 0.26 | 0.73 | 0.87 | S · hook | A regular customer has stopped coming. | = |
| 44 | 33.8% | 0.00 | 0.01 | 0.15 | 0.26 | 0.73 | 0.87 | S · hook | The reason they've been given doesn't make sense. | = |
| 45 | 33.6% | 0.04 | 0.02 | 0.17 | 0.29 | 0.61 | 0.87 | S · hook | A customer paid them with a ring that someone else has reported stolen. | = |
| 46 | 33.6% | 0.01 | 0.03 | 0.13 | 0.28 | 0.66 | 0.91 | S · hook | Something they were told had been burned has turned up for sale. | = |
| 47 | 33.4% | 0.02 | 0.05 | 0.19 | 0.21 | 0.66 | 0.87 | S · hook | A child they took in as a favour has family who want the child back, and want paying for the years. | = |
| 48 | 33.3% | 0.01 | 0.01 | 0.09 | 0.27 | 0.69 | 0.92 | S · hook | Someone close to them has been ill in a way nobody can name, and recovers whenever one particular visitor stays away. | = |
| 49 | 33.3% | 0.01 | 0.03 | 0.17 | 0.25 | 0.62 | 0.91 | S · hook | They've been offered money to not ask questions about something they hadn't even started asking about. | = |
| 50 | 33.0% | 0.02 | 0.04 | 0.11 | 0.23 | 0.63 | 0.95 | S · hook | A neighbour has accused them of moving a fence, and the neighbour has witnesses who were not there. | = |

**V.** Window repeats: 376623 over 1000 windows (5168 distinct templates). The top 10 / 20 / 50 of this list explain **2.6% / 5.1% / 12.2%** of them (the 10 / 20 / 50 templates with the most window repeats would explain 2.6% / 5.1% / 12.2%).

| # | all | thorp | hamlet | village | town | city | metro | class · family | template | example |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| 1 | 58.9% | 0.01 | 0.21 | 0.43 | 0.91 | 0.98 | 0.99 | S · npc-secret | Secret: Has been reading ⟨N⟩'s correspondence through an intermediary. | Secret: Has been reading Theodelinde Wagner's correspondence through an intermediary. |
| 2 | 58.3% | 0.01 | 0.19 | 0.45 | 0.87 | 0.98 | 1.00 | S · npc-secret | Secret: Was present when ⟨N⟩ did something they've never accounted for publicly. | Secret: Was present when Naresh Basu did something they've never accounted for publicly. |
| 3 | 58.1% | 0.01 | 0.17 | 0.45 | 0.90 | 0.99 | 0.97 | S · npc-secret | Secret: Owes ⟨N⟩ a debt from before either of them held their current position: one that ⟨N⟩ has never formally called … | Secret: Owes Widad ibn Ahmed a debt from before either of them held their current position: one that Widad ibn Ahmed ha… |
| 4 | 57.1% | 0.03 | 0.17 | 0.45 | 0.87 | 0.95 | 0.95 | S · npc-secret | Secret: Knows something about ⟨N⟩ that ⟨N⟩ believes no one else knows, and has been deciding for months whether to use … | Secret: Knows something about Saba al-Din that Saba al-Din believes no one else knows, and has been deciding for months… |
| 5 | 50.1% | 0.00 | 0.03 | 0.19 | 0.78 | 1.00 | 1.00 | S · hook | Someone keeps paying off their small debts around the place before they can, and has left no name. | = |
| 6 | 47.6% | 0.00 | 0.01 | 0.07 | 0.78 | 0.99 | 0.99 | S · hook | They have promised the same order to two buyers, and both are due to collect on the same morning. | = |
| 7 | 41.0% | 0.00 | 0.04 | 0.10 | 0.55 | 0.81 | 0.96 | S · npc-goal | Wants Take on the work in the ⟨I⟩ that no one else wants, and do it without complaint. | Wants Take on the work in the Headman's Authority that no one else wants, and do it without complaint. |
| 8 | 40.4% | 0.00 | 0.02 | 0.09 | 0.49 | 0.85 | 0.97 | S · npc-goal | Wants Be asked for an opinion by those who lead the ⟨I⟩, once, this season. | Wants Be asked for an opinion by those who lead the Free Elder Council, once, this season. |
| 9 | 40.2% | 0.01 | 0.05 | 0.21 | 0.51 | 0.73 | 0.91 | S · hook | Two neighbours have each asked them to stand witness in the same dispute, on opposite sides. | = |
| 10 | 40.2% | 0.00 | 0.03 | 0.13 | 0.44 | 0.85 | 0.97 | S · npc-goal | Wants Bring the ⟨I⟩ a piece of news before anyone else does. | Wants Bring the Elder Council a piece of news before anyone else does. |
| 11 | 40.0% | 0.00 | 0.03 | 0.09 | 0.47 | 0.85 | 0.97 | S · npc-goal | Wants Be in the room the next time the ⟨I⟩ must decide something that matters. | Wants Be in the room the next time the Headman's Authority must decide something that matters. |
| 12 | 38.4% | 0.00 | 0.04 | 0.22 | 0.41 | 0.74 | 0.90 | S · hook | Their spouse has been making payments to someone every month for years, and will not say who. | = |
| 13 | 37.6% | 0.01 | 0.04 | 0.17 | 0.47 | 0.69 | 0.88 | S · hook | Their son has been seen at night with people who do not work, and comes home with coin. | = |
| 14 | 36.6% | 0.02 | 0.02 | 0.16 | 0.33 | 0.79 | 0.88 | S · hook | A family they look after has stopped answering the door, and the shutters have stayed closed for a week. | = |
| 15 | 36.6% | 0.01 | 0.04 | 0.13 | 0.43 | 0.67 | 0.92 | S · hook | Their landlord has doubled the rent and will lower it only if they report on the family next door. | = |
| 16 | 36.0% | 0.01 | 0.05 | 0.13 | 0.37 | 0.73 | 0.89 | S · npc-goal | Wants Keep ⟨N⟩ from getting the thing they want most this season. | Wants Keep Jun Chen from getting the thing they want most this season. |
| 17 | 35.8% | 0.00 | 0.01 | 0.11 | 0.35 | 0.77 | 0.90 | S · npc-goal | Wants Learn what ⟨N⟩ has been saying about them, and to whom. | Wants Learn what Alexei Bogdanov has been saying about them, and to whom. |
| 18 | 35.6% | 0.01 | 0.04 | 0.20 | 0.43 | 0.62 | 0.83 | S · hook | Their apprentice has been talking to a rival, and came back with an offer to buy them out. | = |
| 19 | 34.7% | 0.01 | 0.01 | 0.11 | 0.39 | 0.67 | 0.88 | S · hook | They found something hidden in a place it shouldn't be. | = |
| 20 | 34.7% | 0.01 | 0.01 | 0.11 | 0.39 | 0.67 | 0.88 | S · hook | They haven't told anyone. | = |
| 21 | 34.6% | 0.01 | 0.03 | 0.17 | 0.32 | 0.70 | 0.85 | S · hook | They overheard two people they know settle a bribe, and do not know whom to tell. | = |
| 22 | 34.3% | 0.02 | 0.05 | 0.18 | 0.23 | 0.69 | 0.90 | S · hook | A regular customer has stopped coming. | = |
| 23 | 34.3% | 0.02 | 0.05 | 0.18 | 0.23 | 0.69 | 0.90 | S · hook | The reason they've been given doesn't make sense. | = |
| 24 | 34.1% | 0.00 | 0.02 | 0.20 | 0.31 | 0.65 | 0.87 | S · hook | None of them knew each other. | = |
| 25 | 34.1% | 0.00 | 0.01 | 0.12 | 0.30 | 0.75 | 0.86 | S · hook | Someone has been asking the neighbours what time they leave in the morning and when they come home. | = |
| 26 | 34.1% | 0.00 | 0.02 | 0.20 | 0.31 | 0.65 | 0.87 | S · hook | Three different people have asked them the same unusual question. | = |
| 27 | 33.9% | 0.00 | 0.02 | 0.07 | 0.33 | 0.75 | 0.87 | S · hook | The competitor hasn't noticed yet. | = |
| 28 | 33.9% | 0.00 | 0.02 | 0.07 | 0.33 | 0.75 | 0.87 | S · hook | They have been slowly acquiring a controlling interest in a competitor through intermediaries. | = |
| 29 | 33.9% | 0.01 | 0.03 | 0.11 | 0.29 | 0.70 | 0.89 | S · npc-goal | Wants Win over one of ⟨N⟩'s friends. | Wants Win over one of Trude Bauer's friends. |
| 30 | 33.6% | 0.01 | 0.03 | 0.15 | 0.27 | 0.65 | 0.89 | S · hook | A traveller passed through asking which nights their door is left unbarred, and was gone by morning. | = |
| 31 | 33.4% | 0.00 | 0.04 | 0.15 | 0.31 | 0.67 | 0.84 | S · hook | Someone left an item in their care and hasn't returned. | = |
| 32 | 33.4% | 0.00 | 0.04 | 0.15 | 0.31 | 0.67 | 0.84 | S · hook | The absence is now suspicious. | = |
| 33 | 33.4% | 0.00 | 0.03 | 0.16 | 0.25 | 0.70 | 0.87 | S · hook | They have seen the same unmarked cart pass their door three nights running, and have not wondered why. | = |
| 34 | 32.7% | 0.02 | 0.02 | 0.12 | 0.25 | 0.67 | 0.88 | S · hook | They saw an accident that was no accident, and the person responsible knows they saw it. | = |
| 35 | 32.4% | 0.00 | 0.09 | 0.10 | 0.39 | 0.66 | 0.70 | S · npc-secret | Secret: Secretly receives what they believe are genuine divine visions, which terrifies them | = |
| 36 | 32.4% | 0.02 | 0.05 | 0.19 | 0.24 | 0.60 | 0.85 | S · hook | They've been offered money to not ask questions about something they hadn't even started asking about. | = |
| 37 | 32.4% | 0.00 | 0.03 | 0.11 | 0.34 | 0.66 | 0.80 | S · npc-goal | Wants Find the weak spot in what ⟨N⟩ is doing, and press on it. | Wants Find the weak spot in what Melane Argyros is doing, and press on it. |
| 38 | 32.3% | 0.01 | 0.05 | 0.13 | 0.31 | 0.63 | 0.82 | S · hook | A cousin has arrived to stay without warning, and spends every day watching one particular house. | = |
| 39 | 32.0% | 0.02 | 0.02 | 0.12 | 0.27 | 0.61 | 0.88 | S · hook | Their predecessor left something behind (in a place where it shouldn't have been), and they haven't reported finding it. | = |
| 40 | 31.9% | 0.03 | 0.03 | 0.17 | 0.29 | 0.55 | 0.85 | S · hook | A customer paid them with a ring that someone else has reported stolen. | = |
| 41 | 31.9% | 0.00 | 0.02 | 0.10 | 0.33 | 0.58 | 0.89 | S · hook | Someone close to them has been ill in a way nobody can name, and recovers whenever one particular visitor stays away. | = |
| 42 | 31.8% | 0.01 | 0.03 | 0.11 | 0.21 | 0.66 | 0.89 | S · hook | An old letter of theirs, written in anger years ago, has been shown to the person it was about. | = |
| 43 | 31.7% | 0.02 | 0.02 | 0.11 | 0.21 | 0.64 | 0.89 | S · hook | A child they took in as a favour has family who want the child back, and want paying for the years. | = |
| 44 | 31.4% | 0.01 | 0.03 | 0.15 | 0.25 | 0.60 | 0.85 | S · hook | A neighbour has accused them of moving a fence, and the neighbour has witnesses who were not there. | = |
| 45 | 31.2% | 0.01 | 0.03 | 0.09 | 0.28 | 0.62 | 0.85 | S · hook | Something they were told had been burned has turned up for sale. | = |
| 46 | 31.2% | 0.33 | 0.32 | 0.28 | 0.29 | 0.33 | 0.32 | S · headline | ⟨T⟩ is governed by the ⟨I⟩. | Steindorf is governed by the Elder Council. |
| 47 | 31.0% | 0.01 | 0.02 | 0.12 | 0.25 | 0.56 | 0.89 | S · hook | They found a name scratched into their door overnight, and it belongs to someone who died last winter. | = |
| 48 | 30.9% | 0.01 | 0.01 | 0.11 | 0.20 | 0.66 | 0.87 | S · hook | They have been invited to the wedding of someone who once ruined their family, and refusing would be noticed. | = |
| 49 | 30.8% | 0.00 | 0.03 | 0.08 | 0.42 | 0.46 | 0.85 | S · hook | A young trader has been undercutting them in ways that shouldn't be possible on their claimed capital. | = |
| 50 | 30.7% | 0.00 | 0.00 | 0.09 | 0.24 | 0.65 | 0.86 | S · hook | They know which of the current leadership will be the next to fall from grace. | = |

## T3b. The hot list, signature and unclear (S or B): the 50 templates by the share of towns printing them

**C.** Window repeats: 801573 over 1000 windows (8012 distinct templates). The top 10 / 20 / 50 of this list explain **1.2% / 2.5% / 6.2%** of them (the 10 / 20 / 50 templates with the most window repeats would explain 1.2% / 2.5% / 6.2%).

| # | all | thorp | hamlet | village | town | city | metro | class · family | template | example |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| 1 | 95.7% | 0.87 | 0.95 | 0.98 | 0.98 | 0.97 | 0.99 | B · faith-line | Most folk attend the rites through the year. | = |
| 2 | 90.0% | 1.00 | 1.00 | 1.00 | 0.90 | 0.83 | 0.67 | B · power-state | The seat is not in criminal hands. | = |
| 3 | 76.0% | 1.00 | 1.00 | 1.00 | 0.79 | 0.45 | 0.32 | B · power-state | Nobody at the head of the ⟨I⟩ answers to a criminal house, and no criminal power here is strong enough to push it. | Nobody at the head of the Elder Council answers to a criminal house, and no criminal power here is strong enough to pus… |
| 4 | 66.2% | 1.00 | 1.00 | 0.91 | 0.91 | 0.15 | 0.01 | B · defense-desc | No arcane practitioners on the rolls. | = |
| 5 | 66.2% | 1.00 | 1.00 | 0.91 | 0.91 | 0.15 | 0.01 | B · defense-desc | Wards, detection and counterspell are beyond this settlement. | = |
| 6 | 58.9% | 0.03 | 0.20 | 0.45 | 0.92 | 0.97 | 0.97 | S · npc-secret | Secret: Knows something about ⟨N⟩ that ⟨N⟩ believes no one else knows, and has been deciding for months whether to use … | Secret: Knows something about Nora Fischer that Nora Fischer believes no one else knows, and has been deciding for mont… |
| 7 | 58.6% | 0.02 | 0.19 | 0.43 | 0.89 | 0.99 | 1.00 | S · npc-secret | Secret: Has been reading ⟨N⟩'s correspondence through an intermediary. | Secret: Has been reading Podromissa Attaleiates's correspondence through an intermediary. |
| 8 | 58.6% | 0.01 | 0.20 | 0.43 | 0.88 | 1.00 | 0.99 | S · npc-secret | Secret: Was present when ⟨N⟩ did something they've never accounted for publicly. | Secret: Was present when Sigrid Bauer did something they've never accounted for publicly. |
| 9 | 57.2% | 0.00 | 0.16 | 0.44 | 0.91 | 0.97 | 0.96 | S · npc-secret | Secret: Owes ⟨N⟩ a debt from before either of them held their current position: one that ⟨N⟩ has never formally called … | Secret: Owes Lakshmi Deshpande a debt from before either of them held their current position: one that Lakshmi Deshpand… |
| 10 | 53.9% | 1.00 | 1.00 | 1.00 | 0.23 | 0.00 | 0.00 | B · defense-desc | No deterrence beyond force. | = |
| 11 | 52.2% | 0.01 | 0.12 | 0.31 | 0.74 | 0.96 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ is about to call it in. | Eirenaion Angelos is about to call it in. |
| 12 | 52.2% | 0.01 | 0.12 | 0.31 | 0.74 | 0.96 | 1.00 | B · relationship | ⟨N⟩ owes ⟨N⟩ a great deal, and neither has ever said so aloud. | Konstantina Bryennios owes Eirenaion Angelos a great deal, and neither has ever said so aloud. |
| 13 | 52.0% | 0.01 | 0.09 | 0.31 | 0.75 | 0.95 | 1.00 | BS · overview-desc,relationship | ⟨N⟩ has begun to act like someone who considers the debt paid. | Huda al-Qadir has begun to act like someone who considers the debt paid. |
| 14 | 51.9% | 0.01 | 0.05 | 0.21 | 0.85 | 1.00 | 1.00 | S · hook | Someone keeps paying off their small debts around the place before they can, and has left no name. | = |
| 15 | 51.9% | 0.01 | 0.12 | 0.27 | 0.75 | 0.97 | 1.00 | B · relationship | ⟨N⟩ has never asked for it back. | Altan Tayichi'ud has never asked for it back. |
| 16 | 51.8% | 0.01 | 0.12 | 0.27 | 0.75 | 0.96 | 1.00 | B · relationship | ⟨N⟩ borrowed ⟨N⟩'s good name to win a post. | Berke Taichiud borrowed Altan Tayichi'ud's good name to win a post. |
| 17 | 51.8% | 0.01 | 0.13 | 0.24 | 0.77 | 0.96 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ has refused ⟨N⟩ a small favour for the first time in years. | Rosamund Weber has refused Dominik Bauer a small favour for the first time in years. |
| 18 | 51.7% | 0.01 | 0.12 | 0.24 | 0.77 | 0.96 | 1.00 | B · relationship | ⟨N⟩ nursed ⟨N⟩ through a winter fever when no one else would come. | Dominik Bauer nursed Rosamund Weber through a winter fever when no one else would come. |
| 19 | 51.7% | 0.01 | 0.12 | 0.24 | 0.77 | 0.96 | 1.00 | B · relationship | ⟨N⟩ still owes the debt and still knows it. | Rosamund Weber still owes the debt and still knows it. |
| 20 | 51.0% | 0.01 | 0.07 | 0.30 | 0.76 | 0.93 | 0.99 | B · relationship | Neither mentions it, and both know exactly how much is still owed. | = |
| 21 | 51.0% | 0.01 | 0.07 | 0.30 | 0.76 | 0.93 | 0.99 | B · relationship | ⟨N⟩ owes ⟨N⟩ for an old kindness. | Eirik Ragnarsson owes Brynjar Eriksson for an old kindness. |
| 22 | 50.3% | 0.02 | 0.09 | 0.21 | 0.78 | 0.93 | 1.00 | B · relationship | ⟨N⟩ owes ⟨N⟩ a large sum in coin, borrowed in a bad year and repaid in small amounts ever since. | Rosamund Koch owes Nora Fischer a large sum in coin, borrowed in a bad year and repaid in small amounts ever since. |
| 23 | 49.7% | 0.02 | 0.09 | 0.20 | 0.75 | 0.92 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ has offered to clear what is left of the debt in one payment. | Rosamund Koch has offered to clear what is left of the debt in one payment. |
| 24 | 49.7% | 0.02 | 0.09 | 0.20 | 0.75 | 0.92 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ would rather be repaid in favours. | Nora Fischer would rather be repaid in favours. |
| 25 | 48.8% | 0.00 | 0.02 | 0.09 | 0.83 | 0.99 | 1.00 | S · hook | They have promised the same order to two buyers, and both are due to collect on the same morning. | = |
| 26 | 47.9% | 0.01 | 0.07 | 0.27 | 0.59 | 0.93 | 1.00 | B · relationship | The two of them remember it differently. | = |
| 27 | 47.9% | 0.01 | 0.07 | 0.27 | 0.59 | 0.93 | 1.00 | B · relationship | ⟨N⟩ owes their place to ⟨N⟩ and has kept others from climbing the same way. | Brian Walsh owes their place to Eochaidh O'Connor and has kept others from climbing the same way. |
| 28 | 47.7% | 0.01 | 0.07 | 0.27 | 0.59 | 0.93 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ has one favour left to call in, and is saving it. | Eochaidh O'Connor has one favour left to call in, and is saving it. |
| 29 | 47.7% | 0.01 | 0.07 | 0.27 | 0.59 | 0.93 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ knows, and is watching for it. | Brian Walsh knows, and is watching for it. |
| 30 | 47.1% | 0.01 | 0.08 | 0.27 | 0.55 | 0.91 | 0.99 | BS · relationship,overview-desc | A third party has asked ⟨N⟩, quietly, whether ⟨N⟩ can be trusted. | A third party has asked Eochaidh O'Connor, quietly, whether Brian Walsh can be trusted. |
| 31 | 47.1% | 0.01 | 0.08 | 0.27 | 0.55 | 0.91 | 0.99 | BS · relationship,overview-desc | The answer took too long. | = |
| 32 | 46.7% | 0.00 | 0.04 | 0.26 | 0.59 | 0.91 | 1.00 | BS · relationship,overview-desc | Neither discusses the divergence directly. | = |
| 33 | 46.7% | 0.00 | 0.04 | 0.26 | 0.59 | 0.91 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ now operates in ways ⟨N⟩ would not approve of. | Lkhagvajav Jadaran now operates in ways Khatan Jadaran would not approve of. |
| 34 | 46.2% | 0.02 | 0.09 | 0.19 | 0.61 | 0.87 | 0.98 | BS · overview-desc,relationship | A post opens at midsummer, and only ⟨N⟩ or ⟨N⟩ can fill it. | A post opens at midsummer, and only Podromissa Attaleiates or Aristoteles Chomatenos can fill it. |
| 35 | 46.2% | 0.02 | 0.09 | 0.19 | 0.61 | 0.87 | 0.98 | B · relationship | The settlement keeps score, and so do they. | = |
| 36 | 46.2% | 0.02 | 0.09 | 0.19 | 0.61 | 0.87 | 0.98 | B · relationship | ⟨N⟩ and ⟨N⟩ trained together and have competed ever since. | Podromissa Attaleiates and Aristoteles Chomatenos trained together and have competed ever since. |
| 37 | 46.2% | 0.02 | 0.10 | 0.22 | 0.54 | 0.89 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ corrected ⟨N⟩ in public last month, and was right. | Wissam ibn Rashid corrected Riyad al-Hassan in public last month, and was right. |
| 38 | 46.0% | 0.02 | 0.10 | 0.22 | 0.53 | 0.89 | 1.00 | B · relationship | ⟨N⟩ vouched for ⟨N⟩ when nobody else would. | Riyad al-Hassan vouched for Wissam ibn Rashid when nobody else would. |
| 39 | 45.8% | 0.02 | 0.10 | 0.22 | 0.53 | 0.89 | 0.99 | B · relationship | ⟨N⟩'s first post came from that word. | Wissam ibn Rashid's first post came from that word. |
| 40 | 45.7% | 0.01 | 0.06 | 0.23 | 0.56 | 0.88 | 1.00 | BS · relationship,overview-desc | It is the first time a debt between teacher and student has run that way. | = |
| 41 | 45.7% | 0.01 | 0.06 | 0.23 | 0.56 | 0.88 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ has asked ⟨N⟩ for a loan. | Dominik Bauer has asked Rosamund Weber for a loan. |
| 42 | 45.4% | 0.00 | 0.07 | 0.18 | 0.55 | 0.93 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ has taken on a client ⟨N⟩ turned away on principle. | Ctirad Bykov has taken on a client Vasili Sokolov turned away on principle. |
| 43 | 44.9% | 0.01 | 0.09 | 0.17 | 0.56 | 0.88 | 0.99 | B · relationship | Each counts the other's wins more carefully than their own. | = |
| 44 | 44.6% | 0.01 | 0.07 | 0.12 | 0.57 | 0.93 | 0.97 | B · relationship | Neither has ever been more than one favour ahead. | = |
| 45 | 44.6% | 0.01 | 0.07 | 0.12 | 0.57 | 0.93 | 0.97 | B · relationship | ⟨N⟩ and ⟨N⟩ trade favours on a strict count. | Hadwig Schmidt and Kilian Weber trade favours on a strict count. |
| 46 | 44.6% | 0.33 | 0.37 | 0.36 | 0.41 | 0.58 | 0.63 | S · headline | ⟨T⟩ tolerates the ⟨I⟩, and no more. | Rossford tolerates the Elder Council, and no more. |
| 47 | 44.3% | 0.01 | 0.09 | 0.16 | 0.56 | 0.87 | 0.97 | BS · relationship,overview-desc | ⟨N⟩ has hired away ⟨N⟩'s best assistant. | Podromissa Attaleiates has hired away Aristoteles Chomatenos's best assistant. |
| 48 | 44.3% | 0.01 | 0.09 | 0.16 | 0.56 | 0.87 | 0.97 | BS · relationship,overview-desc | ⟨N⟩ has said nothing about it, to anyone. | Aristoteles Chomatenos has said nothing about it, to anyone. |
| 49 | 44.2% | 0.01 | 0.08 | 0.13 | 0.51 | 0.95 | 0.98 | BS · relationship,overview-desc | The politeness continues, for now. | = |
| 50 | 44.2% | 0.01 | 0.08 | 0.13 | 0.51 | 0.95 | 0.98 | B · relationship | ⟨N⟩ and ⟨N⟩ deal with each other slowly and politely, each knowing one slip could ruin them both. | Ziyad al-Hassan and Basim al-Malik deal with each other slowly and politely, each knowing one slip could ruin them both. |

**V.** Window repeats: 733892 over 1000 windows (8751 distinct templates). The top 10 / 20 / 50 of this list explain **1.4% / 2.7% / 6.7%** of them (the 10 / 20 / 50 templates with the most window repeats would explain 1.4% / 2.7% / 6.7%).

| # | all | thorp | hamlet | village | town | city | metro | class · family | template | example |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- |
| 1 | 81.8% | 1.00 | 0.97 | 1.00 | 0.75 | 0.61 | 0.57 | B · power-state | The seat is not in criminal hands. | = |
| 2 | 71.1% | 1.00 | 0.97 | 1.00 | 0.71 | 0.33 | 0.26 | B · power-state | Nobody at the head of the ⟨I⟩ answers to a criminal house, and no criminal power here is strong enough to push it. | Nobody at the head of the Elder Council answers to a criminal house, and no criminal power here is strong enough to pus… |
| 3 | 61.1% | 1.00 | 0.99 | 0.72 | 0.67 | 0.21 | 0.08 | B · defense-desc | No arcane practitioners on the rolls. | = |
| 4 | 61.1% | 1.00 | 0.99 | 0.72 | 0.67 | 0.21 | 0.08 | B · defense-desc | Wards, detection and counterspell are beyond this settlement. | = |
| 5 | 58.9% | 0.01 | 0.21 | 0.43 | 0.91 | 0.98 | 0.99 | S · npc-secret | Secret: Has been reading ⟨N⟩'s correspondence through an intermediary. | Secret: Has been reading Theodelinde Wagner's correspondence through an intermediary. |
| 6 | 58.3% | 0.01 | 0.19 | 0.45 | 0.87 | 0.98 | 1.00 | S · npc-secret | Secret: Was present when ⟨N⟩ did something they've never accounted for publicly. | Secret: Was present when Naresh Basu did something they've never accounted for publicly. |
| 7 | 58.1% | 0.01 | 0.17 | 0.45 | 0.90 | 0.99 | 0.97 | S · npc-secret | Secret: Owes ⟨N⟩ a debt from before either of them held their current position: one that ⟨N⟩ has never formally called … | Secret: Owes Widad ibn Ahmed a debt from before either of them held their current position: one that Widad ibn Ahmed ha… |
| 8 | 57.1% | 0.03 | 0.17 | 0.45 | 0.87 | 0.95 | 0.95 | S · npc-secret | Secret: Knows something about ⟨N⟩ that ⟨N⟩ believes no one else knows, and has been deciding for months whether to use … | Secret: Knows something about Saba al-Din that Saba al-Din believes no one else knows, and has been deciding for months… |
| 9 | 55.6% | 1.00 | 1.00 | 1.00 | 0.33 | 0.00 | 0.00 | B · defense-desc | No deterrence beyond force. | = |
| 10 | 51.0% | 0.01 | 0.07 | 0.39 | 0.67 | 0.93 | 0.99 | BS · relationship,overview-desc | ⟨N⟩ has begun to act like someone who considers the debt paid. | Helena Richter has begun to act like someone who considers the debt paid. |
| 11 | 50.8% | 0.01 | 0.10 | 0.32 | 0.69 | 0.92 | 1.00 | B · relationship | Neither mentions it, and both know exactly how much is still owed. | = |
| 12 | 50.8% | 0.01 | 0.12 | 0.27 | 0.70 | 0.95 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ has refused ⟨N⟩ a small favour for the first time in years. | Dhara Bhat has refused Anusaya Bhat a small favour for the first time in years. |
| 13 | 50.8% | 0.00 | 0.12 | 0.25 | 0.76 | 0.92 | 1.00 | B · relationship | ⟨N⟩ owes ⟨N⟩ a large sum in coin, borrowed in a bad year and repaid in small amounts ever since. | Ollin Batab owes Axayacatl Hau a large sum in coin, borrowed in a bad year and repaid in small amounts ever since. |
| 14 | 50.8% | 0.01 | 0.10 | 0.32 | 0.69 | 0.92 | 1.00 | B · relationship | ⟨N⟩ owes ⟨N⟩ for an old kindness. | Knud Bjornsson owes Folki Haraldsson for an old kindness. |
| 15 | 50.7% | 0.00 | 0.12 | 0.25 | 0.76 | 0.91 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ has offered to clear what is left of the debt in one payment. | Ollin Batab has offered to clear what is left of the debt in one payment. |
| 16 | 50.7% | 0.00 | 0.12 | 0.25 | 0.76 | 0.91 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ would rather be repaid in favours. | Axayacatl Hau would rather be repaid in favours. |
| 17 | 50.6% | 0.02 | 0.09 | 0.34 | 0.64 | 0.94 | 1.00 | BS · relationship,overview-desc | ⟨N⟩ is about to call it in. | Ki Yang is about to call it in. |
| 18 | 50.6% | 0.01 | 0.12 | 0.27 | 0.70 | 0.93 | 1.00 | B · relationship | ⟨N⟩ nursed ⟨N⟩ through a winter fever when no one else would come. | Anusaya Bhat nursed Dhara Bhat through a winter fever when no one else would come. |
| 19 | 50.6% | 0.02 | 0.09 | 0.34 | 0.64 | 0.94 | 1.00 | B · relationship | ⟨N⟩ owes ⟨N⟩ a great deal, and neither has ever said so aloud. | Bao Huang owes Ki Yang a great deal, and neither has ever said so aloud. |
| 20 | 50.6% | 0.01 | 0.12 | 0.27 | 0.70 | 0.93 | 1.00 | B · relationship | ⟨N⟩ still owes the debt and still knows it. | Dhara Bhat still owes the debt and still knows it. |
| 21 | 50.1% | 0.00 | 0.03 | 0.19 | 0.78 | 1.00 | 1.00 | S · hook | Someone keeps paying off their small debts around the place before they can, and has left no name. | = |
| 22 | 48.8% | 0.01 | 0.07 | 0.29 | 0.64 | 0.92 | 1.00 | B · relationship | ⟨N⟩ has never asked for it back. | Killian Fitzgerald has never asked for it back. |
| 23 | 48.7% | 0.01 | 0.07 | 0.29 | 0.63 | 0.92 | 1.00 | B · relationship | ⟨N⟩ borrowed ⟨N⟩'s good name to win a post. | Orla O'Connor borrowed Killian Fitzgerald's good name to win a post. |
| 24 | 47.6% | 0.00 | 0.01 | 0.07 | 0.78 | 0.99 | 0.99 | S · hook | They have promised the same order to two buyers, and both are due to collect on the same morning. | = |
| 25 | 45.9% | 0.01 | 0.07 | 0.20 | 0.59 | 0.91 | 0.97 | BS · relationship,overview-desc | It is the first time a debt between teacher and student has run that way. | = |
| 26 | 45.9% | 0.01 | 0.07 | 0.20 | 0.59 | 0.91 | 0.97 | BS · relationship,overview-desc | ⟨N⟩ has asked ⟨N⟩ for a loan. | Sükhbaatar Borjigin has asked Naya Kereit for a loan. |
| 27 | 45.4% | 0.02 | 0.09 | 0.23 | 0.50 | 0.91 | 0.98 | BS · overview-desc,relationship | Neither discusses the divergence directly. | = |
| 28 | 45.4% | 0.02 | 0.09 | 0.23 | 0.50 | 0.91 | 0.98 | BS · overview-desc,relationship | ⟨N⟩ now operates in ways ⟨N⟩ would not approve of. | Liqian Taichiud now operates in ways Otgontuya Tayichi'ud would not approve of. |
| 29 | 45.2% | 0.00 | 0.07 | 0.28 | 0.55 | 0.83 | 0.99 | B · relationship | The two of them remember it differently. | = |
| 30 | 45.2% | 0.00 | 0.07 | 0.28 | 0.55 | 0.83 | 0.99 | B · relationship | ⟨N⟩ owes their place to ⟨N⟩ and has kept others from climbing the same way. | Bao Chen owes their place to Fengyi Gao and has kept others from climbing the same way. |
| 31 | 44.8% | 0.00 | 0.07 | 0.28 | 0.54 | 0.81 | 0.99 | BS · relationship,overview-desc | ⟨N⟩ has one favour left to call in, and is saving it. | Fengyi Gao has one favour left to call in, and is saving it. |
| 32 | 44.8% | 0.00 | 0.07 | 0.28 | 0.54 | 0.81 | 0.99 | BS · relationship,overview-desc | ⟨N⟩ knows, and is watching for it. | Bao Chen knows, and is watching for it. |
| 33 | 44.6% | 0.00 | 0.08 | 0.22 | 0.59 | 0.81 | 0.97 | BS · overview-desc,relationship | A third party has asked ⟨N⟩, quietly, whether ⟨N⟩ can be trusted. | A third party has asked Bao Chen, quietly, whether Saburo Guo can be trusted. |
| 34 | 44.6% | 0.00 | 0.08 | 0.22 | 0.59 | 0.81 | 0.97 | BS · overview-desc,relationship | The answer took too long. | = |
| 35 | 44.6% | 0.01 | 0.06 | 0.19 | 0.57 | 0.87 | 0.98 | BS · relationship,overview-desc | ⟨N⟩ corrected ⟨N⟩ in public last month, and was right. | Byung Wang corrected Uto Huang in public last month, and was right. |
| 36 | 44.6% | 0.01 | 0.06 | 0.19 | 0.57 | 0.87 | 0.98 | B · relationship | ⟨N⟩ vouched for ⟨N⟩ when nobody else would. | Uto Huang vouched for Byung Wang when nobody else would. |
| 37 | 44.4% | 0.01 | 0.06 | 0.19 | 0.57 | 0.87 | 0.98 | B · relationship | ⟨N⟩'s first post came from that word. | Byung Wang's first post came from that word. |
| 38 | 44.1% | 0.02 | 0.04 | 0.22 | 0.57 | 0.81 | 0.98 | BS · relationship,overview-desc | ⟨N⟩ has taken on a client ⟨N⟩ turned away on principle. | Orla O'Connor has taken on a client Killian Fitzgerald turned away on principle. |
| 39 | 43.9% | 0.00 | 0.09 | 0.21 | 0.41 | 0.96 | 0.95 | BS · overview-desc,relationship | The politeness continues, for now. | = |
| 40 | 43.9% | 0.00 | 0.09 | 0.21 | 0.41 | 0.96 | 0.95 | B · relationship | ⟨N⟩ and ⟨N⟩ deal with each other slowly and politely, each knowing one slip could ruin them both. | Bakab Chi and Thunder Batab deal with each other slowly and politely, each knowing one slip could ruin them both. |
| 41 | 43.8% | 0.00 | 0.09 | 0.21 | 0.41 | 0.96 | 0.95 | BS · overview-desc,relationship | ⟨N⟩ has recently secured something that makes ⟨N⟩'s hold obsolete. | Thunder Batab has recently secured something that makes Bakab Chi's hold obsolete. |
| 42 | 42.7% | 0.01 | 0.08 | 0.25 | 0.55 | 0.79 | 0.89 | B · relationship | Half of the people ⟨N⟩ deals with first came through ⟨N⟩'s door. | Half of the people Dietrich Becker deals with first came through Gunter Becker's door. |
| 43 | 42.7% | 0.01 | 0.08 | 0.25 | 0.55 | 0.79 | 0.89 | B · relationship | ⟨N⟩ spent seven years at ⟨N⟩'s side. | Dietrich Becker spent seven years at Gunter Becker's side. |
| 44 | 42.6% | 0.00 | 0.04 | 0.15 | 0.45 | 0.93 | 0.98 | BS · overview-desc,relationship | A document ⟨N⟩ and ⟨N⟩ each believed only they possessed has turned up in someone else's hands. | A document Zafar ibn Ahmed and Uzma al-Dimashqi each believed only they possessed has turned up in someone else's hands. |
| 45 | 42.6% | 0.00 | 0.07 | 0.17 | 0.42 | 0.92 | 0.97 | B · relationship | Neither has ever been more than one favour ahead. | = |
| 46 | 42.6% | 0.00 | 0.07 | 0.17 | 0.42 | 0.92 | 0.97 | B · relationship | ⟨N⟩ and ⟨N⟩ trade favours on a strict count. | Rain Chi and Bakab Dzul trade favours on a strict count. |
| 47 | 42.4% | 0.01 | 0.09 | 0.14 | 0.46 | 0.89 | 0.95 | BS · relationship,overview-desc | The balance between ⟨N⟩ and ⟨N⟩ has recently shifted. | The balance between Intisar ibn Ahmed and Widad ibn Ahmed has recently shifted. |
| 48 | 42.4% | 0.01 | 0.09 | 0.14 | 0.46 | 0.89 | 0.95 | B · relationship | They cooperate efficiently and neither trusts the other at all. | = |
| 49 | 42.4% | 0.01 | 0.09 | 0.14 | 0.46 | 0.89 | 0.95 | B · relationship | ⟨N⟩ and ⟨N⟩ each hold information or resources the other needs. | Intisar ibn Ahmed and Widad ibn Ahmed each hold information or resources the other needs. |
| 50 | 42.4% | 0.01 | 0.09 | 0.14 | 0.46 | 0.89 | 0.95 | BS · relationship,overview-desc | ⟨N⟩ has noticed; ⟨N⟩ has not, yet. | Widad ibn Ahmed has noticed; Intisar ibn Ahmed has not, yet. |

## T4. A repeat that does not read as one: the top 20 of T3 (signature only (S))

Pooled over the window pairs: C **62.7%** of 182781 pairs differ in an own-fact slot (62.3% leaving the town's name aside); V **57.7%** of 170248 (57.7%). Templates of the 20 with any own-fact slot: C 12, V 10; with one other than the town's name: C 12, V 10.

| # | C: pairs | C: differ | C: differ, name aside | C: template | V: pairs | V: differ | V: differ, name aside | V: template |
| ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: | --- |
| 1 | 15684 | 100.0% | 100.0% | Secret: Knows something about ⟨N⟩ that ⟨N⟩ believes no one else knows, and has been decid… | 15561 | 100.0% | 100.0% | Secret: Has been reading ⟨N⟩'s correspondence through an intermediary. |
| 2 | 15237 | 100.0% | 100.0% | Secret: Has been reading ⟨N⟩'s correspondence through an intermediary. | 15167 | 100.0% | 100.0% | Secret: Was present when ⟨N⟩ did something they've never accounted for publicly. |
| 3 | 15596 | 100.0% | 100.0% | Secret: Was present when ⟨N⟩ did something they've never accounted for publicly. | 15106 | 100.0% | 100.0% | Secret: Owes ⟨N⟩ a debt from before either of them held their current position: one that … |
| 4 | 14769 | 100.0% | 100.0% | Secret: Owes ⟨N⟩ a debt from before either of them held their current position: one that … | 14693 | 100.0% | 100.0% | Secret: Knows something about ⟨N⟩ that ⟨N⟩ believes no one else knows, and has been decid… |
| 5 | 11943 | 0.0% | 0.0% | Someone keeps paying off their small debts around the place before they can, and has left… | 11117 | 0.0% | 0.0% | Someone keeps paying off their small debts around the place before they can, and has left… |
| 6 | 10667 | 0.0% | 0.0% | They have promised the same order to two buyers, and both are due to collect on the same … | 10104 | 0.0% | 0.0% | They have promised the same order to two buyers, and both are due to collect on the same … |
| 7 | 8678 | 100.0% | 90.5% | ⟨T⟩ tolerates the ⟨I⟩, and no more. | 7604 | 91.0% | 91.0% | Wants Take on the work in the ⟨I⟩ that no one else wants, and do it without complaint. |
| 8 | 7876 | 84.9% | 84.9% | Wants Take on the work in the ⟨I⟩ that no one else wants, and do it without complaint. | 7223 | 91.0% | 91.0% | Wants Be asked for an opinion by those who lead the ⟨I⟩, once, this season. |
| 9 | 7560 | 0.0% | 0.0% | Two neighbours have each asked them to stand witness in the same dispute, on opposite sid… | 7048 | 0.0% | 0.0% | Two neighbours have each asked them to stand witness in the same dispute, on opposite sid… |
| 10 | 7842 | 84.2% | 84.2% | Wants Be asked for an opinion by those who lead the ⟨I⟩, once, this season. | 7229 | 90.3% | 90.3% | Wants Bring the ⟨I⟩ a piece of news before anyone else does. |
| 11 | 7675 | 84.3% | 84.3% | Wants Bring the ⟨I⟩ a piece of news before anyone else does. | 6964 | 91.1% | 91.1% | Wants Be in the room the next time the ⟨I⟩ must decide something that matters. |
| 12 | 7368 | 85.1% | 85.1% | Wants Be in the room the next time the ⟨I⟩ must decide something that matters. | 6807 | 0.0% | 0.0% | Their spouse has been making payments to someone every month for years, and will not say … |
| 13 | 7338 | 0.0% | 0.0% | Their landlord has doubled the rent and will lower it only if they report on the family n… | 6032 | 0.0% | 0.0% | Their son has been seen at night with people who do not work, and comes home with coin. |
| 14 | 6719 | 0.0% | 0.0% | Their son has been seen at night with people who do not work, and comes home with coin. | 6186 | 0.0% | 0.0% | A family they look after has stopped answering the door, and the shutters have stayed clo… |
| 15 | 6634 | 0.0% | 0.0% | Their apprentice has been talking to a rival, and came back with an offer to buy them out. | 5995 | 0.0% | 0.0% | Their landlord has doubled the rent and will lower it only if they report on the family n… |
| 16 | 6618 | 100.0% | 100.0% | Wants Learn what ⟨N⟩ has been saying about them, and to whom. | 5657 | 100.0% | 100.0% | Wants Keep ⟨N⟩ from getting the thing they want most this season. |
| 17 | 6335 | 0.0% | 0.0% | Their spouse has been making payments to someone every month for years, and will not say … | 5730 | 100.0% | 100.0% | Wants Learn what ⟨N⟩ has been saying about them, and to whom. |
| 18 | 6247 | 0.0% | 0.0% | They have seen the same unmarked cart pass their door three nights running, and have not … | 5603 | 0.0% | 0.0% | Their apprentice has been talking to a rival, and came back with an offer to buy them out. |
| 19 | 6017 | 100.0% | 100.0% | Wants Find the weak spot in what ⟨N⟩ is doing, and press on it. | 5211 | 0.0% | 0.0% | They found something hidden in a place it shouldn't be. |
| 20 | 5978 | 100.0% | 100.0% | Wants Keep ⟨N⟩ from getting the thing they want most this season. | 5211 | 0.0% | 0.0% | They haven't told anyone. |

## T4b. A repeat that does not read as one: the top 20 of T3b (signature and unclear (S or B))

Pooled over the window pairs: C **53.2%** of 338299 pairs differ in an own-fact slot (53.2% leaving the town's name aside); V **67.8%** of 285861 (67.8%). Templates of the 20 with any own-fact slot: C 13, V 15; with one other than the town's name: C 13, V 15.

| # | C: pairs | C: differ | C: differ, name aside | C: template | V: pairs | V: differ | V: differ, name aside | V: template |
| ---: | ---: | ---: | ---: | --- | ---: | ---: | ---: | --- |
| 1 | 41362 | 0.0% | 0.0% | Most folk attend the rites through the year. | 30100 | 0.0% | 0.0% | The seat is not in criminal hands. |
| 2 | 36521 | 0.0% | 0.0% | The seat is not in criminal hands. | 22523 | 85.3% | 85.3% | Nobody at the head of the ⟨I⟩ answers to a criminal house, and no criminal power here is … |
| 3 | 25943 | 82.4% | 82.4% | Nobody at the head of the ⟨I⟩ answers to a criminal house, and no criminal power here is … | 16781 | 0.0% | 0.0% | No arcane practitioners on the rolls. |
| 4 | 19696 | 0.0% | 0.0% | No arcane practitioners on the rolls. | 16781 | 0.0% | 0.0% | Wards, detection and counterspell are beyond this settlement. |
| 5 | 19696 | 0.0% | 0.0% | Wards, detection and counterspell are beyond this settlement. | 15561 | 100.0% | 100.0% | Secret: Has been reading ⟨N⟩'s correspondence through an intermediary. |
| 6 | 15684 | 100.0% | 100.0% | Secret: Knows something about ⟨N⟩ that ⟨N⟩ believes no one else knows, and has been decid… | 15167 | 100.0% | 100.0% | Secret: Was present when ⟨N⟩ did something they've never accounted for publicly. |
| 7 | 15237 | 100.0% | 100.0% | Secret: Has been reading ⟨N⟩'s correspondence through an intermediary. | 15106 | 100.0% | 100.0% | Secret: Owes ⟨N⟩ a debt from before either of them held their current position: one that … |
| 8 | 15596 | 100.0% | 100.0% | Secret: Was present when ⟨N⟩ did something they've never accounted for publicly. | 14693 | 100.0% | 100.0% | Secret: Knows something about ⟨N⟩ that ⟨N⟩ believes no one else knows, and has been decid… |
| 9 | 14769 | 100.0% | 100.0% | Secret: Owes ⟨N⟩ a debt from before either of them held their current position: one that … | 13674 | 0.0% | 0.0% | No deterrence beyond force. |
| 10 | 13126 | 0.0% | 0.0% | No deterrence beyond force. | 11831 | 100.0% | 100.0% | ⟨N⟩ has begun to act like someone who considers the debt paid. |
| 11 | 12242 | 100.0% | 100.0% | ⟨N⟩ is about to call it in. | 11509 | 0.0% | 0.0% | Neither mentions it, and both know exactly how much is still owed. |
| 12 | 12242 | 100.0% | 100.0% | ⟨N⟩ owes ⟨N⟩ a great deal, and neither has ever said so aloud. | 11283 | 100.0% | 100.0% | ⟨N⟩ has refused ⟨N⟩ a small favour for the first time in years. |
| 13 | 12140 | 100.0% | 100.0% | ⟨N⟩ has begun to act like someone who considers the debt paid. | 11433 | 100.0% | 100.0% | ⟨N⟩ owes ⟨N⟩ a large sum in coin, borrowed in a bad year and repaid in small amounts ever… |
| 14 | 11943 | 0.0% | 0.0% | Someone keeps paying off their small debts around the place before they can, and has left… | 11509 | 100.0% | 100.0% | ⟨N⟩ owes ⟨N⟩ for an old kindness. |
| 15 | 12251 | 100.0% | 100.0% | ⟨N⟩ has never asked for it back. | 11363 | 100.0% | 100.0% | ⟨N⟩ has offered to clear what is left of the debt in one payment. |
| 16 | 12183 | 100.0% | 100.0% | ⟨N⟩ borrowed ⟨N⟩'s good name to win a post. | 11363 | 100.0% | 100.0% | ⟨N⟩ would rather be repaid in favours. |
| 17 | 12077 | 100.0% | 100.0% | ⟨N⟩ has refused ⟨N⟩ a small favour for the first time in years. | 11432 | 100.0% | 100.0% | ⟨N⟩ is about to call it in. |
| 18 | 12004 | 100.0% | 100.0% | ⟨N⟩ nursed ⟨N⟩ through a winter fever when no one else would come. | 11160 | 100.0% | 100.0% | ⟨N⟩ nursed ⟨N⟩ through a winter fever when no one else would come. |
| 19 | 12004 | 100.0% | 100.0% | ⟨N⟩ still owes the debt and still knows it. | 11432 | 100.0% | 100.0% | ⟨N⟩ owes ⟨N⟩ a great deal, and neither has ever said so aloud. |
| 20 | 11583 | 0.0% | 0.0% | Neither mentions it, and both know exactly how much is still owed. | 11160 | 100.0% | 100.0% | ⟨N⟩ still owes the debt and still knows it. |

## T5. Printed sentences by class and family (every sentence of every town, before templates are merged)

| class family | C | V |
| --- | ---: | ---: |
| B defense-desc | 16304 | 15613 |
| B defense-force | 3419 | 3384 |
| B defense-state | 900 | 900 |
| B econ-state | 3885 | 4125 |
| B faith-line | 2346 | 2187 |
| B history-event | 4964 | 4837 |
| B history-founding | 2169 | 2162 |
| B history-tension | 1568 | 1569 |
| B institution-desc | 47683 | 45706 |
| B npc-constraint | 2431 | 2262 |
| B outlook-desc | 900 | 957 |
| B power-desc | 3176 | 2358 |
| B power-state | 1847 | 1847 |
| B relationship | 85112 | 82050 |
| B tradition-desc | 6964 | 7013 |
| S crisis-desc | 1093 | 1076 |
| S daily-moment | 8493 | 8485 |
| S desk-prose | 26505 | 27239 |
| S headline | 5144 | 5279 |
| S hook | 43122 | 41677 |
| S npc-goal | 27347 | 26168 |
| S npc-secret | 27187 | 26013 |
| S npc-situation | 4064 | 3983 |
| S npc-voice | 27256 | 26107 |
| S overview-desc | 11184 | 11406 |
| S quote | 1784 | 1780 |
| X caption(B defense-desc) | 2091 | 1877 |
| X caption(B econ-state) | 4 | 31 |
| X caption(B power-desc) | 2423 | 2379 |
| X caption(S headline) | 0 | 42 |
| X caption(S overview-desc) | 8 | 40 |
| X caption(X daily-caption) | 64 | 221 |
| X caption(X econ-row) | 968 | 1159 |
| X caption(X foundations-row) | 900 | 900 |
| X caption(X institution-row) | 1800 | 1800 |
| X caption(X npc-group) | 900 | 900 |
| X caption(X outlook-row) | 900 | 900 |
| X caption(X overview-label) | 2700 | 2700 |
| X caption(X power-row) | 2700 | 2700 |
| X caption(X relationship-row) | 151 | 161 |
| X caption(X service-row) | 900 | 902 |
| X caption(X teaser) | 6300 | 6300 |
| X crisis-row | 1324 | 1293 |
| X daily-caption | 64 | 221 |
| X defense-row | 457 | 468 |
| X econ-row | 10976 | 13442 |
| X faith-row | 887 | 859 |
| X foundations-row | 293 | 287 |
| X history-row | 200 | 202 |
| X institution-row | 559 | 625 |
| X label | 202857 | 196754 |
| X magic-row | 1420 | 1623 |
| X npc-field | 2448 | 2243 |
| X npc-label | 6593 | 6472 |
| X outlook-row | 280 | 548 |
| X overview-label | 476 | 617 |
| X power-row | 15716 | 14186 |
| X relationship-row | 276 | 216 |
| X resource-row | 299 | 559 |
| X service-row | 58571 | 55697 |
| X teaser | 1800 | 1800 |
| X tradition-row | 3692 | 3692 |

Keys no rule names (class B "unruled"): C 0, V 0. Caption sentences indexed from the page's code: 5043.

## T6. (5) Reads the same: the window count UNMASKED, S only (the same 1,000 windows, seed 20261130)

A repeat is an S sentence printed WORD FOR WORD (names and numbers included) by two or more of the window's towns.

| count | corpus | 0 | 1 | 2 | 3+ | mean | p10 | median | p90 | max |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| verbatim S sentences in 2+ towns | C | 0.0% | 0.0% | 0.0% | 100.0% | 318.57 | 172 | 313 | 468 | 662 |
| verbatim S sentences in 2+ towns | V | 0.0% | 0.0% | 0.0% | 100.0% | 284.57 | 151 | 282 | 421 | 596 |
| ... in 3+ towns | C | 0.0% | 0.0% | 0.0% | 100.0% | 116.44 | 38 | 107 | 206 | 380 |
| ... in 3+ towns | V | 0.0% | 0.0% | 0.0% | 100.0% | 98.49 | 30 | 90 | 179 | 323 |

Distinct verbatim sentences that repeat in some window: C 4110, V 4433.

By family (the share of all verbatim window repeats):

| family | C | V |
| --- | ---: | ---: |
| hook | 36.0% | 38.8% |
| npc-voice | 23.4% | 23.3% |
| npc-secret | 20.2% | 19.8% |
| npc-goal | 6.2% | 6.2% |
| overview-desc | 4.1% | 3.4% |
| desk-prose | 3.8% | 3.3% |
| daily-moment | 3.1% | 2.5% |
| npc-situation | 2.1% | 1.6% |
| headline | 0.9% | 0.7% |
| crisis-desc | 0.4% | 0.4% |
| quote | 0.2% | 0.2% |

### The 20 most frequent verbatim S sentences (windows where it repeats; towns printing it)

| # | C: windows | C: towns | C: family | C: sentence | V: windows | V: towns | V: family | V: sentence |
| ---: | ---: | ---: | --- | --- | ---: | ---: | --- | --- |
| 1 | 99.6% | 51.9% | hook | Someone keeps paying off their small debts around the place before they can, and has left no name. | 99.6% | 50.1% | hook | Someone keeps paying off their small debts around the place before they can, and has left no name. |
| 2 | 99.5% | 48.8% | hook | They have promised the same order to two buyers, and both are due to collect on the same morning. | 98.8% | 47.6% | hook | They have promised the same order to two buyers, and both are due to collect on the same morning. |
| 3 | 96.3% | 40.4% | hook | Their landlord has doubled the rent and will lower it only if they report on the family next door. | 96.4% | 40.2% | hook | Two neighbours have each asked them to stand witness in the same dispute, on opposite sides. |
| 4 | 96.2% | 41.9% | hook | Two neighbours have each asked them to stand witness in the same dispute, on opposite sides. | 94.7% | 37.6% | hook | Their son has been seen at night with people who do not work, and comes home with coin. |
| 5 | 94.7% | 37.7% | hook | Their spouse has been making payments to someone every month for years, and will not say who. | 94.2% | 38.4% | hook | Their spouse has been making payments to someone every month for years, and will not say who. |
| 6 | 94.3% | 38.0% | hook | A young trader has been undercutting them in ways that shouldn't be possible on their claimed capital. | 93.9% | 36.6% | hook | Their landlord has doubled the rent and will lower it only if they report on the family next door. |
| 7 | 94.3% | 38.4% | hook | Their apprentice has been talking to a rival, and came back with an offer to buy them out. | 93.6% | 36.6% | hook | A family they look after has stopped answering the door, and the shutters have stayed closed for a week. |
| 8 | 94.3% | 38.7% | hook | Their son has been seen at night with people who do not work, and comes home with coin. | 93.5% | 37.0% | hook | A young trader has been undercutting them in ways that shouldn't be possible on their claimed capital. |
| 9 | 93.5% | 37.4% | hook | They have seen the same unmarked cart pass their door three nights running, and have not wondered why. | 92.6% | 35.6% | hook | Their apprentice has been talking to a rival, and came back with an offer to buy them out. |
| 10 | 93.2% | 35.7% | hook | A family they look after has stopped answering the door, and the shutters have stayed closed for a week. | 91.4% | 33.6% | hook | A traveller passed through asking which nights their door is left unbarred, and was gone by morning. |
| 11 | 92.9% | 34.9% | hook | They found something hidden in a place it shouldn't be. | 91.1% | 34.1% | hook | None of them knew each other. |
| 12 | 92.9% | 34.9% | hook | They haven't told anyone. | 91.1% | 34.7% | hook | They found something hidden in a place it shouldn't be. |
| 13 | 92.8% | 34.9% | hook | They saw an accident that was no accident, and the person responsible knows they saw it. | 91.1% | 34.7% | hook | They haven't told anyone. |
| 14 | 92.7% | 35.2% | hook | Someone left an item in their care and hasn't returned. | 91.1% | 34.6% | hook | They overheard two people they know settle a bribe, and do not know whom to tell. |
| 15 | 92.7% | 35.2% | hook | The absence is now suspicious. | 91.1% | 34.1% | hook | Three different people have asked them the same unusual question. |
| 16 | 92.7% | 36.2% | headline,overview-desc | The merchants have argued against every one of them, and nothing has been settled yet. | 90.9% | 34.1% | hook | Someone has been asking the neighbours what time they leave in the morning and when they come home. |
| 17 | 92.4% | 35.8% | hook | None of them knew each other. | 90.9% | 33.4% | hook | They have seen the same unmarked cart pass their door three nights running, and have not wondered why. |
| 18 | 92.4% | 35.8% | hook | Three different people have asked them the same unusual question. | 90.6% | 34.3% | hook | A regular customer has stopped coming. |
| 19 | 92.3% | 34.7% | hook | A cousin has arrived to stay without warning, and spends every day watching one particular house. | 90.6% | 34.3% | hook | The reason they've been given doesn't make sense. |
| 20 | 92.1% | 34.9% | hook | They overheard two people they know settle a bribe, and do not know whom to tell. | 90.5% | 33.9% | hook | The competitor hasn't noticed yet. |

## T7. (6) Within a town: where the S repeats come from

### (a) On the page (the T1 reading: S only, the Overview's echoes set aside)

Towns with a repeat: C 300 (33.3%), V 315 (35.0%). Of these, word for word: C 14.9%, V 14.3% of all towns, every one from the overview-desc family.

| family | C: towns (of all) | C: of repeating towns | C: of repeats | V: towns (of all) | V: of repeating towns | V: of repeats |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| npc-goal | 25.0% | 75.0% | 76.6% | 21.7% | 61.9% | 71.1% |
| overview-desc | 14.9% | 44.7% | 15.2% | 14.3% | 41.0% | 16.6% |
| npc-situation | 11.2% | 33.7% | 8.2% | 14.1% | 40.3% | 12.2% |
| npc-secret | 0 | 0 | 0.0% | 0.1% | 0.3% | 0.1% |

### (b) On the record (record-harness.jsx: two people of one town holding the same line; the page walk cannot see a line two cards print on one tab)

| field | C: word for word | C: masked | C: city / metro word for word | C: city / metro masked | V: word for word | V: masked | V: city / metro word for word | V: city / metro masked |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| hook | 0.0% | 0.0% | 0.0% / 0.0% | 0.0% / 0.0% | 0.0% | 0.0% | 0.0% / 0.0% | 0.0% / 0.0% |
| secret | 0.0% | 0.0% | 0.0% / 0.0% | 0.0% / 0.0% | 0.0% | 0.1% | 0.0% / 0.0% | 0.0% / 0.0% |
| goal | 0.0% | 28.3% | 0.0% / 0.0% | 70.0% / 99.3% | 0.0% | 26.4% | 0.0% / 0.0% | 61.3% / 92.7% |
| dealing | 9.3% | 9.3% | 22.0% / 30.0% | 22.0% / 30.0% | 7.2% | 7.2% | 18.0% / 20.0% | 18.0% / 20.0% |

The commonest repeats on the record:

- C goal (masked): "Earn a place among the leaders of the ⟨I⟩ without buying it or marrying into it." (99 towns); "Reach the top of the ⟨I⟩ by the long road, one earned favour at a time." (96 towns); "Become someone the ⟨I⟩ cannot do without." (91 towns)
- C dealing (word for word): "Answers questions. Asks nothing. Remembers more than they show." (16 towns); "Cooperative. Unassuming. Easy to overlook." (12 towns); "Helpful in the small practical ways that don't invite scrutiny." (12 towns)
- V goal (masked): "Reach the top of the ⟨I⟩ by the long road, one earned favour at a time." (84 towns); "Become someone the ⟨I⟩ cannot do without." (79 towns); "Earn a place among the leaders of the ⟨I⟩ without buying it or marrying into it." (72 towns)
- V dealing (word for word): "Helpful in the small practical ways that don't invite scrutiny." (12 towns); "Answers questions. Asks nothing. Remembers more than they show." (11 towns); "Asks good questions about your journey. Remembers the answers." (9 towns)

## T8. (7) Slotless signature templates (S templates with no ⟨T⟩ ⟨N⟩ ⟨I⟩ ⟨P⟩ ⟨G⟩ slot)

| measure | C | V |
| --- | ---: | ---: |
| S templates (distinct, corpus) | 9728 | 11138 |
| ... slotless | 6932 (71.3%) | 7710 (69.2%) |
| S printings (every S sentence of every town) | 183179 | 179213 |
| ... by slotless templates | 134122 (**73.2%**) | 128991 (**72.0%**) |
| verbatim window repeats (T6) | 318567 | 284573 |
| ... by slotless templates | 301085 (**94.5%**) | 271067 (**95.3%**) |

Slotless printings by family:

| family | C | V |
| --- | ---: | ---: |
| hook | 31.4% | 31.7% |
| npc-voice | 19.9% | 19.8% |
| npc-secret | 17.9% | 17.6% |
| npc-goal | 9.1% | 8.8% |
| overview-desc | 5.9% | 6.2% |
| daily-moment | 5.5% | 5.5% |
| desk-prose | 4.9% | 4.8% |
| npc-situation | 2.6% | 2.4% |
| quote | 1.3% | 1.4% |
| headline | 1.3% | 1.6% |
| crisis-desc | 0.6% | 0.6% |

