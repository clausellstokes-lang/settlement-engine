# STATE: round 1, voices (rumours, the clerk's answers, voices, the quote on a card, what every power says)

Lane lane/r1-voices-2026-12-25, cut from 686072c3. The list is voices.md beside this file.

## What stands

- 1, 10, 11: cured. A half right verdict speaks of the tale and clears nobody (src/data/rumors/rumorLines.js from its table). A verdict the maker
  took from the ready ones before is said anew where it is read, the record unchanged (src/domain/rumors/rumourEdits.js). The wrong pair of a
  half right tale of bad blood is never a pair the record has at odds (src/domain/rumors/townRumors.js).
- 2: cured. The two tellings that name one alone are said only where exactly one power gains (src/domain/rumors/rumorWords.js, fitsTheStakes).
- 3: cured. The rookery stands for the trade in secrets (src/domain/voices/houseFamily.js); its rumours keep their ids.
- 4: cured for a rumour's house and the crisis hooks (src/domain/display/houseNamedPlainly.js). Other surfaces: next.
- 9, 12: cured. A small tale is passed over where the card, the hook or a hidden tie of the one it names bears it out, and where the trade has
  no such fault (src/domain/rumors/heldByTheCard.js). A rumour its maker wrote on keeps its id.
- 13: cured. A teller is met only at a house that has one (src/data/rumors/rumorLineDeclarations.js, TELLER_HOUSES).
- 7: the houses' own lines are cured (src/data/houseNameLinesByCulture.js). The spoken lines: next.

## What is next

5, 6, 7 (spoken lines), 8, 14, 15, 16.

## How to run the proof again

- npx vitest run tests/domain/coherence/round1VoicesRumours.test.js tests/domain/rumors
