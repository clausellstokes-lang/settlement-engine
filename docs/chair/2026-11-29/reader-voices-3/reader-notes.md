# READER VOICES 3: running notes (the final, independent reader of the VOICES lane at 528efe8cd)

Every hour here is read from `date -u` in the command that wrote the line. CONFIRMED = I executed it; PLAUSIBLE = I read it.
Started 2026-11-29 20:36 UTC (installed line to the chair at 20:36 UTC). This section written 20:46 UTC.

## 0. Setup (CONFIRMED)
- Subject: `lane/survey-voices-wip-2026-11-28` at 528efe8cd (14 commits since 3fad8a1c6; src touched by seven of them:
  9a8e6e450, 69bf03f47, 0626c4255, 8ff455b15, fe1f40009, a6ac1c773, 3feb54ee9; `git diff --quiet 3feb54ee9 528efe8cd -- src`).
- The line: `lane/join-2026-11-14` at 45e4e1f93 (102 commits past the voices' base 003fd3b07, which is their merge base).
  Files both sides changed since 003fd3b07: six registers and `vite.config.js`; no file under `src`.
  `package.json` and the lock: equal at 528efe8cd and 45e4e1f93.
- Read whole at the tip: `voicePlan.js`, `cardsOf.js`, `cardWords.js`, `PowerStrata.jsx`, `rulingPowerCoup.js`,
  `facts/legitimacyCrisis.js`; the four seat pools printed line by line (`tools/printpool.mjs`).
- The chair's record `lane/chair-2026-11-08` at 42c597a7f: `OPERATING_STANDARD.md`, `PAUSE-FOR-NEW-ACCOUNT.md` §5,
  `RULINGS-VOICES-ENGINE.md` whole (to V-9 (13) at 06:07 UTC), and `CHAIR-HANDOFF-TWELFTH.md`'s 16:52 and 17:24 UTC
  entries ((13)-b "the doubt from the flags; doubted before contested", (13)-c "the chip reads the band: Uncontested /
  Holding / Contested / Critical").
- READER VOICES 2's branch at 67990ac92: `reader-notes.md` whole (sections 0 to 31), its tools, 54 mutants, its data.
- The corpora C and V: `rmeasure/tools/plan-C.json`, `plan-V.json` from the chair's record, 900 rows each, byte-equal to the
  builder's copies (`cmp`).
- Tools: READER VOICES 2's, in a scratch root (`/home/user/rv2`, a symlink into my session scratchpad), each re-read before
  use; my own beside them. None in `src` or `tests`. Worktrees `/home/user/wt/{tip,line,mut}` (528efe8cd, 45e4e1f93,
  528efe8cd), `node_modules` linked to the main checkout's (`npm ci` exit 0 at 20:39 UTC).

## 1. THE PLAN, COMMIT BY COMMIT, ON ALL 1,800 (written 20:58 UTC; CONFIRMED)
Each row of C and V born once by 528efe8cd's own pipeline (`birthConfig(row.config)`, `{ seed, customContent: {} }`), stamped
(`withPublicProse(town, composePublicProse(town))`), saved, then planned by the source of every commit of the chain in one
process (READER VOICES 2's `run-plans.mjs` and `plans.lib.jsx`, re-read; `an-plans.mjs` for the table). 0 errors; a record
written into by a plan 0 | 0; a JSON round trip plans the same 900 | 900; through `normalizeSettlement` the same 900 | 900.

| commit (ruling) | C towns; quotes moved; speakers moved | V towns; quotes; speakers | of what kind |
|---|---|---|---|
| 9a8e6e450 V-9 (10) | 132; 201; 193 | 122; 185; 178 | every card on a split-seat town |
| 69bf03f47 V-9 (10) completed | 183; 318; 317 | 145; 272; 270 | every card on a split-seat town |
| 0626c4255 V-9 (13)-a | 315; 361; 0 | 261; 294; 0 | the line alone; every one a seat card `seat-contested` to `seat-secure` |
| 8ff455b15, fe1f40009, a6ac1c773 (13)-b, 3feb54ee9 (13)-c | 0 | 0 | |
| 3fad8a1c6 to 528efe8cd | 378; 602; 428 | 332; 528; 380 | |
- The builder's figures for each step (its commit bodies; the chair's 17:24 UTC entry) are reproduced exactly: 132 / 201 / 193 and
  122 / 185 / 178; 183 / 318 / 317 and 145 / 272 / 270; quotes 4,801 to 4,800 to 4,788 (C), 4,592 to 4,591 to 4,592 (V); (13)-a
  C 315 towns, 361 cards, V 261 and 294 (its STATE's 361 | 294 Holding seat cards quoted).
- EVERY MOVED CARD ATTRIBUTED (`tools3/attr.mjs`: each moved card's kind, its state before and after, whether the ruler holds
  another named power's seat): at 9a8e6e450 and 69bf03f47 every one of 202 + 318 (C) and 185 + 272 (V) is on a split-seat town;
  at 0626c4255 every one of 361 | 294 is a seat card going `seat-contested` to `seat-secure` (314 + 47 | 239 + 55 on split and
  one-row seats), its speaker unchanged. No card of any other kind moves at (13)-a; nothing moves at (13)-b or after.
- At the tip: quotes 4,788 | 4,592; `no-line` 0 | 0; `no-speaker` 740 | 726; liar pages 314 | 243 (as at every tip since 732fd8451);
  tabs repeating a temper 433 | 401; a later tier signed while a first-tier person who could say a line stood unspent at the
  draw 0 | 0.

## 2. BIRTHS AND RECORDS AGAINST THE LINE (written 20:58 UTC; CONFIRMED)
Each row born by three trees' own pipelines (`tools3/birthhash.tpl.jsx`): the raw born record's sha256 and the stamped record's.
| | C | V |
|---|---|---|
| born record: tip = base 003fd3b07 = the line 45e4e1f93 | 900 of 900 | 900 of 900 |
| stamped record: tip = base | 900 of 900 | 900 of 900 |
| stamped record: tip = the line | 0 of 900 | 0 of 900 |
- So the voices move no birth and no stamp. The line's stamp differs from the base's on every town by the LINE's own prose work
  (`tools3/stampdiff.entry.jsx` on three towns: `publicProse.blocks` economy, defence, power, general, overview, stressors
  sentences re-worded; e.g. dp-thorp-0's "Linyuan's treasury takes in a little more than it pays out each year…" becomes
  "Linyuan's accounts still balance…"). Whether that stamp moves a voice at the join: section 4.

## 3. THE BAND ON EVERY SURFACE, ALL 1,800 (written 20:58 UTC; CONFIRMED at the plan and desk level; the rendered pages: section 5)
`tools3/band.tpl.jsx`, at 528efe8cd's source, over the saved stamped records: for SIX views (the owner; the in-app player view;
the player share and the DM share, `projectShareVeil(toPublicSafe(town, { full }))`; both again with the default veil MARKED),
the band of the record that view mounts (`coupRiskLabel(coupContenders(rec))`), the chip's word (`PowerStrata.jsx ::
rulerRiskOf(rec)`), the succession sentence the view draws (`powerDeskRead` with the readings PowerTab hands it: the shipped
`power:desk` on a share), whether the chip stands (PowerTab hides it where that sentence speaks, T2-18), and for the owner every
seat card's `band`, state and quote (`voicePlanOf`).
| | C | V |
|---|---|---|
| bands: Stable, Holding, Contested, Critical | 268, 430, 136, 66 | 289, 454, 129, 28 (the builder's figures) |
| the chip's word differs from its view's band (any of six views) | 0 | 0 |
| the sentence's glance differs from its view's band | 0 | 0 |
| a view's band differs from the owner's | 0 | 0 |
| a seat card's band differs from the page's | 0 | 0 |
| the chip AND the sentence both stand on one view | 0 | 0 |
| the chip stands alone (no sentence: the seat vacant) | 36 every view | 30 every view |
| seat card by band: Holding -> `seat-secure` / doubted / captured | 733 / 13 / 18 | 626 / 78 / 48 |
| Stable -> secure / doubted / captured | 222 / 61 / 0 | 172 / 128 / 3 |
| Contested -> contested / doubted / captured | 11 / 154 / 8 | 14 / 149 / 9 |
| Critical -> doubted / captured | 91 / 7 | 38 / 4 |
| a `seat-contested` line printed off a Contested band | 0 | 0 |
| a 'no rival for the seat' version (.1 W, .3 W) printed | 0 | 1, on a Stable seat |
So the seat card, the chip and the succession sentence read ONE band on every view of every page of C and V, and no view shows
two words for it. (By construction on the owner's page: all three call `coupRiskLabel(coupContenders(s))` on the same record. On a
share the chip reads the SERVED record and the sentence was drawn at the save from the OWNER's: they agree on all 1,800 because
no veil of C or V removes a challenger; a share whose veil hid a challenger is not in either corpus: PLAUSIBLE, unprobed.)
I read the four seat pools whole (`tools/printpool.mjs`): of `seat-secure`'s 56 versions only .1 W ("Nobody argues about who's in
charge here…") and .3 W ("…nobody would swap {seat} for anyone else.") deny a rival; both declare the word. The builder's "2 false
on Holding" is my count too.

## 4. FINDING 17 AND THE SPLIT SEATS AT THE TIP (written 20:58 UTC; CONFIRMED)
READER VOICES 2's `seatmouth.mjs` (re-read; unchanged) at 528efe8cd over the saved records: split-seat towns 418 | 369; seat cards
1,318 | 1,269, quoted 572 | 514. AN OUTSIDER's RULE (`not-member`, `depends`) SIGNED BY A MEMBER OF THE SEAT's OTHER ROW: 0 | 0
(200 | 156 at 9a8e6e450, finding 17). Every `not-member` and `depends` signer on a seat card is of NEITHER row (C 34 + 67 + 56
not-member, 50 + 223 + 41 depends; V 42 + 66 + 74, 45 + 164 + 51). The `member` lines are signed by one of the seat (of this row,
the other, or both). `seat-contested` on a Holding page: 0 cards (733 | 623 at 9a8e6e450).

## 5. THE RENDERED PAGES: 31 C + 29 V TOWNS IN SIX VIEWS AT 528efe8cd (written 21:14 UTC; CONFIRMED)
READER VOICES 2's page harness (the tree's real `OutputContainer` under jsdom, every group, sub-tab and disclosure walked), as
`tools/pages3.tpl.jsx`: the same, also recording each panel's coup chips (`[aria-label^="Coup risk:"]`). Six views: owner,
player share, DM share, both again with the default veil marked, the in-app player view. The sample, chosen from section 3's
probe so every band is read: C 6 Stable, 10 Holding, 6 Contested, 6 Critical, 3 where the chip stands alone (the seat vacant:
no sentence); V 6, 10, 6, 4 and 3; among them the (13)-a red-first towns (C dp-town-60, V dp-city-40), finding 17's (C
dp-city-51, dp-village-4; V dp-city-63, dp-hamlet-98), C dp-thorp-110, dp-hamlet-64 and V dp-village-80. 0 errors.
(`tools3/an-pages3.mjs`; the sentence is found by the desk's own drawn text for that view, and every other band's pool is
matched against the Power tab too.)
| on every one of the six views | C (31) | V (29) |
|---|---|---|
| the Power tab prints the succession sentence of the page's band | 28 | 26 |
| the chip prints alone, and its word is the page's band | 3 | 3 |
| the chip and a sentence both print; a sentence of a second band; a chip word not the band | 0; 0; 0 | 0; 0; 0 |
| the owner's `card-voice` elements = the plan (words, signature, count) | 179 = 179 | 171 = 171 |
| a voice element on the five readers' views | 0 | 0 |
| a seat card's printed pool against the band | secure on Stable 8, Holding 12; contested on Contested 3; doubted on Contested 5, Critical 8 | secure 7, 15; contested 1; doubted 8, 3; captured on Critical 1 |
So the seat card, the chip and the succession prose say ONE band on every rendered view, as at the plan level for all 1,800.

## 6. THE JOIN, TRIED: THE LINE's K1b RE-DEALS THE VOICES ON 98% OF PAGES, AND TWO VOICES TESTS RED (written 21:14 UTC; CONFIRMED)
Not a fault of the voices; a forecast for the join seat, measured.
- THE PLAN: the tip's voices on the LINE-stamped records plan exactly as on the tip-stamped ones (900 | 900; the line's prose
  re-words move no voice). But a TRIAL JOIN TREE (`trees/join`: 45e4e1f93's `src` with the voices' 28 added and changed
  `src` files laid over it; no `src` file is changed on both sides) plans DIFFERENTLY from the tip on 882 of C's 900 pages and
  888 of V's (quotes 4,788 to 4,758, 4,592 to 4,566), on the same line-stamped records (`tools3/joinplan2.mjs`).
- THE CAUSE, ISOLATED BY EXECUTION: with the line's `domain/traditions/genesis.js` alone put back to the base's, the join tree
  plans as the tip on 900 | 900. That file's change is point 124's K1b: `deriveFoundingTraditions` keys its founding draw on
  the town's `id` for an engine of 0.10.0 or later (`pickKeyOf(settlement, before)`), where the base keyed it on `_seed`. So
  every C and V town founds a different set of rites at the line; the voices draw page-wide (the cards that win, the mouths
  spent, the tab's cap, the floor), so the page re-deals: e.g. C dp-thorp-1's one quote leaves the feast for the occupied
  crisis card, C dp-thorp-3's for the seat card. The ruling that moves them is K1b's, not the voices'.
- THE TESTS AT A TRIAL MERGE (a scratch worktree at 45e4e1f93, `git merge --no-commit --no-ff 528efe8cd`: four registers
  conflict, `docs/content/wiring-census.json`, `scripts/.writer-reach-baseline.json`, `tests/lint/.lighting-census-baseline.json`,
  `tests/lint/.tuning-inventory.json`, the join seat's doors; `vite.config.js` merges clean; nothing committed, nothing pushed):
  the voices' 17 files and `powerStrata.test.jsx`, one run through `gate-tail`: exit 1, 210 of 212 pass. THE TWO REDS are one
  premise twice: "the custom tradition moves dp-city-59's plan (so a dropped input reds)" in
  `tests/components/cardVoiceSessionPlan.test.jsx` and `tests/pdf/cardVoicePdf.test.jsx` (V-4 (F)). At the line K1b re-founds
  dp-city-59's rites and the DM's added rite no longer moves its plan, so the anti-vacuity premise falls. `voicePlan.test.js`
  passes 116 of 116 there. The join must re-point that premise to a town the custom rite moves at the line.
- WHAT IT MEANS FOR THE JOIN: every voices measure of this lane and the readers (the sameness, the caps, no-line, the rendered
  pages, the owner's 60-quote sample) was taken on pre-K1b pages; at the join nearly every page re-deals, so they are re-taken
  there. I did not re-take them on the trial tree.

## 7. THE PLANNER's RULES, BY EXECUTION (written 21:28 UTC; CONFIRMED unless marked)
- `couldSay` ASKS WITH `taken` (`voicePlan.js :: couldSay`, read: `domainOf(...).filter((d) => !taken.has(d.id))` before the
  door's admission). By plants on all 1,800 (`tools3/mplan.mjs`; each tree the tip with READER VOICES 2's mutant text applied):
  reverting it alone (`couldSay` without `taken`) gives V dp-village-80 its `no-line` card back (V 1 town, C 0); the tip:
  `no-line` 0 | 0.
- `speak()` DRAWS THE LINE BEFORE IT COUNTS THE TAB OR SPENDS THE MOUTH (read: `chooseLine` first, then `spoken`, `order`,
  `tempers`, `taken`). Reverting the order ALONE changes no plan on 1,800 (0 | 0 towns: the builder's "unreachable by
  construction" holds on the corpora). With `couldSay` loosened (always true) the order matters: C 4,764 quotes with the guard,
  4,754 without; V 4,576 and 4,568; `no-speaker` 732 to 744 and 723 to 731. So the guard protects 10 | 8 quotes against a
  future fault of (a), and no test can red its loss today (equivalent; the builder's comment says so).
- THE SEAT CARD READS THE PAGE's BAND (`cardsOf.js`: `band = coupRiskLabel(coupContenders(s))`, the call `printProse.js` and
  `powerDeskRead.js` make); HOLDING DRAWS `seat-secure`; Critical counts as doubted; the doubt reads
  `legitimacyCrisisOf(s) === true || legit.isContested === true || legit.isLegitimacyCrisis === true`; doubted before
  contested. Sections 1 and 3: every (13)-a move is `seat-contested` to `seat-secure` on a Holding page; no seat card's band
  differs from its page's; a `seat-contested` line off a Contested band 0 | 0. (13)-b moves no plan (0 | 0, as the builder
  measured: the flags and the label's wording agree on every born town). On the Critical seats whose legitimacy is not
  doubted (C 14, V 2: every one labelled "Tolerated"; the four quoted ones score 46) the four quotes printed read true of a tolerated seat ("People still help
  each other, whatever the people in charge say."; "They still take their share first, every time."): no finding.
- THE CHIP READS THE BAND (`PowerStrata.jsx :: rulerRiskOf`: Stable "Uncontested", Holding, Contested, Critical): sections 3 and
  5, every view.
- V-6-b's PROPERTY, ATTACKED INDEPENDENTLY (READER VOICES 2's own chain checker, `chain-attack.mjs`, one `anyone` line added to
  each pool in turn, re-run at the tip): C 14,183 plants, 32 move a speaker, 60 speakers moved, every one inside a chain (mouth
  21, line 3, cap 2, temper 2; longest 2), outside 0. (V and the removal mode: section 9.)

## 8. FINDING R3-1, STOPPER-CLASS, IN THE DELTA: ON A VACANT SEAT THE CHIP SAYS "HOLDING" BESIDE "STANDS EMPTY" (sent to the chair at 21:40:33 UTC by `date -u`; written 21:40 UTC; CONFIRMED by render)
- THE PAGE's OWN WORD FOR A VACANT SEAT (the governing row's `vacant` modifier, `powerStateProse.js :: seatVacantOf`): the ruling
  chain's row "The seat · Stands empty; the succession is unsettled. Acting <title> <name> … keeps the seat meanwhile." and the
  governance paragraph "No one holds the seat at X. … Alone, the hall can no longer make its orders hold, though it still gives
  them. Two candidates for the vacant position each held separate public assemblies on the same day. Both claimed the other was
  illegal." DS-POW-4's coup-risk sentence is SILENT there by its own law ("Every risk pool speaks of a HOLDER …, and an empty
  seat has none, so the block is silent there rather than contradict the chain an inch above it"), so the chip stands alone.
- `coupRiskLabel(coupContenders(s))` does not read the vacancy (the incumbent is the governing row itself). Since (13)-c the chip
  prints that band's word, and since (13)-a the seat card draws that band's pool.
- MEASURED (`tools3/vacant.mjs`, all 1,800): vacant seats C 28, V 21. Bands: C Stable 3, Contested 9, Critical 16; V Stable 3,
  Contested 9, Holding 4, Critical 5. The delta moves only V's four Holding ones (dp-town-70, -118, -133, -144): the chip
  "Contested" (before (13)-c) becomes "Holding"; three seat cards `seat-contested` become `seat-secure` (the fourth is captured).
- RENDERED (owner and player share, all four): "Coup risk: Holding" beside "The seat · Stands empty; the succession is unsettled"
  and "Alone, the hall can no longer make its orders hold". V dp-town-133 (Terracolonia): the seat card's quote moved from
  “People are being extra friendly to anyone who might end up in charge.” (`seat-contested.1` W, true of the vacancy) to
  “People who fall out still take it to the ones in charge.” (`seat-secure.6` W), signed by the brewer.
- "Uncontested" on the six Stable vacant seats predates the delta and reads with "No one has stepped forward to take that role"
  (C dp-thorp-112, rendered); "Critical" and "Contested" on vacant seats predate it too.
- Not built by me; the cure is the chair's to rule (e.g. the chip silent or "Vacant" where the seat is vacant, as the sentence
  is; the seat card not `seat-secure` there).
- 21:43 UTC (`date -u` at my queue read): THE CHAIR ACCEPTED R3-1 and ruled it to VOICES-ENGINE (on a vacant seat the chip gives
  no band, silent or an existing empty-seat word; the card never draws `seat-secure` or a held-seat pool; proof on all 49 vacant
  towns, everything else unmoved). My FINAL judges the new tip.

## 8b. R3-2, A READING OUTSIDE THE DELTA: THE ROSTER's "CONTESTS THE SEAT" BESIDE "NONE DOES" (written 21:43 UTC; counts CONFIRMED)
(13)-c made the chip read the band; the roster's own tag (`PowerStrata.jsx :: FactionRow`: "Contests the seat" for a power that
is not `powerBound`, "Could contest the seat" for one that is) still reads the contender roster. `tools3/tags.mjs`, all 1,800:
on Holding pages a rival is tagged "Contests the seat" on C 166 and V 314 pages, and of those the page's own sentence says
outright that none does on C 66 and V 112 ("Should a rival at Dungill come to outweigh the Guild Council, the hall would be
contested; none does." beside "Craft Guilds · Contests the seat", C dp-town-21; "Nobody at Buyantash has moved against the
Elder Council…" beside "Creditor's Representative · Contests the seat", C dp-village-39). It predates the delta and is not a
voices file; it is (13)-c's own "one page, two words" one row further down. For the chair (PLAUSIBLE as a fault).

## 8c. A SMALL READING: A SIGNATURE THAT SAYS THE ROLE TWICE (counts CONFIRMED)
Where the generator tells two people of one name apart by their title ("Judith Steiner (the senior guild master)", 263 people
in 128 of the 1,800 towns), the quote's signature adds the role again: "— Yafang Song (the apothecary), the apothecary" (C
dp-village-63). 42 quotes on 1,800 pages. Predates the delta; the People tab prints the name the same way.

## 8d. THE GATES I RAN AT 528efe8cd AND ON THE LINE 45e4e1f93 (written 21:43 UTC; CONFIRMED)
- A fresh `npm run build` at the tip: exit 0 (20:45:35 UTC); at the line: exit 0 (21:37:23 UTC).
- Every voices file and every Power-tab file the builder's commits name, EACH ALONE through `gate-tail` at the tip (27 files):
  exit 0 each. The 17 voices files 203 of 203 (voicePlan 116, voicesRulesHeld 10, voicesRuinFilter 2, voicesLiarKind 5,
  cardWordsMore 17, voicesIneligible 5, voicesNoLineLimit 1, voicesVeil 3, CardVoice 4, cardVoiceSession 2, cardVoiceSessionPlan 1,
  cardVoiceSites 7, voicesOnlyInTheSlot 3, voicesShareSilent 5, voicesLines 14, voicesLinesImporters 3, cardVoicePdf 5);
  powerStrata 9, powerTabLadder 3, powerTabSupport 19, powerSeatRender 5, powerGovernanceAccount 2, seatHolderOnThePage 3,
  tabSentencesOnce 2, whoRunsThisTownPanel 3, dossierLabelCase 15, legitimacyPlainWords 2.
- My two pushes' hooks (lane branch): `typecheck:ratchet` OK 167 of 167; `typecheck:domain:strict` OK 1,113 of 1,113; eslint 0 errors.
- THE DIST TESTS (`VERIFY_DIST=1`, each alone): tip bootSmoke 9 + 2 skipped, voicesLinesChunk 3, voicesLinesLazy 4,
  pdfWorkerNoVoices 2, engineChunkLazy 33, vendorPdfLazy exit 1 (4 of 55). THE LINE: bootSmoke 9 + 2, engineChunkLazy 33,
  vendorPdfLazy exit 1 (4 of 55), the SAME FOUR TITLES (the three first-paint budgets and "the engine chunk still exists (lazy)
  and remains large"): the line's reds.
- SIZES (READER VOICES 2's `sizes.mjs`, the tip's dist against the line's): the tip's first paint 1,196,443 raw / 381,481 gzip
  / 320,328 Brotli (the base's raw less 4, as at every voices tip); the line's 1,199,290 (its own +2,847). `voices-lines`
  135,948 B (134,796 at f29c9bb6b), `voicePlan` 28,431 B (27,383), `CardVoice` 3,422 B: THE OWNER's SIZE SIGNING. Only
  `voicePlan` and `generateSettlementPDF` import the lines' chunk; `data-lazy` 2,028,350 on both; the PDF render worker
  3,151,973 against the line's 3,150,676.

## 8e. R3-3, STOPPER 2 (sent 22:23:16 UTC by `date -u`): `tests/lint` WHOLE IS RED BY THREE VOICES FILES (written 22:23 UTC; CONFIRMED)
`sh scripts/gate-tail.sh -n 40 npx vitest run tests/lint` at 528efe8cd (worktree `/home/user/wt/tip`): exit 1, ended 22:11:28 UTC;
Test Files 7 failed | 225 passed (232); Tests 7 failed | 3,421 passed (3,428). Each red file then run ALONE (`tools3/eachalone.sh`)
on the line 45e4e1f93, on 528efe8cd and on the new tip d9a411639:
| file | 45e4e1f93 (the line) | 528efe8cd | d9a411639 | whose |
|---|---|---|---|---|
| `proseComposed.walker` (over-claim 20 against 19) | red 1 of 87 | red | red | the line's |
| `proseCorpusBytes` (RAW exact; GZIP band) | red 2 of 18 | red | red | the line's |
| `siteCoherenceRatchet` (C1) | red 1 of 9 | red | red | the line's |
| `negativeAssertionAnchor.walker` | green 9 of 9 | red | red 1 of 9 | THE VOICES': `voicePlan.test.js:745`, `.not.toMatch(/^SAID\.power\.seat-contested\./)` with no `// anchored:` marker, frozen ceiling 0 for the file; added by 0626c4255 ((13)-a) |
| `rawColorLiteral` | green 18 of 18 | red, 1,201 against 1,200 | red 1 of 18 | THE VOICES': (13)-c's Holding gold `'#8b6a1a'` in `PowerStrata.jsx :: rulerRiskOf` (3feb54ee9); the ratchet: route an added colour through a token or `swatch['#HEX']` |
| `sovereigntyLightingContract.walker` | green 34 of 34 | red, live titles 32,227 against 32,222 | red 1 of 34 | THE VOICES': the census last taken by its door at d9fcec972 (03:12 UTC); every V-9 build since added test titles |
| `ledgerCitationIntegrity` | green 10 of 10 | green 10 of 10 alone | green 10 of 10 | none: red in my whole run only because the checkout lacked `review-fixes-2026-07-08` as a local ref (fetched to one, read-only) |
So the builder's STATE ("NOT MINE (red on 003fd3b07): proseCorpusBytes, proseComposed, siteCoherenceRatchet") does not hold at
either tip: three voices files are red, each small to cure, each owed before the import by V-7's rule.

## 9. READER VOICES 2's SEVENTEEN FINDINGS, EACH RE-CHECKED BY EXECUTION AT 528efe8cd (written 21:42 UTC; CONFIRMED unless marked)
| # | the finding (READER VOICES 2) | my run at the tip | verdict |
|---|---|---|---|
| 1 | V-4 (J)'s red-first quote false (no-one-body card, "Their people always turn out…") | `nobody.mjs`: no-one-body cards 5 \| 9, quoted 3 \| 5, every quote true of "every household with a full bin" (C dp-thorp-70 "They found work for some young ones who had none.") | CURED |
| 2 | `seat-secure.9` on a one-man seat | `seat9.mjs`: 6 \| 4 prints, all on `head_of_household_consensus` / `informal_elder_consensus` | CURED |
| 3 | V-6-a's list held half the gap cards | `gaps.mjs` + `gapcards.mjs`: the inn family's 13 \| 12 gap cards print `inn-ordinary.9`; `crisis.seat` 3 \| 1 `no-speaker` (V-2, meant). NEW, a reading: `tension.graft` cards pass from a first person of the seat, C 7 \| V 4, by V-9 (10)'s "of the seat by the set" (meant, as `crisis.seat`'s) | CURED |
| 4 | `couldSay` without `taken` | `no-line` 0 \| 0 on 1,800; three two-crisis sets (150 each) 0, 0, 0; the builder's own set 0; reverting it gives V dp-village-80's `no-line` back (section 7) | CURED |
| 5 | the old "STABLE UNDER A POOL EDIT" asserts the rule V-6 amended | restated (24daf213e) as the property in `tests/helpers/voicesStability.js`, read whole; my independent chain attack: 0 outside on 37,109 plants. Its reach: section 10 | CURED (the reach: section 10) |
| 6 | V-6-b (ii) named neither the cap nor the floor | the test and the helper name five links; chain attack 0 outside | CURED |
| 7 | `cardsOf.js`'s head: wrong cause, stale counts | the cause is now right (the power card keys on its name); the counts are READER VOICES 2's of f29c9bb6b; at the tip `rename-ruin.mjs` gives 425 \| 406 pages, the card 424 \| 404, another card 160 \| 151 towns, `{seat}`-only 14 \| 22 (the head: 433 \| 410, 175 \| 156, 31 \| 36) | CAUSE CURED; FIGURES STALE (a docs item) |
| 8 | `fewestOf` read no card word | the frozen table is gone (`grep`) | MOOT |
| 9 | what the Institutions tab shows of a ruined house, said nowhere | said in `voicePlan.js`'s head (8ff455b15) and STATE (read); the ruin plant at the tip: a ruined house quoted 0 \| 0, its people's cards 0, its liar 0, both ways | CURED as said (the tab itself unbuilt, on the prerelease list) |
| 10 | form (C)'s back-door line in a seat member's mouth on insurgency cards (a reading) | `formc.mjs`: every quoted insurgency card is signed by one of the seat (C 10, V 20); `.2` T "With shutters closed all day, business happens at the back door." on C dp-metropolis-59, -97 (the governor) and V dp-town-137 | OPEN, a reading (unchanged) |
| 11 | rules no test holds (the mutants) | section 11 | see section 11 |
| 12 | the governing body's own card speaks as a bystander | on all 418 \| 369 split seats both rows share one seat state (C secure 332, doubted 71, captured 15; V 277, 77, contested 4, captured 11): no `lesser-standing` row | CURED |
| 13 | V-4 (B) not held on split seats (`depends` signed by the seat) | `seatmouth.mjs`: every `depends` signer on a seat card is of neither row | CURED |
| 14 | `seat-contested` prints where the page says Holding | `seatmouth.mjs` and section 3: 0 \| 0; Holding draws `seat-secure` (but see R3-1, vacant seats) | CURED |
| 15 | the builder's test (i) "a copy moves no speaker" false since V-9 (12) | `copy-test.mjs`: the old sentence still fails only on V dp-village-80 (speakers moved C 0, V 2), and the test now states the property (a copy is a free line) | CURED |
| 16 | readings for a writer (member-presuming lines on one-member cards, and five more) | `onemember.mjs`: C 290 one-member cards, 111 quoted, the same lines ("Our members stand together at every meeting." on a one-member card) | OPEN, readings (unchanged) |
| 17 | `not-member` reads one row of a split seat | `seatmouth.mjs`: an outsider's rule signed by the other row 0 \| 0 (200 \| 156 at 9a8e6e450) | CURED |

## 12. THE NEW TIP d9a411639 (V-9 (14), the cure of R3-1: 1124f77ac, register dfcadd6e8, STATE d9a411639), JUDGED (CONFIRMED unless marked)
- READ WHOLE (the diff of `src` against 528efe8cd: `PowerStrata.jsx` 7 lines, `cardsOf.js` 11; the two test files; the STATE):
  `rulerRiskOf` returns NO chip where `seatKeeper.js :: isSeatVacant` (the governing row's `vacant`); both seat cards of a vacant
  seat take no pool and stand silent `vacant-seat`. The builder's own (3), "other pools print lines implying a holder on the
  49 vacant towns", waits on the chair.
- THE PLAN, 528efe8cd to d9a411639, all 1,800 saved records: C 13 towns, 28 quotes (16 appear, 10 go, 2 change speaker), quotes
  4,788 to 4,794; V 11 towns, 22 quotes (7, 10, 5), 4,592 to 4,589; `no-line` 0 | 0; liar 314 | 243. EVERY moved card is on a
  VACANT town (`tools3/attrnew.mjs`): the seat cards go silent (C 28: 20 not drawn, 6 quoted, 2 the floor's; V 21: 13, 8), and
  the rest is their knock-on (a silent card is not live, so the tab's budget per card rises and lesser power cards win their
  draw: C 11, V 5; freed mouths and places; C dp-thorp-112 and -140 the floor's one quote passes to a rite). Non-vacant towns
  moved: 0 | 0. THE CARD's VACANCY = THE PROSE's (`isSeatVacant` against `powerStateProse.js :: seatVacantOf`): 900 | 900.
- THE CHAIR's NARROWED PROOF (3), BY MY OWN READ (`tools3/vacquotes.mjs`): on the 49 vacant towns at d9a411639, 387 quotes, 213
  distinct versions, every one read: NONE names or presumes a holder of the seat or calls it secure; no `seat-*` pool prints;
  lesser-contender .3 W's `{seat}` prints the governing body as the page names it ("We'd get on fine with the Town Mayor, given a
  fair share of the say.", C dp-town-81; the Free Elder Council, C dp-hamlet-56; the Merchant Guild Council, C dp-city-54).
  A READING, not a fault: on 4 of the 49 pages a crisis line "…while nobody's in charge" / "…with nobody to stop them" stands
  beside a power card's "They give orders." / "Some in charge are watching us more closely lately." (C dp-town-10,
  dp-metropolis-74; V dp-town-133, dp-metropolis-81); the page itself says both ("No one holds the seat"; "the hall … still
  gives them").
- THE GATES AT d9a411639: the seven `tests/lint` files above (the three voices reds stand); the rest below (section 13).

## 11. THE MUTANTS ON 528efe8cd: 77, EACH ALONE (`tools3/mutants3.py`: READER VOICES 2's 54 as written, re-cut cleanly at the tip, and
23 of mine; the 17 voices files in two stages, the chip's eight Power-tab files for the chip's own; ended 22:32:35 UTC; written 22:33 UTC; CONFIRMED)
58 RED, 19 SURVIVE; no red is a timeout (every failing title read is its rule's own case).
- EVERY V-9 ITEM's OWN MUTANT IS RED BY ITS TEST: (1) the word dropped from lesser-contender.4 W; (2) `governments` ignored, read off
  the ruler's row only; (3) rising.6 not `anyone`; (4) inn.9 given a card word; (10) the body's card not of the seat, the seat's
  names the body only, `ofPower` and the tiers read by the row (69bf03f47's two halves); (11) (a) the liar's live house, (b)
  `couldSay` with the tier, (c) V-1 (a)'s exclude, (d) `FAMILY_GROUPS.trade` widened and `office` narrowed, (e) ruling 3's second
  half; (12) (a) `couldSay` without `taken`; (13)-a Holding drawing `seat-contested` again, the band from the count, the bands
  check off, 'no rival' holding on Holding, the word dropped from .1 W or .3 W, the band on the ruling row only; (13)-b the
  label's regex back, `isContested` dropped, contested before doubted; (13)-c the chip's Holding word (two ways) and the chip by
  the old count; THE STABILITY PROPERTY: the speaker's rank keyed on the pools' sizes; and every one of the first reader's
  fourteen, and READER VOICES 2's own planner mutants (tier first, variety, `not-seat`, `couldSay` always true or mouth-only,
  the liar's kind and its card, tempers, mouths, lines, the floor, the ruin filter, the criminal kinds, the silent families,
  hired force).
- THE 19 SURVIVORS: 14 EQUIVALENT OR THE TIP's OWN RULE: `couldSay` reading `taken` and `not-member` reading both rows (now the
  tip's rules); `depends`'s extra clause (redundant since 69bf03f47's `ofPower` reads the set); (12) (b)'s order (0 | 0 on the
  1,800, section 7); the six READER VOICES 2 and the builder name (ruined person, arcane row, the liar's card silent, the
  session's `dm`, the occupier's own card, the losers kept); `governments` on every card and the steward on the table list
  (READER VOICES 2: print the same); the band on every power card (only `seat-secure` .1 W and .3 W ask it); the crisis flag
  dropped (`legitimacyCrisisOf` reads it).
- R3-4, FIVE RULES OF THE DELTA NO TEST HOLDS (the build obeys them): (13)-a CONTESTED DRAWS `seat-contested` (the mutant
  "Contested draws seat-secure" moves C 6 and V 4 towns' plans) and CRITICAL COUNTS AS DOUBTED (moves C 3, V 1); (13)-c's chip
  words for CRITICAL, CONTESTED and STABLE ("Uncontested"): the one chip case is a Holding town, so these three survive (at
  d9a411639 the chip prints "Uncontested" on C 1 page and "Contested" on V 2, "Critical" on none). Each wants a case, as V-9 (11)'s
  four did.

## 10. THE RESTATED STABILITY PROPERTY's REACH (findings 5, 15; written 22:40 UTC; CONFIRMED unless marked)
`tests/helpers/voicesStability.js :: stabilityOf`, read whole. A ROOT is a moved card whose first of its own order differs from its
speaker before (`first !== was`); a card with no speaker before (capped, not drawn) counts as a root whenever anyone stands
first; the FLOOR link joins any moved card on a page that used the floor (READ: permissive in those two places, PLAUSIBLE).
By execution it still bites: my mutant "the speaks draw keyed on the pools' sizes" (ruling 6: a line added moves no 'speaks')
reds the restated "STABLE UNDER A POOL EDIT" case and both V-6-b cases (run alone under the mutant; the worktree restored); my
"speaker rank keyed on the pools' sizes" reds too (section 11); the builder's own "HAS TEETH" case passes. Section 7's chain
attack: 0 outside on 37,109 plants. Findings 5 and 15: CURED.

## 13. THE GATES AND MUTANTS AT THE NEW TIP d9a411639 (written 22:40 UTC; CONFIRMED)
- Each file ALONE through `gate-tail` (`/home/user/wt/tip2`): the 17 voices files (voicePlan 120 of 120, the rest as at 528efe8cd),
  powerStrata 13, powerTabSupport 19, powerSeatRender 5, seatHolderOnThePage 3, proseNumerics 29, noLegacyFactionReaders 4,
  stablePickIds 37, tuningRegister 76, writerReach 52, wiringCensusDeclared 9, proseWiringCensus 79: exit 0 each.
  `rawColorLiteral`, `negativeAssertionAnchor`, `sovereigntyLightingContract`: red (R3-3), with the line's three.
- THE BAND at the new tip (section 3's probe, all 1,800, six views): the chip is absent on exactly the 28 | 21 vacant towns and
  nowhere else; elsewhere the chip's word is its view's band (0 | 0 otherwise); no seat card on a vacant town is quoted; the
  chip stands alone on 8 | 9 pages (C "Uncontested" 1, "Holding" 7; V "Contested" 2, "Holding" 7), never beside a sentence.
- RENDERED at d9a411639 (owner, player share, player view): V dp-town-70, -118, -133, -144 and C dp-thorp-14, dp-thorp-112,
  dp-town-81, dp-city-39: no coup chip, no seat-pool quote; the seat row "Stands empty; the succession is unsettled".
- V-9 (14)'s MUTANTS (`tools3/mutants3c.py`, each alone in `/home/user/wt/mut2`): the chip reading the band on a vacant seat RED
  (powerStrata's four towns); the vacant card keeping its pool RED; not silent RED; the vacancy never read RED. ONE SURVIVES:
  only the RULING row silenced (the governing body's row of a split seat left speaking): 0 of 220 fail. On C and V no vacant
  seat is a split seat (0 of 49), so it prints the same here; the "both rows" half of the ruling is unheld (R3-4's sixth).

## 14. TWO MORE CHECKS (written 22:54 UTC; CONFIRMED)
- THE PDF: on all 60 rendered towns (section 5) the PDF's printed map (`printedQuotesOf`) equals the plan less the liar, card for
  card, words and signature (60 of 60); 17 liar quotes on those pages, none in the PDF's map.
- THE TRIAL JOIN's OWN MEASURES (`tools3/joinmeasure.mjs`, READER VOICES 2's `measure`, the join tree on the line-stamped records,
  beside the tip): `no-line` 0 | 0; liar pages 314 | 243 (as at the tip); a later tier signed while a first-tier person who could
  speak stood unspent 0 | 0; quotes 4,758 | 4,566 (the tip 4,788 | 4,592); `no-speaker` 745 | 722; tabs repeating a temper
  430 | 405. So K1b re-deals the pages and the planner's own rules still hold there; the sameness table and the owner's sample
  are not re-taken by me.
- `tests/lint` WHOLE AT d9a411639 (`sh scripts/gate-tail.sh -n 40 npx vitest run tests/lint`, `/home/user/wt/tip2`, the ledger branch
  present as a local ref; ended 22:57:54 UTC; written 22:58 UTC): exit 1; Test Files 6 failed | 226 passed (232); Tests 7 failed | 3,431
  passed (3,438). The six: the line's three (proseComposed 1, proseCorpusBytes 2, siteCoherenceRatchet 1) and R3-3's three
  (negativeAssertionAnchor 1, rawColorLiteral 1, sovereigntyLightingContract 1). Nothing else.
- 22:40 UTC (my queue read): THE CHAIR ACCEPTED STOPPER 2 and ruled the three to VOICES-ENGINE, each by its own door (the anchor at
  `voicePlan.test.js:745`; the colour through a token or swatch, the ceiling not raised; the lighting census re-taken once); then
  `tests/lint` whole must show only the line's three. I judge the tip that carries them.

## 15. THE LINT-CURE TIP 7b4c92f1e AND THE FINAL TIP 6d8ce6472, JUDGED (written 00:03 UTC 2026-11-30; CONFIRMED unless marked)
- 6d8ce6472 (the builder's "TIP? voices 6d8ce6472", queued 23:21 UTC, read 23:49 UTC) IS 7b4c92f1e IN CODE AND TESTS: one docs
  commit (STATE.md, one bullet shortened); `git diff --quiet 7b4c92f1e 6d8ce6472 -- src tests scripts package.json
  package-lock.json` exits 0; the `src` tree is af8cf083b and `tests` e34febdad at both. Every run below at 7b4c92f1e is a run of
  6d8ce6472.
- THE DIFF d9a411639..7b4c92f1e, read whole (a07e214c0, 57ebea7aa, c40be40e7, 55208466b, 6151a1e05, 7b4c92f1e): `src` is one
  line, `PowerStrata.jsx :: rulerRiskOf`'s Holding colour `'#8b6a1a'` to `powerAccent('ruler')` (READ: `powerAccent = (role) =>
  (role === 'contender' ? '#6b5340' : '#8b6a1a')`). `voicePlan.test.js:745`: `expectAbsentWithAnchor(c.pools,
  'power.seat-contested', 'power.seat-secure', ...)` and `if (q) expect(q.lineId).toMatch(/^SAID\.power\.seat-secure\./)` in place
  of `expect(q?.lineId || '').not.toMatch(...)`. `powerStrata.test.jsx`: the (13)-c case pins the chip's computed colour
  rgb(139, 106, 26); the (14) case is one `it` collecting its four seeds. The lighting census moves by ONE commit (55208466b:
  titles 32,222 to 32,228, suiteTitles 8,980 to 8,982; files, parked, credited unchanged). No ceiling file is in the diff (its five
  files: STATE, PowerStrata.jsx, powerStrata.test.jsx, voicePlan.test.js, the census).
- THE PLAN d9a411639 to 7b4c92f1e on all 1,800 saved records: 0 | 0 towns moved (quotes, speakers, lines, words, liar, outcomes).
- THE BAND PROBE (section 3's, the chip's colour added; `tools3/bandcmp.mjs`), all 1,800, six views: d9a411639 and 7b4c92f1e
  give the same row on 900 | 900; at 7b4c92f1e every Holding chip is #8b6a1a (C 2,580 | V 2,700 view-rows), Uncontested
  #1a5a28, Contested #a0762a, Critical #8b1a1a.
- ALONE through `gate-tail` (`/home/user/wt/tip3` at 7b4c92f1e): voicePlan 120, cardWordsMore 17, voicesRulesHeld 10,
  powerStrata 10, powerTabSupport 19, cardVoiceSites 7, voicesVeil 3: exit 0 each.
- `tests/lint` WHOLE at 7b4c92f1e (`sh scripts/gate-tail.sh -n 40 npx vitest run tests/lint`, the ledger branch a local ref;
  23:20:17 to 23:38:08 UTC): exit 1; Test Files 3 failed | 229 passed (232); Tests 4 failed | 3,434 passed (3,438). The three are
  the line's: proseComposed 1 (over-claims 20 against the ceiling 19, as at d9a411639), proseCorpusBytes 2 (RAW exact, GZIP band),
  siteCoherenceRatchet 1 (C1: `desert|mountain-flank|ore` 14 to 15 and `...|iron` 2 to 1, the rows the line's own run printed on
  45e4e1f93). negativeAssertionAnchor, rawColorLiteral, sovereigntyLightingContract pass. The voices touch none of the three's
  inputs (`git diff --stat 003fd3b07 6d8ce6472` over `src/data/dossierStateProse`, `scripts/.prose-byte-baseline.json` and the
  site-coherence files: empty). STOPPER 2 (R3-3): CURED.
- MUTANTS (`tools3/mutants3d.py`, each alone, restored by git; `/home/user/wt/mut3` at 7b4c92f1e, `/home/user/wt/mut2` at d9a411639):

  | mutant | d9a411639 | 7b4c92f1e |
  |---|---|---|
  | the Holding seat card's pool emptied (the anchor's target) | RED by a V-9 (10) case only (1 of 177) | RED by both (13)-a Holding cases and that case (3 of 177) |
  | the Holding chip's colour moved to #6b5340 | SURVIVES (0 of 62) | RED: the (13)-c case (1 of 59) |
  | Holding draws contested again | (RED at 528efe8cd) | RED (2 of 177) |
  | the Holding chip says Contested | (RED at 528efe8cd) | RED (1 of 59) |
  | the chip on a vacant seat reads the band | RED (section 13) | RED: the collected (14) case (1 of 59) |
  | R3-4's six: Contested draws secure; Critical not doubted; the chip's Critical, Contested, Stable words; only the ruling row silenced | SURVIVE | SURVIVE (0 of 207; 0 of 207; 0 of 59 each; 0 of 217) |

  So the cure's anchor and colour pin each red their own mutant, which d9a411639's (13)-a and (13)-c cases passed; R3-4 stands
  as written at the final tip.
- THE JOIN AT THE FINAL TIP (`trees/join6`: 45e4e1f93's `src` with 6d8ce6472's 28 voices files laid over it; no `src` file changed
  on both sides; `tools3/joinplan6.mjs`, `joinmeasure6.mjs`, on the line-stamped records): the join plans differently from the tip
  on 882 | 888 of 900 pages (quotes 4,794 to 4,764 | 4,589 to 4,563), as at 528efe8cd; its measures: no-line 0 | 0, liar pages
  314 | 243 (as at the tip), a later tier signed while a first-tier person who could speak stood unspent 0 | 0, `no-speaker`
  744 | 722, tabs repeating a temper 430 | 403. A TRIAL MERGE (`/home/user/wt/join6` at 45e4e1f93, `git merge --no-commit --no-ff
  6d8ce6472`: the same four registers conflict; nothing committed, nothing pushed), the voices' 17 files with powerStrata and
  powerTabSupport, one run through `gate-tail`: exit 1, 234 of 236 pass (voicePlan 120 of 120); the two reds are V-4 (F)'s premise
  "the custom tradition moves dp-city-59" in cardVoiceSessionPlan and cardVoicePdf, as at 528efe8cd.

## 16. THE FINAL, AS SENT TO THE CHAIR (00:06 UTC 2026-11-30 by `date -u`; delivered; 499 words)

> READER VOICES 3 FINAL (00:06 UTC, `date -u`) on 6d8ce6472 (7b4c92f1e plus one STATE line), read from 528efe8cd. Notes: lane/reader-voices-3-2026-11-29 18156318e, docs/chair/2026-11-29/reader-voices-3/reader-notes.md (§15).
> 
> VERDICT: VOICES STANDS IF
> 1. R3-4: six rules of the delta each get a case (their mutants survive every voices and chip test): (13)-a Contested draws seat-contested (the mutant moves C 6 | V 4 towns), Critical counts as doubted (C 3 | V 1); (13)-c's chip words Critical, Contested, "Uncontested" (only Holding is pinned); V-9 (14)'s "both rows" (no split vacant seat on C or V: a plant).
> 2. THE JOIN, tried at the final tip (a scratch merge): the line's K1b (`genesis.js`, founding rites keyed on the id) re-deals the voices on 882 | 888 of 900 pages (isolated at 528efe8cd); the planner's rules hold there (no-line 0 | 0, liar 314 | 243, later tier 0 | 0). 234 of 236 voices and Power-tab tests pass; the reds are V-4 (F)'s premise "the custom tradition moves dp-city-59" (cardVoiceSessionPlan, cardVoicePdf): re-point it. Re-take the voices' measures and owner's sample there.
> 3. Docs: `cardsOf.js`'s head quotes f29c9bb6b's rename figures; at the tip: 425 | 406 pages, another card 160 | 151, `{seat}` alone 14 | 22.
> 
> STOPPER 2 (R3-3) CURED: `tests/lint` whole at 7b4c92f1e exits 1 on 3 of 232 files, only the line's three (proseComposed, proseCorpusBytes, siteCoherenceRatchet; red alike on 45e4e1f93). The anchor reds an emptied Holding pool, the colour pin a moved colour; d9a411639's own cases passed both. Census re-taken once; no ceiling moved. Plan moves 0 | 0; chip word and colour unchanged, six views, all 1,800.
> 
> CONFIRMED BY MY RUNS: births and stamps equal the base on all 1,800; every move explained by commit ((10) only split-seat towns; (13)-a only Holding seat cards; (14) only the 49 vacant towns). couldSay asks with taken; speak() draws first. ONE BAND ON EVERY VIEW: chip = sentence glance = seat card, six views, all 1,800; never chip and sentence together; 68 rendered towns agree. R3-1 (vacant seat): cured at d9a411639; the chair's narrowed (3) holds on 387 quotes. Finding 17: 0 | 0 (was 200 | 156). Chain attack: 37,109 plants, 0 outside. No-line 0 on 1,800 and three fresh sets of 150. 85 mutants: every V-9 item's own red; 14 equivalent.
> 
> READER VOICES 2's 17: 1-6 cured; 7 cause cured, figures stale (item 3); 8 moot; 9 cured as said (tab unbuilt); 10 open (a reading); 11 its four now red, R3-4 new; 12-15 cured; 16 open (readings); 17 cured.
> 
> READINGS, not conditions: R3-2 the roster's "Contests the seat" beside "none does" (C 66 | V 112; outside the delta); a signature saying the role twice (42 quotes); 4 vacant pages pair "nobody's in charge" with "They give orders".
> 
> NOT CHECKED: the PDF's three variants and render; a real browser; played worlds; SessionMode beyond its tests; a veil hiding a challenger (none in C or V); the sameness table at the join; the full suite beyond the voices, Power-tab, lint and dist files.

## 17. THE CHAIR's WORD ON THE FINAL (queued 00:07 UTC, read 00:10 UTC 2026-11-30 by `date -u`)
FINAL accepted as filed. (1) to (3) ruled to VOICES-ENGINE: the R3-4 cases with their mutants red; the join with the line
45e4e1f93 on its own branch, V-4 (F)'s premise re-pointed and the measures and the owner's sample re-taken there; the head
comment's figures. The readings go to the prerelease list. I stay available to judge "JOIN TIP? voices <hash>". The plan for
it (the tools are here): its parents and its diff against 45e4e1f93 and 6d8ce6472; births and stamps against the line's
(`birthhash.tpl.jsx`); its voices against `trees/join6` on the line-stamped records (`joinplan6.mjs` with the tree named) and its
measures (`joinmeasure6.mjs`); R3-4's six by `mutants3d.py` (each now red); the 19 voices and Power-tab files alone and together;
`tests/lint` whole; every moved voice line explained.

## 18. THE JOIN TIP 9acd8ae1f (`lane/survey-voices-join-2026-11-30`), JUDGED (written 02:35 UTC 2026-11-30; CONFIRMED unless marked)
The builder's "JOIN TIP? voices 9acd8ae1f" (01:16 UTC) and the chair's list (01:21 UTC, at chair 79bcc4b9c). Worktrees
`/home/user/wt/jtip` (the tip), `/home/user/wt/jmut` (mutants), `/home/user/wt/vtip` (fd856c69c), `/home/user/wt/base` (003fd3b07).
- THE SHAPE: 9acd8ae1f = merge(268dd1945, fd856c69c), bringing only the voices' STATE; b82e74c02 = merge(c8e5f9157, 45e4e1f93).
  45e4e1f93 and fd856c69c are both ancestors; fd856c69c differs from c8e5f9157 in STATE only. The join's `src` against the line
  is the voices' 28 files, each byte-equal to fd856c69c's; against my scratch `trees/join6` only `cardsOf.js`'s head comment.
- THE MERGE IS HONEST: `git merge-tree --write-tree c8e5f9157 45e4e1f93` gives b82e74c02's tree on every path but the four
  conflicted registers. NO `src` FILE CHANGED ON BOTH SIDES (0, base 003fd3b07 to each side); the files both sides touched are the
  four registers, `scripts/mutation-coverage-manifest.json` and `vite.config.js` (clean auto-merges, unchanged since).
- THE FOUR REGISTERS, EACH BY ITS DOOR (b82e74c02 took the line's side; each re-take commit moves it to the merged tree's measure):
  wiring (690ebc5d0): `producerIndexFiles` 1,468 base, 1,474 voices, 1,472 line, 1,478 join = the sum; no row moved.
  lighting (7b2ece184): files 3,854, parked 516, credited 3,338, titles 32,281, suiteTitles 9,003, each = line + (voices - base).
  tuning (62f17eee9): tables 285, keys 2,310 = the sum; every one of the 285 rows equals the side that moved it from the base (0
  otherwise); VOICES_TUNING, CRISIS_CAST_TUNING, ALLEGIANCE_TUNING the voices' own rows, their leaves the line's (no value moved).
  writer-reach (2ab75e62e): every closure (web-display 811, web-transitive 1,117, dossier-pdf 674, campaign-pdf 231, world-book
  246, foundry 536), lit 706, litName 10,614, scan files 1,929 = the sum. FIVE RECORDED SCAN STATISTICS ARE NOT THE SUM (nGrades
  +413, propRead -12, rGrades -14, resolvedReceivers -13, sites -12 against line + (voices - base)): the walker gates them only by
  lower bounds (`writerReach.walker.test.js:489-493`); READ as cross-file resolution, the voices' reads graded against the line's
  record shapes (`shapesDigest` = the line's): PLAUSIBLE.
  NO SHRINK-ONLY FIGURE ROSE: the lighting walker's monotone ceilings (EACH_FAMILY_PARK_CEILING 106, LITERAL_TABLE_STILL_PARKED 50)
  and writer-reach's cohort and dark rows are unchanged (`darkUnregistered` the line's); no walker or door script differs from the
  line's; each walker green in `tests/lint` whole. The other registers the join carries (prose numerics, tuning register,
  stablePickIds) are the voices' own; the line never touched them.
- BIRTHS AND STAMPS AT THE JOIN equal the line's on 900 | 900 (`birthhash.tpl.jsx` at 9acd8ae1f against 45e4e1f93's, 0 errors).
- THE PLAN: the join tip plans as my scratch `join6` on 900 | 900 line-stamped records (`joinplanJ.mjs`).
- MEASURE-JOIN.md (268dd1945), EVERY ROW BY MY OWN RUN: quotes 4,794 to 4,764 | 4,589 to 4,563; no-line 0; no-speaker 739 to 744 |
  726 to 722; liar 314 | 243; later tier 0; tabs repeating a temper 434 to 430 | 400 to 403; seat-secure .5 9/464 to 8/467 |
  12/377 to 11/373; the person kind's top line (workshop-ordinary.2 39 | watch-ordinary.4 52); the three most-printed sentences,
  word for word; MOVED tip to join (a card whose quote's line or speaker, or whose speaker, changed) 580, 1,370, 1,368 | 593, 1,323,
  1,320 (`movedtj.mjs`). (My 882 | 888 counts a page whose plan differs in any way, its card set included: executed, not inferred.)
  THE OWNER's SAMPLE, re-drawn by its own rule from the join's plans: 60 of 60 rows identical (town, card, words, signer, line).
- V-4 (F) (8d432eeb5): on the TEST's own births at the join, dp-city-59: the rite moves 0 quotes (its card `not-drawn`); dp-city-4:
  1 quote, the rite's own card (`quote`). On C's line-stamped records (C's config is the test's): the rite moves 146 of 900 plans,
  37 cities, its own card speaking on 125; dp-city-4 the first city where it speaks.
- THE HEAD FIGURES (146fae353): `cardsOf.js` gives 425 | 406, 160 | 151, 14 | 22, "READER VOICES 3's figures, 6d8ce6472": mine.
- MUTANTS AT THE JOIN (`tools3/mutants3e.py`, each alone in `/home/user/wt/jmut`, restored): R3-4's five RED, each by its own case
  (a Contested seat draws seat-contested; a Critical seat counts as doubted; C dp-town-42 "Critical"; C dp-thorp-1 "Contested";
  C dp-thorp-0 "Uncontested"); the sixth's mutant (only the ruling row silenced) SURVIVES, the fifteenth equivalent as ruled; its
  PRECONDITION broken (the strata name a house beside an empty seat) RED by c8e5f9157's case. V-4 (F): the PDF's plan dropping the
  rite RED; the session's RED. TWO SURVIVE (R3-5): the PDF CALLER (`generateSettlementPDF.js:304` passing `{}`) and the screen's
  card SLOT (`CardVoice.jsx:74` planning without the rites), against the voices' 17 files and the wider PDF and UI files
  (`mutants3f.py`; its one red, `frozenExportRightsFloor`, is red unmutated: R3-6).
- THE TESTS AT THE JOIN, alone through gate-tail: the 19 voices and Power-tab files exit 0 each (voicePlan 123, powerStrata 13, the
  rest as the builder lists); the voices tip's lighting walker alone 34 of 34 (e9dd47b60's door).
- `tests/lint` WHOLE AT THE JOIN (01:18:40 to 01:38:41 UTC): exit 1; 3 files | 4 tests, the line's three, each failure message
  IDENTICAL to the line's own run of the three (45e4e1f93, 01:41 UTC).
- THE BUILD AT THE JOIN: exit 0; the dist files alone: bootSmoke 9 + 2, voicesLinesChunk 3, voicesLinesLazy 4, pdfWorkerNoVoices 2,
  engineChunkLazy 33, foundryLazy 4, pdfVendorGlobals 5, pendingEditProseLazy 4; vendorPdfLazy 4 of 55 red, the line's four titles;
  the first-paint closure 1,199,280 B against the line's 1,199,290 (the same test's figures).
- R3-6, STOPPER 3 (sent 01:59 UTC): `tests/ui/frozenExportRightsFloor.test.jsx:280` (AUDIT-2.2, the frozen card export sends the
  stored settlement and the phase, and nothing else): green on 003fd3b07 and 45e4e1f93, RED on fd856c69c and 9acd8ae1f
  (received `{ phase: 'canon', customTraditions: null }`), by the voices' ed5a322536 (V-4 (F), `SettlementCard.jsx`).
- THE CHAIR's RULING OF R3-6 (02:03 UTC, chair de11fb3b2): the floor stands and the rites come out of the frozen export; "one plan on
  every surface" narrowed to the live surfaces; a plant with real rites in the store, with its mutant; a stored save's own rites go
  to the owner. The chair holds VOICES-ENGINE's next tip until my sweep is in.
- THE SWEEP, THE JOIN AGAINST THE LINE (in progress; every red file run ALONE on the line, and where it could be the voices' on the base,
  the voices tip and the join too):
  the wide run (02:00 to 02:22 UTC; every test file that imports or names one of the voices' 28 `src` files, 169 outside lint,
  build, ui and pdf, with `tests/ui` and `tests/pdf` whole): exit 1, 10 of 4,049 tests in 8 files.
  | file | base | line | voices tip | join | whose |
  |---|---|---|---|---|---|
  | `tests/ui/frozenExportRightsFloor.test.jsx` (AUDIT-2.2) | green | green | red 1 of 3 | red 1 of 3 | THE VOICES': R3-6 |
  | `tests/components/phoneChromeFloor.census.test.js` (ROUTE_BASELINE: /create 620 to 622, /settlements 863 to 865, /gallery 665 to 667, all `floored`) | green | green | red 1 of 9 | red 1 of 9 | THE VOICES': R3-7 (sent 02:20 UTC), `CardVoice.jsx`'s two floored sizes (cec3642330) |
  | `tests/ui/safetyReaderBytes.test.jsx` | red, 3,139 surfaces | red, 3,174 | red, 3,139 | red, 3,174 | not the voices': the join's set equals the line's, the voices tip's the base's, line for line |
  | `tests/data/dossierStateProseProjection.contract.test.js` (2), `tests/generators/pipelinePinnedChoosers.test.js` (2), `tests/generators/powerEconomyFreshness.test.js` (1), `tests/property/espionageDormancyFence.test.js` (1), `tests/property/generatorGoldenMaster.test.js` (1) | | red, the same titles | | red | the line's |
  The dist consumers foundryLazy 4, pdfVendorGlobals 5, pendingEditProseLazy 4 pass. NOT RUN, BY MY RULES: `tests/ops/postDeployVerify`,
  `migrationRehearsal`, `backupRestoreDrill` (they spawn the deploy, migration and backup scripts); they read `api/`, `scripts/`
  and `supabase/`, which the voices do not touch (the voices' diff names nothing under them; no edge bundle's recorded inputs,
  896 over the six bundles, name a voices file).

## 19. THE SWEEP OF THE WHOLE SUITE, THE JOIN AGAINST THE LINE (sent 04:44 UTC 2026-11-30; written 04:46 UTC; CONFIRMED unless marked)
The chair's 02:03 UTC word: "carry on with the sweep of the other folders on the join against the line, and send every voices red
by name". At `/home/user/wt/jtip` (9acd8ae1f), each group one run through `gate-tail` with a JSON report; every red file then run
ALONE on the line (`/home/user/wt/line`, `tools3/classifywatch.sh`), and where it passed there, alone on the base and the voices tip.
| group | files | tests | red tests (files) | the voices' | the line's |
|---|---|---|---|---|---|
| `tests/lint` whole (section 18) | 232 | 3,438 | 4 (3) | none | 3: identical messages |
| the consumers, with `tests/ui` and `tests/pdf` whole (section 18) | 431 | 4,049 | 10 (8) | R3-6, R3-7 | 6 |
| the rest outside domain, generators and build | 1,315 | 12,691 | 22 (11) | R3-8 | 10 |
| `tests/domain` | 1,364 | 20,116 | 10 (5) | none | 5 |
| `tests/generators` | 438 | 3,297 | 9 (7) | none | 7 |
| `tests/build`, `VERIFY_DIST=1` on the join's own build | 63 + 9 alone | 516 + 121 | 9 (4) + 4 (1) | none | 5 |
3,852 of the 3,855 test files ran. NOT RUN, BY MY RULES: `tests/ops/postDeployVerify`, `migrationRehearsal`,
`backupRestoreDrill` (section 18). THE VOICES' REDS, three, each green on 003fd3b07 and 45e4e1f93 and red on fd856c69c and
9acd8ae1f, alone:
- R3-6 `tests/ui/frozenExportRightsFloor.test.jsx:280` (AUDIT-2.2: `{ phase: 'canon', customTraditions: null }`; ed5a322536);
  RULED by the chair at 02:03 UTC.
- R3-7 `tests/components/phoneChromeFloor.census.test.js:666` (ROUTE_BASELINE: /create 620 to 622, /settlements 863 to 865,
  /gallery 665 to 667, `floored`; `CardVoice.jsx`'s two helper-wired sizes, cec3642330); sent 02:20 UTC.
- R3-8 `tests/copy/voiceMechanics.test.js:802` (the shrink-only JSX copy ratchet: `src/components/primitives/CardVoice.jsx` and
  `src/pdf/primitives/CardVoice.jsx` em 0 to 1, the signature's " — "; cec3642330, 4baa555939); sent 02:43 UTC.
THE LINE's 36 (each red ALONE on the line, the same count): lint's three (messages identical); vendorPdfLazy (the four titles);
safetyReaderBytes (the join's 3,174 surfaces are the line's, line for line; the voices tip's 3,139 the base's); generationWorkerLazy
(the worker bundle 2,744,088 B, the same chunk, on both); generatorGoldenMaster, generatorGoldenMasterLit, espionageDormancyFence,
dmLayerGoldenIsolation (525 golden rows on the line), heraldKnowledgeDeskGolden, pipelinePinnedChoosers, pipelinePinnedMode,
powerEconomyFreshness, rosterFinalUnderHeldRoster, nameHeldThroughAssembly; the edge bundles' freshness (aiCharter, aiGrounding,
aiOutputSchema, intentAtlas) and reproducibility; engineBundleReplay, engineServiceCore, engineServiceStoreParity;
editWorldFactResources, faithObservationFloorWf0, mergeLadderHeldKeys, townCartographyCalibration, worldFactRederive;
generationForkCensus, hookThemeDraws, institutionBudgetPromise, x46NpcBand; dossierProseManifest, dossierStateProseProjection,
editCorpusRatchet. (Same contents read only where named; the rest by the same count and title: PLAUSIBLE beyond that.)
R3-5 (section 18), BY THE WIDER RUN: the V-4 (F) mutants on the PDF caller and the card slot survive the voices' files and the PDF
and UI files that call `generateSettlementPDF`; their one red there was `frozenExportRightsFloor`, red unmutated (R3-6).

## NOT FINAL: STOPPED FOR ACCOUNT MOVE
Written 07:00 UTC 2026-11-30 (`date -u`), on the chair's order of 06:59 UTC ("STOP AND RECORD"; the owner is moving the program to
another account). The tip under judgment: the join ae67d51a5 (`lane/survey-voices-join-2026-11-30`), the chair's "JOIN TIP?
voices ae67d51a5" of 05:55 UTC, read for what is NEW since 9acd8ae1f. NO FINAL WAS SENT ON IT. Every run was stopped at 06:59 UTC
(the wide group and its classifier); nothing was left running.

### WHAT I HAVE JUDGED ON ae67d51a5 (each CONFIRMED by my own run, unless marked UNVERIFIED)
The line moved: `lane/join-2026-11-14` 45e4e1f93 to b340f50a0 (255 commits: 124c and point 126, the survey), merged into the
join at 7899fea82. The package files at ae67d51a5 equal the old line's (CONFIRMED).
- THE CURES (each case run ALONE at ae67d51a5; mutants `tools3/mutants3g.py`, each alone in `jmut2`, restored):
  R3-6 (9046861a4): `SettlementCard.jsx` sends `{ phase }` again; the plant `tests/ui/frozenExportNoLiveRites.test.jsx` (a REAL
  rite in the store, C dp-city-4) 1 of 1 and `frozenExportRightsFloor` 3 of 3; the rites put back on the frozen export RED both
  (2 of 4). R3-7 (9afbcabee, 72f24349d): the census rows re-recorded (622/865/667, then 623/866/668 for R3-8's byline size);
  `phoneChromeFloor.census` 9 of 9; one more floored size in the slot RED it. R3-8 (72f24349d): the attribution a byline on its own
  line, "Name, role", screen and print; `voiceMechanics` 33 of 33, CardVoice 5, cardVoicePdf 5; the dash back on screen RED the
  slot's byline cases (4 of 50), in print RED the ratchet (1 of 39).
- THE MERGE 7899fea82 = merge(943a984b2, b340f50a0), base 45e4e1f93: `git merge-tree` gives its tree on every path but five
  conflicted ones (wiring, writer-reach, lighting, `scripts/mutation-coverage-manifest.json`, `src/utils/generateSettlementPDF.js`).
  The manifest is the exact union (2,557 leaves, each the side that moved it; 6 voices-only and 37 line-only entries kept);
  `generateSettlementPDF.js` keeps both imports (`printedQuotesOf`, `printRecordOf`) and nothing else. 107 files changed on the
  voices side only and 380 on the line's only, each byte-equal to its side. Six `src` files both sides edited auto-merged
  (OutputContainer, SettlementDetail, HistoryTab, InstitutionsTab, SessionMode, generateSettlementPDF), their hunks apart; in
  SessionMode the voices' slots plan on the stored record as the screen does, the survey's Tonight sheet (no quote) on the print
  record.
- THE DOORS, each figure against 45e4e1f93 (base), 943a984b2 (voices), b340f50a0 (line): wiring (34854b723) producerIndexFiles
  1,472 + 6 + 10 = 1,488, keyTables 40, variants 3,192: the sum; rows, tiers and the factIndex the line's. Lighting (498ee84e0)
  files 3,890, parked 519, credited 3,371, titles 32,439, suiteTitles 9,060: the sum; ae67d51a5 adds the sixty-town case's file
  and title by 9655a2b32. Tuning unmoved by the merge (285, 2,310: the sum). WRITER-REACH (cf0527c4b): against the COMMITTED
  figures six closures read 1 or 2 over the sum; MEASURED by the door's own read-only `--report-to` on each of the four trees,
  every closure is the sum (web-display 815, web-transitive 1,129, dossier-pdf 690, campaign-pdf 234, world-book 249, foundry 543,
  json-export 13, news 29), the line's committed baseline lagging its own tree (1,119 | 679 | 233 | 248 | 541 | 12 committed
  against 1,121 | 681 | 234 | 249 | 543 | 13 measured), as the builder wrote. NO SHRINK-ONLY FIGURE ROSE: dark 1,405 and
  reviewable-dark 395 are the sum, `darkUnregistered` the line's; parked rises only by the two sides' own.
- BIRTHS AND RECORDS: births at b340f50a0 equal 45e4e1f93's on 900 | 900; the survey re-stamps every record (stamped hashes 0 |
  0 equal). New records born and stamped by b340f50a0 (`records-line2-*`, 0 errors).
- NO VOICE MOVES (`tools3/planjt2.mjs`, compact plans): end to end (9acd8ae1f on the old line's records against ae67d51a5 on the
  new line's), the planner alone (both on the new records) and the records alone (9acd8ae1f on both): 0 | 0 towns each.
- THE PDF RECORD ON ALL 1,800 (`tools3/pdfrec.entry.jsx`): the quotes the exporter plans (`printRecordOf(normalizeSettlement(s),
  { audience: 'owner' })`) equal the screen's plan on the record, every quote but the liar's, 900 | 900 (4,450 | 4,320 quotes).
  `cardVoicePdfSample` 1 of 1; the exporter planning another record RED it.
- R3-5, STILL OPEN: the live PDF export handing `printedQuotesOf` `{}` (`generateSettlementPDF.js:307`) and the screen's slot planning
  without the rites (`CardVoice.jsx:74`) SURVIVE 280 tests (the voices' 17, the new cases, the PDF and UI callers): the sixty-town
  case runs the exporter without rites. The two re-pointed V-4 (F) kills are RED still (the PDF's plan, the session's).
- THE SHARE, alone: voicesShareSilent 5, voicesVeil 3, publicProseEquality 429, publicProse 10, institutionDescSharedPage 8,
  samenessHideablePublicWave 2.
- `tests/lint` WHOLE at ae67d51a5 (05:58 to 06:21 UTC): exit 1; 3 of 237 files, 4 of 3,462 tests: proseComposed, proseCorpusBytes,
  siteCoherenceRatchet, each message IDENTICAL to b340f50a0's own run.
- THE BUILDS (exit 0 each) and `tests/build` under `VERIFY_DIST=1` on each tree's own dist: the join 72 files 637 tests, the line 69
  files 628, 13 red on each, the same 13 (0 only at either); the first paint 1,205,772 | 384,748 | 323,068 B (raw, gzip, Brotli)
  against the line's 1,205,770 | 384,763 | 322,918: +2, -15, +150, as the builder wrote; the engine chunk 937,894 on both.
  (Every item in the list above: CONFIRMED, by the runs it names. The "PLAUSIBLE"/"READ" parts: none beyond what each item says it
  read; the writer-reach cross-check is by measurement, so CONFIRMED.)
- R3-4 at this tip: NOT re-run. Its source files (`src/domain/voices`, `src/data/voices`, `PowerStrata.jsx`, `powerStrata.js`,
  `rulingPowerCoup.js`) are unchanged since 9acd8ae1f, where its five cases' mutants were red and the sixth's precondition red
  (CONFIRMED by `git diff --stat 9acd8ae1f ae67d51a5`); whether its test files changed since: UNVERIFIED.

### THE WIDE GROUP, STOPPED PART-RUN
Started 06:38:52 UTC at `/home/user/wt/jtip2`: every test file naming one of the voices' `src` files or `printRecord` outside lint,
build, ui and pdf (182 files, listed in `tools/run-consumers2.txt`), with `tests/ui` and `tests/pdf` whole. STOPPED at 06:59 UTC
before it ended: it wrote no report. THE REDS SEEN SO FAR, by name, each run ALONE on b340f50a0 with the SAME count (CONFIRMED;
the same five, with the same counts, were the line's at 9acd8ae1f, section 19):
- `tests/data/dossierStateProseProjection.contract.test.js`: 2 of 79
- `tests/generators/pipelinePinnedChoosers.test.js`: 2 of 7
- `tests/generators/powerEconomyFreshness.test.js`: 1 of 10
- `tests/property/espionageDormancyFence.test.js`: 1 of 21
- `tests/property/generatorGoldenMaster.test.js`: 1 of 3
No red seen so far passes on b340f50a0 (CONFIRMED for these five). Which files had finished when it stopped: UNVERIFIED (the live
log lists only red files reliably). Not seen red so far (UNVERIFIED whether they had run): `tests/ui/safetyReaderBytes`, red on both
sides at 9acd8ae1f.

### WHAT I HAVE NOT JUDGED
1. The rest of the wide group at ae67d51a5 (whatever had not run by 06:59 UTC of the 182 consumers, `tests/ui`, `tests/pdf`).
2. The suite beyond `tests/lint`, `tests/build` and the files named above, at ae67d51a5 (the chair's four shards run it).
3. R3-4's mutants at this tip (see above).
4. The chair's dossierStateProseProjection question (OPEN, below).
5. A real browser, the PDF's render, played worlds (as before).

### THE EXACT NEXT STEP
Re-run the wide group at ae67d51a5 from the start, one run through gate-tail with a JSON report:
`sh scripts/gate-tail.sh -n 40 npx vitest run $(cat <the 182 files of tools/run-consumers2.txt>) tests/ui tests/pdf
--reporter=default --reporter=json --outputFile=<out>` in a worktree at ae67d51a5, and run each red file ALONE on b340f50a0
(`tools/classifywatch.sh.txt`, with `LINEWT=` a worktree at b340f50a0). A red that passes on b340f50a0 is the voices': send it by
name. Then the FINAL on ae67d51a5. MY DRAFT VERDICT, NOT GIVEN (UNVERIFIED until the wide group ends): VOICES STANDS IF (1) R3-5,
one case each for the two lines no test holds (the live PDF export forwarding the DM's rites, `generateSettlementPDF.js:307`; the
screen's slot planning with them, `CardVoice.jsx:74`).

### EVERY OPEN QUESTION
1. THE CHAIR's QUESTION: dossierStateProseProjection's +9 (3183 to 3192, against the 3182 pin): OPEN, NOT ANSWERED. What I hold:
   the file is red ALONE on b340f50a0 (2 of 79) and on 45e4e1f93 (2 of 79, 02:19 UTC), and at the join, with the same two titles
   at 9acd8ae1f ("recomputes every pin from the leaves themselves"; "a mechanism that moves without its row moving"): CONFIRMED.
   The wiring census's `totals.variants` is 3,183 at the base 45e4e1f93 and on the voices side 943a984b2, 3,192 on the line
   b340f50a0 and the join: the +9 is the line's side, the voices move none: CONFIRMED (the registers' figures). Whether the
   projection's 3183, 3192 and 3182 are that same quantity, and where its 3182 pin was set: UNVERIFIED (I did not read the failure
   message's numbers).
2. R3-5 (above): the two lines no test holds. OPEN, for the chair (my draft condition).
3. The line's committed writer-reach baseline lags its own tree (1,119 | 679 | 233 | 248 | 541 | 12 against 1,121 | 681 | 234 | 249 |
   543 | 13 measured): CONFIRMED; OPEN for the line's seat (not the voices').
4. The first paint against the line, +2 B raw, -15 gzip, +150 Brotli (budgets red on the line already): CONFIRMED; OPEN for the
   owner's size signing.
5. `phoneChromeFloor.census.test.js`'s R3-7 comment says "files +1 on each" while the three rows' `files` stayed 162, 206, 151:
   whether `files` is asserted (and so whether the comment or the rows are stale): UNVERIFIED; a docs point.

### WHERE THE SCRATCH IS
`/home/user/rv2` (tools3, out, logs) and the worktrees under `/home/user/wt` (jtip2 ae67d51a5, line2 b340f50a0, jpre 943a984b2,
jmut2 ae67d51a5, and the earlier ones): this container's, ephemeral. Every tool is copied here as `tools/*.txt`.

# READER VOICES 4 (this seat resumes READER VOICES 3; the thirteenth chair's reader on the voices join)

Session session_01FbPLbfu7SeGk7TbzLx5EFC, started 07:54 UTC on 2026-11-30 by the chair session_01FbPLbfwr9Z4QGmaBvzwqyi (this
seat's model and effort are the chair's to record: its handoff's section 0 names the readers' seats). Every hour below is from
`date -u` in the command that wrote it. CONFIRMED = I executed it; PLAUSIBLE = I read it. Sections continue the numbering.
THE SUBJECT: the join `lane/survey-voices-join-2026-11-30` at ae67d51a5 against the line `lane/join-2026-11-14` at b340f50a0,
for a landing (the line fast-forwarded to the join). What sections 18 to 19 and "WHAT I HAVE JUDGED ON ae67d51a5" list as
CONFIRMED is not repeated.

## 20. Setup (written 08:12 UTC 2026-11-30; CONFIRMED)
- READ WHOLE: `COMMON-THIRTEENTH.md` and `CHAIR-HANDOFF-THIRTEENTH.md` (chair 59d36fd44); this file, sections 0 to 19 and the
  stop section; `RULINGS-VOICES-ENGINE.md` V-9 and every entry dated 2026-11-30; `docs/OPERATING_STANDARD.md`.
- `npm ci` exit 0; `git fetch --unshallow origin` exit 0; the ledger branch a local ref. The package files are equal at my
  branch, ae67d51a5, b340f50a0, 8b450f0a5 and 45e4e1f93 (`git diff --stat`, empty).
- Worktrees: `/home/user/chair` (the record, 59d36fd44), `/home/user/wt/jtip` (ae67d51a5), `/home/user/wt/line` (b340f50a0),
  `/home/user/wt/oldline` (45e4e1f93, later 8b450f0a5), `node_modules` linked to the main checkout's. Scratch `/home/user/rv4`
  (a link into the session scratchpad). NO `dist` in any of them (the shards' own condition).
- My tools are beside the predecessor's as `tools/rv4-*.txt`; small data as `rv4-data/*`.

## 21. STEP 1: THE CHAIR's READING OF THE EIGHT SHARDS: VERIFIED (written 08:12 UTC; CONFIRMED unless marked)
THE EIGHT BRANCHES (`lane/shard-landvoices-{1..4}of4-2026-11-27` at 83a3303cf, ddb2550d6, aaaf01576, 234837f41;
`lane/shard-landsurvey2-{1..4}of4-2026-11-27` at f2c292c51, b52578d30, c6c6afe7e, 9c162f825), each `summary.json`:
| label, commit | shard | files | tests | passed | failed | skipped | suite errors | exit |
|---|---|---|---|---|---|---|---|---|
| LANDSURVEY2, 50dacb283 | 1 / 2 / 3 / 4 | 968 / 967 / 967 / 967 | 10,248 / 10,945 / 10,945 / 12,137 | 10,199 / 10,926 / 10,905 / 12,051 | 12 / 4 / 26 / 18 | 37 / 15 / 14 / 68 | 0 each | 1 each |
| LANDVOICES, ae67d51a5 | 1 / 2 / 3 / 4 | 973 / 973 / 973 / 972 | 10,265 / 10,992 / 11,087 / 12,165 | 10,216 / 10,973 / 11,045 / 12,079 | 12 / 4 / 26 / 18 | 37 / 15 / 16 / 68 | 0 each | 1 each |
| sums | | 3,869 against 3,891 | 44,275 against 44,509 | 44,081 against 44,313 | 60 against 60 | 134 against 136 | 0 | |
50dacb283 differs from b340f50a0 by one docs line (`docs/chair/2026-11-17/sixth/LANDINGS-SIXTH.md`, +1).
- THE 60 ARE THE SAME 60. As a sorted set of (file, title, the message's first line cut to 300), LANDVOICES's 60 lines are
  BYTE-EQUAL to LANDSURVEY2's (sha256 5d5b958cad89b4f8 of each sorted list; `rv4-data/LANDVOICES.60.sorted.tsv.txt`), and each
  shard's set equals its counterpart's. Unsorted, the files of shards 1 and 4 differ, by the ORDER of one line each
  (siteCoherenceRatchet; proseComposed): the order the report listed them. 34 distinct files; no suite error on either side.
- AGAINST THE OLDER LIST LAND124 (37cb31dfb): 58 lines equal, exactly two messages differ, the two the twelfth chair saw:
  dossierStateProseProjection "expected 3183 to be 3182" against "expected 3192 to be 3182", and safetyReaderBytes
  "[ …(3174) ]" against "[ …(3172) ]". LANDSURVEY2 already holds 3192 and 3172.
- A LIMIT OF THAT COMPARISON, said plainly: a message cut to 300, or one vitest prints as "[ …(N) ]", compares the COUNT and
  not the contents. So equal lists do not by themselves show that a red test fails on the same CONTENTS on both trees (a
  voices move inside a test the line already reds would hide there). For the two moved messages I compared the contents
  (below). For the other 58: section 25.
- THE TWO FILES, EACH RUN BY ME ON BOTH TREES (one run a tree, the two files named, through `gate-tail`; 07:59 to 08:04 UTC):
  ae67d51a5 and b340f50a0 each: exit 1; dossierStateProseProjection 77 passed, 2 failed of 79; safetyReaderBytes 1 passed,
  1 failed of 2; the same three titles; "expected 3192 to be 3182", "[ …(5) ]", "[ …(3172) ]" on both.

**WHAT 3192 COUNTS.** `tests/data/dossierStateProseProjection.contract.test.js` :: "MUTANT: a mechanism that moves without its
row moving reds naming the mechanism" ends `expect(META_ROWS.reduce((n, r) => n + r.meta.variantCount, 0)).toBe(pinned)`:
3192 is the LIVE sum of `poolMeta.variantCount` over the 861 pools of the six generated state-prose leaves
(`src/data/dossierStateProse/*.generated.js`: economy 527, power 325, defense 720, warFaith 455, stressors 396, general 769);
3182 is pin 0 of the row `variant-count-per-pool` of `docs/content/prose-shift-register.json` (last re-taken 2026-11-23,
eee231071, "3185 -> 3182"). THE LIST OF 5 ("⭐ recomputes every pin from the leaves themselves") is that row's two pins
(the sum; the per-pool digest), `face-count-per-variant` pins 0 and 2 (the sum 3182 against 3192; the digest) and `vids` pin 0
(the digest): the five pins every earlier variant move re-took together ("the shift register's five pins re-pinned (its
_pinIdiom)"). The five strings are BYTE-EQUAL at ae67d51a5 and b340f50a0 (`rv4-data/drift5.join-and-line.txt`).
- WHOSE SIDE MOVED IT: THE LINE's, ALL OF IT. The sum by commit (each leaf's own header count, and `tools/rv4-poolcounts.mjs`
  importing the leaves of three worktrees): 3182 at eee231071; 3183 from 2a4271dac (2026-11-26, merge(119), C4-SECOND-LINE,
  +1); 3183 at the voices' base 003fd3b07, at 37cb31dfb (LAND124's commit), at 45e4e1f93 and on the voices' side 943a984b2;
  3189 from 4c0d73d1c (survey S-B2, "six new lines say the debt"), 3191 from 4ff4979d7 (survey S-D U2, "the WEALTHY tile's
  two fill lines"), 3192 from 62d17b9cc (the merge of SURVEY-FINAL: Very Safe v8); 3192 at 50dacb283, b340f50a0 and ae67d51a5.
- WHICH POOLS GAIN THE +9 (45e4e1f93 to b340f50a0; every old vid kept in place, the new ones appended): DS-ECO-1
  `COMBINATION C3: the middle rungs` 3 to 5; DS-ECO-8 `MODERATE` 4 to 5, `COMFORTABLE` 4 to 6, `WEALTHY` 3 to 5; DS-DEF-2
  `Economic Survival: STRONG` 13 to 14; DS-DEF-3 `Very Safe` 7 to 8. Economy +7, defence +2. No pool added or removed (861);
  no pool re-worded with its count unchanged.
- THE VOICES MOVE NONE OF IT: every pool's count, vids and texts at the join equal the line's (861 of 861, one JSON compare);
  `git diff --stat b340f50a0 ae67d51a5` and `45e4e1f93 943a984b2` over the six leaves, the two annexes, the register, the
  projector and `scripts/lib` are empty.
- THE PREDECESSOR's OPEN QUESTION 1, ANSWERED: the wiring census's `totals.variants` IS this quantity. Each of its 861 rows'
  `variants` equals that pool's `poolMeta.variantCount` (861 of 861), sum 3,192. So the wiring census was moved by its own door
  on the line (3,183 to 3,192) and re-taken at the join (34854b723), and the SHIFT REGISTER was not.
- IS A REGISTER OWED A MOVE BY ITS OWN DOOR: YES, ONE, AND BY THE LINE, NOT BY THE VOICES. The shift register's five pins are
  owed their re-take (its `_pinIdiom`, one `chore(registers)` commit, the row's note naming what moved) for +10 variants: point
  119's +1 and the survey's +9. The row's own text asks for it "IN THE SAME COMMIT". The debt was on the line before the
  voices' base and is byte-equal on the join; the voices' landing neither adds to it nor can pay it. It is the line's seat's
  (the survey's) to do, in its own commit, whenever the chair orders it.

**WHAT 3172 COUNTS.** `tests/ui/safetyReaderBytes.test.jsx` :: "each town's every reader surface hashes as pinned": 300 towns
(`hxd-<size>-<i>`, 50 a size) by 11 reader surfaces (the Overview and Defense tabs as the gallery, the reveal share and the
player share read them; the print view model with no DM view, its cover, overview and defence text; the Foundry journal's
pages) = 3,300 hashes; 3172 is the number that differ from the record `tests/ui/safetyReaderBytes.base.json` (its door
`SAFETY_READER_BYTES_RECORD=1`; last re-taken 2026-11-20, e6d7db124). The test prints "READER BYTES: 300 towns, 3300 reader
surfaces hashed, 3172 moved" on both trees. The 128 unmoved: pdf.defense 40, defense.gallery 32, defense.revealShare 32,
pdf.overview 22, overview.gallery 1, overview.revealShare 1.
- THE JOIN's LIST IS THE LINE's: the 3,172 names, in order, byte-equal (sha256 d1d45f7b655f8748 of each list).
- STRONGER, AND NEW: EVERY ONE OF THE 3,300 HASHES AT THE JOIN EQUALS THE LINE's (`tools/rv4-mkreaderprobe.mjs`: an untracked
  probe made from each tree's own test file, its imports, `readerHashes` and `beforeAll` word for word, writing `now` to
  scratch; removed after; both worktrees clean). So on these 300 towns the voices change no byte of any reader, share,
  print-without-DM or Foundry surface the test reads.
- WHOSE SIDE MOVED 3174 TO 3172: the line's (the join equals the line hash for hash). Which landing of the line: section 24.
- IS A REGISTER OWED A MOVE BY ITS OWN DOOR: the record `safetyReaderBytes.base.json` is stale against the line on 3,172 of
  3,300 surfaces (3,139 already at the voices' base 003fd3b07, section 18's table). It is a reference record, the chair's or
  the owner's to re-take by its door on the line; nothing of it is the voices', and the join does not touch the file or the test.

## 22. STEP 3: R3-4 AT ae67d51a5 (written 08:12 UTC; CONFIRMED by `git diff --stat 9acd8ae1f ae67d51a5`)
- ITS TEST FILES ARE UNCHANGED: `tests/domain/voices/voicePlan.test.js` and `tests/components/powerStrata.test.jsx`, empty
  diff. (Of the voices' and Power-tab test files only CardVoice.test.jsx, voicesShareSilent.test.jsx and cardVoicePdf.test.jsx
  changed: R3-8's byline.) By the chair's rule no re-run is owed.
- ITS SOURCE: `src/domain/voices`, `src/data/voices`, `PowerStrata.jsx`, `powerStrata.js`, `rulingPowerCoup.js` unchanged.
  ONE FILE OF ITS CLOSURE MOVED, the line's own: `src/domain/people/seatKeeper.js` (544c94545, point 124c K10: `seatKeeperLineOf`
  names the keeper through `nameHoldsRole`); `isSeatVacant`, the function (14) and the sixth case read, is untouched (READ, the
  diff's two hunks). `tests/helpers/calmFactsDouble.js` (+8, the survey's) is imported by no voices test.
- Both files pass alone at ae67d51a5 (voicePlan 123 of 123, powerStrata 13 of 13, my run of 08:09 UTC). R3-4 STANDS AS JUDGED
  AT 9acd8ae1f: five cases each red under its mutant, the sixth's precondition red, its own mutant the fifteenth equivalent as
  the chair ruled at 00:11 UTC. (PLAUSIBLE for the mutants at this tip, by the unchanged files; CONFIRMED at 9acd8ae1f.)

## 23. STEP 2: THE FOUR SHARDS COVER THE STOPPED WIDE GROUP; IT IS NOT RE-RUN (written 08:47 UTC 2026-11-30; CONFIRMED unless marked)
THE DECISION: YES. The stopped wide group (182 consumer files of `tools/run-consumers2.txt`, `tests/ui`, `tests/pdf`: 445
distinct files) is a subset of what LANDVOICES ran on the SAME commit, and nothing in the shards' records puts a shard in
doubt. The reasons, each by my own run:
- THE SHARDS ARE THE WHOLE TREE. The shard seats ran `npx vitest run --shard=k/4` (their prompt, `shards/prompts/LANDVOICES-3.txt`,
  read). vitest 4.1.8's split (`node_modules/vitest/dist/chunks/coverage.DM_a_rWm.js :: BaseSequencer.shard`, read): the
  sha1 of each file's path below the root, sorted, cut into four contiguous ranges, the remainder to the first shards. The
  tree's test files by vitest's own glob (`npx vitest list --filesOnly`): 3,891 at ae67d51a5, 3,869 at b340f50a0; cut by that
  rule (`tools/rv4-shardsplit.mjs`): 973 / 973 / 973 / 972 and 968 / 967 / 967 / 967, the eight `files` figures exactly.
- MY SPLIT IS THE SHARDS' SPLIT: every one of the 60 failing lines of each label names a file that sits in the shard I
  compute for it (60 of 60, both labels; failing files a shard 6 / 3 / 13 / 12 on both).
- NO SUITE ERROR in any of the eight; each exit 1 with failed tests only; the 445 files of the wide group are all among the
  3,891 (0 missing), spread 49 / 40 / 49 / 44 (consumers) and 61 / 80 / 60 / 62 (`tests/ui` 181, `tests/pdf` 82).
- THE DIFFERENCES BETWEEN THE TWO LABELS, EXPLAINED TO THE LAST TEST:
  FILES +22: the join holds 22 test files the line does not (the voices' own, `rv4-data/added-22.txt`), and the line none the
  join lacks. Four files common to both sit in another shard on the join because the 22 moved the cut points
  (`rv4-data/shard-moved-4.txt`: two from shard 1 to 2, two from 3 to 4).
  TESTS +234, by my own counts (the 22 new, the 4 modified and the 4 moved files run on the join, the 8 on the line, one run a
  tree through `gate-tail`, exit 0 each, 320 and 88 tests; `rv4-data/count.*.tsv.txt`):
  | shard | reported (tests, passed, skipped) | measured | made of |
  |---|---|---|---|
  | 1 | +17, +17, 0 | +17 | 7 new files 28; 2 files moved out 11 |
  | 2 | +47, +47, 0 | +47 | 4 new files 30; 2 moved in 11; powerStrata 8 to 13; fontGlyphCoverage 61 to 62 |
  | 3 | +142, +140, +2 | +142 | 8 new files 153 (2 of them skipped); 2 moved out 11 |
  | 4 | +28, +28, 0 | +28 | 3 new files 11; 2 moved in 11; presumptionClasses 16 to 17; stablePickIds 33 to 37; componentModulesLoad 510 to 511 |
  So 222 in the 22 new files, 10 in three modified files, and TWO IN FILES THE JOIN DID NOT CHANGE, each a test that file
  generates per source file: `tests/pdf/fontGlyphCoverage.test.js` "src/pdf/primitives/CardVoice.jsx renders no non-embeddable
  codepoint" and `tests/smoke/componentModulesLoad.test.jsx` "loads ../../src/components/primitives/CardVoice.jsx". Found by a
  collect-only listing (`npx vitest list`, no test run) of the 387 unchanged files of shards 2 and 4 whose titles are generated
  (an `.each`, a template or a variable title; `tests/ops` left out), on both trees: 8,322 against 8,320 tests; the other 383
  files list the same titles on both. Both new tests pass (the shards' `passed`).
  SKIPPED +2: `tests/build/voicesLinesChunk.test.js`, 1 passed and 2 skipped with no `dist` (my run); with `VERIFY_DIST=1` on the
  join's own build the predecessor ran it 3 of 3.
  FAILED 0: section 21.
- WHAT THE SHARDS DO NOT HOLD, said plainly: (a) they ran with no build, so the dist-gated tests of `tests/build` skip there;
  those the predecessor ran on each tree's own build at ae67d51a5 (72 against 69 files, the same 13 red). (b) The shards'
  per-file results are not on record (each `result.json` stayed in its container). A file that did not run is excluded BY
  COUNT: the file totals equal the tree's own list on both trees and the test totals reconcile exactly, shard by shard. (c) A
  full collect-only listing of either tree would take about an hour (started, stopped at ten minutes); the targeted one above
  closed the count.

## 24. WHICH LANDING OF THE LINE TOOK 3174 TO 3172: THE SURVEY's (written 08:35 UTC 2026-11-30; CONFIRMED)
The same probe (section 21) at four commits, the 3,300 hashes of each written to scratch and compared:
| commit | surfaces differing from the pinned record | hashes changed since the row above |
|---|---|---|
| 45e4e1f93 (the old line) | 3,174 | |
| 8b450f0a5 (point 124c landed) | 3,174 (the same set) | 1: one town's `foundry` |
| b340f50a0 (the survey landed) | 3,172 | 109: defense.gallery 34, defense.revealShare 34, defense.playerShare 41 |
| ae67d51a5 (the join) | 3,172 (the same set) | 0 |
The two surfaces that left the list at the survey are `hxd-village-1 defense.gallery` and `hxd-village-1 defense.revealShare`:
the survey's change to the Defense tab's reader text returned them to the bytes recorded on 2026-11-20. So the chair's
"the survey's landing moved them" holds for BOTH messages by execution: the +9 variants are survey commits (section 21) and
the two surfaces moved between 8b450f0a5 and b340f50a0. The voices: 0 of 3,300.

## 25. THE 60 RED TESTS: THEIR WHOLE MESSAGES, THE JOIN AGAINST THE LINE (begun 10:12 UTC 2026-11-30; CONFIRMED where a figure is given)
Section 21's limit: the shards' lists compare the first 300 characters of a first line. To see whether any red test fails on
OTHER CONTENTS at the join (a voices move hidden inside a test the line already reds), the 34 red files were run by me on each
tree with the default reporter's whole log kept, each failing test's block cut out, the worktree's path replaced, and the two
texts compared (`tools/rv4-failblocks.mjs.txt`).
- THE JOIN, ae67d51a5, the 34 files in one run (09:11 to 09:34 UTC, 3 workers; other runs of mine beside it): exit 1; 556 tests,
  496 passed, 60 failed. THE 60 ARE THE SHARDS' 60, file and title, and all 60 first lines equal LANDVOICES's (0 extra, 0
  missing): the four cloud shards' result is reproduced in this container. 1,248,876 characters of failing blocks.
- THE LINE, b340f50a0: my first run of the 34 was cut by the harness's thirty-minute limit on a background task before it
  ended (it left no report; said plainly). Compared whole so far: dossierStateProseProjection 2 and safetyReaderBytes 1
  (section 21: 3 of 3 identical, 116,632 characters), and lint's three files, 4 blocks (section 33: 4 of 4 identical). The
  other 29 files, 53 tests: a second run on the line, the result below.
- THE OTHER 29 FILES ON THE LINE (10:11 to 10:32 UTC; written 10:32 UTC): exit 1; 361 tests, 308 passed, 53 failed, the same 53
  titles; THE 53 BLOCKS, WHOLE, ARE IDENTICAL TO THE JOIN's (53 of 53; 1,127,232 characters on each side).
- SO ALL 60: EVERY RED TEST OF THE JOIN FAILS WITH THE SAME WHOLE MESSAGE AS ON THE LINE (3 + 4 + 53; 1,248,876 characters
  equal in total), the golden hashes, the corpus rows, the bundle hashes and the 3,172 names among them. No voices move hides
  inside a test the line already reds. The chair's reading holds at the level of contents, not only of the first 300
  characters. (A limit that stays: an assertion that prints only a count, "[ …(6) ]", is compared by the diff lines vitest
  prints under it, which these logs hold in full.)

## 26. STEP 4: WHAT ELSE A LANDING NEEDS: THE JOIN's TIP HAS NO CI RUN; THE BROWSER JOB, RUN HERE, IS GREEN (written 08:52 UTC 2026-11-30)
- THE GAP (CONFIRMED, `gh api …/commits/<sha>/check-runs`): b340f50a0 carries 25 check runs (run 46354710631: validation, type
  ratchets, lint, Chromium end-to-end, browser performance and the Deno tests GREEN; build and dist, the test ratchet, the
  coverage floors and the golden master under tr_TR RED, the line's classes); ae67d51a5 carries ONE, Cloudflare Pages.
  `.github/workflows/ci.yml` (read) runs on a push to `master` and `claude/**` and on a pull request to master; a `lane/**`
  branch triggers nothing. The line's run exists because it is pull request #75's head. So until the line is fast-forwarded
  NOTHING of CI runs on the join's tree, and the four shards run vitest alone: the browser job, the Deno tests, the validation
  job, the locale job, the floors and the performance job were unread on the voices before a landing. The voices change the
  owner's page on six tabs, the session sheet and the exporter, so the browser job is the one I ran.
- CHROMIUM END-TO-END AT ae67d51a5, RUN BY ME (08:46:57 to 08:51:55 UTC; `/home/user/wt/je2e`; the tree's own
  `playwright.config.js`, specs, three dev servers and timeouts, through an UNTRACKED wrapper,
  `tools/rv4-playwright.rv4.config.js.txt`: the `chromium` project alone, the container's Chromium launched by its path, no
  video, no trace): exit 0; expected 144, skipped 8, unexpected 0, flaky 0 (Playwright's own JSON). Among the 144:
  `flow-d-export` "generate → save → export triggers a .pdf download of non-trivial size" (the merged exporter, in a real
  browser), `flow-a` 13, `phone-horizontal-overflow` 54, `pinned-footer` 21, `visual-polish` 7. The 8 skipped are skipped by
  their own guards on this project (four WebKit phone cases, two "live" checkout cases, the landing capture, the phone
  pointer audit). The join changes no file under `e2e`, no Playwright config and no workflow (`git diff --stat`, empty), so
  the line's run counted the same 152.
  ITS LIMITS, said plainly: (a) the container's Chromium is 158.0.8127.36 and the project pins Playwright 1.60.0's 148 (its
  revision 1223 is not installed here and `playwright install` is not mine to run): CONFIRMED on this browser, PLAUSIBLE for
  CI's image. (b) WebKit is not installed, so the `mobile-safari` pointer audit did not run; the slot adds no control
  (`CardVoice.jsx` read whole: one `div` of text, no button, no link). (c) No spec asserts a quote: the run shows nothing ELSE
  broke in a browser; a direct look at the quotes in a browser is section 28.
- THE VALIDATION JOB's ELEVEN SCRIPTS AT ae67d51a5 (`npm run validate:<name>`, each alone, 08:52 UTC): exit 0 each
  (hazard-registry, premortem, packets 257 valid, data, custom-content-manifest, migration-head, edge, map, tuning-bands
  "9 ratified soak bands, all valid", foundry-module, mcp-server). Its two `npm audit` steps not run (the package files are the
  line's, byte-equal).
- THE DENO TESTS: not run (no `deno` here). The join touches nothing under `supabase` or `api` (`git diff --stat`, empty), and
  the predecessor found no edge bundle's recorded inputs name a voices file: the line's green stands (PLAUSIBLE).
- THE LOCALE JOB (red on the line): the voices' added source holds no `localeCompare`, `toLocale*`, `Intl`, `Date` or
  `Math.random` (one code-unit `.sort()` of catalogue ids; `toLowerCase` on a catalogue name): READ by grep of the added lines.
  Their tests under the job's own locale and zone: section 28.

## 27. THE INTERIM, AS SENT TO THE CHAIR (delivered 08:53 UTC 2026-11-30 by `date -u`; its own first line says 08:54, one minute ahead of the clock: corrected here)
> READER VOICES 4 INTERIM on the join ae67d51a5 against the line b340f50a0. Notes: lane/reader-voices-3-2026-11-29 at e75839d52,
> sections 20 to 26; STATE.md beside it. NOTHING NEW STANDS AGAINST THE VOICES. R3-5 is still their one open condition.
> (1) Your reading of the shards holds: LANDVOICES's 60 = LANDSURVEY2's 60, the sorted lists byte-equal (unsorted, shards 1 and 4
> differ by one line's ORDER). (1) 3192 = live state-prose variants against the shift register's pin 3182: +1 point 119
> (2a4271dac), +9 survey lines in six pools; voices 0; the five drift strings byte-equal on both trees. (1) 3172 = reader
> surfaces of 3,300 off the record of 2026-11-20: all 3,300 hashes join = line; the survey took 3174 to 3172. (2) The shards
> cover my stopped wide group; not re-run: the split reproduced (60 of 60), files +22, tests +234, skipped +2 explained to the
> last test. (3) R3-4: no re-run owed. (4) The join's tip has NO CI run (25 check runs on b340f50a0, 1 on ae67d51a5). (4) Chromium
> end-to-end at ae67d51a5, run here: 144 passed, 8 skipped, 0 failed; the validation job's 11 scripts exit 0 (Chromium 158, CI
> pins 148; no WebKit here). OWED BY THE LINE's OWN DOORS, NOT THE VOICES': the shift register's five pins (+10 variants); the
> reader-bytes record (3,172 stale). FOR YOU TO RULE: nothing blocks. One limit of the shard comparison: a message cut at 300
> characters, or printed "[ …(N) ]", compares counts, not contents; the 34 red files are being run on both trees and their whole
> messages compared. Also running: the quotes seen in a real browser; the voices' tests under tr_TR. Outside the voices: the
> handoff's section 0 seats readers on a model family the standard's amendment of 2026-11-18 excludes; the owner's words of
> today can carry that, but the standard's text does not yet say so.
(The message's table is given here as running text; its figures are the sections' own.)

## 28. THE QUOTES IN A REAL BROWSER, AND UNDER THE LOCALE JOB's LOCALE (written 09:12 UTC 2026-11-30; CONFIRMED)
Neither was ever checked (the earlier finals' "NOT CHECKED: a real browser").
- A REAL BROWSER (`tools/rv4-voices.probe.spec.js.txt`: an untracked spec in `/home/user/wt/je2e/e2e`, run through the same
  wrapper as section 26; the join's own dev server in its `e2e` mode; Chromium 158; 09:10 to 09:11 UTC; exit 0, 2 passed):
  a town generated as the anonymous hero generates one (`flow-a`'s own steps), each of the dossier's 8 groups and their
  sub-tabs clicked (39 a width), every visible `card-voice` read.
  | | 1280 px (Ráðland, a town, in a crisis) | 375 px (Aristochori, a town) |
  |---|---|---|
  | quotes shown | 7: Institutions 2, Power 2, NPCs 3 | 4: Institutions 2, Power 1, History 1 |
  | the quote and its byline | italic 11 px; byline 10 px, on its own line, "Name, role", no dash | italic 14 px; byline 12 px (the phone floor) |
  | a slot past the right edge; the page scrolling sideways | 0; no | 0; no (slots 287 to 323 px wide) |
  | console errors and page errors | 0 | 0 |
  | the liar | the Mills card: “Prices here are fair because the stock is bought fair.” Eivor Eindriðason, the miller, with the DM line "In truth, some of the stock is stolen or smuggled and sold on through the house." | none on this town |
  The nine voices modules load when the dossier mounts (the dev server serves each file; the built chunk's laziness is the dist
  tests' and stays the predecessor's CONFIRMED). The words, as printed: “Petitioners learn not to complain where they can be
  overheard.” (Dag Magnusson, the magistrate); “Not everyone on our side wants to say so openly.” (the master weaver);
  “Weddings here bring everyone out, even the grumblers.” (Irene Doukas, the dean); “People wait longer and pay more for the
  same things.” (the granary reeve). A READING, not a finding: “Folk here count themselves lucky to still have the work.”
  printed twice in two towns, once signed by an abbot on the Monastery's card (`SAID.inst.any-crisisunmarked.8`): true of a
  house in a crisis, plain of a monastery; for the writers' list with READER VOICES 2's item 16.
  LIMIT: two towns, one browser, the anonymous owner's page; the shared page and the player view are held by the tests
  (voicesShareSilent, voicesVeil) and by section 21's 3,300 hashes, not by this look.
- THE LOCALE JOB's ENVIRONMENT (`LANG=tr_TR.UTF-8 LC_ALL=tr_TR.UTF-8 TZ=Pacific/Chatham`, the job's own three variables; node
  then reports locale tr-TR and zone Pacific/Chatham, and `localeCompare` orders "cçıiz" where en-US orders "cçiız"): the
  voices' 19 test files outside `tests/build` and `powerStrata.test.jsx`, one run through `gate-tail` at ae67d51a5 (09:07 to
  09:08 UTC): exit 0, 226 of 226. The plan's pinned quotes and speakers do not move with the locale or the zone. (The CI job
  itself runs a fixed list of golden suites, the line's own red; no voices file is on it.)

## 29. FINDING R4-1: R3-5 IS FIVE LINES, NOT TWO (sent to the chair at 09:00 UTC 2026-11-30; written 09:06 UTC; CONFIRMED)
V-4 (F), "ONE PLAN ON EVERY SURFACE", as the chair narrowed it at R3-6 (2) ("SettlementDetail, ExportDraftButton and SessionMode
keep their threading"): the DM's own rites (the store's `customContent.traditions`) reach the plan by SEVEN lines of source.
Each planted alone at ae67d51a5 (`/home/user/wt/jmut`, restored by git after each; `tools/rv4-mutants.py.txt`, the set
`rv4-data/mutset.thread.json.txt`), against every test file that names the slot, the exporter, ExportDraftButton, or
SettlementDetail with an export, and the voices' own: 50 files, 541 tests (`rv4-data/threadtests-50.txt`; 08:55 to 09:06 UTC):
| the rites dropped at | `path :: symbol` | verdict |
|---|---|---|
| the screen's PROVIDER (`customTraditions: voicesCustomTraditions` to `null`) | `src/components/OutputContainer.jsx :: voicesAudience` | SURVIVES, 0 of 541: NEW |
| the saved town's export call | `src/components/SettlementDetail.jsx :: runExport` (the PDF branch `handlePdfExport` calls) | SURVIVES, 0 of 541: NEW |
| the draft's export call | `src/components/generate/ExportDraftButton.jsx :: handleExport` | SURVIVES, 0 of 541: NEW |
| the slot | `src/components/primitives/CardVoice.jsx :: CardVoice` | SURVIVES, 0 of 541 (R3-5) |
| the exporter's hand-off | `src/utils/generateSettlementPDF.js :: generateSettlementPDF` | SURVIVES, 0 of 541 (R3-5) |
| the PDF's plan | `src/domain/voices/voicePlan.js :: printedQuotesOf` | RED, 2 (cardVoicePdf's V-4 (F) case; frozenExportNoLiveRites) |
| the session | `src/components/session/SessionMode.jsx :: sessionVoices` | RED, 1 (cardVoiceSessionPlan) |
My runner gives the predecessor's four verdicts again (two survive, two red; section 18, `mutants3g`), and three more
survivors. No red is a timeout (each failing title read: its rule's own case).
- WHY THEY SURVIVE (READ): the only tests that put a rite in the store beside the voices or an export are cardVoiceSession,
  cardVoiceSessionPlan, cardVoicePdf (which calls `printedQuotesOf` itself, not the exporter) and frozenExportNoLiveRites (the
  FROZEN card). `tests/ui/settlementDetailPdfThreading.test.jsx` pins the campaign and faith options and names no rite;
  `tests/components/exportDraftButton.test.jsx` none; no test mounts `OutputContainer` with a rite in the store and reads a quote.
- NOT A SOURCE FAULT: the build threads all five (each line read). A test gap of R3-5's own class: a later edit could drop any
  of the five and every gate would stay green, and then a DM's authored rite would speak on one surface and not on another.
- NO EARLIER RULING DECIDES IT (`RULINGS-VOICES-ENGINE.md` and this file searched for the three sites: only R3-6 (2), which
  names the two export surfaces as keeping their threading).
- WHAT I ASKED THE CHAIR TO RULE: whether the delta owes five cases or R3-5's two as filed with the three named for the
  prerelease list. My proposed condition: each of the five red under its mutant. Cases through the real surfaces would hold
  all five (OutputContainer mounted with a rite in the store, the rite's own card speaking: C dp-city-4 is the town where it
  does; each export button clicked with a rite in the store, the option bag pinned); two unit cases would leave three open.
  I plant all five on the builder's tip either way.

## 30. OLD SAVED TOWNS: THE PLANNER NEVER THROWS ON THEM, AND THEY GAIN ALMOST NO QUOTE (written 09:13 UTC 2026-11-30; CONFIRMED; a reading, not a condition)
`voicePlan.js`'s head says "VIEW TIME, NOTHING STORED: … a saved town gains its quotes". The repository's own saved towns
(`tests/fixtures/legacy-saves`: 3 saves of April 2026, 66 of the people car's first version, 2026-11-07, eleven a size), each
normalized as a loaded save is (`normalizeSettlement`) and planned for the owner at ae67d51a5 (`tools/rv4-legacyprobe.mjs.txt`,
plain node, no test run):
| | the 3 of April | the 66 of 2026-11-07 |
|---|---|---|
| the planner throws | 0 | 0 |
| people; lawful speakers | 3; 0 (none holds an id) | 664; 33 |
| cards; quotes | 19; 0 | 3,540; 33 (0 or 1 a town; 1 the liar's) |
| a signer absent from the record, or not lawful | 0 | 0 |
| the exporter's map differs from the plan less the liar | 0 | 0 |
| a reader's plan holds a quote | 0 | 0 |
- SO THE OWNER's PAGE AND THE EXPORT DO NOT BREAK ON AN OLD SAVE (no throw on 69 records of two old shapes), and no quote is
  signed by anyone the record does not hold.
- WHY SO FEW (READ, `cardPowers.js :: isHousePublic`): a speaker's house must be stamped public on the person's own card
  (`veiled: false`); a person with no such record ("a pre-car card, a DM's person", the function's own words) is `none` and
  fail-closed. 631 of the 664 people are `silent:not-lawful`. A born town of C or V holds about five quotes; these hold half
  of one. It follows too that A PERSON THE DM ADDS BY HAND NEVER SIGNS A QUOTE.
- NOT A CONDITION: the estate keeps no preserved data before launch (the operating standard's rule 38), and the fail-closed
  veil is the ruled design (VOICES-CARDS' D). FOR THE CHAIR's LIST: the head's sentence is true of towns born since the houses
  were stamped, and nearly empty of older saves; if the owner expects quotes on the towns he has already saved, they will be
  sparse there.

## 31. THE LINES THAT KEEP THE QUOTES FROM EVERY READER: EACH HELD (written 09:29 UTC 2026-11-30; CONFIRMED)
Ruling 12 (E28): "the shared page shows no quote … A TEST HOLDS IT, with a plant". The lines that decide it, each planted
alone at ae67d51a5 against the nine test files that name the slot or the share (40 tests), 09:15 to 09:19 UTC
(`rv4-data/mutset.aud.json.txt`, `mut.aud.ae67d51a5.tsv.txt`):
| mutant | `path :: symbol` | verdict |
|---|---|---|
| the provider gives every page the owner's audience | `OutputContainer.jsx :: voicesAudience` | RED, 4: voicesShareSilent's three shared pages and its player view |
| the provider ignores the player view | the same | RED, 1: "the player view inside the owner's app: no quote" |
| the provider ignores the PUBLIC page (`!publicDossier` dropped) | the same | SURVIVES the nine files; RED against the 64 files that name `OutputContainer` or `PublicDossierView` (1,107 tests) |
| the context's default is the owner | `CardVoice.jsx :: VoicesAudienceContext` | RED, 1: CardVoice's fail-closed case |
| the slot plans as the owner whatever its audience | `CardVoice.jsx :: CardVoice` | SURVIVES: EQUIVALENT (the slot returns before the plan unless its audience is the owner's; read) |
- THE THIRD, READ CLOSELY. `PublicDossierView.jsx` mounts a share as `<OutputContainer … readOnly playerView={!shareDm} />`: a
  share with the DM's content revealed is read-only and NOT a player view, and only `!publicDossier` keeps the quotes (and the
  liar's DM line) off it. `voicesShareSilent.test.jsx` (read whole) mounts every shared page WITH `playerView`, so the rule's own
  test never meets that page. What reds the mutant is `tests/components/dossierPhoneFloorAllViews.test.jsx`, twice, by a LINE
  COUNT (its read-only view's "Systems/Power" prose 32 to 35, "World/History" 16 to 18, against MOBILE_BASELINE and
  DESKTOP_BASELINE): run alone, green clean and red under the mutant (09:27 to 09:28 UTC), so a true kill and no timeout.
  (The wide run's third red, safetyReaderBytes, is the line's own, red unmutated.)
- SO THE RULE IS HELD, AND I FILE NO FINDING. A NOTE FOR THE CHAIR: the kill is a census baseline whose own door is "re-measure,
  re-record in the same car, and name the cause"; one more row in `voicesShareSilent` (`readOnly` with no `playerView`, the
  share that reveals the DM's content) would hold ruling 12 by name on the one shared page it does not yet mount. The
  predecessor's page harness found no voice element on that page on 60 rendered towns (section 5): the build is right.

## 32. THE PDF, EXPORTED IN A REAL BROWSER, PRINTS THE SCREEN's QUOTES (written 09:36 UTC 2026-11-30; CONFIRMED on one town)
"The PDF's render" stood NOT CHECKED in every final so far (the print twin's tests read the document's elements; the sixty-town
case reads the map handed to the worker). `tools/rv4-mkpdfprobe.mjs.txt` writes an untracked spec from the tree's own
`e2e/flow-d-export.spec.js` (its mock staff sign-in and helpers word for word): a village is generated and saved, its saved
dossier's 44 tabs are walked for the quotes the SCREEN shows, then the page's own Export button is clicked and the download
kept (09:35 to 09:36 UTC; Chromium 158; exit 0; no console error).
- THE FILE: `qasrtappa_dossier.pdf`, 231,412 B, 25 pages, producer "SettlementForge (react-pdf)", the "Draft Brief" variant
  (the sheet's default for a draft; it also offers Canon Dossier, Timeline Packet and Campaign State / War Room).
- THE SCREEN (Qasrtappa, a village in a crisis): 6 quotes, Institutions 3 and Power 3, none a liar's.
- THE PDF's TEXT (`pdftotext -layout`): exactly 6 opening and 6 closing quotation marks, and each of the screen's 6 quotes
  word for word with its byline under it: “Folk here count themselves lucky to still have the work.” Arif al-Kindi, the
  brewster; “The first in each morning share the news of the water.” Maha al-Nuri, the boatwright; “People ask questions now
  that have nothing to do with the work.” Mais al-Amin, the priest (wrapped over two lines of its column); “Anyone who joins
  them seems to get the better jobs.” Asma al-Aziz, the bowyer; “People still help each other, whatever the people in charge
  say.” Khadija ibn Rashid, the sawyer; “People are wondering what all the generosity is for.” Khalid al-Isfahani, the miller.
  "In truth" occurs 0 times.
- SO, END TO END IN A BROWSER: `SettlementDetail`'s export, the exporter, the render and the file carry the plan the screen
  shows, 6 of 6. LIMITS: one town, one variant, no DM's own rite in the store (R3-5 and R4-1 are about that input), no liar
  on this town (the map's "never a liar's line" is the tests' and the predecessor's 60 towns).

## 33. STEP 6: THE DELTA ae67d51a5..e35d9ec12 (VOICES-ENGINE 3; begun 09:40 UTC 2026-11-30; CONFIRMED unless marked)
THE CHAIR's WORDS, read from my queue at 09:37 UTC (two messages had waited there while my turn ran: 08:26 UTC "THE DELTA IS
IN", the tip 184377a9b, R3-5 (a) and (b); 09:01 UTC "RULED, V-R3-5b: FIVE NOW", each of the five red under its mutant before
the landing, (c) to (e) through the real surfaces, tests only, and "also judged right: my R3-6 (2) named two lines as keeping
their threading that no test held"). The join's branch then stood at e35d9ec12 (09:24 UTC): 184377a9b plus the three cases,
their census door and the STATE. I judge e35d9ec12; 184377a9b is its ancestor.
- THE SHAPE: eight commits, eight files. 68e981bc0 the two cases (CardVoice.test.jsx +43, cardVoicePdfSample.test.jsx +39);
  68593275c a comment in phoneChromeFloor.census.test.js (+3, -1); 25527963d the lighting census; 82dda4c04 and 184377a9b the
  STATE; cc6600f5c the three cases (exportDraftButton.test.jsx +44, -1, voicesShareSilent.test.jsx +31,
  settlementDetailPdfThreading.test.jsx +19); 11a95f49d the lighting census; e35d9ec12 the STATE.
- NOTHING IN `src` MOVED, NOR ANYTHING ELSE THAT RUNS: `git diff --quiet ae67d51a5 e35d9ec12 -- src scripts package.json
  package-lock.json vite.config.js e2e .github docs/content` exits 0; outside `tests` the one changed file is the builder's STATE.
- THE SIX TEST FILES' DIFFS, READ WHOLE: every change is an addition but two lines: the census file's comment line (re-worded:
  it now says the three rows' `files` are floors, which answers the predecessor's open question 5) and exportDraftButton's
  import line (widened by `fireEvent`, `waitFor`). No assertion removed, no matcher loosened, no case dropped. exportDraftButton
  gains three file-level mocks (the exporter, analytics, ExportSheet as a bare trigger); its four earlier cases assert the
  button's presence alone and are untouched by them (they pass: below).
  (a) the REAL exporter run on C dp-city-4 with one rite and without: the two maps handed to the document differ and each
  equals the screen's plan with the same inputs. (b) every card's slot of C dp-city-4 mounted under the provider with the rite
  and without: the same two equalities on what the slots show. (c) the real `OutputContainer` of C dp-city-4 walked with one
  rite IN THE STORE: every quote only the plan with the rite gives is printed, none only the plan without it gives. (d), (e) the
  saved town's and the draft's export clicked with a rite in the store: the option bag pinned key for key and its
  `customTraditions` the store's very array (`toBe`). Each case first asserts that the rite moves the plan (its own card
  speaks), so none can pass empty.
- THE ONE REGISTER, BY ITS DOOR, IN ITS OWN COMMITS: `tests/lint/.lighting-census-baseline.json` alone, twice, each commit
  holding that file only: titles 32,440 to 32,442 to 32,444, suiteTitles 9,061 to 9,063 to 9,065, `measuredAtSha` and the note;
  files 3,891, parked 519, credited 3,372 unmoved. (+2, not +3, at the second: voicesShareSilent is a parked file and its
  titles are not credited, as the builder's STATE says; READ.) The census walker alone at e35d9ec12: 34 of 34 (09:38 UTC), so
  the recorded figures are the walker's own measure of the tip. No shrink-only figure rose; no other register is in the diff.
- EACH NEW CASE REDS UNDER ITS MUTANT (written 09:54 UTC; my own seven of section 29, each alone at e35d9ec12 in
  `/home/user/wt/jmut`, restored by git; the same 50 files, now 546 tests; 09:38 to 09:54 UTC; `rv4-data/mut.delta.e35d9ec12.tsv.txt`):
  | the rites dropped at | at ae67d51a5 | at e35d9ec12 | the case that reds it (title read) |
  |---|---|---|---|
  | the screen's provider | SURVIVES | RED, 1 of 546 | (c) voicesShareSilent "C dp-city-4, one custom rite in the store: the walked page prints every quote only the plan WITH the rite gives…": "expected [ Array(1) ] to deeply equal []" |
  | the saved town's export call | SURVIVES | RED, 1 | (d) settlementDetailPdfThreading "a custom rite in the store: the options bag is pinned…": "expected null to be [ { id: 'lantern-night', … } ]" |
  | the draft's export call | SURVIVES | RED, 1 | (e) exportDraftButton, the same title and message |
  | the slot | SURVIVES | RED, 2 | (b) CardVoice "C dp-city-4, every card's slot under the provider…", and (c) again |
  | the exporter's hand-off | SURVIVES | RED, 1 | (a) cardVoicePdfSample "C dp-city-4 with one custom rite: the quotes the real exporter hands the document differ…" |
  | the PDF's plan | RED, 2 | RED, 3 | the earlier two and (a) |
  | the session | RED, 1 | RED, 1 | cardVoiceSessionPlan |
  No red is a timeout: each failing title is its own rule's case and each message its own assertion. V-R3-5b IS MET: the
  five threading lines are each held, (c) to (e) through the real surfaces as ruled.
- THE CHAIR's THIRD WORD (09:38 UTC, read from my queue at 09:54): "JOIN TIP? voices e35d9ec12…"; "judge whether (c) truly
  walks the REAL OutputContainer and whether the parked file's park hides (c) from any gate that should run it".
  (c) WALKS THE REAL ONE (written 09:56 UTC): it imports `src/components/OutputContainer.jsx` itself and mocks only the store,
  supabase, the AI layer and analytics (read); and by execution, the mutant planted in `OutputContainer.jsx :: voicesAudience`
  reds (c) and nothing else, so (c) runs that very line.
  THE PARK HIDES IT FROM NO GATE: "parked" is the lighting census's own word for a file whose titles it will not CREDIT as
  evidence that a marker's test runs (its header: "The conditions are what this walker CREDITS; they are not a census of what
  vitest reads"); voicesShareSilent is refused whole for its looped `it` (the three share markers). The five figures are read
  by the walker, by CI's census job and by `scripts/base-state-capsule.mjs`, none of which chooses what runs (grep of
  `scripts`, `.github`, `package.json`, `vite.config.js`). vitest's own list at the tip holds the file (3,891 files; shard 2
  of 4 by the split of section 23), and it ran in my runs above with (c) in it.
- THE SIX CHANGED FILES AND EVERY FILE THAT NAMES ONE OR READS THE MOVED REGISTER, one run at e35d9ec12 through `gate-tail`
  (09:55 to 09:56 UTC): exit 0, 60 of 60: CardVoice 6, exportDraftButton 5, voicesShareSilent 6, cardVoicePdfSample 2,
  settlementDetailPdfThreading 7, phoneChromeFloor.census 9; publicChromeFloor.census 12, baseStateCapsule 9,
  frozenExportRightsFloor 3, frozenExportNoLiveRites 1.
- `tests/lint` WHOLE AT e35d9ec12 EQUALS THE LINE's THREE (written 10:11 UTC): `sh scripts/gate-tail.sh -n 30 npx vitest run
  tests/lint` in `/home/user/wt/jnew`, the ledger branch a local ref, 09:49:21 to 10:10:38 UTC: exit 1; 3 of 237 files, 4 of
  3,462 tests: proseComposed 1, proseCorpusBytes 2, siteCoherenceRatchet 1. The same three files run alone on b340f50a0
  (10:00 UTC): the four failing blocks, whole, path for path the same text (`tools/rv4-failblocks.mjs.txt`; 4 of 4 equal; they
  equal ae67d51a5's too). The lighting walker, negativeAssertionAnchor, rawColorLiteral and every other file pass.
- MY TEN VARIANTS OF THE FIVE, to see whether the new cases hold more than one spelling of the fault (each alone, the same 50
  files; in progress when this was written, the table completed below): the provider handing an empty list RED; the provider's
  key dropped RED; the slot planning with `null` RED (2); the exporter handing `null` RED; the saved town's export with the key
  dropped RED, with an empty list RED. ONE SURVIVES: THE PROVIDER's MEMO IGNORING A CHANGE OF THE RITES (`voicesCustomTraditions`
  struck from the `useMemo` dependencies): 0 of 546. With it the page would plan rightly at mount and keep the old quotes when
  the DM adds a rite while it stays open. eslint names it as a WARNING only (`react-hooks/exhaustive-deps` is `'warn'`, exit 0,
  no `--max-warnings` in any gate): so no gate would stop that edit. A NOTE, not one of the five: V-R3-5b asks that each line
  hand the rites on, and each does and is held; a re-render case (the store's rites changed after mount, the page re-planned)
  would hold this too. The session's memo: below.

### 33b. THE DELTA's VARIANTS, THE TYPE CHECKS, AND WHETHER THE SHARDS RUN AGAIN (written 10:20 UTC 2026-11-30; CONFIRMED unless marked)
- ALL SEVENTEEN MUTANTS AT e35d9ec12 (`rv4-data/mut.delta.e35d9ec12.tsv.txt`, 09:38 to 10:20 UTC): the seven of the table above
  RED; of my ten variants EIGHT RED (the provider handing an empty list, its key dropped; the slot planning with `null`; the
  exporter handing `null`; each export call with its key dropped, and with an empty list: (d) and (e) red on the bag's keys and
  on the array's identity) and TWO SURVIVE, one fault twice: the provider's memo and the session's memo each IGNORING A CHANGE OF
  THE RITES (the store's value struck from the `useMemo` dependencies; 0 of 546 each). eslint reports both as warnings
  (`react-hooks/exhaustive-deps` is `'warn'` in `eslint.config.js`; exit 0; no gate counts warnings), measured on both files.
  A NOTE FOR THE PRERELEASE LIST, not a condition: each line hands the rites on and is held; what no test holds is that the
  page re-plans when the DM adds a rite while it is open.
- THE TYPE RATCHETS AND eslint ON THE TIP's TREE (`/home/user/wt/jnew`, 10:11 to 10:16 UTC): `typecheck:ratchet` "OK — no type
  regressions (167 error(s), ceiling 167)", exit 0; `typecheck:domain:strict` "no strict-type regressions (1113 errors, ceiling
  1113)", exit 0; `npx eslint src/ tests/ scripts/` exit 0, 0 errors (39 warnings). The builder's STATE says the same three.
- DOES THE DELTA NEED THE FOUR SHARDS AGAIN: NO, AND WHY. (1) Nothing that runs moved: no byte of `src`, `scripts`, the
  package files, `vite.config.js`, `e2e`, `.github` or `docs/content`, so every test file the delta did not touch runs the
  same code on the same data as in LANDVOICES. (2) What moved is six test files and one register. The six, and every file
  that names one of them or reads that register, pass at the tip (60 of 60); the register's own walker passes; `tests/lint`
  whole, where the walkers that read the test tree live, equals the line's three. (3) No helper, fixture or shared module under
  `tests` changed (the eight changed paths are listed above), so no unchanged test file can see the delta. (4) The file list is
  unchanged (3,891 by vitest's own glob at the tip), so the shard cut is the same. What a re-run would add is the same 3,885
  untouched files run again on unchanged code. The chair's reading ("tests and one register only, so the shards on ae67d51a5
  stand") is RIGHT.
- R3-4 AT THE LANDING TIP, NOW BY EXECUTION (written 10:23 UTC; section 22 left its mutants PLAUSIBLE): its five rules and the
  sixth's precondition, each planted alone at e35d9ec12 against voicePlan.test.js, voicesRulesHeld.test.js and
  powerStrata.test.jsx (146 tests; 10:20 to 10:23 UTC; `rv4-data/mut.r34.e35d9ec12.tsv.txt`; the first mutant's text is my own
  spelling of "Contested draws seat-secure", the predecessor's not being in its committed tools): SIX OF SIX RED, each by its
  own case: "a Contested seat draws seat-contested (C dp-town-27; V dp-town-42, a split seat, on both rows)"; "a Critical seat
  counts as doubted, where no legitimacy flag says so (C dp-town-108)"; "C dp-town-42, a Critical seat: the chip reads
  'Critical'"; "C dp-thorp-1, a Contested seat: the chip reads 'Contested'"; "C dp-thorp-0, a Stable seat: the chip reads
  'Uncontested'"; "C dp-hamlet-64 planted vacant: the split seat reads as ONE row, and that row is silent `vacant-seat`".

## 34. THE FINAL (written 10:33 UTC, delivered to the chair at 10:34 UTC 2026-11-30 by `date -u`; its first line "READER VOICES 4 FINAL: VOICES STANDS"; the message is this section's table and lists, shortened): VOICES STANDS, ON e35d9ec12
THE VERDICT: the voices join `lane/survey-voices-join-2026-11-30` at e35d9ec126abd831cb26b8b5c602f2b45f86c795 stands against
the line `lane/join-2026-11-14` at b340f50a0 (both read on origin at 10:33 UTC), for a landing by fast-forward. No condition.
| judged | result | where |
|---|---|---|
| V-R3-5b, the five threading lines, each mutant alone at the tip | 5 of 5 RED, each by its own case (a) to (e); the two older kills RED; 8 of my 10 variants RED | 33, 33b |
| nothing in `src` moved | empty diff over src, scripts, the package files, vite.config.js, e2e, .github, docs/content; six test files, one register, the builder's STATE | 33 |
| the register by its door | the lighting census alone, in two commits of its own; its walker 34 of 34 at the tip | 33 |
| `tests/lint` whole at the tip | exit 1; 3 of 237 files, 4 of 3,462 tests: the line's three, each whole message identical to b340f50a0's | 33 |
| (c) and the park | (c) mounts the real OutputContainer (its mutant reds it); "parked" is the census's crediting, no gate chooses tests by it | 33 |
| the changed files and their readers; the type ratchets; eslint | 60 of 60; 167 of 167; 1,113 of 1,113; 0 errors | 33, 33b |
| R3-4 at the tip | its six mutants RED | 33b |
| the 60 red tests | the line's 60; reproduced by my own run of the 34 files; ALL 60 whole messages identical on the two trees | 21, 25 |
| 3192 and 3172 | the line's (+1 point 119, +9 the survey; the survey took 3174 to 3172); 3,300 of 3,300 reader hashes join = line | 21, 24 |
| the shards | cover the stopped wide group; counts reconciled to the last test; no re-run owed for the delta | 23, 33b |
| a real browser | Chromium end-to-end 144 passed, 0 failed; 11 quotes seen at two widths; a PDF exported there prints the screen's 6 quotes | 26, 28, 32 |
| the locale job's locale and zone | the voices' 226 tests pass | 28 |

### WHAT THE LINE OWES BY ITS OWN DOORS (not the voices', not conditions)
- The shift register's five pins (`docs/content/prose-shift-register.json`, its `_pinIdiom`): +10 variants since its last re-take.
- The reader-bytes record (`tests/ui/safetyReaderBytes.base.json`, its door `SAFETY_READER_BYTES_RECORD=1`): 3,172 of 3,300 stale.
- The committed writer-reach baseline lags the line's own tree (the predecessor's open question 3; not re-measured by me).

### NOTES FOR THE CHAIR's LIST (none a condition)
1. TWO VARIANTS SURVIVE, ONE FAULT: the provider's memo and the session's memo ignoring a CHANGE of the store's rites; eslint
   warns only (33b). A re-render case would hold it.
2. `voicesShareSilent` mounts no share that reveals the DM's content; that page's silence is held by the phone floors' line
   count alone (31). One more row would hold ruling 12 by name.
3. Old saved towns gain almost no quote (33 on 66 saved towns; none on the three of April), and a person the DM adds by hand
   never signs one: the veil's fail-closed rule (30).
4. `voicePlan.js` keeps its local `pickKeyOf`; its head and its comment at `composePlan` say the join makes it the line's
   `domain/display/pickKey.js :: pickKeyOf`. The key is the same today (the id, else the seed, else the name; READ). Either the
   one-line change (a source unit of its own, proven by "no plan moves on 1,800") or the head re-worded.
5. A reading for the writers: “Folk here count themselves lucky to still have the work.” on a monastery's card (28).

### THE CHAIR's RULINGS I MET, EACH JUDGED
- "LANDVOICES = LANDSURVEY2, 60 of 60; the survey's landing moved the two messages" (07:57 UTC): RIGHT, by contents (21, 24, 25).
- T-2 (9), the size signing (raw +2, gzip -15, Brotli +150): the figures are the predecessor's own measure at ae67d51a5 and no
  source byte has moved since (PLAUSIBLE at the tip by the empty diff; not re-measured). Its own caveat is right: raw +2 is
  outside the packing rule. A remark on the rule: its bound, 10% of the signed compressed figure, is some two hundred times
  the largest shift seen (150 B of 322,918 B is 0.05%); a tighter bound would hold the same cases.
- R3-6 (2) named two export surfaces as "keeping their threading" when no test held either; the chair has said so itself (09:01 UTC).
- V-R3-5b, "five now": RIGHT, and met.
- "Tests and one register only, so the shards on ae67d51a5 stand": RIGHT (33b).
- T-7, the models: my point was taken; the standard's text gains the amendment at the next landing's docs commit.

### WHAT I HAVE NOT JUDGED
1. WebKit's phone pointer audit (the `mobile-safari` project): no WebKit here. The slot adds no control (read).
2. The Deno tests: no `deno` here; nothing under `supabase` or `api` moved.
3. CI's own image: my browser runs used Chromium 158, the project pins 148. The first CI run on this tree follows the
   fast-forward (pull request #75's head): expect the line's four red jobs (build and dist, the test ratchet, the coverage
   floors, the golden master under tr_TR) and the browser job green.
4. `tests/build` under `VERIFY_DIST=1` and the first-paint sizes at e35d9ec12: the predecessor's at ae67d51a5; no source byte
   and no `tests/build` file has moved since.
5. Played worlds beyond the planted statuses and the 69 old saves; a share whose veil hides a challenger (none in C or V).

## 35. THE CHAIR's WORD ON THE FINAL; THE VOICES LANDED (read from my queue at 10:43 UTC 2026-11-30; written 10:43 UTC; the landing CONFIRMED on origin)
"YOUR FINAL IS TAKEN: THE VOICES LANDED." Read on origin at 10:43 UTC: the line `lane/join-2026-11-14` is fce944924; e35d9ec12
is its ancestor; the one commit above it is the landing's docs commit (point 126b's row in `LANDINGS-SIXTH.md` and the
operating standard's fourth amendment on the seats' models: two files, +2, -1, no source). The row cites these notes at
65cb732f7 and names section 34's four notes; note (1), the memos ignoring a change of the rites, is routed to point 128 as a
unit of its own; the two items owed by the line's own doors (the shift register's five pins; the reader-bytes record) are in
the chair's inbox for the line's close. THE SEAT IS DONE. This branch's last push is on origin (checked after the push
that carries this section).
