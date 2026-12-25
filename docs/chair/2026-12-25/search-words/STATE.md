# SEARCH WORDS: the search learns the words players use

Lane: lane/search-words-2026-12-25, on base e604dbd5d4 (lane/coherence-2026-12-24, merged). Everything of the order S1 to S7 stands and is
green but for what "Red and why" names, none of it of this lane. The breaking agent's findings stand at the end.

## What a game master has now
Type the player's word into the dossier's search line. Measured on 72 settlements that nobody had looked at (seed last-look, turn 7: six
sizes, all thirteen cultures, 26 under a crisis), each BORN AS THE FORGE BUTTON BEARS IT (`birthConfig` after `loadGenerationLawPayloads`),
637 player's words with a hand-written right answer, 45864 askings, in 34106 of them the thing is there:

| | base e604dbd5d4 | now |
|---|---|---|
| a right thing found | 13126 (38 in 100) | 33687 (99 in 100) |
| nothing found though it is there | 18395 (54 in 100) | 286 (1 in 100) |
| a wrong thing first, or no right one | 4337 (13 in 100) | 329 (1 in 100) |

Both columns use the same answer key. (Wrong first counts some askings that are also right further down, so the rows add to more than the
whole.) A good part of what is left is the key's own fault ("hire" wants a plot hook, "sage" a past event).

What the real births showed: the proof and the two dossierSearchWords tests first bore their settlements bare, without the laws and the
living content of a birth. Set to the button's births, the withholding test held without a change (9 of 9, and on 25 further settlements
of every size); the proof stood at 33762 right of 34156 before any cure (seed real-birth, turn 9). The new content asked for rows: the
creditors and their agent under "bank", "loan", "money", "debt"; the boat-master under "shipwright"; the beast trainers under "horse" and
"stable"; and in a small place that only brings a thing in, the good itself (cloth, flour, furs, meat, fish). "Work" no longer takes a
salt works for work. One test of the order was set to the new truth: a council sits where a lord lives, so "lord" is answered by the seat
first (S2), and the page it is compared with now holds the seat too.
Run again: `sh docs/chair/2026-12-25/search-words/proof.sh --seed last-look --turn 7` (half a minute, four processes); the base:
the same with `--search <a folder that holds the base's src and a link to node_modules>`. `proof.mjs --eye 200 --seed <word>` prints
results to read.
200 results were read by eye on 72 further settlements (seed eye-1, turn 3). What made one stop, and was cured: "supplies" found Charcoal
supply first; "healer" found Healing waters before the house of worship; "brewer" found the maltster before the brewer.

## Where it stands
- `src/domain/dossier/dossierSearchMatch.js`: the one matcher; its head lists every step of the order.
- `src/domain/dossier/dossierSearchWords.js`: the table, 320 rows and 1447 common words (113 rows before), and `SEARCH_SEAT_WORDS`.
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
S6. Seven proofs over twelve settlements and every kind of reader, one of them under a share with more hidden, two settlements with a criminal
power in the seat (tests/security/dossierSearchPages.test.jsx), for the five new kinds: every string of theirs stands on their page; what is
found is drawn; who rules is answered by the very head the Power page prints. For every kind: a word neither served nor printed finds
nothing but by the table; two records that differ only in what is withheld answer every word alike; a figure no page prints orders no people. On a shared page the one who rules is titled and drawn as the People page has them.
A shown thing is still found, as on the base, by its stored spelling too (a house by its catalogue name). A past event and a tension are found
by what the History page prints of them, and the results make no heading and no count for a thing their page does not draw.
S7. One key press on a metropolis (541 things): 2 ms in the middle and 5 at the slow end; the base 3.5 and 20.6 (493 things). The list of things is
made once, at the first letter: about 110 ms, the base 43 (the rumours and the crisis are composed then). The table stays in the late chunk
(dossierSearch, 104 KB, not in the first paint's closure of the built site).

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
tests/domain/titleKeyDoor127.test.js (1); and in tests/lint, by the same names as on the base: tuningRegister, noLegacyFactionReaders,
presumedThings, presumptionClasses, styleLaw, nameListColumns, mutationCoverageManifest, observedShapeReaders, writerReach. None names a file
of this lane.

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

## What the breaking agent proved, and what was done
1 to 3. GUARANTEED on a shared page: the search reads the very record the page is handed, for every kind; who rules is answered, titled and
drawn as the Power and People pages have it, whatever the share hides more. Proofs (5) and (7), (7) red over the code before.
4. A rumour, a group of arms and a reader's crisis opened under the sticky bars: a rule of this lane outweighed the page's. CURED: the rule
is gone; seen in the real app at 1440 and 390, maker and reader, each place clear of the bars.
5. A record saved with a broken trade or arms list took the dossier down. CURED: such a family is left out, the rest is searched.
6. A person's name was read as a compound ("rats" in Balderat); "axes" missed the axe. CURED; a compound's end now stands under the table's words.
7. "siege" gave a siege long past before the one that runs. CURED.
8. A settlement called Lord Harbour lost the word "lord"; "who rules in" and "'s ruler" were not read. CURED.
9. GUARANTEED: a figure no page prints orders no people for a reader. Proof (6).
10. "hire" and "labourer" listed every plot hook. CURED: only "job", "work" and "quest" ask for hooks.
11. "where does salt come from", "head of the watch", "works": CURED. "does salt come by road" finds nothing where the salt is made there or
is wanting: LEFT (no thing holds both words).
12. The older kinds and stored spellings: as on the base, named above, LEFT for the chair.
Its second look, at what had changed: 1 to 3 were half cured (the five new kinds alone), and are now cured whole, as said there. "salt" had lost
three texts that hold "salted" and "salting": CURED. "leader of the guard", "master of thieves": CURED. Cures no test held now have one:
"hire" and the plot hooks, the words of a question, a good's trade route. Held by no test: that an opened place stands clear of the
bars (seen in the browser alone).
The maker's own player view, which no page of the site mounts today, is searched by the players' copy for all but the five new kinds.
