# READER 124d, THE FIFTH READ: FINAL on a9652ae56 (K12-S14, its addendum, K12-S15)

- **The seat:** READER 124d, a fresh Opus seat of the fourteenth chair (started 2026-12-01 22:43 UTC; every hour here from `date -u`). It changes no source and no test.
- **Judged:** `lane/stack-124d-person-rename-2026-11-30` at a9652ae5622cb06135b1c0a500976a12f43dc938; the delta `git diff 5f510d6e7 a9652ae56` (`src`: `factionRename.js`, `personRename.js`, `narrativeMutations.js`; tests: three store files and the lighting census); the line `lane/join-2026-11-14` at 08bbea4e7; and 4b14c3c7b (the K12-S14 tip, before the addendum) where it decides a ruling.
- **CONFIRMED** = executed by this seat (rows under `results/`, tools under `tools/`). **PLAUSIBLE** = read, not executed. Every table in full: `NOTES.md`.

## THE VERDICT: 124d AT a9652ae56 DOES NOT STAND, BY TWO ITEMS (F1, F2; both sent as stoppers)

- **F1 (the delta's; stopper sent 23:12 UTC):** a name reference that names the person BESIDE ANOTHER PARTY (the server asks `frictionPoints[].who` for "<named party or parties>") stays under the old name after every rename that changes it; the line moves it. Worse than the line on the DM Compass tab and the PDF's AI appendix; not counted, not named; pinned by a test. K12-S14's addendum (2) as built.
- **F2 (the tip's, the record's own cascade, unchanged since 83a2faaa2; stopper sent 23:40 UTC):** the act order "a free name keeping the role's bracket, the bare base a namesake shares, a free name, the born name" writes K12-S1's doubled name into the RECORD's sentences ("Fang Sun (the dairy farmer) (the dairy farmer)"); the line writes none. No limit names it.
- **Everything else the delta claims stands by my own runs:** the closed list is every name-reference FIELD the passes write; exact-name references 62 of 62 after every act (shape X: 78 of 78), 0 worse than the line; the copy's put-back 262 of 263; V dp-city-5 byte for byte, and 0 doubled brackets in any reference over 1,888 steps of every act order; every listed holder keeps the reference; the two-people case says what the record says at every step; the shields by id: 0 added disagreement in nine roster shapes; (5) to (9) below.
- **To stand, in my judgement:** F1 cured so a `who` of several parties moves each party that IS the old name as a whole name (never as prose: 4b14c3c7b's prose walk doubles in F2's order, 14 people), red first on C dp-hamlet-118's "Itzel Hau (the alewife) and Jade Ahau", with the server bar counting every reference leaf that names the person, the line column beside it; F2 cured in the record's rule (a leaf an earlier act left holding the new name's bracket never takes the bracket again), red first on C dp-hamlet-139 and the 9 people, the act orders kept as a bar; the limits corrected (F4).

## THE FINDINGS

### F1. STOPPER 1 (sent 23:12 UTC): a reference naming the person beside another party stays under the old name (CONFIRMED)

- **Where:** `src/lib/narrativeMutations.js :: applyPersonRenameToAiData`, its `leaf`: `if (target && references.has(path)) return referenceFollows && v.trim() === oldName ? newName : v;` (K12-S14's addendum (2), "a name reference is never walked as prose"). The server's `REFINEMENT_PASSES.frictionPoints` asks `who` for "<named party or parties>" ("Each item MUST name specific parties").
- **Printed** (the real store; the copy built by the server's own passes in the BUILDER'S OWN answer shape, `personRenameAiCopyServerBar.test.js :: answer`, which writes `${x.name} and ${n[0].name}`): C dp-hamlet-118, `frictionPoints[1].who` "Itzel Hau (the alewife) and Jade Ahau". A free name: the tip keeps it; the line writes "Odalric Venn and Jade Ahau". The drop: the tip keeps it; the line "Itzel Hau and Jade Ahau". The drop then a free name: the tip keeps it; the line "Odalric Venn and Jade Ahau". Shape X, C dp-town-2: "Masao Deng (the warehouse factor), Guild Council" kept; the line "Odalric Venn, Guild Council".
- **Counted** (the 263, copies built by the server's passes): 29 such leaves (shape B; 35 in X), stale after the free name, the drop, and the drop then a free name: **87 reference leaf-acts worse than the line (X 105), 0 better**; every act order (§4): wrong at 1,315 + 1,296 of 1,888 steps, the line 0.
- **Shown** by `DMCompassTab.jsx` (`{p.who}`), the PDF's `AIAppendix.jsx` (uppercased), `ChroniclePanel.jsx`. A person's rename is `classifyChange('renameNpc') === 'cosmetic'` (no prompt to re-narrate), and a progression copies the prior `frictionPoints` wholesale (`overlayPriorRefinedProse`), so the stale `who` lasts until a full regenerate (PLAUSIBLE, read).
- **Not counted, not named, pinned:** the server bar and the builder's line column count only leaves that were EXACTLY the person's name; the TIP's census row still says a two-party `who` "takes the no-id rule"; `personRenameAiCopyHomes.test.js` asserts the stale outcome ("a 'who' naming two people is left as it stood").
- **4b14c3c7b's prose walk is no cure:** it moves those leaves in most orders but doubles them in F2's order ("Itzel Hau (the alewife) (the alewife) and Itzel Hau (the innkeeper)", 14 people), and it doubles an exact reference LEFT for a holder at the next act (V dp-city-5 with a service of her name: five references "Messalina Ravilla (the grove elder) (the grove elder)"; the tip 0). The addendum bought that; it froze more than it needed.

### F2. STOPPER 2 (sent 23:40 UTC): an act order writes the doubled name into the RECORD's sentences (CONFIRMED)

- **Where:** the record's own cascade (`factionRename.js :: applyNpcRenameToSettlement` with `personRename.js :: personNameRewrite`, `townRename.js :: rewrite / stepOver`), unchanged since 83a2faaa2; reached by an order no earlier read ran.
- **Printed:** C dp-hamlet-139, "Fang Sun (the dairy farmer)" beside "Fang Sun (the stable keeper)", renamed "Odalric Venn (the dairy farmer)", then "Fang Sun", then "Odalric Venn", then "Fang Sun (the dairy farmer)": `npcs[].secret.what` "Was present when Fang Sun (the dairy farmer) (the dairy farmer) did something they've never accounted for publicly."; the edge between the two, `relationships[].description` "Fang Sun (the stable keeper) taught Fang Sun (the dairy farmer) (the dairy farmer) everything, …" and its `tension`. C dp-hamlet-118 `pressureSentence` "Itzel Hau (the innkeeper) (the innkeeper) and Jade Ahau respect each other, and it is real."
- **Counted:** 26 record leaves in 9 of the 16 bracketed people of the nine act-order towns (each with a same-base namesake); the AI copy follows (9 people). **Over the 263: 75 record leaves in 39 people of 32 towns** (`secret.what`, `secret.stakes`, the `pressureSentence`, the prominent tie's `full` and `phrasing`, edge `description` and `tension`). The line: 0 (it comes back byte for byte). 5f510d6e7: the same 9 people, 26 leaves (not the delta's). The four orders beside it (f > b, fr > b, b > f, b > fr) double nothing; they leave the put-back short (L2b's class).
- **Mechanism** (read; the rows agree): at "b" the no-id rule is null because the NEW name is a namesake's printed form (K12-S7); at "f" null because the OLD name is (K12-S2 (2)); those leaves still hold "Odalric Venn (the dairy farmer)"; the put-back rewrites the whole word "Odalric Venn" inside it. K12-S1's mask covers what a step writes, not what an earlier act left.

### F3. NO GUARD KEEPS THE CLOSED LIST COMPLETE (CONFIRMED by grep)

`factionRename.js :: PERSON_COPY_NAME_REFERENCES` is read by no test (0 files under `tests/`); the server bar carries its own copy of the four paths; nothing walks `REFINEMENT_PASSES`' outputs against the list. Its own comment ("A new name-reference field joins here, or it is frozen under the old name") is the only keeper.

### F4. THE LIMITS SAY PART OF IT UNTRULY OR NOT AT ALL (CONFIRMED where counted)

- The TIP's K12-S14 census row for `frictionPoints[].who` ("prose where it names several … takes the no-id rule") is false at the tip (F1). No limit names F1 or F2.
- **An entry with no `id`** (the TIP: "takes no shield from the copy"): what follows is unnamed. Planted (the person's card without `id` in record and copy, 86 people of 27 towns): every exact reference stays under the old name (146 of 146 after a free name, 15 of 15 after the drop; the line moves them all) and 29 leaves disagree with the record in 17 people (the copy re-words "… that she believes …" where the record writes "… that Odalric Venn believes …", C dp-village-63). No writer of an id-less person card found (PLAUSIBLE): latent.
- **There is no L16:** the TIP's limits run L13, L14, L15, L17.
- **L2** names the record's join and "1 token"; the plain man's references, which move with him (K12-S16), are named only in K12-S14's "THE CALL".
- **The put-back after "x > b" orders** (renamed, then to the bare base a namesake shares, then back): the record not back in 72 of 112 such sequences, the copy in all 112 (its own prose is all no-id text); L2b names the class only for "a drop and a second rename".

### F5. (THE LINE'S, NOT 124d's) the copy's prose walk opens other entities' NAMES (CONFIRMED on tip and line)

A service, tradition, historical event or neighbour named EXACTLY the new name, where the new name holds the old: the copy writes the old name twice into that entity's name (C dp-thorp-109, a service "Gregor Weber Hall", Gregor Weber renamed "Gregor Weber Hall": the copy "Gregor Weber Hall Hall"; the record keeps it); `storedShieldsOf` drops a stored name equal to the new name, and `otherNamesOf` lists no services. The line does the same and more. Planted; 0 on born towns. For the ids point.

## (1) THE CENSUS IS WHOLE AS A LIST OF FIELDS; ITS RULE IS NARROWER THAN ONE OF THEM; NOTHING KEEPS IT WHOLE (NOTES §1)

- **The AI output schema** (`src/domain/aiOutputSchema.js`) has no narrative surface (`SCHEMA_SURFACES`: customContent, construct, interpret, autonomy). The narrative's shape is set only by each pass's instruction and normalised by its `apply` (`generate-narrative/prompts.ts :: REFINEMENT_PASSES`, 14 passes; `index.ts`: the thesis, the wrap, the daily life; `overlayPriorRefinedProse` on progression), and on the client by `aiLayer.js :: runTemplateNarrative` and `scrubClerkRegister`. Read whole (PLAUSIBLE).
- **Copy-only** (CONFIRMED: no born record holds any of the keys, 180 of 180): NAME REFERENCES `connectionsMap[].from`, `.to` ("<name>"), `.via` ("<name or empty>"), `frictionPoints[].who` ("<named party or parties>"); PROSE `connectionsMap[].nature`, `frictionPoints[].what`, `thesis`, `identityMarkers[]`, `dmCompass.hooks[] / .redFlags[] / .twist`, `narrativeNotes.*` (and the template's `overview`, `tabNotes`, `dailyLife`, its string `frictionPoints[]` / `connectionsMap[]`), `aiDailyLife.*`; HISTORY `aiData.chronicle[]`. No other name reference: every server version since 2026-04-24 normalises to `{from, to, via, nature}` and `{who, what}` (`git log -S`; the PDF's tolerance of `parties`, `source`, `target` meets no writer).
- **Missing from the closed list: no FIELD.** But `who` is by the server's own words several parties, and the rule moves only a leaf that IS the old name (F1).
- **Kept complete by: nothing** but a comment (F3).

## (2) THE BAR ON SERVER-BUILT COPIES, BY MY OWN COUNT (NOTES §2, §4)

| the 263, D a free name / A the drop / B the put-back / C the drop then a free name | the line | the tip |
|---|---|---|
| exact references naming the person as the card does (builder's shape 62; mine 78) | 62 each | **62 each** (78 each) |
| references naming the person beside another party (29; mine 35) | follow 29 each | **stale 29 / 29 / — / 29** (F1) |
| reference leaf-acts worse than the line / better | | **87 / 0** (mine 105 / 0) |
| shared leaves differing from the record | 1,007 / 1,007 / 558 / 1,499 | **0 / 0 / 0 / 0** |
| other names moved | 0 | 0 |
| the copy back byte for byte | 52 | **262** (V dp-city-143, L2) |
| a doubled bracket in a reference (1,612 values) | | **0** |

**Every act order** (16 people, 37 orders each, 1,888 steps; V dp-city-5 and fifteen more): the five single-name references right at every step on both trees; **0 doubled brackets in any reference at the tip** (4b14c3c7b: 14); the multi-party `who` wrong at 1,315 and 1,296 steps (the line 0); the copy back 461 of 592 (the line 326), the record 501 (the line 573): the failures are the "x > b" orders beside a namesake (L2b's class) and V dp-city-143 (L2). The record's own doubled bracket in "fr > b > f": F2.

## (3) THE KEPT HOLDERS AND THE TWO-PEOPLE CASE (NOTES §3, §9)

- A power by `name`, a power by its label, an institution, a service, a quarter, the town, each planted with the person's exact name: every single-name reference LEFT after a free name and the drop, the card follows, the holder keeps its name. A tradition, a historical event, a neighbour's partner: not holders (the passes never offer them), the references follow. On the corpora the holder arm reaches 0 (the builder's `LEFT_HELD_BY_ANOTHER` is `[]`; none of my 1,612 values).
- **V dp-city-143** (references and both id tokens planted): after the drop, the drop then the put-back, the drop then a free name, a free name alone, the copy's cards, references and tokens say exactly what the record says; after the put-back the plain man's references and token read "Rong Xu (the lady)", as his record card does (L2's join). **A twin made by a rename into another person's name** (C dp-thorp-109): record and copy agree at both steps. Named truly in substance (L2 names the join and the token; the references in K12-S14's "THE CALL").
- **A reference that followed the person INTO a held name stays there when he moves on** (C dp-thorp-109: "Subsistence farming"; the line the same for a house or a power): unnamed (NOTES §9).

## (4) THE SHIELDS BY ID (NOTES §6)

27 towns, 86 people, the copy built by the server's passes from the born record, the record changed after narration; added disagreement after the drop / a free name, the tip (the line's in brackets): **LOST0 0 / 0** (210 / 213); **ADD0** (a card at the FRONT) **0 / 0** (213 / 415); **ADDEND 0 / 0**; **REMADD** (a new id) **0 / 0**; **REUSE** (the removed card's id on a new card, appended) **0 / 0**; **REUSE0** (at its place) **0 / 0**; **REORDER 0 / 0**; references follow in every one of these. **An entry with no id** (the person's card, or every card, without `id`, in both): 0 / 29 leaves in 17 people, and EVERY exact reference stale (the line: all follow): F4. 0 disagreeing leaves wherever an id match exists: CONFIRMED.

## (5) WHAT THE FOURTH SEAT CONFIRMED STILL HOLDS (its tools re-run verbatim; NOTES §8)

- **The clone bar and probe 21:** the copy equals the record as whole JSON after **1,052 of 1,052** acts; keyed goals 158 / 158; stale 77 (the record's); other names 0 / 3 / 3 / 0 (L2's keys, in both); the put-back 262 of 263 (copy and record).
- **Probe 22:** an institution of the person's very name, and a rename INTO an institution's name then out: the institution kept in record and copy; the copy equals the record (C dp-thorp-109, C dp-town-2).
- **Two renames in a row, a DM edit, the namesake second, a save and reload, a later card:** 0 added disagreement (36 people); back byte for byte 24 of 24 and 36 of 36 through a reload.
- **A power's rename and back on C** (every fifth town, 180 towns, 699 powers, through the real store's `renameFaction`): the record's and the copy's hashes after the rename and after the back **identical at the tip and at 5f510d6e7, 699 of 699**; the copy back byte for byte 699 of 699 on both; the record 0 of 699 on both (124b's stamp of the power's `kind`, as the fourth seat found).

## (6) THE NAMED LIMITS

- **L13** (a card added to or lost from the record after narration): TRUE, CONFIRMED and wider than written: 0 added after the drop and a free name for a card lost, added at the front, appended, removed and replaced under a new id or under the SAME id, and a reordered roster (§4); the later card renamed, then the person: 0 (36 people).
- **L14** (a partial first-run copy: the product keeps none): TRUE by reading (`aiSlice.js`: a first-run failure sets `aiSettlement = null` and persists nothing; a regenerate never writes the live copy until the atomic swap). PLAUSIBLE.
- **L15** (`scrubClerkRegister`): TRUE and counted to the leaf: over the 1,800 births it changes **1,932 born leaves in 1,224 towns** (the six paths as the TIP lists them), **0 person sentences, 0 leaves naming a person** (CONFIRMED, the births run with the scrub).
- **L16:** there is none (the numbering skips it).
- **L17** (the undo restores the record, never the copy): TRUE and counted: 36 of 36 people, **325** leaves at the tip, **304** on the line; the redo 0; a new rename from the undone state 325. What a DM sees, said truly in substance: with the narrative view on, every tab renders the copy (`OutputContainer.jsx :: activeSettlement`), so the card, the person's edges, goals, secrets, the prominent tie and the pressure line show the NEW name while the view off shows the old; the DM Compass and the PDF's appendix read the copy in either view (and at the tip its name references, which followed the rename, stay on the new name too).
- **L2** (amended): TRUE (V dp-city-143: the twin's token moves with the person after the put-back and after the drop then a free name; the record's three keys); the plain man's moved REFERENCES are named in K12-S14's "THE CALL", not in L2's own text.
- **Unnamed:** F1, F2; the id-less entry's consequence (F4); a reference left under a held name after a rename into it and out (§3); the "x > b" orders' put-back (L2b names only "a drop and a second rename").

## (7) THE TESTS (NOTES §11, §13)

- **Every changed test of the delta, at the tip:** `personRenameAiCopyHomes.test.js` (with the near files and the lighting census walker) 96 of 96; `personRenameAiCopyBar.test.js` 6 of 6 (739 s); `personRenameAiCopyServerBar.test.js` 7 of 7 (492 s); all exit 0. **Red first:** the tip's Homes file on 5f510d6e7's `src`: 6 of 26 red, each a K12-S14 / K12-S15 case. The lighting census moved by its door by exactly the delta's titles (+23 `it`, +6 `describe`, +1 file).
- **What they cannot see:** the server bar counts only exact references (F1's 29 leaves are outside every assertion); its answer shape never puts a person in `to` or `via` (only the Homes cases do); the Homes file PINS F1's stale `who`; no case has an act order beyond the four acts (F2), an id-less card, a holder that came or went after narration, or a case- or space-shifted reference.
- **Twenty mutants of my own** (none of them the builder's): **12 killed by an assertion** (X1, X2, X18, X24: the list's paths; X4, X5, X6, X16, X33: each kind of holder; X23: the rule asked of the new name; X28, X29: the id pairing); **8 survive** the near files: X7, X9, X10 equivalent by reading; **X3, X11, X12, X13, X19 are holes** (the person-holds guard; case and padding; a blocked multi-party reference; holders asked of the copy). The bars cannot kill them by construction.

## (8) NOTHING ELSE MOVED

- **Births:** every town of C and V born on the line and on the tip: **C 900 of 900, V 900 of 900** equal (sha1 by seed).
- **The record's own behaviour against 5f510d6e7's on the 263:** the record after each of the four acts, whole-JSON hash: **1,052 of 1,052 equal**; the copy's too. `src` beyond the three files: untouched (`git diff --stat 5f510d6e7 a9652ae56 -- src`: those three); `townRename.js` byte-equal to 83a2faaa2's; `narrativeMutations.js`'s town and power functions untouched by the delta (the hunk is the person's function).

## (9) THE COST (NOTES §11)

Fresh `npm run build` of the line and of the tip (both exit 0; first paint by the fourth seat's reader and by the builder's tool, which agree): the line 1,211,785 / 386,830 / 324,619; the tip 1,212,699 / 387,381 / 325,161: **+914 raw / +551 gzip / +542 Brotli**, the builder's figures to the byte, **inside the +1,000 raw signed**. Per file `data` +203, `engine-core` +5,653, `index` −4,942, the other five byte-equal (the eager bytes equal K12-S13's tip's; the Brotli figure moves with the lazy chunk's hashed name). Eager set identical (348 modules); lazy rows 75 to 76. **`personRename.js` is still lazy:** `VERIFY_DIST=1` 39 of 39 at the tip (`personRenameLazy`, `engineChunkLazy`, `factionRenameDoorLazy`); the new rules' strings stand only in the lazy `coherence-lazy` chunk.

## (10) THE WHOLE WORD, AND THE CHAIR'S RULINGS

**On a9652ae56: DOES NOT STAND**, by F1 (the delta's) and F2 (the record's, older than the delta). Everything else the delta claims holds by my own runs (above), and the copy is in better shape than at any earlier tip: the shared leaves agree with the record everywhere I looked, the exact references follow, the shields hold by id.

- **K12-S14 (the census; a whole name moves where the person held it alone; the bar with a line column): RIGHT in its core, BLIND to one case.** The list of FIELDS is whole and its holder rule does what it says (§3). Blind: a reference home the server fills with SEVERAL parties ("<named party or parties>"): the ruling speaks of "a leaf that IS the old name" and is silent on the rest, and its bar as built counted only exact leaves, so the line column read "0 worse" over 62 leaves while 29 others were worse. Also silent on how the list stays whole (F3).
- **K12-S14's addendum (2), "never walked as prose; moves only as a whole name": TOO WIDE.** The doubling it cured is real but lives in leaves that ARE a whole name (an exact reference left for a holder, then met by a later act: 4b14c3c7b doubles it; the tip 0). Applied to every leaf of a reference home it froze the multi-party `who` (F1), worse than the line. 4b14c3c7b's prose walk is no cure either (it doubles those `who`s in F2's order). What I would rule: a reference home is a LIST of names; each party that IS the old name moves as a whole name under K12-S14's rule; nothing in it is ever walked as prose.
- **K12-S15 (the shields by id; the limits as measured; the holes): RIGHT, and wider than it claimed** (0 added in nine roster shapes, ids reused or not). **Blind** to what an id-less entry costs (every exact reference stale; latent). Its "limits re-written to what was measured" is half done (F4: the census row; no L16; the unnamed cases).
- **K12-S16 (another person of the exact name moves with him): RIGHT given L2:** the copy says what the record says at every step of V dp-city-143 and of a twin made by a rename; named, in "THE CALL" rather than in L2's text.
- **The thirteenth chair's K12-S1 with K12-S7 and K12-S2 (2) (one pass; the no-id null on a namesake's form): BLIND to an act order** (F2): the null leaves a leaf holding the new name's bracket that a later act writes again. The four acts every read has used (drop, put-back, drop then free, free) never reach it; "every act order" does.

## NOT CHECKED

- A real model's narration: every copy here is built by the server's own passes over answers I wrote (the instructions' own shapes); how often a model writes a multi-party `who`, or a name with a title, is not measured.
- Product roads to an id-less person card (read: none found); a party's removal in a living campaign driven end to end (the lost-card shape planted).
- The builder's own 17 mutants (not re-run; my 20 instead); the builder's red-first files beyond the Homes file on 5f510d6e7's `src`; F2 on 83a2faaa2 or earlier trees (5f510d6e7 only).
- The whole suite (the chair's four shards LAND124D4); `tests/lint` whole; WebKit; the PDF's bytes and the Foundry zip on the copy's road; the page as React renders the DM Compass (F1 rests on the stored copy and `DMCompassTab.jsx` read).
- Cloud rows, the hosted database, the edge bundle (COMMON rule 1).
