# STATE of LISTS 1 (the twenty-fifth chair): the three adding pages

Lane `lane/lists-1-2026-12-22`, cut from cb1d721e76 with 95644cd9a0 merged in (8e4bf23790). Order: `seats/SEAT-LISTS-1.txt`.

## Built, by sha

- 8e4bf23790 the base. Four conflicts, both sides kept. The no-fold guard waits for a house's PAGE where a dialog stood (LINKS 1).
- fb80d499f7 the six kinds of goods: `src/domain/display/goodKinds.js` (GOOD_KINDS, kindOfGood), read by the PRINTED name.
- 2e5d1d9219 A to I of the page, rows 1 to 8, 12 and 13 of LISTS.md; 9 to 11 on the adding page. New: `AddingNames.jsx` (the names, the one
  explanation, the line at the head); `addingGroups.js` holds the runs and groups.
- 805d5bbecd, c590c2c64f, a8db508a99, 240a7f23fa, 50eecd76a8, 7825df54c0 the named re-aims, one a commit; the browser file, one more.
- 300b4fd617 W5, `src/domain/display/crisisNamePrinted.js`. 8c10a25b58 W4 in the print and on the person page, rows 8 and 14 to 18.
  ef37824e6e row 19. d332f37ba4 rows 9 to 11 in the Compendium's opened institution. 9698a0728b, edb5bd3e61 two re-aims.
- K `pictures/`: the three pages, a town (Seeschlag, 898) and a city (Schlosssteig, 3,220), 1280 and 820, old (95644cd9a0) above new, one
  saved record for both. In the town every export is red, so both goods chosen there are red. Heights at 1280: institutions 30,748 px to about
  2,900; goods 54,395 to about 5,500; crises 4,501 to one screen or two.
- THE OWNER'S LATER WORD ("The institution / goods or trade descriptions goes above the what changes"): the commit after 2616dde3b5. The
  explanation begins the column, a hairline, then "What changes"; alone until a name is come to. A column scrolled by hand goes back to its
  top for another name; a press moves nothing. Case: `tests/ui/townPagesColumnOrder.test.jsx` (new; no earlier case pinned the order).
  Pictures `owner-*`: the city, 1280 by 1000 at a scale of 2. The `adding-*` pictures show the EARLIER order of the column.
- R79 (the owner, 05:08 UTC): the commit after fb76a812dd, `useTeller.js`. The explanation stands only while the mouse or the keyboard is on
  a name; 250 ms after the last is left it goes and "What changes" is first. A tap shows it, a tap off the names takes it away, a swipe
  neither. Cases red first in `townPagesColumnOrder.test.jsx`; its line "it stays" moved to the rule. Pictures `owner-gone-*`; in the
  `owner-*-2-two-chosen` pictures an explanation still stands with the mouse away: the EARLIER rule.
  Measured, every name of the three pages, thorpe, town, city: at 1440 by 900 none taller than the column; at 1366 by 768 ten, all
  institutions, the worst 564 px of 519 (Caravaneer's post, Pack animal trader). Cure: in a window up to 50rem high the column holds 3rem
  higher (567 px): none.
- Row 219 of LISTS.md does not name these pages. Row 20 (the Rumours page) is outside the order's 1 to 19: not built.
- HELD for a second reader: db3b65f5f3, `tests/security/townPagesOneDoor.test.jsx` lines 85 and 87 alone.

## Red without this lane's change (read on cb1d721e76 or 95644cd9a0)

- `tests/ui/dossierWordsHold.test.jsx` (one case), `tests/ui/servicesBillProves.test.jsx` (h) 119 for 121,
  `tests/copy/defencePrinted.test.jsx` NEW1, `tests/copy/sectionLabelsBritish.test.jsx` (the PDF), `tests/copy/voiceMechanics.test.js`
  (veilHeldHouseFormerLines.js), `tests/lint/institutionLabelSeam.census.test.js` (the person page's same two reads, before and after),
  `tests/lint/oneSpelling.walker.test.js` (three), `tests/ui/compendiumGrammar.test.jsx` (two), `tests/ui/townBacksProjection.test.js` the
  city's figures (24 to 21 for 23 to 20), `e2e/town-adding-actions.spec.js` "at 390 by 844" (the line is not in the document at all).

## Re-aimed and signed by the seat

- `tests/lint/rawColorLiteral.test.js` 844 and 843 to 840; `tests/design/deepCraftKillList.test.js` 110 and 109 to 104: both sides' falls, measured.
- `tests/copy/townFit.test.js` "Takes in" and `townFitGoods.test.js` "no-resource": the names A to Z (rows 12, 13); one line added for the article.
- `townPagesOpenList`: three assertions on `saidOfAll` and one on `fitFirst` moved to the leaves that took their place (`saidOnce`, `oneRun`,
  `goodGroups`, `institutionGroups`): the two old leaves have left with the parting they drew.

- `townBacksProjection.test.js` Merchants before Town Mayor (row 19); `noFoldOnASettlementsPage` and `townLeaveInPlace`: the name is the press.
- `e2e/town-adding-actions.spec.js`: the warning is read in the column; the list AND its column end at the sheet's end. 8 of 9 green.

## For striking (the seat's own words, old beside new)

- "Import: Salt" / "Salt as an import"; "Export: Salt" / "Salt as an export" (inside a run of names).
- the spoken name of a red name: none / "Barge and river transport company, not normally forged here".
- the spoken name of the row of Exports and Imports: none / "Exports or imports".
- "Needs magical ley line node nearby." / "Needs a magical ley line node nearby." (and the six other single things of the land).
- under "What changes", a refused press: its reason after the name and a colon.

## Choices made with the smallest thing

- "Jump to" on the goods' page lists the six kinds, as it lists the institutions' groups.
- A search on the goods' page looks through the side that is shown; "Nothing found." speaks of that side.
- The warnings of weight ("Two institutions are too big for ...") stand under "What changes", over its lists.
- The word "Core" left the names; its sentence stands in the explanation. The crisis's line "At the table:" stands there too.
- A column taller than the window scrolls on its own.

## For the join

- NEW WORDS 5 (7b48e38628) wrote these pages' older form. This lane's form of `TownAddingPage.jsx` and `townPages.css` stands; from NEW WORDS 5
  take into it: `goodListed` in the memo `entries` (both sides), `goodImportedSentence` among `needs` in `explain`, `heldNamed` with
  `alreadyHasLine` under the search field, `institutionHouseLabelShownIn` in `instName`, its rules inside `summary` and `oneLinePerFact`
  (keep the A to Z of this lane at the lists it returns). Of `copy/townFit.js` its sentences stand, the `aToZ` of this lane inside each list
  of names. `exportLine` and `importLine` are this lane's. "One at a time" (`oneAtATime`) is untrue now and goes.

- `crisisNamePrinted.js` also stands on NEW WORDS 6 (row 494): this lane's file stands, it adds "and". The Forge's crises
  (ConfigurationPanel.jsx) and the Compendium's (CatalogTabs.jsx) still print the stored label raw: LISTS 2 and LISTS 3 call this leaf there.
- On NEW WORDS 5's person page keep its `lineFor` and its filter, and sort last: `orderByName(<its options>, lineFor)` for every part.
- `institutionsView.js` and `InstitutionsTab.jsx` print the group Defense raw: LISTS 2 has them (its W4).
- `sizeNote`, `goodForceWarning` and their fellows in `copy/townFit.js` are drawn by no page now; their tests hold them, so they stay.

## Resume plan

The list is whole. Left for the chair: the second reader's word on db3b65f5f3; the strikes above; the join by the notes above.
