# HAND-OVER TO THE IDS POINT: POINT 124d (A PERSON's RENAME), CUT FROM THIS RELEASE (CUT-2)

> Written by PERSON-RENAME 3 (point 124d) on 2026-12-02, on the fourteenth chair's ruling CUT-2: 124d is cut from this release and
> goes to the ids point, first after the deploy. The branch `lane/stack-124d-person-rename-2026-11-30` is KEPT, nothing reverted.
> Its last tip: the commit carrying this file. The cut is not a verdict on the work; the class it ran into is the one ids closes.
> For a seat that has never seen this lane. Everything marked CONFIRMED was executed by a seat (rows on the branches named).

## 1. WHAT THE BRANCH DOES THAT THE LINE (08bbea4e7) DOES NOT
A person's rename moves the GENERATED sentences about that person (the owner's grant, the chair's TOWN's rule), not only the name keys:
- **The record's cascade** (`src/domain/factionRename.js :: applyNpcRenameToSettlement`, rules in the lazy `src/domain/personRename.js`,
  `src/domain/townRename.js :: rewrite / stepOver`): one pass per text (K12-S1); every printed form of every other entity shields
  (K12-S2); a goal keyed by id to the person takes the KEYED rule with its bare base (K12, K12-S2); an edge whose own `from` / `to` hold
  the person and no namesake takes the keyed rule (K12-S6); a leaf with no id moves whole or is left as born, never pointing at a
  namesake (K12-S7); the generator's later mention follows (K12-S3); a held new name moves no sentence (K12-S4 / S5); the DM's words are
  never rewritten. Tests: `tests/domain/personRenameReachesSentences.test.js`, `tests/store/personRenameHeldForms.test.js`,
  `tests/store/personRenameDuringAdvance.test.js`, `tests/foundry/personRenamePrints.test.js`.
- **The AI copy is a SECOND TARGET of the record's rule set** (K12-S13): `factionRename.js :: personAiCopyPass` runs the record's cascade
  on the copy (`aiData.aiSettlement`) with the record's names before the rename as its shields (`personRename.js :: personNamesBefore`,
  read BY ID since K12-S15, never by position); the copy's own prose takes the record's no-id rule; the narrative server's id tokens move
  by id. `src/lib/narrativeMutations.js :: applyPersonRenameToAiData` keeps no rule of its own. Tests: `tests/store/personRenameAiCopy.test.js`,
  `personRenameAiCopyHomes.test.js` (probes 21, 22; tokens; R9, R15, R19; the lost card), `personRenameAiCopyBar.test.js` (the clone bar on
  the 263, four acts; the lost card over the 263).
- **The copy's NAME REFERENCES** (K12-S14, a closed list read from `supabase/functions/generate-narrative/prompts.ts :: REFINEMENT_PASSES`):
  `factionRename.js :: PERSON_COPY_NAME_REFERENCES` = `connectionsMap[].from`, `.to`, `.via`, `frictionPoints[].who`. A leaf that IS the
  old name follows where no entity the rename leaves in place (a power's name or label, an institution, a service, a quarter, the town)
  held that exact name (`personRename.js :: personHoldsNameAlone`); another PERSON of the exact name moves with him (K12-S16, the record's
  join, L2). A leaf naming him BESIDE another party takes the keyed rule (K12-S17, the `who` cure). Tests: `personRenameAiCopyServerBar.test.js`
  (copies built by the server's own passes: 62 of 62 references, the put-back 262 of 263, V dp-city-5, every leaf's (5)), the holder cases.

## 2. CONFIRMED GOOD BY FIVE READERS (keep these figures when you rebuild)
- The clone bar: the copy equals the record as whole JSON after 1,052 of 1,052 acts on the 263 (128 towns); the 158 goals keyed by id
  follow 158 / 158; stale under the old bracketed name after a drop 77 (the record's own); pointing at the namesake 0; put-back 262 of 263.
- Server-built copies: exact references 62 of 62 every act; put-back 262 of 263; V dp-city-5 byte for byte; 0 doubled brackets in references
  over 1,888 act-order steps; the shields by id in nine shapes; the lost card 0 / 0 added disagreement (904 / 13 before).
- The record identical to 83a2faaa2's on the four acts (1,052 of 1,052); a power's rename identical (3,470 of 3,470); births 1,800 of
  1,800 equal to the line's; first paint +914 raw / +551 gzip / +542 Brotli over the line, `personRename.js` lazy.
- Records: `lane/reader-124d-2026-11-30` (seats 1 to 4; FINAL-4 at 84208d871), `lane/reader-124d-5-2026-12-01` (FINAL 5 at 6fd2d9e21d,
  `docs/chair/2026-12-01/fourteenth/reader-124d-5/FINAL-5-READER-124D.md`).

## 3. THE OPEN FAULTS, WITH COUNTS AND THE TOOLS THAT SHOW EACH
- **F2, in the RECORD (not 124d's delta: the cascade as it stands since 83a2faaa2):** the order fr > b > f > back (a free name keeping the
  role's bracket; the bare base a namesake shares; a free name; the born name) writes a doubled name: "Was present when Fang Sun (the dairy
  farmer) (the dairy farmer) did …" (C dp-hamlet-139); 75 record leaves, 39 people, 32 towns over the 263; the line 0. Mechanism: at "b" the
  no-id rule is null (K12-S7), at "f" null (K12-S2 (2)); the put-back then rewrites the free name INSIDE the longer form an earlier act left.
- **The "x > b" put-back:** after renamed-then-bare-base orders the record is not back in 72 of 112 sequences, the copy in all 112 (L2b's
  class, named only for "a drop and a second rename").
- **F1 (cured at 96e6b30f7 for the `who` shape "X and Y"; NOT measured on shape "X, Guild Council" nor over every act order):** a reference
  naming the person beside another party. FINAL 5 counted 29 (35 in shape X), 87 (105) reference leaf-acts worse than the line, wrong at
  1,315 + 1,296 of 1,888 steps. Its advice: split the reference into parties by the server's own separators; move each party that IS the old
  name by K12-S14's guard; walk nothing as prose. The keyed rule built at 96e6b30f7 was NOT run over F2's order: run it before trusting it.
- **K12-S7's stale class in the copy** (K12-S18's predicate; named L18): after a drop to a namesake's bare base, a no-id copy leaf stays
  under the old bracketed name (the line writes the namesake's base). At 96e6b30f7: 93 / 94 copy-only leaves after the drop / the drop then
  a free name (`frictionPoints[].what` 42, daily life 27, refined `pressureSentence` 9, `secret.what` 8, `prominentRelationship.phrasing` 7 / 8),
  48 / 52 the record's own words. K12-S18's predicate (four conditions) was NOT built into the harness.
- **F3:** `PERSON_COPY_NAME_REFERENCES` is read by no test; nothing walks the passes' outputs against it.
- **An entry with no `id`:** every exact reference stays (146 of 146 after a free name, planted; no writer of an id-less card found).
- **F4 / the TIP's limits:** the `who` census row before K12-S17 false; no L16; L2's wording; F5 (the LINE's: a stored name equal to a new
  name that holds the old one is opened by the copy's prose walk: "Gregor Weber Hall Hall", planted, 0 on born towns).
- **The undo (the line's, L17, `INBOX-LINE-UNDO-AI-COPY.md`):** the revert restores the record, never the copy (36 of 36, 325 leaves).
- **Mutant holes:** FINAL 5's X3, X11, X12, X13, X19 (its notes); this seat's M17-b (equivalent by reading).
- **Tools** (all on this branch, `docs/chair/2026-11-28/twelfth/person-rename/tools/`): `k12s17-probe.test.js.txt` + `k12s17-analyze.mjs`
  (every leaf of server-built copies beside the line), `k12s14-probe.test.js.txt` + analyze, `run-copy263.sh` (probe 21), the mutant
  scripts `k12s13`..`k12s17-mutants.py`; the readers' `tools/r4-*` and the fifth seat's act-order walk on their branches.

## 4. THE INVARIANTS AN IDS DESIGN MUST HOLD
- **The bounded walk (K12-S19 (1)):** acts: a free name; a free name keeping the bracket; the bare base; the born name; a namesake's own full
  form; every sequence up to length 4 over every bracketed person with a same-base namesake and a stated sample of the others, on the record
  AND a server-built copy. After every act, on every string leaf: **I1** no doubled or nested bracket, no fragment of a name inside another's
  form; **I2** no leaf names a living person other than the one it named at birth; **I3** worse than the line outside K12-S18's predicate = 0
  (a broken form counts as worse); **I4** a sequence ending in the put-back leaves the record no further from birth than a counted class.
- **K12-S18's predicate** (a computed limit, never a remainder): a drop to a namesake's bare base in the chain; a home with no id and no
  reference; the record's own per-leaf rule refuses that text for that reason (call the rule); the stale form names no one.
- **The copy says what the record says** (on every leaf both hold), and every copy-only leaf no worse than the line.
- K12-S7's ordering: where a text cannot say whom it means, LEAVE it (stale under a name no one holds); never point it at a namesake.

## 5. WHAT I WOULD DO FIRST
1. Give the generated sentences ids: write each person mention as a token (`⟦entity:<id>|Name⟧`, the narrative server's own grammar) at
   generation, in the record AND the copy, so a rename re-renders by id and no sentence is rewritten by name at all.
2. Then F2's order and the "x > b" put-back vanish with the rule; prove it by the bounded walk (I1 to I4) BEFORE anything else.
3. Keep the closed list of name references, with a guard test that walks the passes' output shapes (F3); store `who` as a list of party ids.

## 6. WHAT NOT TO CARRY OVER
- The no-id prose rule itself (`personRename.js :: personStepsOf`'s do-nothing conditions, `withLaterMentions`' gate, the shields by printed
  form) once those leaves carry ids: it exists only because text could not say whom it meant.
- The patches that answer one shape each (the keyed rule over a two-party `who`, the doubling guard): replace them with parties by id.
- Keep: the copy as a second target of ONE rule set (K12-S13's lesson: rules per target drifted five times), the shields by id, the DM's
  words never rewritten, the lazy split (first paint), and the proofs of §2 as the regression bar.
