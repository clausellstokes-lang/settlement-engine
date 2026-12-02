# READER 124d, FIFTH SEAT: NOTES (every hour from `date -u`; CONFIRMED = executed here; PLAUSIBLE = read)

## §1 THE CENSUS OF THE COPY-ONLY FIELDS (item (1)), taken from the code, not from the builder's table

**Where the shape is defined.** `src/domain/aiOutputSchema.js` (the AI OUTPUT SCHEMA) has no narrative surface: `SCHEMA_SURFACES` is
`customContent`, `construct`, `interpret`, `autonomy`. The narrative's output is shaped ONLY by each refinement pass's instruction
("Return JSON: …") and normalised by that pass's own `apply` (`supabase/functions/generate-narrative/prompts.ts :: REFINEMENT_PASSES`,
14 passes), by `index.ts` (`aiClone.thesis = thesis`; `wrapEntityRefsInProse(aiClone)`; the daily life as `done.dailyLife`), by
`overlayPriorRefinedProse` (progression: the prior copy's synthesized arrays copied wholesale, `{ ...x }`), and on the client by
`generators/aiLayer.js :: runTemplateNarrative` (the template) and `lib/ai.js :: scrubClerkRegister` (every delivered string). PLAUSIBLE
(read whole: the 14 applies, the overlay, the template, the wrapper).

**Copy-only** = a path the born record never holds. CONFIRMED: none of `thesis`, `identityMarkers`, `frictionPoints`, `connectionsMap`,
`dmCompass`, `narrativeNotes`, `tabNotes`, `dailyLife` is a key of any of 180 born records (every tenth town of C and V,
`results/copyonly-born.json`).

| copy-only path (as the copy stores it) | writer | what the writer asks for | class |
|---|---|---|---|
| `connectionsMap[].from`, `.to` | server `connectionsMap.apply` (normalised from `from/source/a/subject`, `to/target/b/object`) | "`<name>`", "ONLY use names that appear in the provided NPCs / factions / institutions lists" | NAME REFERENCE (one name) |
| `connectionsMap[].via` | the same (`via/through/mediator`) | "`<name or empty>`" | NAME REFERENCE (one name or empty) |
| `connectionsMap[].nature` | the same | "a short phrase naming the relationship" | prose |
| `frictionPoints[].who` | server `frictionPoints.apply` | "`<named party or parties>`"; "Each item MUST name specific parties" | NAME REFERENCE, **one OR SEVERAL names by the instruction's own words** |
| `frictionPoints[].what` | the same | "one sentence … grievance" | prose |
| `thesis` | `index.ts` (and the template) | the thesis call | prose (id tokens) |
| `identityMarkers[]` | server `identityMarkers.apply` (and the template) | "ONE concrete sensory or physical detail" | prose |
| `dmCompass.hooks[]`, `.redFlags[]`, `.twist` | server `dmCompass.apply` (and the template) | one sentence each | prose |
| `narrativeNotes.{economics, services, power, defense, npcs, history, resources, viability, plot_hooks}` | server `tabNotes.apply` (and the template, which adds `overview`, and the same object as `tabNotes`) | "1-2 sentences" | prose (id tokens) |
| `dailyLife` (inside the copy) | the template only | prose paragraphs | prose |
| `frictionPoints[]`, `connectionsMap[]`, `identityMarkers[]` as plain STRINGS | the template ("`X` reflects the settlement's public pressures.") | sentences | prose |
| `aiDailyLife.{dawn, morning, midday, evening, night}` (beside the copy) | `index.ts` daily-life phase | prose | prose |
| `aiData.chronicle[]` (earlier copies), `pinnedNpcs`, the stamps | client | history / ids | never opened by a rename (as on the line) |

Record leaves the passes refine in place (not copy-only; the record's cascade owns the person's homes among them): `arrivalScene`,
`pressureSentence`, `settlementReason`, `history.historicalCharacter`, `prominentRelationship.phrasing`, `coherenceNotes[]`,
`stress[].summary / .crisisHook`, `powerStructure.factions[].desc`, `powerStructure.conflicts[].issue / .stakes`,
`powerStructure.recentConflict`, `history.founding.{reason, initialChallenge, overcoming, stressNote, foundedBy}` (`foundedBy` is a
founder KIND, `narrative/foundingRowAdmits.js`, not a person), `history.historicalEvents[].description`,
`history.currentTensions[].description`, `institutions[].desc`, `npcs[].goal.short`, `npcs[].secret.what`, `economicViability.summary`,
`economicState.safetyProfile.{guardEffectivenessDesc, safetyDesc, economicDragDesc, crimeTypes[].desc}`.

**Readers of the references** (what a DM sees): `components/new/tabs/DMCompassTab.jsx` prints `{p.who}`, `{e.from}`, `{e.via}`, `{e.to}`;
`pdf/sections/AIAppendix.jsx` prints `who` UPPERCASED (it also tolerates `parties[]`, `source/target/a/b`, `note`, which no writer of
today's code produces: every server version since 2026-04-24 normalises to `{from, to, via, nature}` and `{who, what}`; PLAUSIBLE, by
`git log -S` over `generate-narrative/`); `components/ChroniclePanel.jsx` prints `${who} - ${what}`.

**THE CLOSED LIST IS COMPLETE AS A LIST OF FIELDS** (`factionRename.js :: PERSON_COPY_NAME_REFERENCES` = the four paths above; no other
copy-only field is a name reference). **ITS RULE IS NARROWER THAN ITS FIELDS:** `who` is, by the server's own instruction, "<named
party or parties>", and the addendum's rule moves only a leaf that IS the old name, so every `who` that names the person beside another
party stays under the old name (§2).

**HOW THE LIST IS KEPT COMPLETE: NOTHING BUT A COMMENT.** No test reads `PERSON_COPY_NAME_REFERENCES` (grep over `tests/`: 0 files);
the server bar carries its own copy of the four paths (`NAME_REFERENCE`); no test walks `REFINEMENT_PASSES`' outputs against the list. A
fifth reference field added to a pass would be walked as prose, its exact-name leaves frozen under the old name (the K12-S14 class),
and nothing would go red (CONFIRMED by grep over `tests/`: no file names the list or walks the passes' output keys).

## §2 THE BAR ON SERVER-BUILT COPIES, BY MY OWN COUNT (item (2)) — `tools/zz_r5_refs.test.js.txt`, `tools/analyze-refs.py.txt`

The copy: `deepClone(born)`, a thesis, EVERY `REFINEMENT_PASSES` entry's own `extract` and `apply` over an answer in the shape that pass
applies, `wrapEntityRefsInProse`, the client's `scrubClerkRegister` (the fourth seat's method, the builder's server bar's method). Two
answer shapes: **B** = the builder's own (`personRenameAiCopyServerBar.test.js :: answer`: `from` and `who` name the first people,
`to`/`via` powers and houses, and every second `who` is TWO parties, `${x.name} and ${n[0].name}`); **X** = mine (each reference field
names people somewhere: `to` and `via` too; a `who` of one person, of two people, and of a person and a power). The four acts through the
REAL store, each from a fresh open: D a free name; A the drop; B then the put-back; C the drop then a free name. Every bracketed person
of the 128 towns (the 263). Per act: every reference leaf that held the person's full name or bare base at narration.

**CONFIRMED (23:14 UTC; `results/refs-{tip,line}-{C,V}.jsonl.gz`, `results/refs-line-tip-analysis.txt`):**

| the 263; per act D / A / B / C | the line 08bbea4e7 | the tip a9652ae56 |
|---|---|---|
| exact-name references (the builder's 62; shape X 78) naming the person as the card does | 62 / 62 / 62 / 62 (X 78 each) | **62 / 62 / 62 / 62** (X 78 each) |
| references naming the person BESIDE ANOTHER PARTY at narration (shape B 29: every one the builder's own `${x.name} and ${n[0].name}`; shape X 35) | follow: 29 / 29 / 29 / 29 (X 35 each) | **stale under the born name: 29 / 29 / — / 29** (X 35 each); they "follow" only at B, where the name is the born one again |
| reference leaves worse than the line's (the line names the person as the card does, the tip does not) | | **87 (B) / 105 (X)**, all multi-party; 0 exact |
| reference leaves better than the line's | | 0 |
| the namesake's references (the bare base inside another person's full name) | kept 89 (X 110) | kept 89 (X 110) |
| leaves the narration kept, differing from the record | 1,007 / 1,007 / 558 / 1,499 | **0 / 0 / 0 / 0** |
| other entities' names moved | 0 | 0 |
| the copy back byte for byte after the put-back | 52 of 263 | **262 of 263** (the one: V dp-city-143, L2) |
| a doubled bracket in any reference value (1,612 values per tree) | | **0** |

THE PRINTED WORDS (C dp-hamlet-118, "Itzel Hau (the alewife)", the builder's shape, `frictionPoints[1].who`, at narration "Itzel Hau (the
alewife) and Jade Ahau"): a free name: tip "Itzel Hau (the alewife) and Jade Ahau", line "Odalric Venn and Jade Ahau"; the drop: tip
unchanged, line "Itzel Hau and Jade Ahau"; the drop then a free name: tip unchanged, line "Odalric Venn and Jade Ahau". Shape X, C
dp-town-2: "Masao Deng (the warehouse factor), Guild Council" stays at the tip; the line writes "Odalric Venn, Guild Council".
Rendered: `DMCompassTab.jsx` prints `{p.who}`; `AIAppendix.jsx` prints it UPPERCASED; `ChroniclePanel.jsx` prints `${who} - ${what}`.

**WHY:** `narrativeMutations.js :: applyPersonRenameToAiData :: leaf`, `if (target && references.has(path)) return referenceFollows &&
v.trim() === oldName ? newName : v;` (K12-S14's addendum (2), "a name reference is never walked as prose; it moves only as a whole
name"). The server's instruction asks `who` for "<named party or parties>", so a `who` of two parties is the instruction's own shape.
The builder's server bar counts only leaves that were EXACTLY the person's name (`personRenameAiCopyServerBar.test.js :: refs`), and its
line column (`tools/k12s14-probe-analyze.mjs`) the same, so "0 worse than the line" was measured over the 62 alone. The TIP's census row
still says "'Gregor Weber and Florentin Schneider' takes the no-id rule" (false at the tip); `personRenameAiCopyHomes.test.js` PINS the
stale outcome ("a 'who' naming two people is left as it stood"). Not counted, not named in L13 to L17 or L2. **STOPPER sent 23:12 UTC.**
Persistence (PLAUSIBLE, read): a person's rename is `classifyChange('renameNpc') === 'cosmetic'` (no prompt to re-narrate), and a
progression run copies the prior `frictionPoints` wholesale (`prompts.ts :: overlayPriorRefinedProse`), so the stale `who` survives
until a full regenerate.

## §3 THE KEPT HOLDERS AND THE TWO-PEOPLE CASE (item (3)) — `tools/zz_r5_holders.test.js.txt`, `results/holders-*`

Planted in the record BEFORE narration (so in the copy too), the person's exact name held by another entity; the copy built by the
server's passes, the person's references planted through the server's own `apply` (single-name `from`/`to`/`via`/`who`, and one
two-party `who`); acts from a fresh open. Three people: C dp-thorp-109 "Gregor Weber" (plain), C dp-town-2 "Masao Deng (the warehouse
factor)", V dp-city-5 "Messalina Ravilla (the grove elder)". CONFIRMED, the tip:
- **a power by `name`, a power by its label `faction`, an institution, a service, a quarter, the town:** every single-name reference is
  LEFT as it stood after a free name and after the drop; the card follows; the holder keeps its name in record and copy; the reference
  comes back with the name. As the rule says. (The two-party `who` is left too, in every case, with or without a holder: §2.)
- **a tradition, a historical event, a neighbour's `partnerName`:** not holders by the rule (they are not in the passes' payload, so a
  reference cannot mean them): the references follow. Right.
- **another person of the exact name (a twin planted):** the record's join renames both cards; the references follow (K12-S16).
- **COUNTED on the corpora:** the builder's `LEFT_HELD_BY_ANOTHER` is `[]` on the 263, and none of my 1,612 reference values was left
  for a holder: the holder arm has 0 reach on born towns; it is reached only by a DM's acts (a rename into a held name).
- **THE TWO-PEOPLE CASE, V dp-city-143** ("Rong Xu (the lady)" beside the plain "Rong Xu"; references and both id tokens planted):
  the drop: both cards "Rong Xu" in record and copy, every reference "Rong Xu"; the drop then the put-back: the record's join renames
  BOTH cards "Rong Xu (the lady)" (L2), and the copy says the same: the plain man's two references and his token now read "Rong Xu (the
  lady)"; the drop then a free name: both "Odalric Venn" in record and copy, every reference and both tokens; a free name alone: only
  the lady moves, everywhere. **After every act the copy's cards, references and tokens say what the record says.** Named truly in
  substance: L2 (amended) names the record's join and "the namesake's id token moves: 1 token"; the references that move with the
  plain man are named in K12-S14's "THE CALL" ("2 leaves"), not in L2's own text. A twin MADE by a rename into another person's exact
  name (C dp-thorp-109: "Gregor Weber" to "Florentin Schneider", then that name to a free one): record and copy agree at both steps;
  the second step renames both men in both (L2).
- **A NEIGHBOURING FAULT, NOT 124d's (CONFIRMED on the tip AND the line, `tools/zz_r5_namegrow.test.js.txt`):** the copy's prose walk
  opens OTHER ENTITIES' NAMES that `otherNamesOf` does not list (a service, a tradition, a historical event, a neighbour's partner).
  `townRename.js :: storedShieldsOf` drops every stored name EQUAL to the new name, so where such a name IS the new name and holds the
  old one, the old name inside it is written again: C dp-thorp-109, a service "Gregor Weber Hall", Gregor Weber renamed "Gregor Weber
  Hall": the copy's service "Gregor Weber Hall Hall" ("Old Gregor Weber" gives "Old Old Gregor Weber"); the record keeps it; the
  rename back restores it. **The line does the same** (and more: 6 leaves differ there). An institution of that name is shielded
  (`otherNamesOf`). Planted only; 0 on born towns. On V dp-city-5 a service named exactly "Messalina Ravilla (the grove elder)", the
  drop then the put-back: the tip writes "Messalina Ravilla (the grove elder) (the grove elder)" into the service's name in the copy
  (the record keeps it); the line instead renames that service with her at the drop and back at the put-back. For the ids point.

## §4 EVERY ACT ORDER (item (2)'s last clause) — `tools/zz_r5_orders.test.js.txt`, `tools/analyze-orders.py.txt`

Nine towns (C dp-town-2, dp-hamlet-139, dp-village-63, dp-hamlet-118; V dp-city-5, dp-city-143, dp-village-99, dp-hamlet-7, dp-town-11),
every bracketed person in them (V dp-city-5's grove elder and the rest: more than the ten asked). The copy built by the server's passes
(shape B), then the person's seven references planted by the server's own `apply` (`from`, `to`, `via`, a person-to-person `from`, a
single `who`, `who` "P and Q", `who` "P, <power>"; Q a namesake where one exists). Names: b the bare base, f a free name, fr the free
name with the role's bracket, h "Old P" (a new name holding the old), e the base with another bracket. Sequences: all 5 of length 1,
all 20 of length 2, all 12 of length 3 over {b, f, fr}; each then put back to P (37 per person). After every step: the seven
references, any doubled bracket in any reference, the shared leaves; at the end the copy and the record byte for byte.

**CONFIRMED at the tip (23:20 UTC; `results/orders-tip.jsonl.gz`): 16 people, 592 sequences, 1,888 steps.**
- The five single-name references (`from`, `to`, `via`, a person-to-person `from`, a single `who`) say the card's name at **1,888 of
  1,888 steps**. **A doubled or appended bracket in any reference: 0** (V dp-city-5's grove elder in all 37 orders included).
- The two multi-party `who` ("P and Q", "P, <power>") are wrong at 1,315 and 1,296 of 1,888 steps: right only where the name is the
  born one again (§2's fault, in every order).
- The leaves the copy shares with the record: the disagreement is the narration's own (the scrub, L15) and CONSTANT within every
  sequence (0 sequences where it moves).
- **Back byte for byte at the end:** the copy 461 of 592, the record 501 of 592. Every failure is one of two kinds: (a) a person with
  a namesake of the same base, in the 8 orders "x > b" (renamed to anything, then to the bare base the namesake shares, then back):
  14 people x 8; the copy fails in all 112, the record in 72 of them; (b) V dp-city-143's lady (L2: the drop makes two "Rong Xu"), 19
  orders. Mechanism (a), read and seen in the rows: K12-S7's no-id rule is null where the NEW name is a namesake's printed form, so a
  no-id text left at the "b" step stays under the intermediate name ("Odalric Venn resents the council.") after the put-back; the
  copy's own prose (its `frictionPoints[].what`, thesis) is all no-id text, hence its larger share. The record's own L2b class, in an
  order L2b does not name (it names "a drop and a second rename").

## §5 WHAT THE ADDENDUM (2) BOUGHT AND WHAT IT COST: 4b14c3c7b SET BESIDE THE TIP (worktree of 4b14c3c7b, the K12-S14 tip before the addendum)

At 4b14c3c7b a reference leaf that IS the old name moved whole under K12-S14's rule and any OTHER text in a reference home took the
record's no-id rule (`narrativeMutations.js` there: `v.trim() === oldName ? (reference(path) ? newName : v) : … sentence(v)`).
CONFIRMED by the holders probe on 4b14c3c7b (`results/holders-4b14c3c7b.jsonl`):
- **the cost it cured:** V dp-city-5 with a SERVICE named "Messalina Ravilla (the grove elder)" (a holder the rule counts): the drop
  leaves her five exact references as they stood (blocked by the service); the put-back then walks them as prose (they are no longer
  exactly the old name, "Messalina Ravilla"), and `storedShieldsOf` drops the service's name because it equals the new name: all five
  become **"Messalina Ravilla (the grove elder) (the grove elder)"**. At the tip: 0 (left as they stood, then the same). So the
  addendum's "never walked as prose" has a real case: an exact reference LEFT for a holder and met by a later act.
- **what it did not need to cost:** at 4b14c3c7b the two-party `who` follows a free name and the drop (by the no-id rule; with a
  namesake or a power holding the name the rule is null and it is left, never written twice). At the tip it is frozen in every case.
- So the addendum is TOO WIDE: the doubling it cured lives only in leaves that are a WHOLE name; a reference naming several parties
  could keep 4b14c3c7b's walk (or be split into its parties, each moved as a whole name). The cure is the chair's to choose.

**THE LINE'S COLUMN FOR EVERY ACT ORDER (CONFIRMED 23:22 UTC; `results/orders-line.jsonl.gz`, `results/orders-line-tip-analysis.txt`):**

| 592 sequences, 1,888 steps | the line 08bbea4e7 | the tip |
|---|---|---|
| the five single-name references right | 1,888 | 1,888 |
| "P and Q" right / "P, <power>" right | 1,888 / 1,888 | **573 / 592** |
| a doubled bracket in any reference | 0 | 0 |
| steps where the tip's reference is worse than the line's / better | | **2,611 / 0** (all the two multi-party leaves) |
| the copy back byte for byte | 326 | 461 |
| the record back byte for byte | 573 (its sentences never moved) | 501 (K12's sentences; the x > b orders, L2b's class) |
| shared leaves disagreeing with the record (summed over steps) | 8,055 | 1,298 (the narration's own scrub, constant) |

## §6 THE SHIELDS BY ID (item (4)) — `tools/zz_r5_ids.test.js.txt`, `results/ids-*`

27 towns (every fifth of the 128: 13 C, 14 V), 86 people (59 bracketed and each town's first plain person). The copy built from the
BORN record by the server's passes (shape X), then the RECORD changed after narration (the copy not), then each act from a fresh open
(A the drop, bracketed only; D a free name). "Added" = leaves both hold (a card's under its id where it has one), the mark and tokens
out, that agreed before the act and disagree after it. CONFIRMED 23:29 (tip) and 23:33 (line):

| the record after narration | tip: added after A / D | tip: exact references following (A / D) | the line: added A / D | the line: references |
|---|---|---|---|---|
| LOST0 its first card lost (`partyImpact.js`'s shape) | **0 / 0** | 10 of 10 / 11 of 11 | 210 / 213 | all follow |
| ADD0 a card added at the FRONT | **0 / 0** | 15 / 146 of 146 | 213 / 415 | all follow |
| ADDEND a card appended | **0 / 0** | all | 213 / 415 | all |
| REMADD first card removed, a new id appended | **0 / 0** | all | 210 / 213 | all |
| REUSE first card removed, a new card appended UNDER ITS ID | **0 / 0** | all | 210 / 213 | all |
| REUSE0 the same, at the removed card's place | **0 / 0** | all | 210 / 213 | all |
| REORDER the roster reversed | **0 / 0** | all | 213 / 415 | all |
| NOIDSELF the person's card without `id`, in both | **0 / 29 (17 people)** | **0 of 15 / 0 of 146: all stale** | 213 / 415 | all follow |
| NOIDALL every card without `id`, in both | **0 / 29 (17 people)** | **0 of 15 / 0 of 146: all stale** | 213 / 415 | all follow |

Other entities' names moved: 0 in every row, both trees. **K12-S15 holds wherever an id match exists: 0 disagreeing leaves after
every act, in every shape I could plant, ids reused or not.** An entry with NO id takes no shield from the copy (as the TIP says), and
what follows is unnamed: `personHoldsNameAlone` finds no card under the old name in the record-before (the id-less card is read as the
renamed record holds it), so EVERY exact reference stays under the old name (the line moves them all), and the copy re-words where
the record does not (C dp-village-63, Yafang Song (the apothecary), `npcs[].secret.what`: record "… that Odalric Venn believes …", copy
"… that she believes …"; C dp-city-14, a goal keyed to Zita Moser: record "… where Odalric Venn would usually speak.", copy "… where
Zita Moser would usually speak."). Reach: no writer of a person card without `id` found (born cards `npc_<n>` since 2026-04-13, DM
newcomers `dm:minted:…`, event-made people `_idSeed`): PLAUSIBLE, read, so latent.

## §7 STOPPER 2 (sent 23:40 UTC): THE ORDER fr > b > f > back WRITES THE DOUBLED NAME INTO THE RECORD — `tools/zz_r5_frbf.test.js.txt`

CONFIRMED on born records through the real store (the copy a clone), the 16 bracketed people of the nine act-order towns, five
orders each (`results/frbf-{tip,line}.jsonl`):

| order (then the put-back) | tip: record not back / doubled leaves (people) | line: not back / doubled |
|---|---|---|
| fr > b > f | 10 / **26 (9 people)** | 1 / 0 |
| fr > b | 10 / 0 | 1 / 0 |
| f > b | 10 / 0 | 1 / 0 |
| b > fr | 1 / 0 | 1 / 0 |
| b > f | 1 / 0 | 1 / 0 |

(the line's 1 is V dp-city-143, L2.) THE PRINTED WORDS, the tip's record after "Odalric Venn (the dairy farmer)" > "Fang Sun" >
"Odalric Venn" > "Fang Sun (the dairy farmer)" (C dp-hamlet-139, beside "Fang Sun (the stable keeper)"): `npcs[].secret.what` "Was
present when Fang Sun (the dairy farmer) (the dairy farmer) did something they've never accounted for publicly."; the edge between
the two Fang Suns, `relationships[].description` "Fang Sun (the stable keeper) taught Fang Sun (the dairy farmer) (the dairy farmer)
everything, …", and its `tension`. C dp-hamlet-118 `pressureSentence` "Itzel Hau (the innkeeper) (the innkeeper) and Jade Ahau
respect each other, …". The line comes back byte for byte (it moves no sentence). Mechanism (read; the rows agree): the "b" step's
no-id rule is null (the NEW name is a namesake's printed form, K12-S7), the "f" step's null again (the OLD name is a namesake's form,
K12-S2 (2)), so those leaves still hold "Odalric Venn (the dairy farmer)"; at the put-back the whole word "Odalric Venn" inside it
takes the new name. K12-S1's mask covers what a step itself writes, not a leaf an earlier act left holding the new name's bracket.
The record's cascade is unchanged since 83a2faaa2: not the delta's, the whole tip's. No limit names it.

4b14c3c7b's walk of the copy's multi-party `who` doubles in the same order, in those `who`s ("Itzel Hau (the alewife) (the alewife)
and Itzel Hau (the innkeeper)"; 14 people, `results/orders-4b14c3c7b.jsonl.gz`); the tip's frozen `who` does not. So stopper 1's
cure is not 4b14c3c7b's walk: a `who` is a list of parties, each a whole name.
- **Not the delta's (CONFIRMED):** the same order on 5f510d6e7's tree: the same 9 people, the same 26 doubled leaves
  (`results/frbf-5f510d6e7.jsonl`); `townRename.js` is byte-equal to 83a2faaa2's, and `personRename.js` gained only copy-side functions
  since (`personNamesBefore`, `idOf`, `personHoldsNameAlone`).

## §8 THE PREDECESSOR'S DECISIVE PROBES AT THE TIP (item (5)) — its tools re-run verbatim (`lane/reader-124d-2026-11-30` 84208d871)

- **The clone bar and probe 21** (`zz_r124d_copy263`, the 263, four acts each from a fresh open; CONFIRMED 23:45 UTC,
  `results/copy263-tip-*.jsonl.gz`): the copy EQUALS the record as whole JSON after **1,052 of 1,052** acts; copy ≠ record leaves
  0 / 0 / 0 / 0; keyed goals under the new name 158 / 158 (after C and D, copy and record alike); stale under the old bracketed form
  after A and C 77 (the record's 77); other names moved 0 / 3 / 3 / 0 (L2's keys, the record's own, in both); the put-back byte for
  byte 262 of 263 (copy and record). The fourth seat's figures, to the leaf.

## §9 A REFERENCE THAT FOLLOWED THE PERSON INTO A HELD NAME (item (3), a DM's two acts) — `tools/zz_r5_intoheld.test.js.txt`

C dp-thorp-109, "Gregor Weber" renamed INTO another entity's exact name (K12-S4: the card moves, no sentence moves), then OUT to a free
name; his `from` and `who` planted by the server's apply. CONFIRMED (`results/intoheld-{tip,line}.jsonl`):
- into the institution "Subsistence farming": the tip's references follow ("Subsistence farming": the old name was his alone); the
  grievance stays "Gregor Weber owes the ferrymen." (rule 4). Out to "Odalric Venn": the references stay "Subsistence farming" (the
  institution now holds the old name: left), so the DM Compass names a house where it meant the man. **The line ends the same** for a
  house or a power (its shields keep a stored name); for a SERVICE ("Hospitality") the line moves them to "Odalric Venn" and the tip
  keeps "Hospitality" (the rule counts services; the passes never offer one to the model). Not named in L11 or K12-S14's text.
- **The record's own behaviour against 5f510d6e7's on the 263** (item (8); the same probe on 5f510d6e7's tree, CONFIRMED 23:53 UTC,
  `results/copy263-5f510d6e7-*.jsonl.gz`): the record after each act, as a whole-JSON hash: **1,052 of 1,052 equal**; the copy's
  hashes equal too, 1,052 of 1,052 (on a clone the delta changes nothing).
- **Probe 22** (`zz_r124d_keypass`, CONFIRMED 23:54 UTC, `results/keypass-tip.jsonl`): C dp-thorp-109 and C dp-town-2, an institution
  of the person's very name beside him, the person renamed to a free name: the institution keeps its name in record and copy, the
  copy equals the record; the person renamed INTO an institution's exact name ("Subsistence farming", "Weekly market"), then to a
  free name: the institution kept in both, the copy equals the record. Cured, as the fourth seat found.
- **Two renames in a row, the undo, a DM edit, the namesake second, a save and reload, a later card** (`zz_r124d4_shields`, the
  fourth seat's sample: 12 towns, 36 people, 24 bracketed; clones; CONFIRMED 23:55 UTC, `results/shields-tip-analysis.json`):
  added disagreement 0 after S1 (both renames), S3, S4 (the namesake's own keys 69 / 69 in record and copy alike), S5 (back byte for
  byte 24 of 24 after the drop | reload | put-back, 36 of 36 after a free name | reload | back, copy and record) and S7 (a later card
  renamed, then the person). **S2, the undo (L17): 36 of 36 people, 325 leaves** where the copy keeps the new name and the record the
  old; the redo 0; a new rename from the undone state 325 again. **The line: 36 of 36, 304** (`results/shields-line-S2-analysis.json`).
  The homes where the DM sees the new name after the undo, with the narrative view on (`OutputContainer.jsx`: every tab renders the
  copy when `showNarrative`; the DM Compass reads the copy in either view): the card (36), the person's edges' names and sentences
  (36 + 34 + 70 + 69), the goals (14 + 14), the secrets (8 + 3), the prominent tie (6 + 2 + 8 + 8 + 8), the pressure line (7), the
  crisis cast (2); and, at the tip, the copy's name references (they follow the rename and the undo does not reach them).
- **A power's rename and back on C** (`zz_r124d4_power`, STEP 5: 180 towns, 699 powers; CONFIRMED 23:59 UTC,
  `results/power-C-step5-*.jsonl.gz`): every rename and every back taken; the record's and the copy's hashes after both acts
  identical at the tip and 5f510d6e7, 699 of 699; the copy back byte for byte 699 of 699 on both; the record 0 of 699 on both
  (124b's `kind` stamp).

## §10 NOTHING ELSE MOVED (item (8)) AND L15'S COUNT

- **Births** (`zz_r124d_births`, BIRTHS_ONLY; every town of C and V born on the line and on the tip, sha1 by seed; CONFIRMED 00:12 UTC,
  `results/births-*`): **C 900 of 900, V 900 of 900 equal.**
- **The record's own behaviour against 5f510d6e7's on the 263:** 1,052 of 1,052 whole-JSON hashes equal (§8).
- **L15** (the same run on the tip, SCRUB): `scrubClerkRegister` changes **1,932 born leaves in 1,224 towns** (C 834 in 545, V 1,098 in
  679): `economicState.economicComplexity` 923, `safetyProfile.safetyLabel` 557, `powerStructure.stability` 354,
  `foodSecurity.label` 45, `settlementReason[]` 27, `primaryExports[]` 26; **0 person sentences, 0 leaves naming a person.** The TIP's
  figures to the leaf.

## §11 THE TESTS OF THE DELTA AND THE COST (items (7), (9))

- **The delta's tests at the tip** (CONFIRMED, `results/q4`-style logs summarised here): the near files (`personRenameAiCopyHomes`,
  `personRenameAiCopy`, `aiCopyRenamesInOrder`, `lib/narrativeMutations`, and the lighting census walker
  `tests/lint/sovereigntyLightingContract.walker.test.js`) 96 of 96, exit 0; `personRenameAiCopyBar.test.js` (the clone bar and the
  K12-S15 lost card) 6 of 6, exit 0, 739 s; `personRenameAiCopyServerBar.test.js` 7 of 7, exit 0, 492 s.
- **Red first:** the tip's `personRenameAiCopyHomes.test.js` on 5f510d6e7's `src`: 6 of 26 red, each a K12-S14 / K12-S15 case (the
  exact references; the factor's four acts; the twin; R15 into a house's name; R15's contract; F2's lost card). The holder cases pass
  there trivially (5f510d6e7 left every exact reference).
- **The census by its door:** files 3,905 to 3,906, credited +1, titles +23, suite titles +6: exactly the delta's new `it`s (7 + 13 + 3)
  and `describe`s (2 + 3 + 1), and the one new file.
- **The cost** (fresh `npm run build` of the line and the tip, one after the other, both exit 0; first paint by the fourth seat's
  reader and by the builder's tool, which agree): the line **1,211,785 / 386,830 / 324,619**, the tip **1,212,699 / 387,381 /
  325,161**: **+914 raw / +551 gzip / +542 Brotli**, the builder's figures to the byte, inside the +1,000 raw signed. Per file: `data`
  +203, `engine-core` +5,653, `index` −4,942, the other five byte-equal. The eager module set identical (348); the lazy rows 75 to 76
  (`personRename.js`'s). `VERIFY_DIST=1`: the tip 39 of 39 (`personRenameLazy`, `engineChunkLazy`, `factionRenameDoorLazy`); the line
  36 of 36 (no `personRenameLazy` there). The new rules' strings (`connectionsMap[].via`, the `holder:` key) stand in the lazy
  `coherence-lazy` chunk, not in first paint. `personRename.js` is still lazy.

## §12 STOPPER 2's REACH OVER THE 263 (CONFIRMED 00:46 UTC, `results/frbf-263-tip-*.jsonl.gz`)

The order fr > b > f > back on every bracketed person of the 128 towns, at the tip: **39 of 263 people, 32 towns, 75 doubled leaves
in the record** (seen in `npcs[].secret.what`, `.secret.stakes`, `pressureSentence`, `prominentRelationship.full` / `.phrasing`,
`relationships[].description` / `.tension`).

## §13 MY MUTANTS (item (7)) — `tools/r5-mutants.py.txt`, `results/mutants.txt`

Twenty of my own, none one of the builder's seventeen, each planted alone in a scratch worktree of the tip and restored (clean after):
stage 1 the near files (62 tests: `personRenameAiCopyHomes`, `personRenameAiCopy`, `aiCopyRenamesInOrder`, `lib/narrativeMutations`).

| mutant | result |
|---|---|
| X1 `from` out of the list / X2 `to` out / X18 the list not handed / X24 the list matched by a bracket-less path | RED (4 / 1 / 4 / 4 cases) |
| X4 a power's label no holder / X5 institutions no holders / X6 quarters no holders / X16 only the first service category / X33 services read by `label` | RED (1 case each) |
| X23 the holders asked of the NEW name | RED (4) |
| X28 the id pool built from the record / X29 an id match read against nothing | RED (14 / 14) |
| X7 a lever's `holderId` no identity | survives; EQUIVALENT by reading (a lever's name reaches no rule: `storedShieldsOf` drops it either way) |
| X9 a repeated id paired last-first / X10 never consumed | survive; EQUIVALENT in practice (the rows of one id are one person; crosswise they read the same names) |
| X3 the person-holds guard dropped | survives: HOLE (no case where no card held the old name; it is the guard that leaves an id-less card's references stale, F4) |
| X11 a reference matched case-blind / X12 untrimmed | survive: HOLES (no case-shifted or padded reference anywhere) |
| X13 a blocked reference home falls to the prose walk | survives: HOLE (no case with a holder AND a multi-party reference) |
| X19 the holders asked of the COPY | survives: HOLE (every holder case plants the holder in both; none where a holder came or went after narration) |

**12 of 20 killed by an assertion.** The two bars cannot kill the eight by construction (their copies hold no holder, no id-less card,
no case- or space-shifted reference), so they were not spent on them.
