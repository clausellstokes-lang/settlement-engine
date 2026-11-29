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
