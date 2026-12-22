# NAMES WIRE 4: STATE

Lane `lane/names-wire-4-2026-12-22`, cut from `cb1d721e76`. The towns for the owner: `TOWNS.md`.

## BUILT

- 9c484cedf4: the merge of adcbca2936. Four clashes, both sides stand; the three tests hold the names the merged tree prints.
- 43ce3b3582, (a) (b) (c): the East-Asian-inspired row, `chinese` a half, `japanese` and `korean` a quarter each. Family name
  first; a later mention prints the whole name; both halves of the town's name from its people; well known real places refused.
- 4d2303f3ab: two faults of the merge. The name's die gave nothing in an African-inspired town; a West-African-inspired steading
  could take a refused real place's name. A founded steading keeps to one people's halves.
- 584521a160, (d): the steppe row, `mongol` seven in ten (every Mongol town keeps its names), `turkic` three in ten.
- e1b5d45cae and 8a3083be70, the chair's word of 06:21 UTC: the Celtic row, `gaelic` four in five, `brittonic` one in five, a town one people
  throughout. Before it, 200 of 200 forged towns held both.
- (e): `peopleOfTown(row, birth)` and its `rowOfTown`, GOVERNMENT 4's, letter for letter.
- (f): a saved settlement keeps its names (a case in nameRowsEastAsian); the die and the check read the town's people (a case
  for the East-Asian-inspired and one for the Turkic).
- (g): TOWNS.md, twelve East-Asian-inspired towns, six steppe, six Welsh and three Gaelic.
- Names counted: Chinese 115 men, 83 women, 156 family names; Japanese 263, 219, 103; Korean 65, 78, 72; Turkic 62 men, 31
  women, 21 tribes, 24 first and 12 second halves; Welsh 72 men, 57 women, 35 first and 42 second halves. No name was untagged.

- The chair's word of 07:23 UTC, two points. The four English by-names leave both Welsh lists, nothing in their place; no other
  people's own-language list holds one. No father or mother bears the person's own name, in every row that names a parent, at the
  making and in what the editor offers; also no founder's house of the Slavic-inspired row ("Todor Todorovic"), which prints alike.
  Only a name that met its own parent is drawn again; no other moves. One case a row: `noOwnParent.test.js`.

## FOR THE JOIN

- `peopleOfTown` answers null for a row with no blocks. So the highland row gives null, not 'highland', and the
  Mesoamerican-inspired row gives null too: its people come from `mesoamericanBlockOf(birth)`, 'nahua', 'maya' or 'day' (the
  day-name block, Zapotec names). The titles of those peoples do not wake until GOVERNMENT 4's reader asks for them.
- EVERY Celtic-inspired town's people and name are new for a new forge, the Gaelic ones too (the pools are smaller).

## FOR STRIKING

- The Norse mark "inn ungi" (the Young, N-26 point 6 (a)) is drawn no more: it stood only on a man whose father bore his own name.
  A stored one still reads.
- The shares: Chinese 1/2, Japanese 1/4, Korean 1/4; Mongol 7/10, Turkic 3/10; Gaelic 4/5, Welsh 1/5.
- A Turkic person: three in ten the one name alone, else a tribe; a noble and a ruler their house's tribe.
- A Welsh person's father is any of the 72 Welsh men (was 12): twelve fathers were too few for a whole town. A Welsh lord or
  ruler bears "ap" or "ferch"; there is no Welsh house name in the lists.
- Held out of the Turkic file by the pools' rules. One famous person's own, or a throne name: Bumin, Istemi, Tonyukuk, Ilterish,
  Kapgan, Kultegin, Seljuk, Alparslan, Kalawun. Of both sexes: Kutlug, kept for the women. A people or a state: Karluk, Turgesh,
  Kimek, Pecheneg.
- 23 more real places refused in Turkic (each named in the file's own evidence), and "Tashtash".
- The Welsh first halves past the nine tagged ones: Blaen, Bryn, Carn, Cwm, Coed, Cil, Cas, Dinas, Din, Dol, Ffynnon, Glan,
  Pentre, Rhyd, Rhaeadr, Tref, Ty, Croes, Mynydd, Nant, Pant, Rhos, Llyn, Pwll, Traeth, Maen. Source: the encyclopaedia's
  articles "Welsh toponymy" and "List of elements in place names in the British Isles", the meanings read word for word. For Croes,
  Mynydd, Nant, Pant, Rhos, Llyn, Pwll, Traeth and Maen the example towns were read in a summary, not in the page's own text.
  Betws and Merthyr stay out (a chapel, a martyr). The well known real places refused in Chinese, Japanese, Korean and Welsh are
  this seat's own list, from general knowledge, with no source beside each.

## SEEN, NOT BUILT

- 31 Turkic women are few for a city: given names repeat there, whole names do not. Nothing was filled from memory.
- "Genji" (Japanese) and "Manchu" (Chinese) are marked INVENTED in PEOPLES.tsv and still stand in `namingData.js`.
- A pair can make a famous person's whole name ("Zhou Enlai"). Other rows refuse such pairs; no list was ordered here.
- A stored name of the older order reads as before, but about 1.4 in 100 of the possible old pairs ("Li Yang") are also a name in
  the new order and are read so. The stored name itself never changes.
- A Mongol town's name still uses the culture's list as it stood, which holds some Turkic-tagged halves.
- The old card editor's pools (`domain/edit/pools.js`) pair any given name with any family name, given name first.

## SIGNED BY THE SEAT (the owner's word of 19:28:49 UTC on 2026-12-20; no test deleted, skipped or loosened)

- 1dae2e0275 namesOffered; 7074875694 nameParts; 192a80bdcb townNameJoin; 6977c423b3 nameRowsSteppe; 1ebeda5337 nameRowsCeltic,
  namesOwnLanguage, townNameJoin.
- The word of 07:23 UTC: nameRowsNorse and namesOwnLanguage (the Norse mark's cases now hold that no one bears it; the Welsh by-names
  23 and 12 to 19 and 8, by exactly the four).
- e29b86229a (East-Asian-inspired towns by name): dailyLifeMagicPractitioner, crisisStandInWords, crisisHooks,
  tailDisplayCivicBatch3, bar3PeopleTies (one row), holderTitleForms (two rows), boundCardLines (a witness added).
- 984db56731 (Celtic-inspired towns by name): crisisHooks, crisisStandInWords, bar4PeopleKinds.

## RED, NOT SORTED

- tests/store: personRenameAiCopy, personRenameAiCopyHomes, personRenameAiCopyServerBar, personRenameGrid, personRenameGuard,
  personRenameGuardWide, personRenameHeldForms; tests/domain/personRenameReachesSentences. Their people ("Fang Sun", "Masao Deng",
  "Rong Xu") are not born at the merge 9c484cedf4 either: no town holds two people of one whole name any more. They need their towns
  as saved, as `savedBeforeGreekCity15` does it.
- bar2PeopleTies (3), bar3PeopleTies (10), holderTitleForms (2), councilSeatsOfTheKind (3), tailTies3Batch1 (2): people of older
  births; their rows of my cultures are re-aimed where the premise still stands.
- tieReserveHead (5), titleKeyDoor127 (2), storedTitleHonorific127 (2), traditionDescription (2), personAttributeSecret (1),
  dossierLabelCase (1), pdfCureIncomeMixServed (4), lint/boundCardLinesReaders (1): not about names.
- bar4SafetyKinds (1): a Greek-inspired town by its older name (Evangeopolis, born Eudion now); no Greek row was touched.
- generators/generationForkCensus (4 of 7; run alone at 0b74087d95, twenty minutes): A3e and A4 declare a corpus of 63 rows and read
  147, the 84 rows CULTURES WIRE 1 added; A1 reads a stored reference town; A6 counts 187 outside hash calls where 56 are declared.
- people/oneWordNameTaken (1): its exempt Latin pair Julia Laeva is not born in names2-one-5 now, one pair where two are pinned; red
  before the steppe and Celtic rows, and no Latin row was touched.
- The dist checks (one build at e29b86229a): 14 files of tests/build red, among them the worker's size, 3,324,004 bytes over a
  ceiling of 2,579,708 (the new lists are a small part), and 61 domain-to-generators edges where 5 are allowed (none is mine).

## NOT RUN

- The whole suite; the stored reference towns are not recorded again.

## RESUME PLAN

Everything on the page is built. A successor has only the chair's answers to the points above.
