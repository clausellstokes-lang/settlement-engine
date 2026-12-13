# NAME FORMS MEASURE 1: the report

A reader seat of the nineteenth chair (COMMON point 13). It changes no source and no test. Base:
`lane/cultures-measure-2-2026-12-13` at `557ffc64f225`, which holds the product's source as the South Asian lane's base
`3226c343ad57` has it. Subject: the owner's word of 2026-12-13 on how a person is named, and the chair's N-12 point 6.
Every figure names the tool that took it; the tools are in `tools/` beside this file and the appendix says how they ran.
Times are from `date -u`.

## THE ONE TABLE

| row | what this seat found | what it proposes |
|---|---|---|
| (1) THE PRODUCT TODAY | One writer of a person's name at birth (`pickFirst`), one stored string "Given Second". The second name reads nothing of the person. No kin field: the only kin is a tie of kind 'family' whose prose names the relation after both names exist. A whole name drawn twice in one town is printed with a bracket qualifier or, on a veiled card, "the Elder"/"the Younger" by birth order. See (1). | The forms keyed by culture; the kin lines read the names; the epithet of a stranger leaves. See (5). |
| (2) and (3): GERMANIC | Its list is today's commonest German surnames in their modern order, trades 45% of people, handed out without regard to trade; four rank words and four ornamental names of a later age. The owner's picture is RIGHT here on trades and the son's name ("Schmitz"), WRONG on a lord's name for commoners; the chair's "place and parent the largest kinds" is England's, not this culture's. | Eight forms: own or inherited trade, father's name, origin in "-er", dwelling, nickname, "von" + seat for the noble, a number for the sovereign alone, the office's name for the lord's servant; "-in" for women in the small tiers; "the Younger" in plain English. About 70 trade names to author; seats and origins by rule from the culture's own town halves. |
| (2) and (3): NORSE | Every entry a son's form; every woman bears one; five common words and five garbles. Nothing implies nobility: the title does. The chair's rule (4) fails: no numbers in the age. | The father's name with "-son" or "-dottir" by rule from the given names; bynames in plain English; the ruler by a byname; "the Young". |
| (2) and (3): CELTIC | Irish and Scottish names of a later age; four in ten lost their O' or Mac; a quarter Anglo-Norman or Lowland; no Welsh. In this world a kindred's name was borne by all its kin, rich and poor. | "mac", "ní", "ap", "ferch"; kindred names; the trade kindreds (MacGowan, the smith's son); a great kindred for the noble AND for the lord's poorer kin, an exception for the chair to rule. |
| (2) and (3): SLAVIC | Today's commonest Russian surnames and a South Slavic block, all in the man's form for women; a dynasty. Smithson is exactly "Kuznetsov". | "-ov"/"-ova" from the father, his nickname or trade; "-sky" for the noble; the ruler by "-ovich"; one block a town; a block tag on every given name. |
| (2) and (3): LATIN | Cognomina for everyone, three in ten a famous Roman; the men's "given" list mixes praenomina, nomina and cognomina; every woman a man's form. In this world the freedman bore his patron's family name and the new citizens of 212 the emperor's. | Praenomen and nomen for the citizen, "Aurelius"/"Flavius" for anyone, one name and "son of" for the humble, three names of a great gens for the noble; women's feminine nomen and cognomen. |
| (2) and (3): GREEK | 86.8% of people bear a great or imperial Byzantine house's name; every woman a man's form. | "son of", "daughter of", "of <city>", a trade byname; today's houses become the noble pool alone, with their feminine forms. |
| (2) and (3): ARABIC, STEPPE, EAST ASIAN, SOUTH ASIAN, MESOAMERICAN | ANOTHER READER'S (the chair, about 06:19 UTC): NAME FORMS MEASURE 2 (Arabic, Steppe) and 3 (East Asian, South Asian, Mesoamerican); today's lists are read by kind in (1d) | another reader's |
| (4) | The forms replace the surname cures; the slur, the given names and the town halves go on as ruled; the East Asian order is due with the stored parts; a title prints before the whole name, a number only after a sovereign's given name; a blended person takes one culture. | See (4). |
| (5) | Seven units, NF-1 to NF-7, each red first; NF-2's stored parts are the owner's to grant; the goldens that move are named. | See (5). |

## (1) THE PRODUCT TODAY

### (1a) THE WRITERS AND THE STORED SHAPE

- **At birth, one writer.** `src/generators/npcGenerator.js:229-241 :: pickFirst(culture, gender, withSurname, tier)`
  draws a given name from the culture's list for the person's sex, then a second name from the first part of the
  culture's ONE list of second names (`surnames`): the share by tier is thorp 0.12, hamlet 0.2, village 0.35, town 0.6,
  city 0.8, metropolis 1, never fewer than three (`:237-239`). It returns ONE STRING, `"${firstName} ${surname}"`
  (`:240`). Its two callers: `generateSingleNPC` (`npcGenerator.js:93`, every card of the cast) and the crisis cast's
  temporary person (`src/generators/steps/resolveCrisisCast.js:88`). The second name reads nothing of the person: not
  the trade, the parent, the home, the house served, nor the sex (the list is one list for both sexes).
- **The blend.** `resolveNameCulture` (`npcGenerator.js:220-225`) draws a culture at random for a 'mixed' town, and
  `pickFirst` draws it twice, once for each half (`:230-231`). Measured (`nf-read.mjs` over 30 blended births, 851
  people): 749 (88%) bear a given name and a second name of no common culture.
- **At the town's end, one more writer of the stored string.** `src/generators/npcDisplayNames.js ::
  disambiguateNPCDisplayNames`, called at the end of the people's seam (`src/generators/people/representatives.js:575`,
  "a name shared by two cards takes a role qualifier, never a second draw"), appends to the stored name a bracketed
  title ("Anuradha Basu (the tavern keeper)") where two cards drew one whole name, with Roman ordinals where they also
  share a role; a VEILED card takes instead an age epithet by BIRTH ORDER, "the Elder", "the Younger", "the Eldest",
  then "the Younger II" and on (`npcDisplayNames.js:9-27`, FIX-PUBLIC-VEIL, the owner's to veto). So "the Younger"
  prints today, on a stranger's namesake, with no parent behind it.
- **The stored shape.** `npcs[].name`, one string; no given name, family name, parent or house of the name is stored
  apart. A card holds no age (the writer's own note, `npcDisplayNames.js:57-59`).
- (The other writers, the editor's and any rename, are listed in (1b).)

### (1b) EVERY READER THAT TAKES A NAME APART

A census of `src/` made for this seat by a helper of its own (read-only); its report is a claim save the lines this seat
read itself, marked READ. Legend: ONE (a one-word name), THREE (three words or more), FIRST (the family part first),
SUFFIX ("the Younger", a number, "son of X").

THE OTHER WRITERS.
- `src/generators/npcDisplayNames.js:50-101`, over every roster (`npcGenerator.js:1296`, `people/representatives.js:576`),
  and `src/generators/people/castPowers.js:357-366` for the faces minted late: the qualifier and the veiled card's age
  epithet of (1a). READ.
- `src/domain/worldPulse/successorNpc.js:13-17, 34`: an ousted card's successor is named with ONE WORD from a fixed list
  of 27 ("Aldric", "Bryn", "Cora" ...), of no culture and no sex. READ. So one-word names exist today.
- `src/domain/npc/npcOps.js:202-209` (`instantNpc`: given and surname, a given name alone, or "Anon"; only tests call
  it); `src/domain/edit/pools.js:217-226` (every given name with every surname; no field uses it yet);
  `src/domain/events/mutateEntities.js:452-460` (a founder card is "The {house} Founder"); the editor's add and assign
  (`mutateHelpers.js:191-194`); the owner's rename (`src/store/settlementRenameHelpers.js:516`).
- `historyGenerator.js:225-226` and `history/historyEventStrands.js:155-156` hold `{family_name}` lists that no template
  reads: dead. No founder, heir, ancestor or figure of history is a named person. Nothing reads a house from a surname.

THE READERS THAT TAKE A NAME APART.
- `src/data/people/personMention.js:171-184 :: laterMentionWords` (READ): a later mention in a sentence prints the LAST
  word as the surname, else the FIRST as the given name. It breaks on FIRST (the two swap), on SUFFIX (prints "Younger",
  "II", or the father's name out of "son of X"; today already "Ahmed" out of "ibn Ahmed" and "Younger" out of a veiled
  epithet), on THREE (a middle word is lost), and repeats a ONE in full. Its callers: every tie's prose
  (`npcData.js:1687`), the goals (`people/goals.js:507-508`), the crisis secrets (`npcGenerator.js:610-613`), and the
  renames, which work the same word out again (`domain/townRename.js:234 :: printedFormsOf`, `domain/factionRename.js:1397,
  1419-1431, 1519`): they change together.
- `personMention.js:335`: the sentence splitter breaks inside a name holding ". " ("Jr.").
- Only a bracket is a qualifier to `personMention.js:191, 199`, `src/domain/people/nameHoldsRole.js:16-19` and
  `power/relationshipArchetypes.js:376-385`: a SUFFIX is never set aside.
- `src/domain/personRename.js:152-166, 210-218, 322-359, 433-477`: the rename and add guard refuses a new name equal to
  another card's surname alone or given name alone; it compares the wrong words on FIRST and SUFFIX and refuses more on ONE.
- `src/data/npcData.js:2378`: "still calls ${r.name} by surname" (READ): wrong on ONE.
- `src/generators/npc/rosterFrame.js:38-44`: masks roster names by plain substring: a short ONE is masked inside words.
- `src/domain/traditions/traditionDescription.js:243-256, 555`: refuses an event whose name shares a word with any
  person's: more refusals on SUFFIX and THREE.
- `src/domain/display/guardLineUnderTheLaw.js:239-243` with `src/domain/facts/powerKind.js:63` (READ): the regex
  `famil(y|ies)|nobles?|nobility|clans?|elders?` runs over JSON that holds the crisis cast's names: a name with "the
  Elder", or a clan's form "of the X clan", makes the town read as naming its families.
- `domain/display/stateProse/generalStateProse.js:1685`, `powerStateProse.js:700`: a slot needs a leading capital: FIRST
  with a lower-case particle ("al-", "ibn", "von") loses it.
- About 440 possessive templates `${...name}'s` (186 in `npcData.js`, 43 in `data/people/handlerTieLines.js`): on SUFFIX
  "son of X's" reads as X's.
- WHOLE-NAME KEYS (a ONE collides more often): `domain/dossier/linkMentions.js:124-141` (exact, three letters at least,
  ambiguous names not linked, surnames never indexed), `domain/dossier/entityLinks.js:136-141`, `events/mutateHelpers.js:
  126-133`, `factionRename.js:500-508` (`npc1Name`, `npc2Name`, `holderName`), `domain/crisis/crisisCast.js:577`,
  `display/publicSafe.js:254-259` (an ASCII-only slug), `summary/tonightSheet.js:396, 556`, `successorNpc.js:88-93`,
  `generateSettlementPipeline.js:295-303` (`swapNames`). Outside `src`: the narrative function's
  `entityRefWrapper.ts:83-94, 275` links names in AI text as whole words from two letters up: a ONE that is a word links
  everywhere.
- THE DRAWS KEYED ON THE WHOLE NAME: the ties' draws (`npcData.js:1685`, `relationshipArchetypes.js:287`): any change
  of a name moves which tie line is drawn.
- THE LOOK AND THE EXPORTS: nothing under components, the PDF or the Foundry export splits, shortens or takes initials;
  an honorific goes before the whole name (`domain/people/cardDoor.js:80-84`); the one sort
  (`components/new/npcComponents.jsx:107`) breaks ties by the whole string, so FIRST sorts by the family name.

THE RULE THAT NO TWO SHARE A NAME. Only the whole name, after the draw: `npcDisplayNames.js` adds a qualifier and never
draws again (no second draw, so no stream moves). GAPS: the crisis stand-in (`resolveCrisisCast.js:88, 133`) is added
after the check; a successor is never checked; the editor's add is checked at the page's door only
(`components/edit/personNameRefusal.js`). Tested: `tests/generators/narrativeQualityCorpus.test.js:386-452`, whole-name
uniqueness over 216 rosters (READ).

### (1c) WHAT THE CAST KNOWS OF A PERSON (`nf-cast.mjs`, `nf-read.mjs`; 1,080 births: the banked 720 and 360 fresh)

| tier | births | cards, mean | family ties, mean | of them, the ends share a last word | cards at a noble-aligned seat, mean | towns with one |
|---|---|---|---|---|---|---|
| thorp | 180 | 1.5 | 0.03 | 1 of 6 | 0.13 | 17 (9.4%) |
| hamlet | 180 | 3.3 | 0.17 | 0 of 30 | 0.38 | 25 (13.9%) |
| village | 180 | 8.2 | 0.34 | 3 of 62 | 0.47 | 18 (10%) |
| town | 180 | 24.3 | 0.85 | 5 of 153 | 1.52 | 34 (18.9%) |
| city | 180 | 56.8 | 2.37 | 5 of 426 | 7.11 | 76 (42.2%) |
| metropolis | 180 | 81.5 | 3.35 | 6 of 603 | 11.79 | 105 (58.3%) |

- **Kin.** No field states parent, child, spouse or sibling. The one kin record is a tie of kind 'family'
  (`src/generators/people/ties.js`; archetype `family_complication`, `src/data/npcData.js:2366-2402`), drawn at the
  coherence seam over the FINAL cast, after both names exist. Its prose names the relation in about six ties of ten
  (`nf-read.mjs`, 1,280 ties): half-siblings "raised in the same house" 170, cousins 168, "married into" the other's
  family 160, godparent to the other's child 157, in-laws 155; unnamed ("are family", "blood ties") 470. No two cards of
  a town are parent and child, or spouses. Their second names are drawn apart: of 1,280 family ties, 20 share a last
  word, by chance. One line reads a surname: "... still calls ${r.name} by surname" (`npcData.js:2378`).
- **The trade.** Every card is a house's face or a power's: its `title` names the trade or office ("the miller",
  "the master weaver", "the castellan") and `institution.key` the house (`nf-cast.mjs` reads both). So a name can read
  the trade of the card itself; it cannot read a parent's trade, which no record holds.
- **The standing: WHICH HOUSES ARE NOBLE-ALIGNED.** By the catalogue's marks: the lord's and the ruler's houses of
  government, "Lord's reeve" (thorp), "Lord's steward" (hamlet, village), "Lord's appointee" (town), "Noble governor"
  and "Royal seat" (city, metropolis), "Palace/government complex" (metropolis) (`src/data/institutionalCatalog.js`).
  The backing table gives the nobility a share in 19 more houses (`src/data/institutionBacking.js`: Mills and Peat
  cutter wholly, Lord's steward 0.7, Subsistence farming, Shepherd, Hunter's lodge, Opera house, Bardic college 0.6,
  Mine, Vintner, Theaters 0.5, Royal seat 0.4, Palace 0.3): a lord's stake, not a noble's seat; a miller there is the
  lord's tenant. By the cast's marks: a power of category 'noble' ("Noble Houses", "Noble Families", "The Highborn
  Circle", "Landed Gentry", "The Peerage", "Feudal Appointee", "The Old Houses", "The Landed Bloc", "Manor Household",
  the claimants), and four governing powers of a lord or ruler ("Feudal Stewardship", "Noble Governorship", "Royal
  Authority", "Ducal Governorship"). Over the 1,080 (`nf-read.mjs`): 156 cards seated at the catalogue's noble houses,
  219 minted faces of a noble power ("the lord", "the lady"), and 3,478 cards that are MEMBERS of a noble power. The
  table above counts all three.
- **The home.** The town's name is stored whole (`settlement.name`), with its halves drawn from the culture's
  `settlementPrefixes` and `settlementSuffixes`; no card's name reads it today.

### (1d) THE LISTS AS THEY ARE (`nf-read.mjs`, KINDS: this seat's reading by eye of each list, recalled; the shares are of people born, over the 1,080)

Every list is ONE list of second names for both sexes. "Implies nobility" is this seat's reading (the KINDS marked
in `nf-read.mjs`'s NOBLE_KINDS); "at a seat" counts its bearers at a noble-aligned seat of (1c).

| culture (list) | the second names by kind, share of people born | implies nobility: share; at a seat | sex | what a thorp draws |
|---|---|---|---|---|
| germanic (96) | trade or office 44.9%, nickname 23.2%, a father's given name 12.1%, place or dwelling 8.1%, ornamental names of a later age (Goldstein, Rosenfeld, Eisenberg, Steinberg) 5.1%, a rank word (Graf, Prinz, Kaiser, Ritter) 3.9%, a bare word (Kauf, Voll, Neu, Treue) 2.7% | 3.9%; 16 of 111 | fits | 12, all trades or offices (Müller, Schmidt, Bauer ... Schulz): today's commonest surnames of Germany, in their modern order, handed out without regard to a card's trade |
| norse (67) | every entry a father's name in a son's form; of them a king's or a saga man's son 19.9%, a later name or spelling (Andersson, Svensson, Magnusson, Eriksson) 8%, garbled (Magnrsson, Hrollasson, Lifolfsson, Nidudsson, Halfdarson) 6.9%, a common word, not a name (Knarrarsson "ship", Drengsson, Ulfheðnarson, Raudsson, Vargsson) 5.3% | 19.9%; 47 of 539 | EVERY woman bears a son's form: 1,359 of 1,359 | 8 sons' names, three of them kings' (Ragnarsson, Haraldsson, Olafsson) |
| celtic (88) | a Gaelic descent name with its O' or Mac dropped (Murphy, Kelly) 40.2%, the same with its O' or Mac 21.4%, an Anglo-Norman or Lowland Scots house or name (Fitzgerald, Burke, Gordon) 19.6%, a great Gaelic house of kings or lords (O'Brien, MacCarthy, O'Neill, MacDonald) 18.8%; Welsh: none, though its description promises Welsh | 18.8%; 87 of 478 | 511 of 1,278 women bear an O' or a Mac | 11, led by four royal or comital houses (O'Brien, MacCarthy, Fitzgerald, Burke) |
| slavic (91) | East Slavic father's-name surnames (Ivanov, Petrov) 42.8%, nickname surnames (Volkov, Sokolov) 29%, South Slavic -ić surnames (another block) 19.2%, a trade in a father's form (Kuznetsov, Kovalev, Kovalyov, Popov, Kovačević) 6.4%, a dynasty (Romanov) 1.3%, a clergy school name of a later age (Vinogradov) 0.7%, a woman's form in the common list (Zhukova) 0.7% | 1.3%; 4 of 31 | 974 of 1,239 women bear a man's -ov, -ev or -in; Zhukova falls to men | 11 East Slavic, today's commonest of Russia in their order |
| latin (84) | nickname cognomina (Rufus, Calvus) 55.7%, a famous Roman who reads as one man (Caesar, Cicero, Cato, Brutus, Nero, Scipio) 30.1%, an imperial or great gens (Aurelius, Flavius) 7.7%, a given name (praenomen, Greek) 4.1%, a trade (Figulus, Salinator) 1.5%, a god (Quirinus) 0.6%, a class word (Eques) 0.4% | 37.8%; 86 of 868 | every woman bears a man's form (a Roman woman bore the feminine: Caecilia Metella, Julia) | 10, eight of them famous men or an imperial gens (Varro, Cato, Brutus, Caesar, Cicero, Aurelius) |
| greek (68) | a great Byzantine house 66.8%, an imperial dynasty (Komnenos, Doukas, Angelos, Laskaris, Palaiologos, Kantakouzenos) 19.9%, a given name (Alexios, Niketas, Zoe, Zotikos, Kalojan) 6.4%, a later -poulos form 2.3%, an office (Protostrator) 1.5%, a woman's form (Skleraina) 1.3%; two spellings of four names (Komnenos and Comnenus, Palaiologos and Palaiolagos, Bryennios and Vryennios, Tornikes and Tornikios) | 86.8%; 265 of 2,758 | every woman bears a man's form (the feminine is Komnene, Doukaina, Palaiologina); Skleraina falls to men | 8, of houses, two imperial (Angelos, Botaneiates), one a given name (Alexios) |
| arabic (68) | a famous scholar or traveller (ibn Sina, al-Ghazali) 29.2%, a place of origin 28.7%, a tribe or descent 12.7%, a name of God worn bare (al-Rahman, al-Malik, al-Qadir, al-Aziz, al-Jabbar) 9.8%, a father's name (ibn) 9.4%, a ruler's regnal epithet 5.4%, a fragment of an honorific (al-Din, al-Dawla) 2.9%, a dynasty (al-Umayyad) 0.4%; the modern slur at index 28 (CULTURES MEASURE 2's finding; not repeated) 35 people | 0.4%; 2 of 9 | 293 of 1,192 women bear "ibn" (a son's word) | 8: a fragment, four names of God, two fathers' names, one descent |
| steppe (62) | a clan or lineage 48.6% (the imperial clan Borjigin 2.2%), a people or confederation (Kazakh, Uzbek, Tatar) 28.8%, a dynasty or khanate (Seljuk, Mughal) 12%, a city or land (Bukhara, Samarkand) 10.6%; one clan in three spellings (Qonggirad, Ongirad, Önggirad) | 14.2%; 78 of 504 | fits (no sex in the form) | 7, led by the imperial clan |
| east_asian (84) | Chinese 55.3%, Korean 20%, Japanese 24.7% (today's commonest, mostly taken in the 1870s); one name in two spellings across the blocks (Li and Lee, Zheng and Jung, Lin and Lim) | none marked | fits | 10 Chinese, today's commonest in their order |
| south_asian (82) | a caste, community or varna name 74.3%, an office or title (Bakshi, Desai, Deshpande, Kulkarni, Patil, Thakur, Chakravarti) 14.4%, a given name (Kumar, Anand, Rajan) 6.3%, a living faith's own word or community (Jain, Kaur, Singh) 4.4%, one famous family (Tagore) 0.6% | 14.4%; 57 of 445 | Kaur, a woman's name, falls to men | 10, nine caste or community names |
| mesoamerican (67) | a Maya lineage name 80.8%, an office or class word (Ahau, Batab, Holpop, Jalach, Maceual) 8%, a place or people (Itza, Acalan, Zuyua) 7.8%, a god (Bacab, Itzam) 2.3%, Spanish (Ramillete, Zapote) 1.2% | 8%; 22 of 193 | fits | 8, led by two office words (Ahau "lord", Batab "town chief") |

THE NOBLE NAMES TODAY: of the people who bear a name this seat reads as implying nobility, about one in ten sits at a
noble-aligned seat (Greek 265 of 2,758, Latin 86 of 868, Celtic 87 of 478). The owner's pairing is absent by
construction: the draw reads no house.

### (1e) WHOLE NAMES SHARED BY TWO PEOPLE OF ONE TOWN TODAY (`nf-read.mjs`, the qualifier set aside)

| tier | the banked 720: towns where two drew one whole name | people | the fresh 360 | people |
|---|---|---|---|---|
| thorp, hamlet, village | 0 of 360 | 0 | 0 of 180 | 0 |
| town | 4 of 120 (3.3%) | 8 | 3 of 60 (5%) | 6 |
| city | 13 of 120 (10.8%) | 26 | 15 of 60 (25%) | 36 |
| metropolis | 33 of 120 (27.5%) | 70 | 9 of 60 (15%) | 24 |

Every one of the 170 is printed with a qualifier: 160 a bracketed title, 10 (veiled cards) "the Younger" or "the
Elder". Last words shared by two or more people of one town: thorp 9.6%, hamlet 21.5%, village 26.3%, town 40.4%, city
60.7%, metropolis 63.5% of people (all 1,080); none of it is kin.

### (1f) GOLDENS, PINS AND FROZEN TOWNS THAT HOLD A PERSON'S NAME (the helper's census; counts its own)

They move when the forms are built for new births, and the chair signs (COMMON point 8).
- THE HASH GOLDENS hold no name and move with any name: `tests/fixtures/generator-golden-master.json` (525 rows),
  `tests/fixtures/goal-hashes-d3937c3f8.json`, `tests/fixtures/dossier-prose-manifest-golden.json` (the tie lines are
  drawn on keys that hold the whole name). The roster-sets fixture hashes card ids, which are positional: it holds.
- THE PINS OF A BORN NAME: `tests/generators/bar2Places2Rows.test.js:68`, `bar3People2Rows.test.js`,
  `bar3PeopleTies.test.js`, `people/handlerPoolAdmits.test.js`, `people/holderTitleForms.test.js`.
- STORED TOWNS AND SAVES (old towns are read and never renamed, N-12 point 6 (d) (6): these must read as they are):
  `tests/fixtures/legacy-saves/people-car-v1-2026-11-07.json` (1,319 person records, 610 names),
  `legacy-saves/page-truth-128-occupied-21-line-born.json.gz` (454), `legacy-saves/page-truth-128-occupied-line-born.json.gz`
  (71), `legacy-saves/april-2026-v1.json` (3), `save-museum/03-campaign-canon-2026-07.json` (2), `save-museum/02-v2-draft-2026-06.json`
  (1); in the product, `src/data/sampleDossier.json` (4), `src/components/organic/samples/towns/city.ledger.json` (4),
  `thorp.ledger.json` (2), and `city.town.json` (162 names in prose; a test writes and freezes it).
- TESTS OF THE TWO-PART SHAPE OR THE PARTS' LOGIC: `tests/domain/personMention.test.js`,
  `tests/lint/personMentionCase.walker.test.js:71` (`split(' ')[0]`), `tests/lint/namesInSentences.walker.test.js:64`
  (skips names under two words), eleven person-rename tests under `tests/store/` and `tests/domain/`, two refusal tests
  under `tests/components/`, `tests/domain/editPools.test.js`, `tests/domain/npc/npcOps.test.js`,
  `tests/domain/successorNpc.test.js`, `tests/generators/narrativeQualityCorpus.test.js:386-452`,
  `departedNameProseBoundary.test.js`, `crimeLevelFrameWork.test.js`, `tieKeyFace127.test.js`,
  `tests/data/namingDecontamination.test.js`. Written names: 1,043 "Given Surname" strings in 104 test files, made by
  hand from the pools; they move only where a test births them.
- No snapshot file exists; nothing of this lives only in a built bundle.

## (2) AND (3), CULTURE BY CULTURE

HOW TO READ THE GRADES. The container's network allows no page fetch (STATE): every source below was met through the
web search's own summary of its result pages, graded as a MAP, or is RECALLED (a reference work this seat knows, by
author, title and year, not read this session). A figure of weight in a table of forms is THIS SEAT'S PROPOSAL unless a
source is named beside it: no source read gives a share of forms by standing for any culture.

THE STANDINGS the tables use (the cast's own marks, (1c)): NOBLE, the lord or lady of a noble power, the governor of a
"Noble governor", the ruler of a "Royal seat" or "Palace/government complex", the lord's appointee; THE LORD'S SERVANTS,
the faces of "Lord's reeve" and "Lord's steward", who serve a noble house and are not of its blood; HIGH, a high cleric
or commander (bishop, abbot, castellan, garrison commander), whom the owner's "mostly" may reach; MIDDLING, the masters,
merchants, officials and clergy of a village and above; COUNTRYFOLK AND LABOURERS, the faces of the land and the low
crafts in a thorp, hamlet or village (the shepherd, the collier, the miller, the dairy farmer, the headman). A member of a
noble power (3,478 cards, (1c)) is the lord's client and keeps his own standing.

### GERMANIC-INSPIRED (`germanic`), CLOSED WHOLE

THE RULE, IN PLAIN WORDS, AND ITS REASONS. A Germanic-inspired person bears a given name and one family name, which by
this age is usually inherited: most often a trade's (Müller, Schmidt), else a father's given name, a place of origin in
"-er", where the house stands, or a nickname. The great bear "von" and their seat, and only a sovereign a number. A woman
bears her family's name, in the small places often with "-in" (Müllerin). A son of one name with his father is "the
Younger". THE REASONS: German town families fixed their bynames into family names from the thirteenth to the fifteenth
century, the trade's being the most borne (G-S1, G-S2); "von" and the seat was the nobility's mark (G-S5); "-in" is in
the women's records (G-S3). WHERE THE GAME DEPARTS: a commoner's "von" of origin prints as "-er", since a table would read
it as noble; "the Younger" prints in English.

THE AGE its profile evokes: "Towns of timber and stone, run by guilds and estates", a lordly court beside guild
officers (`cultureProfiles.js`); its list says "medieval German/Austrian". Read as the German lands of the thirteenth to
fifteenth centuries.

THE SOURCES.
- G-S1 (map): an encyclopaedia's list of the commonest surnames of Germany, through the search: Müller, Schmidt and
  Meyer lead, occupational names are the largest kind, Schmidt and Schmitz lead in the centre, Meyer in Lower Saxony.
- G-S2 (map): German onomastic writing through the search (among it Damaris Nübling and Mirjam Schmuck, "Areale
  Variation in den deutschen Familiennamen", 2019): bynames became fixed family names from the thirteenth to the
  fifteenth, partly the sixteenth century, the south first and the north much later; the towns and the nobility first,
  because a fixed name secured property; in the north "Peters Sohn" contracted to a patronymic.
- G-S3 (map): women's forms: Mirjam Schmuck on the feminine "-in" of family names in Early New High German
  (Linguistische Berichte, special issue 23, 2017), title and opening only; Damaris Nübling and Anne Rosar on this
  "onymic movierung", "die Müllerin" being the wife or the daughter of a Herr Müller; a heraldic society's collection of
  south German women's names of the fifteenth and sixteenth centuries ("Rottmundin", "Schneiderin").
- G-S4 (map): "der Ältere" and "der Jüngere": H. Knackfuß, "Holbein der Jüngere" (1896), quoted by the search: the two
  painters named Hans are told apart by these words; the Augsburg tax books of 1494 carry the son's name in place of
  his father's. That art history's usage was the period's own in ordinary records is NOT established by what this seat
  read; RECALLED: Latin "senior" and "junior", and German "der Alte" and "der Junge", in late medieval town records.
- G-S5 (map): encyclopaedia pages on "von" through the search: in medieval and early modern names the particle was at
  times a commoner's mark of origin ("Hans von Duisburg", Hans from Duisburg) and became the nobility's mark later; "zu"
  marks a family still holding its seat; some of the oldest noble families bear no particle.
- G-S6 (map): the Westphalian regional history society's publications, citing the state archive at Münster, through
  the search: a man who married onto a farm took the farm's name beside his own, his children kept it, and a decree of
  1828 required the form "X genannt Y".
- RECALLED: Rosa Kohlheim and Volker Kohlheim, "Duden Familiennamen: Herkunft und Bedeutung" (2000; 2nd ed. 2005), the
  five kinds of German family name: from a given name, from origin, from dwelling, from occupation or office, from a
  nickname. Konrad Kunze, "dtv-Atlas Namenkunde" (1998). Adolf Bach, "Deutsche Namenkunde" (1952 to 1956). Patrick Hanks
  (ed.), "Dictionary of American Family Names" (2003): Schmitz, a Rhineland patronymic form of Schmidt (a baby-names
  page carrying that line came up in the search). P. H. Reaney and R. M. Wilson, "A Dictionary of English Surnames"
  (3rd ed. 1991): Smithson, the smith's son.
- SEARCHED AND NOT FOUND: any share of the five kinds by standing in a medieval German town; a German practice of
  commoners taking their lord's house name (none found; the farm name of G-S6 is a holding's name, not a house's).

(2) THE CONVENTIONS. THE GREAT: given name and "von" with the seat ("Konrad von Falkenstein"), "zu" while the seat is
held (G-S5); a number for a sovereign. THE TOWNSFOLK: given name and a family name of one of five kinds, becoming
hereditary in this age (G-S2, RECALLED Kohlheim); the occupational kind the most borne (G-S1). THE COUNTRYFOLK: the
same kinds, fixed later, a byname that still names the man's own trade, father or farm (G-S2, G-S6). THE UNFREE: no
separate form found; a serf bore a given name and a byname like his neighbours. BY SEX: a woman bore her father's or
husband's family name, often with "-in" (G-S3). A PARENT AND A CHILD OF ONE NAME: "der Alte" and "der Junge" (G-S4).
NO SECOND GIVEN NAME in this age (the chair's read of Stephen Wilson, "The Means of Naming", 1998; RECALLED: German
double given names spread from the sixteenth century).

THE OWNER'S CLAIMS, JUDGED FOR THIS CULTURE.
| his claim | verdict | why |
|---|---|---|
| not everyone should have a middle name | RIGHT, and here no one should | no second given name in this age (above) |
| some should be "Jr." or "third" or "IV" | HALF RIGHT | the son of one name is "the Younger" (G-S4); "Jr." is a modern English abbreviation; a number is a sovereign's |
| most have no last name | HALF RIGHT | in this age the townsfolk's bynames were becoming fixed family names, the countryfolk's later (G-S2); nearly everyone in a record bore some byname |
| a nobility lineage gives a last name, noble or not | WRONG HERE | no German practice of commoners taking a lord's house name was found; "von" + a place could be a commoner's origin (G-S5), and a farm's name passed by marriage (G-S6) |
| a smith is "Charles Smith" | RIGHT | the occupational kind is the most borne in German (G-S1; RECALLED Kohlheim) |
| a smith's son is "Charles Smithson" | RIGHT AS A TYPE | English has it (RECALLED Reaney and Wilson); the German counterpart is the genitive "Schmitz", the smith's (son) (RECALLED Hanks) |
| a name that implies nobility goes with noble-aligned houses, mostly | RIGHT | "von" + seat is the nobility's; the commoner's "von" of origin would read as noble to a table, so a commoner's origin prints as "Nürnberger" |

THE CHAIR'S ANSWER, JUDGED FOR THIS CULTURE (COMMON point 13). Its correction that the owner "left out the two largest
kinds, a name from a place and a name from a parent's given name" holds for England (its own source) and NOT here: in
the German lands the occupational name is the most borne (G-S1), so the owner's emphasis is right for his own picture.
Its dating of hereditary names (southern England by 1350) is England's; here the thirteenth to fifteenth centuries,
the south first (G-S2). "The Younger" and "the Elder": now sourced as a usage (G-S4), the period's own words recalled.
"A name of the Smithson kind": a real English type (recalled), German "Schmitz" (recalled). Its "commoners did not as
a rule carry a noble family's name" holds here.

(3) THE TABLE OF FORMS. The language's own shape: German words print (Müller, von Falkenburg), because a table knows
German surnames and "von" without a gloss and the list is German already; "the Younger" prints in plain English, as
the product prints it today.

| form | parts, in order | reads | a woman's form |
|---|---|---|---|
| G1 TRADE | given + the trade's name (Müller, Schmidt, Becker) | the card's OWN trade where its face has a name (the miller is "Müller"); else an inherited trade name of the list | the same; "-in" at half weight in a thorp, hamlet or village ("Grete Müllerin") |
| G2 FATHER | given + the father's given name, plain or with "-s" ("Hans Konrad", "Hans Konrads") | the parent, drawn from the men's list | the same ("Elisabeth Benedikts") |
| G3 ORIGIN | given + a place + "-er" ("Nürnberger", "Steinbacher") | a home elsewhere: a place made of the culture's own town halves, never the town's own name | the same |
| G4 DWELLING | given + where the house stands (Gruber, Berger, Bachmann, Lindner) | the home within the town | the same |
| G5 NICKNAME | given + a nickname (Klein, Lange, Schwarz, Fuchs) | the person, by chance | the same; "-in" as G1 |
| G6 NOBLE | given + "von" + a seat ("Konrad von Falkenburg") | the house: one seat per noble house of the town, shared by its kin | "Adelheid von Falkenburg" |
| G7 SOVEREIGN | given + a number + "von" + the seat ("Konrad III von Hohenburg") | the ruler of a Royal seat or Palace alone | the same, with a queen's number |
| G8 THE LORD'S SERVANT | given + the office's name (Meyer for the steward, Schulz for the headman) | the office | "-in" as G1 |

| standing (Germanic) | G1 own | G1 inherited | G2 | G3 | G4 | G5 | G6 | G7 | G8 |
|---|---|---|---|---|---|---|---|---|---|
| noble | | | | | | | all | the ruler | |
| the lord's servants | | | | | | | 25 (a knightly servant) | | 75 |
| high clergy and commanders | as middling, save: | | | | | | 25 (a noble house's younger child) | | |
| middling | 15 | 30 | 15 | 15 | 10 | 15 | | | |
| countryfolk and labourers | 30 | | 30 | | 20 | 20 | never | never | |

BY THE TOWN'S SIZE: a thorp's and a hamlet's people take the countryfolk's row save the noble and the lord's servants;
a village takes the countryfolk's row for the faces of the land and the middling row for the rest; a town and above,
the middling row. THE MARK OF A GENERATION: "the Younger" on about one man in twenty of the middling and the noble (a
son of a living namesake father; RECALLED: naming a son for his father or grandfather was common); "the Elder" where the
card's own age reads old (`physical.age`, "late fifties"), about one in fifty; a woman takes either only where her
mother's name is hers, half as often. A number only on G7. A parent and a child of one name never both stand as cards
today (no card is another's parent, (1c)).

THE NOBLE PAIRING (Germanic): implies nobility, "von" + a seat (G6, G7) and the rank words of today's list (Graf,
Prinz, Kaiser, Ritter), which leave the common pools. Borne by: the noble standing whole; a quarter of the lord's
servants (a knightly servant); a quarter of the high clergy and commanders in a city or metropolis (a noble house's
younger children: the owner's "mostly", the chair's to rule on this proposal); never a labourer, never by chance.

THE DATA. SERVE AS THEY ARE: the list's 30 trade and office names (Müller to Lehmann) as G1's inherited pool; its 27
nicknames as G5; its 8 place and dwelling names as G4; the men's list as G2. CHANGE POOL: Eisenberg and Steinberg, real
castle names, to G6's seats. LEAVE: Graf, Prinz, Kaiser, Ritter (rank words); Goldstein and Rosenfeld (ornamental names
of a later age); Kauf, Voll, Neu, Treue (bare words, not names as written). AUTHOR: a table from the face to its trade's
German name, about 70 rows (the miller "Müller", the cooper "Böttcher", the dyer "Färber", the vintner "Winzer", the
toll-keeper "Zöllner", the bath-keeper "Bader"); G3's "-er" and G6's seat by rule from the culture's own town halves
(`settlementPrefixes`, and castle endings -burg, -stein, -berg, -eck, -fels), no list; the "-in" rule. The given names
stand (N-12 point 5 (h) goes on for them).

THE SAMPLES: `SAMPLES.md`, GERMANIC, by `nf-samples.mjs --culture=germanic`.

### NORSE-INSPIRED (`norse`), CLOSED WHOLE

THE RULE, IN PLAIN WORDS, AND ITS REASONS. A Norse-inspired person bears a given name and the father's name with "-son"
or "-dottir" (Thorvald Eiriksson, Gudrun Thorvaldsdottir); some, the great most of all, go by a byname instead (Ketil
Flatnose). No one bears a family or house name; a ruler is known by a byname, never a number; a woman keeps her father's
name in marriage. THE REASONS: the runic inscriptions and the sagas name people so, the father's name being the commonest
byname (N-S1, N-S2), the bynames uncommonly rich (N-S3), and "the Young" and "the Old" telling namesakes apart (N-S4).
WHERE THE GAME DEPARTS: plain spelling (no ð or þ) and bynames in English, as a table knows "Erik the Red".

THE AGE: "Great halls and the sea, open assemblies", household leaders and law speakers beneath a chieftain or royal
representative; its list says "Viking/Scandinavian". Read as the Viking Age and the saga age after it.

THE SOURCES.
- N-S1 (map, a re-enactors' guide): "The Bynames of the Viking Age Runic Inscriptions" (a heraldic society's
  collection): the commonest byname was probably the father's name; bynames of look, character, trade and origin
  beside it.
- N-S2 (map): a university press's scholarly excerpt through the search: the father's name in the possessive with the
  word for "son" or "daughter", now and then the mother's; Tristan Mueller-Vollmer, a dissertation on the personal names
  of the Swedish Viking Age runestones (University of Wisconsin, 2021; 1,824 inscriptions), title and scope only.
- N-S3 (map): Paul Peterson on Old Norse nicknames (the American Name Society's journal): their number and variety
  richer than any other medieval Germanic society's; Diana Whaley's survey of Icelandic personal bynames (Arkiv för
  nordisk filologi) counts "ungi", the young, among them.
- N-S4 (map): Haakon the Young, so called against his father "Haakon the Old"; the father's saga is "Hákonar saga
  gamla", by Sturla Þórðarson in the 1260s.
- RECALLED: E. H. Lind, "Norsk-isländska personbinamn från medeltiden" (1920 to 1921); Lena Peterson, "Nordiskt
  runnamnslexikon" (2007); Sweyn Estridsen (Sveinn Ástríðarson), king of the Danes 1047 to 1074, named for his mother;
  a woman kept her own father's name in marriage (Icelandic practice); no king of the age bore a number in his lifetime,
  the numbers being later historians'.
- SEARCHED AND NOT FOUND: a share of bynames against fathers' names by rank.

(2) THE CONVENTIONS. Every rank alike: a given name, and, to tell a person apart, the father's name in the possessive
with "son" or "daughter" (N-S1, N-S2); a byname of look, character, trade or origin beside it or in its place, borne
most by the great (N-S3; a king is known by his byname). No family name and no house name worn as a person's name. The
mother's name now and then (N-S2; RECALLED Sweyn Estridsen). A father and a son of one name are told apart already by
the son's father's name; "the Old" and "the Young" where needed (N-S4). No second given name.

(The owner's English claims and the chair's corrections are judged for the Germanic-inspired culture alone, N-15
point 5.)

(3) THE TABLE. The language's own shape for the father's name ("Eiriksson", "Thorvaldsdottir"; a table knows "-son"
and the Icelandic "-dottir" without a gloss), spelt plain (no ð or þ); the byname in plain English ("the Red",
"Flatnose"), as a table knows "Erik the Red".

| form | parts | reads | a woman's |
|---|---|---|---|
| N1 FATHER | given + father's given name, genitive + "son" | the parent, drawn from the men's list | + "dottir" ("Gudrun Thorvaldsdottir"); kept in marriage |
| N2 BYNAME | given + a byname in plain English ("Ketil Flatnose", "Ulf the Quiet") | the person | the same |
| N3 MOTHER | given + mother's name + "son"/"dottir" | the parent | the same |
| N4 TRADE OR ORIGIN | given + "the Smith", "the Skald", "the Easterner", "of the Fjords" | the trade or a home elsewhere | the same |
| N5 THE RULER | given + a ruler's byname ("the Mighty", "the Good"), no number | the seat | the same |

| standing (Norse) | N1 | N2 | N3 | N4 |
|---|---|---|---|---|
| noble | 50 | 50 | | |
| the ruler | | N5 | | |
| middling and high | 72 | 13 | 3 | 12 |
| countryfolk and labourers | 78 | 12 | 2 | 8 |

BY THE TOWN'S SIZE: one table; a thorp's people are told apart by their fathers. THE MARK OF A GENERATION: "the Young"
on about one man in fifty of the middling and noble whose father's name is his own; no number anywhere. THE NOBLE
PAIRING: no form implies nobility; the title does; nothing to hold. THE DATA. SERVE: the men's list as N1's fathers and
the women's as N3's mothers, by a genitive rule (a weak -i takes -a, Snorrason; -ir takes -is; a consonant's -r falls,
Refsson; else -s); today's 67 sons' names become needless as a list (the rule makes them, and the daughters'). LEAVE:
five common words (Knarrarsson, Drengsson, Ulfheðnarson, Raudsson, Vargsson) and five garbles (Magnrsson, Hrollasson,
Lifolfsson, Nidudsson, Halfdarson). AUTHOR: about 40 bynames in plain English (no famous king's: not "Bloodaxe",
"Fairhair", "Forkbeard", "Ironside"); about 10 trade and origin bynames; about 6 rulers' bynames. FOR N-12 POINT 5 (h),
seen in the samples: given names of goddesses (Freya, Frigg, Sif, Idun, Lofn), a title (Jarl), another world's (Walpurga,
Oswald) and a garble (Jörunnaek).

THE SAMPLES: `SAMPLES.md`, NORSE.

### CELTIC-INSPIRED (`celtic`), CLOSED WHOLE

THE RULE, IN PLAIN WORDS, AND ITS REASONS. A Celtic-inspired person bears a given name and the father's with "mac" (a
Welsh one "ap"), a daughter "ní" ("ferch"); many bear instead their kindred's name of descent with "O'" or "Mac", and the
great bear a great kindred's. A kindred's name is borne by all its kin, rich and poor, so the lord's poorer kin in his
own country bear his name; the craft kindreds are named for the craft (MacGowan, the smith's son). THE REASONS: Irish
kindred names were hereditary from the tenth to the twelfth century, "O'" meaning a descendant and "Mac" a son (C-S1); the
Welsh named by "ap" and "ferch" until the sixteenth century and later (C-S2). WHERE THE GAME DEPARTS: epithets print in
English; "ní" and "ferch" in the language's shape, the owner's to strike for "daughter of".

THE AGE: "Kin districts and open assemblies", kin groups, oath relationships, learned mediators and an assembly
dividing authority, sacred enclosures and groves; its list says "Irish/Welsh/Scottish". Read as Gaelic Ireland and
Scotland and native Wales before the Normans, with the hereditary kindred names of the eleventh and twelfth centuries.

THE SOURCES.
- C-S1 (map): the Irish state's genealogy site, an "Irish Roots" newspaper column, a Maynooth University paper and a
  Cambridge department's teaching handout, through the search: Ireland among the first in Europe to keep hereditary
  surnames, some from the early 900s, the noble kindreds in the late tenth and early eleventh centuries, general in the
  eleventh and twelfth; "O'" from "ua", grandson, later descendant; "Mac", son. A genealogy wiki's guide: a woman's forms
  "Ní" and "Nic", from "iníon Uí" and "iníon Mhic".
- C-S2 (map): encyclopaedia pages on Welsh surnames: a baptismal name joined by "ap" or "ab" (son of) or "ferch"
  (daughter of) to the father's; in 1292 48 per cent of Welsh names patronymic, over 70 in some parishes; other names
  from nicknames ("Dafydd Goch", David the Red), rarely from trades; fixed among the gentry under Henry VIII, the
  countryside keeping patronymics into the early nineteenth century.
- RECALLED: Edward MacLysaght, "The Surnames of Ireland" (1957; 6th ed. 1985); George F. Black, "The Surnames of
  Scotland" (1946), with the Highland tenants who took their chief's surname, a later practice; T. J. Morgan and Prys
  Morgan, "Welsh Surnames" (1985), with "Fychan" (Vaughan), the younger; the Gaelic trade kindreds: Mac Gabhann
  (MacGowan), the smith's son; Mac an tSaoir (MacIntyre), the craftsman's; Mac an Bhaird (Ward), the bard's; Mac an
  tSagairt (MacTaggart), the priest's; Mac an Phearsúin (MacPherson), the parson's; Irish "Óg", the young.
- SEARCHED AND NOT FOUND: the early form "ingen" (daughter of) in a source of this session; any share by rank.

(2) THE CONVENTIONS. THE GREAT: the given name and the kindred's name of descent from a famous ancestor ("Ua Briain",
O'Brien), borne by the whole kindred; the chief of the name styled by it alone (RECALLED). THE FREE AND THE COMMON: the
father's name with "mac" (Irish, Scottish) or "ap" (Welsh), and, as the kindred names spread, the kindred's name
(C-S1, C-S2); a nickname of colour or build (C-S2); the hereditary learned and craft families named for their craft
(RECALLED). BY SEX: a woman is "her father's daughter" ("ní", "ferch"), and keeps it in marriage. A PARENT AND A CHILD
OF ONE NAME: "Óg" and Welsh "Fychan", the younger (RECALLED). No second given name; no number.

(The owner's English claims and the chair's corrections are judged for the Germanic-inspired culture alone, N-15
point 5.)

(3) THE TABLE. The language's own shape for "mac", "ní", "ap", "ferch" and the kindreds' "O'" and "Mac" (a table knows
"Mac" and "O'" without a gloss; "ní" and "ferch" read with the father's name beside them, the owner's to strike for
"daughter of"); epithets in plain English.

| form | parts | reads | a woman's |
|---|---|---|---|
| C1 FATHER | given + "mac" + father ("Eochaidh mac Rory"); a Welsh-named person "ap" ("Owen ap Dafydd") | the parent | "ní" ("Clothra ní Murdoch"), "ferch" |
| C2 KINDRED | given + a descent kindred's name ("Sorcha O'Reilly", "Clíodhna MacQuarrie") | the kin group | the same |
| C3 THE LORD'S KIN | given + the town's noble kindred | the house, by descent | the same |
| C4 TRADE KINDRED | given + the craft's kindred (MacGowan, MacIntyre, MacWard, MacTaggart) | the card's own trade where its face has one; else an inherited craft | the same |
| C5 EPITHET | given + "the Red", "the Dark", "the Little" | the person | the same |
| C6 NOBLE | given + a great kindred (O'Brien, MacCarthy, O'Neill, MacDonald) | the house: one per noble power, its kin sharing it | the same |

| standing (Celtic) | C1 | C2 | C3 | C4 | C5 | C6 |
|---|---|---|---|---|---|---|
| noble | | | | | | all |
| high | 35 | 35 | 8 | 10 | 12 | +25 (a great kindred's younger child) |
| middling | 35 | 35 | 8 | 10 | 12 | |
| countryfolk and labourers | 45 | 20 | 10 | 10 | 15 | |

C3 only where the town holds a noble power. THE MARK OF A GENERATION: "the Younger" (plain English for "Óg") on about
one man in twenty-five. No number. THE NOBLE PAIRING: implies nobility, a great kindred's name (C6), borne by the noble
standing, by a quarter of the high, AND BY THE LORD'S OWN POORER KIN in his town (C3, about one in ten of the rest):
THIS CULTURE'S EXCEPTION to "never a labourer", by descent and never by chance, the chair's to rule. THE DATA. SERVE:
the 20 descent names with their prefix (C2) and the 15 great kindreds (C6, less the three that are a later world's);
the men's list as C1's fathers. CHANGE POOL: eight of the 28 names that dropped their prefix take it back for C2
(O'Kelly, O'Quinn, O'Byrne, O'Reilly, O'Daly, O'Farrell, O'Hennessy, O'Lynch); the rest LEAVE (an English spelling of
a later age). LEAVE: the 25 Anglo-Norman and Lowland names (Fitzgerald, Burke, Gordon, Drummond ...), another world.
AUTHOR: about 7 trade kindreds; about 12 epithets; a short Welsh block, about 20 fathers' and children's names
(today's list holds a handful). FOR N-12 POINT 5 (h), seen in the samples: given names of gods (Nuada, Tailtiu,
Tlachtga) and modern names (Saoirse, Liam).

THE SAMPLES: `SAMPLES.md`, CELTIC.

### SLAVIC-INSPIRED (`slavic`), CLOSED WHOLE

THE RULE, IN PLAIN WORDS, AND ITS REASONS. A Slavic-inspired person bears a given name and the father's in "-ov", "-ev"
or "-in" (a woman's "-ova", "-eva", "-ina"); for some it is the father's nickname or trade that stands (Volkov, "Wolf's";
Kuznetsov, "the smith's"). The great bear a house's name in "-sky" from their lands; the ruler is known by his father's
full name in "-ovich". A town of the South Slavic block names its people in "-ić". THE REASONS: the patronymic from the
tenth century, family names from it in the fifteenth and sixteenth (SL-S1), the lesser men's shortened "-ov" (SL-S2),
the princely "-sky" from their lands (RECALLED). WHERE THE GAME DEPARTS: one block a town, so that two worlds do not meet
in one person's name.

THE AGE: "Timber compounds and common land, between river and forest": communal assemblies, household elders,
service elites, princely or appointed officers, tribute and estate obligations; its list says "Eastern
European/Russian". Read as the Rus' principalities and Muscovy, with the South Slavic lands as a second block.

THE SOURCES.
- SL-S1 (map): an encyclopaedia's "Eastern Slavic naming customs" through the search: a given name; a patronymic from
  about the tenth century; family names made from the patronymic in the late fifteenth or early sixteenth; name and
  patronymic for the noble, the wealthy and the respected; "-ov", "-ev", "-in" are possessive endings.
- SL-S2 (map): M. M. Bentsianov's study of fourteenth- to sixteenth-century Russian documents ("Voprosy onomastiki",
  2023), through the search: the lesser descendants of boyar and princely families took the shortened patronymics in
  "-in" and "-ov" in their private acts; genealogy pages: the peasants took family names only after serfdom ended in the
  later nineteenth century.
- RECALLED: Boris Unbegaun, "Russian Surnames" (1972); the full patronymic "-ovich" as a mark of rank in Muscovy, the
  shortened "-ov" ("Ivan Petrov", Peter's son) for lesser men; princely family names in "-sky" from their lands
  (Shuisky, Obolensky) from the fifteenth century; "Bolshoy" and "Menshoy", the elder and the younger, for two sons of
  one name; South Slavic "-ić", a son's form become hereditary.
- SEARCHED AND NOT FOUND: Unbegaun's text; any share by rank.

(2) THE CONVENTIONS. THE GREAT: a given name with the full patronymic ("Yaroslav Vladimirovich"); the princely and
boyar families with a family name in "-sky" from their land, from the fifteenth century (RECALLED). THE MIDDLING AND
THE COMMON: a given name and the shortened patronymic in "-ov", which hardened into a family name, early in the towns
and late in the villages (SL-S1, SL-S2); the father's nickname or trade could stand for his name (Volkov, "Wolf's";
Kuznetsov, "the smith's"). BY SEX: a woman's "-ova", "-eva", "-ina" and "-ovna"; a wife known by her husband's.
A PARENT AND A CHILD: told apart by the patronymic; "the Elder" and "the Younger" for brothers of one name. No number in
life; no second given name.

(The owner's English claims and the chair's corrections are judged for the Germanic-inspired culture alone, N-15
point 5.)

(3) THE TABLE. The language's own shape ("-ov", "-ova", "-ovich", "-sky"), known to a table without a gloss.

| form | parts | reads | a woman's |
|---|---|---|---|
| SL1 FATHER | given + father's name in "-ov", "-ev", "-in" ("Mikhail Stepanov") | the parent | "-ova", "-eva", "-ina" ("Olia Fedorova") |
| SL2 NICKNAME'S SON | given + a nickname's "-ov" ("Volkov", "Sokolov") | the father's byname | the same in "-a" |
| SL3 TRADE'S SON | given + the trade's "-ov" ("Melnikov", the miller's) | the card's own trade where its face has one; else an inherited trade | the same in "-a" |
| SL4 NOBLE | given + the house in "-sky" ("Zlatogorsky") | the house: one per noble power, from the culture's place halves | "-skaya" |
| SL5 THE RULER | given + the full patronymic ("Yaroslav Vladimirovich") | his father | "-ovna" |
| SL6 SOUTH BLOCK | given + an "-ić" name ("Petrović") | the father, hereditary | the same |

| standing (Slavic) | SL1 | SL2 | SL3 | SL4 | SL5 |
|---|---|---|---|---|---|
| noble | | | | all | the ruler |
| high | 50 | 30 | 20 | +25 (a noble house's younger child) | |
| middling | 50 | 30 | 20 | | |
| countryfolk and labourers | 55 | 30 | 15 | | |

BY THE TOWN: one block a town, by its seed: East Slavic three in four, the South Slavic block (SL6 in place of SL1 and
SL2) one in four. THE MARK OF A GENERATION: "the Younger" on about one man in fifty. THE NOBLE PAIRING: implies
nobility, "-sky" and the full "-ovich" (SL4, SL5); borne by the noble standing and a quarter of the high; Romanov, a
dynasty, leaves. THE DATA. SERVE: the list's 31 fathers' names and 22 nicknames as SL1 and SL2 (each with its "-a"
form by rule), its 5 trade names as SL3, its 30 "-ić" names as SL6 (less Hadžić, a faith's word, and Horvat, a people's).
CHANGE POOL: Zhukova (a woman's form) folds into Zhukov's rule. LEAVE: Romanov (a dynasty); Vinogradov (a clergy school
name of a later age); Kovalyov or Kovalev (one spelling). AUTHOR: the "-a" rule; about 15 trade sons' names (Melnikov,
Plotnikov, Goncharov, Kozhevnikov, Bondarev, Rybakov, Tkachev); "-sky" by rule from the culture's place halves; the
"-ovich" rule; A BLOCK TAG ON EVERY GIVEN NAME (East, South, West), since the given list mixes Russian, Serbian, Czech
and Polish (Wojciech, Uglješa, Vaclav beside Ivan) and a person's two names should come of one block. FOR N-12 POINT 5
(h): "Jordanka", a woman's name, on the men's list; "Guido" and "Timur", another world's.

THE SAMPLES: `SAMPLES.md`, SLAVIC.

### LATIN-INSPIRED (`latin`), CLOSED WHOLE

THE RULE, IN PLAIN WORDS, AND ITS REASONS. A Latin-inspired citizen bears a first name and the family's name (Gaius
Terentius), or the family's name and a cognomen; a new citizen bears the emperor's family name (Aurelius, Flavius), as
anyone might; the humble and the unfree bear one name and their father's. The great alone bear three names, of a great
family. A woman bears her family's name made feminine and a feminine cognomen (Domitia Crispa). THE REASONS: the three
names marked a citizen and two were used day to day; after 212 the new citizens took "Aurelius" (L-S1); a freedman bore
his patron's family name (RECALLED). WHERE THE GAME DEPARTS: three names for the great alone, so that not everyone bears a
"middle" name.

THE AGE: "Stone towns built round civic squares, run by patrons and lawyers"; councils, magistrates, patrons and legal
corporations; its list says "Roman/Italian/Spanish", and N-12 point 4 has it print "Temple" and "Forum". Read as the
Roman world of the late Republic and the Empire, AN OLDER WORLD THAN THE MEDIEVAL (N-15 point 4 (d)). Its medieval heir,
RECALLED: Italy's and Iberia's given name with the father's ("Giovanni di Pietro", "Rodrigo Díaz", the "-ez" a son's
ending), a place ("da Vinci") or a trade; family names fixed among the Italian townsmen from the twelfth century. Which
world the forms follow is the chair's to rule; the table below follows the Roman, by the houses N-12 point 4 ruled.

THE SOURCES.
- L-S1 (map): encyclopaedia pages on Roman naming and on the edict of 212, through the search: three names marked the
  citizen, but the time when most citizens held exactly three was brief; by the first century most women bore no
  praenomen; under the Republic a woman bore the feminine of her father's nomen, under the Empire a feminine nomen and a
  feminine cognomen; sisters were told apart as "Maior" and "Minor"; after 212 every free man was a citizen and many
  took "Aurelius" from Caracalla, so that it ceased to tell families apart; in the fourth century "Flavius" outnumbered
  it.
- L-S2 (map, a title only): Benet Salway, "What's in a Name? A Survey of Roman Onomastic Practice from c. 700 B.C. to
  A.D. 700" (Journal of Roman Studies, 1994); his "Naming" in the Oxford Dictionary of Late Antiquity (2018).
- RECALLED: a freed slave took his patron's praenomen and nomen, his old name becoming his cognomen ("Marcus Tullius
  Tiro"); a slave bore one name, often Greek; the praenomina were few, about eighteen; Pliny the Elder and the Younger;
  no Roman ruler bore a number; trade cognomina were rare (Figulus, Faber, Pictor).
- SEARCHED AND NOT FOUND: a share of forms by rank.

(2) THE CONVENTIONS. THE GREAT: praenomen, the gens's nomen and the branch's cognomen ("Publius Cornelius Scipio").
THE CITIZEN: praenomen and nomen, with a cognomen more and more under the Empire; in daily use two of the three. THE
FREED AND THE NEW CITIZEN: the patron's or the emperor's nomen (L-S1, RECALLED). THE UNFREE AND THE FOREIGN: one name,
with the father's or the owner's beside it. BY SEX: a woman bore the feminine nomen and later a feminine cognomen; no
praenomen; sisters "Maior", "Minor", or by number (Tertia). A FATHER AND A SON of one name: often the same three names,
told apart as "the Elder" and "the Younger". No number on a ruler.

(The owner's English claims and the chair's corrections are judged for the Germanic-inspired culture alone, N-15
point 5.)

(3) THE TABLE. The language's own shape (a table knows Roman names); "son of" and "the Younger" in plain English.

| form | parts | reads | a woman's |
|---|---|---|---|
| L1 CITIZEN | praenomen + nomen ("Gaius Terentius") | the family | feminine nomen + feminine cognomen ("Domitia Crispa") |
| L2 EVERYDAY TWO | nomen + cognomen ("Antonius Balbus") | the family | the same |
| L3 THE EMPEROR'S GRANT | Aurelius or Flavius + cognomen ("Aurelius Macer") | the citizenship | "Aurelia Secunda" |
| L4 TRADE | nomen + a trade cognomen (Faber, Figulus, Sutor) | the card's own trade | (none) |
| L5 THE HUMBLE | one name + "son of" + the father's ("Felix son of Primus") | the parent | "daughter of" |
| L6 NOBLE | praenomen + a great gens + cognomen ("Lucius Cornelius Vetus") | the house: one gens per noble power | feminine gens + cognomen |

| standing (Latin) | L1 | L2 | L3 | L4 | L5 | L6 |
|---|---|---|---|---|---|---|
| noble, the ruler (no number) | | | | | | all |
| high | 55 | 10 | 25 | 5 | 5 | +25 (a great gens's younger child) |
| middling | 55 | 10 | 25 | 5 | 5 | |
| countryfolk and labourers | 35 | | 30 | | 35 | |

THE MARK OF A GENERATION: "the Younger" on about one in twenty-five. THE NOBLE PAIRING: implies nobility, three names
of a great gens (L6); borne by the noble standing and a quarter of the high; the emperor's nomen (L3) is NOT noble here
and is borne by anyone. THE DATA. The men's given list becomes PRAENOMINA ALONE: today it holds 7 among 111 (Gaius,
Lucius, Marcus, Quintus, Titus, Decimus, Gnaeus); its nomina (Aurelius, Claudius, Antonius, Fabius ...) and cognomina
(Rufus, Cato, Cicero, Scipio ...) move to their pools; about 12 praenomina to author. The women's list SERVES AS IT IS:
its entries are feminine nomina (Cornelia, Julia, Aurelia), a Roman woman's own name. The second-name list: its 47
nickname cognomina serve L2 and L6, with about 20 feminine forms to author (Rufa, Calva, Sabina); its 22 famous men
LEAVE (Caesar, Cicero, Cato, Brutus, Nero, Scipio ...); Aurelius and Flavius move to L3; Opimius, Pacuvius and Rutilius
to the nomina; Figulus and Salinator serve L4; Hostus and Mamercus move to the praenomina; Orestes, Zoilus and Perdix to
L5's single names; Quirinus (a god) and Eques (a class) LEAVE. AUTHOR: about 30 nomina and 12 great gentes (most from
the women's list made masculine), about 12 single names for L5.

THE SAMPLES: `SAMPLES.md`, LATIN.

### GREEK-INSPIRED (`greek`), CLOSED WHOLE

THE RULE, IN PLAIN WORDS, AND ITS REASONS. A Greek-inspired person bears one name and is told apart as the son or the
daughter of the father (Symeon son of Basileios), or by the city he came from (Irini of Hagiodion), or by a trade. Only
the great bear a house's name, a woman in its feminine (Hypatia Synadene). THE REASONS: the ancient Greeks bore one name
with the father's (GR-S1); family names arose only among the Byzantine great, from about the year 1000 (GR-S1). WHERE THE
GAME DEPARTS: "son of" and "of" print in English.

THE AGE: "An agora at the centre, civic associations, and houses climbing the hillside"; assemblies, magistrates,
councils, patrons and sanctuaries; its list says "from the ancient polis to the Eastern Roman Empire", and N-12 point 4
has it print "Agora", "Temple" and "Wrestling school". Read as the polis, AN OLDER WORLD THAN THE MEDIEVAL, whose medieval heir is the Eastern Empire: one
name and the father's for the many, a house's name for the great (GR-S1). The table follows the polis for the many and
the heir for the great; the chair's to rule.

THE SOURCES.
- GR-S1 (map, a reference work's own pages): the Lexicon of Greek Personal Names (Oxford), "Naming practices", "Later
  developments" and "Modern Greek names", through the search: an ancient Greek bore one name, with the father's name in
  the genitive ("Alexander son of Philip"), a tribe or a place of origin; the Homeric "-ides" survived only as names;
  under Rome the patronymic and the ethnic faded; hereditary family names arose among the Byzantine elite, rare into the
  ninth century, usual among the great by the eleventh and twelfth, at first mainly among ruling families and often taken
  from places; into the nineteenth century most Greeks' "last names" were patronymics or nicknames; a married woman was
  known by her husband.
- RECALLED: the eldest son named for his father's father; "Miltiades the Elder" and "the Younger" (Herodotus); the
  Byzantine feminine of a house's name (Komnene, Doukaina, Skleraina, Palaiologina); a slave's one name, often a
  people's (Thratta, Syros).
- SEARCHED AND NOT FOUND: a share of forms by rank.

(2) THE CONVENTIONS. THE CITIZEN AND THE COMMON: one name and the father's (GR-S1); a foreigner by his city ("of
Miletus"); a craftsman by his trade in records. THE GREAT: in the polis, the same, with the clan's descent; in the
Empire, a house's name from the eleventh century (GR-S1). BY SEX: a woman by her father, then her husband (GR-S1); a
great house's name in the feminine. A GRANDSON OF ONE NAME: the custom; "the Elder", "the Younger" in the histories. No
number; no second given name.

(The owner's English claims and the chair's corrections are judged for the Germanic-inspired culture alone, N-15
point 5.)

(3) THE TABLE. Plain English for the father and the city ("son of", "of"), as a table reads "Thales of Miletus"; a
house's name in its own shape.

| form | parts | reads | a woman's |
|---|---|---|---|
| GR1 FATHER | given + "son of" + father ("Symeon son of Basileios") | the parent | "daughter of" |
| GR2 CITY | given + "of" + a city ("Irini of Hagiodion") | a home elsewhere, of the culture's own town halves | the same |
| GR3 TRADE | given + "the Potter" | the card's own trade | the same |
| GR4 NOBLE | given + a great house ("Hypatia Synadene") | the house: one per noble power | the house's feminine (-ene, -aina, -issa, -ina) |

| standing (Greek) | GR1 | GR2 | GR3 | GR4 |
|---|---|---|---|---|
| noble, the ruler (no number) | | | | all |
| high | 65 | 20 | 15 | +25 (a great house's younger child) |
| middling | 65 | 20 | 15 | |
| countryfolk and labourers | 80 | 10 | 10 | |

THE MARK OF A GENERATION: "the Younger" on about one in twenty of those not named by the father. THE NOBLE PAIRING:
implies nobility, a great house's name (GR4); borne by the noble standing and a quarter of the high; today's list becomes
the NOBLE POOL ALONE. THE DATA. SERVE: the list's 45 great houses as GR4 (one spelling each: Bryennios, Tornikes); the
men's list as GR1's fathers. LEAVE: the 13 imperial dynasties (Komnenos, Doukas, Angelos, Laskaris, Palaiologos ...);
the given names in it (Alexios, Niketas, Zoe, Zotikos, Kalojan); the office (Protostrator); the -poulos forms of a
later age. CHANGE POOL: Skleraina (a woman's form) by the feminine rule. AUTHOR: the feminine rule; about 13 trade
bynames; GR2's cities by rule from the culture's own halves. FOR N-12 POINT 5 (h): a family name on the men's given list
(Laskaris).

THE SAMPLES: `SAMPLES.md`, GREEK.

## (4) HOW IT MEETS WHAT IS RULED AND WHAT IS BEING BUILT

- **THE LISTS' DEFECTS** (CULTURES MEASURE 2's C-5, ASIAN MEASURE 1's EA-5, N-8 point 7 (d), N-12 points 5 (h) and 6
  (f)). THE FORMS REPLACE the surname cures: a second-name list becomes pools by kind (6 (f)), so its wrong-sex entries
  are cured by each culture's feminine rule (Norse "-dottir", Slavic "-a", Latin and Greek feminines, Celtic "ní"), its
  two spellings by keeping one, its dynasties, famous men, offices and classes by leaving the pools (each culture's
  DATA line above). THEY DO NOT TOUCH, and these STAND and go on as ruled: the slur (the South Asian U4, now, both lists);
  the given names' cures (gods, wrong sex, another world, modern names; each culture's section names what its samples
  showed); the town names' halves. THE ORDER for a builder: the slur; the given names and town halves (point 5 (h)); then
  the forms' mechanism (NF-1 below) with each culture's pools as data in the order the chair rules them; the
  South-Asian- and Mesoamerican-inspired only after their research (N-12 point 6 (e)).
- **THE LISTS' AGE AGAINST EACH CULTURE'S MEDIEVAL FRAME** (the chair's order of about 06:19 UTC; one line a culture,
  for its ruling; the works a person with a library should check before anything is built in brackets):
  - GERMANIC: the list is MODERN IN ORDER (today's commonest German surnames, ranked) though its kinds are medieval; the
    medieval form was a byname of five kinds fixing into a family name in the 13th to 15th centuries, a woman's "-in"
    (Kohlheim and Kohlheim, "Duden Familiennamen", 2005; Kunze, "dtv-Atlas Namenkunde", 1998).
  - NORSE: the list is a son's form in MODERN SCANDINAVIAN SPELLING (Eriksson, Andersson, Svensson); the medieval form was
    the Old Norse genitive with "son" or "dóttir", never hereditary (Lind, "Norsk-isländska personbinamn", 1920 to 1921;
    Peterson, "Nordiskt runnamnslexikon", 2007).
  - CELTIC: the list is MODERN, anglicized Irish and Scottish family names; the medieval form was "mac" or "ingen" with
    the father's name, and the "Ua"/"Mac" kindred names of the 10th to 12th centuries (MacLysaght, "The Surnames of
    Ireland", 1985; Morgan and Morgan, "Welsh Surnames", 1985).
  - SLAVIC: the list is MODERN, Russian and Serbian family names; the medieval form was a given name with the father's
    ("Ivan Petrov syn"), "-ovich" for princes, family names only from the 15th and 16th centuries among the great
    (Unbegaun, "Russian Surnames", 1972).
  - LATIN: the list is ROME'S, an older world than the medieval (cognomina); its medieval heir was a given name with the
    father's ("di Pietro", "-ez"), a place or a trade, Italian town family names from the 12th century; this seat
    proposes Rome, by the houses N-12 point 4 ruled (Salway, "What's in a Name?", 1994).
  - GREEK: the list is OF THE MEDIEVAL FRAME (the great families of the medieval Greek empire) for the great, against a
    profile that evokes the older polis; this seat proposes the polis for the many and the empire's houses for the great
    (the Lexicon of Greek Personal Names, its introductions).
  - THE FIVE: another reader's.
- **THE FOOTING, GRADED** (the chair's order of 06:01 UTC, which reached this seat after its line): every source of the
  six is a search's summary (a map) or RECALLED; THE COUNTER-CLAIM WAS NOT ASKED TWICE FOR EVERY FORM at this seat; the
  works named above are the ones to check. THE PLAIN FORM is proposed wherever a table would need a gloss.
- **THE EAST-ASIAN-INSPIRED ORDER AT PRINT** (N-8 point 7 (d)): ANOTHER READER'S, for its forms; this seat's finding on
  the mechanism: DUE WITH THE FORMS, NOT BEFORE. Every reader of (1b)
  that takes the last word as the family part would read a family-first name backwards today; once the parts are stored
  (NF-2) and the readers read them (NF-3), the order is one more column of the table.
- **A TITLE BEFORE A NAME** (`src/data/faceHonorifics.js`, the owner's "Pastor Robert Thomas"): the honorific, then the
  whole name as formed, then the generation's mark: "Master Smith Hans Schmidt the Younger", "Lord Konrad von
  Falkenburg", "Elder Gudrun Thorvaldsdottir", "Priest Symeon son of Basileios". The number is the sovereign's alone and
  follows the given name ("King Konrad III von Hohenburg"); a Norse ruler's byname likewise ("Harald the Mighty"). A
  possessive of a name ending "son of X", "of <city>" or "the Younger" reads badly: a sentence's possessive takes the
  later mention's word (NF-3).
- **THE BLEND** (`resolveNameCulture`, 88% of blended people's two names of no common culture, (1a)): a blended person
  takes ONE culture, drawn once, of the blend's own (N-11 point 6), and that culture's forms whole.

## (5) THE UNITS FOR A BUILDER, IN ORDER, EACH RED FIRST

- **NF-1 THE TABLE AND THE MAKER, KEYED BY CULTURE FROM THE FIRST COMMIT** (N-8 point 6 (b)): a table of forms (culture,
  form, parts, particles, weights by standing and tier, a woman's form) and one maker that reads the person: culture,
  sex, standing (the noble power, the lord's and ruler's houses, the high faces), the face's trade, the town's noble
  powers, the tier. RED FIRST: over the 720 the forms' shares by culture, standing and tier against the table (none
  today). Each culture's rows join as data when the chair rules them; six are tabled here.
- **NF-2 THE STORED SHAPE OF A NEW BIRTH**: the printed whole stays in `name`; the parts (given, second, the form, the
  house where one is borne, the generation's mark) are stored beside it. A NEW STORED SHAPE: THE OWNER'S TO GRANT
  (COMMON point 8). Old towns are read and never renamed: a card without parts reads by today's rule; the stored saves of
  (1f) print as before, by test.
- **NF-3 EVERY READER OF (1b)**: `laterMentionWords` reads the parts (the family part, else the given name; never a
  particle, a number or a generation's mark), with today's rule for a card without parts; the renames' re-derivations
  (`townRename.js`, `factionRename.js`) move with it; the rename guard compares parts; the qualifier readers know the
  generation's mark; the families guard (`powerKind.js:63`) reads no person's name; `rosterFrame.js` and
  `traditionDescription.js` take whole words; the narrative function's linker gets a floor for one-word names.
- **NF-4 NO TWO PEOPLE OF A TOWN SHARE A WHOLE NAME, AT THE DRAW**: a deterministic re-pick within the form's pool,
  keyed by the card's id, so no stream moves; the bracket qualifier stays only for old towns; THE VEILED CARD'S AGE
  EPITHET RETIRES, since "the Younger" now means a namesake parent; the crisis stand-in and the successor are checked
  too. RED FIRST: today 170 people of the 1,080 drew a whole name twice (1e).
- **NF-5 KIN SHARE WHAT KIN SHARE**: the family tie's lines read the names: "half-siblings raised in one house" and
  "cousins" of one house need the shared part, "married into" and "in-laws" need two; a noble power's kin share its
  house; the lord's poorer kin (Celtic C3). PROOF: every tie whose line names blood kin of one house shares the part.
- **NF-6 THE SUCCESSOR AND THE STAND-IN TAKE THE FORMS**: `successorNpc.js`'s 27 one-word names of no culture retire.
- **NF-7 THE BLEND**, as (4).
- **THE PROOF, WHOLE**: over the 720 and fresh births, the forms' shares by culture, standing and tier against the
  table; NO NAME THAT IMPLIES NOBILITY outside the noble standing beyond the ruled shares (the high's quarter; the Celtic
  lord's kin and the Latin emperor's nomen by their exceptions, if ruled); sex honoured (no man's form on a woman: today
  Norse 1,359 of 1,359, Slavic 974 of 1,239, Celtic 511 of 1,278); kin sharing what kin share; no whole name twice.
- **WHAT MOVES, FOR THE CHAIR'S SIGNING**: the generator golden master, the goal hashes and the dossier prose manifest
  (the tie lines are drawn on keys that hold names), and the five pins of a born name (1f). Old saves do not move.
- **FILES ANOTHER LANE IS WRITING**: `src/data/namingData.js` and `src/data/faceHonorifics.js` are the South Asian
  lane's (U4; the honorific cells after U1b; N-12 point 7 (b): the cultures' builder writes the cultures' data). The
  forms' builder comes after it, or the chair joins the two.

## THE CHAIR'S RULINGS MET, JUDGED (COMMON point 13)

- N-12 point 6 (d) (4), A NUMBER FOR THE HEADS OF RULING AND NOBLE HOUSES: AMENDED BY N-15 point 4 (c), and this
  seat's finding agrees: it was too wide. Of the six cultures closed here,
  a number is period-true for none in life (Norse, Slavic, Latin, Greek: RECALLED; Germanic: a sovereign's, G-S4 and
  the chair's own read of the numismatic note). Proposed: a number for the ruler of a Royal seat or Palace alone, where the
  culture's table gives one (Germanic); elsewhere the culture's own mark (a byname, the father's full name).
- N-12 point 6 (d) (3), now N-15 point 4 (a) (ii), the small share "to those whom that world itself would give it":
  two worlds give it widely, by descent or by grant and never by chance: the Celtic lord's poorer kin; the Latin
  emperor's family name. "A quarter of the high" in the other tables is this seat's proposal of whom each world gave it
  (a great family's younger children in its church and its commands), the chair's to rule culture by culture.
- N-12 point 6 (c), the answer to the owner: its "the two largest kinds, place and parent" is England's; in the
  owner's own picture, the German, the trade's name is the most borne (Germanic section). N-15 READ AT THIS SEAT'S
  CLOSE (its message of 05:55 UTC reached no turn of this seat): the six cultures closed here were begun before it was
  read and are reshaped to it: each opens with its rule and reasons; the owner's English claims are judged for the
  Germanic alone; each table's forms are that world's own, with "none in this world" where it had none.
- N-12 point 5 (e), "GREAT KHAN" (to be checked in passing): ANOTHER READER'S (the Steppe-inspired culture).
