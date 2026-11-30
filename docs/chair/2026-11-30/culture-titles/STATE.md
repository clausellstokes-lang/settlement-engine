# CULTURE-TITLES 2 (the resuming seat, thirteenth chair session_01FbPLbfwr9Z4QGmaBvzwqyi): STATE at 08:05 UTC on 2026-11-30 (`date -u`)

**Now.** The baseline render (`size-run.sh <scratch> 2`) is RUNNING in the background, started 07:58 UTC; 1,052 of 3,600 rows at 08:04. Its output is in the session scratchpad (not in git). Next: `census-analyze.mjs <run> <samples>` into `CENSUS-TABLES.txt` and `CENSUS-SAMPLES.txt`, the false-hit read, the neutral table, the plan of the red test, then the message `127 TABLE <sha>` and WAIT. Nothing in `src/` or `tests/` changed. CONFIRMED.

**Built (docs only).** `tools/census-analyze.mjs` extended: players' page by culture; the record fields that hold each word (the render files' attribution); a samples file (ten owner's lines a word, three players'). Ran on a partial corpus of 355 C towns (exit 0). UNVERIFIED over the full corpora.

**SURPRISE, sent to the chair at about 08:03 UTC:** the TITLES-1 to 3 culture office ladders (`cultureOfficeTitles.js`) print nowhere. `officeTitleIn` has no caller, and `git log --all -S "officeTitleIn("` over src/generators and src/domain finds no commit on any ref. The leader's role is born from `officeTitles.js :: OFFICE_TITLES` alone (`castPowers.js:436`). 0 hits for 17 ladder words in ~1,000 rendered small towns. CONFIRMED. Asked: does 127 stay neutral fallbacks only (proposed), or take "U12"?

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
