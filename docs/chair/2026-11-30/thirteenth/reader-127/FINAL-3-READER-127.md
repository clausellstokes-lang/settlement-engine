# READER 127 FINAL 3: DOES NOT STAND on 1a9fa6b12

**Seat:** READER 127, third seat, for the fourteenth chair (session_019yED1NvWK6am5kNmc2radA). Opus at max.
**Judged:** `lane/culture-titles-127-2026-11-30` at exactly 1a9fa6b12630cedf75288be37d866f8583e8306f (checked on origin), its
delta from 1ef21e695 (eighteen commits), against the line `lane/join-2026-11-14` at 08bbea4e7. **Date:** 2026-12-01, 19:24
to 20:58 UTC (hours from `date -u`).
**How:** births of C and V (900 + 900) on the line, 1ef21e695 and the tip, every worker exit 0, 0 errors; an exact leaf diff;
a dual-hat census on each tree; the 15 Elder Priest towns rendered on five code/record pairings (owner's page, players'
page, the shared page with DM content, the PDF, its view model, Foundry twice, Tonight twice, the AI grounding, voices,
search, the session sheet, the World Book twice); every surface of all 759 women office holders' towns and their three
pages; a saved town, a rename, a DM role edit, an empty seat and a seat transfer rendered; a pulse twin of 104 weekly
ticks; the product's rare deal over 1,000 seeds a pair; every declared holder row over 53,609 cards; the writer-reach
walker's own measure; the six red files; fifteen mutants and a control; two builds. Tools: `tools/third/`. Results: `results/third/`.
Notes: `NOTES-3.md`. CONFIRMED means executed or rendered; anything else is marked.

**What decides it:** F1. The office minted in her form is read by two holder tests through the face-key door, which passes
the form through unmapped, and both answer differently for "Elder Priestess" than for "Elder Priest": the crisis head
(latent) and the rare masters (live at birth: the product's own deal re-deals). 127-27's condition (1), "the ARCH arm for
every rule that reads `role` (0 cards differ from the line)", is not met, and the TIP's "crisis head 0 of 53,609" is false:
the builder's arm asked the rule without the rows' own words. No birth of C or V moved by it; the cure is small. Everything
the delta claims for the page is CONFIRMED: one office word for every woman holder on every surface I could reach.

## FINDINGS (most severe first)

**F1. THE MINT'S REACH IS NOT BOUNDED: TWO HOLDER TESTS PART "ELDER PRIESTESS" FROM "ELDER PRIEST". CONFIRMED by execution.**
- The door: every 127 matcher reads `holderTitleForms.js :: cultureTrueFaceOfRole`, which maps 127's six title forms to
  their faces and returns any other role as written, so the minted office reaches those rules as "Elder Priestess"
  (`officeKeyOf` and the title door `titleWordKey` map the form to its office, and the readers through them agree; the
  face-key door does not). Two tests read the word with a list matched under a boundary that refuses a following letter
  (`crisisHolderWords`, `wordsTest`: `(?:$|[^a-z'-])`), so 'priest' no longer matches; they are the only two such readers
  of a person's role in `src`.
- **The crisis head** (`src/data/stressInstitutionEffects.js :: crisisHolderAdmits`), the tip's own code on the twin (the
  tip-born and the 1ef21e695-born record differ only in her 29 words): 72 verdicts differ, false -> true, on the 8 women
  and the 9 rows whose `notRoles` is NOT_HEAD ['grove','priest'] ("An elder of a faith ... is no head of the town"):
  under_siege[0] "Secretly negotiating surrender terms ...", under_siege[7], famine[1] "Sold off the settlement's emergency
  stores ...", indebted[0], indebted[2], monster_pressure[2], mass_migration[7], wartime[4], slave_revolt[3]. "Elder
  Priest" is refused, "Elder Priestess" admitted as the town's head; the 7 men stay refused. Line -> tip: the same 72.
  LATENT today: the one product caller (`npcGenerator.js :: generateCrimeLevel`, in `narrativeGenerator.js ::
  enrichNpcCoherence`) asks before `rankPowers` writes the office.
- **The rare masters** (`src/generators/people/rareSecrets.js :: holderAdmits`; the deal runs over the FINAL cast, after the
  office is minted): the row `masterPriest` ("Stood high in a great temple, and keeps a small shrine here so that no one
  asks"; holder `roles: ['priest', 'shrine keeper']`) stands for V dp-village-127 Matrona Kamytzes and V dp-village-70
  Zenobia Julianus as "Elder Priest" and not as "Elder Priestess" (`rareRowsStandingFor`: 134 -> 133, 147 -> 146). The
  product's `dealRareSecrets` over 1,000 seeds on each twin pair: the deal differs on 4 and 9 seeds; she is dealt
  `masterPriest` 3 and 5 times as "Elder Priest", 0 as "Elder Priestess"; and the pick re-deals other rows (seed
  reader127-258: "Was a court wizard, and has not cast a spell since the day they left" at the tip against "Once governed
  a city, and settles fence disputes here so that no one asks"). The men holders keep it (V dp-village-65 5 of 5, -84 9 of
  9). With C and V's own seeds no birth moved (the exact diff: 29 leaves).
- The builder's ARCH arm (`culture-titles/tools/u12-births.mjs`, ARCH=1) and `titleKeyDoor127.test.js` 127-27 (1) ask
  `crisisHolderAdmits({ roles: HEAD_WORDS }, c)`: without the rows' notRoles, so both answer "elder" alike; no arm reads the
  rare rows. The guard's DOOR treats `cultureTrueFaceOfRole` as safe.
- Every other reader I found agrees by pattern or by execution: archetype 0 of 52,332 (line) and 52,341 (1ef21e695) cards;
  sovereignOf 0 towns; `stressBucketOf`, `roleToCategory`, `deriveHookOrigin`, `classOfRole`, `holdsOffice` alike;
  crisisCast's role regexes, rareSecrets' ELDER_OFFICE, factionRoles' keys, npcStructure, envoyCasting, seatHolder,
  roleClass, faithReading's CLERIC_RANKS agree by pattern; the twin pages, surfaces and the 104-tick pulse are equal.

**F2. THE VETO LIST STATES A FALSE KEEPER AND MISSES "ACTING ELDER PRIESTESS". CONFIRMED rendered.**
- OWNER-VETO-127.md §5b3: "a keeper of her empty seat would read the seat's base name". With the governing power's `vacant`
  modifier (what a succession leaves) on V dp-village-126, every page and surface prints "The seat Stands empty; the
  succession is unsettled. Acting Elder Priestess Eadgyth Klein, the priestess, keeps the seat meanwhile.", "Connection:
  Acting Elder Priestess Eadgyth Klein, the priestess", the PDF / Foundry / session "Acting Elder Priestess · Senior
  cleric", and her tie rows "Acting Elder Priestess · devoted · the waystation keeper" (dp-village-127); owner's and
  players' pages alike; all 8 villages. One word, hers, in the caretaker's form: the sentence is false and the word is not
  on the list. (None of the 8 stands vacant in C or V; the `succession_void` crisis writes `vacant` at birth,
  `stressFactions.js:161-163`.)

**F3. THE GUARDS SEE THE NAMED SPELLINGS, NOT THE CLASS: EIGHT OF EIGHT NEW SHAPES SURVIVE. CONFIRMED (each mutant alone on a
worktree at the tip, its files run, the file restored byte for byte; control 3 files, 19 tests green; 20:37 to 20:52 UTC).**
- KILLED: the builder's GG1b (the 127-18 scan) and GC1b (the classifier guard), and my control K1 (the crisis holder reading
  `c.role` outside the door: titleKeyDoor127's guard).
- SURVIVE, the sex (127-14, 127-15, 127-24), in `seatKeeper.js :: keeperHonorificOf` with its `honorificSexOf` call kept so
  the closed list still counts it: S1b `const holderSex = c['gender']`; S2b `function sexOfCard(x) { return x.gender; }`;
  S3b `const g0 = c.gender; const holderSex = g0` (8 files, 47 tests green each; without the kept call they die only by the
  closed list's count). **S4: `seatKeeperDisplay.js :: connectionOf` derives her office's form AT PRINT from `gender`
  (`face?.gender === 'female' ? OFFICE_HOLDER_FORMS[...]?.female ...`): 9 files, 43 tests green, officeOneWord127,
  seatHatsFace127 and the sex grid among them.** That is the shape 127-24 and 127-25 ruled out, and no test holds it: executed
  with S4 on the line-born V dp-village-126, the owner's page prints "Connection: Elder Priestess Eadgyth Klein, the priest"
  and the players' "Connection: Elder Priest Eadgyth Klein, the priest"; on the newborn town both agree, so no newborn test
  can see it.
- SURVIVE, a ninth classifier of a power's name in `governanceAccount.js`: C1 `.indexOf('temple')`; C2 a lookup object keyed
  `'Temple Council'`; C3 a method-shorthand helper `{ isTemple(g) { return /temple/i.test(g); } }`; C4 `=== 'Temple Council'`
  (governmentNameClassifiers127: 5 tests green each).

**F4. NAMED AND CONFIRMED: THE PULSE HANDS HER WORD TO A MAN.** Planted (she also first of Merchant Guilds; the seat passes
to Religious Authorities, the form kept, all five causes): Meinhard Richter (a man) is written "Elder Priestess"; rendered
"Connection: Elder Priestess Meinhard Richter, the archdruid", "Meinhard Richter, the archdruid and Elder Priestess, holds
its seat.", World Book "Meinhard Richter - Elder Priestess". As 127-27 (3) names it; 0 such transfers on C + V.

## THE TEN QUESTIONS

**(1) ONE OFFICE WORD: CONFIRMED, rendered.** At the tip 1,448 of 53,609 cards hold an office; 759 are women, in 759 towns,
across 22 offices; 15 hold the Elder Priest office (8 women "Elder Priestess", 7 men).
- The 8, on every surface: "Elder Priestess" only, "Elder Priest" never (owner's page 37 lines, players' 37, shared 37, the
  PDF 23, its view model 140, Foundry 23 and 23 (two variants), Tonight 8 and 8 (owner, players), the grounding 8, the
  session sheet 8, the World Book 8 and 8 (DM, player); voices and search print no office). The 7 men: "Elder Priest" only.
- The twin (the tip's code on the tip-born and the 1ef21e695-born record): with the word folded, 0 lines differ on any page
  or surface of the 15 towns. 1ef21e695 (its code, its births) against the tip, folded: 0.
- All 759 women holders: 12 surfaces and the three pages (owner's, players', shared; 0 render errors; 7,104 page lines put an
  office word beside her name): every office word printed beside her name is her stored
  office, the seat form's own label aside ("Mayor and council, held by …", 5 towns, the line's wording); 0 derived forms
  ("Lady Mayor", "Headwoman" …); "Elder Priestess" in no town but the 8. Stored tie rows: 3,592 of 3,592 carry the holder's
  word. No print site derives a form (`OFFICE_HOLDER_FORMS` is read by the mint, the rule key, the title door and
  `OFFICE_WORDS` only; `officeFormOf` survives in comments).

**(2) THE MINT'S REACH: F1.** Archetype 0 of 52,332 (line) and 52,341 (1ef21e695) cards; sovereignOf 0 towns; the crisis head
72 verdicts on 8 cards; the rare masters 2 cards, the deal re-dealt on 4 and 9 of 1,000 seeds; births stamps 0 and 29 leaves
only (re-derived exactly). No draw re-dealt on C and V's own seeds.

**(3) A LATER HOLDER, A DM EDIT, A SAVED TOWN: CONFIRMED, rendered.** Saved at the line, read at the tip: each of the 8 prints
"Elder Priest" and "the priest" and no woman's word, nothing half old half new, 0 errors (the same at 1ef21e695). A rename:
"Elder Priestess Eadgyth Wendt, the priestess", ties unchanged. A DM's role edit writes a pool value (an institution's role or
name): "Adventurers' charter hall Eadgyth Klein, the priestess", her stored ties keep "Elder Priestess" (the line keeps
"Elder Priest": the line's class). No editor writes a title (FINAL 2 F3 stands). Every natural seat transfer (V
dp-village-126 10, 5 keeping the form; dp-village-127 5) writes no role; the pulse twin, 104 weekly ticks, writes none; the
planted transfer: F4. Her empty seat: F2.

**(4) THE SEX IS NEVER READ: CONFIRMED for the readers at the tip; the guards do not hold the class (F3).** No new reader of `gender` in src against the line (the
line's three direct readers now go through `honorificSexOf`, whose fallback is the line's own read for untabled faces).
Arm B by sex at the tip: 702 of 53,538 born cards differ owner against players, all on the named list (innkeeper 335, luxury
merchant 259, dairy farmer 95, monarch 12, hedge wizard 1); deans, bishops, priests 0 (the line 1,855). The pages of the
women holders: the players' page prints no office word beside her name that the owner's page lacks (137 lines it prints
and the owner's lacks: 133 member summaries, 4 governance paragraphs carrying her own office). Guards: GG1b and GC1b killed;
of my eight shapes, eight survive (F3).

**(5) THE FIVE REDS: GREEN, CONFIRMED by running the files at the tip** (20:34:38 to 20:37:11 UTC, through `gate-tail.sh`):
seatWordsOnce (N6 among its cases), presumptionClasses.walker, presumedThings.walker, writerReach.walker, with
landingFixtureFreshness and the lighting census: 6 files, 157 tests, exit 0 (the gate's own status). N6's file is byte-unchanged on the line, 1ef21e695 and the tip (sha256 8e20d9814899f2c2), and it
reads `holder.role` (the stored word) as the office: green means the printed word is the stored word. presumptionClasses: one
row re-keyed (8fa89dc0e712482f to 557f43187b373379), class office:none, the same excerpt; the span is code between two JSDoc
backticks and its only change against the line is the RELIGIOUS test read through `governmentMatchName`: nothing printed
moved. writerReach: the walker's own measure over 12,726 identities, 0 differ on the line and 0 at the tip; the register
unmoved. The clergy word: "the senior priestess" 496 of 496 and "the chief priestess" 177 of 177 cards of their face, house
standing, the town holding clergy (the tip's own facts reader); "the elder priestess" 0 cards (its banked "the elder priest"
row stands); the fixture's "Étaín Sullivan, the priestess" names her house of worship; "Gydja" stood at the line.

**(6) NOTHING ELSE MOVED: CONFIRMED.** 1ef21e695 to the tip, exact: 8 V villages (-126, -127, -148, -16, -31, -49, -51, -70),
29 leaves (role 8, npc1Role 8, npc2Role 13), every one "Elder Priest" to "Elder Priestess"; stamps 0; 1,792 byte-equal. The
line to the tip: 1,115 = 1,062 phrases + 2 a name + 43 beyond holding a name + 8 the office word, 0 else; stamps 399 (281
the Faith tab, 103 phrases, 15 other: 8 of the 45 and the 7 boat-masters). Stored "Elder Priestess" lives in the 8 towns only.

**(7) THE WORDS.** "Elder Priestess" as an office and the 7 boat-master seat phrases are on the list as printed (7 of 7 against
my stamps). Missing: "Acting Elder Priestess"; false: the keeper sentence (F2). The limits and release notes say "no way out
today" as no way out, and name the boat-master (73), the headman (7), the 8 saved women and the edge bundle: true by my runs.

**(8) THE COST: CONFIRMED, as signed.** `npm run build` (the sitemap, vite, the prerender of 313 route documents) exit 0 on the
line (20:52:47 to 20:53:40) and the tip (20:53:42 to 20:54:31). First paint, the entry's static closure over dist (8 files):
the line 1,211,785 raw / 386,830 gzip-9 / 324,619 Brotli-11; the tip 1,213,011 / 387,339 / 325,191: **+1,226 / +509 / +572**,
exactly 127-28's figures. By chunk against the line: `data` +973, `engine-core` +252, `index` +1 raw.

**(9) THE WHOLE WORD: DOES NOT STAND (F1).** The three probes re-run: (a) 60 government-name probes, 59 agree, the one the
door's known case; (b) arm B by sex 702, all named; (c) the doubled office: 7 at the line, 0 at 1ef21e695, 0 at the tip.

**(10) THE RULINGS.**
- **127-23: RIGHT.** The five answered, none banked to get green; N6 kept unchanged and green on the stored word.
- **127-24: RIGHT** on the causes; TOO NARROW in its guard: "widen it until it is red on f7e06ce61" made it red on that
  spelling and its two siblings, not on the class (F3: S1b to S4 survive).
- **127-25: TOO NARROW.** "Every reader prints the stored word" governs printers; the RULES that read the minted word were
  left to the face-key door, which passes the form (F1). Blind to the caretaker's form its veto list then misstates (F2).
- **127-26: RIGHT.**
- **127-27: the move RIGHT (8 villages, 29 leaves, re-derived exactly); condition (1) UNMET** (F1): the arm must ask every
  declared holder row (the crisis rows' and the rare rows' own words), and the rare deal runs after the mint, so "only towns
  with a woman holder move" is true of C and V's seeds and not of the deal. Its "one reader breaks" was two more.
- **127-28: RIGHT** (the figures reproduce exactly; the +226 past the signed 1,000 is recorded as bytes owed).


## THE RECORD
This file and the notes, tools and results are committed in my container on `lane/reader-127-2026-11-30` on top of
8e2cbc759, which is behind origin's 5883a9669. My permission check refused `git merge --ff-only` (19:25 UTC) and `git fetch
&& git merge --no-edit FETCH_HEAD` (20:35); under COMMON rule 10 both stand. A push at 20:23 fell into rule 12 (no lane ref
reached the hook, so it ran `npm run check`); stopped at 20:33, nothing reached origin; HEAD, refs, config and tree checked
and reported to the chair at once. THE CHAIR'S ROAD (20:37): my commits go to a branch of their own,
`lane/reader-127-3-2026-12-01`, pushed from my HEAD with no merge; the predecessors' record stays on
`lane/reader-127-2026-11-30` (5883a9669), untouched, and is referenced here by commit.

## WHAT I DID NOT CHECK
- The whole suite (the shards LAND127D).
- The PDF as a file (its element text and its view model were read), Foundry inside Foundry, a real browser (jsdom only).
- Towns outside C and V: the rare deal's re-deal is shown over 1,000 seeds on the 8 women's own casts, not on new births.
- The campaign pulse beyond the 15 towns and 104 weekly ticks; the campaign PDF (read: it prints the stored role).
- The DM's editor through the store (the edit's record write was made as `editSlice.js` makes it); an import; the AI copy.
- A keeper of her empty seat other than herself; the edge functions run (read only); the prebuilt engine bundle.
- Any cure (I build nothing).
