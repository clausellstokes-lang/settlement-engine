# SEARCH WORDS: the search learns the words players use

Lane: lane/search-words-2026-12-25, on base e604dbd5d4 (lane/coherence-2026-12-24, merged). Everything of the order S1 to S7 stands and is
green but for what "Red and why" names, none of it of this lane. The breaking agent's findings stand at the end.

## What a game master has now
Type the player's word into the dossier's search line. Measured on 72 settlements that were NOT used for tuning (seed last-unseen, turn 9:
six sizes, all thirteen cultures, 33 under a crisis), 637 player's words with a hand-written right answer, 45864 askings, in 33989 of them the
thing is there:

| | base e604dbd5d4 | now |
|---|---|---|
| a right thing found | 12491 (37 in 100) | 33411 (98 in 100) |
| nothing found though it is there | 18800 (55 in 100) | 352 (1 in 100) |
| a wrong thing first, or no right one | 4338 (13 in 100) | 405 (1 in 100) |

Both columns use the same answer key. The key was corrected while the table was tuned on two other sets of 72, never on this set; a good
part of the 352 are faults of the key ("letter" taken for "Credit letters", "fur" for a surname). The rows' last small additions (a good
"Replacement arms" for the smith's words, the river ferry for "port") came after this measure.
Run again: `sh docs/chair/2026-12-25/search-words/proof.sh --seed last-unseen --turn 9` (half a minute, four processes); the base:
the same with `--search <a folder that holds the base's src and a link to node_modules>`. `proof.mjs --eye 200 --seed <word>` prints
results to read.
200 results were read by eye on 72 further settlements (seed eye-1, turn 3). What made one stop, and was cured: "supplies" found Charcoal
supply first; "healer" found Healing waters before the house of worship; "brewer" found the maltster before the brewer.

## Where it stands
- `src/domain/dossier/dossierSearchMatch.js`: the one matcher; its head lists every step of the order.
- `src/domain/dossier/dossierSearchWords.js`: the table, 318 rows and 1446 common words (113 rows before), and `SEARCH_SEAT_WORDS`.
- `src/domain/dossier/dossierSearchPages.js`: the seat, goods, forces, crisis and rumours, read by their pages' own functions.
- `src/domain/dossier/searchPlaces.js`, `src/components/dossier/openPageAt.js`: where a thing stands on its page, and the opening there.
- `src/domain/dossier/dossierSearch.js`: joins them; ranks.
- `src/components/dossier/DossierSearchResults.jsx`, `GoodFound.jsx`; a piece each in PowerTab, DefenseTab, CrisisTab, RumorsTab;
  one address in OverviewTab; two rules in `src/styles/organicChrome.css`.
- Tests: `tests/domain/dossier/dossierSearch{Words,Match,Pages,Seat,Players}.test.js`, `tests/security/dossierSearch{Words,Pages}.test.js(x)`,
  `tests/security/dossierSearchExampleWithheld.test.js`, `tests/ui/dossierSearchNewKinds.test.jsx`; `tests/fixtures/dossierSearch/`.

## Each point of the order
S1. Every house, service, title, office, good, kind of tie and kind of feast of the catalogue is reached by at least one common word; the test
says so and lists the exceptions: the held rows (no word reaches them, as ruled), "Trade brokerage" (its name holds a held one; "trade"
as typed finds it), two keys no page prints. Verbs in every form, both numbers, questions.
S2. The holder of the seat, then the Power page's head, then the power that rules, first under every word that asks; an empty seat answers with
what that page says of it.
S3. A typed word counts from the start of a word; in a name also at a compound's end (four letters or more; ends that are no compound are listed).
Over 36 settlements this took away 10761 results that only held the letters ("son" in "person", "king" in "making", "eat" in "great",
"ship" in "worship", "ale" in "tales", "gem" in "judgement") and lost four right ones of 6534: three cured by the table (port, blackmail), one was "feud" in
"feudal", which was none. A word of the table is typed whole, so it no longer begins another word of a text ("quest" in "question").
S4. The five kinds are found, drawn and opened at their place, for the maker and for a reader, at a desk and on a phone.
S5. See the head of the matcher. A plot hook stands under the person, house, power, event, tension, conflict or crisis it is about. A hook asked
for as a hook ("quest", "work", "plot hooks") is the thing itself.
S6. Four proofs over twelve settlements and three kinds of reader (tests/security/dossierSearchPages.test.jsx): what is found stands on that
page; what is found is drawn; a word neither served nor printed finds nothing but by the table; two records that differ only in what is
withheld answer every word alike. Cured on the way: the stored kind of a past event and of a tension, which no page prints, is no
longer searched on a reader's page; the results make no heading and no count for a thing their page does not draw.
S7. One key press on a metropolis (541 things): 2.2 ms in the middle and 4.6 at the slow end; the base 3.5 and 20.6 (493 things). The list of things is
made once, at the first letter: 113 ms, the base 43 (the rumours and the crisis are composed then). The table stays in the late chunk.

## New words for a reader
NONE is written. What the new results print are the pages' own words, letter for letter:
1. "Who runs this settlement": the name of the seat's result (the Power page's head). 2. "Trade route": the label under a good (the Economics page's own).
3. "Exports", "Imports", "Produced locally", "Needed, and not brought in", "Brought in and sold on": beside a good (that page's heads, its key's
words). 4. "Fortifications", "Standing forces", "Contracted forces", "Monster response", "Arcane defence": a group's name (the Defence
page's). 5. "Hook": under a crisis on a reader's page (the Overview's).

## The pages, and what can be found
Overview: the crisis (a reader's). Crisis: each crisis, its cast, levers and what is seen first. Plot hooks: each. Institutions, Services: each. Economics: each good, its
lists, its trade route. Resources: each chain. Power: the seat, each power. Defence: each group of arms. NPCs: each person. Relationships: neighbours,
ties, conflicts. Traditions: each. History: each event, each tension. Rumours: each of the settlement's own.
NOT FOUND, named and left: Economics: income, the flows, the shadow economy; Defence: the five threats, the kinds of crime, public order, supporting
capabilities; Power: legitimacy, the ladder, the ties between powers; Overview: the place and arrival prose, systems health; History: the
founding; the pages Daily life, Magic, Faith, War, Outlook, Foundations, Guidance; the rumours of the wider realm; notes, versions, chronicle. A reader's page
finds the prose shipped with it. Each would need its page's function, a piece to draw it and a place in the S6 proof.

## Red and why
Of this lane: none. Red on the base alike, by the same names: tests/components/historyTab.test.jsx (1), tests/lint/ruinFilterRoster.walker.test.js (2),
tests/ui/safetyReaderBytes.test.jsx (1), tests/lint/governmentNeverAPower.walker.test.js (2), tests/security/houseDescEyeClosed.test.jsx (1),
tests/domain/titleKeyDoor127.test.js (1).

## Tests set to the new truth, each with its reason in the file
dossierSearchWords.test.js (steps, forge, the count, the vocabulary), entityIndex.test.js (an office before the beginning of a name's word; a
hook after the person), dossierSearchTraditions.test.js (a name no thing bears is read word by word: a shown rite may answer, never the other
one), dossier.smoke.test.jsx (the order of the groups), tests/security/dossierSearchWords.test.js (both numbers, readings, the seat; the held
rows are now kept by the search itself, proved over the whole table: case b2).

## Decisions to veto
1. An own word of the table in a name (2.5 down) stands before a text that holds the typed word, and under a whole word of a name.
2. A question's reading is taken only where the one before found no thing by name, office or kind.
3. A tie that says the word stands before other texts that do.
4. The words of a good in brackets only explain it ("Timber (for large vessels)" is found by "vessels" as a text).
5. A tradition's own name only mentions; its act and its element say what it is.
6. The results stay grouped by page, so a page's text-only mentions follow its best thing before the next page begins.
