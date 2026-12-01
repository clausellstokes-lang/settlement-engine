# READER 124d, THE FOURTH READ: FINAL on 5f510d6e7 (K12-S13 built)

- **The seat:** READER 124d, a fresh Opus seat of the fourteenth chair (started 2026-12-01 18:29 UTC; every hour here from `date -u`). It changes no source and no test.
- **Judged:** `lane/stack-124d-person-rename-2026-11-30` at 5f510d6e76b55e7b307e44be1fb61e29c2df6b40, the delta over 83a2faaa2 (my predecessor's last read), the line 08bbea4e7. Ancestry: both are ancestors of the tip; the package files are equal on all three.
- **CONFIRMED** = executed by this seat, rows under `results/r4/`, tools under `tools/r4-*`. **PLAUSIBLE** = read, not executed.

## THE VERDICT: PENDING

## THE FINDINGS

### F1. STOPPER (sent 18:50 UTC; addendum 19:14 UTC): the copy's fields that name the person EXACTLY stay under the old name (CONFIRMED)

- **Where:** `src/lib/narrativeMutations.js :: applyPersonRenameToAiData`, its `prose` walk: `(target && home(path)) || v.trim() === oldName || !sentence ? v : String(sentence(v))`. A leaf whose text IS the old name never moves (there to spare another entity of the person's very name, K12-S12's case). It also freezes every copy-only field that names the PERSON exactly: the server's `connectionsMap[].from / .to / .via` (its instruction: "ONLY use names that appear in the provided NPCs / factions / institutions lists") and `frictionPoints[].who` ("<named party>"), rendered by `src/components/new/tabs/DMCompassTab.jsx` and the PDF's AI appendix (`src/pdf/sections/AIAppendix.jsx`).
- **Printed** (real store, the copy built by the server's own `REFINEMENT_PASSES.connectionsMap.apply` / `frictionPoints.apply`, a free rename; `results/r4/cmap-{tip,line,prev}.jsonl`): C dp-thorp-109, Gregor Weber to Odalric Venn. The tip: connectionsMap "Gregor Weber → Elder Council", "Elder Council → Gregor Weber"; frictionPoints who "Gregor Weber" beside what "Odalric Venn still owes the ferrymen for the spring crossing." The line 08bbea4e7 and 83a2faaa2: "Odalric Venn" in all four. C dp-town-2, "Masao Deng (the warehouse factor)": the same on all three trees.
- **Counted** (probe R, the 263, the copy built by the server's passes run for real; `results/r4/refined-{tip,line}-analysis.json`): 62 such fields (49 `connectionsMap.from`, 13 `frictionPoints.who`); after a free name the line moves 62 of 62, the tip 0 of 62.
- **And a frozen field is hit by a later act:** V dp-city-5, the drop then the put-back writes "Messalina Ravilla (the grove elder) (the grove elder)" into the copy's `connectionsMap[].from` (K12-S1's doubling, in the copy). The copy's put-back is 261 of 263; the record's 262.
- **Worse than the line,** on a page the DM reads. The clone bar cannot see it: the record holds no such field.

### F2. THE SHIELDS ARE READ INDEX BY INDEX: a copy whose roster no longer lines up with the record's disagrees with it (CONFIRMED)

- **Where:** `src/domain/personRename.js :: personNamesBefore` walks the record and the copy side by side, `r.map((x, i) => back(x, c[i]))`: a list by its INDEX, not by its ids. Where the copy's `npcs[i]` is not the record's `npcs[i]`, the renamed person is not found under the old name, so in the copy's cascade (`factionRename.js :: personAiCopyPass` then `applyNpcRenameToSettlement`) the person counts as their own namesake (`namesakeIds`) and the later mention's gate reads cards without them.
- **The product's shape:** a copy narrated before the record lost a card (a party's removal: `worldPulse/partyImpact.js` writes `npcs.filter((_n, i) => i !== idx)`, committed to the saves by `applyWorldPulseResultToState`; the AI copy is not touched). PLAUSIBLE as a road (read, not driven); the shape set by hand in my probe.
- **Counted** (probe SH, scenario S6, the record without its first card, the copy with it; 391 people: the 263 and one unbracketed person a town; `results/r4/shields-tip-s6-*`): after the drop **236 of 259 people, 904 leaves** where the copy and the record disagree that agreed before: the person's own edges (`relationships[].description` 454, `.tension` 450): the record moves them by the edge's ids, the copy keeps the old bracketed name ("Itzel Hau (the alewife) and Venus Woman Balam deal with each other ...", C dp-hamlet-118). After a free name **10 people, 13 leaves**: the copy writes "Knows something about Odalric Venn that she believes no one else knows ..." where the record writes "... that Odalric Venn believes ..." (C dp-village-63, Yafang Song (the apothecary)): the gate passes where it must fail and the copy's prose is re-worded. Other names moved: 0. The line: PENDING.
- **The same mechanism, read apart** (`tools/r4-zz_r124d4_casef.test.js.txt`): my predecessor's hazards case F (a copy whose one card stands at index 0, the record's at index 1) now prints "Odalric Venn's ledger is kept by him."; the same blurb on an aligned clone prints "... kept by Odalric Venn." This is why 3 of the 37 hazards rows differ from 8f3883ada's.

### F3. THE NAMED LIMITS SAY PART OF IT UNTRULY (CONFIRMED where marked)

- **L13** ("a copy narrated before a later card existed") is true of a card APPENDED after narration: scenario S7 (a card appended to the record, renamed, then the person renamed): 0 added disagreement on the 36 people of the sample (CONFIRMED). It is blind to a card LOST after narration (F2), the shape a party's removal writes.
- **L14** ("a partial first-run copy ... the cascade finds no `npcs` or `relationships` there") is half wrong. A copy built from what the server streams (`index.ts`: `send({ field: snapshotPath, value: getByPath(aiClone, snapshotPath) })`, set by `lib/ai.js`'s `setPath`) holds `npcs` once the `npcs` pass has streamed: every card with its ids and keyed goals, and the cascade moves them exactly as the record's (C dp-thorp-109, C dp-town-2, C dp-hamlet-139; `results/r4/tip-partial.jsonl`). It holds no `relationships` (true). And by reading the product never KEEPS such a copy: a stream with no `done` throws (`lib/ai.js`), and `aiSlice.js`'s catch clears the partial (`if (!isRegenerate) state.aiSettlement = null`) and persists nothing (PLAUSIBLE).
- **L15** (`scrubClerkRegister`): its count holds for the person's sentence homes (PENDING my births count), but "never a born sentence the record also holds" is too wide: the scrub rewrites born labels the record holds (`economicState.economicComplexity`, `.safetyProfile.safetyLabel`, `powerStructure.stability`, `economicState.foodSecurity.label`, `economicState.primaryExports[]`: 357 leaves in the server copies of the 263's towns, em dash to comma). None names a person, so no rename meets them.

### F4. THE UNDO RESTORES THE RECORD AND NEVER THE COPY (the line's; CONFIRMED)

- `src/store/settlementVersionHistoryActions.js :: revertToSnapshotAction` writes `settlement` only; `aiData` is no part of `versionHistory`. After a rename and the dossier's undo (the revert to the auto-commit snapshot), the record holds the old name and the copy the new one: 36 of 36 people of the sample, 325 leaves (the line: 36 of 36, 304). The redo puts them back in agreement; a new rename from the undone state leaves the copy on the FIRST new name ("Odalric Venn") while the record holds the second ("Bertram Kell"). The line does the same. Not 124d's: for the chair to route.

### F5. SMALL, FOR THE NAMED LIMITS (CONFIRMED)

- **L2's twin, in the tokens.** `personAiCopyPass` takes `ids` by NAME (`isSameName(n.name, oldName)`), so where two people hold one name (V dp-city-143, "Rong Xu (the lady)" dropped to "Rong Xu" beside "Rong Xu"), the namesake's id token moves with the person's (1 token, after the put-back and after a free name), as the record's L2 keys do (3). Name it under L2.
- **The copy's own prose now takes the later mention** (K12-S3's rule): a repeated full mention can come back as the generator's word for the NEW name ("Odalric Venn keeps the ledgers; his seal is on them.", probe 18, C dp-town-2, a free name). By the record's own rule, where the shields are right; part of F2 where they are not.

## (1) THE BAR, BY MY OWN COUNT, AND THE COPIES THAT ARE NOT CLONES

- **The clone bar holds** (probe 21 re-built with a sha1 of the record and of the copy after every act; the 263 in 128 towns; every act from a fresh open through the real store; `results/r4/copy263-tip-5f510d6e7-*`): the copy EQUALS the record as whole JSON after **1,052 of 1,052** acts. So: copy ≠ record leaves 0 / 0 / 0 / 0 (the drop / the put-back / the drop then a free name / a free name); cards 0; the 158 keyed goals under the new name 158 / 158 (after C and D), in the copy as in the record; stale under the old bracketed name after A and C 77 (the record's 77); pointing at the namesake 0; put-back byte for byte 262 of 263 (the record's; the one is L2, V dp-city-143); other names moved 0 / 3 / 3 / 0 (L2's keys, the record's own).
- **A copy refined in place by the server's own passes, run for real** (probe R; `tools/r4-zz_r124d4_refined.test.js.txt`): `deepClone(record)`, every `REFINEMENT_PASSES` entry's own `extract` and `apply` over an answer in the shape that pass applies (an array payload answered `{ items }`; connectionsMap and frictionPoints with the payload's own names, as their instructions demand; a refinement that keeps each string's words inside a mark), `wrapEntityRefsInProse`, then the client's `scrubClerkRegister`. 13,992 refined leaves, 15,577 id tokens on the 128 towns. The person's homes the passes refine (`results/r4/tip-refinedpaths.jsonl`, C dp-town-2): `npcs[].goal.short` and `npcs[].secret.what` of the first 15 cards (`goal.short` also wrapped in id tokens), `prominentRelationship.phrasing`, `pressureSentence`; and 17 paths that are no home of the person (history, institutions, powers, safety, the arrival scene). Then the four acts. The tip (S; progression P the same): cards 0 in every act; every leaf the copy shares with the record, mark and tokens taken out, EQUAL to the record's in every act (the 357 that differ are the scrub's, the same before and after); the person's 301 id tokens move by id (the base after the drop, back after the put-back, the new name after a free name); other tokens 0 (one: F5); other names 0 (3: L2); **the exact-name fields 62 of 62 left under the old name (F1)**; put-back byte for byte 261 of 263 (F1's doubling, and L2). The client's template copy (T): every leaf follows, put-back 262. The line on S: shared leaves differ 1,364 after the drop, put-back 52 of 263; the exact-name fields 62 of 62 follow.
- **A copy narrated before a later card:** S7, 0 added disagreement (36 of 36), L13 true there. **Before a LOST card:** F2.
- **A partial first-run copy:** F3 (L14).

## (2) PROBES 17, 21, 22 AND K12-S9 TO S12, AT THE TIP

- **Probe 21:** the bar above; all of K12-S13's rows CONFIRMED on the clone. My predecessor's 148 (S5) are cured: 158 of 158 in the copy.
- **Probe 22** (`results/r4/tip-keypass.jsonl`): C dp-thorp-109, an institution "Gregor Weber" beside the man: kept in the copy and the record; the man renamed INTO "Subsistence farming" then a free name: the institution keeps its name in both; C dp-town-2 ("Masao Deng (the warehouse factor)", "Weekly market") the same; copy ≠ record: none. K12-S12's S4 is cured. (But F1 is K12-S12's guard seen from the other side.)
- **Probe 17** (the namesake's turn, the record; `results/r4/tip-sake-*`): equal to 8f3883ada's in every figure: after P's drop then Q's rename, 148 of the 150 goals keyed by id to Q stay under the bare base (102 pairs, 83 towns), which is then P's full name; Q first, 0; Q's own edges 933 of 938 under the new name; P's and third people's edges and goals moved 0. L2c stands as named. The copy's side is S4 of the shields: 0 added disagreement (24 people of the sample).
- **K12-S9** (the copy's card always takes the name): probe 20 (`results/r4/tip-aicard.jsonl`): the copy's card follows in all six new names (a free name, "Schneider", "Florentin", "Florentin Schneider", "Gregor Weber (the elder)", "Gregor"), its leaves holding the old name equal to the record's in each; probe 21 cards 0 / 0 / 0 / 0.
- **K12-S10** (probe 17 named, L2c): as named, the record's figures unmoved (above).
- **K12-S11** (the copy's own edges): probe 21, the copy equals the record leaf for leaf, edges included; F2 where the roster no longer lines up.

## (3) THE SHIELDS (`personRename.js :: personNamesBefore`; probe SH, `tools/r4-zz_r124d4_shields.test.js.txt`)

Every scenario through the real store, the copy a clone at narration; "added" = leaves where the copy and the record disagree that agreed before the scenario. The sample: 12 towns, 36 people (24 bracketed); S6 on all 128 towns (391 people).

| scenario | people | added disagreement | another's name moved (record / copy) | back byte for byte |
|---|---|---|---|---|
| S1 two renames in a row | 36 | 0, 0 | 0 / 0 | |
| S2 a rename; the undo; the redo; a new rename from the undone state | 36 | 0; **325 (36 of 36 cards)**; 0; **325** (F4: the line 304, the same gap) | 0 / 0 | |
| S3 a DM edit of the person's own card after narration, then a rename | 36 | 0 | 0 / 0 | |
| S4 the namesake renamed second (after P's drop) | 24 | 0, 0 | the namesake's own keys, equal in both (69 / 69) | |
| S5 the drop, a save and a reload, the put-back | 24 | 0 | 0 / 0 | 24 / 24 (copy / record) |
| S5 a free name, a save and a reload, the name back | 36 | 0 | 0 / 0 | 36 / 36 |
| **S6 a card lost before the person: the drop** | 259 | **904, in 236 people** (F2; the line 985 in 258) | 0 / 0 | |
| **S6 the same: a free name** | 263 | **13, in 10 people** (F2; the line 1,008 in 262) | 0 / 0 | |
| S7 a later card appended: it renamed; then the person | 36 | 0, 0 | the later card's own keys, in the record alone (36 / 0) | |
| a town imported from a share | | the import writes `aiData: {}` (`galleryImportSettlement.js:87`): no copy, nothing to disagree (PLAUSIBLE, read) | | |

## (4) WHERE THE PASS LIVES

- **`src/domain/factionRename.js`, both commits read whole and set side by side function by function:** 27 of 27 functions of 83a2faaa2 byte-equal at the tip (`applyFactionRenameToSettlement`, `factionRenameChanges`, `applyFactionRenameToPartner`, `resolveFactionForRename`, `renameInterSettlementReference`, `kindOfRecordBefore`, `withLaterMentions`, `applyNpcRenameToSettlement` and the rest); `git diff 83a2faaa2 5f510d6e7` has two hunks: the `personRename.js` import line (gains `personNamesBefore`) and 31 added lines (`personAiCopyPass` and the module constant `PERSON_COPY_HOMES`, pure). Nothing of the POWER or the TOWN kind changes in this file.
- **`src/lib/narrativeMutations.js`:** one hunk; 5 of 6 functions byte-equal (`classifyChange`, `mapStrings`, `applyRenameToAiData` (the power's), `applyTownRenameToAiData`, `applyRenamesToAiData`); only `applyPersonRenameToAiData` changed. The builder's claim holds. `src/store/aiSlice.js`: the person's branch only (it now awaits `factionRename.js`). `townRename.js`: byte-equal.
- **A power's rename at the tip beside 83a2faaa2, counted on C** (probe PW: every power of every town of plan C, from a fresh open of a narrated save, renamed to a free name and back through the real store's `renameFaction`; the record's and the copy's sha1 after each act): PENDING.
- **For 124e's merge:** the person's pass now lives in the power cascade's own module, beside `applyFactionRenameToSettlement`; F1's exemption sits in `narrativeMutations.js` beside the power's function, which 124e-7 re-states.

## (5) THE TESTS

- **Every test file the delta touches** (`git diff --name-status 83a2faaa2 5f510d6e7 -- tests`): `tests/store/personRenameAiCopy.test.js` (modified), `tests/store/personRenameAiCopyBar.test.js` and `tests/store/personRenameAiCopyHomes.test.js` (new), the lighting census (by its door: files 3,903 to 3,905, titles +16, suites +6, which are the two new files' 16 `it`s and 6 `describe`s). No test file dropped. In the modified file 15 lines go: 4 `expect`s, 3 of them only re-worded ("its keys" to "its ids") with the same matcher and value; the K12-S11 fixture now gives the copy the record's ids (the copy carries them: 263 of 263), every arm kept, the prominent tie's key added.
- **The narrowed "Schneider" case, read before and after and run** (`tools/r4-zz_r124d4_schneider.test.js.txt`, `results/r4/tip-schneider.jsonl`). Before: "no sentence of the copy written under the other man's surname" over every sentence. After: the same over every sentence EXCEPT the goals keyed by id to him, those equal to the record's, and the copy equal to the record whole. Run: exactly ONE sentence moves, in the copy and the record alike: C dp-thorp-109 `npcs[1].goal.long`, "Leave Gregor Weber with no power left to do them harm." to "Leave Schneider with no power left to do them harm." (the town holds "Florentin Schneider"). So one assertion is REVERSED for one keyed goal, not lost: the old test forbade exactly the sentence the record writes (by K12-S13 the copy must), every other sentence keeps the old assertion, and `copy equals record` is stronger than what went. I accept it; the sentence itself is the record's named limit since 8f3883ada (a new name that is another man's surname: the keyed goal says by id whom it means).
- **My own mutants of the new pass** (19, each planted alone in a scratch worktree of the tip, the file written back after each; run against the three copy test files, `personRenameAiCopy`, `personRenameAiCopyHomes`, `aiCopyRenamesInOrder`, 24 tests, green unmutated; `tools/r4-mutants124d4{,b}.py.txt`, `results/r4/mutants.txt`): **14 RED, each by an assertion:** R1 the exact-name exemption dropped (the service case reds: a cure of F1 must keep it green); R2 the daily life not walked; R3 the person's token never moves; R4 every token moves by its shown name; R6 no token held out; R7 the fail-closed clash inverted; R8 the hold mark's digits swapped; R10 the copy's own prose not walked; R11 the person's ids empty; R12 the card's own ledger no home; R13 the sentence homes run twice; R16 names-before not followed into a list; R17 the store hands the copy as the record; R18 the shields empty. **5 survive:** R5 (the person's token by equality, the keyed rule not asked) and R14 (the tokens' rule unkeyed, the equality fallback) are equivalent on every token the server's wrapper makes (it wraps full names only); R9 ("nothing moved" asks the settlement only: no case renames a person whom only the daily life names), R15 (names-before restores every new-name leaf whatever the copy holds there) and R19 (the copy's cascade takes its shields from the copy itself) are small holes: no case where the copy's names and the record's differ, which is F2's ground. R5 also ran against the bar: green. The bar cannot kill the others by construction (its copies are clones with no daily life and no tokens), so it was not run for them.

## (6) NOTHING ELSE MOVED

PENDING

## (7) THE COST

PENDING

## (8) THE WHOLE WORD

My predecessor's CONFIRMED list taken as claims; its three cheapest decisive probes re-run at the tip (plus 21 and 22 above):
- **hazards** (S1 and S2 of the first verdict, on the record): 37 rows beside 8f3883ada's (`results/r4/tip-hazards.jsonl`): 33 letter for letter; 1 a snapshot's clock id (as at 83a2faaa2); 3 differ in case F, the AI copy's own prose only, which is F2's mechanism (`results/r4/tip-casef.jsonl`). S1 and S2 stay cured.
- **probe 20** (stopper 3, the copy's card): cured, (2) above.
- **probe 18** (a copy with prose of its own, after the drop and a free name; `results/r4/tip-aidrop.jsonl`): the copy's card follows; the namesake's forms as they stood ("... and of Masao Deng the brewer's debts"); "Odalric Venn the brewer's debts" does not come back; the drop leaves the copy's own prose as born (stale under a name no one holds, as the record's 77); the DM's notes kept. New: F5's later mention.

## (9) THE CHAIR's RULING K12-S13 AND THE ACCEPTED PLAN

**RIGHT in its core, and BLIND to two cases.** One rule set over two targets does what the ruling says wherever the copy is what the measure said it is: on the clone the copy equals the record as whole JSON after 1,052 of 1,052 acts, and on a copy refined in place by the server's own passes every shared leaf says what the record says. The five rounds of drift are over there. Its blind spots:
1. **The copy's own NAME fields** are neither a home of the record nor prose: `connectionsMap` and `frictionPoints` name people exactly, with no id. K12-S12's "no other list's `name` moves" became, in the build, "a leaf that IS the old name never moves" (F1), so the copy's references to the person froze while another entity's name was spared. The ruling should say how such a reference is resolved: against the record's names before the rename (the person's exact name, held by no other entity, is the person's), as the record already resolves a key home by equality.
2. **"The record as it stood before the rename, read by the copy's keys"**: the measure's premise ("ids, edges and keyed goal targets byte for byte") is true of ids; the build reads the record's names by INDEX, so a copy narrated before the roster changed gets the wrong shields (F2). The ruling's own word, "by the copy's ids and keys", is the cure: walk the lists by id.
3. **The bar is on clones from a fresh open**, which can see neither. The bar I would set at the next tip: the four acts on the 263 with the server-refined copy (shared leaves equal to the record's; the copy's exact-name fields following; the put-back byte for byte) and with a copy narrated before a card was lost (copy = record).

## WHAT THIS SEAT DID NOT CHECK

- A real model's narration: every copy here is built by the server's own passes over a refinement I wrote (the words kept inside a mark); a model rewrites sentences, so the copy-only prose there is the no-id rule's, and its stale share is not countable here.
- The product's own roads to F2's shape (a party's removal in a living campaign, then a rename in that town): read, not driven; the shape was set by hand.
- A rename while a narration run is in flight (the run narrates the record read before the rename and saves after it): read only, not run.
- The whole suite (the chair's four shards LAND124D3); `tests/lint` whole; the PDF and the Foundry zip on the copy's road; the page as React renders the DM Compass tab (F1 rests on the stored copy and a read of `DMCompassTab.jsx`).
- Cloud rows, the hosted database, the edge bundle (COMMON rule 1).
- My first push (3baad6882) ran no hook (STATE-4.md, "a slip"); the later pushes ran the lane gates.
