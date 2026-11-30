# CULTURE-TITLES 2: STATE at 11:47 UTC on 2026-11-30 (`date -u`). BUILDING 127 PROPER under the chair's ruling 127-2 (10:16 UTC)

## LANDED AND PUSHED (CONFIRMED: each red first, each mutant run and red, each pin re-pointed by meaning and named)
- **U1, the red tests** (75a2b3356, 394022c68). Arm A: `tests/data/cultureTrueFallbacks.test.js`. Arm B: `tests/components/cultureTrueGrid.{owner,players}.test.jsx` plus `.shared.mjs`. The frozen words: `tests/helpers/cultureTrueWords.js`.
  - Arm A was red at its base: 14 assertions.
  - Arm B was red on the owner's page in 24/24 towns, and on the players' page in 16 towns plus 1 warm-up flake (since fixed).
- **U2, the honorific pools** (6621eab35). 0 births. The mutant ("Vicar" restored) reds arm A (1).
- **U5, the house-name seam** (89d87abda; its phone-floor pin is 09eb932d5).
  - 199 births, all NPC goal text.
  - Two words differ from the ruling, forced by the collision guard: "Lord's overseer" and "Monastic house".
- **U6a, the income seam** (464e608a4). 0 births, 4 print sites.

## BUILT, NOT COMMITTED, waiting on a ruling
- **U4, the Faith tab.** `faithReading.js` and `registeredWords.js`, plus 8 re-pointed pins and a new spare test. Green except the presumed-things register: 4 stale rows and 3 fresh re-worded lines, which the door will not bank. A by-hand bank was asked of the chair at about 11:15.

## STOPPED / ASKED
- **U3, the mint forms (Q-F): STOP.**
  - 984 births move, as predicted, but 551 towns move BEYOND the phrase.
  - Cause: birth matchers read `card.role` ("priest" scores +10 in `npcStructure.js:517`; `crisisCast.js`; `roleCategory.js`).
  - The patch is in the scratchpad (`u3-mintforms.patch`). Options a1–c were sent; I recommend a1.
- **U6b, the government names.** They print in 526 line shapes in 45 towns. I recommend a key rename at birth with aliases (g1). Sent at 11:45.

## NEXT
Arm B on the current tree (running). The chair's three rulings. Then: goldens named, first paint against b340f50a0, `TIP? 127 <sha>`.

---

# (the predecessor's STATE, kept below as written)

# CULTURE-TITLES, point 127: STATE at the stop (06:51 UTC on 2026-11-30, read from `date -u`)

**The stop.** The twelfth chair (session_01ACmDYYKmPYRrgSezWjBisz) ordered "STOP AND RECORD" because the owner is moving the program to another account. I stopped the baseline render at 06:51 UTC, partway through. Nothing in `src/` or `tests/` has been changed.

**Branch.** `lane/culture-titles-127-2026-11-30`, cut from `lane/join-2026-11-14` at b340f50a0 (CONFIRMED: `git merge-base --is-ancestor`).

## BUILT AND PROVEN
- Nothing has been built. CONFIRMED.

## BUILT, NOT PROVEN
- **The census tools**, committed at b53e41692 and pushed (CONFIRMED: the push printed the new remote branch).
  - They are in `docs/chair/2026-11-30/culture-titles/tools/`, copied from the cold-read pilot's tools (`lane/cold-read-pilot-2026-11-30`).
  - `size.vocab.mjs` has a widened word list.
  - The census's own reader is new: `census-analyze.mjs` and `census.words.mjs`.
  - The reader ran correctly on a first slice of 190 towns (UNVERIFIED over the full corpora).
- **Run it as:** `sh docs/chair/2026-11-30/culture-titles/tools/size-run.sh <out> 2`, about 80 minutes on 4 cores, then `node docs/chair/2026-11-30/culture-titles/tools/census-analyze.mjs <out>`.
- **Lost at the stop.** The stopped run's output (2,151 of 3,600 jsonl rows) sat in the session scratchpad. It is not in git and will not survive the container.

## HALF-DONE: THE NEXT STEP
1. **Step 1 of the brief, the census.** Re-run the baseline render to the end, then run `census-analyze.mjs` into `CENSUS-TABLES.txt`.
   - Then add, for each word, its source `file :: key` from the source map below.
   - Then send the census and the neutral table (step 2) to the chair. **Nothing is built before the chair rules.**
2. **On the first 190 C towns** (UNVERIFIED, a partial slice), the owner's page printed:
   - "parish": 92.1% of towns.
   - "church": 93.2%, almost all from the Faith tab (`faithReading.js`).
   - "Reeve": 8.4%.
   - A Christian building, the word "church" or an English civic office: 94.2% (players' page 25.8%).
   - "Mass": its 1.1% was "Mass Migration", a false hit; the regex has since been corrected.

## THE SOURCE MAP (CONFIRMED by reading the code; counts not yet taken)
1. **Clergy honorifics (display only: no birth byte moves).** `src/data/faceHonorifics.js :: FACE_HONORIFICS`, the culture-blind registry:
   - "the priest": Pastor, Father/Mother, Vicar, Reverend.
   - "the abbot": Abbot/Abbess, Father Abbot/Mother Abbess.
   - "the senior abbot": Lord Abbot/Lady Abbess.
   - "the bishop": Bishop, Lord Bishop.
   - "the dean": Dean.
   - "the hospitaller": Brother/Sister Hospitaller.
   - "the almoner": Almoner.
   - "the elder priest": Father/Mother.
   - "the foundling-mother": Mother.
   - It is read by `domain/people/cardDoor.js :: cardHonorificOf` and by `domain/people/seatKeeper.js :: keeperHonorificOf`. The culture pools (`FACE_HONORIFICS_BY_CULTURE`) stand untouched.
2. **Civic and English offices (generator: written to the card's `role`, so births move).** `src/data/officeTitles.js :: OFFICE_TITLES / CIVIC_OFFICE_BY_SIZE`:
   - Reeve, Mayor, Lord Mayor, Alderman, Lord Alderman.
   - Two words from other nations: Burgomaster, Lord Burgomaster (Dutch/German) and Doge (Venetian).
   - Honorifics in `faceHonorifics.js`: "the reeve", "the mayor" (Mayor, Lord Mayor), "the lord's appointee" (Bailiff), "the eldest householder" and "the midwife" (Goodman/Goodwife), "the doge".
   - NPC roles in `generators/people/poolMap.js` and `data/npcData.js` ('Mayor', 'Alderman', 'Reeve', 'Abbot/Abbess'). These are role KEYS that the matchers read: `domain/roles/roleClass.js`, `faithReading.js :: CLERIC_RANKS`.
3. **Buildings, by catalogue name.** These names are KEYS with about 158 matchers, so a rename was refused (ODQ §934.13: a display seam, not a schema split).
   - The seam: `src/domain/display/institutionDisplayName.js :: INSTITUTION_DISPLAY_NAMES`. It already maps "Parish church" to "House of worship".
   - Not yet mapped: 'Cathedral (10,000+ only)' (shown as "Cathedral"), 'Great cathedral', 'Monastery or friary'.
4. **Buildings in prose.**
   - `src/domain/dossier/faithReading.js` (display), which prints "parish church", "cathedral", "church", "chapel", "No church building…" and `FAITH_YOURS_LINE`.
   - `src/data/institutionServices.js` ("Every parish served.", "said by the parish priest", the service keys "Church/Temple").
   - `src/data/institutionDescVariants.js` and the `desc` fields of `src/data/institutionalCatalog.js` ("Bishop's seat", "church endowment", "Hallowed ground about the church", "ecclesiastical courts"). These are stored with the record, so births move.
5. **Government and income NAMES (keys).**
   - Governments: 'Elected Reeve', 'Church Council', 'Ecclesiastical Council', 'Council of Aldermen' (`rulingStructure.js`, `cultureOfficeTitles.js :: GOVERNMENT_FAMILY`, `seatTable.js`).
   - Income rows: 'Church Tithes' and 'Church Tithes & Rents' (`economicState.js`; matched in `treasury.js`, `crisisDependence.js`, `safetyLineTruth.js`).
   - A cure for these would be a display seam like (3). This is for the chair to rule.

## THE NEUTRAL-WORD TABLE: AWAITING THE CHAIR'S RULING (not built)
**My leaning (not yet a proposal).**
- **What to replace.** The Christian-only words: Vicar, Pastor, Reverend, Father/Mother as clergy, Abbot/Abbess, Lord Abbot, Bishop, Dean, Hospitaller, parish, cathedral, chapel, friary, abbey, church.
- **What they become.** priest/priestess, high priest, temple, great temple, house of worship (the owner's own label in §934.13), shrine.
- **What to keep, as cross-faith English.** monastery, monk, nun, priest, temple, shrine, elder. Each is listed for the chair to rule.
- **Civic words to propose replacing.** Reeve, Alderman, Bailiff, Lord Mayor, Goodman/Goodwife, Burgomaster, Doge. Mayor is borderline; the chair rules it.
- **The matching culture.** No one of the eleven cultures (`worldFactOptions.js :: CULTURES`) is Christian or English. So the red test would match none of them, unless the chair rules that germanic takes the Old English Reeve and Alderman.
- **The red test planned.** Two arms:
  - a pure scan of the fallback tables, which reds the moment one fallback is restored (the mutant);
  - a rendered grid of the corpora, one leaking town per culture, owner's and players' page.

## OPEN QUESTIONS TO THE CHAIR
1. Is the word "church" itself in scope? The pilot excluded it, but it prints in about 93% of towns.
2. Is stored prose in scope (descriptions, service lines)? It moves births; the display seams do not.
3. Are the government and income names (keys) in scope, through a display seam?
4. Mayor, monastery, monk and nun: keep or replace?
5. Burgomaster and Doge, from other nations: are they in point 127?

## RULINGS I WORK UNDER
- The brief: the census first; then the neutral table, sent to the chair BEFORE any build; the culture rows untouched; red-first plus a mutant; births and pages measured; goldens are the owner's to sign. No pull request; plain pushes only.
- CT3/CT4: the faith row is "today's title".
- ODQ §934.13: a building keeps its key, and a display seam prints the label.
