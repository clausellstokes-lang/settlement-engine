# READER 124d, ADDENDUM 7 on 3ee4b445c (the last reading of 124d)

- **Judged:** `lane/stack-124d-person-rename-2026-11-30` at **3ee4b445c53b5c8efcc0f48a8509556d32de3ba8** (the chair's sha, fetched 12:41 UTC on 2026-12-02). The delta is from 412d798ac (9 commits; 13 source files). It is judged against the line 08bbea4e7, as asked.
- **Labels:** CONFIRMED means executed by this seat at 3ee4b445c (tools `sixth/tools/`, rows `sixth/results/addendum7/`). PLAUSIBLE means read.
- **Machine time:** from 12:42 to 13:57 UTC, one heavy run at a time.

## THE WORD

**STANDS WITH NAMED LIMITS on 3ee4b445c.**
- **The cut rule's question is answered no.** My walk (15 people, every letter of FINAL 6 and ADDENDUM 6, length 3) has 12,971 refusals, each byte for byte, and lets 8,089 nodes through with **0 failing**; 778 of 778 put-backs come back. My grid adds only L17 (210 cells) and L3 (112). Every failure I can produce is a named limit, true as written and counted.
- **One thing a DM plainly types is refused, and it is not named:** the put-back after a name that holds the born name ("Old <P>", "Young <P>", "Sir <P>", "<P> the Elder"), and the person's own name in another case after it. It happens for bracketed people 15 of 15 and plain people 7 of 8, and 112 times in my walk. The door says the born name "already appears in this town's text"; that text is the person's own present name. It is a refusal, so the cut rule does not turn on it. It wants naming, or the text arm reading the person's present name as his own words.
- **Everything else asked holds by execution:**
  - every other plain typeable is taken, 45 of 45, and the shares match the builder's;
  - no case twin can be made through any door, the queue included, and a stored twin renamed apart resolves to the right card;
  - the batch door prints its sentence, and rows 9 to 11 are true;
  - births, the power's and the town's paths and first paint are the line's or as signed.
  - `tests/lint` is the line's four, and K12-S36's expected red is green at this sha.
- **A correction to my ADDENDUM 6 (d):** `rekeyBacksLine` is the power's lookup, not a person's.

## (1) MY WALK AT THE TIP, MY TOOLS UNCHANGED

- **The run** (`tools/zz_r6_walk7.test.js.txt`, ADDENDUM 6's walk unchanged; rows `results/addendum7/walk7-r7-tip-*.jsonl.gz`):
  - **Who:** the 15 people of the nine act-order towns.
  - **The letters, every one of FINAL 6 and ADDENDUM 6 (22):** f, fr, b, P, x, h, w, s, i, pw, q, t, u1, u2, u3, cq, sq, cp, lq, nb, ssn, sgn. u2 (a tradition) has no stored name in these towns.
  - **The orders:** every order up to length 3, a refused act ending its chain. The copy is server-built; each node opens from its parent's saved state.
- **Refused acts: 12,971, every one byte for byte** (record, copy, campaign state): b, x, w, s, i, pw, q, t, u1, u3, cq and sq each 1,053.
- **Let through: 8,089 nodes. FAILING: 0.** I1 0, I2 0, no leaf of another entity lost, no FOREIGN leaf moved in the record or the copy, no other person's link lost or gained. **778 of 778 put-backs back** byte for byte.
- **Refusals among the letters the rule leaves open, each classed:**
  - the put-back (P) refused 160 times: 48 at V dp-city-143 "Rong Xu (the lady)", which is **L3 as written**; **112 after h, "Old <P>", in 14 people: NOT a named limit** ((3));
  - the person's own name lower-cased (cp) refused 120 times, all after h: the same cause;
  - another's base plus a new bracket (nb) refused 55 times, all for "Rong Xu (the lady)" after she was renamed away. From her born name it is taken, which is **L3 as written** ("her rename into another bracket on the same base is allowed").
- **The grid of FINAL 6 (2b), re-run at the tip:** 21,784 cells. Not back: **210, the full-name possessive come back stripped (15 bracketed people × 14 positions): L17, true as written**; and 112 of "Rong Xu (the lady)", left under the free name because her put-back is refused (L3). Nothing else.

## (2) THE CUT RULE's QUESTION

- **No.** Neither my walk (8,089 nodes let through, 0 failing) nor my grid (L17's 210 cells and L3's 112 only) holds a failing chain with no refused act outside the named limits (CONFIRMED). The builder's account of its own walk (45 people, 23 letters) reports the same (read).
- **What is NOT a named limit is a REFUSAL**, so it does not decide the cut rule: the put-back after a name that holds the born name ((3)).

## (3) THE DOOR's COST TO A DM

- **What a DM plainly types: ALLOWED, on the 45 people** (my 15 and the builder's 30; each from a fresh open with a server-built copy, through the store; `tools/zz_r7_doors.test.js.txt`, CONFIRMED). Each of these was taken by **45 of 45**:
  - a fresh two-word name ("Odalric Venn") and a second one ("Brannoc Hale");
  - a relative's shared surname ("Odalric <his own surname>");
  - a shared given name ("<another's given name> Venn");
  - a third person's surname ("Odalric <their surname>");
  - another's base plus a new bracket;
  - the person's own name lower-cased, upper-cased, or with a doubled space.
  - **The put-back** (a fresh name, then the born name) was taken by **44 of 45**. The one refusal is V dp-city-143 "Rong Xu (the lady)" (L3).
- **NOT MET for one shape a DM plainly types:**
  - A name that HOLDS the born name ("Old <P>", "Young <P>", "Sir <P>", "<P> the Elder") is taken. **The put-back is then REFUSED:**
    - bracketed people 15 of 15 for every shape, plain people 7 of 8 (`results/addendum7/holdback.jsonl`);
    - in my walk: 112 refused put-backs, 14 of 14 people, every chain through "Old <P>".
  - The card editor prints: "Jade Ahau already appears in this town's text, so Name is unchanged." The "text" is the person's own present name: the text arm reads the born name inside "Old Jade Ahau" (`personNameRefusal` step 5 removes the old name's own forms, and the born name is not one of them).
  - The person's own name in another case after it is refused the same way (120).
  - **Unnamed:** the account says "NOT refused: ... the put-back of a name the town's rename moved". A fresh name in between restores it. It is a refusal, so the cut rule is not met by it.
- **The refused shares, re-run on MY sample** (100 towns: every 18th of C and V from index 4; the first card renamed; the guard itself, no copy, as the builder; `results/addendum7/share.jsonl`):

| tried | tried | refused | why |
|---|---|---|---|
| born names (every 20th person of the sample's own towns) | 14,291 | 141 (0.99%) | **every one the exact name of a card in that town** (each name is refused only in the town it came from: my pool is drawn from the sample) |
| typed pairs (one born name's given word, another's surname) | 19,998 | **10 (0.05%)** | 9 the exact name of a card; 1 by the lookup fold ("Hoelun Kipchak" beside the card "Höelün Kipchak") |
| the family case, a new given name + a living person's surname | 1,840 | **0** | |
| the family case, a living person's given name + a new surname | 2,347 | **0** | |

- **The check's cost:** median 5.8 ms, p95 33 ms per call over the 100 towns (no copy; the max, 267 ms, was one call). The builder's median 27 ms was on its largest town with a copy as large as the record.
- **So the builder's measure stands:** the guard refuses a born or typed name only where a card of the town already holds it or folds onto it, and never a relative's surname or given name.

## (4) CASE TWINS: MADE THROUGH ANY DOOR? A STORED TWIN RENAMED APART?

- **Made through a door: no (CONFIRMED,** C dp-hamlet-139, with "Fang Sun (the stable keeper)" standing). Six variants of that name were tried: lower case, upper case, a doubled space, a no-break space, a tab, and an accented letter. Each was refused at every door:
  - the store's rename (the card editor and a staged rename): `person held`;
  - the Library's "Edit names" lane;
  - the naming check (the add-person decree, the composer, the Surveyor);
  - the batch cart's second newcomer.
- **THE QUEUE:** a newcomer "Odalric Venn (the cook)" was queued on a clock-bound town (`campaigns[].worldState.pendingEvents`). A second naming of its exact name, its lower case, a doubled space, an accented letter, and its form "Odalric Venn" is refused in each case; "Brannoc Hale" is open.
  - A person's RENAME into the queued name is not refused (the rename's guard reads no queue). It cannot happen in the product, because renames are canon-locked and only a canon town queues (L6, read).
- **A twin ALREADY stored** (the namesake's exact name taken by the line's road, two cards "Fang Sun (the stable keeper)"), with one twin renamed apart through the store ("Bertram Ox"). Every lookup below resolves to the RIGHT card, in both roster orders (CONFIRMED):
  - the rename is taken, and only that card moves;
  - `localNpcId` on the twin's name gives the twin, and on "Bertram Ox" gives the renamed card;
  - a KILL_NPC by either name kills the right card;
  - the succession prompt picks the right outgoing person.
- **A correction to my ADDENDUM 6 (d):** `rekeyBacksLine` is called only on the POWER's rename path (`applyFactionRenameToSettlement` step 17: a house the DM put behind a power). A person's case twin never reaches it (read). Its fold still stands (CONFIRMED in ADDENDUM 6).

## (5) THE BATCH DOOR's SENTENCE; ROWS 9 TO 11

- **The batch door's sentence** (a staged 'rename-npc' committed; the receipt's collision printed as the workbench prints it, `receiptNameLine` = `nameTakenLine(collision, 'the name')`; CONFIRMED, C dp-hamlet-139). The record is untouched in both cases:
  - another's exact name: `failed`, `name_taken`, **"Fang Sun (the stable keeper) is already the name of another person here, so the name is unchanged."**;
  - a history event's name: **"The Succession Crisis already appears in this town's text, so the name is unchanged."**
- **Row 9 (L2 rewritten true, L8 removed):** TRUE by my walk. No act the guard lets through produced K12-S7's stale class, F2's doubled form or a short put-back: 8,089 nodes, 0 failing. A service's name is refused (1,053 of 1,053), so L8 has nothing left to name.
- **Row 10 (Y15 and Y19 killed):** TRUE. My twenty mutants were re-planted at the tip (a clean worktree, restored after each; base 85 of 85): **18 planted, 18 RED, Y15 and Y19 among them** (the cart against an empty town; a pass's name field asked without the scan's words). Y4 and Y16 no longer plant: the delta rewrote their anchor lines (`results/addendum7/mutants-t7.txt`, CONFIRMED).
- **Row 11 (the lower case):** TRUE on my sample (40 towns: every 45th of C and V from index 7; `tools/zz_r7_lower.test.js.txt`). Every name the guard closes for a new person, lower-cased: **9,646 of 9,803 now refused, 157 open, 0 of the open any card's lookup key** (for example "the elder council", a power's article form that no text holds in any case) (CONFIRMED).

## (6) NOTHING ELSE MOVED

- **Births:** 1,800 of 1,800 equal to the line's, seed by seed (C 900, V 900; CONFIRMED).
- **The power's and the town's rename paths, byte for byte the line's (CONFIRMED,** `tools/zz_r7_paths.test.js.txt`; the nine act-order towns, a server-built copy, each act from a fresh open):
  - the born record and copy are equal on both trees, 9 of 9;
  - the first power renamed: record 9 of 9 and copy 9 of 9 equal to the line's; the campaign state differs only in `editedAt`, the wall-clock time of the act;
  - the town renamed: record, copy and campaign state 9 of 9 equal.
- **First paint, my own build of the tip:** raw **1,213,044**, gzip 387,595, Brotli 325,347 (quality 11). Against my build of the line: **raw +1,259**, the builder's figure byte for byte, inside the +1,300 the chair signed (K12-S35); gzip +765, Brotli +728. The eager set is identical, 348 = 348, the guard lazy (CONFIRMED).
- **`tests/lint` whole:** 3,458 of 3,462, **exactly the line's 4 by name** (`proseComposed.walker` A0b; `proseCorpusBytes` GZIP and RAW; `siteCoherenceRatchet` C1). **The red K12-S36 expected does NOT occur at this sha:** `writerReach.walker` runs green whole (52 of 52) and alone (52 of 52). Its register already reads `web-transitive=R` for "long on intent", written by 124d's own 68c843ee07 ("the writer-reach register at the merge with 124b, by its own door"), which is in 412d798ac's history; the line's register reads `N`. So nothing is left to move at the join for this row (CONFIRMED).

## NOT CHECKED

- **My walk beyond length 3,** and the builder's 30 people in my walk (they had (3)'s acts only).
- **A real model's narration; the AI daily life** (my copies hold none; the tip reads it, A4, read only).
- **L5's newcomers the engine names at a tick; L16's production figures at this tip** (ADDENDUM 6 measured them at master with my emulation of the arm; the builder's figures at this tip are read, not re-run).
- **The workbench's render of the batch sentence:** the sentence is computed by the function the workbench calls on the receipt, not read off a rendered page.
