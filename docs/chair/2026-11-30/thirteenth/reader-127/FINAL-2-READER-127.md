# READER 127 FINAL 2: DOES NOT STAND on 1ef21e695

**Seat:** READER 127, second seat, for the fourteenth chair (session_019yED1NvWK6am5kNmc2radA). Opus at max.
**Judged:** `lane/culture-titles-127-2026-11-30` at exactly 1ef21e695001c610716652bc1a17a0803b88fa6f, its delta from
e0b8bb8fa (seven commits), against the line `lane/join-2026-11-14` at 08bbea4e7. **Date:** 2026-12-01, 16:21 to 17:30 UTC
(hours from `date -u`).
**How:** births of C and V (900 + 900) on the line, e0b8bb8fa and the tip, every worker exit 0; a dual-hat census on each
tree; the owner's and players' pages of 138 towns rendered on all three trees; Foundry, the PDF's text, Tonight, the AI
grounding, the session screen and search on 15 towns; the four 127-22 files at the tip; the writer-reach walker's own
measure on every identity; three mutants, two siblings and a control; the named limits re-counted; three builds. Tools:
`tools/` (the predecessor's, and mine: `dualhat.jsx`, `rcmp.mjs`, `ep.mjs`, `surfcmp.mjs`, `tierows.mjs`, `wr.mjs`,
`wr2.mjs`, `pc.mjs`, `runmut3.mjs`, `recount.mjs`, `dmfields.mjs`, `dmedit.mjs`). Results: `results/second/`. Notes:
`NOTES-2.md`. CONFIRMED means executed or rendered; everything else is marked.

**What decides it:** 127-22 is not finished (F1, sent to the chair as a STOPPER at 17:06 UTC). What 127-20 and 127-21
ruled for the three lines is cured and CONFIRMED rendered on both pages, the three mutants die, the births bound holds, and
the named counts are true. F2 to F5 are owed with the next tip or are the chair's to name.

## FINDINGS (most severe first)

**F1. STOPPER: 127-22 IS NOT FINISHED. CONFIRMED by running the four files at the tip (16:51:28 to 16:53:11 UTC: 2 files fail, 3 of 106 tests).**
- `landingFixtureFreshness` 3 of 3 and the lighting census (`sovereigntyLightingContract.walker`) 34 of 34: GREEN.
- `presumptionClasses.walker`: BOTH arms red, as on e0b8bb8fa. In `src/generators/power/governanceNarrative.js ::
  buildGovernanceLabels` the walker's own scanner reads one span from a backtick in the JSDoc (line 663) into the code
  below as a literal. 127-18's edit inside that span (13a2e58f4, the RELIGIOUS test through `governmentMatchName`)
  re-hashed it: the stale row `office 8fa89dc0e712482f` and the undeclared hit `office 557f43187b373379`, one text
  (" is the normalized display label interpolated into prose…"). Owed: the stale row out by
  `scripts/presumption-classes-door.mjs --shrink`; the new hit cured or declared on proof.
- `writerReach.walker`: red. The walker's own `measure`, all 12,726 identities: the line 0, e0b8 1, the tip 2 (the test
  stops at the first; vitest prints "expected <frozen> to be <live>").
  - `input on supplyShipments`: `src/domain/facts/sovereign.js :: sovereignOf` reads
    `CULTURE_TRUE_127_SOVEREIGN_FACE.exec(text(n?.institution?.title))?.input` (cc71a3d83). The scanner takes a RegExp
    match's `.input` for the key `input`; sovereign.js sits in the campaign-pdf and world-book closures, so the reach gains
    `campaign-pdf=N world-book=N`. A false read, written by 127.
  - NEW at the tip: `gender on npcs` turns R on campaign-pdf, web-transitive and world-book (frozen N). 127-21's
    `holderTitleForms.js :: officeFormOf` (f7e06ce61), now called from viewModel.js, npcComponents.jsx and
    seatKeeperDisplay.js, calls `honorificSexOf`, whose fallback reads `c?.gender` (never reached for 127's faces, which
    officeFormOf checks first; a static scan cannot see that).
- No commit after e0b8bb8fa touches governanceNarrative.js, sovereign.js or either register. No register moved before its cause (right), but no cause
  is in the builder's record and nothing is cured. The TIP's 127-16 row ("writerReach … green at the tip") is false at
  e0b8bb8fa and at 1ef21e695.
- The lighting census was spent "last" before these two items: it is owed again after their cures.

**F2. HER OFFICE PRINTS TWO WAYS ON ONE PAGE (127-21 is too narrow). CONFIRMED rendered, owner's and players' pages.**
- In the 8 villages (V dp-village-126, -127, -148, -16, -31, -49, -51, -70), per page: "Elder Priestess" 16 (the
  Connection rows and the NPC power lines) and "Elder Priest" 21, every one a Relationships tie row. V dp-village-126,
  Eadgyth Klein's ties: "Elder Priest · lifelong · the quarry master" and "the innkeeper · lifelong · Elder Priest".
- The tie rows are stored at birth: `generateSettlementPipeline.js:260/262` and `people/ties.js:208-209` write
  `styledTitleOf(role, gender)`, which holds no form for an office. 21 rows, all in these 8 villages (`tierows.mjs`).
- Other surfaces (15 towns): Tonight / People to voice prints "Elder Priest · Holds the seat" on the session screen, in
  the PDF and in Foundry (8 each; V dp-village-70 "… · bears the brunt"); the AI grounding's role is "Elder Priest" (8).
  The PDF and Foundry also print "Elder Priestess" (15 each).
- Per page in the 8 villages: the line 37 "Elder Priest"; e0b8 53 (16 doubled); the tip 21 and 16 "Elder Priestess".
  At e0b8 the office was one word everywhere; the tip cures the three named lines and leaves the rest. This is F4's
  class of the first FINAL (127-17: one person, one word on a page), now for the office.

**F3. THE NAMED LIMITS: THE COUNTS ARE TRUE; THE WAY OUT IS NOT A DM'S PATH; TWO ARE NOT IN THE RELEASE NOTES. CONFIRMED by execution.**
- Recount, the line's births read by the tip's code: 140 saved women priests. 69 go from "Vicar" to "Priest" on both
  pages; 8 Norse women go from "Gydja" to "Godi" on the owner's page (the players' page printed "Godi" at the line).
  The other 63 keep their culture's word (Shaman 20, Imam 16, Purohit 11, Druid 8, Tlamacazqui 8). **77 stands.**
- C dp-town-14, Floria Strabo, her title edited: the line "Dean", the tip "Senior Priest" on both pages ("Senior
  Priestess" before the edit).
- The woman boat-master: 73 cards in 73 V towns. The woman headman "the chief": 7 (C dp-hamlet-119; V dp-hamlet-10,
  -105, -2, -52, -67, -79).
- **The way out is not in the product.** The TIP and its release notes say "A DM restores her form by editing her title
  to 'the priestess' or 'the senior priestess'". The DM's card editor (`src/domain/edit/fieldDeclarations.js ::
  FIELD_DECLARATIONS`) declares, for a person, name, role (a pool), status and note; no field on any card writes a title
  (`dmfields.mjs`, executed). The honorific reads the stored title only (`honorificSexOf`), so a role edit does not
  restore her form. For the same reason "a DM-edited woman dean" is no state the editor can make; an imported or
  hand-edited record can.
- The boat-master and the headman are in the record (the headman in the TIP's limits and OWNER-VETO §5b; both in the
  TIP's table for 127-16 to 127-18, finding 7) but NOT in the release notes, and neither has a way out.

**F4. THE OWNER'S VETO LIST MISSES WHAT THE DELTA PRINTS. CONFIRMED against the rendered pages.**
- "Elder Priestess" as the OFFICE: "Connection: Elder Priestess Eadgyth Klein, the priestess"; "House of worship · Elder
  Priestess, first of Priestly Guidance"; the PDF and Foundry. The list's §2 row is the elder priest FACE's honorific;
  the office table (`officeTitles.js`, the chair's of 2026-11-11, the owner's to veto) gains a woman's form listed
  nowhere. A keeper's "Acting Elder Priestess" follows from the same code (`keeperFormOf`; UNVERIFIED: none in C or V).
- The 7 boat-master seat phrases: "Dervla Brennan, the boat-master and Headman, holds its seat." becomes "Dervla
  Brennan, the boat-master, holds its seat." (V dp-hamlet-3 and six more).
- The delta's only change to the list is the 77 (§2a). The edited dean and the boat-master are not in it.

**F5. THE GUARDS HOLD THE NAMED SPELLINGS ONLY. CONFIRMED (each mutant alone on a worktree at the tip, its files run, the file restored byte for byte; control 13 files, 64 tests green).**
- KILLED: GC1 (`/temple/i.test(governing)` in governanceAccount.js) by the classifier guard; GC2 (rulingStructure.js:588
  without the door) by governmentRenameStores127's new birth test; GG1 (seatKeeper.js through `const holderSex =
  c.gender`) by the sex guard.
- SURVIVE, one step around each guard: GC1b, the same test inside a helper given `governing` (1 file, 5 tests green);
  GG1b, `const { gender: holderSex } = c` (7 files, 42 tests green). No behaviour test holds the seat keeper's
  honorific by the stored title.

**F6. THE RECORD.**
- RULINGS-127.md ("Every ruling, verbatim") ends at 16:57 UTC and holds none of 127-19 to 127-22. STATE.md stops at 18:59.
- 127-20's bound "on the rendered page" is not in the builder's record: the TIP measures 1,448 cards, and 1757019850
  says "the rendered-page bound follows". It is measured now ((1) below).
- My predecessor's D3 "60 probes: all agree" was 59: `governmentMatchName('temple council')` returns "Church Council"
  (the canonical case) where 'church council' stays as it is. The same at e0b8; harmless, since every caller lower-cases
  after the door.

## THE SEVEN QUESTIONS

**(1) 127-20 AND 127-21: CURED IN ALL THREE LINES, BOTH PAGES. CONFIRMED rendered.**
- The dual-hat census: 1,448 cards on each tree; e0b8 -> tip exactly 15 cards in 15 towns move.
- 138 towns (every dual-hat card whose title is a holder's form), owner's and players' pages, on the line, e0b8 and the
  tip, 0 errors. Doubled-office lines: the line 14 | 14 (the boat-masters, the line's own), e0b8 30 | 30, the tip 0 | 0.
- e0b8 -> tip the pages move in exactly the 15 towns, in the seat row, the governance sentence, the Connection row and
  the NPC power line only; the other 123 towns are identical on both pages.
- Women holders of a 127 form with an office: the 8 priests ("Eadgyth Klein, the priestess, holds its seat.";
  "Connection: Elder Priestess Eadgyth Klein, the priestess") and 18 deans (Warden of the Council 11, Lord Protector of
  the Faith 5, Lord Warden 2): 0 doubled on any tree. No dean, bishop or elder priestess holds Elder Priest in C or V.
- The three mutants: killed (F5). But F2.

**(2) 127-22: TWO OF FOUR.** The landing fixture: its diff from the line is one line, Cnocby's lead "Étaín Sullivan,
the priest" to "the priestess" (127-15's mint), and the fixture is fresh by its own test. The census: by its door, last
(files 3,917, titles 32,552), green. presumptionClasses and writerReach: owed (F1); the writer-reach cause is 127's,
was not found by the builder, and no register moved.

**(3) NOTHING ELSE MOVED. CONFIRMED.** e0b8 -> tip: born records 0 of 1,800; stamps 15, one leaf each
(`blocks.power:governance.text`): the 8 + 7 seat phrases. The line -> tip: 1,115 move (1,070 phrases, 2 a name, 43
beyond, every one holding a renamed name, 0 beyond without one); stamps 399 (281 the Faith tab, 103 phrases, 15 other:
8 of the named towns and the 7 boat-masters).

**(4) THE NAMED LIMITS:** F3.

**(5) THE WHOLE WORD.** Three probes, chosen because the delta changed the door's lookup (governmentNameAliases.js), a
reader of sex (seatKeeper.js) and the door file the factLayers register reads:
- (a) the classifiers (F1 of the first FINAL): 54 classifier probes agree old against new name; the door's case (F6).
- (b) arm B by sex on 53,538 born cards: 702 owner against players, all on the named list (innkeeper 335, luxury
  merchant 259, dairy farmer 95, monarch 12, hedge wizard 1); deans, bishops, priests 0; the line 1,855.
- (c) `factLayers.walker` at the tip: 15 of 15.
- First paint at the tip 1,212,760 raw / 387,238 gzip-9 / 325,034 Brotli-11: **+975 / +408 / +415** against the line
  (1,211,785 / 386,830 / 324,619), -17 / +26 / -24 against e0b8. The builder's +983 was taken at d44059605.
- **ONE VERDICT: DOES NOT STAND** (F1), with F2 to F5 owed or named.

**(6) THE VETO LIST:** F4.

**(7) THE RULINGS.**
- **127-19: RIGHT.** factLayers 15 of 15 at the tip; the cured line's door now has a test (GC2 dies).
- **127-20: RIGHT, with an edge.** The face key decides by the house even where the printed title no longer carries the
  word: a title changed to "the lamp-warden" drops "Elder Priest" or "Headman" from the seat phrase, where the line
  printed both hats (`dmedit.mjs`; 23 born cards are of that kind). No DM editor writes a title, so only an imported or
  hand-edited record reaches it.
- **127-21: TOO NARROW.** "All three lines" leaves her office in the man's form in the stored tie rows, Tonight / People
  to voice and the grounding (F2). Its way out is not a DM's path (F3). "Each mutant killed" holds for the three
  spellings, not their class (F5).
- **127-22: RIGHT, and unanswered.** It cannot see the second writer-reach identity that 127-21's own cure adds at the
  tip (`gender on npcs`), and its "census last" was spent before the two items were done.

## WHAT I DID NOT CHECK
- The whole suite (the shards LAND127C).
- The PDF as a file, Foundry inside Foundry, a real browser.
- The edge functions.
- Towns outside C and V.
- Any path that writes a title other than the DM's editor (imports, the AI copy).
- "Acting Elder Priestess" on a page.
- Siblings of GC2.
- The campaign world pulse.
