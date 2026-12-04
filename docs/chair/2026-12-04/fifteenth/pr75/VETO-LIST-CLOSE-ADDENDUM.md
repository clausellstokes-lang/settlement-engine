# THE VETO LIST, ADDENDUM: the close's cure units (for pull request #75)

**What this is.** Every wording a page, PDF, card or export prints differently because of the close's cure units of
2026-12-04 (CLOSE 2, FAITH-CURE, PAGE-CURE, PDF-CURE), old → new, one row each, with the unit, the seat's commit, the count
the seat measured with its denominator, and a status. Withholdings are rows too ("X is withheld where …"). It completes
`docs/chair/2026-12-04/fifteenth/pr75/VETO-LIST-54-130.md`, whose last part lists the units as they stood at 20:30 UTC;
the HEADLINES seat's ten units (AR-11, AR-12, AR-19, AR-20, AR-21a to d, AR-23) are there and are not repeated here.

**How this was checked.** Compiled 2026-12-04 from 23:01 UTC (`date -u`). For each seat: its STATE file read whole at the
seat's final sha, the whole `src` diff from the close's base 9ef2cdc3a6 to that sha, and each row's new words (or the code
that withholds a line) searched with `git grep -F` at that sha.
- **CONFIRMED**: found at the seat's final sha.
- **PLAUSIBLE**: taken from the seat's STATE (or the chair's record) and not found by the compiler; the row says why.
- **NOT FOUND**: claimed, but not in the code at the final sha (none here).
- Every unit here is **built on its seat's branch and not yet on the line** (`lane/close-2026-12-02`) except CLOSE 2's,
  which are on the line at 8c207b559b. The chair's join takes each seat at the sha named.

**Security.** For every unit that touches what a shared page, a players' page, a party link or the gallery withholds, a
row says only what is guaranteed after the unit. Where a row could not be worded without more, it reads **"guarantee
only: see the chair"**, and the detail went to the chair by message, not into this file. Some counts of those units were
sent the same way.

**Counts per seat** are each seat's own populations, named in its part ("of 600 births", "of 700", "of 610 towns").
`H:<line>` cites the chair's handoff, `docs/chair/2026-12-04/fifteenth/CHAIR-HANDOFF-FIFTEENTH.md` on `lane/chair-2026-11-08`.

## INDEX
- CLOSE 2 (`lane/close-2026-12-02`, final sha 8c207b559b)
- FAITH-CURE (`lane/faith-cure-2026-12-04`, final sha 18d7cac1a4)
- PAGE-CURE (`lane/page-cure-2026-12-04`, final sha d4380d2d21)
- PDF-CURE (`lane/pdf-cure-2026-12-04`, final sha 737f630642)
- COUNTS
- WHAT WAS READ

---

## CLOSE 2 (`lane/close-2026-12-02`, final sha 8c207b559b)

**What this part covers.** Every unit CLOSE 2 had built by its final sha 8c207b559b. All seats started from the close's
base, 9ef2cdc3a6. Each row below was checked against `git diff 9ef2cdc3a6 8c207b559b` and grepped with `git grep -F` at
8c207b559b. The counts are the seat's own, from `docs/chair/2026-12-04/fifteenth/close2/STATE.md` on that branch.

**Security units (CL-1, CL-2, CL-3).** Rule 13 applies. These rows say only what is guaranteed after the unit.

---

### Unit CL-1 · THE SEVEN HELD REGISTER ROWS MOVE WITH THEIR CODE
Seat: CLOSE 2 (its U1). Commits 81fe21134, b19ee5956, 87285597c, 02f1eef4b and e38b53f9e (STATE at cead7ba52). Final sha
of the seat: 8c207b559b.

No wording. The unit changes only three test registers (`tests/lint/presumedThings.register.json`,
`presumedThings.widened.register.json` and `factLayers.register.json`). Seven rows now point at the file their code moved
to. Each register's count is the same, and no new presumption was admitted. Nothing under `src` changes, so no page, PDF,
card or export prints differently. The reader's verdict is "CL-1: STANDS".

### Unit CL-2 · A SECURITY CURE ON THE PUBLIC READ PATH
Seat: CLOSE 2. Commits 5cc8428be (test), 1bed2c687 (cure), ba92a5ca7, 2736ec4cd and 20c28b87d (tip f2a243c71). Final sha
of the seat: 8c207b559b.

1. **Guarantee:** whatever a shared page is served, everything the product hides stays hidden, and that includes the game
   master's own words. The server's copy of this rule and the app's own copy agree.
   - Old: not given (rule 13).
   - Where: every shared page (the gallery and a party link). The app's copy goes live with the site. The server's copy
     goes live when the owner applies the database changes at the deploy.
   - Count:
     - the seat's test passes 15 of 15;
     - over 60 births, the shared projection is byte-identical to the line's;
     - the reader found the server and the app agree in 132 of 132 towns, with byte-equal output wherever the cure does
       not apply.
   - Kind: RULE (no new words).
   - Source: `src/domain/display/publicSafe.js :: toPublicSafe` and
     `supabase/migrations/214_close_ledger_leak_cure_over_line_sanitizer.sql :: public._gallery_sanitize_public_json`.
   - Status: **CONFIRMED**. I found the cure's code at 8c207b559b in both copies (`publicSafe.js`:634-635; 214:199 and
     its root return). The guarantee itself rests on the seat's tests and on the reader's "DELTA CL-2: STANDS". It cannot
     be proven by grep.

### Unit CL-3 · EVERY STEP OF THE PENDING DATABASE CHAIN KEEPS THE PUBLIC GUARANTEE
Seat: CLOSE 2. Commits 1ee8f3b34 (test), ed69c381e (cure), bf6ffdc51, 3acf9b33b and b7095a093 (tip 899ce2795). Final sha
of the seat: 8c207b559b.

1. **Guarantee:** at every step of the unapplied database chain, 205 to 214, a shared page is served nothing the product
   withholds beyond what production's current database version serves today. This holds at each step along the way, not
   only at the last one.
   - Old: not given (rule 13).
   - Where: every shared page, at each head the owner's push passes through.
   - Count:
     - every head 204 to 214 was walked one at a time along production's road: 0 statement failures;
     - the seat's standing test passes 23 of 23;
     - the rehearsal's catalogues are equal on both roads (415 functions, 56 policies, 104 tables, 29 triggers).
   - Kind: RULE (no new words).
   - Source: `supabase/migrations/206_drop_retired_faction_public_keys.sql`, `207_public_card_veil_bit.sql`,
     `208_public_hall_capture_veil.sql`, `211_public_prose_text_projection.sql` and `214_…sql`, each at
     `public._gallery_sanitize_public_json`.
   - Status: **CONFIRMED**. I found the cure's code in each of the five files at 8c207b559b (206:170; 207:262;
     208:197; 211:194; 214:199). The guarantee itself rests on the seat's test and on the reader's "DELTA CL-3: STANDS".

### Unit AR-2 · THE RESILIENCE EXPORT RISK AND DRIVER COUNT THE EXPORTS AS THE PAGE PRINTS THEM
Seat: CLOSE 2. Commits d38da3c14 (test), e37429213 (cure), 30a746879, b0c150cfc, 544b3f213 and 76b8fd0ac (tip
691ea8fdf; STATE db07a3740). Final sha of the seat: 8c207b559b.

The changes are display only. Both print sites now print the lines through one reader. The stored state is unchanged.

1. **"Single-export dependency" is withheld where the page prints no export, or more than one.**
   - Old: printed by the record's export list. For example, ar-thorp-8's record holds [Transit trade] and its page prints
     no export, yet the risk printed.
   - Where:
     - the owner's page, the "Settlement State" bar (Resilience › Risks);
     - the PDF's 03 Current State chapter.
   - Count: 9 of 600 births (thorp 4, village 4, town 1).
   - Kind: WITHHELD.
   - Source: `src/domain/display/systemStateLinesShown.js :: dimensionLinesShown` (:58). It is used at
     `SystemStateBar.jsx`:94 and `SystemStateSnapshot.jsx`:168. The model's words are at `deriveSystemState.js`:163.
   - Status: **CONFIRMED**.
2. **"Single-export dependency"** now prints where the page prints exactly one export, even when the record's list held
   another number.
   - Old: absent there.
   - Where: the same two places. In the model's own order, it prints before the impaired-institutions risk.
   - Count: 8 of 600 births.
   - Kind: RULE (no new words).
   - Source: as row 1.
   - Status: **CONFIRMED**.
3. **"Diversified exports ({n})"**: `{n}` is now the number of exports the page prints.
   - Old: `{n}` was the record's count, including the transit trade and revenues the page drops. For example, a record of
     7 with 2 dropped revenues printed "Diversified exports (7)" and now prints "Diversified exports (5)".
   - Where: the same two places (Resilience › Drivers).
   - Count: recounted in 264 of the 408 births that printed the driver (600 births).
   - Kind: RULE (a figure recounted).
   - Source: `systemStateLinesShown.js :: dimensionLinesShown`. The model's line is at `deriveSystemState.js`:160.
   - Status: **CONFIRMED**.
4. **"Diversified exports ({n})" is withheld where the page prints fewer than five exports.**
   - Old: printed wherever the record held five or more.
   - Where: the same two places.
   - Count: 23 of the 408 births that printed it (600 births).
   - Kind: WITHHELD.
   - Source: as row 3.
   - Status: **CONFIRMED**.

- Note: the PDF prints the first three drivers and the first three risks of each tile. Where a line is withheld or added
  among them, another existing line can move into or out of those three. The seat reports "no other line moves" for the
  reader's output. It did not report the PDF's cut at three.
- Named and NOT cured here: NL-5 (i), the resilience value and band still count the record's list. NL-5 (ii) was
  reopened as AR-2b (below).

### Unit AR-5 · THE WALL NOTE BESIDE A WALL WITH NO PROPER GATE
Seat: CLOSE 2. Commits bba8e0335 (test), d782fae2f (cure), 60fe7b4ee and 63803f45e (tip 01f3a4c76). Final sha of the
seat: 8c207b559b.

1. **"The walls keep most trouble outside." is withheld where the town's walls have no gate** (the Safe band).
   - Old: printed for any walled town in the Safe band, beside "{settlement} has a wall but no proper gate in it: …".
   - Where: Systems › Defense, the public-order paragraph, on the owner's and the players' page alike. This is a sentence
     stored at birth, so only new births change. A town saved before keeps its sentence.
   - Count:
     - 16 of 600 births over the soak configurations (thorp 5, hamlet 5, village 6);
     - 0 of 600 at defaults. The Safe band is rare there: 2 births, both with a gate.
     - The chair's entry (H:1024) says "2 of 600 at defaults". The STATE gives those 2 as gated, with 0 faults.
     - In each moved birth, one stored leaf changes.
   - Kind: WITHHELD.
   - Source: `src/generators/safetyProfile.js :: generateSafetyProfile`:324 (`inst.hasWalls && inst.hasGates`).
   - Status: **CONFIRMED**.

### Unit AR-6 · THE "INTERNAL SECURITY" ROW'S LINE NAMES ITS MEASURE
Seat: CLOSE 2. Commits e2106e5d3 (test) and e7ed18bf1 (cure) (tip 6053bce1a, with AR-7). Final sha of the seat:
8c207b559b.

1. **"Safety: {label}. …"** (`{label}` is the town's safety label; the rest of the line is unchanged)
   - Old: "Internal security: {label}. …". For example, "Internal security: Safe. No court and no gaol; …" now prints
     "Safety: Safe. No court and no gaol; …".
   - Where:
     - the PDF's Defense chapter, THREAT ASSESSMENT, under the "Internal Security" row;
     - by my reading of the code, the same text also prints in the Defense tab's Threat Assessment when that row is
       opened. That section has no audience gate, so it prints on the owner's and the players' page alike.
   - Count: 600 of 600 default births (every PDF).
   - Kind: LABEL (a lead-in reworded).
   - Source: `src/domain/display/threatAssessment.js :: buildThreatAssessment`:339.
   - Status: **CONFIRMED**. The old lead-in survives only in a code comment (:336).

### Unit AR-7 · "MONEY IS ALREADY SHORT" IN A WELL-OFF TOWN
Seat: CLOSE 2. Commits 6463b6970 (test), 6ed2dec32 (cure), d935ac7f3, 56fed78e3 and 1f7fb3ff7 (tip 6053bce1a). Final sha
of the seat: 8c207b559b.

1. **"A long crisis would empty the reserves."**
   - Old: "Money is already short; a long crisis would empty the reserves."
   - The change applies where the defense desk reads the town as prosperous or better, its money is late, and no force
     stands. The clause calling money short is withheld; the rest is printed. This is the chair's ruled fallback, because
     the desk's own sentence already prints in that section.
   - Where:
     - the PDF's Defense chapter, THREAT ASSESSMENT, Economic Survival;
     - by my reading of the code, the same text also prints in the Defense tab's Threat Assessment when that row is
       opened.
   - Count: 34 of 1,200 births (16 of 600 at defaults, 18 of 600 soak).
   - Kind: WORD taken away (a clause withheld).
   - Source: `src/domain/display/threatAssessment.js :: buildThreatAssessment`:386. The old line is kept at :387 for
     every other town.
   - Status: **CONFIRMED**.

- Named and NOT cured here: in towns the desk reads as well off, "The defenders are already paid late; …" (5 of 1,200)
  and "There is no money to meet a crisis; …" (1 of 1,200). These are AR-7b (below).

### Unit AR-9 · "CRIME WELL-SUPPRESSED" BESIDE A TOWN RUN BY CRIMINALS
Seat: CLOSE 2. Commits 2f927a21d (test), 89bb03650 (cure), 8031d0dff and f77ebb363 (STATE 8c207b559). Final sha of the
seat: 8c207b559b.

1. **"Crime well-suppressed" is withheld where the governing power is criminal, or where the Foundations grade criminal
   opportunity Elevated, Acute or Rampant.**
   - Old: printed whenever the model gave it, with no read of who governs.
   - Where:
     - the owner's page, the "Settlement State" bar (Volatility › Drivers);
     - the PDF's 03 Current State chapter.
     - Every PDF variant is the owner's. The players' page has no print site for these lines.
   - Count:
     - 57 of the 310 default births that printed it (600 births): thorp 21, hamlet 22, village 4, town 9, city 1;
     - 130 of the 148 soak births that printed it.
     - The seat notes that a criminal governing power also raises the grade on a real record, so the seat branch cannot
       be isolated on a birth.
   - Kind: WITHHELD.
   - Source: `src/domain/display/systemStateLinesShown.js :: dimensionLinesShown` (:58), through `crimeReadsContrary`
     (:42). The model's words are at `deriveSystemState.js`:226. That file is back to its bytes at the base: it is
     absent from the diff.
   - Status: **CONFIRMED**.

- Note: the PDF's three-driver cut applies here too (see AR-2).
- Not re-rendered by the seat: Amarpeth (w1-town-2). The acceptance reader re-renders it at the joined tip.

---

### Unit AR-5b · [CHAIR: to be filled; not on the branch at 8c207b559b]
### Unit AR-7b · [CHAIR: to be filled; not on the branch at 8c207b559b]
### Unit AR-2b · [CHAIR: to be filled; not on the branch at 8c207b559b]
### Unit AR-25c · [CHAIR: to be filled; not on the branch at 8c207b559b]
### Unit CL-4 · [CHAIR: to be filled; not on the branch at 8c207b559b]

---

---

## FAITH-CURE (`lane/faith-cure-2026-12-04`, final sha 18d7cac1a4)

**The seat.** FAITH-CURE, branch `origin/lane/faith-cure-2026-12-04`. **Final sha 18d7cac1a4** (the chair's join takes this
sha). The seat was cut on `lane/close-2026-12-02` at cead7ba52, which descends from the close's base 9ef2cdc3a6. The diff
9ef2cdc3a6..18d7cac1a4 also carries CLOSE 2's CL-1 commits; those are not this seat's.

**What the status words mean here.**
- **CONFIRMED**: the new words, or the code that withholds a line, were found by `git grep` at 18d7cac1a4.
- **PLAUSIBLE**: taken from the seat's STATE and not found by me.
- **NOT FOUND**: STATE claims it, but the code at 18d7cac1a4 does not hold it.
- None of these units is on the line yet. Each one is **BUILT ON `lane/faith-cure-2026-12-04`, NOT YET ON THE LINE.**

**Sources.**
- STATE: `docs/chair/2026-12-04/fifteenth/faithcure/STATE.md` at 18d7cac1a4.
- THE HANDOFF: `CHAIR-HANDOFF-FIFTEENTH.md` on `lane/chair-2026-11-08`, cited as `H:<line>`.

**Slots.** `{settlement}` and `{form}` are written as the content files write them. `{name}` stands for a code slot.

---

### Unit AR-8 · ANOTHER CULTURE'S WORSHIP WORDS PRINTED AS THE TOWN'S OWN
Seat FAITH-CURE. Unit commit **6c83c5c293**. Final sha 18d7cac1a4.
- The ruling is at H:190-205 and H:660-685.
- Every row below is one line of pool DS-FTH-4 ("temple ground"), reworded for every town. The one exception is row 9,
  which is the PDF heading.
- **Where** (rows 1-8): the owner's Faith tab, and the PDF's state-prose chapter (Faith).
- **Count** (rows 1-8): the seat did not count each line alone. It counted all eight lines together (STATE § AR-8 Proof):
  - a church, pulpit or crusader word in this line: 51 of 600 births → 0 at the product's defaults;
  - the same: 128 of 600 births → 0 with religion high (70-95);
  - the line prints at all in 73 of 600 and 229 of 600;
  - 0 of 1,200 births moved.
- **Kind** (rows 1-8): TWIN (the same line in neutral words; it replaces the old line in every town).
- **Source** (rows 1-8): `src/data/dossierStateProse/warFaith.generated.js :: DOSSIER_STATE_PROSE_WAR_FAITH` › DS-FTH-4.

1. **"In {settlement} the temple has the garrison at its side: soldiers keep the feast days, priests stand at the musters,
   and an offence against the faith is answered by armed men sworn to defend it."**
   - Old: "In {settlement} the church has the garrison at its side: … answered by armed men who call themselves crusaders."
   - Source: › FLAG: crusaderSynthesis v1, :6495. **Status: CONFIRMED.**
2. **"Soldiers in {settlement} keep the faith's feast days as if under holy vows, and the priests' word carries the weight
   of the garrison behind it."**
   - Old: "… keep the faith's feast days like crusaders, …".
   - Source: › crusaderSynthesis v2, :6507. **Status: CONFIRMED.**
3. **"The temple in {settlement} hunts heresy openly: anyone suspected of working magic against the faith is denounced at
   the rites and handed to the authorities."**
   - Old: "The church in {settlement} hunts heresy openly: … denounced from the pulpit …".
   - Source: › heresySuppression hunted v1, :6520. **Status: CONFIRMED.**
4. **"The temple in {settlement} watches for heresy: …"** (the rest unchanged)
   - Old: "The church in {settlement} watches for heresy: …".
   - Source: › hunted v2, :6532. **Status: CONFIRMED.** This line is also withheld by AR-8b, row 1.
5. **"The temple in {settlement} preaches that magic is heresy …"** (the rest unchanged)
   - Old: "The church in {settlement} preaches …".
   - Source: › preached v1, :6579. **Status: CONFIRMED.** Also withheld by AR-8b, row 3.
6. **"Magic is called heresy at {settlement}'s rites, and …"** (the rest unchanged)
   - Old: "Magic is called heresy from {settlement}'s pulpit, and …".
   - Source: › preached v2, :6591. **Status: CONFIRMED.** Also withheld by AR-8b, row 4.
7. **"… The temple and the town's thieves share what their faith pays."**
   - Old: "… The church and the town's thieves share what their faith pays."
   - Source: › religiousFraud v2, :6648. **Status: CONFIRMED.**
8. **"… the temple blesses the mages' work, …"**
   - Old: "… the church blesses the mages' work, …".
   - Source: › mageTheocracy v1, :6662. **Status: CONFIRMED.** Also withheld by AR-8b, row 7.
9. **"The faith and the town's other powers"**
   - Old: "The church and the town's other powers".
   - Where: the PDF's state-prose chapter, the heading over the line above. The Faith tab prints no heading here (STATE).
   - Count: not measured alone. It heads the line wherever the PDF prints it (73 and 229 of 600, as above).
   - Kind: HEADING.
   - Source: `src/pdf/primitives/StateProse.jsx :: PRINT_KICKER['faith.templeGround']`, :127. **Status: CONFIRMED.**

Checked at 18d7cac1a4: none of the eight old forms is left in `warFaith.generated.js`. "crusader" now appears there only in the
pool's key name, and "pulpit", "parish books" and "The church" not at all.

### Unit AR-8b · NO LINE SAYING MAGIC IS WORKED, IN A TOWN WITHOUT MAGIC
Seat FAITH-CURE. Unit commit **7e3ed3dd93**. Final sha 18d7cac1a4.
- The ruling is at H:449-453 and H:734-746.
- **No new words.** Each line below now carries the `magic` mark. The war-and-faith desk only draws a marked line where
  that fact holds (`src/domain/facts/factsAnswered.js`).
- **Where** (every row): the owner's Faith tab and the PDF's state-prose chapter, wherever DS-FTH-4 prints.
- **Count**: measured on one town's record (Becanha, magic off), 400 draws a band:
  - lines that say magic is worked: 154 of 400 → 0 in "hunted", 328 of 400 → 0 in "preached";
  - with magic on: 400 of 400 draws identical;
  - mageTheocracy already needs magic priority 68+, so its gate moves no town (STATE § AR-8b).
- **Kind** (every row): WITHHELD.
- **Source** (every row): `src/data/dossierStateProse/warFaith.generated.js` › DS-FTH-4. The `magic` mark sits on each
  line, at :6530, :6552, :6577, :6589, :6600, :6611, :6660 and :6672.
- **Status** (every row): CONFIRMED.
- What stays under magic off: the four lines that speak of suspicion only. In "preached", only one line is left ("A newcomer
  … soon hears that the faithful count magic a heresy…"). The chair ruled this acceptable for this release (H:744-746).

1. **"The temple in {settlement} watches for heresy: a charm sold in the street or a spell worked behind a shutter can
   bring armed men to the door in the faith's name." is withheld where magic does not work in the town's world** (hunted
   v2, :6532).
   - Old: the same line, also drawn with magic off.
2. **"A charm worked in the open at {settlement} is reported before nightfall, and whoever worked it is shunned by the
   faithful." is withheld where magic does not work in the town's world** (hunted v4, :6554).
   - Old: the same line, also drawn with magic off.
3. **"The temple in {settlement} preaches that magic is heresy against the faith, and a newcomer seen working a spell will
   be reported to the priests." is withheld where magic does not work in the town's world** (preached v1, :6579).
   - Old: the same, with "The church".
4. **"Magic is called heresy at {settlement}'s rites, and folk of the faith who know a charm or two keep it to
   themselves." is withheld where magic does not work in the town's world** (preached v2, :6591).
   - Old: the same, with "from {settlement}'s pulpit".
5. **"The faithful at {settlement} hold that magic offends their faith, and a neighbour who works it is talked about,
   though not yet turned in." is withheld where magic does not work in the town's world** (preached v3, :6602).
   - Old: the same line, also drawn with magic off.
6. **"Children at {settlement} are taught that spellwork is heresy, and they learn to look away from anyone who does it."
   is withheld where magic does not work in the town's world** (preached v4, :6613).
   - Old: the same line, also drawn with magic off.
7. **"Priests and mages in {settlement} share authority: the temple blesses the mages' work, and the mages' learning serves
   the faith." is withheld where magic does not work in the town's world** (mageTheocracy v1, :6662).
   - Old: the same, with "the church".
   - Count: 0 towns move (its flag already needs magic).
8. **"In {settlement} the priests and the mages are hard to tell apart: the faith's rites use spellcraft, and the mages keep
   the feast days." is withheld where magic does not work in the town's world** (mageTheocracy v2, :6674).
   - Old: the same line.
   - Count: 0 towns move.

### Unit AR-8c · THE REST OF THE WAR-AND-FAITH DOCUMENT
Seat FAITH-CURE. Unit commit **df5fd348d5**. Final sha 18d7cac1a4.
- The ruling is at H:672-673.
- The seat checked all 9 blocks (455 lines) of the document for the banned words. It found one more line (STATE § AR-8c).

1. **"{settlement} keeps no muster lists and no rolls of the faithful: it is fighting no one, and faith is a private matter
   here."**
   - Old: "{settlement} keeps no muster lists and no parish books: it is fighting no one, and faith is a private matter
     here."
   - Where: the owner's War tab (the note shown when the town is at peace), and the PDF's war chapter.
   - Count: not measured (the seat counted lines in the document, not towns).
   - Kind: TWIN (it replaces the old line in every town).
   - Source: `src/data/dossierStateProse/warFaith.generated.js` › DS-WAR-3 v2, :2444. **Status: CONFIRMED.**

Not cured, by the chair's ruling (H:672-676). Three lines with church words remain in the generators: "from the pulpit",
"a cathedral raised" and "the church court". They are named leftovers, not this unit's.

### Unit THE BAR3 QUOTATION · A TEST QUOTES AR-8'S NEW WORDS
Seat FAITH-CURE. Unit commit **41c0074f1e**. Final sha 18d7cac1a4. The ruling is at H:682-683.

No wording. One test (`tests/domain/bar3CorpusGuards.test.js`) quoted the old words of AR-8 row 1. It now quotes "the
temple has the garrison at its side". Nothing printed changes.

### Unit AR-10 (with AR-10a and AR-10c) · A HEADLINE CALLING A PRESENT HERESY HUNT PAST
Seat FAITH-CURE. Unit commit **106d7078f5** (AR-10, with AR-10a's fact inside it). Final sha 18d7cac1a4.
- The ruling is at H:222-226, H:353-362, H:771-780 and H:1030.

1. **"There is a wariness in how people here speak of doctrine. The {name} made it dangerous to be too certain out loud,
   and the habit of caution has outlived the danger that taught it" is withheld where the town's faith hunts heresy now.**
   - Rule 13 form: a players' page prints this headline only where the town's faith is not hunting heresy now.
   - Old: the same headline, also drawn where heresy is hunted now. For example, Becanha: the headline beside the Faith
     tab's "hunts heresy openly".
   - Where: the landing headline on the owner's page and the players' page (Summary and History).
   - Count: 6 of 600 births → 0 with religion high; 0 of 600 → 0 at the defaults. Exactly those 6 births moved (STATE
     § AR-10).
   - Kind: WITHHELD.
   - Source: `src/generators/narrativeText.js :: POLITICAL_FLAVOR.religious_heavy[6]`, :539 (`excludes: ['heresy:
     hunted']`). The fact behind it is `src/domain/facts/factsOf.js :: heresy`, :141.
   - **Status: CONFIRMED.**
2. AR-10a: no wording. It is the one new fact ("heresy: hunted") that row 1 reads.
3. AR-10c: no wording. **Not built.** The occupation line is one of three branches of a single row. Its pair with a live
   occupation occurs in 0 of 1,200 births, and a row-wide exclusion would move 33 other towns. The chair accepted it
   unbuilt (H:1033; STATE § AR-10c).
4. A note, not cured: "The Heresy Trials is the explanation" reads a plural name with "is". It is an existing line, for
   the list after deploy (H:1209).

### Unit AR-13 · THE SEAT-HOLDER TOLD IT STANDS OUTSIDE THE SEAT
Seat FAITH-CURE. Unit commit **f9d4f55c9a**. Final sha 18d7cac1a4.
- The ruling is at H:260-267 and H:912.
- **Where** (rows 1-4): the Power tab's power cards on the owner's page. The players' page is row 5.
- **Count** (rows 1-4): the seat did not count each line alone. It counted all four together:
  - holder cards with one of these lines: 10 of 600 births → 0 at Create defaults, 48 of 600 → 0 with magic 75-95;
  - births moved: exactly those 58.
- **Kind** (rows 1-4): WITHHELD.
- **Source** (rows 1-4): `src/generators/power/claimStanding.js :: withholdAdvisoryFromHolder`, :262. It is called at
  :285, inside `settleArcaneToPractitioners`. The words are at :87, :90 and in `ARCANE_WITHOUT_PRACTITIONERS`, :94.
- **Status** (rows 1-4): CONFIRMED.
- The lines still print on every card that does not hold the seat. No new sentence is added.

1. **"Magical practitioners are consulted but not formally empowered. Their influence is advisory, transactional, and
   quietly resented." is withheld on the owner's page where the card is that of the power holding the governing seat.**
   - Old: the same, on any card.
2. **"Magical practitioners outside the seat hold no office of their own; their influence is advisory and transactional."
   is withheld on the owner's page where the card is that of the power holding the governing seat.**
   - Old: the same. For example, Novoichi's Arcane Orders.
3. **"The arcane interest is consulted but not formally empowered. Its influence is advisory, transactional, and quietly
   resented." is withheld on the owner's page where the card is that of the power holding the governing seat.**
   - Old: the same.
4. **"The arcane interest outside the seat holds no office of its own; its influence is advisory and transactional." is
   withheld on the owner's page where the card is that of the power holding the governing seat.**
   - Old: the same.
5. **"guarantee only: see the chair"**
   - Where: the same cards on the players' page.
   - Count: STATE gives one town only (Novoichi, one line on each page).
   - Kind: WITHHELD. Source: as above.
   - Status: CONFIRMED. The withholding is in the code. The players' page wording is left to the chair under rule 13.

### Unit AR-13b · THE HOLDER IS SAID TO SIT IN THE FORM ONLY WHERE ONE OF ITS MEMBERS DOES
Seat FAITH-CURE. Unit commit **44ae1dda5c**. Final sha 18d7cac1a4.
- The ruling is at H:913 and H:1101.
- **No new words.** Where a line is withheld, the same draw falls on an existing line that claims no sitting:
  - v1 "They hold the {form's} seat, and answer for what it does.";
  - or v3 "They govern through the {form}, and what it orders is their order."
- **Where** (rows 1-3): the seat-holder's standing line on its Power tab card, on the owner's page. The players' page is
  row 4.
- **Kind** (rows 1-3): WITHHELD (an existing line takes its place).
- **Source** (rows 1-3), all at 18d7cac1a4:
  - `src/data/seatHolderLines.js :: standingSaysSeated`, :87;
  - `src/generators/factionDynamics.js :: seatHolderLineOf`, :541-549;
  - `src/generators/power/factionStanding.js :: settleSeatHolderToRecord`, :426-427.
- **Status** (rows 1-3): CONFIRMED.
- Every town where a holder's member sits keeps its line (STATE § AR-13b).
- "Mages govern…" stays, by the chair's ruling (H:913).

1. **"They sit in the {form} themselves, and its rulings are their own." is withheld on the owner's page where none of the
   holder's members sits on the form's roster.**
   - Old: the same, drawn regardless.
   - Count: 7 of 600 (Create defaults) and 8 of 600 (arcane) moved.
2. **"They hold the {form}, and nothing it decides is decided without them." is withheld on the owner's page where none of
   the holder's members sits on the form's roster.**
   - Old: the same.
   - Count: 12 of 600 and 6 of 600 moved.
3. **"They are the ones who sit in the {form}, and its word is theirs." is withheld on the owner's page where none of the
   holder's members sits on the form's roster.**
   - Old: the same. For example, Novoichi: "They are the ones who sit in the Arcane Council, and its word is theirs." →
     "They govern through the Arcane Council, and what it orders is their order."
   - Count: 5 of 600 and 5 of 600 moved.
4. **"guarantee only: see the chair"**
   - Where: the same standing line on the players' page.
   - Count: the same towns. Novoichi changes one line on each page.
   - Kind: WITHHELD. Source: as above.
   - Status: CONFIRMED. The players' page wording is left to the chair under rule 13.

Totals: 24 of 600 (Create defaults) and 19 of 600 (arcane) moved. These are exactly the towns where the holder is not
seated and drew v2, v4 or v5.

### Unit AR-13c · THE HOLDER IS NOT TOLD ON ITS OWN CARD THAT IT HAS LITTLE SAY
Seat FAITH-CURE. Unit commits **4b8e6bb0ce** and **18d7cac1a4** (a follow-up that picks out the same line by a different
clause, with no change in behaviour). Final sha 18d7cac1a4.
- The ruling is at H:914 and H:1102. Ruling (c) is at 21:22 UTC.
- **Where** (rows 1-11): the Power tab card of the power that holds the governing seat, on the owner's page. The players'
  page is row 12.
- **Count** (rows 1-11): the seat did not count each line alone. It counted all of them together:
  - holder cards with a "little say" line: 42 of 600 → 0 (Create defaults) and 36 of 600 → 0 (arcane);
  - births moved: exactly those 78;
  - no card is left empty.
- **Kind** (rows 1-11): WITHHELD.
- **Source** (rows 1-11): `src/generators/power/claimStanding.js :: LITTLE_SAY_LINES`, :244, applied by
  `withholdAdvisoryFromHolder`, :262. The rank note's check is at :270.
- **Status** (rows 1-11): CONFIRMED.
- Every other card keeps all of these lines.
- STATE says "nine" lines. The code lists ten, because STATE counts the two noble lines (rows 6 and 7) as one rung.

1. **"Merchants with local reach; a consistent civic presence, though other powers set the course here." is withheld on the
   holder's own card.**
   - Old: the same, on any card. Source words: :81.
2. **"Merchants with local reach; they trade here, but have little say in how the place is run." is withheld on the
   holder's own card.**
   - Old: the same. Source words: :86.
3. **"Merchants trade here in number but carry little weight in how the place is run; they speak up in small disputes and
   seldom beyond them." is withheld on the holder's own card.**
   - Old: the same. Source words: `src/generators/power/militaryForceLine.js :: MERCHANTS_OF_LITTLE_WEIGHT_LARGE`, :63.
4. **"The trades regulate their own production and apprenticeships, but carry little weight beyond the workshops." is
   withheld on the holder's own card.**
   - Old: the same. Source words: :110.
5. **"Minor landed families with limited political reach; present in civic life but rarely decisive." is withheld on the
   holder's own card.**
   - Old: the same. Source words: :75.
6. **"Hereditary landowners with genuine but not dominant feudal claims; they shape decisions at the margins more than they
   command them." is withheld on the holder's own card.**
   - Old: the same. Source words: :77. The wording is unchanged; it was moved into a named constant.
7. **"Noble families with residual feudal claims; the formal obligations are real, but other powers set the practical
   agenda day to day." is withheld on the holder's own card.**
   - Old: the same. Source words: :78.
8. **"Clergy are present but operate at the margins of civic life; their moral authority is real but their political
   leverage is limited." is withheld on the holder's own card.**
   - Old: the same. Source words: :71.
9. **"The faith holds no office in the hall, but its moral authority is real and its word carries political weight here."
   is withheld on the holder's own card.**
   - Old: the same. Source words: :74.
10. **"A small group of traders who come on market days; they speak up in small disputes but carry little weight beyond
    them." is withheld on the holder's own card.**
    - Old: the same. Source words: `src/data/powerSiblings.js`, :145. It is picked out by its clause "carry little weight"
      at :247.
11. **"Still ahead of merchant interests in real influence, for now. They know the gap is narrowing and are arranging
    marriages accordingly." is withheld on the holder's own card where it directly follows a withheld line** (ruling (c)).
    - Old: the same, following the line.
    - Count: 2 of the 78 would have been left hanging (H:1102). It stays on 22 (Create) and 18 (arcane) holder cards
      where no withheld line comes before it, as ruled.
    - Source words: `claimStanding.js :: NOBLE_STILL_AHEAD`, :242. `factionStanding.js` reads it from there.
12. **"guarantee only: see the chair"**
    - Where: the same cards on the players' page.
    - Count: not measured separately for the players' page.
    - Kind: WITHHELD. Source: as above.
    - Status: CONFIRMED. The players' page wording is left to the chair under rule 13.

### Unit AR-15 · "NO HEALER" BESIDE CLERGY CARE
Seat FAITH-CURE. Unit commits **99b9a2927c** and **6cbac35909** (a code note only). Final sha 18d7cac1a4.
- The ruling is at H:311-319 and H:964.
- **No new words.** Each line below now counts clergy care as care for the sick. Clergy care is the same thing the Defense
  tab's "Medical Readiness: Clergy care" row reads.
- **Where** (rows 1-5): Daily Life on the owner's page, and the draft and canon PDFs. The players' page is row 6.
- **Kind** (rows 1-5): WITHHELD.
- **Source** (rows 1-5): the lines are in `src/data/dailyLife/outsiderImpressions.js`, :167-174 (`excludes: ['sick
  care']`). The cure is `src/domain/facts/sickCare.js :: clergyCareOf` (:61), read by `sickCareOf` (:75-77). The Defense
  tab's reader `src/domain/display/defenseDisplay.js :: clergyHere` now hands off to it.
- **Status** (rows 1-5): CONFIRMED.
- What prints instead: H4, H5 or H6 ("Care for the sick is short here, and people know better than to fall ill." and its
  siblings). For example, in Lipotsy.
- "Clergy care" itself is unchanged: its bytes moved in 0 of 600 (STATE § AR-15).

1. **"There is no healer here, and the sick are nursed at home." is withheld on the owner's page and the PDFs where the town
   has clergy care.**
   - Old: the same, printed beside "Clergy care". Count: 2 of 600 → 0.
2. **"Nobody here heals by trade, and a visitor who falls ill must make do." is withheld on the owner's page and the PDFs
   where the town has clergy care.**
   - Old: the same. Count: 1 of 600 → 0.
3. **"Anyone who falls ill here is nursed by family, for there is no healer to send for." is withheld on the owner's page and
   the PDFs where the town has clergy care.**
   - Old: the same. Count: 1 of 600 → 0.
4. **"A visitor who falls sick here will find no healer to call on." is withheld on the owner's page and the PDFs where the
   town has clergy care.**
   - Old: the same. For example, Lipotsy. Count: 2 of 600 → 0.
5. **"Sickness is something people here deal with at home, as best they can." is withheld on the owner's page and the PDFs
   where the town has clergy care.**
   - Old: the same. Count: 0 of 600 (none measured).
6. **"guarantee only: see the chair"**
   - Where: the same Daily Life lines on the players' page.
   - Count: 6 of 600 → 0 across rows 1-5. Births moved 0.
   - Kind: WITHHELD. Source: as above.
   - Status: CONFIRMED. The players' page wording is left to the chair under rule 13.

### Unit AR-15b · "THOSE WHO WORK MAGIC HERE" WITH NO PRACTITIONER
Seat FAITH-CURE. Unit commit **c2b62c0b9e**. Final sha 18d7cac1a4.
- The ruling is at H:520-524 and H:965.

1. **"Those who work magic here have more asked of them than they can give." is withheld on the owner's page and the PDFs
   where the Defense tab's Arcane Support row finds no practitioner.**
   - Old: the same, printed beside "Arcane Support · None". For example, Kitatang.
   - What prints instead: in all 22 towns, "Magical help is hard to come by here, however much it is wanted."
   - Where: Daily Life on the owner's page, and both PDFs.
   - Count: 22 of 600 → 0. Births moved 0.
   - Kind: WITHHELD.
   - Source: `src/data/dailyLife/outsiderImpressions.js` › 'services.magical' G0, :210 (`needs: ['magic', 'magic
     practitioner']`). The fact is `src/domain/facts/factsOf.js :: magicPractitioner`, :143, and
     `src/domain/facts/factVocabulary.js`, :324.
   - **Status: CONFIRMED.**
2. **"guarantee only: see the chair"**
   - Where: the same Daily Life line on the players' page.
   - Count: 22 of 600 → 0.
   - Kind: WITHHELD. Source: as above.
   - Status: CONFIRMED. The players' page wording is left to the chair under rule 13.

---

---

## PAGE-CURE (`lane/page-cure-2026-12-04`, final sha d4380d2d21)

**The seat.** PAGE-CURE, branch `lane/page-cure-2026-12-04`. Base 9ef2cdc3a6 (the close's base). The seat's final sha is
**d4380d2d21**. Every unit below was **BUILT ON `lane/page-cure-2026-12-04`, NOT YET ON THE LINE**. Each Source is given
at d4380d2d21.

**Rule 13 applies to every unit here.** Each row says only what is guaranteed after the unit. Where a row could not be
worded without saying what a shared page used to let a reader learn, it says **"guarantee only: see the chair"**.

**Counts.** "Create page dials", "criminal slider raised" and "fixed sliders" are the seat's three sets of 700 births each
(`page-cure/STATE.md`). H:<line> cites the chair's handoff, `CHAIR-HANDOFF-FIFTEENTH.md` on `lane/chair-2026-11-08`.

---

### Unit AR-1 · A PLAYERS' PAGE NAMES A SEAT-HOLDER ONLY AS ITS OWN SEAT ROW DOES
Seat PAGE-CURE. Unit commit bc449d37b7. Seat's final sha d4380d2d21.

1. **"{place} is governed by {ruler}. No one is named to its seat."** (existing words, not new)
   - The rule: on a players' page, a sentence that names who holds a seat, an office or a membership agrees with that
     page's own seat row and people list. It names no holder the page does not show. Where the page names no holder,
     the governance paragraph's seat sentence is this existing one.
   - Old: guarantee only: see the chair.
   - Where: the players' page, Systems › Power, the governance paragraph. The same paragraph is also stored for a shared
     page, and the owner's preview of the players' page prints it too.
   - Count: the owner's records were byte-equal in 2,100 of 2,100 births; the players' figures were sent to the chair by
     message (rule 13).
   - Kind: RULE (no new words).
   - Source: `src/domain/display/publicSafe.js :: publicVeiledRecordOf`, which is read by
     `src/components/new/powerDeskRead.js :: governanceAccountRead`. The words are at
     `src/domain/display/governanceAccount.js`:370.
   - Status: **CONFIRMED**. The new rule's code was found in the diff and by grep at d4380d2d21. The sentence itself is
     unchanged, at :370 on both the base and the final sha.
2. **guarantee only: see the chair** (one more sentence of the same paragraph)
   - The rule: the paragraph says that a seat is empty only as the page's own seat row says it.
   - Old: guarantee only: see the chair.
   - Where: the same paragraph.
   - Count: not measured apart from row 1.
   - Kind: RULE (no new words).
   - Source: the same reader. The words are at `src/domain/display/governanceAccount.js`:368.
   - Status: **PLAUSIBLE**. The source is the chair's handoff (H:855-856), not STATE. I found the sentence and the
     reader it goes through, but I did not trace the case to its input.
3. **The organized-ring note (Defense tab) agrees with the people the players' page shows** (existing words)
   - The rule: the owner's preview of the players' page now prints the same ring note as the shared page.
   - Old: guarantee only: see the chair.
   - Where: the players' page and the owner's preview of it, Systems › Defense, the organized-ring note.
   - Count: sent to the chair by message (rule 13).
   - Kind: RULE (no new words).
   - Sources: `src/components/new/defenseDeskRead.js :: criminalRingNoteRead`;
     `src/components/new/publicProseCompose.js :: PUBLIC_PROSE_SITES` (the `defense:<lens>` entry);
     `src/components/new/tabs/DefenseTab.jsx :: DefenseTab`.
   - Status: **CONFIRMED** (the code, in the diff and by grep).

### Unit AR-4 (people) · NO CATEGORY LINE FOR A PERSON WHOSE ROLE THE PLAYERS' PAGE WITHHOLDS
Seat PAGE-CURE. Unit commit 1a314176de, amended in 08786afa49 so that it applies only on a reader's page. Seat's final sha
d4380d2d21.

1. **"{Category} archetype" is withheld where a players' page does not print that person's role.**
   - Guarantee: a players' page (and the owner's preview of it, and a reader's search) prints a person's archetype line
     only where it also prints that person's role. The owner's page is unchanged, including a card whose role is merely
     empty.
   - Old: guarantee only: see the chair.
   - Where: the People tab's cards, the same card in a reader's search results, and the owner's preview.
   - Count: the owner's cards were unmoved in 1,400 births; the players' figures were sent to the chair by message
     (rule 13).
   - Kind: WITHHELD.
   - Source: `src/domain/display/cardCategoryShown.js :: cardCategoryShownOf`, asked by
     `src/components/new/npcComponents.jsx :: NPCInlineCard`. The line is printed at :453.
   - Status: **CONFIRMED** (the withholding condition was found at d4380d2d21).
2. **The card's category colour is withheld where the same card's archetype line is withheld** (no words)
   - Old: the category's colour.
   - Where, Count and Source: the same as row 1 (`npcComponents.jsx :: NPCInlineCard`, through `catColor`).
   - Kind: MARK, withheld.
   - Status: **CONFIRMED** (the code).

### Unit AR-4 (powers) · NO POWER'S CHIP TELLS WHAT THE PLAYERS' PAGE WITHHOLDS
Seat PAGE-CURE. Unit commit 08786afa49. Seat's final sha d4380d2d21.

1. **guarantee only: see the chair** (the category chip beside a power)
   - Guarantee: on a players' page and the owner's preview of it, no power's chip tells a category that the page
     withholds about that power. One printed name never shows two chips. The owner's page is byte-equal (210 of 210
     births).
   - Old: guarantee only: see the chair.
   - Where: the players' Power tab (the powers and the factions list, and a faction row in a reader's search) and the
     owner's preview of it.
   - Count: no printed name showed two chips in 1,400 births; the other figures were sent to the chair by message
     (rule 13).
   - Kind: LABEL. No new words: each chip prints a word already in the chip table.
   - Sources: `src/components/new/tabs/power/PowerStrata.jsx :: readerChipOf`;
     `src/domain/factionArchetypes.js :: printedNameArchetypeOf`.
   - Status: **CONFIRMED** (the condition's code).
2. **A reader's search on a players' page matches a power only by words that page prints** (no printed words)
   - Old: guarantee only: see the chair.
   - Where: the search on a players' page and on the owner's preview.
   - Count: not measured.
   - Kind: RULE.
   - Source: `src/domain/dossier/dossierSearch.js :: enumerateDossierObjects`.
   - Status: **CONFIRMED** (the code).

### Unit AR-4m (modifier) · A VEILED RULER PRINTS ITS NAME AND NOTHING THAT CLASSES IT
Seat PAGE-CURE. Unit commit bb38210e46. Seat's final sha d4380d2d21.

1. **guarantee only: see the chair** (the modifier chip on the ruling power's line)
   - Guarantee: on a players' page and the owner's preview of it, a ruling power that the page keeps veiled prints its
     name and no modifier chip. Every other ruler prints as before, and so does the owner's page (byte-equal in 210 of
     210 births).
   - Old: guarantee only: see the chair.
   - Where: the Power tab, the ruling chain.
   - Count: the owner's page byte-equal in 210 of 210 births; the other figures were sent to the chair by message
     (rule 13).
   - Kind: WITHHELD.
   - Source: `src/components/new/tabs/PowerTab.jsx :: RulingChainBlock` (with its `veiledRulerOf`).
   - Status: **CONFIRMED** (the condition's code).

### Unit AR-17 · A PLAYERS' CARD IS NEVER GIVEN THE MAN'S FORM OF ITS TITLE BY DEFAULT
Seat PAGE-CURE. Unit commit 80362c3fb6. Seat's final sha d4380d2d21.

The players' card carries no sex. Where a title's pool holds a pair of a man's form and a woman's form, the players' page
now prints the pool's own neutral form, picked by the same seed. Where the pool has no neutral form, the title is
withheld. No word is new; each one is already in its pool. The owner's page is identical: its printed honorific and its
Connection name matched on 7,960 cards in 280 births.

**Where, for every row below:** the players' page, on the People card's role row and on the Institutions tab's
"Connection:" row.

**Counts, for every row below:**
- Women in the man's form: 277 cards in 217 of 700 births → 0 (Create page dials).
- Men's cards move too: 198 cards in 110 of 280 births.
- The per-form counts below are cards over 280 births, women and men together (STATE's veto list). The figure in
  brackets is women's cards in the man's form, of the 277.

**Source, for every row below:** `src/data/faceHonorifics.js :: sexlessHonorificOf`, read by `honorificOfTitle` (pools at
:41, :49, :60, :72, :101-102, :177 and :185). The withheld case is `src/domain/people/cardDoor.js ::
cardRoleWordWithheldOf` and `faceNameOf`.

**Status, for every row below:** **CONFIRMED**. Each new form was found by grep in its pool at d4380d2d21, together with
the rule that picks it.

1. **"Host"** or **"Innkeeper"** (the innkeeper and the coaching-inn keeper); **"Host"** or **"Taverner"** (the tavern
   keeper)
   - Old: "Landlord".
   - Count: 92 of 280 births (131 of the 277).
   - Kind: LABEL.
2. **"Merchant"**
   - Old: "Merchant Prince".
   - Count: 81 (109).
   - Kind: LABEL.
3. **"Dairy Farmer"**
   - Old: "Dairyman".
   - Count: 18 (26).
   - Kind: LABEL.
4. **"Sovereign"**, for example **"Connection: Sovereign Fatima al-Umayyad"**
   - Old: "King", for example "Connection: King Fatima al-Umayyad".
   - Count: 5 (9).
   - Kind: LABEL.
5. **"Hedge Wizard"**
   - Old: "Cunning-Man".
   - Count: 2 (1).
   - Kind: LABEL.
6. **"Toll-Keeper"**
   - Old: "Tollman".
   - Count: not measured.
   - Kind: LABEL.
7. **"Maharaja", "Raja" and "Lord" (the circle's first) are withheld on a players' page.**
   - What prints instead: the role row prints the card's own role word, and the Connection row prints the name alone.
   - Old: "Maharaja {name}", "Raja {name}", "Lord {name}".
   - Count: Maharaja 1 of the 277; the others not measured.
   - Kind: WITHHELD.
   - Note: "Birth-Attendant / Midwife" falls to "Birth-Attendant", which is what the players' page already printed, so it
     is not a row.

### Unit AR-3 · THE TWO FOUNDATIONS ROWS A PLAYERS' PAGE CANNOT GRADE AS THE OWNER'S PAGE DOES
Seat PAGE-CURE. Unit commit 6adc491fd4. The test anchors are ce073bf3df, and STATE is at ba0194157c and d4380d2d21. Seat's
final sha d4380d2d21.

1. **"Criminal opportunity" and "Law & order" (the two rows, with their grades) are withheld on every default party-link
   page.**
   - Guarantee: a players' page prints these two grades only where it grades them as the owner's page does. Every other
     Foundations row prints as before. Nothing is left empty or counted in their place. The owner's page always prints
     both rows (identical on 700 of 700).
   - Old: the two rows with their grades.
   - Where: the players' page, Foundations.
   - Count:
     - pages withholding the two rows: 700 of 700 default party-link pages;
     - the other figures were sent to the chair by message (rule 13).
   - Kind: WITHHELD.
   - Sources: `src/domain/display/foundationInputShown.js :: foundationRowsWithheld`, asked by
     `src/components/new/tabs/SubstrateTab.jsx :: SubstrateTab` (the labels are at :46 and :53).
   - Status: **CONFIRMED** (the withholding condition was found at d4380d2d21).

**AR-3b:** no wording. It was measured and nothing was built. The players' Viability Outlook differs from the owner's on
0 of 700 pages (STATE § AR-3b; H:1333).

---

## PDF-CURE (`lane/pdf-cure-2026-12-04`, final sha 737f630642)

**The seat.** PDF-CURE, branch `lane/pdf-cure-2026-12-04`, final sha **737f630642** (the tip the chair's join takes,
"LAST"). Every unit below is **BUILT ON `lane/pdf-cure-2026-12-04`, NOT YET ON THE LINE**. The base for every diff is
9ef2cdc3a6 (the close's base).

**Sources.**
- STATE: `docs/chair/2026-12-04/fifteenth/pdfcure/STATE.md` at 737f630642, cited as `STATE § <unit>`.
- THE HANDOFF: `docs/chair/2026-12-04/fifteenth/CHAIR-HANDOFF-FIFTEENTH.md` on `lane/chair-2026-11-08`, cited as `H:<line>`.

**The seat's corpus.** Its counts are over 600 births: 100 each of thorp, hamlet, village, town, city and metropolis, at
the Create page's defaults. AR-14b also counts ACCEPT A's ten towns (610 in all).

**Status words.**
- **CONFIRMED**: the new words, or the condition that withholds the old ones, were found by `git grep` at 737f630642. The
  diff was also read.
- **PLAUSIBLE**: taken from STATE and not found by me.
- **NOT FOUND**: STATE claims it, but the code at 737f630642 does not hold it.

**Slots.** `{service}`, `{house}`, `{n}`, `{k}`, `{teacher}` and `{pupil}` stand for code slots.

---

### Unit AR-14 · THE PDF SELLS WHAT IT SAYS IS ABANDONED
PDF-CURE · ac50831f5f · seat's final sha 737f630642. Ruled at H:281-286, H:651.

1. **"{service} (Abandoned: a failed venture.)"**
   - Old: "{service}", printed bare. Example: Novoichi's "Fired brick" → "Fired brick (Abandoned: a failed venture.)", and
     "Roof tiles" the same.
   - The mark follows any door word already in the brackets, joined by a comma: "{service} ({door word}, Abandoned: a
     failed venture.)".
   - Where: the PDF's 05 Services chapter, its category pills (both PDF variants).
   - Count: 4 rows in 3 of 600 PDFs.
   - Kind: MARK. The words are the owner's page's own (`ventureMarkText`).
   - Source: `src/pdf/sections/Services.jsx :: CategoryCard` (the pill, :223; `ventureMarkOnPill`, :68). The words are at
     `src/domain/facts/supplyStory.js :: ventureMarkText`:487.
   - Status: **CONFIRMED**.
2. **"{service} (Failing: a failed venture.)"**
   - Old: "{service}", bare.
   - Where: the same pills.
   - Count: 9 rows in 7 of 600 PDFs.
   - Kind: MARK. A failing house still trades, so the row stays counted as buyable.
   - Source: as above (:223, :487).
   - Status: **CONFIRMED**.
3. **"{n} buyable across {k} categories"** (existing words): `{n}` now leaves out every "Abandoned" row.
   - Old: `{n}` counted every row. Example: Novoichi "34 buyable across 8 categories" → "32 buyable across 8 categories".
   - Where: the head of the PDF's 05 Services chapter.
   - Count: the figure moves where an Abandoned row prints, which is 3 of 600 PDFs (4 rows). After the cure the figure
     equals the rows less the abandoned ones in 600 of 600.
   - Kind: RULE (a figure recounted).
   - Source: `src/pdf/sections/Services.jsx :: Services`. The figure is at :83 and :96; `UNBUYABLE_VENTURE_MARKS` and
     `buyableOnPage` are at :65 and :75. The base's line is :73.
   - Status: **CONFIRMED**.
4. **"… across {k} categories"** (existing words): `{k}` now counts only categories that have something buyable.
   - Old: `{k}` counted every category with a row.
   - Where: the same head.
   - Count: moved in 0 of 600.
   - Kind: RULE.
   - Source: `Services.jsx`:83 and :96.
   - Status: **CONFIRMED**.

### Unit AR-14c · EACH SERVICES CATEGORY CARD'S "N OPTIONS" FOLLOWS THE BUYABLE RULE
PDF-CURE · 89b2055083 · seat's final sha 737f630642. Ruled at H:651; built as H:784-786 records.

1. **"{n} options"** (existing words; "1 option" when `{n}` is 1). `{n}` now counts only the card's buyable rows.
   - A card whose rows are all abandoned prints **"0 options"** over its marked rows. No words are added.
   - Old: "{n} options", which counted every row (base :168).
   - Where: the PDF's 05 Services chapter, the header of each category card.
   - Count: not measured. STATE gives only the test's cases: Novoichi's card, and a card emptied by hand.
   - Kind: RULE (a figure recounted).
   - Source: `src/pdf/sections/Services.jsx :: CategoryCard`:190-196.
   - Status: **CONFIRMED**.

### Unit AR-14b · A CHAIN DOES NOT RUN THROUGH AN ABANDONED HOUSE
PDF-CURE · 348755deda · seat's final sha 737f630642. Ruled at H:903-908. Its condition was measured before the build
(H:1094).

Where, for every row of this unit:
- the chain cards on the owner's Economics tab;
- the same cards on the players' page;
- the PDF's 05 Services chain cards and its Supply Chain Flow chapter (both PDF variants).

The Foundry journal prints none of these chains, before or after.

Corpus: in 600 births plus ACCEPT A's ten, exactly four cards change, in three towns. The one card whose venture is only
Failing (pdfcure-town-40) is unchanged.

1. **"{house} (Abandoned: a failed venture.)"** as the card's house: where the town's abandoned venture was a chain's
   only house.
   - Old: "{house}". Three examples:
     - Novoichi "Stone & Construction": "Stone quarry » Brickmaker » Quarried stone, Building materials" → "Stone quarry »
       Brickmaker (Abandoned: a failed venture.)". On the tab: Via "Brickmaker" → "Brickmaker (Abandoned: a failed
       venture.)".
     - pdfcure-village-21 "Brewing & Malting": "Grain fields » Cooper" → "Grain fields » Cooper (Abandoned: a failed
       venture.)".
     - pdfcure-city-16 "Salt & Preservation": "Salt works » Preserved foods" → "Salt works (Abandoned: a failed
       venture.)".
   - Count: 3 cards in 3 of 610 towns.
   - Kind: MARK (AR-14's pill form, carried to the chain card).
   - Source: `src/domain/display/chainHouses.js :: chainHousesOf`:90, with `abandonedVentureOf`:103.
   - Status: **CONFIRMED**.
2. **The chain's state word ("Running", "Entrepôt") is withheld where the chain's only house here is the town's abandoned
   venture.**
   - Old: pdfcure-village-21 "Running"; pdfcure-city-16 "Entrepôt". Novoichi's card printed no state word before, so it
     is unchanged here.
   - Count: 2 cards in 2 of 610 towns.
   - Kind: WITHHELD.
   - Source: `src/domain/display/chainStateShown.js :: chainAsShown`:114 (no state shown), with
     `chainHouses.js :: chainRunsOnlyThroughAbandoned`:116.
   - Status: **CONFIRMED**.
3. **"EXPORT yes" is withheld where the chain's only house here is the town's abandoned venture.**
   - Old: "EXPORT yes" on all three cards.
   - Count: 3 cards in 3 of 610 towns.
   - Kind: WITHHELD.
   - Source: `chainStateShown.js :: chainAsShown`:114 (`exportable: false`). The PDF card now reads the export off the
     card's chain: `src/pdf/sections/Services.jsx :: ChainCard`:273.
   - Status: **CONFIRMED**.
4. **The chain's outputs are withheld where its only house here is the town's abandoned venture.**
   - Old: Novoichi "Quarried stone, Building materials" (Outputs "Quarried stone · Building materials" on the tab);
     pdfcure-city-16 "Preserved foods". Brewing & Malting printed no outputs, so it is unchanged here.
   - Count: 2 cards in 2 of 610 towns.
   - Kind: WITHHELD.
   - Source: `chainStateShown.js :: chainAsShown`:114 (`outputs: []`).
   - Status: **CONFIRMED**.
5. **An abandoned venture house leaves the houses of a chain it shares with other houses.**
   - Example: pdfcure-village-21 "Livestock & Dairy": "Cooper + Stable master + Common grazing land" → "Stable master +
     Common grazing land". Its state, "Vulnerable", is kept.
   - Count: 1 card in 1 of 610 towns.
   - Kind: WORD taken away (a house name).
   - Source: `chainHouses.js :: chainHousesOf`:82.
   - Status: **CONFIRMED**.
6. **"Economic Flows ({n} active)"** and **"✓ Productive ({n})"** (existing words): the counts no longer count a chain
   that runs only through an abandoned house.
   - Old → new: pdfcure-village-21 "(8 active)" → "(7 active)" and "Productive (4)" → "Productive (3)"; pdfcure-city-16
     "42 active" → "41 active". The players' page's own count drops by one in the same way.
   - Where: the owner's Economics tab, the Economic Flows header and filter; the players' page's count.
   - Count: 2 of 610 towns.
   - Kind: RULE (a figure recounted). The chair accepted these header counts for the veto list (STATE § AR-14b BUILT).
   - Source: `src/components/new/tabs/EconomicsTab.jsx`:119-139 reads each chain through `chainAsShown`, so the rule at
     `chainStateShown.js`:114 feeds the counts. The figures themselves are the seat's.
   - Status: **CONFIRMED** (the rule and its path; the figures are from STATE).

The people's lines about an abandoned house's keeper are not cured here. They are named limit NL-4 (H:907).

### Unit AR-16 · THE PDF'S INSTITUTIONS STRIP ALWAYS READ 0 / 0 / 0
PDF-CURE · ad376b2b31 · seat's final sha 737f630642. Ruled by the fallback, H:651-653 and H:724-732.

1. **"Impaired {n} · Degraded {n} · Vulnerable {n}" is withheld where the PDF prints its Institutions strip** (every
   PDF). The strip now reads **"Total {n} · Categories {n}"**.
   - Old: "Total {n} · Categories {n} · Impaired 0 · Degraded 0 · Vulnerable 0". Examples: Palaiopetra "Total 35 ·
     Categories 8"; Novoichi "Total 24 · Categories 6".
   - Where: the head of the PDF's 06 Institutions chapter, every PDF.
   - Count: 600 of 600 PDFs printed 0 / 0 / 0 before. In 323 of those, the owner's tab tags at least one house. After the
     cure the three counts are absent in 600 of 600.
   - Kind: WITHHELD (three labels and their figures).
   - Source: `src/pdf/sections/Institutions.jsx :: Institutions`:89-94. Only Total (:91) and Categories (:92) remain;
     "Impaired / Degraded / Vulnerable" survive only in the comment at :85.
   - Status: **CONFIRMED**.

### Unit AR-16b · THE LABEL LADDER PINS THE STRIP AS IT NOW PRINTS
PDF-CURE · 304d1be7fb · seat's final sha 737f630642.

No wording. One test, `tests/pdf/labelLadderParity.test.jsx`, was changed by ruling (H:724-728, H:786-788). Nothing
under `src` changed.

### Unit AR-18 · "THE SETTLEMENT FEEDS ITSELF" IN A TOWN THAT IMPORTS
PDF-CURE · e37594de32 · seat's final sha 737f630642. Ruled at H:463-470; the wording was named for this list at H:760-764.

1. **"What is grown here and brought in meets what people eat each day, with nothing spare against a bad year."**
   - Old: "Production and need are in balance. The settlement feeds itself, with nothing spare against a bad year."
   - The new line prints only where the food balance is level and the town imports food. A level town that imports
     nothing keeps the old sentence.
   - Example: Uaxachuitz. Its sections 01, 07 and 15 now agree, and this is the only line of its PDF that moved.
   - Where: the PDF's 15 Identity & Daily Life chapter, the food-balance callout.
   - Count: 200 of the 218 of 600 that print the level branch. Afterwards, "feeds itself" prints while importing in 0
     PDFs, and the old sentence still prints in the 18 that import nothing.
   - Kind: NEW LINE.
   - Source: `src/pdf/sections/IdentityDailyLife.jsx :: IdentityDailyLife`:289-291 (the condition `importCoverage > 0`
     at :289; the new line at :290; the old one kept at :291).
   - Status: **CONFIRMED**.

### Unit AR-22 · "WATCH TO POPULATION 0.4" BESIDE "ABOUT ONE FOR EVERY HUNDRED PEOPLE"
PDF-CURE · 18ac36918f · seat's final sha 737f630642. Ruled at H:496; built as H:897 records.

1. **"Watch to population {n}" is withheld where the PDF prints its Defense readiness strip** (every PDF). The strip now
   reads **"Readiness · Safety · Food resilience {n}"**.
   - Old: "Readiness · Safety · Watch to population {n} · Food resilience {n}". Example: Uaxachuitz "Fortress · Unsafe ·
     0.4 · 63" → "Fortress · Unsafe · 63".
   - Where: the PDF's 10 Defense chapter, the readiness strip.
   - Count: 600 of 600 before, 0 of 600 after.
   - Kind: WITHHELD (a label and its figure).
   - Source: `src/pdf/sections/DefenseSecurity.jsx :: DefenseSecurity`:84-88. The row is gone; a comment at :87 marks it.
   - Status: **CONFIRMED**.

### Unit AR-25b · THE STATE SNAPSHOT NAMES AN ACTIVE THREAT BY ITS LABEL
PDF-CURE · 46a043cbf6 (with the join-form commit 1ccfa9986a, no change in behaviour) · seat's final sha 737f630642. Ruled
at H:900; built as H:1004 records.

Where, for every row of this unit: the PDF's State snapshot, the "RISKS" list of a dimension card.

The cure is in `src/pdf/sections/SystemStateSnapshot.jsx :: riskShown`:242-247, called at :222. It prints each crisis by
the stored crisis's own label. The four labels are the stress table's own (`src/data/stressTypes.js` and
`src/data/stressTypesMeta.js`:27, :37, :62, :92); no new table was added.

After the cure, the seat found no underscore key anywhere in any of its 600 PDFs.

1. **"Active threat: Under Siege"**
   - Old: "Active threat: under_siege".
   - Count: 8 of 600.
   - Kind: LABEL.
   - Status: **CONFIRMED**.
2. **"Active threat: Disease Outbreak"**
   - Old: "Active threat: plague_onset".
   - Count: 9 of 600. Together with row 1, 17 of 600 PDFs printed a raw key.
   - Kind: LABEL.
   - Status: **CONFIRMED**.
3. **"Active threat: Under Occupation"**
   - Old: "Active threat: occupied".
   - Count: 0 of 600 met it; the threat filter can reach it.
   - Kind: LABEL.
   - Status: **CONFIRMED**.
4. **"Active threat: Wartime"**
   - Old: "Active threat: wartime".
   - Count: 0 of 600 met it; the threat filter can reach it.
   - Kind: LABEL.
   - Status: **CONFIRMED**.

Named and not cured here: the owner's page prints the same raw line in its system-state bar (`SystemStateBar.jsx`). That
is AR-25c, given to CLOSE 2 at the join (H:1007).

### Unit AR-25a · A RESOURCE KEY INSIDE A PERSON'S STORED GOAL PRINTS AS ITS LABEL
PDF-CURE · f07ded8fd9 · seat's final sha 737f630642. Ruled at H:899; built as H:1005 records. The cure is at the read: no
birth moves.

Where, for every row of this unit:
- the PDF's 09 People chapter, the major card's MOTIVATION row and the compact card's "Motive:";
- the Foundry journal's "## Wants".

The owner's page and the players' page do not print this line (STATE § AR-25a).

1. **"Win those who govern here over to bringing mountain timber in for the work at the docks."**
   - Old: "… bringing mountain_timber in …" (Palaiopetra's wharfinger).
   - Count: 0 of the seat's 600 births carry such a key. 1 of ACCEPT A's ten towns does (Palaiopetra).
   - Kind: LABEL (a key read as its label, in lower case).
   - Source: `src/domain/display/resourceKeysInLine.js :: resourceKeysInLine`:22, applied at
     `src/pdf/sections/NotableNPCs.jsx`:234 and :414 and at `src/foundry/journalPages.js :: notableNpcPage`:232. The
     label, 'Mountain Timber', is at `src/domain/display/resourceDisplayName.js :: RESOURCE_DISPLAY_LABELS`.
   - Status: **CONFIRMED**.
2. **Every other key of the resource label table, inside a stored goal, prints as its label in lower case.** These are
   the 32 rows of STATE's list, for example:
   - fishing_grounds → "fishing grounds";
   - deep_harbour → "deep natural harbour";
   - shipbuilding_timber → "coastal timber";
   - coal_deposits → "coal or peat deposits";
   - hot_springs → "hot springs / healing waters";
   - defended_pass → "mountain pass".

   About the table:
   - At 737f630642 the table holds 33 keys, mountain_timber included.
   - "marshlands" has no underscore, so the reader never changes it.
   - The handoff says "37 rows" (H:1005). STATE and the code both hold 33.

   - Old: the raw key.
   - Count: 0 of 600.
   - Kind: LABEL.
   - Source: as above. The table is at `resourceDisplayName.js`:64-98.
   - Status: **CONFIRMED** (the reader and all 33 rows found).

### Unit AR-24 · A MENTOR TIE IS WRITTEN ELDER FIRST
PDF-CURE · 3079fdeecc · seat's final sha 737f630642.
- Ruled (a′) at H:952-960 and accepted at H:1271-1277. NL-2 is struck.
- This is the one cure of the round that changes what a birth writes; the chair says the owner may veto it (H:958).

Where, for every row of this unit:
- the relationship lines on the owner's page and the players' page;
- the PDF's Relationships chapter and its person cards;
- the Foundry journal.

1. **No new words.** A mentor line whose first-named person (the teacher) is younger than the other is now written with
   the two names exchanged, so the elder teaches.
   - Equal or unknown ages keep the drawn order.
   - No draw moves: the same seed twice gives byte-identical records, 600 of 600.
   - Old: the same line with the younger person cast as the teacher.
   - Count:
     - mentor lines with a younger teacher: 1,310 of 2,754 → 0 (973 of them by 10 or more years);
     - 0 of the 1,444 other mentor lines change;
     - 369 of 600 records move, and none in a town without such a line.
   - Kind: RULE (names exchanged).
   - Source: `src/generators/power/relationshipArchetypes.js :: createTieProseDraw`:348-357, with `ageYearsOf` at the
     file's foot. The written form is `src/data/npcData.js :: REVERSED_TIE`:1703.
   - Old saved towns print as stored.
   - The server's engine bundle (`supabase/functions/_shared/engineBundle.js`) is not rebuilt on the branch. It writes the
     old order until the deploy rebuilds it (STATE § AR-24).
   - Status: **CONFIRMED**.
2. **"{teacher} once told a full room that {pupil} was the best pupil they had taught. {teacher} has not said it since."**
   (an existing twin line)
   - It now prints in some towns that printed the successor line, because the elder is now the one named first.
   - Example: r2r-village-16 "Hildegard Maier named Zita Lange as successor in front of witnesses." → "Zita Lange once
     told a full room that Hildegard Maier was the best pupil they had taught."
   - Old: "{teacher} named {pupil} as successor in front of witnesses. The formal handover has not happened."
   - Count: successor lines over the 600 births went from 28 before AR-24 to 32 after. The twin's own count was not
     measured.
   - Kind: TWIN.
   - Source: `src/data/npcData.js :: STRESS_ECONOMIC_EFFECTS.mentor_legacy`:2148 (successor) and :2151 (twin).
   - Status: **CONFIRMED**.
3. **A person's rare secret that names their superior through a mentor tie now names the mentor as the tie is written.**
   - Old: the mentor in the drawn order.
   - Where: wherever that person's secret prints.
   - Count: 1 of 600 towns.
   - Kind: RULE (a name changed).
   - Source: `src/generators/people/rareSecrets.js :: superiorOf`:221-224.
   - Status: **CONFIRMED**.

### Unit AR-24k · THE KEEP WITNESS MOVES WITH THE RULED BIRTH
PDF-CURE · 737f630642 · seat's final sha 737f630642.

No wording. One test row of `tests/domain/bar4PeopleKinds.test.js` was re-keyed by ruling (H:1285-1299). Nothing under
`src` changed.

---

---

## COUNTS

### CLOSE 2 (`lane/close-2026-12-02`, final sha 8c207b559b)

- Rows: 10.
  - **CONFIRMED: 10.** CL-2 1, CL-3 1, AR-2 4, AR-5 1, AR-6 1, AR-7 1, AR-9 1. The two CL rows are guarantees: their code
    was found, and the guarantee itself rests on the seat's tests and the reader's delta.
  - **PLAUSIBLE: 0.**
  - **NOT FOUND: 0.**
- Units with no wording: CL-1.
- Units not on the branch at 8c207b559b: AR-5b, AR-7b, AR-2b, AR-25c and CL-4 (marked for the chair).

### FAITH-CURE (`lane/faith-cure-2026-12-04`, final sha 18d7cac1a4)

| Status | Rows |
|---|---|
| CONFIRMED | 48 |
| PLAUSIBLE | 0 |
| NOT FOUND | 0 |

The 48 rows by unit:

| Unit | Rows |
|---|---|
| AR-8 | 9 |
| AR-8b | 8 |
| AR-8c | 1 |
| AR-10 | 1 |
| AR-13 | 5 |
| AR-13b | 4 |
| AR-13c | 12 |
| AR-15 | 6 |
| AR-15b | 2 |

- Of the 48, five are **"guarantee only: see the chair"**: the players' page rows of AR-13, AR-13b, AR-13c, AR-15 and AR-15b.
- Units with no wording: the bar3 quotation (a test's quoted words), AR-10a (a fact, no printed words), and AR-10c (not
  built).

### PAGE-CURE (`lane/page-cure-2026-12-04`, final sha d4380d2d21)

- CONFIRMED: 15 rows. AR-1 rows 1 and 3; AR-4 (people) 2; AR-4 (powers) 2; AR-4m 1; AR-17 7; AR-3 1.
- PLAUSIBLE: 1 row (AR-1 row 2).
- NOT FOUND: 0.
- Units with no wording: AR-3b (nothing built).

### PDF-CURE (`lane/pdf-cure-2026-12-04`, final sha 737f630642)

- CONFIRMED: 23 rows (AR-14 4, AR-14c 1, AR-14b 6, AR-16 1, AR-18 1, AR-22 1, AR-25b 4, AR-25a 2, AR-24 3).
- PLAUSIBLE: 0.
- NOT FOUND: 0.
- No wording: AR-16b and AR-24k (test changes only).

---

## WHAT WAS READ

### CLOSE 2 (`lane/close-2026-12-02`, final sha 8c207b559b)

- **Read whole:**
  - the brief;
  - `close2/STATE.md` at 8c207b559b;
  - `git diff 9ef2cdc3a6 8c207b559b -- src supabase` (12 files);
  - the form, `VETO-LIST-54-130.md`, its part "The close (the fifteenth chair …)" and its WHAT WAS READ.
- **Read in part:**
  - the chair's handoff (`CHAIR-HANDOFF-FIFTEENTH.md` on `lane/chair-2026-11-08`): lines 40-60, 95-225, 294-310,
    593-604, 791-806, 921-1000, 1020-1052, 1118-1135, 1175-1185, 1222-1268, and a grep for every unit;
  - `git diff 9ef2cdc3a6 e38b53f9ed -- tests` (CL-1's registers);
  - in `src` at 8c207b559b:
    - `DefenseTab.jsx`:275-300 and :425-470;
    - `defenseDisplay.js`:455-500;
    - `SettlementPDF.jsx`:50-140;
    - `variants.js` (its audiences);
    - `safetyProfile.js`:300-330.
- **Searched only (`git grep -F` at 8c207b559b):**
  - every new and old string above;
  - the importers of `SystemStateBar`, `SystemStateSnapshot` and `buildThreatAssessment`;
  - the readers of `safetyDesc`;
  - the band words of `causalState.js`;
  - the cure's call in the five migrations.
- `git log 9ef2cdc3a6..8c207b559b` for the commits.

### FAITH-CURE (`lane/faith-cure-2026-12-04`, final sha 18d7cac1a4)

- Read whole:
  - `faithcure/STATE.md` at 18d7cac1a4;
  - the `src` diff 9ef2cdc3a6..18d7cac1a4 for every one of its 13 files;
  - each FAITH-CURE commit's file list;
  - the bar3 commit's test diff.
- Read in part:
  - THE HANDOFF, the sections on AR-8, 8b, 8c, 10, 10a, 10c, 13, 13b, 13c, 15 and 15b (H:186-330, H:350-365,
    H:436-456, H:484-526, H:655-690, H:730-780, H:910-915, H:962-967, H:1027-1034, H:1099-1111 and H:1187-1213);
  - the form's part "The close" in `VETO-LIST-54-130.md`.
- Grepped at 18d7cac1a4:
  - each new string and each withholding condition;
  - the old words "crusader", "pulpit", "parish books" and "The church";
  - the `magic` marks;
  - `factsAnswered.js`;
  - the `magic` and `magic practitioner` facts in `factVocabulary.js`;
  - `magicReliance.js :: magicPractitioners`;
  - the mount names `faith.templeGround` and `war.dormantNote`.

### PAGE-CURE (`lane/page-cure-2026-12-04`, final sha d4380d2d21)

- **Read whole:**
  - the brief;
  - `page-cure/STATE.md` at d4380d2d21 (202 lines);
  - the source diff `git diff 9ef2cdc3a6 d4380d2d21 -- src`, all 18 files;
  - the commit list and file list of each unit's commit.
- **Read in part:**
  - the chair's handoff `CHAIR-HANDOFF-FIFTEENTH.md` on `lane/chair-2026-11-08`. I searched it for every unit and read
    H:110-153, :234-241, :436-447, :848-876, :1054-1066, :1084-1090, :1143, :1156-1160, :1215-1220, :1242-1260 and
    :1305-1340;
  - the form's model in `VETO-LIST-54-130.md`: "The close" part, lines 3822-3945 and 4138-4160, and its WHAT WAS READ;
  - at d4380d2d21: `governanceAccount.js` :325-372, `powerDeskRead.js` :136-160, `defenseDisplay.js ::
    withRingVantage`, `npcComponents.jsx` :297-325 and :440-455, `npcBank.js :: npcFacetOf` and
    `governingModifierWords.js` :1-75.
- **Grepped at d4380d2d21** (and at the base where noted):
  - every title pool in `faceHonorifics.js`;
  - "No one is named to its seat" and "governs without a head" (also at the base);
  - "Connection:";
  - the Foundations labels;
  - `rows.length` in `SubstrateTab.jsx`.
- Nothing was checked out, run or edited.

### PDF-CURE (`lane/pdf-cure-2026-12-04`, final sha 737f630642)

- **Read whole:**
  - the brief;
  - `pdfcure/STATE.md` at 737f630642 (344 lines);
  - the whole `src` diff 9ef2cdc3a6..737f630642 (12 files);
  - the commit list and per-commit file lists 9ef2cdc3a6..737f630642.
- **Read in part:**
  - the model `VETO-LIST-54-130.md`, its part "The close (the fifteenth chair …)" (:3822-4300) and its reconciliation and
    "What was read" sections for the close;
  - the handoff `CHAIR-HANDOFF-FIFTEENTH.md` on `lane/chair-2026-11-08`, searched for every unit and read at H:275-290,
    H:461-500, H:614-660, H:717-800, H:895-962, H:1002-1008, H:1092-1100 and H:1269-1305;
  - at 737f630642: `deriveSystemState.js`:295-306, `stressTypesMeta.js` (its keys), `resourceDisplayName.js`:60-110,
    `relationshipArchetypes.js`:336-392, `rareSecrets.js`:200-300 and `EconomicsTab.jsx`:117-140.
- **Searched only (`git grep -n -F` / `-E` at 737f630642):** every new string, condition and old string cited above.
