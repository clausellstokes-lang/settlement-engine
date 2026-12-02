# TIP? 124d — K12: a person's rename moves the GENERATED sentences about that person, by the town's rule (PERSON-RENAME 2)

> Written by PERSON-RENAME 2, a seat of the thirteenth chair (session_01FbPLbfwr9Z4QGmaBvzwqyi), resumed at 95f42f101. **The tip is the commit that carries this file.**
> - **Its code:** 124d (K12, then K12-S1 to K12-S5 and T2, after READER 124d's stoppers), merged onto 124b's landing tip **eff69dc72** in **007f2c857** (registers by their doors, 68c843ee0 and f8f6258c3); the person's rules moved to the lazy `personRename.js` (K12-SIZE, 15bf4757a) with its `vite.config.js` row (K12-VITE, e8b055ce1); an edge sentence says whom it means by the edge's own ids (K12-S6, 44e3207b8); then the landed line **08bbea4e7** merged in **6d02bfe99** (the lighting census by its door, 82c9325cc); then a leaf with no id is never half-rewritten (K12-S7, red acbaafb79, cure 635c34cd9); the two lint ratchets on a test (K12-S8, cb981a96c); the AI copy follows every act (K12-S9, red 6a16725fc, cure d7468471f; lighting census d0fb75e01); the reader's test holes closed and probe 17 named (K12-S10, 01caddced, 128b4e24c; lighting census 8a16e0139); the copy's own edge by its name keys (K12-S11, red 5f86a0b01, cure 728fb6ccf; lighting census 963432f21). Every later commit is docs and results only.
> - **It supersedes** the TIPs at ae0488ccc (it did not stand: READER 124d's stoppers) and at 8483c6dee (withdrawn: K12-S1 only).
> - **CONFIRMED** means executed by a seat of this lane, with its raw rows under `results/`. **PLAUSIBLE** means read, not executed.

## WHAT THE RULE IS NOW (for a reader with no history)
A person's rename (`factionRename.js :: applyNpcRenameToSettlement`; the Library's `npcRenameChanges`) moves the person's NAME KEYS by equality, as on the line. It also moves the GENERATED sentences about that person, by `townRename.js`'s rule, and that rule now knows a person's printed forms.

1. **ONE PASS PER TEXT (K12-S1).** A rename's forms (a keyed goal's bare base, the stripped possessive, the full name) run as steps of one pass (`townRename.js :: rewrite`). What a step writes is masked by the K2-9 placeholder from every later step, so a new name that holds the old one ("Minghao Ma" -> "Old Minghao Ma") is written once.
2. **EVERY PRINTED FORM SHIELDS (K12-S2 (1); T2).** Another entity is never rewritten in any form the generator prints it in. Each form comes from the leaf that prints it (`townRename.js :: printedFormsOf`):
   - a person's stripped possessive, bare base and later-mention words (`data/people/personMention.js :: qualifiedPossessiveOf`, `bareNameOf`, `laterMentionWords`, which the generator now prints through: one spelling);
   - a power's sentence name, article forms and possessive (`data/people/powerSentenceName.js`).
   - A house's prose forms are the twelve catalogue slash labels, none of which can hold a person's or a town's name.
   - The TOWN's rename takes the same shields (T2).
3. **FAIL CLOSED WHERE A TEXT CANNOT SAY WHOM IT MEANS (K12-S2 (2)).** Where the OLD name is another entity's printed form (after a bracket drop, "Masao Deng" is also "Masao Deng (the brewer)"'s bare base), a text that does not say by id whom it means does not move. A goal KEYED BY ID to the renamed person (`goal.intent[w].target`) moves, EXCEPT where its bare base is another person's FULL stored name (READER 124d's probe 17, K12-S10: after P's bracket is dropped, P holds the base as a full name, and the keyed goal of the namesake Q no longer follows Q's rename: 148 of 150 such goals, 102 pairs, 83 towns; named in L2c, not cured here). A goal keyed to another person never moves.
4. **A NEW NAME ANOTHER ENTITY HOLDS IN FULL (K12-S4, narrowed by K12-S5).** Where the new name equals another entity's FULL stored name (a person's, with its bracket if it has one; a house's; a power's, its article forms included; the town's), no sentence moves. The card's name moves, as on the line, and the rename back is byte for byte. A namesake's bare base, possessive or later word is NOT held: a DM who drops a bracket runs the cascade.
5. **THE GENERATOR's LATER MENTION FOLLOWS (K12-S3).** The generator names a person once in full and later by the surname or given name (`personMention.js :: secondMentions`). `factionRename.js :: withLaterMentions` takes a sentence (the generator's own `SENTENCE_BREAK`) whose later word, expanded back to the full name and run through the generator's own `secondMentions`, reproduces the stored sentence EXACTLY.
   - In such a sentence, every own mention rides the rule as a placeholder, and `secondMentions` over the renamed cards prints the later mention the generator gives the NEW name.
   - Anywhere else it fails closed and takes the rule alone.
   - It applies to the record only; the AI copy keeps the rule (a named limit).
6. **AN EDGE SENTENCE SAYS WHOM IT MEANS BY THE EDGE's OWN IDS (K12-S6).** Where a relationship's own `from` / `to` hold the renamed person and NO namesake (another person who prints the old name in any form), its two sentences take the KEYED rule: the old name is the person's, so the cascade runs there even where rule 3 holds an unkeyed text. An edge that also holds a namesake, and every edge that does not hold the person, keeps rule 3. Only edge sentences, only by the edge's own ids; no new matcher by name.
7. **A LEAF WITH NO ID IS NEVER HALF-REWRITTEN (K12-S7).** Outside an id home (an edge whose ids hold the person and no namesake, a goal keyed by id), a leaf either moves WHOLE and returns WHOLE (the full bracketed name is itself the key), or it is left exactly as born, as the line leaves it. Where the NEW name is another entity's printed form (a bracket dropped to a base a namesake holds), the no-id rule is null; an edge's namesakes are read by the old OR the new name. No act leaves a leaf under a base a namesake holds where it meant the renamed person.
8. **THE AI COPY FOLLOWS EVERY ACT (K12-S9).** A narrated save's AI copy (`aiData.aiSettlement`, which the narrative lens renders) is never returned whole because the rule is null. A leaf of a person's KEY home (a list entry's `name`, `npc1Name` / `npc2Name`, `npc1` / `npc2`, `holderName`) equal to the old name moves by equality, as the record's keys do; every other leaf takes the rule where it is not null and is left as it stood where it is null (`lib/narrativeMutations.js :: applyPersonRenameToAiData`). K12-S11: the copy's EDGE (a list entry with `npc1Name` / `npc2Name`) whose own name keys hold the person and no namesake takes the KEYED rule, as the record's edge does by ids (`personRename.js :: personAiCopyRules`).
9. **THE DM's OWN WORDS ARE NEVER REWRITTEN (the owner's grant, the chair's decision of 02:04 UTC).** An edited home keeps its field and ledger `value`. Only the ledger's `originalValue`, the engine's sentence, follows.

## THE UNITS (commits; every red first shown red, every mutant red, each tree restored)
| unit | red first | cure | mutants (each red) |
|---|---|---|---|
| K12: the person's sentences, by the town's rule | df5595e22 | e26606e1d, 6af590456, a859f70ca | M1-M9 (`results/mutants.txt`) |
| K12: the keyed goal's bare base | 1971bc228 | 4cdbdb454, 6c8651f00 | MB1-MB4 (`results/mutants-bare.txt`) |
| K12-S1: one pass | 1e94208f8 | 89f8c61a8 | S1-M1 to S1-M3; and M4, M5, M8 re-run on the new code (`results/s1/mutants.txt`) |
| K12-S2 / K12-S4: every printed form; a held new name; the five test holes (R2, R9, R10, R11, R15/R16) | 8eba8327d | 59b180e2f, fd495d01b (the gates) | S2-M1 to S2-M8, S4-M1; the reader's six survivors (`results/s2/`) |
| K12-S3: the later mention | 03276c1d8, fae010741 | 8a89ba307, 8b640c383 | S3-M1 to S3-M8 (`results/s3/mutants.txt`) |
| K12-S5: a bracket drop runs the cascade; T2: the town's rename and a power's article form | 604b935ec | 8bb8d7418 | S5-M1, S5-M2, T2-M1 (`results/s5/mutants.txt`) |
| the merge onto 124b (eff69dc72) | | 007f2c857; registers 68c843ee0, f8f6258c3 | |
| K12-SIZE: the person's rules lazy (`src/domain/personRename.js`, granted) | 16b801c47 (`tests/build/personRenameLazy.test.js`) | 15bf4757a (moved whole: one spelling) | every K12-S mutant re-run at this code (`results/size/mutants-at-the-split.txt`) |
| K12-VITE: one row of `vite.config.js` (granted) | | e8b055ce1 (its own commit) | the five conditions (`results/size/R-sizes-cause.md`) |
| K12-S6: an edge sentence says whom it means by the edge's own ids (the put-back and the second rename after a drop) | 9f709ba20 | 44e3207b8 | S6-M1 to S6-M3 (`results/s6/mutants.txt`; M2 and M3 survived the first run, each reds on a new arm of the fixture) |
| K12-S7: a leaf with no id is never half-rewritten (a secret, the pressure sentence, an edge holding both) | acbaafb79 | 635c34cd9 (K12-S5's step 1 narrowed to the leaf left as born: named) | S7-M1 to S7-M3 (`results/s7/mutants.txt`; M2 survived the first run, reds on the S6 fixture's drop case) |
| K12-S8: two lint ratchets on `tests/build/personRenameLazy.test.js` (moduleScopeCwdRatchet A4, negativeAssertionAnchor), cured in the test (root from `import.meta.url`; `expectAbsentWithAnchor`); no bank, no baseline, no src | red on 8f3883ada (the chair's four shards) | cb981a96c | tests/lint 3,458 of 3,462; the 4 are the line's (`results/s8/lint.txt`) |
| K12-S9: the AI copy follows every act (a name key by equality; each leaf whole or as it stood) | 6a16725fc (the drop then a free name; "Gregor Weber" to "Schneider") | d7468471f (`lib/narrativeMutations.js`) | S9-M1 to S9-M3 (`results/s9/mutants.txt`) |
| K12-S10: READER 124d's test holes N21 (the prominent tie under K12-S7) and N9 (a later mention outside an edge) closed; V7 shown; probe 17 named (L2c) | (test holes) | 01caddced (tests); 128b4e24c (TIP rule 3, L2b, L2c) | N21, N9, V7: the reader's own lines, each red (`results/s10/mutants.txt`) |
| K12-S11: the AI copy's own edge follows by its own name keys (K12-S6 applied to the copy) | 5f86a0b01 (with the measure: 935 of the 1,010) | 728fb6ccf (`personRename.js :: personAiCopyRules`, `narrativeMutations.js`, `aiSlice.js`) | S11-M1, M2, M3, M5 and V7 re-planted, each red; M4 equivalent (`results/s11/mutants.txt`) |
| the merge of the landed line 08bbea4e7 | | 6d02bfe99; the lighting census 82c9325cc | |

**One behaviour made consistent, accepted by the chair (11:51 UTC):** where the old and new bare bases are equal ("Minghao Ma" -> "Minghao Ma (the elder)"), a keyed goal keeps the bare base, as any bracketed new name writes its bare base into a keyed goal.

## THE PROOFS (CONFIRMED)
### K12-S1: a new name that holds the old one (`results/s1/`)
| | before the cure (ae0488ccc) | at the cure |
|---|---|---|
| the reader's 36 renames (9 plain people of V dp-village-98/-99, x 4 shapes): wrong against the neutral oracle / back byte for byte | 16 (28 leaves) / 28 of 36 | **0 / 36** |
| corpus-wide, every person the measure renames x 4 containing shapes (C 9,276 + V 9,220 renames): wrong / back | C 7,718 wrong (the control) | **0 / all** |

### K12-S2, K12-S4, K12-S5 and T2: the reader's acts and the census
- **The acts, through the real store:**
  - C dp-town-2 (the warehouse factor's, then the brewer's bracket dropped, then renamed);
  - C dp-hamlet-139 (Fang Sun);
  - V dp-village-99 (the power renamed "The Tukaram Kapoor Company");
  - C dp-hamlet-8 (a person renamed "Petrov");
  - row 8 (renamed to a house's, a power's, a power's article form, the town's name, and back);
  - K12-S5's three steps; L2 in one act (V dp-city-143);
  - T2 (C dp-town-0).
  - All green: `tests/store/personRenameHeldForms.test.js`, 19 of 19 (with K12-S6's and K12-S7's cases).
- **The bracket dropped, as a census** (READER 124d's own probe 14 and analyzer, with two fields of mine; `results/s5/census-summary.md`):

| (263 bracketed people in 128 towns, C + V) | the line b340f50a0 (reader) | ae0488ccc (reader) | **this tip's code (8bb8d7418)** |
|---|---|---|---|
| the old bracketed name in sentences, after the drop (999 before) | 999 | 2 | **2** (V dp-city-143: the new name is the plain Rong Xu's FULL stored name: rule 4, L2) |
| the old stripped possessive after the drop (127 before) | 127 | 0 | **0** |
| the namesake's forms and the 150 goals keyed to the namesake, moved by the drop | 0 | 0 | **0** |
| the put-back, byte for byte | 262 | 50 | **16** (COUNTED, as ruled: rule 3 holds the put-back's unkeyed texts) |
| then a free name: ANOTHER person's sentences rewritten | 0 | 136 people, 93 towns | **0** |
| then a free name: goals keyed by id to the renamed person moved | | | **158 of 161** |
| then a free name: the renamed person's OWN sentences the drop wrote, left under the bare base | | | **1,008 of 1,061** (246 people, 113 towns); narrowed by K12-S6 below (L2b) |

### K12-S6: an edge sentence says whom it means by the edge's own ids (`results/s6/`)
- **Red first** (9f709ba20, at e8b055ce1's src): C dp-town-2 through the real store, the factor's bracket dropped, then (a) put back, (b) renamed again: the factor's edge sentences (edges without the brewer) stayed under the bare base. Both red; green at 44e3207b8.
- **A fixture for each arm** (`personRenameReachesSentences`): after a drop, the factor's own edge moves; an edge that also holds the brewer, the brewer's own edge, and an edge holding neither never move. Mutants S6-M1 (the edge rule not keyed), S6-M2 (the namesake check dropped), S6-M3 (the self check dropped) each red.
- **The census by the ids** (READER 124d's probe 14 and `analyze-unbracket2`, unchanged, at 44e3207b8's src; `results/s6/census-summary.md`), beside the reader's four rows:

| 263 bracketed people, 128 towns | the reader at f8f6258c3 | **K12-S6 (44e3207b8)** |
|---|---|---|
| the put-back: the person's own 1,001 edge sentences under the bracketed name again / left under the bare base | 52 / 949 (246 people) | **985 / 16 (8 people)** |
| a second rename: the person's own 1,008 edge sentences under the old bracketed name / the bare base / the new name | 2 / 949 / 50 | **2 / 16 / 983** |
| of those under the bare base, on an edge that holds the person and NO namesake | 933 | **0** |
| other people's edge sentences / goals moved (the drop, the put-back, a second rename) | 0 / 0 | **0 / 0** |
| the put-back byte for byte; goals keyed to the person under the new name | 16; 158 | **223; 158** |

- **The 16 left** sat on an edge whose `from`/`to` hold the person AND the namesake (8 people, 4 towns; e.g. C dp-hamlet-139, "Fang Sun (the stable keeper) taught Fang Sun everything ..."). K12-S7 leaves those edges as born by the drop, so they are 0 at the tip (below).

### K12-S7: a leaf with no id is never half-rewritten (`results/s7/`)
- **Red first** (acbaafb79, through the real store): C dp-hamlet-139, another person's SECRET names "Fang Sun (the stable keeper)"; C dp-hamlet-118, the PRESSURE SENTENCE names "Itzel Hau (the innkeeper)". Each dropped to the bare base a namesake holds, then put back: the leaf must be as born after each act. Both red; green at 635c34cd9. A third case (a FREE name: the pressure sentence moves whole and returns whole) guards against a cure that blocks everything.
- **The S6 fixture gains the drop itself** on an edge holding both: left as born; his own edge moves; the put-back byte for byte. Mutants S7-M1 (the new name's check dropped), S7-M2 (a namesake by the old name only), S7-M3 (the new name's check on keyed texts too) each red.
- **One case narrowed, by the ruling:** K12-S5's step 1 asserted the old bracketed name "left nowhere" after the drop. By K12-S7 a no-id leaf is left as born, so it now asserts the old name stands only in a leaf exactly as born, and in fewer leaves than at birth.
- **The 263 by home** (probe 14 with my `s7` field: every leaf differing from birth after each act, classed by home; `results/s7/census-summary.md`):

| 263 bracketed people (247 with a namesake), 128 towns | the drop | the put-back | a second rename |
|---|---|---|---|
| other people's edge sentences / goals moved | 0 / 0 | 0 / 0 | 0 / 0 |
| NO-ID leaves pointing at the namesake (the bare base alone, not so at birth, a namesake holding it) | **0** | **0** | **0** |
| the record byte for byte | | **262 of 263** | |
| the reader's rows: own edge sentences restored / left (put-back); under the old name / bare base / new name (second) | | **1,001 / 0** | **18 / 0 / 983** |

- **The put-back's remainder, home by home:** 3 leaves, all name KEYS, one person (V dp-city-143, L2: the plain Rong Xu's card name and its edge's two name keys read "Rong Xu (the lady)"). It is the line's own join by name: the line leaves the same 3. No sentence differs from birth, so no leaf is worse than the line's outcome.
- **Left as born (stale under a name no one then holds; allowed, named for the ids point):** after the drop the old bracketed name stands in 77 sentence leaves (2 at K12-S6): the person's own edge sentences on an edge that also holds the namesake (16), L2's (2), and the no-id homes (another person's `secret`, `pressureSentence`, `prominentRelationship`). After a second rename they still read the old bracketed name, never the namesake.

### K12-S9: the AI copy follows every act (`results/s9/`)
- **The stopper** (READER 124d on 8f3883ada): `applyPersonRenameToAiData` returned a narrated save's AI copy WHOLE where the person rule is null, so after a drop the copy's card kept the old bracketed name (38 of 38), and "Gregor Weber" to "Schneider" left the copy's card behind.
- **Red first** (6a16725fc, through the real store with a narrated save): C dp-town-2, the drop then "Odalric Venn": the copy's card equals the record's after each act, its sentences as they stood, never "Odalric Venn the brewer's"; C dp-thorp-109, "Gregor Weber" to "Schneider" and back. Both red; green at d7468471f. The test's sentence helper was narrowed before the cure to the ruling's (a): a name KEY is not a sentence. Mutants S9-M1 (no key by equality), S9-M2 (the copy whole where the rule is null), S9-M3 (the line's whole-word fallback) each red; K2-10's `aiCopyRenamesInOrder` 7 of 7.
- **The 263 with a narrated copy** (`results/s9/census-summary.md`):

| the AI copy | the drop | the put-back | the drop, then a free name |
|---|---|---|---|
| the copy's card differs from the record's | **0** | **0** | **0** |
| copy SENTENCES pointing at the namesake | **0** | **0** | **0** |
| the copy byte for byte | | **253 of 263** | |

- **The remainder after the put-back, home by home (13 leaves):** 3 name keys (V dp-city-143, L2, as the record and the line); 10 goals keyed to the person, 9 people with NO namesake, where the goal printed the bare base and the put-back writes the full name (the line's copy writes the same; the record's keyed bare-base rule is record-only, L6).
- **Stale at K12-S9:** 1,010 copy leaves (247 people) after the drop and a free name; 935 of them the person's own edge sentences (the measure, `results/s11/red-first-and-measure.txt`). K12-S11 moved those.

### K12-S11: the copy's own edge follows by its own name keys (`results/s11/`)
- **Red first** (5f86a0b01, C dp-town-2 through the real store): after the drop and a free name, the copy's edges whose keys hold the factor and not the brewer follow to the new name, sentence for sentence as the record's. Red; green at 728fb6ccf. A fixture for each arm (his own edge moves; an edge holding both, the brewer's own edge, an edge holding neither and the prominent tie stay as they stood; the put-back byte for byte).
- **K12-S9's "no sentence of the copy moved after the drop"** is narrowed by this ruling to the sentences outside the person's own edges (they now follow at the drop, as the record's do).
- **The 263, the copy beside the line and the record** (`results/s11/census-summary.md`; the line by the same probe in a worktree at 08bbea4e7):

| the AI copy | the line 08bbea4e7 | **the tip** | the record |
|---|---|---|---|
| the copy's card differs from the record's (drop / put-back / drop then free name) | 0 / 0 / 0 | **0 / 0 / 0** | |
| sentences with no key pointing at the namesake after the drop / put-back / free name | 75 / 0 / 0 | **0 / 0 / 0** | 0 / 0 / 0 |
| leaves under the OLD bracketed name after the drop then a free name | 0 | **77** | 77 |
| byte for byte after the put-back | 52 of 263 | **253 of 263** | 262 of 263 |

- **The tip's 77, by home:** another person's `secret` 26; `pressureSentence` 9; `prominentRelationship` 24; the person's own edge sentences on an edge that also holds the namesake 16; 2 more own edge sentences. Stale under a name no one then holds; never the namesake.
- **The put-back's 13, re-counted:** the same as at K12-S9: 3 L2 keys; 10 goals keyed to the person, 9 people with no namesake, the bare base written as the full name (the line's copy writes the same).

### K12-S3: the later mention (`results/s3/`)
- **Measure first** (12:20 UTC, sent before the build): every person of C and V gave 351 / 285 sentences, all attributable by the generator's own gate, 0 ambiguous, back byte for byte in the simulation.
- **The proof through the writer** (`results/s3/prove-summary.txt`):

| every person whose sentence names them in full (or in the stripped possessive) and later by the generator's later word | C | V |
|---|---|---|
| people (towns) / sentences | 243 (243) / 352 | 210 (210) / 285 |
| later mentions LEFT: before the cure (ae0488ccc, the control) | 352 | 285 |
| later mentions LEFT: at the cure | **0** | **0** |
| rename back byte for byte | 243 of 243 | 210 of 210 |

- **The one C sentence** my measure-first counted apart from the reader's 352 is C dp-metropolis-98's. Its FIRST mention is the stripped possessive ("Hildigunn Illugason the exchange master's surety ...; Illugason would like ..."). The cure's own proof found it: red first fae010741, cured in 8b640c383.

### The whole measure at the tip (CONFIRMED)
- **At the merge 007f2c857**, again at the split's code (15bf4757a / e8b055ce1), and again at THIS TIP's code (K12-S7 on the merge of 08bbea4e7; 16:13-16:29 UTC): `results/merge08/k12d-summary-tip.txt` is BYTE-IDENTICAL to `results/merge124b/k12d-summary.txt`.
  - Generated old-name leaves: C 31,493 -> 0, V 31,141 -> 0.
  - The stripped possessive: 49 -> 0 and 78 -> 0.
  - Others unmoved: 2,319 / 2,319 and 2,305 / 2,305.
  - DM lines kept as typed: 22,877 / 22,877 and 22,571 / 22,571, their originals following.
  - Rename back: 4,621 of 4,624. The 3 exceptions are the named full-possessive exception.
- **Births:** 1,800 of 1,800 equal to the line **08bbea4e7**'s own, built in a second worktree at 08bbea4e7 and here (sha256 equal; `results/merge08/births-sha256.txt`).

## THE FIRST PAINT (K12-SIZE and K12-VITE; `results/size/R-sizes-cause.md`)
| first paint (the entry's static closure, 8 files) | raw | gzip -9 | Brotli q11 |
|---|---|---|---|
| eff69dc72 (= the line 08bbea4e7's src) | 1,211,785 | 386,830 | 324,619 |
| the merge, before the split | 1,213,458 (+1,673: NOT signed; K12-SIZE) | 387,576 | 325,419 |
| the split, with the vite row (e8b055ce1) | 1,212,677 (+892) | 387,374 (+544) | 325,026 (+407) |
| the line **08bbea4e7**, built (`results/merge08/sizes-summary.md`) | 1,211,785 | 386,830 | 324,619 |
| K12-S7 on the merge of 08bbea4e7, against 08bbea4e7 | 1,212,677 (+892) | 387,377 (+547) | 324,892 (+273) |
| K12-S9, against 08bbea4e7 (`results/s9/first-paint-tip.txt`; `lib/narrativeMutations.js` is lazy) | 1,212,677 (+892) | 387,376 (+546) | 325,035 (+416) |
| **this tip (K12-S11), against 08bbea4e7** (`results/s11/first-paint-tip.txt`; `index` +55: the eager `aiSlice.js` call hands the copy's two more rules) | **1,212,732 (+947)** | **387,421 (+591)** | **325,145 (+526)** |

- **Inside the signature:** +892 raw is inside the +1,000 signed at K12-SIZE, and 6 B over K12-S1's +886.
- **Per chunk:**
  - data +203: K12-S2's leaf exports, which the eager `townRename.js` reads for T2;
  - engine-core +5,653 and index -4,964: Rollup moves code between the two;
  - the other five chunks are byte-equal.
- **The person's rules ride `coherence-lazy`** with their one static importer, `factionRename.js`. The boundary test (`tests/build/personRenameLazy.test.js`) is 3 of 3, red first at 16b801c47.
- **The five conditions of the row (K12-VITE):** each is shown in `results/size/R-sizes-cause.md`.
  - The eager set equals eff69dc72's.
  - The `data` chunk is byte-equal with and without the row.
  - The lazy `engine` chunk's 48 static importers are unchanged.
  - 614 chunks, 468 re-hash.
  - No cited `vite.config.js:<line>` moves.
  - The row is its own commit (e8b055ce1).
- **At the tip, against 08bbea4e7:** 614 chunks on both, 486 re-hash; the lazy `engine` chunk's static importers 48 / 48, the same set; `FIX_B2_PINS` 12, unchanged (the K12-VITE row is a `FIRSTPAINT2_LAZY_DOMAIN` row, not a pin); `personRename.js` in `coherence-lazy` only.
- **tests/build (VERIFY_DIST=1) at the tip:** 13 failed | 621 passed | 6 skipped; the 13 by name EQUAL eff69dc72's, all the line's (the first-paint budgets, the worker ceiling, the stale edge bundle). engineChunkLazy 33 of 33, customContentCharsetLazy 9 of 9, personRenameLazy 3 of 3.

## THE GATES AT THE TIP (after the merge of 08bbea4e7 and K12-S7)
- **The merge 6d02bfe99:** a plain merge of `origin/lane/join-2026-11-14` at 08bbea4e7 (one test file, the lighting register and docs; no src). One conflict, the lighting register: taken from 08bbea4e7, then re-frozen by its door on a clean tree, the sum of both sides (82c9325cc: files 3,897 -> 3,902, titles 32,513 -> 32,554), and again for K12-S7's cases (432a93503: titles -> 32,555). The walker is 34 of 34 without the variable.
- **Registers by their doors, each its own commit:** the wiring census (c87f10359: its stamp counts one more src file, `personRename.js`; 0 rows, 0 census bytes; `--check` verifies 861 pools); writer-reach exits 0 (no `--write` needed).
- **124b's kind tests and `tests/architecture/powerKindNameReads.test.js` on this tip:** 8 files, 88 of 88.
- **The touching files** (`results/merge08/touching-files.txt`: the 101 of the merge plus `tests/build/personRenameLazy.test.js`; 102 files): 2,137 of 2,143 before the wiring census's door; then `proseWiringCensus` 79 of 79. The 4 left are the line's: `editCorpusRatchet` A3 / A4 / A7 and `proseComposed` A0b, red at 08bbea4e7 with the same titles (`results/merge08/touching-reds-at-08bbea4e7.txt`: 4 failed | 91 passed there, these two files run in a worktree at 08bbea4e7).
- **typecheck:ratchet** 167 of 167; **typecheck:domain:strict** 1,113 of 1,113; **check:observed-shape-readers** exit 0.
- **At K12-S11, the tip** (`results/s11/gates.txt`): touching 116 files, 2,234 of 2,247 with 9 skipped, the line's 4; VERIFY_DIST the line's 4 (vendorPdfLazy); `tests/lint` whole 3,458 of 3,462, the line's 4; ratchet 167, strict 1,113, observed-shape 0, writer-reach 0, wiring census verified, lighting census by its door (963432f21). First paint +947 raw, inside the +1,000 signed at K12-SIZE.
- **At K12-S9** (`results/s9/gates.txt`): the touching set grows to 116 files (every test of `narrativeMutations` / `applyCosmeticRename`), 2,230 of 2,243 with 9 skipped, the 4 reds the line's; VERIFY_DIST engineChunkLazy, personRenameLazy, customContentCharsetLazy green, vendorPdfLazy's 4 the line's; ratchet 167, strict 1,113, observed-shape 0, writer-reach 0, wiring census verified, lighting census by its door (d0fb75e01).

## THE NAMED LIMITS (corrected after READER 124d)
- **L0 (CORRECTED: not a limit).** The 116 / 162 "bare base elsewhere" leaves were the OTHER namesake's stripped possessive, rightly unmoved. My bare tool's pattern masked only the renamed person's own role. The reader's strict count in the person's sentence homes is 0.
- **L1 (held by a test).** A bracketed twin's possessive is held by construction, and the reader's mutant R3 reds "the bare rule's own do-nothing ...".
- **L2 (THE LINE's: the ids point).**
  - Renaming one of two people of one name moves both name keys (the join by name), on the line as here.
  - At this tip, a rename INTO another person's full stored name moves the card's name and no sentence (rule 4), so the two then print as one name. L2 in one act is V dp-city-143: "Rong Xu (the lady)" to "Rong Xu".
- **L2b (counted, for the ids point; narrowed by K12-S6 and K12-S7).** After a bracket drop, two people print by the same words. Edge sentences say whom they mean by the edge's own ids (rule 6); a leaf with no id is left as born where the new name is a namesake's form (rule 7). The put-back is byte for byte for **262 of 263** (the 1 is L2's three name keys, the line's own), and no leaf after the renamed person's own acts points at the namesake: NOT so for the namesake's own keyed goals after the namesake's rename (L2c). What stays STALE (under the old bracketed name, which no one then holds) after a drop and a second rename: the no-id leaves (another person's `secret`, `pressureSentence`, `prominentRelationship`) and the person's own sentences on an edge that also holds the namesake (16). Ids in those homes would let them follow.
- **L2c (K12-S10, READER 124d's probe 17; named for the ids point, not cured here).** After P's bracket is dropped ("Fang Sun (the stable keeper)" to "Fang Sun"), a goal keyed BY ID to the namesake Q ("Fang Sun (the dairy farmer)") does not follow Q's rename: its bare base "Fang Sun" is now P's FULL stored name, and the keyed rule's bare step does nothing where a stored name IS the base (`personRename.js :: personBareNameRewrite`, `townRename.js :: stepOver`). **148 of 150** such goals, in 102 pairs and 83 towns, then read P's full name (C dp-hamlet-139: Q renamed "Odalric Venn", a goal keyed to Q still reads "Make Fang Sun admit, in public, that they were wrong."). The line moves no goal, so its text is the same: no worse than the line. In the reverse order (Q's rename first) all 148 follow.
- **L3 and L4 (CORRECTED by READER 124d's F3).**
  - A person's rename refuses on a canon TOWN. The advance asks for a canon WORLD. `canonizeCampaignWorld` canonizes no member town, so a DRAFT town of a canonized world lives, and its people can be renamed.
  - The store's three cases of a write inside the rename's await hold (`personRenameDuringAdvance`).
  - A stale advance committing after a rename is the line's (PLAUSIBLE).
  - The lifecycle cases hold (the reader's rows X and X2).
- **F3 (named, NOT built here: point 124f).** A LIVED town keeps the person's old name in lived homes (`institutions[].impairments[].description`, `powerStructure.factions[].impairments[].description`, `activeConditions[].causes[].reason`: 15 leaves, 6 of 48 people, 16 towns) and in the campaign's stores (821 mentions), which the person's rename never opens. It is K2-12's twin for a person.
- **L5.** The PDF's bytes inside a test: the repo's reader decodes none of react-pdf's text (`results/tip/pdf-decoder-probe.txt`). The pdftotext measure holds it.
- **L6 (CORRECTED by K12-S9).** The AI copy's card and name keys follow every act, by equality, as the record's do (the drop, the put-back, a held new name, another man's surname). Its sentences take the rule (one pass, every printed form) where it is not null, and are left as they stood where it is null. Since K12-S11 the copy's own edges follow by their name keys. What stays record-only: the keyed bare base and the later mention. After the drop and a free name the copy keeps **77** leaves under the old bracketed name, the record's own 77 (the no-id homes and the edges that also hold the namesake), down from 1,010 at K12-S9; the line's copy keeps 0 but points 75 sentences at the namesake (`results/s11/census-summary.md`).
- **L7.** Not reached: cloud rows, the hosted database, the edge bundle (stale on the line).
- **L8 (THE LINE's; point 124e).** A POWER's rename doubles a new name that holds the old one: C 6,268 of 6,940 renames, V 5,668 of 6,416, identical on b340f50a0. The probe and its rows are in `results/L8/` for that builder.
- **L9.** A common word as a person's name ("Someone"), then renamed: the generator's own word is rewritten (the town's rule as copied: whole word, by case). On the line it does not move. The reader's hazard.
- **L10 (not mine; routed to the leak cure).** A share that is not full, then imported, carries no ledger, so the importer's rename rewrites the first DM's typed line.
- **L11 (CORRECTED by K12-S9).** A rename to a name another entity holds runs no sentence cascade (rule 4), so the sentences keep the old name, in the record and in the AI copy; the CARD's name moves in both (the copy's since K12-S9, by equality). Its reach is the new name equal, letter for letter, to a stored full name; the measure's plan renames to "Odalric Venn" and meets 0.
- **L12.** A power's printed forms come from its generated label (`faction`). A legacy record's `name` shields by its stored letters only (the observed-shape gate refuses a read of `factions[].name`).

## WHERE TO LOOK
- **The rule's homes:**
  - `src/domain/townRename.js` (eager: `rewrite`, `stepOver`, `ruleOf`, `printedFormsOf`, `townNameRewrite`);
  - `src/domain/personRename.js` (lazy: `personNameRewrite`, `personBareNameRewrite`, `personStepsOf`, `personShieldsOf`);
  - `src/domain/factionRename.js` (`withLaterMentions`, `applyNpcRenameToSettlement`, `rewriteSentences`);
  - `src/data/people/personMention.js` (the exported forms and `SENTENCE_BREAK`; the generator prints through them, and births are unchanged);
  - `src/generators/people/goals.js :: personName` (reads `bareNameOf`).
- **The tests:**
  - `tests/domain/personRenameReachesSentences.test.js`;
  - `tests/store/personRenameHeldForms.test.js`;
  - `tests/store/personRenameDuringAdvance.test.js`;
  - `tests/foundry/personRenamePrints.test.js`;
  - the moved pins in `npcRename`, `crisisRenameCascade` and `editCorpusRatchet`.
- **The tools:** `tools/` (the measure, the bare base, the PDF, the share, the corpus and later-mention probes, the census), and the reader's own at `origin/lane/reader-124d-2026-11-30`.

## K12-S13: THE AI COPY IS A SECOND TARGET OF THE RECORD's OWN RULE SET (PERSON-RENAME 3, 2026-12-01)

> Built by PERSON-RENAME 3, a seat of the fourteenth chair (session_019yED1NvWK6am5kNmc2radA), from 83a2faaa2. Commits: red a742eb8ed; cure 10eae9750; mutants 16398468f; 17463ae9e (the any-cast ratchet); results 086d539a6; the lighting census 94ab92635. It replaces K12-S9's key pass, K12-S11's edge rule and K12-S12's patch, and keeps their outcome. **Rule 8 above and L6 are superseded by this section**; every other rule and limit stands as written. The record's own cascade is byte-equal to 83a2faaa2's (`applyNpcRenameToSettlement`, `withLaterMentions`, `townRename.js`, and every old rule of `personRename.js`): the record's rows and the whole measure are unmoved by construction, and births are re-taken below.

**THE RULE NOW.** The copy (`aiData.aiSettlement`) is the record's deep clone with prose refined in place. A person's rename reaches it by `factionRename.js :: personAiCopyPass`, applied by `narrativeMutations.js :: applyPersonRenameToAiData`, which keeps no rule of its own:
1. the record's cascade, `applyNpcRenameToSettlement(copy, old, new, namesFrom)`, finds the same homes in the copy by the copy's own ids and keys (the card and every key home by equality; the goals keyed by id; the edges by their `from` / `to`; the no-id homes by the no-id rule; the DM's ledgers as the record's);
2. `namesFrom` is the record as it stood before the rename, read by the copy's keys (`personRename.js :: personNamesBefore`: a leaf where the record holds the new name and the copy the old one is read under the old one), because the store hands the copy on after the record has moved and the rules take their shields from the record before the rename, as the record's own cascade does;
3. the copy's own prose (every other leaf of the copy, and `aiDailyLife`) takes the record's no-id rule with its later mention; a leaf that IS the old name never does (a name moves only by its own home), and a home the cascade owns, the edit ledgers among them, is never run twice;
4. the narrative server's id tokens (`⟦entity:<id>|Name⟧`) are held out of both passes: the person's (its id one of the copy's card ids) takes the keyed rule, as an edge that says by id whom it means; every other token, and every `⟦pronoun:…⟧`, comes back as it stood. A copy whose text already holds the hold's mark (U+F8FE) holds no token out (fail closed);
5. the blob comes back as it was where nothing moved.

| item | red first (shown red at 83a2faaa2's src) | cure / proof at the tip | mutants (each red) |
|---|---|---|---|
| **THE BAR: on the 263, for each act, the copy's rows equal the record's** | a742eb8ed (`tests/store/personRenameAiCopyBar.test.js`): the copy differed from the record after the put-back, the drop then a free name, and a free name: 10 / 154 / 164 leaves (goals 10 / 148 / 158, edge sentences 0 / 6 / 6: the reader's own figures; `results/s13/red-first.txt`) | 10eae9750: for each of the 263 and each act (a free name; the drop; the drop then a free name; the put-back), the copy equals the record **leaf for leaf** (`results/s13/cure.txt`); probe 21 again, the table below | O1 (the shields from the record as handed), O4 (no cascade on the copy) |
| **probe 21: the 158 goals keyed by id follow; none left pointing at the namesake** | a742eb8ed: the copy 10 of 158 (the reader's); C dp-hamlet-139's case | **158 of 158 in the copy, as the record; 0 under the bare base** | O4 |
| **probe 22: an entity whose NAME is the person's old name is NOT renamed; the guard over every list home with a `name`** | a742eb8ed: C dp-thorp-109 (an institution "Gregor Weber"), C dp-town-2 ("Weekly market": `institutions[].name`, `availableServices.equipment[].name`), and a service alone (the no-id rule not null) | each kept in the copy as in the record; the guard walks every list home with a `name` (19 at C dp-town-2): **other entities' names moved: 0**; on the 263 the row is 0 / 3 / 3 / 0, the 3 being L2's keys, the record's own | S9-f re-matched (the old key pass), S9-f2 (the equality guard dropped) |
| **K12-S9: the copy's card always takes the name; never returned whole** | (kept) | the card after the drop, the put-back, the drop again and a free name, each a new blob; the 263: the card differs 0 / 0 / 0 / 0 | S9-d re-matched (a new blob where nothing moved), O4 |
| **K12-S10: probe 17 stays NAMED (L2c, the ids point)** | | the record's code is unchanged, and the copy follows the record, so L2c's 148 are the copy's too, as the record's: named, not cured | |
| **the id tokens move by id** | a742eb8ed: the factor's token kept the old bracketed name after the drop | the factor's token by id through the drop, a free name and the put-back (byte for byte); the brewer's token and a pronoun token as they stood; another entity's token showing the old name never moves | O2 (by the shown name, not the id) |
| **the copy's own prose: the record's no-id rule** | | a free name moves the copy's thesis and daily life whole; a new name that holds the old one is written once (K12-S1); null after a drop to a namesake's base, as the record's | S9-c re-matched (the homes run twice), O3 (no rule), O6 (no later mention: killed by a new case, the generator's own later-mention sentence in the copy's prose) |
| **the DM's words, in the copy** | | a goal the DM edited: the copy's field and ledger value as typed, the original follows, the copy equals the record | O5 (the ledgers no home) |
| **READER 124d's survivors on 83a2faaa2** | | S9-c, S9-d, S9-f, S11-M4 re-matched to the new pass: each red; N9b (a keyed goal without the later mention) killed by a new case (a goal keyed by id to the person that says the generator's later-mention sentence) | `results/s13/mutants.txt` |

**One test narrowed, and why (no assertion lost):** `personRenameAiCopy.test.js`'s case "Gregor Weber" to "Schneider" asserted no sentence of the copy moved. The record writes "Leave Schneider with no power …" into the goal keyed by id to him, so the copy now does too: the case asserts every OTHER sentence as it stood, the keyed goals as the record's, and the copy equal to the record whole. Its K12-S11 fixture is re-stated by ids (the copy carries them: 263 of 263), every arm kept, the prominent tie's key added.

### The 263, the copy beside the line, the last tip and the record (READER 124d's probe 21, unchanged; `results/s13/census-summary.md`)
| the AI copy, 263 people in 128 towns | the line | 83a2faaa2 | **the tip** | the record |
|---|---|---|---|---|
| leaves where the copy differs from the record, drop / put-back / drop then free / free | 1,007 / 558 / 1,499 / 1,007 | 0 / 10 / 154 / 164 | **0 / 0 / 0 / 0** | |
| the 158 keyed goals under the new name, drop then free / free | 158 / 0 | 10 / 0 | **158 / 158** | 158 / 158 |
| no-id leaves pointing at the namesake, any act | 70 after the drop | 0 | **0** | 0 |
| stale under the old bracketed name, drop / drop then free | 127 / 0 | 77 / 77 | **77 / 77** | 77 / 77 |
| byte for byte after the put-back | 52 of 263 | 253 of 263 | **262 of 263** | 262 of 263 |

### The tip's figures
- **Births:** 1,800 of 1,800 equal to the line 08bbea4e7's (sha256 of both corpora's files equal; `results/s13/births.txt`).
- **First paint, fresh builds of the line and the tip** (`results/s13/first-paint-tip.txt`): raw 1,211,785 to **1,212,699 (+914)**, gzip 386,830 to 387,386 (+556), Brotli 324,619 to 324,946 (+327); 83a2faaa2 was +947. Inside the +1,000 signed. Per chunk data +203, engine-core +5,653, index -4,942; the other five byte-equal. The copy's pass rides `factionRename.js` (lazy); the store's call imports it at the seam instead of `personRename.js`. `VERIFY_DIST=1` on the tip's dist: engineChunkLazy, personRenameLazy, customContentCharsetLazy, factionRenameDoorLazy green; vendorPdfLazy's 4 the line's.
- **Typechecks** (the lane push hook, 16:42-16:46 UTC): typecheck:ratchet 167 of 167; typecheck:domain:strict 1,113 of 1,113; lint 0 errors.
- **tests/lint whole** (after the census door, 18:03-18:19 UTC): 3,458 of 3,462; the 4 reds are the line's (siteCoherenceRatchet C1, proseCorpusBytes GZIP and RAW, proseComposed A0b). The first run, before the door, also showed the lighting census (the two new files) and the any-cast ratchet (`personNamesBefore` typed `any`, cured in 17463ae9e).
- **The touching set** (the 116 files of `results/s9/touching-files.txt` and the two new, 17:36-17:57 UTC): 2,250 passed, 9 skipped, 4 failed, the line's 4 (editCorpusRatchet A3 / A4 / A7, proseComposed A0b). check-observed-shape-readers, check-writer-reach, wiring-census --check: each exit 0.
- **Registers by their doors:** the lighting census only (94ab92635: files 3,903 to 3,905, titles 32,561 to 32,577; the walker 34 of 34 without the variable). No other register moved; no golden, budget or tuning value touched.
- **The town's and the power's kinds of `narrativeMutations.js` are byte-equal to 83a2faaa2's** (`applyRenameToAiData`, the power's path; `applyTownRenameToAiData`; `applyRenamesToAiData`; `classifyChange`: each function's text identical), for POWER-CASCADE 2's 124e to merge.
- **The whole measure was NOT re-run:** the record's cascade and rules are byte-equal to 83a2faaa2's (`git diff 83a2faaa2 -- src/domain/townRename.js` is empty; `factionRename.js` and `personRename.js` gained a function each and lost only K12-S11's `personAiCopyRules`, which the record never called).

### Three limits, NAMED (K12-S13)
- **L13. A copy narrated before a later card existed.** The copy holds no card for a person the DM added after the narrative was written: the cascade finds no home of that person in the copy, the copy's own prose takes the no-id rule with the record's shields (the person found under the new name), and there is no id token of that person to move. Re-narrating writes the card.
- **L14. A partial first-run copy.** Where the server's run finishes, the copy is its clone (a failed pass keeps the record's text), so every home is there. A copy built from the streamed fields alone (a run that did not finish: `lib/ai.js` sets each field it receives) holds only those fields: the cascade finds no `npcs` or `relationships` there, and that prose takes the no-id rule alone. (PLAUSIBLE: read, not executed.)
- **L15. `scrubClerkRegister` (`lib/ai.js`).** Every string the narrative stream delivers has its em dash made a comma join and its `!` a full stop, the clone's generated sentences included. Such a sentence in the copy takes the rule (whole word, the shields) but not the later mention, whose gate asks the generator's exact text. Counted (`results/s13/scrub-count.txt`): of the 325,000 person-sentence leaves of the 1,800 births (148,544 naming a person), the scrub changes **0**; so it reaches only the copy's own prose, never a born sentence the record also holds.

## K12-S14: THE COPY's NAME REFERENCES FOLLOW THE PERSON (PERSON-RENAME 3, 2026-12-01)

> The fourteenth chair's ruling of 18:52 UTC, on the fourth READER 124d's stopper against 5f510d6e7: K12-S13's guard ("a leaf that IS the old name never moves", probe 22's cure) also froze the copy-only fields that name the PERSON. The clone bar could not see them: the record holds no such field. Commits: red 9d7b2d730; cure 2a3def61b; each kind of other holder 757ffde22; mutants cd654eef6; another person of the exact name 16b8db7aa (below: THE CALL); the holder cases as literal it() calls 0e03b4d59; results 13fd01b54; the lighting census 8934a8aa9. **K12-S13's section above stands, amended by its rule 3 here.**

**THE CENSUS (read from the narrative server's passes, `supabase/functions/generate-narrative/prompts.ts :: REFINEMENT_PASSES`, `index.ts`, and the client's template narrative, `generators/aiLayer.js :: runTemplateNarrative`).** A NAME REFERENCE is a leaf the pass means to hold exactly an entity's name. The closed list (`factionRename.js :: PERSON_COPY_NAME_REFERENCES`):

| copy-only home | written by | what it is | what the pass does on a person's rename |
|---|---|---|---|
| `connectionsMap[].from`, `.to` | server, connectionsMap ("ONLY use names that appear in the provided NPCs / factions / institutions lists") | **name reference** | a leaf that IS the old name takes the new name where the old name was the person's alone (K12-S14); else left as it stood (counted); any other text: the record's no-id rule |
| `connectionsMap[].via` | server, connectionsMap ("<name or empty>") | **name reference** | the same |
| `frictionPoints[].who` | server, frictionPoints ("<named party or parties>") | **name reference**, of one party or several | the same; **CORRECTED at CUT-3 (K12-S20, F4):** since K12-S14's addendum and K12-S17 a `who` naming him beside another party takes the record's KEYED rule (the rule of a text that says whom it means: the person's forms, whole word, every other entity's printed form shielding), never the no-id rule and never walked as prose; where another entity held the exact old name it stays as it stood |
| `frictionPoints[].what`, `connectionsMap[].nature` | server | prose | the record's no-id rule |
| `thesis`, `narrativeNotes.*` | server (and the template) | prose, with the server's id tokens | the no-id rule; the person's `⟦entity:<id>|…⟧` token by id |
| `identityMarkers[]`, `dmCompass.hooks[]`, `.redFlags[]`, `.twist` | server (and the template) | prose | the no-id rule |
| `aiDailyLife.*` (server); `dailyLife.*`, `tabNotes.*` inside the copy (template) | daily-life passes; the template | prose | the no-id rule |
| `frictionPoints[]`, `connectionsMap[]` as plain strings | the template ("X reflects the settlement's public pressures.") | prose | the no-id rule |
| a record leaf the passes refine in place (`arrivalScene`, `settlementReason`, `coherenceNotes[]`, `stress[].summary`, `powerStructure.factions[].desc`, `institutions[].desc`, …) | server | the record's leaf, refined | a person home (`npcs[].goal / secret`, `relationships[]`, `prominentRelationship`, `pressureSentence`): the record's cascade, by the copy's ids; any other: the no-id rule |
| `aiData.chronicle` and the rest of `aiData` beyond the two narratives | client | history | never opened by a rename (as on the line) |

**THE RULE (K12-S14).** In a name-reference home a leaf that IS the old name takes the new name if, in the record as it stood before the rename, that exact name was held by the person and by NO entity the rename leaves in place: no power (its name or its label), institution, service, quarter, nor the town (`personRename.js :: personHoldsNameAlone`). Where one held it, the leaf is left as it stood (probe 22's outcome: another entity's own name never moves), counted, and named for the ids point. Every other home keeps K12-S13's guard.

**THE CALL (PERSON-RENAME 3, vetoable).** The ruling's item 2 lists "no other person" among the holders; its item 3 asks no leaf worse than the line. They differ on exactly two leaves (V dp-city-143: once "Rong Xu (the lady)" has her bracket dropped, the plain Rong Xu holds "Rong Xu" too; then the put-back, or a free name). There the record's own join by name renames BOTH cards (L2), so every holder of the old name takes the new name, and the line's reference follows them. 2a3def61b left those two leaves (stale under a name no one then holds); 16b8db7aa follows, as the line: another person of the exact name is not a holder that blocks, because the rename moves him too. Red first (the twin case at 2a3def61b's rule), then green; mutant M14-e (twins block) red. If the chair holds item 2 literally, 2a3def61b's rule is the one commit to restore, and the two leaves become a named limit.

| item | red first (at 5f510d6e7's src) | cure / proof at the tip | mutants (each red; `results/s14/mutants.txt`) |
|---|---|---|---|
| **THE BAR on copies the server's own passes built** (`tests/store/personRenameAiCopyServerBar.test.js`: the record's clone, a thesis, every pass's own `extract` and `apply`, `wrapEntityRefsInProse`, the client's `scrubClerkRegister`; the reader's fourth seat's method) | 9d7b2d730: **186** name-reference leaves of the 263 stayed under the old name | the 62 leaves that named a person at narration, four acts each: **62 of 62 follow, every act**; the leaves the narration kept say the record's words after every act; other entities' names moved 0 | M14-a (never followed), M14-i (asked of the renamed record) |
| **the two named cases** (C dp-thorp-109, a free name; C dp-town-2, the drop, the put-back, the drop and a free name) | red | from / to / via / who follow each act; a power's and the brewer's never move; a "who" naming two people by the no-id rule | M14-a, M14-c (`via` out), M14-d (`who` out) |
| **a holder the rename leaves in place keeps the reference as it stood** (an institution, a service, a power's label, a quarter, the town); **another person of the exact name does not** (the record renames both) | the twin case red at 2a3def61b | each left; the twin case follows; the card follows | M14-b (followed regardless), M14-e (twins block), M14-f (services), M14-g (the town), M14-h (powers, houses, quarters) |
| **K12-S13's guard elsewhere** (probe 22) | | a service, an institution of the person's very name: kept | S9-f and S9-f2 again |

**THE LINE COLUMN** (`tools/k12s14-probe.test.js.txt`, the bar's copy and rows as a probe; `tools/k12s14-probe-analyze.mjs`; `results/s14/probe-*`):

| 263 people; the 62 name-reference leaves that named a person at narration; acts: a free name / the drop / the put-back / the drop then a free name | the line 08bbea4e7 | 5f510d6e7 | **the tip** |
|---|---|---|---|
| references naming the person as the record's card does | 62 / 62 / 62 / 62 | 0 / 0 / 61 / 0 | **62 / 62 / 62 / 62** |
| reference leaves WORSE than the line's (the line's names the person, the tree's not) | | 187 | **0** |
| leaves the narration kept that differ from the record | 1,007 / 1,007 / 558 / 1,499 | 0 / 0 / 0 / 0 | **0 / 0 / 0 / 0** |
| other entities' names moved | 0 | 0 | **0** |

(The line's copy rule rewrites by whole word with no guard, so its references follow, and its other leaves carry the faults K12-S9 to S13 cured.)

- **Births** 1,800 of 1,800 equal to the line's (`results/s14/gates.txt`). **First paint**, a fresh build of the tip against the line's of 17:14 UTC: raw 1,211,785 to **1,212,699 (+914)**, gzip +544, Brotli +487 (the eager files are byte-equal to K12-S13's tip; the rule rides the lazy `factionRename.js` / `personRename.js`). VERIFY_DIST: the line's 4.
- **The gates** (`results/s14/gates.txt`): the touching set (119 files) 2,263 passed, the 4 reds the line's (editCorpusRatchet A3 / A4 / A7, proseComposed A0b); `tests/lint` whole 3,458 of 3,462, the line's 4; typecheck:ratchet 167; typecheck:domain:strict 1,113. One register by its door, last: the lighting census (8934a8aa9).
- **The mutants were run** against the holder cases in their looped form; 0e03b4d59 rewrote that loop as literal `it()` calls with the same assertions.

## K12-S15 WITH K12-S14's ADDENDUM: THE SHIELDS BY ID; A NAME REFERENCE IS NO SENTENCE; THE LIMITS AS MEASURED (PERSON-RENAME 3, 2026-12-01)

> The fourteenth chair's addendum to K12-S14 (19:13 UTC) and ruling K12-S15 (20:16 UTC) on the fourth READER 124d's FINAL on 5f510d6e7 (`FINAL-4-READER-124D.md`, lane/reader-124d-2026-11-30 at 84208d871). Commits: red a742eb8ed; cure 940dad367; mutants 4722b6b1d (and the R15 case); the gates 28c56d6bd; the strict typecheck's cure d00c752f9 (a helper moved above a JSDoc block, no runtime change); the lighting census 964a72f0d. **The K12-S13 and K12-S14 sections above stand, amended here: their L13, L14 and L15 are REPLACED by the ones below.**

| item | red first | cure / proof at the tip | mutants (each red; `results/s15/mutants.txt`) |
|---|---|---|---|
| **addendum (2): a name reference is never walked as prose** (`narrativeMutations.js :: applyPersonRenameToAiData` takes the pass's `references` as a set: a whole name moves under K12-S14's rule, any other text there stays as it stood) | at 4b14c3c7b's src: a two-party `who` rewritten as prose; at 5f510d6e7's src: V dp-city-5's "Messalina Ravilla (the grove elder) (the grove elder)" | the two-party `who` as it stood; V dp-city-5's drop and put-back byte for byte; **the copy the server built back byte for byte after the put-back 262 of 263** (the record's; the one is L2, V dp-city-143) | M15-b (walked as prose again) |
| **addendum (1): 62 of 62** | (K12-S14's red) | the server bar: 62 of 62 every act, 0 worse than the line | M14-a to M14-i re-matched |
| **item 2: the shields BY ID** (`personRename.js :: personNamesBefore` pairs a list's entries by `id`, a crisis lever by `holderId`, the n-th of a repeated id with the n-th; an entry with no id, or none in the copy, takes no shield from the copy) | at 4b14c3c7b's src: the reader's lost-card shape over the 263 (the record without its first card, the copy with it): **904** added disagreements after the drop, **13** after a free name (the reader's figures to the leaf); C dp-town-2's first card lost | **0 and 0** (`tests/store/personRenameAiCopyBar.test.js`, K12-S15's block): every leaf both hold agrees after each act wherever it agreed before; nothing remains to count by home. The line under the same shape: 985 after the drop, 1,008 after a free name (the reader's count) | M15-a (by place again), M15-c (an id-less entry by place: the contract assertion), R19 |
| **the reader's holes** | | R9: a person only the daily life names, a new blob returned; R15: `personNamesBefore`'s contract asserted directly (it reads back only where the copy holds the old name at that id; another person who already held the new name stays under it; an id-less entry as the record holds it), and a reference renamed INTO a house's exact name follows; R19: the record lost the brewer, every shared leaf agrees | R9, R15, R19 (R15 survived its first case: under K12-S15 its only reach is another person of the new name, where every rule does nothing either way, so the contract is asserted) |

### THE NAMED LIMITS, AS MEASURED (replacing K12-S13's L13 to L15)
- **L13. A card added to or lost from the record after narration.** APPENDED (the DM layer adds a newcomer): the copy holds no card for it, so the cascade finds no home of it, and the copy's prose takes the no-id rule with the record's shields; the reader's S7 (the later card renamed, then the person): 0 added disagreement, 36 of 36. LOST (a party's removal writes `npcs.filter(...)` into the record; the copy keeps the card): the shields are read by id (K12-S15), so every leaf both hold agrees, 0 added on the 263 after the drop and after a free name; the lost card's own leaves (the copy's alone) take the record's rules with the record's shields, never shields of their own.
- **L14. A partial first-run copy: the product keeps none.** A stream with no `done` throws (`lib/ai.js`), and the store's catch clears the partial and persists nothing (`aiSlice.js`: `if (!isRegenerate) state.aiSettlement = null`; PLAUSIBLE, read). Were one kept, the streamed `npcs` field holds every card with its ids and keyed goals, and the cascade moves them as the record's (the reader's run on C dp-thorp-109, C dp-town-2, C dp-hamlet-139); it holds no `relationships`.
- **L15. `scrubClerkRegister` (`lib/ai.js`).** Every string the narrative stream delivers has its em dash made a comma join and its `!` a full stop, the clone's leaves included: over the 1,800 births it changes **1,932 born leaves in 1,224 towns** (`economicState.economicComplexity` 923, `safetyProfile.safetyLabel` 557, `powerStructure.stability` 354, `foodSecurity.label` 45, `settlementReason[]` 27, `primaryExports[]` 26), and **0 person sentences, 0 leaves naming a person** (the reader's count, and this seat's over the person homes: `results/s13/scrub-count.txt`). So no rename meets a scrubbed leaf; such a leaf in the copy differs from the record's by the scrub alone, before and after any act.
- **L17 (THE LINE's; NOT BUILT in 124d; INBOX for the line: `INBOX-LINE-UNDO-AI-COPY.md`). The undo restores the record and never the AI copy.** `settlementVersionHistoryActions.js :: revertToSnapshotAction` writes `settlement` only. After a rename and the dossier's undo, the DM's narrated page (and the DM Compass tab, the PDF's AI appendix) shows the NEW name while the dossier shows the old: 36 of 36 people, 325 leaves at 124d's tip (the line 36 of 36, 304). The redo agrees again; a new rename from the undone state leaves the copy on the first new name.
- **L2 (amended: the twin's id token).** Where two people hold one exact name (V dp-city-143, "Rong Xu (the lady)" dropped to "Rong Xu" beside "Rong Xu"), the record's join by name renames both cards; in the copy the person's ids are read by that name (`personAiCopyPass :: ids`), so the namesake's id token moves with the person's: 1 token, after the put-back and after a free name, as the record's L2 keys do (3).

### The tip's figures (K12-S15)
- **Mutants:** 17 planted (`tools/k12s15-mutants.py`, `results/s15/mutants.txt`): R9, R19, M15-a, M15-b, M14-a to M14-i, S9-f and S9-f2 red at once; R15 and M15-c red by the contract assertion. 17 of 17.
- **Births** 1,800 of 1,800 equal to the line's. **First paint**, a fresh build: raw **+914**, gzip +551, Brotli +542 against the line (the eager files' raw bytes equal K12-S13's tip; the rules ride the lazy `factionRename.js` / `personRename.js`). VERIFY_DIST: the line's 4.
- **The touching set** (119 files) 2,273 passed, the line's 4; **`tests/lint` whole** 3,458 of 3,462, the line's 4; typecheck:ratchet 167; typecheck:domain:strict 1,113 (after d00c752f9: at 4722b6b1d it refused personRename.js's 4, a JSDoc separated from its function). One register by its door, last: the lighting census (964a72f0d).
- **What the clone bar and the server bar now hold together:** the clone bar (copy = record leaf for leaf, 1,052 acts); the lost card (0 added); the server-built copies (62 of 62; the leaves the narration kept say the record's words; other names 0; the put-back 262 of 263; V dp-city-5 byte for byte).

## K12-S17: A NAME REFERENCE NAMING HIM BESIDE ANOTHER PARTY FOLLOWS; THE EXHAUSTIVE BAR BESIDE THE LINE (PERSON-RENAME 3, 2026-12-02)

> The fourteenth chair's ruling of 23:13 UTC on 2026-12-01, on the fifth READER 124d's stopper against a9652ae56: a `frictionPoints[].who` naming the person beside another party ("Itzel Hau (the alewife) and Jade Ahau", the server's own answer shape) stayed under the old name after a free name, the drop, and the drop then a free name; the line moves it. Commits: red db7dd48f4; cure 147163750; the holder cases 18445f8a2, 1ab9854a6; the gates 18d3ab194; the lighting census 654c0a13b. **K12-S15's census row for `frictionPoints[].who` ("a leaf naming more than one is left as it stood") is REPLACED by this section.** `personRenameAiCopyHomes.test.js`'s two-party pin was this branch's own (K12-S15): re-pinned to the right outcome, with M17-a red on it.

**THE RULE NOW (in a name-reference home).** Where the old name was the person's alone (K12-S14's guard: no power, institution, service, quarter nor the town held the exact old name in the record before the rename), a leaf that IS the old name takes the new name, and a leaf naming him beside another party takes the record's KEYED rule (the rule of a text that says whom it means: the full name and the stripped possessive, every other stored name shielding), so "Itzel Hau (the alewife) and Jade Ahau" follows the drop ("Itzel Hau and Jade Ahau"), the put-back and a free name, and the namesake's "Itzel Hau (the innkeeper) and …" never moves. Never where a new name that holds the old one already stands in the leaf (no bracket written twice). Where another entity held the exact old name, the reference stays as it stood, the two-party one too.

**THE EXHAUSTIVE BAR** (`tools/k12s17-probe.test.js.txt`, `tools/k12s17-analyze.mjs`; `results/s17/probe/`). The 263 people in 128 towns; copies built by the server's own passes in their answer shapes, with a daily life naming people; four acts from a fresh open through the real store; EVERY string leaf of the copy and its daily life, the line's beside the tree's. A leaf is WORSE where the tree's still carries the person's original full name or its stripped possessive and the line's same leaf does not (after the put-back: where it differs from the narration and the line's does not), or carries a doubled bracket the line's does not. Each count is split: copy-only / the record's own words (the record holds that very text at that path).

| act | a9652ae56: worse | **the tip: worse** | the tip: better than the line |
|---|---|---|---|
| a free name | 29 / 0 (the two-party `who`) | **0 / 0** | 63 / 64 |
| the drop | 122 / 48 | **93 / 48** | 58 / 64 |
| the drop, then a free name | 123 / 52 | **94 / 52** | 0 / 0 |
| the drop, then the put-back (against the narration) | 0 / 0 | **0 / 0** | 558 / 0 |
| a doubled bracket, any act | 0 | **0** | |

**WHAT REMAINS after the drop is ONE class, K12-S7's** (sent to the chair between 23:24 and 23:31 UTC on 2026-12-01, after the measure, for its ruling; L18 below until it rules): the drop's new name is the namesake's bare base, so a leaf with no id is left as born, stale under the old bracketed name no one then holds; the line writes the bare base there, which then names the namesake. Copy-only, after the drop (the drop then a free name): `frictionPoints[].what` 42 (42), daily life 27 (27), and the AI-refined copies of the record's no-id homes, `pressureSentence` 9 (9), `npcs[].secret.what` 8 (8), `prominentRelationship.phrasing` 7 (8). The record's own words: the record's stale class itself (L2b's 77 at these towns: `secret` 18, edges 17 (18), the prominent tie 13 (16)).

- **L18 (NAMED, pending the chair's ruling on this seat's message after the measure (23:24-23:31 UTC on 2026-12-01)).** K12-S7's stale class in the AI copy: after a drop to a namesake's bare base, a copy leaf with no id (the copy's own prose, the daily life, and the AI-refined copies of the record's no-id homes) is left as born under the old bracketed name, as the record's own no-id leaves are (L2b); the line writes the bare base there, naming the namesake. Counts per act and home in the table above. Moving them would make the copy say what the record refuses to say.

| item | red first (at a9652ae56's src) | cure / proof at the tip | mutants (`results/s17/mutants.txt`) |
|---|---|---|---|
| the two-party reference follows (the stopper) | the server bar's (5): 29 leaves after a free name; C dp-thorp-109; C dp-hamlet-139's drop / put-back / drop / free name | 0; both named cases green, back byte for byte | M17-a (never follows), M17-c (the no-id rule there) red |
| a holder of the exact old name keeps the two-party reference too | | each holder (an institution, a service, a power's label, a quarter, the town) | M17-d red (the service case: the one holder the keyed rule itself does not refuse) |
| no bracket written twice | | (5): 0 doubled in any act | M17-b EQUIVALENT by reading: a reference the drop left is one whose exact old name a non-person entity held, and that stored name shields the full name in the put-back's keyed rule |
| K12-S14 and K12-S15 kept | | the server bar: 62 of 62, the put-back 262 of 263, V dp-city-5 byte for byte, other names 0; the lost card 0 / 0; the clone bar | |

### The tip's figures (K12-S17)
- **Mutants** (`tools/k12s17-mutants.py`, `results/s17/mutants.txt`): M17-a, M17-c red; M17-d red by the holder cases' two-party who; M17-b equivalent by reading (above).
- **Births** 1,800 of 1,800 equal to the line's. **First paint**, a fresh build: raw **+914**, gzip +553, Brotli +480 against the line. VERIFY_DIST: the line's 4.
- **The touching set** (119 files) 2,275 passed, the line's 4; **`tests/lint` whole** 3,458 of 3,462, the line's 4; typecheck:ratchet 167; typecheck:domain:strict 1,113. One register by its door, last: the lighting census (654c0a13b). A container restart at 00:43 UTC killed one `tests/lint` run; nothing was lost (every commit was on disk); it was run again whole.

## CUT-3: THE GUARD (PERSON-RENAME 4, 2026-12-02)

> The owner's word (about 02:15 UTC on 2026-12-02, "do what you recomend") on the fourteenth chair's road B: CUT-2 reversed, 124d in this release WITH A GUARD at the rename's door. Rulings since: K12-S21 (02:31 UTC: the guard IS the rule's own null set), K12-S22 (02:42: the dead count; the set-ups by the line's road; the naming doors guarded; the words), K12-S23 (02:50: the naming doors refuse AT AUTHORING). Base: 20017cd49 (96e6b30f7's code, F1 cured). Commits: G0 229538fcc; red b046533b2; cure 340411b4c; set-ups cdc20fefe; type 8fac589b5; the naming doors 72a05c06d; G4 cf4cae77e; the TIP section and the walk's rows ec00614ca; first paint and the final layout 46151e8c9; three gates cured by the code 572c034e0; the lighting census f31d53dbb (its door, last); this record.

### THE RULE (what a DM meets)
- **A person's rename is REFUSED, the record, the campaign and the AI copy byte for byte untouched,** where the new name is one another entity of the town already goes by in a printed form the product itself uses for it: another person's full name (x, its bracket kept), another person's bare base (b, a bracket dropped while a namesake remains), another person's given name or surname standing alone, a stripped possessive, an institution's name, a power's name, label or article or sentence forms, a quarter's name, the town's own name.
- **By construction, not by a list of its own:** `personRename.js :: personRenameCollision` reads the sentence rule's own shields (`personShieldsOf`: `held`, the full stored names, K12-S4; `forms`, every other printed form, K12-S7) of the record as it stands; it refuses exactly where the rule would go null for a COLLISION OF THE NEW NAME. Asserted over every name three towns go by (`personRenameGuard.test.js`): where the guard refuses, the rule is null.
- **Compared as the record compares:** trimmed on both sides, case kept (`fang sun` is not `Fang Sun (the stable keeper)`'s base and is not refused), the bracket by `bareNameOf` (" (" to the end). **Every card counts, the dead included** (K12-S22 (1)): the join by name reads no status, and no sentence calls a holder "living".
- **NOT refused:** a name no other entity goes by; the person's own born or earlier name put back where no other holds it; a bracket dropped where no namesake remains (V dp-city-5's grove elder); the person's OWN forms; the OLD name's being another's form (a born collision, L3).
- **The doors** (G0, 10 roads; `results/cut3/g0-doors-probe.txt`): the three RENAME doors pass ONE domain function at two seams: the store's `renameNpcImpl` calls `factionRename.js :: applyPersonRename` (the guard, then the cascade; the card editor's free-cascade field; a staged 'rename-npc'), and the Library's `npcRenameChanges` ("Edit names") asks the guard first. The cascade itself stays unguarded: the AI copy takes it after the record moved, and a town an earlier line left with a drop or a twin stays loadable and editable. The two NAMING doors (K12-S22 (3), K12-S23) refuse AT AUTHORING by the same function with the new person standing in the town (`personNamingCollision`): the editor's add-person decree at staging (`stageAddDecreeIntent`, the shell hands the check in), the event composer's Apply and its batch cart, and the Surveyor's applied proposal (`components/edit/personNameRefusal.js :: withNamingGuard`, which also holds the one wording of every refusal). **The mutator is not touched** (`mutateEntities.js` is the line's): a stored log holding such a person replays whole (tested). Engine roads (a successor, tick founders and practitioners, births, rerolls, imports, undo) are outside the guard on purpose.

### WHAT THE DM SEES (G2; ON THE OWNER's VETO LIST, words to his users; renders `results/cut3/g2-renders.png`, `.html`)
| where | x (another person's exact name) | b (the bare base a namesake's name carries) |
|---|---|---|
| the card editor's refusal box (a rename; `{field}` is the row's label) | "Fang Sun (the stable keeper) is already the name of another person here, so Name is unchanged." | "Fang Sun is already how this town names Fang Sun (the stable keeper), so Name is unchanged." |
| the Library's "Edit names" row (it said NOTHING before; the row stays open) | "... is already the name of another person here, so the name is unchanged." | "... is already how this town names Fang Sun (the stable keeper), so the name is unchanged." |
| a NEW person (the add-person errand's line; the composer's box after "✕ The world refuses: "; the batch cart after "✕ ") | "... is already the name of another person here, so the new person needs another name." | "... is already how this town names Fang Sun (the dairy farmer), so the new person needs another name." |
- The words in `{who}` for a full name: "another person here", "an institution here", "a power here", "a quarter here", "this town". The composer's code `npc_name_taken` has a fallback line no composer path reaches: "That name is already one this town uses, so the new person needs another name."
- **The Surveyor** reports a refused proposal in its own existing form, the veto's code in its "Failed:" line ("Add an NPC (npc_name_taken)"), as it reports every other veto; the worded line rides the veto's `detail` unread. Named (L7).

### THE BAR (G3): THE FIFTH READER's WALK WITH THE GUARD (`tools/cut3-walk.test.js.txt` from its `zz_r5_walk`, `tools/cut3-walk-run.sh`, `tools/cut3-walk-analyze.py`; rows `results/cut3/walk/`)
- **Who:** the reader's 15 people of the nine act-order towns and **30 more** bracketed people with a same-base namesake (the clone bar's towns in order, 15 on C and 15 on V): **45 people**.
- **The alphabet:** the reader's {f, fr, b, P, x} and K12-S21's letters {another's given name alone, another's surname alone, an institution's name, a power's label, a quarter's name, the town}; every order up to length 4; a refused act ENDS its chain. Copies built by the server's own passes (the reader's shape B, its seven references planted).
| | the tip (the guard) | the line 08bbea4e7, the same surviving chains |
|---|---|---|
| refused acts, each byte for byte (record, campaign, copy) | **5,400 of 5,400** (675 per letter: b, x, w1, w2, in, pw, q, t) | (no guard) |
| surviving nodes (the orders over f, fr, P) | 1,350 | 1,350 |
| a surviving chain holding x or b | **0** | |
| I1 (a doubled or stacked bracket, a bracket before its own possessive, a doubled word), record / copy | **0 / 0** | 0 / 0 |
| I2 (a leaf naming a living person it did not name at birth), record / copy | **0 / 0** | 0 / 0 |
| another entity's stored name moved (I0) | **0** | |
| WORSE than the line, leaf-nodes, record / copy | **0 / 0** | |
| better than the line (the line leaves the sentence under a name the person no longer bears) | **3,620 / 520** | |
| a chain ending in the put-back: record / copy byte for byte as born | **450 / 450 of 450** | 450 / 450 |
| straight replays from birth equal to their nodes | 135 of 135 | 135 of 135 |
- **No failing chain holds neither x nor b** (the STOP of the start file did not fire): every one of the reader's failures sat in a chain the guard now ends.
- **The single acts on the 263 as before** (the bars, green at the tip, with the drop reached by the line's road where the guard refuses it: 247 of 263 drops are refused in the product, the other 16 drop a bracket no living namesake's base shares): the exact references 62 of 62 every act; the composed references (F1) 0 worse; the put-back 262 of 263 (L1's one); V dp-city-5 byte for byte; the lost card 0 / 0; the clone bar (`personRenameAiCopyServerBar`, `personRenameAiCopyBar`, 14 of 14).

### THE SET-UPS (K12-S22 (2)): 30 sites in 5 files; every assertion kept (`results/cut3/g1-refused-setup-sites.txt`)
A set-up act the guard now refuses is asserted REFUSED (the record and the saves byte for byte), then reached by the line's road (`tests/helpers/refusedRenameLegacyRoad.js :: refusedThenAsTheLine`: `renameNpcImpl` as it stood, the guard left out). Where a loop's acts are refused only sometimes, the domain's own verdict decides per act (`renameAsTheLineWhereRefused`).
| file | sites | what the set-up did | what it does now |
|---|---|---|---|
| `personRenameHeldForms.test.js` | 12 fixed (59, 71, 80, 99, 132, 144, 151, 160, 194, 201, 226, 236) + 1 loop (113) | the drop (b), x at V dp-city-143, "Petrov" (a surname), a house's name, through the store | asserted refused; the line's road; K12-S2/S4/S5/S6 assertions untouched |
| `personRenameAiCopyHomes.test.js` | 5 fixed (65, 104, 191, 301, 345) + 4 per act (122, 221, 234, 325: R19's drop is NOT refused, its namesake lost) | the drop; "Weekly market"; "Subsistence farming" | the same |
| `personRenameAiCopy.test.js` | 3 fixed (60, 79, 92) | the drop; "Schneider" | the same |
| `personRenameAiCopyBar.test.js` | 3 per act (83, 86, 139) | the drop over the 263: **it had passed VACUOUSLY under the guard** (nothing moved, so the copy equalled the record) | per act |
| `personRenameAiCopyServerBar.test.js` | 2 per act (156, 159) | the drop over the 263 | per act |
(Line numbers before the conversion. `editSlice.test.js` A3's pin 7 to 8 and `addDecreeIntent.test.js` A5's matrix gained `name_taken`, each by its own door, K12-S22 (4).)

### THE MUTANTS (`results/cut3/mutants.txt`; `tools/cut3-mutants.py`, `tools/cut3-g4-mutants.py`)
**27 planted alone, 27 red** on the final layout: G1 to G10 (the guard, its seams, its words), N1 to N9 (the naming doors; N9, the Surveyor's, SURVIVED its first run and was killed by the panel test then added), and the G4 eight (the reader's five holes X3, X11, X12, X13, X19, each now an assertion in `personRenameCopyReferences.test.js`; F3's closed list read from the passes, two mutants; the guard's trim). On the first layout a producer's second ask was EQUIVALENT (one microtask after the await) and the trim survived until its assertion was added; the second ask is gone with `applyPersonRename`.

### THE GATES (G5; `results/cut3/gates.txt`, `results/cut3/import-graph-slice.txt`)
- **Births** 1,800 of 1,800 byte-equal to the line's (C `05a0a5f1…`, V `65144b7f…`, the files themselves).
- **First paint**, fresh builds of the line and the tip: raw **+989** (1,211,785 to 1,212,774), gzip +607, Brotli +563; signed +1,000 raw. The K12-S17 tip stood at +914; the guard's whole eager cost is `renameNpcImpl`'s return of `{ refused }` and the chunk entry of ONE new lazy module (`components/edit/personNameRefusal.js`). Measured on the way and cured before this record: two lazy exports called from the store and three small new modules (+1,156, then +1,024): each new lazy module mints a chunk whose preload entries ride the entry. The eager set is identical (348 = 348); `personRename.js` is lazy (`personRenameLazy` green on the tip's dist). `VERIFY_DIST=1 tests/build` whole: the line's 13 reds by title on both trees (the committed generation bundle and worker; the first-paint budget pins), nothing else.
- **typecheck:ratchet** 167 of 167; **typecheck:domain:strict** 1,113 of 1,113.
- **`tests/lint` whole:** 3,458 of 3,462 at f31d53dbb, exactly the line's 4 by name (proseComposed A0b, proseCorpusBytes RAW and GZIP, siteCoherenceRatchet C1).
- **The registers, each by its own door, the lighting census LAST** (f31d53dbb: files 3,906 to 3,910, credited 3,385 to 3,389, titles 32,602 to 32,628, suiteTitles 9,130 to 9,142; 34 of 34 without the variable). Three gates that reddened on the way were cured by the CODE, no register moved: the any-cast ratchet (`holderOf`'s record typed as `any`), the ruin-filter roster (`holderOf` read `institutions[]`: it reads none now, what remains is a house), the observed-shape gate (`factions[].name`, no writer: the label only).
- **The touching set at the tip** (the 26 rename files, the bars, the new files, the doors' components, the editor's and the decree's slices, the composer's and the Surveyor's tests, the veto parity walker): **40 files, 448 of 448**, each file named in `results/cut3/gates.txt`.

### THE NAMED LIMITS AT CUT-3 (one list, numbered without a gap; it supersedes every earlier list above)
- **L1. Twins (the old L2; the ids point).** Two people of one exact name: renaming one moves both name keys (the join by name), on the line as here. Exact twins at birth: **0** on C, V and the soak (K12-S21's census); the guard closes NEW ones by a rename and by a naming. A town that holds twins (an import; an earlier line) keeps them; the put-back's 1 of 263 (V dp-city-143) is that class.
- **L2. What the guard makes UNREACHABLE FOR NEW ACTS, said as such.** A town an earlier line left after a drop to a namesake's base or a rename into another's exact name keeps what the reader measured there: K12-S7's stale class (the old L2b, L2c, L11, L18: no-id leaves left as born under the old bracketed name; 77 in the record), F2's doubled form under act orders (75 record leaves on fr > b > f > P), the "x > b" put-back short (72 of 112). No act a DM can take now produces them.
- **L3. Born collisions (K12-S21 (2)).** A person BORN under another entity's printed form: **5** (C 0; V 1, dp-city-143 "Rong Xu"; the soak 4: soak1k-749, -814, -863, -995), each a bare base. After a plain free rename the copy keeps **3** leaves each under the old name (`frictionPoints[].what`, the planted answer shape: 15 leaf-acts worse than the line), by K12-S2 (2); the record is better than the line by 13 (`results/cut3/walk/born-*.jsonl`).
- **L4. An entry with no id** (K12-S20, F4): every exact reference of the copy stays under the old name (146 of 146, the fifth reader's plant). LATENT: no writer of an id-less card found.
- **L5. Engine-named people are outside the guard, on purpose** (K12-S22): a successor, tick founders and practitioners, births, rerolls, imports. Exact twins at birth 0; successors and tick founders NOT measured.
- **L6. An event already QUEUED on a clock-bound town is not re-checked at the tick.** It was checked when the DM queued it (the composer asks before `applyEvent`, which queues); a rename or naming between the queue and the tick reads the record, which does not yet hold the queued newcomer, so the two can meet at the tick. Not counted: no corpus of queues.
- **L7. The callers that reach `applyEvent` with an ADD_NPC (or ASSIGN_NPC_TO_ROLE)**, by a search of `src/`: the composer's Apply and batch cart (AUTHOR: checked); the Surveyor's applied proposal and its same-session recovery (AUTHOR: checked by the wrapped `applyEvent`; its "Failed:" line shows the code); `SuccessorPrompt` (pre-fills the composer: checked there); `drainQueuedEvents` (REPLAYS a queued event: not checked, L6); undo (a snapshot, no replay); `contentSampleCategoryFixtures.js` (a content fixture through the pure pipeline: SET_PRIMARY_DEITY, ADD_FACTION, APPLY_STRESSOR, no ADD_NPC); the user-route charter (CREATE_ROUTE) and the deity helpers (no ADD_NPC). The AI narrative writes no name (`aiOverlayVerifier.js` refuses a renamed entity).
- **L8. A service's name** is no holder of the sentence rule, so the guard does not refuse it (a reference left by K12-S14's holder rule; F5, the line's: a stored name equal to a new name that holds the old one, "Gregor Weber Hall Hall", planted, 0 on born towns).
- **L9. The undo restores the record and never the AI copy** (the old L17, the line's; `INBOX-LINE-UNDO-AI-COPY.md`).
- **L10. A lived town's homes** (the old F3, point 124f): impairment and condition texts and the campaign's stores keep the old name.
- **L11. The AI copy's own edges of narration** (the old L13 to L15): a card added or lost after narration; a partial first-run copy (the product keeps none); `scrubClerkRegister`.
- **L12. A common word as a person's name** (the old L9), rewritten by whole word, by case.
- **L13. A power's legacy `name`** shields by its stored letters (the old L12); a power's rename doubling (the old L8, 124e's).
- **L14. The PDF's bytes inside a test** (the old L5); **L15. not reached:** cloud rows, the hosted database, the edge bundle (the old L7); **L16. a share imported without its ledger** (the old L10).
- **CORRECTED at CUT-3:** the K12-S14 census's `who` row (above, in place).

## K12-S25 TO K12-S34: A NEW NAME MUST BE NEW TO THE TOWN; READER 124d's FINAL 6 AND ADDENDUM 6 ANSWERED (PERSON-RENAME 4, 2026-12-02)

> The fourteenth chair's rulings on READER 124d's sixth reading of 412d798ac: K12-S25 (the lookups; the grid; conservation), K12-S26 (the text; the holders), K12-S27 (both directions), K12-S28 (the family case stays open; the text sentence reworded), K12-S29 (this seat's predicate, accepted: it replaces K12-S26 (1)(a) and K12-S27 where they differ), K12-S30 (the copy's bracket-kept possessive; the grid extended), K12-S31 (L17), K12-S32 (the keyed homes; L16 below), K12-S33 (FINAL 6: one table), K12-S34 (ADDENDUM 6). Commits: red first db2f4f885; the guard d8a0954be; K12-S30 to K12-S34 1c15d9761 (pushed as work in progress, not offered); the tip: this record's commit, named in the "TIP? 124d" message.

### THE RULE (one function, `personRename.js :: personNameRefusal`, asked by every rename and naming door with the save's AI copy)
A person's rename, or a new person's name, is REFUSED (the record, the campaign and the AI copy byte for byte untouched) where:
1. **K12-S21's rule null set** (`personRenameCollision`): another entity's full stored name or printed form.
2. **A lookup folds it onto another card** (K12-S25): `personLookupKey`, the kernel slug over the name's decomposition with its marks dropped, the coarsest fold of every lookup by name (`findNpc`, `localNpcId`, the dossier search, the entity anchors, the registry and kernel slugs, the gallery key). A test holds every lookup's fold inside it over every variant of every born name of two towns (case, doubled / no-break / tab space, curly apostrophe, en dash, accents, full-width letters).
3. **The two cards collide, in either direction** (K12-S27, K12-S29): `personCardsCollide`, one symmetric predicate: a form EITHER card's next rename would rewrite (`personRewriteFormsOf`: its full name; its stripped possessive) is a form the cascade consults for the other (`personFormsOf`: the name, possessive, bare base, given name, surname). `laterMentionWords` stands only in the consulted set.
4. **A holder the cascade consults holds it** (K12-S26 (b)): the houses, powers, quarters, services, the town, every stored name (`storedNamesOf`: history events, traditions, chains, labels).
5. **The text** (K12-S26 (a), K12-S29 (ii)): a step the NEXT rename of the person would run (`personStepsOf`, its shields and all) moves a word of the record or the AI copy, outside the homes that say BY ID they mean him (K12-S32: his own card; an edge whose `from` / `to` / `npc1Id` / `npc2Id` holds him; a goal keyed to him; ONE list, `EDGE_END_KEYS` and `goalKeyedTo`, which the cascade reads too).
NOT refused: a name new to the town; his own present name and its case or space variants; his own forms; THE FAMILY CASE (a living person's surname or given name beside a new word); ANOTHER's BASE PLUS A NEW BRACKET (the born towns' own shape); the put-back of a name the town's rename moved.

### WHAT THE DM SEES (ON THE OWNER's VETO LIST; two new lines, the rest as at CUT-3)
| where | a text hit (a service, a history event, a prose word, the copy's own words) | the reverse door ("Peiyun Yang (the smith)" while "Peiyun Yang" lives) |
|---|---|---|
| a rename (`{field}`: "Name" in the card editor, "the name" in the Library's row) | "The Religious Conflict already appears in this town's text, so the name is unchanged." | "Peiyun Yang would also read as Peiyun Yang (the smith), so Name is unchanged." |
| a new person (the add-person errand; the composer's box and cart; the Surveyor's veto `detail`) | "The Religious Conflict already appears in this town's text, so the new person needs another name." | "Peiyun Yang would also read as Peiyun Yang (the smith), so the new person needs another name." |
A house, power, quarter or the town keeps CUT-3's "is already the name of {who}" line; a service or a history event now takes the text line (no longer "an institution here").

### THE MEASURES (K12-S26 (2), K12-S28 (2), K12-S29 (3); `results/cut3/s28-share.json`, `tools/cut3-s28-share.test.js.txt`)
Over 200 born towns (every 9th of C and V), the first card renamed, through the guard itself (`personNameRefusal`, no copy):
| tried as the new name | tried | refused | share | why refused |
|---|---|---|---|---|
| 300 born names from all the plans' people (one fixed draw) | 59,998 | 42 | **0.07%** | each the exact name of a card in that town |
| 200 typed given + surname pairs from the engine's own pools | 40,000 | 0 | **0** | |
| THE FAMILY CASE: "<new given> <a living person's surname>" | 16,999 | 13 | **0.076%** | each the exact name of a card (never for the shared surname) |
| THE FAMILY CASE: "<a living person's given name> <new surname>" | 17,000 | 21 | **0.12%** | each the exact name of a card (never for the shared given name) |
- Before K12-S28 and K12-S29 (the literal K12-S26 prototype): 3.5% of born names, 3.2% of typed pairs; the ten most refused then were all "<given> Power" (the prose word). After: the ten most refused are born names a town already holds (Nalini Lal, Umayma ibn Hajar, Kai Gao, 2 each; then 1 each).
- THE DOOR's COST on the largest of the 200 (Neadthwaite, 463 KB, 94 people), with an AI copy as large as the record: **median 27 ms, p95 34 ms, max 61 ms** per refusal check.
- THE STORED-NAME CENSUS (K12-S26's stopper: every value under a name-bearing key, by kind, tried as the new name): **49 kinds, every one refused, 100%** (institutions 7,417; relationship type names 5,823; people 5,669; the coherence receipt's labels 3,400; services by category 1,161 to 3,061; chains' and conditions' labels; history events 972 and their annotations 376; quarters 708; powers 743; the town 200; ...).
- 0 of 2,800 born towns hold two cards one lookup cannot tell apart; the born token case on a person: 0.

### THE GRID (K12-S25 (3), K12-S30; `tests/store/personRenameGrid.test.js`)
- **13 forms x 14 position classes, record and copy, a free name and back: 182 of 182 back byte for byte; tip = line** (K12-S25 (3)); kept as `personRenameGrid.test.js` with each form's class pinned (moved: the full name, its possessives, its titled forms; kept: a given name, a surname, a namesake's base alone).
- **EXTENDED by K12-S30:** the bracket-kept possessive through a FREE name (L17, pinned by name: the record and the copy, 14 cells a side, all else byte for byte), and one row per other arm of the cascade, each moved and back: the later mention (the generator's own composition), an id token, a pronoun token (kept), the bare base in a goal keyed to him, an edge keyed by its ids, the copy's exact and two-party references.

### THE WALK WITH CONSERVATION AND EXPECTED OUTCOMES (K12-S25 (4), K12-S29 (2); `tools/cut3-s28-walk.test.js.txt`, rows `results/cut3/s28walk/`)
- **Who:** 45 people: the reader's 15 of the nine act-order towns and 30 more bracketed people with a same-base namesake (4 more skipped: no namesake). **The alphabet:** 23 letters, every order to length 3, a refused act ending its chain, each node from its parent's saved record, campaign and server-built copy.
  - ALLOWED by ruling: f a fresh name, fr a fresh name with his bracket, g a THIRD fresh name (chains end on it), xb another's base plus a new bracket, fs a shared surname, fg a shared given name, P the put-back.
  - REFUSED by ruling: x another's exact name, b another's full name minus its bracket, rd the reverse door, w1 / w2 a given name / surname alone, in a house, pw a power, q a quarter, t the town, sv a service, ev a history event, wd a prose word outside every stored name, lc / ds / nb / tb the namesake's name lower-cased, with a doubled, a no-break, a tab space.
| measure | the tip |
|---|---|
| surviving nodes | **11,490** |
| refused acts, each byte for byte (record, campaign, copy) | **30,774 of 30,774** (1,839 to 1,925 per refused letter) |
| an act at an outcome OTHER than its letter's (K12-S29 (2)) | **0 outside L3's one person**; 32 for V dp-city-143 "Rong Xu (the lady)", BORN colliding with "Rong Xu": her put-back refused 30 times (it would make the born collision again), "base plus a bracket" allowed 2 (her collision persists, no worse) |
| CONSERVATION: another entity's leaves moved, record / copy (K12-S25 (4)) | **0 / 0 outside that person**; 135 nodes there, each 1 leaf: the measure reads "Rong Xu" inside her own full name, which moves with her |
| I1 (doubled or stacked bracket, doubled word) / I2 (a leaf newly naming a living person) / I0 (another's stored name moved) | **0 / 0 / 0** |
| put-backs back byte for byte, record / copy | **1,585 / 1,585 of 1,585** |
| straight replays equal to their nodes | 222 of 225 (the 3 replay through her refused put-back) |
(`results/cut3/s28walk/analysis.txt`, rows `walk-tip-{C,V}.jsonl.gz`.)

### "BASE PLUS A NEW BRACKET" ON THE SERVER-BUILT COPY (K12-S29 (1); `results/cut3/s29-chain.jsonl`)
The chain A > "<C's base> (the cook)", C > a fresh name > a third > C, N > a fresh name > a third > A, through the store, a copy built by the server's own passes: after EVERY act, 0 leaves of any other entity moved in the record and 0 in the copy; at the end, record and copy byte for byte as born. C dp-hamlet-139 (Peiyun Yang; Fang Sun (the dairy farmer)) and C dp-town-2 (Li Yang; Masao Deng (the warehouse factor)). CONFIRMED.

### PRODUCTION's TOWNS (K12-S31, K12-S32; `tools/cut3-s31-master.test.js.txt`, `results/cut3/s31-master.json`)
- **THE RUN** (one process: master db832c892's own births of the bar's 128 towns, 2,588 people; master's two rename lanes, the store's (its cascade, the copy untouched) and the Library's (its cascade, then a plain-text copy rename); then the tip's guard asked for the OLD name back). Master's cascade renames the keys and leaves the person's own SENTENCES under the old name (dp-town-2's mayor: 5 relationship sentences).
- **L16's table:**
| production act, then the old name typed back at the tip | refused before K12-S32 | refused at the tip |
|---|---|---|
| a free name, unnarrated (either lane) | 2,577 of 2,578 | **793 of 2,578** |
| a free name, narrated, the Library's lane (the copy renamed) | 2,577 | **793** |
| a free name, narrated, the card editor (the copy never renamed on production) | 2,578 | **2,578** |
| a drop (a bracketed person to his base; 10 bracketed people) | 10 of 10 | **3 of 10** (unnarrated) |
- **Row (a), a production-renamed person renamed at the tip to a THIRD fresh name** (each town's first person, 128): never refused (0 of 128); the leaves under the OLDEST name stay as production left them (1,075 stay); the current name's 765 move to the third (637), 128 stay: one per person, the production-shaped `factions[].members[].name` the tip's cascade does not walk (L21); **0 leaves of another entity moved.** dp-town-2's mayor ("Koharu Tang" > "Odalric Venn" on production > "Brannoc Hale" at the tip): the card and 3 edge keys move; 5 relationship sentences stay under "Koharu Tang"; the faction-member copy keeps "Odalric Venn" (`results/cut3/s31-town2-third-name.txt`).
- **Row (b), the 793, by home** (each a leaf naming him by no id): another person's `secret.what` (639) and its production faction-member copy (639), `secret.stakes` (215 and 215), `prominentRelationship.full` (154), `.phrasing` (148), `.tension` (132), `pressureSentence` (102). Printed: "Knows something about Asger Torvaldsson that Asger Torvaldsson believes no one else knows, and has been deciding for months whether to use it" (C dp-city-24); "The line between Fang Li's authority and Yang Zhou's has been redrawn four times and honoured never." (C dp-metropolis-30).
- The reader's own run (ADDENDUM 6 (c)): 2,587 of 2,588 before the skip, 796 after; narrated 2,588 of 2,588. The figures stand within the populations' difference.

### THE SET-UPS AND THE CURES ON THE WAY
- Every store rename of a set-up in the five copy and held-forms suites goes by `renameAsTheLineWhereRefused` (42 calls; the helper now asks `personNameRefusal` with the copy). The K12-S13 bar had been PASSING ON 39 REFUSED PUT-BACKS (the copy then equalled the record because nothing moved); they are now asserted refused and taken by the line's road.
- Red first, two cures the new tests found: the lookup key kept the accents' marks as separators ("Yáng" to "ya-ng"; the search folds it to "yang"); the naming doors' text arm was closed by the stand-in's mask character (one joined haystack; the rule fails closed per sentence, so the guard now skips such strings one by one) (`results/cut3/s28-red-first.txt`). K12-S32 red first on dp-town-2 (`results/cut3/s32-red-first.txt`).
- The cascade reads the one list of an edge's id keys: a PRODUCTION-shaped edge (`npc1Id` / `npc2Id`) is keyed in the cascade too (K12-S6's rule), tested. The line's births carry `from` / `to` only (206 of 206 edges on four towns), so no born town's outcome moves.

### THE MUTANTS (`tools/cut3-s28-mutants.py`, `results/cut3/s28-mutants.txt`)
**58 planted alone, 57 RED, 1 EQUIVALENT** (M37, M37b added by K12-S37) (`results/cut3/s28-mutants.txt`): CUT-3's G1 to G10 and N1 to N9 (anchors brought to the code as it stands); W1 to W25 (the widened guard: each arm, each direction, the lookup key, the copy at every door, the reverse door's words, the keyed homes, the one list); Y15 and Y19 (the reader's two survivors, now killed); B1, B2 (the batch door; B2 SURVIVED its first pass, the test's sentence held no hyphen for the code-wording to change, and was killed by a hyphenated name); Q1, Q2 (the queue); T1 to T3 (twins apart); K1, K2 (the daily life; the wrapper's case). **W4 is EQUIVALENT:** dropping the holder arm changes nothing, since every stored name also stands in the record as text and the text arm refuses it with the identical result; the arm is kept by ruling (K12-S28) and answers first.

### THE GATES
- **Births** 1,800 of 1,800 byte-equal to the line's (C `05a0a5f1…`, V `65144b7f…`; `results/cut3/gates-s33.txt`), and again at K12-S37's code.
- **First paint**, a fresh build of the tip's code: raw **1,213,044** (gzip 387,593, Brotli 325,398; at K12-S37 raw 1,213,044 again, gzip 387,564, Brotli 325,319): **+1,259 raw** against the line 08bbea4e7 (+763 gzip, +779 Brotli). CUT-3's tip stood at +989; this round's +270 is the eager store's share of two FINAL 6 rows: the batch door's refusal mapping (`settlementPendingEdits.js`) and the twin's card id (`renameNpcImpl`, `applyCosmeticRename`, `aiSlice`). The chunk split moved too: engine-core +2,358, index -2,088. **SIGNED by the chair, K12-S35: up to +1,300 raw;** the first-paint register is not moved by this point. The whole guard stays lazy (`personRename.js`, `personNameRefusal.js`); the eager set unchanged.
- **typecheck:ratchet** 167 of 167; **typecheck:domain:strict** 1,113 of 1,113.
- **`tests/lint` whole** at 579bc5904 (K12-S37): the line's 4 by name (proseComposed A0b, proseCorpusBytes RAW and GZIP, siteCoherenceRatchet C1); the lighting census (its door, last: LIGHTING_CENSUS_REFREEZE at c425735f1 on a clean tree: files 3,910 to 3,912, credited 3,389 to 3,390, parked 521 to 522 (by reading, `personRenameGrid.test.js`, whose titles are composed from its case table), titles 32,628 to 32,665, suite titles 9,142 to 9,157; and again for K12-S37 at 9cca70236: files 3,912, credited 3,390, parked 522 unchanged, titles 32,665 to 32,669, suite titles 9,157 to 9,158 (its first refreeze parked the whole wide file for a title composed in a loop; the titles were made literal and the door re-run); the walker 34 of 34 without the variable); and nothing else. **CORRECTED (K12-S37 (2)): `writerReach.walker` is GREEN (52 of 52), and no register was touched.** This seat reported it red at c425735f1 and asked for its door (K12-S36, now void): it had read the assertion backwards. In `expect(frozen).toBe(live)` the frozen register read R (since 68c843ee07, PERSON-RENAME 2's own `--write`) and the LIVE scan read N, because K12-S32's refactor had moved the cascade's goal read behind a computed index (`intent[which]`) the scanner cannot see. The cure of c425735f1 (each vantage read by its own key) restored the read; the walker was not re-run after it until K12-S37. The permission check refused the door, rightly: it was never needed. Five gates reddened on the way and four were cured by the CODE, no register moved: the any-cast ratchet (real types on the queue's helpers), the negative-assertion anchor (a positive wait on the copy's own card), the observed-shape readers, 3 tests (the edge ends read through the one list; each goal vantage by its own key; the save's AI copy through one accessor, `aiDataOf`).
- **The touching set** at the tip: **43 files, 514 of 514** (510 of 510 at 3ee4b445c) (the rename and naming suites, the bars, the doors' components, the editor's and the decree's slices, the composer, the Surveyor, the workbench, the batch commit, the veto parity walker, the two new files).
- **The base:** the tip stays on the line 08bbea4e7 and is judged against it. The working line moved at 12:22 UTC to 3b04efafc (points 130 and 129); it is NOT merged here: the join seat merges (124e shares three files with this point).


### THE ONE TABLE (K12-S33, K12-S34): EVERY ROW OF READER 124d's FINAL 6 AND ADDENDUM 6
Each row CURED (commit; red first; its mutant, killed) or NAMED (predicate, count, printed example). Commits: red first db2f4f885; the guard d8a0954be; K12-S30 to K12-S34 1c15d9761; the tip: this record's commit, named in the "TIP? 124d" message. Mutants: `tools/cut3-s28-mutants.py`, `results/cut3/s28-mutants.txt`.

| # | the row | answer | red first | mutant(s) |
|---|---|---|---|---|
| 1 | a SERVICE's name ("Hospitality", "Accommodation") | CURED: the holder arm (`personOtherHolders`: services; `storedNamesOf`), and the text arm | `s25-red-first.txt` (db2f4f885) | W5 (W4 is equivalent: the text arm refuses the same) |
| 2 | a HISTORY EVENT's name ("The Religious Conflict") | CURED: the holder arm (`storedNamesOf`: `historicalEvents[].name`, `eventName`); worded by the text line | db2f4f885 | W4, W18 |
| 3 | a case or spacing variant (`localNpcId`, `findNpc`, `computePendingSuccession`, `rekeyBacksLine`, the id-less slug) | CURED: the lookup arm, `personLookupKey` (the kernel slug after the decomposition, marks dropped); every lookup's fold pinned inside it over every variant of two towns' born names; ONE TEST PER LOOKUP the reader confirmed (K12-S34 (2)), each refused at a rename and a naming | db2f4f885; the accent marks `s28-red-first.txt` | W1, W8, W8b |
| 4 | the REVERSE DOOR ("Peiyun Yang (the smith)" while "Peiyun Yang" lives) | CURED: one symmetric predicate (`personCardsCollide`, K12-S29); its own sentence | db2f4f885 | W2, W3, W17 |
| 5 | a bracketed person's FULL-NAME possessive in the copy back stripped (224 of 224) | NAMED, L19: both births ("X (role)'s", "X the role's") become "<new>'s" on the forward, so no rule without a memory can return them apart; pinned BY NAME in `personRenameGrid.test.js` (14 cells a side for one person; the record's planted cells too). Example: "Masao Deng (the warehouse factor)'s keeps the ledger." > "Odalric Venn's ..." > "Masao Deng the warehouse factor's ..." | the grid's observation run | (a limit: none) |
| 6 | THE BATCH DOOR said only "Rename not applied" | CURED: the staged rename's receipt carries the refusal (`settlementPendingEdits.js`, `name_taken` + the collision); the workbench prints the door's sentence | the two new tests (red at d8a0954be) | B1, B2 |
| 7 | L6: two queued namings make EXACT TWINS at the tick (1,800 of 1,800) | CURED at authoring: the naming guard reads the town's queued newcomers (`withQueuedNewcomers`; exact, form, case and spacing variants, K12-S34 (3)); the mutator and the drain untouched (K12-S23). A newcomer the ENGINE names at a tick stays L5 | `s33-queue-red-first.txt` | Q1, Q2 |
| 8 | L1: twins cannot be renamed apart | CURED: a rename of ONE exact twin is scoped to its card by id (`applyNpcRenameToSettlement`'s `selfId`, threaded from the store and the copy pass): its card, its edges, the goals keyed to it, its crisis rows and their sentences follow; the twin's card and every home that names a person by name alone (the prominent tie, a neighbour's contact, unkeyed prose, the copy's by-name references) stay. The Library's lane, which names no card, still renames both (L1, narrowed). Reach: 0 exact twins at birth over 2,800 towns; DM-made only (the line's or master's road, the queue before row 7) | the twin test (red at 1c15d9761's parent) | T1, T2, T3 |
| 9 | L2 untrue as written; L8 too narrow | REWRITTEN true (the limits below); L8 removed (the door now closes it) | | |
| 10 | Y15, Y19 survived | KILLED: a cart of one newcomer colliding with the TOWN; every pass field classified (a name reference or a named non-name) | | Y15, Y19 |
| 11 | "every closed name's lower case passes (80,913 of 80,913)" | CURED and ANSWERED by a run (`results/cut3/s33-lower.json`, `tools/cut3-s33-lower.test.js.txt`; 200 towns, every name K12-S21 closed for a new person, 25,961, each lower-cased): **25,208 now REFUSED** (5,869 by the lookup arm: another card's name in another case; 19,339 by the text arm: the name stands in the town's text in another case, which the narration's wrapper would link, K12-S34 (5)); **753 rightly OPEN, and 0 of them is any card's lookup key** (e.g. "the elder council", a power's article form no text holds in any case: no lookup finds a person by it, the wrapper has nothing to link) | | |
| A1 | K12-S28 (4): the shares and the door's cost | 200 towns: born names 0.07% refused (42 of 59,998, each a card's exact name in that town); typed pairs 0 of 40,000; THE FAMILY CASE 0 refused for being a relative (13 of 16,999 and 21 of 17,000, each the exact name of a card); before K12-S28/S29 the prototype refused 3.5% and 3.2%. The door's cost on the largest town (Neadthwaite, 463 KB, 94 people, an equal copy): median 27 ms, p95 34, max 61. The stored-name census: every kind refused, 49 of 49 | | |
| A2 | K12-S29's three conditions | (1) the chain on the SERVER-BUILT copy, both towns, every act: 0 leaves of another entity moved, back byte for byte (`s29-chain.jsonl`); (2) the walk tries each named act with its expected outcome at every node: 11,490 nodes, 30,774 refusals byte for byte, 0 at an unexpected outcome outside L3's one born collision (above); (3) the measure, A1 | | |
| A3 | K12-S32: L18 with its table and two rows | below, L18 | `s32-red-first.txt` | W22 to W25 |
| A4 | K12-S34 (4): the text arm's homes are the cascade's | CURED: `PERSON_COPY_TEXT_HOMES` (the AI copy and its DAILY LIFE), read by the guard; a test holds it equal to the homes the copy pass moves. A PARTNER town's only person-rename is its contact keys by equality (`applyNpcRenameToPartner`), no sentence: not a text home | `s34-red-first.txt` | K1 |
| A5 | K12-S34 (5): a lower-case prose word ("hope") the wrapper would link | CURED: the text arm asks the wrapper's own match (whole word, ANY case, `entityRefWrapper.ts :: wrapProse`): the name standing in the town's text in another case is refused | `s34-red-first.txt` | K2 |
| A6 | L9 the undo | NAMED as it is: the record back 263 of 263, the copy 0 of 263, on both trees and both roads (the reader's run) | | |
| B1 | K12-S37 (ADDENDUM 7): a name that HOLDS his own name ("Old <P>", "Sir <P>", "<P> the Elder", "Young <P>"), then the put-back, was refused (bracketed 15 of 15, plain 7 of 8; 112 in the reader's walk) | CURED: the text arm masks what HIS OWN rename would rewrite (`personRewriteFormsOf` of his present name: the cascade's own steps; one list, a test) before it looks for the new name; the four shapes and the put-back, a plain and a bracketed person; the stoppers' tests stay green | `s37-red-first.txt` | M37, M37b (M37b survived its first pass: killed by "Yang Clan" refused where "The Yang Clan holds the ford") |
| A7 | the born token case on a person | none: 0 in 2,800 towns, 82,099 people (the reader's run); 0 on C and V (this seat's, `s25`) | | |


### THE NAMED LIMITS AT THE TIP (K12-S33 (9): one list, numbered without a gap; it supersedes CUT-3's L1 to L16 and every earlier list)
- **L1. Twins, NARROWED (FINAL 6 (8)).** Two cards of one exact name: a rename of ONE through the store's doors (the card editor, a staged rename) is scoped to that card by id and moves it and its keyed homes; the twin, and every home that names a person by name alone (the prominent tie, a neighbour's contact, unkeyed prose, the copy's by-name references), stay, since nothing in them says which twin they mean (V dp-city-143: 2 copy references left naming the twin, its put-back 262 of 263 for that reason). The Library's "Edit names" lane names no card and still renames both. Reach: 0 exact twins at birth over 2,800 towns; made only by a DM on an earlier line or production, or by the queue before FINAL 6 (7).
- **L2. What an act the guard now refuses left in a town an earlier line or production saved (REWRITTEN TRUE, FINAL 6 (9)).** Such a town keeps what that act wrote: K12-S7's stale class (no-id leaves under the old bracketed name; 77 in the record at CUT-3's count), and its put-back is refused where the act was a drop onto a namesake's base (the reader's stored towns: 7 of 8; L16). No act the guard ALLOWS produces them: the reader's walk of the open letters (a fresh name, the put-back, another's base plus a new bracket, a shared surname or given name), 2,325 nodes to length 3, 0 leaves of another entity moved in the record or the copy, 375 of 375 put-backs back; this seat's walk with the guard, 45 people, 23 letters, length 3: 0 leaves of another entity moved outside L3's one person, 1,585 of 1,585 put-backs back. F2's doubled form: none at any length walked.
- **L3. Born collisions:** 5 (C 0; V 1, dp-city-143 "Rong Xu"; the soak 4), each a bare base of a namesake's bracketed name; after a free rename the copy keeps 3 leaves each under the old name (K12-S2 (2)). The guard closes the class for every NEW act (the reverse door, the queue). A person born in one ("Rong Xu (the lady)" beside "Rong Xu"), once renamed away, CANNOT have the born name typed back: it would make the collision again (the walk: 30 refusals; "Rong Xu would also read as Rong Xu (the lady), so the name is unchanged."); her rename into another bracket on the same base is allowed (the collision persists, no worse).
- **L4. An entry with no id:** the copy's exact references stay under the old name (146 of 146, the fifth reader's plant); the slug of an id-less card is held by the lookup arm. LATENT: no writer of an id-less card found.
- **L5. Engine-named people are outside the guard, on purpose:** a successor, tick founders and practitioners, births, rerolls, imports; and a newcomer the engine names AT A TICK, which no door sees at authoring. Exact twins at birth 0; the engine's tick names NOT counted.
- **L6. The queue (NARROWED, FINAL 6 (7)).** At authoring the naming guard reads the town's queued newcomers, so two queued namings of one name (or a form, or a case or spacing variant) can no longer meet at the tick. What remains is L5's: a queued newcomer and an engine-named one meeting at the same tick. A person's rename between the queue and the tick cannot happen (canon-locked).
- **L7. The callers that reach `applyEvent` with an ADD_NPC (or ASSIGN_NPC_TO_ROLE):** the composer's Apply and batch cart, the Surveyor (AUTHOR: checked, the queue read); `SuccessorPrompt` (pre-fills the composer); `drainQueuedEvents` (REPLAYS: never checked, K12-S23); undo (a snapshot). The Surveyor's "Failed:" line prints the veto's code, the line's own form.
- **L8. The undo restores the record and never the AI copy** (the line's; `INBOX-LINE-UNDO-AI-COPY.md`): record 263 of 263, copy 0 of 263, on both trees and both roads (READER 124d FINAL 6 (2d)).
- **L9. A lived town's homes** (point 124f): impairment and condition texts and the campaign's stores keep the old name.
- **L10. The AI copy's own edges of narration:** a card added or lost after narration; a partial first-run copy (the product keeps none); `scrubClerkRegister`.
- **L11. A common word as a person's name:** refused where the town's text uses it (the text arm, any case); a word no text uses yet is taken, and a later narration's prose may use it.
- **L12. A power's legacy `name`** shields by its stored letters; a power's rename doubling (124e's).
- **L13. The PDF's bytes inside a test;** **L14. not reached:** cloud rows, the hosted database, the edge bundle; **L15. a share imported without its ledger.**
- **L16 (K12-S32; the old L17 is its special case). A person renamed on production before this release may be refused their old name back:** about 1 in 3 where the town is not narrated; every one where the town is narrated and the rename was made in the card editor. Any other new name works. The door says: "<name> already appears in this town's text, so the name is unchanged." The table and rows (a) and (b): "PRODUCTION's TOWNS" above.
- **L17 (K12-S30). A narrative that wrote a bracketed person's possessive with the bracket ("Itzel Hau (the alewife)'s") comes back, after a rename and its put-back, in the generator's own form ("Itzel Hau the alewife's").** Pinned by name in the grid.
- **L18. Text that arrives after the rename** (a re-narration, a later event's sentence, an imported share) is not read at that rename's door; a later rename meets it as the cascade meets any text.
- **L19. A rename's AI copy follows by the save's ordered pass,** milliseconds after the record: a second rename inside that window reads the copy before it moved and refuses where the copy still holds the name (the safe direction).
- **L20. A word inside a stored name is shielded and allowed** (K12-S29 (ii)): "Harvest" where every "Harvest" stands inside a festival's name.
- **L21. A production-shaped legacy home, `factions[].members[].name`** (master's records), is not walked by the tip's cascade: after a production rename and a third name at the tip it keeps the middle name (1 leaf per person, dp-town-2's mayor).
- **L22 (K12-S41; the chair's L19). A name that is only a word of his own present name is refused where his own later mention stands in a home that does not say by id it means him:** "Jade Ahau" to "Ahau" in dp-hamlet-118 (`prominentRelationship.full` says "Ahau"); pinned as a limit in `personRenameGuardWide.test.js`. The price of K12-S38: his own words are set aside by occurrence, never by word.
- **L23 (the chair's L20). The words of his bracket standing only in his own keyed homes:** not touched by K12-S38.


## K12-S38 TO K12-S41: HIS OWN WORDS ARE SET ASIDE BY OCCURRENCE, NEVER BY WORD; THE WHOLE TOUCHING SET AT THE TIP (PERSON-RENAME 4, 2026-12-02)

### THE CURE (K12-S38, landed by K12-S41: end (B))
- **The class (the reader's three recipes):** a person whose present name holds a word ("Every" of "Every Fang Sun", "Base" of "Old Base" and of "Base the Elder") was let take that word as his new name while ANOTHER's text says it ("Every favour has a fee"), because the text arm dropped every step of the next rename whose matched form was one of HIS OWN forms (`.filter((st) => !own.has(st.from))`). The next rename then moved another's words.
- **The cure: that one filter removed** (`personRename.js`, the text arm: ONE code line, the filter gone; two comment lines reworded to say the mask works by occurrence; `own` stays, the crossed arm reads it). His own present name is still set aside, by OCCURRENCE: K12-S37's mask (`personRewriteFormsOf` of his present name, whole-word, longest first) blanks what his own rename would rewrite before the arm looks; a word of his name standing ELSEWHERE is read like any other text.
- **Red first:** the three recipes on the code before (`results/cut3/s38-red-first.txt`: 3 failed, 31 passed); the filter put back is the mutant (M38), red by the same three.
- **What still holds (K12-S41 (b) to (d)):** K12-S37's eight cases, "Li Yang" to "Li Chen", the put-back, the family case, base plus a new bracket: taken (the near suites 61 of 61; the wide suite 35 of 35); the cascade finds his own mentions (the grid and the copy suites green in the touching set); the 200-town shares before and after: byte for byte the same on every key (born 42 of 59,998; typed 0 of 40,000; the family case 13 of 16,999 and 21 of 17,000; the stored-name census unchanged): `results/cut3/s38-share.json` against `s28-share.json`. Only the door's timing moved (median 27 to 51 ms), measured while the touching set ran beside it on the same 4 cores; not offered as the code's cost.
- **The limit it brings, pinned as a limit (the chair's L19; here L22):** "Jade Ahau" to "Ahau" (his surname alone) is REFUSED in dp-hamlet-118: his own later mention "Ahau" stands in `prominentRelationship.full`, a home that does not say by id that it means him, so the arm cannot tell it from another's word (`personRenameGuardWide.test.js`, one test stating it as a limit).
- **Not touched (the chair's L20; here L23):** the words of his bracket standing only in his own keyed homes.

### K12-S40: THE REDS AT THE TIP, EACH CURED OR NAMED
| red at the tip | where | answer |
|---|---|---|
| `personRenameDuringAdvance` line 51 | touching set | CURED 6a6008e4b2: FINAL 6 (8) threads the card's id, so the call now carries `selfId: 'npc.1'`; what it pinned (the rename during an advance reaches the copy ONCE with save, old, new and kind) unchanged |
| `personRenameAiCopyServerBar` `refsAtNarration` 62 | touching set | GREEN at 62 at this tip; the 63rd JOIN B saw is not this point's (the join places it) |
| phone census `/settlements floored 866 -> 867` | touching set | NAMED, not moved (JB-3 measures it once at the join's end): CUT-3's `role="alert"` refusal line in `SettlementDetailEditNames.jsx` |
| `editCorpusRatchet` A3, A4, A7 | touching set | the line's: the same values recorded at b340f50a0 (`results/tip/editCorpusRatchet-fail-b340f50a0.txt`: 328; E8 10; [697, 282, 2791]) |
| proseComposed A0b, proseCorpusBytes RAW and GZIP, siteCoherenceRatchet C1 | `tests/lint` | the line's 4 |
| the lighting census | `tests/lint` | by its door, last (the new titles of K12-S38 and K12-S41) |

**The counts at 987a5568e4:** the whole touching set (`results/cut3/s40-touching-files.txt`: every test file that imports a changed source file, the earlier lists, the phone census; 137 named, 136 collected): **1,514 of 1,518**, the 4 above. `tests/lint` whole: **3,457 of 3,462**, the line's 4 and the census. typecheck:ratchet 167 of 167; typecheck:domain:strict 1,113 of 1,113.

