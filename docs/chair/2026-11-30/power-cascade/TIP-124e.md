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

## RULING 124e-7, BUILT BY POWER-CASCADE 2 (the fourteenth chair; this section supersedes 124e-2 and 124e-6 as built above)

For an independent reader. Every figure is a run's (CONFIRMED) unless marked. Records under
`docs/chair/2026-11-30/power-cascade-2/` (`results/`, `tools/` as `.txt`). The judged tip was 47a15c909 (READER 124e: DOES NOT
STAND); this seat started at e2227ae3a (four draft commits on it). Base for every comparison: the line 08bbea4e7.

### What was kept of the draft
| draft commit | kept | why |
|---|---|---|
| 4bc27ce06 (red), 423f40ee8 (cure) | whole | a text that IS the old name takes the new name whole, as typed: 124e-7 states the same outcome (F1, F2); its test `powerRenameNameWhole` renders the Power tab from the copy |
| 647141530, e2227ae3a | as tools | probes only |

### One row an item
| item | red first | cure | mutants | outcome (CONFIRMED) |
|---|---|---|---|---|
| (a) MEASURE (sent first) | — | — | — | the copy carries the record's keyed homes: 40,945 / 39,086 of 40,945 / 39,086 leaves equal (C / V, every 3rd birth; the template, the server's narration and its progression, each built by the product's own code); ids 600 of 600; named: a copy narrated before a later structural edit, a partial first-run copy, the entity tokens (`results/a-measure-*`) |
| (a) the copy a second target (F1, F2) | 5b813b064 (2 of 3); the token case on 546eff3c1 | c51ec445c (+ 4013cf540, bf98b8853 cases) | 9 of 9 (`results/mutants-a.jsonl`; a2 after case (c2)) | the copy takes `applyFactionRenameToSettlement` on its own keys with the record's options; only its OWN prose (a leaf unlike the record's at the same place, or the record's absent) takes the record's prose rule; ledger homes the cascade's alone; the tokens: the row below (the chair's ruling 124e-8 accepted the plan and ruled the tokens MOVE) |
| (a) THE ENTITY TOKENS (ruling 124e-8 (3): MOVE) | e59ae7920 (3 of 4); the article form 2nd red (found by the count below) | 24d4cf6ca, ea1c4e434 | t1-t6 killed (`results/mutants-tokens.jsonl`) | `substituteName` holds tokens out; the power's own (id `factionIdFromName(old)`, entity or pronoun) takes the new id and the new name (all-lower/upper kept; an article form inside a sentence by the prose rule), in the record's homes and the copy's alike; left as it stood where another power derives either id |
| (b) a neighbour only by keys (F3) | ce67ba153 (2 of 2) | daa545465 | b1-b3 killed | a neighbour's copy takes `applyFactionRenameToPartner` only; both lanes name the host |
| (c) the tension keyed (F7) | 4448579c2 (2 of 4) | 83aa23b24 | c1-c4 killed | the tension follows only inside the edge's own end titles (the only way a power enters a tie's line, `data/npcData.js` interpolates names only). RE-STATED by the ruling: the U2 case (a) and the totality fixture's tension now print an end's title; the planted prose line without one stays (asserted) |
| (d) M5, M8, M12 | (mutants red) | 546eff3c1 (tests; the library call built by `cosmeticRenameOf`) | M5, M8, M12, M12b, M12c killed (`results/mutants-bcd.jsonl`) | held |
| (e) F6 possessive | — | NAMED | — | 7 of 6,678 neutral renames, 7 leaves, all V "Council of Syndics" ("The Zyx Quorum' hold on Wuzhen"); the line's own (the record there equals the line's) |
| (e) F6 party roster "The Q" | (draft 4bc27ce06) | (draft 423f40ee8) | — | CURED: 4 corpus rosters ("The Highborn Circle") take the typed name whole on the neutral rename |
| (e) F6 one id for two cards; the old name inside another's | — | NAMED for the ids point | — | the line's own: a name another power still holds gives two cards one id (the reader: 80 of 80 plants, a quote lost 28 / 30 base); "<P> Watch" rewritten with P (38 of 80 plants, both trees) |
| (e) F4 | — | NAMED in the limits | — | 124e-4 as amended: under `foreignSeatEnabled` the pulse's occupation lift removes a row; a DM-added power after it re-deals once (the reader: 46 tip / 23 base of 120 plants) |

### THE TOKENS ON 600 BIRTHS (every 3rd of C and V; the server's narration built by its own code; `results/tokens/`, at ea1c4e434)
| | C | V |
|---|---|---|
| tokens in the born RECORDS | 0 | 0 (so no birth can move) |
| a power renamed "Zyx Quorum": its tokens | 4,154 (1,170 renames) | 4,311 (1,076) |
| resolving to the same power after: tip / line | 4,154 / 0 | 4,311 / 0 |
| resolving to another power, or to none: tip | 0 / 0 | 0 / 0 |
| the back byte for byte: tip / line | 1,170 / 1,170 | 1,076 / 1,076 |
| NAMED for the ids point (iii): renamed to another power's name, its tokens left as they stood | 1,086 renames, 4,044 tokens (unresolved on the line too) | 982, 4,196 |

### READER 124e's F-rows, before (47a15c909, the reader's runs) and after (this branch)
| row | before | after | run |
|---|---|---|---|
| F1 the copy's names not the record's | 1,150 of 28,354 store renames (115 powers born with "The") | 0 | the reader's store probe, its 662 C births, 17 shapes, at bf98b8853 (`results/store/`) |
| the copy moving what the record does not | 11,728 renames | 0 | same |
| F2 the copy's back failing where the record's comes back | 3,637 (135 the "Military/Guard" class) | 0 | same |
| F3 a neighbour's prose moved by name | 2 of 2 planted | 0 of 2 (the link follows) | the reader's neighbour probe |
| F5 M5, M8, M12 | survive | killed | mutants |
| F6 party roster | "The Q" | the typed name | U1 at scale |
| F7 person-name backs newly failing | 1,204 | 0 (the line's 5,134, leaf for leaf) | U1 at scale, 111,321 renames |

### U1 at scale, the record (the reader's probe, every power of C and V, 16 shapes; tree 5b813b064, the cascade of the tip)
The builder's four shapes: wrong 0; back byte for byte but 84, all V, all "Military/Guard" (the line's own, same or fewer
leaves). Neutral "Zyx Quorum": back 6,678 of 6,678; forward equal to the line but 5 (4 party rosters, ruled; V dp-city-32's
tension following the head's title, ruled). Named, the line's prose rule: "the P" typed and back keeps the "the" the forward
wrote, 1 record leaf (V dp-city-32's role) and, in copy-only prose, the same class (the reader's planted daily line, equal to
47a15c909's rename for rename); a power renamed to another power's name and back touches one more leaf on V dp-city-32 (4
renames; the collision is the line's own). `results/u1/cmp-u1dom-tip-vs-{line,47a15c909}.txt`.

### Gates before the merge (the definitive figures are re-taken after 124d lands)
| gate | result |
|---|---|
| tests/lint whole at bf98b8853 | 5 files / 6 tests red: the line's three (4 tests, the assertion blocks identical to the line's, 90 lines, `results/lint-three-reds-*`) + negativeAssertionAnchor (cured 77c7fba76) + the lighting census (by its door, last) |
| typecheck:ratchet, typecheck:domain:strict, lint | exit 0 in every lane push's hook |

### Not checked
The whole suite (the chair's shards). A live AI narration (the copies here are built by the product's code over refinements
that rewrite every string). The narrated page after a structural edit that reorders the copy's roster (the reader's PLAUSIBLE).

### RULING 124e-9 (124e stands alone on the line: 124d is cut, CUT-2)
The branch sits on the line's tip (merge-base 08bbea4e7 = the line; 0 of 124d's commits; the person's and the town's paths are
the line's byte for byte).

THE WALK (`results/cut2/`; the reader's three-copy tools): 20 powers of 7 proof towns (C dp-town-14, V dp-city-32, C dp-city-39,
C dp-hamlet-66, C dp-thorp-24, C dp-hamlet-2, C dp-town-15), every chain of 2 to 4 renames ending back (2,538), the record and
the AI copy the server builds (its passes and its tokens). Leaves unlike the birth after the chain, line / tip:

| chains through | record | copy |
|---|---|---|
| fresh names only (200) | 0 / 0 | 0 / 0 |
| a house's name (400) | 0 / 0 | 2,240 / 0 |
| a person's name (760) | 1,140 / 1,140 (the same leaves) | 12,618 / 570, none of the 570 right on the line |
| ANOTHER POWER's exact name (1,178): the rows merge, the line's own collision, NAMED (a predicate: the chain passes through it) | 57,702 / 57,950 | 68,266 (3,410 doubled) / 60,228 (62 doubled) |

Inside the named class: (a) the record's +248 leaves are one leaf a chain, all V dp-city-32: once "Thieves' Guild" has merged
into the governing power and the merged powers are renamed back, the edge's role reads "the head of Thieves' Guild" on both
trees, and its tension prints, on the line, "… among the head of Council of Syndics's assets" (a power the town no longer has),
on the tip "… among the head of Thieves' Guild's assets" (the same title as the role beside it). Not cured: the chair rules.
(b) THE TOKENS: a page prints an unresolved token's shown name as plain text (`EntityLink`'s fallback; rendered,
`tests/components/powerTokenStrandedPrint.test.jsx`), never the raw token or a blank. Since 124e-9 (2b) a power's token that
keeps its id shows the name its power now bears. In the walk, tokens resolving to no power after the chain: line 9,300, tip
2,548; tokens printing a name no power bears: line 0, tip 0. The 87 copy chains worse than the line are one home,
`npcs[].goal.short` (561 leaves): e.g. C dp-town-14 "Town Mayor" > "Zyx Quorum" > "Ashen Hand" > "Merchant Guilds" > back: the
goal's token is `⟦entity:faction.ashen_hand|Town Mayor⟧` on the tip (prints "Town Mayor", plain) and the born token on the line
(prints "Town Mayor", a link). The id stays where the collision rule left it: never pointed at another power.

THE BAR IN CI: `tests/domain/powerRenameWalkBar.test.js`, a slice: every power of C dp-town-14 and V dp-city-32, every chain
over a fresh name, a third, a house's name, back (30 a power): every power token resolves to its birth power after every act;
no doubled leaf; record and copy back byte for byte. It bites: a1, a3, t3, t4, t5 red (`results/mutants-walkbar.jsonl`); the
line fails it through a house's name. People's names stay in the walk (the line's own collision).

THE DOOR (asked, nothing built): neither the store's `renameFaction` (`renameFactionImpl`) nor the library's `applyRename` /
Edit Names refuses or warns on a name another power holds. A refusal would be one guard in `renameFactionImpl` and one in
`withFactionRenamed` (or `applyRename`), surfaced by the existing refusal surfaces (a toast/reason, as `silentRefusalSurfaces`
requires): about 15 lines and a test; it would empty the collision class for powers.

### THE RE-TAKE AT THE TIP (against the line 08bbea4e7)
| measure | result |
|---|---|
| births C and V | 1,800 of 1,800 records byte-equal (sha256), born on both trees in one run |
| U1 at scale (111,321 renames, the reader's probe) | identical to the pre-merge run above: the builder's shapes wrong 0; back byte for byte but the line's 84; person backs = the line's 5,134; z1 back 6,678 of 6,678 |
| U3 | every power of every 3rd birth renamed through the store: 0 of 600 towns re-deal a quote; reload 0 |
| store sample (28,354 renames, AI copy) | the copy never unlike the record; its back never fails where the record's comes back; F1 0, F2 0 |
| neighbour (F3) | 0 of 2 neighbour texts moved; the link follows |
| tokens (600 births) | 8,465 move, 0 unresolved (line 8,465 unresolved); back 2,246 of 2,246; collisions left, 2,068 renames / 8,240 tokens |
| tests/lint whole | the line's three (blocks identical to the line's, 90 lines) + three of mine, cured (negativeAssertionAnchor; observedShapeReaders: a stored row id no writer makes, dropped) and the lighting census by its door, last |
| the point's 17 test files (below) | 16 green; editCorpusRatchet A3, A4, A7 red with the line's own blocks, identical (53 lines) |
| first paint (fresh builds) | 1,211,785 -> 1,212,142 B raw (+357; gzip +168, Brotli +160), inside the signed +500; generation worker +2,690, PDF worker +224, engine 0, advance worker 0 |

### THE LIMITS, IN PLAIN WORDS FOR THE OWNER
- Renaming a power to the exact name another power in the town already has merges the two (as before this point): from then on
  they rename together, and renaming back does not split them. No warning is shown at the rename box (the door above).
- Renaming a power to a person's name and back can rewrite that person's name in the AI narrative's own sentences (570 leaves in
  the walk, all also wrong before this point) and in the person's goals and secrets (as before).
- A narrative written before you later add or remove powers keeps its old list; a rename still reaches every place in it that
  names the power.
- A few sentences keep an old plural's apostrophe ("The Zyx Quorum' hold", 7 of 6,678 renames); "the P" typed as a name and
  back can keep an added "the" (1 line in the corpus).
- Under the occupation pulse (a gated feature) a power added by you after an occupier can re-deal its quote card once (124e-4).

### THE TEST FILES THE POINT TOUCHES
New: `tests/domain/powerRenameWritesOnce.test.js`, `tests/store/powerRenameAiCopyOnce.test.js`,
`tests/domain/powerRenameCascadeHomes.test.js`, `tests/domain/voices/powerCardKeyStable.test.jsx`,
`tests/store/powerRenameNameWhole.test.jsx`, `tests/domain/powerRenameTensionKeyed.test.js`,
`tests/store/powerRenameNeighbourCopy.test.js`, `tests/domain/powerRenameFormsHeld.test.js`,
`tests/components/libraryPowerRenameCopy.test.js`, `tests/store/powerRenameAiCopySecondTarget.test.js`,
`tests/domain/powerRenameTokens.test.js`, `tests/components/powerTokenStrandedPrint.test.jsx`,
`tests/domain/powerRenameWalkBar.test.js`. Changed: `tests/domain/factionRename.test.js` (the totality fixture's tension prints an
end's title, 124e-7 (c)), `tests/domain/voicePlan.test.js` and `tests/domain/voices/voicesRulesHeld.test.js` (124e-5's witnesses),
`tests/property/editCorpusRatchet.test.js` (A8's ledger count by import), `tests/lint/.lighting-census-baseline.json` (by its door).

### RULING 124e-10: THE GUARD AT THE RENAME's DOOR (the owner's word of 2026-12-02 for people, applied to powers; FLAGGED to him, vetoable)
A power's rename is REFUSED, the record untouched, when the new name is ANOTHER POWER's exact name (until now a silent merge) or
a PERSON's exact full name. Not refused: a house's name, a fresh name, the power's own name put back. One leaf,
`src/domain/powerNameHeld.js`, asked at every AUTHORING door; red first 65a7f965c (5 of 17), cure 7e3756381 and the commits after
it; mutants g1-g10 killed (`results/mutants-guard.jsonl`).

| door that names a power | the check |
|---|---|
| Workbench "Rename this power" (Entity Inspector) | the field prints the sentence, nothing queued; the staged queue's availability refuses it at admission and again before apply (`name_held_by_power` / `name_held_by_person`); the writer `renameFactionImpl` refuses (`{ changed: false, refused: { kind, name } }`) |
| Library "Edit Names" | the row prints the sentence, nothing applied; `SettlementsPanel.applyRename` stops before any save moves; `withFactionRenamed` returns the save unmoved |
| Event composer "add a power" (ADD_FACTION authoring) | the list offers no catalogue or Compendium power a person here goes by (another power's name was already left out, and vetoed) |
| not doors (named): births and the world pulse (names from their own tables); a coup or an occupation (picks a power that exists; the engine's "Occupation Authority"); an imported town (copies its names); a REPLAY of a stored log (the ADD_FACTION mutator is NOT touched) | none |

THE SENTENCES, AS PRINTED (both doors print the same; rendered, `results/guard/sentence-render.txt`), for the owner's veto list:
- "Another power here is already called “Merchant Guilds”. Choose a different name: powers that share one name would be merged into one."
- "“Decimia Silanus” is the name of a person here. Choose a different name, so this power is never mistaken for them."

THE WALK AGAIN, with the guard (the same 2,538 chains): 1,938 stop at the refusal (950 at another power's name, 988 at a person's),
the record as it stood before it; the 600 that remain (200 fresh names, 400 through a house's name): record 0 and copy 0 unlike
birth after the put-back, 0 doubled, 0 stranded tokens. The CI slice (`powerRenameWalkBar`) gains the refused acts: every power
of C dp-town-14 and V dp-city-32 renamed to every other power's name and every person's name, refused by the library's writer.
Towns stored before the guard (two powers already merged; a power already named as a person) stay loadable and editable: each
renames to a fresh name (`powerRenameGuard` (f)). NAMED: the guard compares exactly (a case variant, "merchant guilds", is a
different name and is not refused); a DM-added row's stored alias id is not consulted.

STORED RECORDS (`results/guard/`): 20 towns (C and V, birth index 45 mod 90) saved at the LINE three ways (never renamed; every
power renamed "Old <P>" on the line, which writes the line's doubling into the record: 254 doubled lines; every power renamed
on the line), opened at the TIP through its load migration (`migrateSettlementToLatest`), the owner's page walked (every group,
tab and disclosure), every power renamed a fresh name by the store's cascade, walked again; the same renamed at the line for
comparison. Nothing broken (0 lines with a raw token, "undefined", "[object", "NaN" or "null", on both trees); nothing newly
doubled (after: the born records' own 9 lines, a person "Alexios Alexios" and "Church Tithes Tithes", on both trees); lines
changed beyond the renamed names, the names mapped back: tip 160 / 155 / 0 (never renamed / "Old" / renamed), line 213 / 197 /
59. The tip's 160 and 155 are the FIRST DM rename's stored kind (124b K3: "Uncontested" shown, "The shape of authority" heading
left), the line's own and fewer at the tip; the line's further lines are quotes re-dealt by name (U3). NAMED: words the line's
rename already doubled into a stored record stay as written ("the Old Old Elder Council" becomes "the Old Zyx Quorum 1"); the
tip writes no new ones and does not repair old ones.

THE GATES AT THE GUARDED TIP (`results/retake/` and `results/guard/`): births 1,800 of 1,800 byte-equal to the line; tests/lint
whole: the line's three (blocks identical, 90 lines) and the lighting census (by its door, the last commit); the wiring census by
its door (65a1327ba: producerIndexFiles 1,492 -> 1,493, the guard's leaf); observedShapeReaders, presumedThings,
negativeAssertionAnchor green; typecheck:ratchet and typecheck:domain:strict exit 0. FIRST PAINT, fresh builds: 1,211,785 ->
1,212,437 B raw (+652; gzip +260, Brotli +336): PAST the signed +500, BACK TO THE CHAIR: 124e before the guard +357; the guard
+295 (the store's writer refuses before its producer runs; its leaf loads lazily, as the cascade does; the sentences, the Edit
Names and Workbench checks and the composer's filter ride lazy chunks). Generation worker +2,679, PDF worker +224, engine 0,
advance worker 0.

THE TEST FILES ADDED BY 124e-10: `tests/store/powerRenameGuard.test.jsx`; changed: `tests/components/workbenchFactionRename.test.jsx`
(a refusal case added), `tests/domain/powerRenameWalkBar.test.js` (the refused acts), `tests/components/libraryPowerRenameCopy.test.js`
(the panel's guard pinned before any save moves).

THE LIMITS, IN PLAIN WORDS FOR THE OWNER (replacing the first two lines of the list above): renaming a power to the exact name of
another power, or of a person, is now refused with a sentence that says why; towns saved with two powers already merged, or a
power already named as a person, still open and can be renamed to a fresh name; the check is exact, so a different spelling or
capitalisation is allowed.
