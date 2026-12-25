# SEARCH WORDS: the search learns the words players use

Lane: lane/search-words-2026-12-25, from lane/coherence-2026-12-24 at 70f48e47.
UNDER WAY AGAIN on base e604dbd5d4. The binding proofs (S6) are green: tests/security/dossierSearchWords.test.js,
dossierSearchExampleWithheld.test.js and the new dossierSearchPages.test.jsx (seat, goods, forces, crisis, rumours; twelve settlements,
three kinds of reader). The five new kinds are drawn and open at their place (tests/ui/dossierSearchNewKinds.test.jsx, desk and phone).
The rules have their tests (tests/domain/dossier/dossierSearch{Match,Pages,Seat,Players}.test.js); the old red ones are set to the new
truth. The table has 318 rows and 1446 words; every house, service, title, office, good and tie of the catalogue is reached.
STILL TO DO: 200 results by eye, the last measure on unseen settlements, the browser, the breaking agent, this file rewritten.
The sections below are the FIRST builder's and are being replaced.

## What is done
- `src/domain/dossier/dossierSearchMatch.js` (new): the one matcher. A typed word counts from the start of a word; in a name also
  at a compound's end (`NO_COMPOUND` lists the ends that are none); singular and plural alike; the steps of the order are listed
  in its head (add there: 1.9 is the most a plot hook's heading gives, 2.55 the most a past event's, 1.5 their own words;
  own words fall by 0.004 a place). It also reads a question ("where can we sleep").
- `src/domain/dossier/dossierSearchPages.js` (new): what the pages print and the search did not hold: the seat (who rules),
  goods, armed forces, crisis, rumours. The heads of both files name test files that DO NOT EXIST YET.
- `src/domain/dossier/dossierSearch.js`: joins both; new ranking; who rules is answered from the record; the held rows take no
  common word; a plot hook stands under who it is about.
- `src/domain/dossier/dossierSearchWords.js`: the table, 267 rows and 1235 common words (113 rows before), and `SEARCH_SEAT_WORDS`.
  Its HEAD COMMENT is still the old one.
- `tests/fixtures/dossierSearch/playersWords.js`: 637 player's words with a hand-written right answer.
- `proof.mjs` and `proof.sh` in this folder.
- `tests/lint/legacyFactionReaders/noLegacyFactionReaders.core.mjs`: the line key of dossierSearch.js moved from 335 to 298.

## The proof so far (637 words, 72 settlements, six sizes, thirteen cultures, 35 with a crisis; 45864 askings)
Both columns use the same, latest answer key. In 33687 askings the thing is there.

| | before (70f48e47) | now |
|---|---|---|
| a right thing found | 12448 | 32855 |
| nothing found though it is there | 18710 | 525 |
| something found, no right thing | 2529 | 307 |
| a wrong thing first (part of the rows above) | 4154 | 720 |

Read these with care: the answer key and the table were tuned in turns against the SAME 72 settlements by the same hand (six
rounds; the key was made narrower where it was loose and wider where an answer was fair). They have not been measured on
other settlements. Do that before quoting them. The goal (0 nothing) is not reached. 200 results have NOT been read by eye.
The count of 525 holds real gaps and faults of the key both; the largest: train and training (thorp), "who guards the gate",
"report a crime", caravan, courier, wool, teleport.

Run again: `sh docs/chair/2026-12-25/search-words/proof.sh` (about 45 seconds, four processes; the sums, then every bad word
with one example). Before: unpack `git archive 70f48e47 src package.json` in a folder with a link to node_modules, then
`proof.sh --search <that folder>`. `proof.mjs --eye 200` prints 200 results to read (one process, about two and a half minutes).

On the chair's town (seed friday-game, town), seen by hand in an early round: sleep, mayor, who rules, healer, wizard, mage, god,
rumours, married, ruler, armour, festival, captain, law, salt each find a right thing first; gem finds nothing (no longer
"judgement"); stable and enchant find nothing. "bribe" finds one person by the text.

## Which checks ran
- Green on this commit's code: `npm run typecheck:domain:strict`, `npm run typecheck:ratchet`. eslint was green on the touched
  folders just before the last small type fixes; the push hook runs the whole lint again.
- vitest: one run of nine files, stopped by a time limit of 280 seconds. Only three files reported:
  - `tests/domain/dossier/dossierSearchWords.test.js`: 8 of 19 red
  - `tests/domain/dossierSearchTraditions.test.js`: 2 of 10 red
  - `tests/domain/titleKeyDoor127.test.js`: 1 of 16 red
- NO RESULT (never finished): `tests/security/dossierSearchWords.test.js`, `tests/security/dossierSearchExampleWithheld.test.js`,
  `tests/lib/searchLetters.test.js`, `tests/ui/searchExactNameLandsOpen.test.jsx`, `tests/domain/dossier/houseNamesDossierBatch.test.js`,
  `tests/domain/dossier/basePowerNamesSearch.test.js`. So S6 (a shared page betrays nothing) is NOT proved for this code.
- Not run: every other test that uses the search, the walkers, the whole gate.

## Red and why
In dossierSearchWords.test.js (to be set to the new truth on purpose, each with its reason in one line; read each first, since a
red one may also be a true fault):
1. "forge" does not bring up the scribes: `forge` is now a common word of the smiths' row.
2. "forger" finds the scribe and his services: scores and lists changed.
3. THE COUNT: more rows and words (count anew).
4. a thing found by a common word never opens as a typed name: a bound on the old scores (own words were below 2, now 2.5 down).
   The law itself (never MATCH.EXACT) must stay.
5. every own word is one the catalogue can print: the vocabulary of the test does not hold tie types, tradition acts, crisis,
   tension and event names, trade heads, force labels, kinds, office forms; some own words may truly be unprintable: remove those.
6. no common word is held by its own row, none stands twice: twice is clean. The first half is broken on purpose: a player also
   types "repair" or "tax". `searchOwnWordsFor` leaves out the own words that hold the typed word, since the word finds them itself.
7. an own word inside a longer word finds nothing. NOT LOOKED INTO.
8. the order of the four steps: new steps.
In dossierSearchTraditions.test.js: a rite the owner's set does not hold must find nothing (two tests). NOT LOOKED INTO; perhaps
only the act and element kinds or a word of the table, perhaps a true fault.
In titleKeyDoor127.test.js: dossierSearch.js reads `npc.title` in one more place (the `kinds` of a person): list it with its
reason, or read it through the door.

## Half done
- `src/components/dossier/DossierSearchResults.jsx` is untouched. Its RENDERERS know no `seat`, `good`, `force`, `crisis`, `rumour`:
  such a result is left out quietly. The proof above counts the search's list, so it is AHEAD of what a person sees: "salt",
  "rumours" and the government line are found and not yet drawn.
- The wrong-first list still holds: work and job (a power's text before the hooks), trial (The Heresy Trial), sage, research.

## Not begun
- Drawing and opening the five new kinds; opening the Rumours page at one rumour; `DossierSearchBar.jsx`, `dossierSearchExample.js`.
- The new tests: dossierSearchMatch, dossierSearchPages (domain and security), dossierSearchSeat, dossierSearchPlayers.
- S7: one key press on a metropolis, before and after; the late chunk looked at.
- The full list of the pages (S4), the list of right hits lost by S3, the reading by eye, the breaking agent, the gates.
- New sentences for a reader: NONE written so far.

## Decisions taken
1. The words of the pages stay data: nothing new is printed; a new result is to be drawn by the page's own component.
2. Who rules: the holder (6), then the government line (5.9), then the ruling power (5.8), by `seatHeadOf` and `rulingChainOf`.
3. A question is read in turns: as typed, without the question's small words, without the asking verb and the place, then word by
   word (each must be held). The next reading is taken only where no thing was found by name, office or kind.
4. An institution's category, a person's office and a tie's type count as a kind (2.9); a rumour's telling counts as text.
5. A past event and a plot hook only mention a thing, so they stand under the thing.
6. The held rows (`SEARCH_HELD_ROWS`) still take no common word, now also their goods.
7. In the table persons and houses come before services; the own words are ordered, the best answer first.

## Holes known and left so far
Incomes, supply chains, threat rows, kinds of crime, public order, daily life, magic, outlook, foundations, the owner's arrival and
identity prose, rumours of the realm ledger, notes and chronicle. Results stay grouped by page, so a page's text-only mentions
follow its best thing before the next page's.

## The next three steps, in order
1. Run `tests/security/dossierSearchWords.test.js` and `dossierSearchExampleWithheld.test.js` ALONE, each in its own run
   (`GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 <file>`; allow ten minutes). Cure what is
   true. Look into red 7 and the two rites. Then set the other red tests to the new truth, and write the two security proofs for
   seat, goods, forces, crisis and rumours on a shared page and in the player's view.
2. Draw the five kinds in `DossierSearchResults.jsx`: seat by the head rows of `PowerTab.jsx`, force by the group card of
   `DefenseTab.jsx`, crisis by `CrisisSection` of `CrisisTab.jsx`, rumour by the card of `RumorsTab.jsx` with a focus at
   `rumourAddressOf(row)`, good by a small new piece (name, its lists, its trade route; `EconomicsTab.jsx` is another builder's).
   `DossierSearchBar.jsx` opens the best result: it must open the Rumours page at the rumour.
3. Measure on NEW settlements (change the seed in proof.mjs), close what finds nothing, read 200 by eye, measure a key press, write
   the tests of the rules, then the breaking agent, the gates and the last commit ("SEARCH ENDS:").
