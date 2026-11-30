# READER 127 FINAL: DOES NOT STAND on 78bb04c47

> **DELTA on e0b8bb8fa (19:27 to 20:00 UTC): DOES NOT STAND.** One stopper, the doubled office (D1, the chair's 127-20);
> the rest of the delta and the eight findings again are at the end of this file, under "DELTA".

**Seat:** READER 127, the independent reader of point 127 (the culture titles), for the thirteenth chair.
**Judged:** `lane/culture-titles-127-2026-11-30` at exactly 78bb04c47c7c026214759d6c0e21aa7f8c3e45e5, against the line
`lane/join-2026-11-14` at 08bbea4e7. **Date:** 2026-11-30, 15:29 to about 16:30 UTC (hours from `date -u`).
**How:** births of C and V (900 + 900) on both trees; rendered owner's and players' pages; a cross-surface harness; unit
probes; plants on twins; 18 mutants; two builds. Every tool is in `tools/`, the small results are in `results/`, and the
running notes are in `NOTES.md`. CONFIRMED means I executed or rendered it; anything I did not execute is marked UNVERIFIED.
Two STOPPERS were sent to the chair while I worked (F1 at about 15:52, F2 at about 16:05). They are restated below.

## FINDINGS (most severe first)

**F1. STOPPER: U6b's new government names are misread at view time by label readers the alias table never reaches. CONFIRMED.**
- `src/domain/facts/rulerKindLabel.js :: rulerKindOfLabel` classes a ruler as `priest` by the words
  church, theocratic, ecclesiastical, priestly and priest. "Temple Council" and "High Temple Council" contain none of
  them, so it reads both as `council`.
- `src/domain/seat/formPatterns.js :: orderOfLabel` classes "ecclesiastical" as lawful. That gives +8 to law and order
  in `causalState.js :: deriveLawOrder`. "High Temple Council" gets `none`.
- A newborn town holds no stored kind (124b writes one only at a DM's rename), so every newborn religious seat is
  misread, not only the 45 towns of the corpora.
- **Rendered: base code on base births against tip code on tip births, owner's and players' pages.**
  - The Overview newly prints "…, and run by civic association. Governed by Temple Council" on V dp-town-134 and
    dp-town-87, and "… by High Temple Council" on V dp-city-136 and dp-city-69. These seats are ruled by priests.
    Towns whose stamp prints the clause: base 76 (every one a secular council), tip 80.
  - The Law & order band falls on Foundations, on the owner's and the players' page alike:
    - V dp-city-134: Adequate → Strained.
    - V dp-city-2, dp-city-35, dp-city-46: Surplus → Adequate.
  - Overview and Defense lose "Moderate day to day; the law is strong." (V dp-city-2, dp-city-46).
- **The twin test:** the same tip record with only the name swapped back to the old name, on tip code, reproduces every
  one of these lines. The cause is the name, not the re-deal. 17 of the 45 twin pairs differ beyond the name; the rest of
  the 17 are voice quotes re-dealt by the power's name (124e U3's class).
- **A DM rename freezes the misread.** `factionRename.js :: applyFactionRenameToSettlement` with the store's own
  `{ storeKind: true }`:
  - a saved "Church Council" stores `ruler: 'priest'`, but a tip-born "Temple Council" stores `ruler: 'council'`;
  - a saved "Ecclesiastical Council" stores `form.order: 'lawful'`, but a tip-born "High Temple Council" stores `'none'`.
  - So a later cure of the reader would not reach towns renamed in the meantime.
- **A unit probe** (`tools/classifiers.mjs`) finds 8 of 13 name classifiers answer differently for a new name than for
  its old one: `rulerKindOfLabel`; `orderOfLabel`; `factionArchetypes.js :: factionArchetype` given a name string
  (Ecclesiastical `government` → High Temple `religious`); `conflicts.js:79` isChurch (Church Council true → Temple
  Council false: the arbitration venue moves); and raw `includes('temple')` in `stressFactions.js:364-367`,
  `narrativeGenerator.js:634-638` (govIsSecular flips), `npcGenerator.js:723-729` and `legacyGenerator.js:151`. The
  last four run at birth, inside the 45 re-dealt towns, so 127-11 accepted their moves as name-keyed draws, which they
  are not.
- `tests/generators/governmentMatchers127.test.js` calls its scan "CLOSED", but it sees only `.includes('church'|'ecclesiast')`.

**F2. STOPPER: the players' page names women by the man's clergy honorific. CONFIRMED.**
- `src/domain/display/publicSafe.js :: toPublicSafe` keeps no `gender` on a public card. Its allowlist is id, name, role,
  title, category, personality, physical, presentation, influence, institution and memberships.
- So `faceHonorifics.js :: honorificOfTitle` gets no sex there and picks the masculine half of a gendered pool.
- U2 turned three neutral pools into gendered pairs:
  - the dean: "Dean" → {Senior Priest, Senior Priestess};
  - the bishop: "Bishop"/"Lord Bishop" → {Chief Priest, Chief Priestess};
  - the priest: mostly "Vicar" → {Priest, Priestess}.
- **Rendered, base against tip, the Institutions tab:**
  - C dp-town-14 Floria Strabo, C dp-town-140 Sohee Lu and C dp-town-1 Sulpicia Severus print "Dean" on both pages at the
    base. At the tip the owner's page prints "Senior Priestess" and the players' page "Senior Priest".
  - V dp-city-2 Walburga Berger prints "Bishop" on both pages at the base. At the tip: "Chief Priestess" and "Chief Priest".
- On my 105 rendered tip pages the owner's and players' honorifics differ for 27 women deans, 7 women bishops and 5 women
  priests (e.g. C dp-village-0: "Connection: Priestess Wilhelmina Huber" against "Connection: Priest Wilhelmina Huber").
- Women holders on C+V: deans 496, bishops 177, priests 140.
- Arm B's "players 26 of 26" judges only the frozen words, never sex. The same drop has older members, none 127's:
  Landlady/Landlord, Merchant Princess/Prince, Abbess/Abbot, Ferry Keeper/Ferryman, Madam/Master, Chief/Headman.

**F3. A title matcher NOT re-pointed: `src/domain/worldPulse/npcAgency.js :: inferRoleArchetype`. CONFIRMED by execution.**
- It seeds every NPC's campaign state through `ensureNpcStates` in the pulse kernel. It reads name, role and title as
  substrings, and the ruler's list holds 'chief' and 'reeve'.
- Base code on base cards against tip code on tip cards, over the 1,755 towns without a renamed government: 1,493 of
  52,333 cards in 937 towns change archetype.
  - Every bishop goes from religious to RULER, 302 cards: "the chief priest" holds 'chief'.
  - Deans go from civic to religious: 840 cards, and 4 more from criminal or labor_resource.
  - Reeves, granary reeves and peat-reeves go from ruler to civic: 346 cards, one of them to criminal.
- The repository's own law in `tests/generators/roleCategory.test.js` ("setting-agnostic role renames are mechanically
  inert", five substring classifiers) was not applied to 127's six forms.
- `domain/hookEscalation.js :: deriveHookOrigin` also reads printed role words. UNVERIFIED whether that moves anything.

**F4. A woman priest is "the priest" and "the priestess" on one page (U2). CONFIRMED rendered.**
- Her card's stored title stays "the priest" (the mint's `titleForHolder`), but her tie rows now say "the priestess"
  (`styledTitleOf` over the new gendered pool).
- 6 of 8 women priests on my rendered tip pages print both. Examples:
  - C dp-village-103: World/Traditions "Zolzaya Ongirad, the priest"; Relationships "the priestess · crushing · the charter master".
  - C dp-village-111: Crisis "Rand al-Hassan, the priest"; Relationships "the priestess · genuine · the fishmonger".
- At the base both read "the priest". U2 declared its 132-village birth move but not this disagreement.

**F5. Saved towns print half old and half new. CONFIRMED rendered.**
- Method: tip code on 60 towns saved at the base (base records), 11 cultures and every size, with the women headmen, both
  sexes of every 127 face and more.
- 37 of the 60 print the same person under the NEW honorific (resolved at read: "Senior Priest X", "Overseer X", "Granary
  Keeper X") and under the OLD stored title ("the dean" …), on the owner's and the players' pages.
- Within ONE card on 3 of them:
  - C dp-town-118: the role row "Senior Priest" over the byline "Adel ibn Battuta, the dean";
  - C dp-city-10: "Chief Priestess" over "Yax Koh, the bishop";
  - C dp-town-108: "Senior Priestess" over "Chandravathi Bhat, the dean".
- At the base these agreed ("Dean"/"the dean"). The TIP names the stored words as a limit, not this mixing.
- Nothing else differs: with every phrase read as one token, the 60 saved towns render line for line as the tip-born
  ones (owner and players). 471 raw lines differ, all of them phrases. 0 crashes.

**F6. The re-point to the GENERAL face key changes answers for the older holder forms. CONFIRMED by execution.**
- Inputs move: on 1,229 cards `faceOfRole(tip)` is not the base role ("the lady" → "the lord", "the chief" → "the
  headman", "the nominal owner" → "the front man", …).
- Answers move:
  - `src/domain/facts/sovereign.js :: sovereignOf` turns false → true at view time for C dp-hamlet-2, whose woman lord is
    printed "the lady" and whose face is "the lord".
  - `rareSecrets.js :: isElder`/`ELDER_OFFICE` now counts the woman headman an elder: false on "the chief", true on
    "the headman". Meanwhile `crisisHolderAdmits` keeps her no head. That is inconsistent, and it breaks "today's answers
    kept".
- The births hide this: 0 births move beyond the phrases.

**F7. The woman headman "the chief": 7 births CONFIRMED (C dp-hamlet-119; V dp-hamlet-10, -105, -2, -52, -67, -79). She is not the only member of her class.**
- A woman boat-headman is printed "the boat-master": 73 cards on C+V. The head-word table
  (`stressInstitutionEffects.js :: HEAD_WORDS` lists 'boat-headman') does not read her form either. V dp-hamlet-1:
  `crisisHolderAdmits({roles: HEAD_WORDS})` gives false, and true under her face.
- In the 8 towns I checked she does not hold the seat. The class is pre-existing (TAIL-TITLES K-C), not 127's.

**F8. The honorific pick is pinned per face across all towns. CONFIRMED.**
- The seed is `${card.id}::${house}`, and a face's card id is one string in every town (npc_midwife, npc_small_hospital,
  npc_parish_church).
- So all 553 midwives on C+V print "Birth-Attendant", and no woman is ever "Midwife", although U2's message says
  "Midwife (a man: Birth-Attendant)". All 28 hospitallers print "Infirmarian", never "Keeper of the Sick".
- At the base every non-culture priest printed "Vicar".
- "Birth-Attendant Klara Bauer" reads oddly before a name. That is for the owner's veto list.

**F9. Two tests that are GREEN on the line are RED at the tip. CONFIRMED by running both files on both trees.**
- `tests/generators/bar8People.test.js:98`, "THE POSITIVE: … the granary reeve's stores are still dealt": expected false
  to be true.
  - The pin reads the printed role, `/granary reeve/`, and was not re-pointed.
  - The secret itself is still dealt: in r2s-famine-town-1 Yong Deng holds it on both trees, printed "the granary
    reeve" at the base and "the granary keeper" at the tip.
- `tests/generators/resolveCrisisCast.test.js:162`: TypeError, cannot read 'id' of undefined.
  - Its healer lookup reads the printed role, and the hospitaller is now "the keeper of the sick".
  - The product's own reader has the same miss: `src/domain/crisis/crisisHooks.js` (lines 371-376, `rosterRoleOf` →
    `card.role` against the slot's
    `holds: /\b(?:healers?|apothecar…|midwi…|hospitallers?|physicians?)\b/`). So a hospitaller can no longer fill the
    plague hook's healer slot. That reader is view-time, not re-pointed, and its effect is UNVERIFIED beyond the test.
- The TIP lists architecture, arm A and B, the walker and U6b's suites, but not these two files.

**F10. The tests' strength.**
- No case was dropped and no matcher loosened. 35 expectations were removed, each replaced by its re-pointed twin.
- Mutants: 15 of 18 were killed by their targeted files (`results/results.jsonl`, one mutant at a time on a scratch
  worktree, the file restored after each).
- Three of U3 (i)'s re-points SURVIVE every test file that imports their module (`results/survivors.jsonl`):
  - M12, `crisisHolderAdmits` back to the printed role: 15 files;
  - M14, `npcRelevanceScore` back to `npc.role`: 19 files;
  - M15, `crisisCast.js`'s defender regex back to `x.role`: 29 files.
  - The reds those runs show are red at the unmutated tip as well: bar8People, generationForkCensus,
    espionageDormancyFence, generatorGoldenMaster and resolveCrisisCast. So those re-points are held only by the births
    proof.
- The TIP's line on old deployed AI functions ("formKindOf returns null") is not the mechanism: see (8).

## THE TEN QUESTIONS

**(1) NOTHING ELSE MOVED. CONFIRMED** (my births: 1,800 per tree, all four workers exit 0; `results/q1-births-diff.json`).
- Born records (the public stamp dropped): **1,107 of 1,800 move**.
  - 1,062 move in the title phrases only.
  - 2 move in a government name only (V dp-town-134, V dp-town-59: a trace id's slug).
  - **43 move beyond the phrases, every one holding a renamed name. 0 move beyond them without one.**
  - 45 towns hold a name, all V.
- Moved leaves that are neither a phrase nor a name, outside those 45 towns: **0**.
- The stamp (publicProse, composed at save): 384 move. 281 move in the Faith tab's words only, 92 in phrases, and 11 more
  that are all among the 45.
- The builder's three numbers stand. But F1 shows the 43 are not only a re-deal.

**(2) THE WORDS.** I read the table (TABLE-127.md) whole, every culture ladder (`cultureOfficeTitles.js`, which prints
nowhere per 127-1) and `FACE_HONORIFICS_BY_CULTURE`.
- I read cold every distinct printed combination on 105 rendered tip pages: 364 of them (2,933 cards, 11 cultures, every
  size, both sexes; `results/coldread-*.txt`).
- Mechanically: 0 doubled words ("the The", "Lord Lord"); 0 lower-case honorifics glued to a name; 0 old words beside a name.
- False of the holder: F2 (sex, on the players' page) and F4 (two tabs).
- From the line, not 127: an Arabic woman headman is "Sheikh"; women are "Imam" and "Purohit"; a woman is "Daimyo".
  "Lord Chancellor" for a woman is that office's own style.
- The woman-headman count of 7 is confirmed (F7). It is not the only member of its class.

**(3) ONE TITLE A PERSON.**
- The arm-B claim breaks on the players' page by sex (F2) and on the owner's page for women priests (F4).
- A cross-surface harness ran on the 60 towns at the tip (`tools/surfaces.jsx`, 72 runs, 0 errors): Foundry's 17
  journal pages, the PDF's text, Tonight, AI grounding, voice bylines, the session screen, search rows.
  - Over 1,791 cards, an old face or old honorific beside a name: **0**.
  - One mismatch, the line's: Foundry and the PDF print "…, the healer" for 3 cards stored "the apothecary".
- Plants: on 12 towns I set a face card's stored title to "the lamp-warden".
  - The edit prints wherever a title prints: Foundry 12 of 12, the PDF on the reeves and peat-reeves, voice bylines.
  - The form and the face printed 0 times.
  - The honorific follows the face, so a DM's title edit sits under "Senior Priest X". That is pre-existing design.

**(4) THE MATCHERS.**
- Re-pointed: 13 sites (the TIP's list plus the presider print).
  - The 127-only key equals the base role on 52,333 of 52,333 cards.
  - `crisisHolderAdmits`: 523,330 checks over 10 holder rows, 0 differ.
  - On births, 0 moves beyond the phrases.
- But the general key moves the older forms (F6).
- NOT re-pointed and silently changed: `rulerKindOfLabel` and `orderOfLabel` (F1) and `inferRoleArchetype` (F3).

**(5) SAVED TOWNS.**
- 0 crashes (60 towns, owner and players).
- Half old and half new: F5.
- A person rename: 39 of 39 work, and the stored title stays "the dean".
- A one-month advance (`timeProgression.js :: advanceTime`): 60 of 60 run, and they equal the tip-born towns once phrases
  are tokens.
- The aliases resolve the OLD name where they read by key. The word readers read the old name natively and misread the
  new (F1).
- Not run: the campaign world pulse.

**(6) THE REGISTERS AND THE TESTS.**
- The only register moved is `presumedThings.widened.register.json` (4 out, 10 in). No golden or fixture file moved.
- The door's `--check` at the tip: fresh 0, stale 0, exit 0.
- I re-ran the hand-banked rows' proofs on my births:
  - the forms: 1,620 cards, 0 exceptions;
  - "High Temple Council": 8 towns, 8 with a church;
  - "Temple Tithes & Rents" prints only through the seam on the row's own key.
- The phone-floor baseline (+1 line on World/NPCs): reasoned, not re-run.
- Two tests green on the line are red at the tip: F9.
- Mutants: F10.

**(7) THE COST. CONFIRMED** (both builds exit 0; `vendorPdfLazy.test.js`'s own walk).
- First paint at the base: 1,211,785 raw / 386,830 gzip-9 / 324,619 Brotli-11. At the tip: 1,212,747 / 387,213 / 325,059.
- **+962 raw** (data +772, engine-core +189, index +1), +383 gzip, +440 Brotli.
- Workers: advanceInterval +1,262; customContentPreview +1,971; generation +1,971; pdfRender +1,458.
- The test's budgets were already exceeded at the base: the line's state.

**(8) THE EDGE FUNCTIONS.** Read only.
- The committed bundles (319d75ac1, 2026-11-19) contain NO seat table at all: 0 hits for formKindOf.
- The old output schema has 4 surfaces and 133 enums. None holds a government name.
- The charter holds no names.
- The old grounding bundle grounds 6 new-named towns exactly like their old-named twins once the name is one token. The
  only difference is the possessive "Notables'" against "Aldermen's".
- So the builder's conclusion is right: nothing rejects a new name. The "form not recognised" mechanism does not exist in
  the deployed code.
- What a user sees in that window: AI prose that names the town's own name as text, and no error.
- A remote birth (engine-generate's old bundle) would write the old names and the old forms: general engine skew.

**(9) UNSAID BY THE MESSAGES.**
- U2 (6621eab35) said "no birth byte moves", corrected later at c39b3d464. It also did not say:
  - Midwife never prints (F8);
  - the players' page sex drop (F2);
  - the priest/priestess disagreement (F4).
- U3 (9d0eb9b1c) did not say: the older forms' answers (F6); the world pulse (F3).
- U6b (bf9ea0064) did not say:
  - the view-time misreads, or that the DM's rename freezes them (F1);
  - the birth-time semantic reads inside the re-deal (F1, the unit probe).
- U6b's claim that "the three AI entries reach only seat/seatTable.js" holds for src, not for what is deployed.

**(10) THE RULINGS.**
- 127-1, 127-4, 127-6, 127-10, 127-12: right. The proofs re-run hold.
- 127-2 Q-F (a) is blind to three things:
  - saved towns, where the U2 honorific moves at read but the stored title does not (F5);
  - the players' page sex drop (F2);
  - the pinned pick (F8).
- 127-3 is right in principle but TOO NARROW: it covered birth matchers, not view-time or pulse-time readers of printed
  words (F3), nor the repo's own five-classifier law.
- 127-5's condition ("one alias table at every door") was right but is not met. Its measure ("30 code lines of
  matchers") missed the regex classifiers.
- 127-7: right on the bundles. The TIP's mechanism line is inexact.
- 127-11 is TOO WIDE: it accepted the 45 towns' moves as name-keyed draws, but part of them is semantic misreading that
  also persists at view time on every new birth (F1).

## WHAT I DID NOT CHECK
- The whole suite (the shards' job).
- The campaign world pulse run end to end. F3 is measured at the classifier, not by an advance.
- A rendered PDF file (I walked its element tree for text).
- Foundry inside Foundry.
- WebKit or any real browser.
- The goldens re-run (no golden file moved).
- The phone-floor baseline re-run.
- A whole-suite census of other tests 127 turns red (F9 was found by the mutant controls; the shards run the rest).
- `deriveHookOrigin`'s effect.
- Towns outside C and V, except where named.

## ADDENDUM (16:40 UTC): THE CHAIR'S 127-13 AND 127-14

The chair's two messages (sent 15:54 and 16:08 UTC) reached me only after this FINAL had been sent at 16:36. These are
their two asks.

**127-13: which of my findings the cure must also answer**
- **The DM's rename (F1).** `facts/powerKind.js:193` writes `ruler: rulerKindOfLabel(at.label)`, and `seat/formVerdicts.js`
  writes `orderOfLabel`. So the stored verdict copies whatever the classifier says.
  - Put the door inside the classifiers, not at their callers.
  - Test it: renaming a NEW-named seat must store `priest` / `lawful`, exactly as its old-named twin does.
- **The guard against a ninth.** It must see regex literals, case-sensitive `includes('Church')` (`conflicts.js:79`), raw
  `includes('temple')` that newly FIRES on "High Temple Council", and `factionArchetype(nameString)`.
  `governmentMatchers127.test.js` today sees only `.includes('church'|'ecclesiast')`.
- **The TITLE twin of the same rule (F3, F9, F6).** These readers take the printed form as if it were the face:
  - `worldPulse/npcAgency.js :: inferRoleArchetype`;
  - `domain/crisis/crisisHooks.js` (371-376, the healer slot);
  - `hookEscalation.js :: deriveHookOrigin`.
  - The two red tests (`bar8People.test.js:98`, `resolveCrisisCast.test.js:162`) must be green at the next tip.
  - The repo's own five-classifier law (`tests/generators/roleCategory.test.js`) should cover 127's six forms.
  - The general `faceOfRole` re-point must not move the older forms' answers: sovereignOf on C dp-hamlet-2, and
    rareSecrets' elder test on the woman headman. Otherwise each must be named.
- **The words table (F8).** The honorific pick is pinned: one card id per face, in every town. Test each pool at its
  pinned index, not over varied seeds. At the pinned index every midwife reads "Birth-Attendant".

**127-14: holes in "owner's and players' pages print the same honorific; the veil not widened; `honorificOfTitle` reads the stored title alone"**
1. **A second caller.** `domain/people/seatKeeper.js:71` also passes `c.gender` to `honorificOfTitle` (the seat keeper's
   honorific). If the cure lives in `cardHonorificOf` alone, this caller stays a hole.
2. **A third reader of sex.** `domain/people/patronage.js:196 :: faceOf` = `styledTitleOf(card.title, card.gender)`, read
   by `dmPowerViewOf` (WhoRunsThisTownPanel, the PDF's view model).
   - Executed: a woman priest is styled "the priestess" there with her sex and "the priest" without it.
   - Today, on the owner's own page, that disagrees with her card's stored "the priest". So the woman priest's title
     must be minted with her sex ("the priestess", a birth move beyond U2's tie rows), or the styling dropped.
3. **The culture pools.** Executed with no sex, as the players' page reads: norse "Gydja" → "Godi", arabic "Emira" →
   "Emir", slavic "Boyarina" → "Boyar", steppe "Khatun" → "Khan", south_asian "Rani" → "Raja", latin "Domina" →
   "Dominus". These are pre-existing, but "every person" includes them.
4. **Saved towns (F5).** A saved town's stored title is the OLD face with no sex in it: "the dean" for a woman.
   - Read alone, it needs a sex-neutral honorific for each old face. Otherwise the saved town falls to the masculine on
     both pages, or keeps F5's new-honorific-over-old-title mix.
   - The words table should name the honorific of each old face.
5. **Not a title.** The PDF prints a "Sex" row from the owner's view model (`NotableNPCs.jsx:196`, `NPCQuickRef.jsx:72`).
   It is not on the players' page.

## DELTA (READER 127 on e0b8bb8fa, 19:27 to 20:00 UTC): DOES NOT STAND

**The tip:** `lane/culture-titles-127-2026-11-30` at e0b8bb8fa7ea21a8936c2e8d44a549ff5334a067. The delta is `git diff 78bb04c47
e0b8bb8fa`, and the line is 08bbea4e7.

**My tools and births:** my own tools (`tools/`, the `*2.mjs` files) on my own births, C 900 + V 900:
- one per plan row, for the line, 78bb04c47 and e0b8bb8fa, born as the page battery births them;
- pages rendered through each tree's own OutputContainer under jsdom, every tab walked;
- the players' page is `projectShareVeil(toPublicSafe(..))`, readOnly, playerView.

### D1. STOPPER, sent 19:43 and ruled by the chair as 127-20: the cure doubles a woman seat holder's office. CONFIRMED rendered.

**The rule.** `src/domain/people/cardPowers.js :: cardHatsOf` drops the office from the seat phrase by a printed-word test,
`lastWordOf(title) === lastWordOf(office)`. That is how "the priest" and the Priestly Guidance's "Elder Priest" print once.
The mint "the priestess" fails that test.

**The page.** On V dp-village-126, on the owner's and the players' page:
- Power, the seat row: "Eadgyth Klein, the priestess and Elder Priest".
- The governance paragraph: "Goldthal is governed by the Priestly Guidance. Eadgyth Klein, the priestess and Elder Priest,
  holds its seat."
- The line and 78bb04c47 both print "Eadgyth Klein, the priest, holds its seat" (rendered on both trees).
- The same town's Institutions tab now reads "Connection: Elder Priest Eadgyth Klein, the priestess". The line read "…, the
  priest". The office honorific ignores sex (`officeTitles.js` 'Priestly Guidance': 'Elder Priest'), and the mint sets it
  beside a woman's title. 127-20's cure of `cardHatsOf` does not reach this line.

**The reach.** 8 births, all V villages: dp-village-126, -127, -148, -16, -31, -49, -51, -70. Each prints the fault in three
lines on both pages, and none holds a renamed name.

**The bound and the guard.**
- The births bound holds on the record (D2) and fails on the page.
- The title guard, `tests/domain/titleKeyDoor127.test.js` (2), is green over this line. The title is bound to a variable
  and compared through a helper.
- The same office-word class is the line's own: "the dean and Lord Warden" in 8 towns and "…and Lord Protector of the
  Faith" in 5. They now read "the senior priestess and Lord Warden" (2) and "…Lord Protector of the Faith" (5).

### D2. The births bound: the builder's figures re-derived on the record. CONFIRMED by execution.

**Born records:**
- The line → e0b8bb8fa:
  - 1,115 move: 1,070 by the phrases only, 2 by a name only.
  - 43 move beyond the phrases, every one holding a renamed name; 0 beyond without one.
- 78bb04c47 → e0b8bb8fa:
  - 157 move: 140 are the priestess mint alone (C 70, V 70, as 127-15 rules).
  - 17 move beyond, all among the 45.

**The stamp** (the prose composed at save), the line → e0b8bb8fa: 392 move.
- 281 are the Faith tab's words and 95 are phrases.
- 16 are other: 8 of the 45, plus D1's 8 villages.

### D3. My findings again (FINAL numbering)

**F1, the government names: CURED. CONFIRMED rendered and by execution.**
- Nine towns, the line's code on its births against e0b8bb8fa on its own. Law & order on both pages is the line's:
  - V dp-city-134 Adequate;
  - V dp-city-2, -35, -46 Surplus.
- "run by civic association" is gone from V dp-town-134, dp-town-87, dp-city-136 and dp-city-69. Stamps printing it: the
  line 76, 78bb04c47 80, e0b8bb8fa 76.
- The twin render (45 towns × {new, old name}): 1 of 45 differs beyond the name (it was 17).
  - That one is V dp-town-41, a watch captain's quote, re-dealt by the name's hash.
  - Under 13 names the quote is dropped by "Council of Notables" and by the neutral "Council of Quills" alike (R24m's
    declared class).
- `classifiers2.mjs`: 60 probes (10 classifiers and `powerCardId`, old against new name, case and suffix): all agree.
- A DM rename with `storeKind`:
  - Temple Council stores `priest` / `none`;
  - High Temple Council stores `priest` / `lawful`;
  - each is its old twin's.

**F2, the players' page by sex: CURED for 127's faces. CONFIRMED by execution and rendered.**
- Owner's against `toPublicSafe` card, `cardHonorificOf`, on 53,538 instituted born cards: 702 differ.
  - Every one is on the builder's named list: innkeeper 335, luxury merchant 259, dairy farmer 95, monarch 12, hedge
    wizard 1.
  - Deans, bishops, priests: 0. The line differs on 1,855.
- Rendered, 105 pages, 2,697 persons: 30 differ.
  - 29 are on the list.
  - 1 is the line's own: V dp-hamlet-2's seat keeper, "Acting Mukhiya" / "Acting Chief". The line printed
    "…/ Acting Headman"; the culture never reaches the players' page.

**F3, `inferRoleArchetype`: CURED.** 0 of 52,332 cards move against the line.

**F4, the woman priest's card against her ties: CURED. CONFIRMED rendered on 8 pages.** C dp-village-111 prints "Rand
al-Hassan, the priestess" and "the priestess · genuine · the fishmonger".

**F5, saved towns: CURED as ruled. CONFIRMED rendered and by execution.**
- 60 title twins, with phrases and the six faces' honorifics folded:
  - 55 equal; no new honorific beside an old title.
  - A saved town prints the old one: C dp-town-118 "Connection: Dean Adel ibn Battuta".
- The other 5 are a saved woman priest: "Priest Wilhelmina Huber" saved, "Priestess" born (C dp-village-0).
- Every saved card, the line's code against e0b8bb8fa's: 1,201 owner-page honorifics move, all in pools 127 re-worded
  (midwife 553, senior abbot 439, priest 147, abbot 62).
- **Among them, 69 saved women priests go "Vicar" → "Priest" and 8 Norse women "Gydja" → "Godi", on both pages. The
  builder names only the 8: the class is 77.**
- The same rule gives a woman's DM-edited title the man's half. In the plants, C dp-town-14's Floria Strabo, a dean edited
  to "the lamp-warden", prints "Senior Priest"; the line printed "Dean".

**F6, older forms moved by the general key: CURED.**
- `sovereignOf` differs in 0 towns (it was C dp-hamlet-2).
- 523,320 crisis-holder checks differ 0 times.
- `cultureTrueFaceOfRole` equals the line's role on 52,332 of 52,332 cards.

**F7, the woman headman and the boat-master:** as at the line, and named.

**F8, the pinned pick: as ruled.**
- 376 face × sex rows: 20 differ, every one a pool 127 re-worded.
- Every face still prints one honorific in every town: 553 midwives "Birth-Attendant"; 28 hospitallers "Infirmarian".
- Untabled faces print as at the line.

**F9, the two reds: GREEN.** `bar8People.test.js` and `resolveCrisisCast.test.js` at e0b8bb8fa: 22 of 22.

**Q3, surfaces at e0b8bb8fa** (60 towns + 12 DM plants):
- 1,791 cards: old title or old honorific beside a name 0.
- Plants: the edit prints on every surface that prints titles; form 0, face 0.

### D4. The mutants and the guards (each alone on a worktree at e0b8bb8fa, its files run, the file restored)

**Killed:**
| Mutant | What it changes | Killed by |
|---|---|---|
| M12 | the crisis holder (`stressInstitutionEffects.js:613`) reads `c.role` | the guard and the crisis-holder test |
| M14 | the relevance score (`npcStructure.js:514`) reads `npc.role` | the guard only |
| M15 | the defender test (`crisisCast.js:941`) reads `x.role` | the guard only |
| MH | the healer slot (`crisisHooks.js:376`) without the door | `resolveCrisisCast` and the guard |
| GC0 | a ninth classifier as `power.name.includes('Temple')` | the classifier guard |
| GG0 | `cardDoor.js` reads `c.gender` | both gender tests |

**SURVIVE:**
- **GC1**, a ninth classifier `/temple/i.test(governing)` in `governanceAccount.js :: governanceAccountOf`.
  - `governing` is `text(chain.power?.name)`, and the guard's name pattern has no `?.`.
  - `power?.name` and its kind appear on 20 lines in 17 files of src.
- **GC2**, the line 127-19 cured (`rulingStructure.js:588`) with its door removed.
  - 6 files, 21 tests, all green.
  - 14 births print that line.
  - The twin page swaps the name after birth, so it cannot see a birth rule.
- **GG1**, `seatKeeper.js` reading `c.gender` through a variable.
  - 7 files, 42 tests, all green.
  - The gender guard reads only the call's text, and the sex grid judges `cardHonorificOf` alone.

### D5. The re-pointed pins

None of the pins is weakened. Each one keeps its assertion against a re-measured value, a stored title, or a word the
chair ruled.

**Re-measured or re-picked:**
- `dossierPhoneFloorAllViews`: 176→180 and 36→40, proved against the line's same seed.
- `tailTies4Batch2`: re-picked from city-20 to city-26, a renamed government's re-deal.

**Fixtures that gained the stored title the door reads:** the abbess, the lady and the reeve "the overseer".

**Ruled words:**
- `sessionMode` and `templeTithes`: "house of worship".
- `faceHonorifics.test`: the titleless woman priest is "Priest" (127-15).

**Finders through the same door as the product:** `bar8People` and `resolveCrisisCast`. MH shows the latter still kills
the product's door.

**Two to name:**
- `goalSentencesOnceInTown` hashes goals after mapping 127's words back (`pre127`), so it no longer checks 127's own words.
- `governmentMatchers127` lost its exact per-file "closed set" for a guard with the holes in D4.

**Registers:**
- factLayers: 15 lines one to one, banked 453 to 453, read by hand.
- Lighting re-measured: +19 files, +7 parked.

### NOT CHECKED in the delta

- The whole suite (the shards').
- First paint (+992 B claimed).
- Edge functions.
- A cold read of new words beyond the 8 pages of women priests and the 8 villages.
- C/V births beyond the two corpora.
