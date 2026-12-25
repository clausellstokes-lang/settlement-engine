# Power cards: where this lane stands

Branch: `lane/cards-true-2026-12-24`. Base for every comparison: `e604dbd5d4` (merged in).

The rule: a power's card says nothing that is not so of the settlement as it stands, at its birth and after every change, and one
function answers for both (`src/generators/power/ownLines.js :: ownLinesToday`, `src/generators/power/rosterText.js :: standingToday`).

## What stands

- The five commits up to `842fa7229d`: the seat's words, the place on the list, the army, the clergy, armed people, the trades.
- A birth and a change lay a card by one function: `src/generators/power/cardsToday.js`, asked by `tiesToday.js :: powersAtTheEnd` and by
  `src/domain/townEdit/powerCards.js`. The sentences on another power, which a new card takes off first, stand in
  `src/data/powerPlaceNotes.js`, a leaf the reader's face reads too: a generator that asked the face for them drew the engine's tables onto
  the first page.
- A power renamed and named back. The ordinary words some of the forge's lines open with stay through a renaming:
  `src/domain/powerNameMatch.js :: ordinaryOpeningOf`, read by the renaming (`factionRename.js`) and by the guard (`powerNameHeld.js`).
  At the next change a renamed power's card is laid under the forge's name and takes the maker's (`powerCards.js`).
- What a crisis is to a power, from the crisis's kind and the power's: `src/domain/crisis/crisisCast.js :: TOUCHED_BY_KIND`. The
  newcomers outside the guilds are named only where a guild stands (`facts/guild.js`); elsewhere those powers are untouched.
- Religion as the ruler where nobody of the clergy stands takes a ready line, at a birth too: `ownLines.js :: untrueLineOf`.
- From the first check: every line on armed people that was left, a second armed company's among them; a word below Significant beside
  a commander of weight; the clergy's weight, the practitioners and the criminals' shadows go both ways; a priest who has no house
  stands by their title; a war that pays is told of the trades alone.
- From the second look: a claim that a step let fall is on the card again where the power's word, the seat and the crises are what they
  were (`powerCards.js :: withClaimsKept`); what a maker wrote on a power is not cut when a power they name leaves (`gonePowers.js`).

- From the second reader: nobody bears arms on a card where nobody armed stands (the ruler, a second group, a ready line, "Those who carry
  arms here"), and nobody works magic where nobody does (towers and guilds of mages need a house of magic). The ready lines that are true of
  nobody stand in `ownLines.js :: OF_NOBODY`; in a quiet place the Military says that no watch stands. Merchants of a strong word are not told
  that they are not yet the dominant voice. The crafts' chapters need a guild of a craft. No new sentence was written.
- An institution of the maker's own counts by its category: armed, clergy, magic; it is a guild where its name says so.
- `ownLinesToday` writes the word's line first, then the lines that go both ways, then asks once more who is missing: laid twice, a card says
  the same (held over births and after steps).
- A step lays the cards again when anything they rest on moved: `cardsToday.js :: groundsOf`. A claim is not put back after a change of the
  size, the road, the land or its resources (`powerCards.js :: placeOf`).
- The page of ready lines (`editKit/ready/power.js`) hands the people too; no other caller of `standingToday` lacked them.

## True, and not cured

A sentence a crisis added on the clergy, on armed people or on the crafts' chapters goes when the last of them goes. It is there again when an
institution brings them back, for that works the powers anew. A person who comes alone does not bring it back: the card then says less, and
nothing untrue. It would take a second writer of the crisis's sentences to cure it. The head of `ownLines.js` says so.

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
- The page of ready lines reads a renamed power's place by the words of its new name; the next change lays the card right.
- Two powers renamed in one step, where the first new name holds the second's old name: the second renaming goes into the first.
- A maker's words that name the power itself keep the new name after a renaming and the way back.
- After a name with "The" is given and taken back, some sentences that are no card keep the article.

## Red, and red on the base in the same way

Compared by the names of the failing tests: `observedShapeReaders.walker`, `ruinFilterRoster.walker`, `samenessHideable.walker`,
`powerKindNameReads`, `census2dTables`, `seatHolderLines`, `powerEconomyFreshness`, `crisisRenameCascade`, `powerRenameNameWhole`,
`voicePlan`, `setQuarrel`, `addPersonOverlay`, `personAttributeConstraint`, `personRenameReachesSentences`, `readersFace.pglite`,
`pricedHousesUnsaid`, `readyTexts` (the pressure line), `crisisMovesUnsaid`, `presumedThings.walker`, `presumptionClasses.walker`, `domainAnyCastBaseline`,
`arcaneClassifierCensus.walker`, `seedLoopTotality.walker`, `tuningRegister.walker` and other walkers of `tests/lint/`, `tailCrisisBatch7`, `tailCrisisBatch8`, `defenceTwinLines`, `bar2Places2Rows`, `bar3PlacesRows`, `powersReadTheRosterP31`,
`claimsReadInHallForm`, `titleKeyDoor127`, `churchLinesElsewhere`, `powerProseNameInSentences`, and under `tests/generators/power/`:
`seatNamedAsItSits`, `standingAgainstFigure`, `claimRungsCommanding`.

## How to run the proof again

`npx vitest run tests/generators/power/ownLines.test.js tests/domain/townEdit/powerCards.test.js tests/domain/townEdit/powerRename.test.js`
and `npx vitest run tests/domain/crisisCast.test.js -t "rule 11"`. For births against the base: the same seeds in a second worktree at the
base, the records compared without the powers' `desc` and the stakes' `reason`.

## The measure over the last code

Births on the same seeds are those of the base in everything but the powers' descriptions and the one reason under a mass migration. In
settlements of all six sizes, some in a crisis and some occupied, every card came back letter for letter wherever shares and list did:
a watch, a church, a garrison, a guild out and in, one put in and out, a crisis on and off, a ruler, a government, a road, the houses of magic, every power renamed.
Births by the path of the page's own button, of every size: none of the lines named under "From the second reader" is met any more.
The settlements of the checks' findings were tried again on the code of that day and held.

## What is next

Nothing is open in this lane. The program that judges card words may take up what is listed above.
