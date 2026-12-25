# Power cards: where this lane stands

Branch: `lane/cards-true-2026-12-24`. Base for every comparison: `e604dbd5d4` (merged in).

The rule: a power's card says nothing that is not so of the settlement as it stands, at its birth and after every change, and one
function answers for both (`src/generators/power/ownLines.js :: ownLinesToday`, `src/generators/power/rosterText.js :: standingToday`).

## What stands

- The five commits up to `842fa7229d`: the seat's words, the place on the list, the army, the clergy, armed people, the trades.
- A power renamed and named back. The ordinary words some of the forge's lines open with stay through a renaming:
  `src/domain/powerNameMatch.js :: ordinaryOpeningOf`, read by the renaming (`factionRename.js`) and by the guard (`powerNameHeld.js`).
- What a crisis is to a power, from the crisis's kind and the power's: `src/domain/crisis/crisisCast.js :: TOUCHED_BY_KIND`.
- Religion as the ruler where nobody of the clergy stands takes a ready line, at a birth too: `ownLines.js :: untrueLineOf`.

## Places that read a card's sentence by its words to decide something

| Place | What it reads | State |
| --- | --- | --- |
| `domain/crisis/crisisCast.js :: raisedReasonOf` | the sentence a crisis wrote on a card | two rows were made wrong by this lane (newcomers and the trades, the war and the faith): by kind now. The other rows read a power the crisis itself raised, or a sentence this lane does not take away |
| `domain/dossier/powerStrata.js` | the forge's own lines, to say whom a line speaks of | not touched by this lane |
| `domain/factions/clergyLines.js` | the two lines of the clergy's margins and weight | right: works before the last word on the lines |
| `generators/power/claimStanding.js` | the forge's lines a word denies | right: called by the one function |
| `generators/power/rosterText.js`, `generators/power/factionStanding.js` | the sentences on a power's place | right: the same writer lays them |
| `generators/density/applyDensityLaw.js` | the line under a noble | right: at a birth, before the last word |
| `domain/townEdit/powerCards.js` | the sentences on a power's place, to lay them again | right |

## What is next

The check by a fresh reader, the measure over births and changes, the gates.
