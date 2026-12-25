# Power cards: where this lane stands

Branch: `lane/cards-true-2026-12-24`. Base for every comparison: `e604dbd5d4` (merged in).

The rule: a power's card says nothing that is not so of the settlement as it stands, at its birth and after every change, and one
function answers for both (`src/generators/power/ownLines.js :: ownLinesToday`, `src/generators/power/rosterText.js :: standingToday`).

## What stands

- The five commits up to `842fa7229d`: the seat's words, the place on the list, the army, the clergy, armed people, the trades.
- A birth and a change lay a card by one function: `src/generators/power/cardsToday.js`, asked by `tiesToday.js :: powersAtTheEnd` and by
  `src/domain/townEdit/powerCards.js`.
- A power renamed and named back. The ordinary words some of the forge's lines open with stay through a renaming:
  `src/domain/powerNameMatch.js :: ordinaryOpeningOf`, read by the renaming (`factionRename.js`) and by the guard (`powerNameHeld.js`).
  At the next change a renamed power's card is laid under the forge's name and takes the maker's (`powerCards.js`).
- What a crisis is to a power, from the crisis's kind and the power's: `src/domain/crisis/crisisCast.js :: TOUCHED_BY_KIND`. In the
  smallest places the merchants and the artisans whom their houses alone raised have the same reason now, also where no guild stands.
- Religion as the ruler where nobody of the clergy stands takes a ready line, at a birth too: `ownLines.js :: untrueLineOf`.
- From the first check: every line on armed people that was left, a second armed company's among them; a word below Significant beside
  a commander of weight; the clergy's weight, the practitioners and the criminals' shadows go both ways; a priest who has no house
  stands by their title; a war that pays is told of the trades alone.

## Places that read a card's sentence by its words to decide something

| Place | What it reads | State |
| --- | --- | --- |
| `domain/crisis/crisisCast.js :: raisedReasonOf` | the sentence a crisis wrote on a card | two rows were made wrong by this lane (newcomers and the trades, the war and the faith): by kind now. The other rows read a power the crisis itself raised, or a sentence this lane does not take away |
| `domain/dossier/powerStrata.js` | the forge's lines that say one kind governs | right: this lane moves none of them |
| `domain/display/governanceAccount.js` | the lines of the powers a fracture raised | right: those powers keep their own line |
| `domain/seat/readerFace.js` | the sentences on a power's place | right: the same list the laying of a card reads |
| `domain/coherence/seatHolderFindings.js` | the lines on who holds the seat | right |
| `domain/factions/clergyLines.js` | the two lines of the clergy's margins and weight | right: works before the last word on the lines |
| `generators/power/claimStanding.js` | the forge's lines a word denies | right: called by the one function |
| `generators/power/rosterText.js`, `generators/power/factionStanding.js` | the sentences on a power's place | right: the same writer lays them |
| `generators/density/applyDensityLaw.js` | the line under a noble | right: at a birth, before the last word |
| `domain/townEdit/powerCards.js` | the sentences on a power's place, to lay them again | right |

## Listed, not cured (the base has them too, and none is of this lane's rules)

- A crisis's other reasons (a war that costs, a revolt, an occupation, a succession) still follow the sentence on the card, so two powers
  of one kind can have different ones: `crisisCast.js :: RAISED_BY_CRISIS`. Curing it moves the reasons of births.
- The Military as the ruler, and its ready lines, speak of those who carry arms also where no armed house stands.
- "Wizard towers and mage guilds", "Mages who act together" and the ruler's line of the Arcane where nobody works magic.
- Merchants of a strong word "without yet being the dominant commercial voice".
- An institution of the maker's own counts as nobody armed and nobody of the clergy.
- After a name with "The" is given and taken back, some sentences that are no card keep the article.

## Red, and red on the base in the same way

Compared by the names of the failing tests: `observedShapeReaders.walker`, `ruinFilterRoster.walker`, `samenessHideable.walker`,
`powerKindNameReads`, `census2dTables`, `seatHolderLines`, `powerEconomyFreshness`, `crisisRenameCascade`, `powerRenameNameWhole`,
`voicePlan`, `tailCrisisBatch7`, `tailCrisisBatch8`, `defenceTwinLines`, `bar2Places2Rows`, `bar3PlacesRows`, `powersReadTheRosterP31`,
`claimsReadInHallForm`, `titleKeyDoor127`, `churchLinesElsewhere`, `powerProseNameInSentences`, and under `tests/generators/power/`:
`seatNamedAsItSits`, `standingAgainstFigure`, `claimRungsCommanding`.

## How to run the proof again

`npx vitest run tests/generators/power/ownLines.test.js tests/domain/townEdit/powerCards.test.js tests/domain/townEdit/powerRename.test.js`
and `npx vitest run tests/domain/crisisCast.test.js -t "rule 11"`. For births against the base: the same seeds in a second worktree at the
base, the records compared without the powers' `desc` and the stakes' `reason`.

## What is next

The second look of the fresh reader, the measure over the last code, the gates.
