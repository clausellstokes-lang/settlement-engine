# TIP? 124e: "A POWER's RENAME, FINISHED" — the record behind the chair's message (POWER-CASCADE)

For an independent reader. Every figure is a run's (CONFIRMED) unless marked PLAUSIBLE or NOT RUN. Hours are `date -u`'s. Records
are under `docs/chair/2026-11-30/power-cascade/` on `lane/stack-124e-power-cascade-2026-11-30`; probes under `tools/` (as `.txt`:
copy to `tests/zz124e/` to run; plans C and V are `docs/chair/2026-11-27/eleventh/rmeasure/tools/plan-{C,V}.json` on the chair's
record). Base: the line `lane/join-2026-11-14` at 08bbea4e7 (it has not moved since; nothing to merge). The rulings: 124e-1 to
124e-5 (the chair, 14:49 to 15:34 UTC).

## The source commits (12; `git log 08bbea4e7..HEAD -- src tests`)
| unit | red first | cure | mutants |
|---|---|---|---|
| U1 the doubling | b2893aef7 `tests/domain/powerRenameWritesOnce.test.js` (4/4 red on the line, `results/u1-red-on-line.txt`) | 78ac53b45 `factionRename.js :: substituteName` one regex | M1-M4 red (`results/u1-mutants.txt`) |
| U1 the AI copy (124e-2) | a9b72e367 `tests/store/powerRenameAiCopyOnce.test.js` (`results/u1-ai-red-on-branch.txt`) | cc40127c9 store and library pass `kind: 'power'`; `aiSlice` uses `factionRename.js :: powerNameRewrite` | M5 red |
| U3 the card key | 32ce88259 `tests/domain/voices/powerCardKeyStable.test.jsx` (30 power cards re-deal on the line) | 2172241b7 `cardIds.js :: powerCardId(name, settlement)` = `power.<born position>`; 3 sites pass the record | M1-M3 red (`results/u3-mutants.txt`; M3 needed case (c), 62e1f8343) |
| U3 witnesses (124e-5) | — | c7462009a ruling 9: C dp-city-32 -> C dp-city-39; 121176fd4 V-6-b (ii): + C dp-city-34 | `results/u3-witness-ruling9.txt` |
| U3 the named limit (124e-4) | 39c9d1a62 a row removed shifts the positions after it (test) | — | — |
| U2 the cascade (124e-3, A) | 7cbdeb8e6 `tests/domain/powerRenameCascadeHomes.test.js` (a) red | 14c6393af `relationships[].tension` cascaded; ledger rows for the house labels | M1-M3 red (`results/u2-mutants.txt`) |

## U1 — THE DOUBLING (CONFIRMED)
- THE CAUSE: `substituteName` ran four forms in sequence over one text; each later form found the old name in what an earlier one
  wrote ("the Old Old Elder Council"; "Military/Guard II" back to "The Guard/Guard"; "… (Noble Coalition) II II"); where the old and
  new bodies were equal ("The P") the article passes were skipped and the whole name wrote "the The P".
- THE CURE: ONE regular expression over the text as it stood, the forms in the passes' order. No placeholder (nothing masked): the
  K2-9 placeholder stays the town's and person's (`townRename.js`); what is shared is `lib/wholeWord.js`'s boundary. Two rules, each
  held by a red case: (i) where old and new share their body the article forms are written as they stand, and a text that IS the
  old name (the tension's party roster) takes the new name whole; (ii) at one place the longer of the whole name and the head's
  article wins ("The Military/Guard").
- THE MEASURE (`U1-MEASURE.md`): line, all 1,800 births, every power, four containing shapes and back: C 9,954 of 13,402 written
  twice (100,507 leaves, 742 towns), 3,038 not back; V 8,959 of 12,356 (100,044, 737), 2,819 not back. MASTER db832c892 (C every 5th):
  0 by passes; "the The P" 3 of 610 renames, 20 sentences, 3 towns (sent to the owner by the chair; cured when the line reaches master,
  124e-1).
- THE PROOF (`results/u1-proof.txt`), cure vs line, every birth, every power: wrong by the oracle 0 (C 11,842 and V 10,964 judged);
  neutral renames byte-equal to the line 6,678 of 6,678 (after the rename and after the back); every containing rename whose record
  differs from the line's was faulty on the line (0 differ where the line was clean); back byte for byte C 13,402 of 13,402, V 12,272
  of 12,356. NAMED: the 84 V backs left are all the line's own (same or fewer leaves): "Military/Guard" back from a containing name,
  whose said form "Military" is a common word that opens other names ("Military commanders", "The Military Council"); not chased
  (124e-2). The marker "written twice" fires on 125 renames, every one "P of T" before the sentence's own " of …" (faithful; oracle 0).
- R4 AT THE RECORD (`results/births-and-r4rec.txt`), every 3rd birth: every power renamed with R4's names, the record equal to the
  line's 600 of 600 (no page line can move; re-run with U2: 600 of 600); every power "Old P" and back byte for byte 600 of 600 (line 110).
- THE AI COPY (124e-2): the power's rename takes the record's substitution; the town's and person's AI paths byte for byte, line vs
  branch, 120 of 120 each (`results/u1-ai-other-paths.txt`). NAMED: a RAW label at a sentence's head ("Elder Council keeps …")
  renamed "The Elder Council" and back keeps "The Elder Council keeps …" (the text cannot tell a head article from the label); in
  the record 0 such backs (the proof above); in an AI copy PLAUSIBLE where the AI wrote a bare label at a head.

## U2 — THE CASCADE (ruling 124e-3, A) (CONFIRMED)
- THE MEASURE (`U2-MEASURE.md`): every power of every 3rd birth renamed: `criminalInstitutions[]` 17 of 17 and the criminal income
  `source` 2 of 2 are a live HOUSE's labels; tension 0 in the sample; receipts 1,054 and the "Democratic assembly" houses 68 as ruled.
- THE CURE: `relationships[].tension` joins the cascade (the one substitution; not DM-editable). `criminalInstitutions[]`'s ledger row
  corrected and `incomeSources[].source` added, each by provenance; a power's rename leaves both and the Defense card's label-to-house
  join (`criminalOpMark`). LL-7 (5) returned to the institution ledger for the day the K7 door opens.
- THE CROSS TEST (case (c)): C dp-metropolis-75, "Thieves' Guild" renamed "The Ashen Hand", its card hidden: the born name stands in
  the served record in ONE leaf, the income row "Thieves' Guild Revenue" (the house labels' own row); the operation label is withheld
  by the share's default veil. (On the line a power's card cannot be hidden whole: `card:faction:<id>` removes fields, not the power.)
- ON THE CORPUS (`results/u2-tension-corpus.txt`): the one birth of 1,800 whose tension names a power (V dp-city-32, "Council of
  Syndics"): follows on the branch and comes back byte for byte; stale on the line. The census on the branch equals the line's on
  every ruled home (`results/u2-census-branch-summary.txt`).

## U3 — THE VOICES' CARD KEY (signature 124e-4) (CONFIRMED)
- THE KEY: the power's born position in `powerStructure.factions`; no born row stores an id; a power the roster does not hold keeps
  today's key. NAMED, with a test: a row removed from the roster shifts the positions after it (no product road removes one today).
- THE SIGNED MOVE AT BIRTH (`U3-MEASURE.md`, every 3rd birth): C 238 of 300 towns (596 of 1,782 quotes), V 223 of 300 (561 of 1,703);
  the printed plan the same.
- THE PROOF (`results/u3-proof.txt`): every power renamed through the store, every 3rd birth: 0 of 300 C and 0 of 300 V towns move a
  quote, page and print (line 230 and 219). Births byte-equal 1,800 of 1,800 (the id is not stored).

## BIRTHS: 1,800 of 1,800 byte-equal to the line, the branch with all three units (`results/births-and-r4rec.txt`).

## THE GATES (CONFIRMED; logs in `/home/user/scratch/gates`, summaries in `results/`)
| gate | result |
|---|---|
| typecheck:ratchet / typecheck:domain:strict | 167 (ceiling 167) / 1,113 (ceiling 1,113), exit 0 (15:56 UTC; and every lane push since) |
| check-observed-shape-readers, check-writer-reach, wiring-census --check | exit 0, exit 0, exit 0 (15:55 UTC) |
| tests/lint whole (final, 18:37 UTC) | 3 files / 4 tests red: proseComposed, proseCorpusBytes (2), siteCoherenceRatchet: THE LINE's THREE, the assertions identical word for word to the line's own run (`results/lint-reds-{line,branch}.txt`). The first run (16:59) showed four more of mine, cured at d57e0dc5c (cardsOf.js keeps its line count for the legacy-reader walker's `:410` pin; two ledger reasons name no house as a literal; one negative assertion anchored) and the lighting census by its own door (95334cbc2: files 3,897 -> 3,901, credited 3,378 -> 3,382, titles 32,513 -> 32,527, suiteTitles 9,105 -> 9,116; green after) |
| tests/architecture whole | 24 files, 355 tests, green |
| every other test file naming a changed module (81) | green but `tests/property/editCorpusRatchet.test.js`: A3, A4, A7 red with the LINE's own figures (run alone on both trees); A8's ledger count moved by import, [21, 14] -> [22, 14] (the ruled income row; 8e166d9da), green |
| births | C and V 1,800 of 1,800 byte-equal; the edit corpus's 63 base births byte-equal |
| sizes, fresh dists (08bbea4e7 vs 3d0ed7698's src) | first paint 1,211,785 -> 1,212,060 B raw (+275; gzip +101, Brotli +79): inside the signed 500 B; generation worker +1,163 raw, PDF worker +224, engine 0, advance worker 0 (`results/sizes-{line,branch}.json`; tool `tools/sizes.sh.txt`, 124b's `sizes.mjs`) |

## WHAT IS NOT CHECKED
- The whole suite (the chair's four shards). Pages rendered after a rename (the record-level R4 stands for them: an equal record
  draws an equal page). The PDF bytes and the Foundry zip. Master on V (C every 5th only). A house's rename (no road: K7).
- The AI copy's raw label at a sentence's head under "The P" and back (named above, PLAUSIBLE where the AI wrote one).

## PROCESS NOTE (the chair's rule of 14:42)
One docs-only commit (40e3c095f) was made while a push of 39c9d1a62 was in flight; the push carried only its own ref. No other.
