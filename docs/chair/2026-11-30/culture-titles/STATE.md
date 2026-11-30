# CULTURE-TITLES 2: STATE at 14:28 UTC on 2026-11-30 (`date -u`). BUILDING 127 PROPER (rulings 127-2 to 127-8)

Every ruling, verbatim: RULINGS-127.md (beside this file).

## LANDED AND PUSHED (CONFIRMED: red first, mutant run red, pins re-pointed by meaning and named)
- **U1**, arm A and arm B (75a2b3356, 394022c68), plus arm B's shrink-only allowances (103b52dc8): 17 entries; 127b 1, 127c 16.
- **U2**, the honorific pools (6621eab35). NOT display only: 132 villages move, every moved line a woman priest's tie row "the priest" -> "the priestess". Its pin was red since U2; re-pointed and declared at c39b3d464.
- **U4**, the Faith tab (c53514eec). The register was moved by hand under 127-4: 4 out, 3 in.
- **U5**, the house-name seam (89d87abda; its phone-floor pin 09eb932d5). 199 births.
- **U6a**, the income seam (464e608a4). Its walker row was banked by hand under 127-6 (5f9cb40e0): the widened register is 4 out and 4 in against b340f50a0.
- **U3 (i)**, the birth matchers read the face key (9d0eb9b1c, 69cbc5d42; and the tie draw's key, 1058b9c47). 12 sites. With the forms unchanged, births are byte-equal 1,800/1,800.
- **U3 (ii)**, the six forms (e1c7c5ddc). 984 births move, 0 towns beyond the phrases. 127-8's diagnosis (`clergy`) was MINE and wrong (it was the tie key); the chair has been told.

## LANDED SINCE 13:35
- **127-10:** the three forms banked on their proof (4bb7f2588): 1,620 cards, 0 exceptions. The walker went green then.
- **U6b (k1), 127-11 (bf9ea0064):** births move exactly the 45 towns holding a name, 1,755 byte-equal; receipts coherent 45/45; doors and matchers tested with mutants; 14 pins re-pointed; edge src test.

## HELD, waiting on the chair
- **"High Temple Council"** is a fresh walker hit in 3 files (asked at about 14:15; I recommend b1, bank on proof: 8/8 towns printing it hold a church). The walker's arm 1 is RED until ruled.

## NEXT
MERGE the line at 08bbea4e7 (a plain merge; registers by their doors as the sum of both sides). Meet 124b's walker `tests/architecture/powerKindNameReads.test.js` (my name reads go through the stored kind, or are listed by its door). Re-take births against 08bbea4e7's own with the canonical diffs. Run arm B on the voices' bylines and `tests/architecture` whole. Then: ask the chair for the line's hash and merge it; arm B walks the voices' quotes; first paint at the tip against 1,205,770 B; goldens named; `TIP? 127 <sha>`.

## LESSONS (by the chair's order)
- 127-10: the presumed-things door's `--check` (`node scripts/presumed-things-door.mjs --check`) runs at EVERY unit that adds a literal of three words or more. U3 added four fresh hits unseen, because I had not run it.
- U2: run the slice of every test that imports the changed module's exports, not only the tests naming its file. styledTitleOnRows sat red from U2 until U3's slice found it.

## MEASURED
- First paint at b340f50a0: 1,205,770 B raw (my BFS over dist, which is `vendorPdfLazy.test.js`'s own; tool `closure.mjs` in the scratchpad).
- Births holding a woman headman, "the chief" (127-8, named, not built): 7 (C 1 hamlet, V 6 hamlets).
- Pre-existing reds at b340f50a0 (not mine): goldens, pinned corpora, hookThemeDraws, institutionBudgetPromise, proseComposed, the lighting census, dossierProseManifest, safetyReaderBytes.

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
