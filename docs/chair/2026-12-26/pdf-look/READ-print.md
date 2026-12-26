# The print, read by a reader who did not build it

Read: lane/pdf-frame-2026-12-26 at 4fea7c78ef, beside its start 94f3b7b383. This lane is cut from there. "Run" means that it was seen in a run; "read" means that the code says so.

## What changed in print and stays (the first chair, 2026-12-26)

- People and the quick reference say more of where everybody stands than the old print did (run). The old print gave the house and the whole line of powers to the most influential alone; now everybody has them,
  hidden ones among them, and the quick reference has a column for the house (src/pdf/sections/NotableNPCs.jsx:109, src/pdf/sections/NPCQuickRef.jsx:37). It stays: the full print is the maker's own copy.
- Campaign State prints the founding rites of a settlement whose register is not lit (run); before, the maker's own rites or no page (src/pdf/variants.js:156). It stays.
- Campaign State's page Relationships names the people of a tie alone, as the old print did (cured here, see 2).
- "Trade dependent" on an institution stands in the ink that tests/ui/supplyInk.test.jsx asks for; the test sees it again and is red when it is fainter (cured here).

## Left for later

- A copy narrated before the live register of traditions prints the founding preview of the narrated copy and not the register, as the narrated page shows it (src/utils/generateSettlementPDF.js, the call of printedTraditionsOf).

## 1. Tests

Nine guards of the old look were lost and two new surfaces had none; each was shown by a change that left the named tests green. All but two are cured on this lane, each red on its change:

- the bar of a threat against its score; the axis of years; the people and the kind of a tie; the name at the head of a sheet; the colour of the paper (it was compared with itself); the order of two columns
  of facts; "Founded as" in the book; the mark on exports that pass through: tests/pdf/printGuards.test.jsx.
- a founding rite that is not printed at all passed as standing before the maker's own: tests/pdf/customRitesPdfChapter.test.jsx.
- the ink of "Trade dependent" on an institution, which the test passed over: tests/ui/supplyInk.test.jsx.
- whether the export may name a deity on the page Magic, and the name of an overlord, were handed on with nobody asking: tests/pdf/sheetReachesTheDocument.test.jsx.

Not cured, for the join:

- tests/build/aiMediaProvenance.test.js, MEDIA_FILES: a list typed by hand. A picture laid into public/print without a row is seen by nobody. Cure: read the folder and hold it to equal the ten pictures and the four leaves.
- The two marks on imports have no test in print (tests/helpers/printedGoods.js takes the marks off before it compares). The ruler of legitimacy (PowerStructure.jsx:61) has none for its length.
- tests/lint/proseNumerics.test.js is red from before and for another reason, so a new bare figure in the print changes nothing in its answer.

## 2. What is printed

- Cured here: Campaign State leaves out the page NPCs, and the page Relationships now said beside each name what that person is; the old one gave names alone (run). Relationships takes `callings`, which
  SettlementPDF.jsx answers with whether NPCs is printed.
- Nothing else of the old print is gone without a word in the three STATE files, and what stands at the head of this page is all that is new. No page of the gallery and no public page reaches an exporter. The one road for a reader
  is to import a shared settlement; no secret was printed from such a copy. generateCampaignPDF.js changed in its comments alone.
- Not run: the book of a campaign as a file, a real narration with a live register, the server's own import.

## 3. Records that are not whole

97 records: 40 out of tests/fixtures (the oldest saves, the save museum, later ones), 57 made from one settlement by taking a part out, emptying it or giving it an odd shape. Drawn as Draft Brief on A4; 59 of them (the odd ones that reach the document, and the oldest) also as
Canon Dossier on plain US Letter with an odd timeline, and as Campaign State.

| | before the cures | on this lane |
|---|---|---|
| drawn | 89 | 94 |
| break | 8: the four oldest saves, a number for a name, three odd shapes | 3 odd shapes |

- Cured here: the oldest saves hold the prosperity as `{ tier }`, and the whole export failed; it failed in the old print too. The three places read it through prosperityLabelOf (src/pdf/lib/viewModel.js,
  src/pdf/lib/viewModelBodySlices.js).
- Cured here, new with this look: a number for a settlement's name threw in the head of every sheet (src/pdf/primitives/PageChrome.jsx, headLine).
- Cured here: a person without a title or a role was printed as "[object Object]" (src/pdf/lib/viewModel.js, the row of a person). Whoever imports a shared settlement has such people. The old
  print gave no file at all for such a copy.
- Left, the same in the old print and before the document is reached: null among the people, the institutions or the past events, and hooks that are one text and no list (src/domain/dossier/plotHooks.js:541 and :628,
  src/domain/dossier/storedHookShown.js:82). Nothing the site writes has these shapes.
- Cured here, the same in the old print: an entry longer than a sheet (an institution, a past event, the hooks of one source) ran off the foot, and the entries before it lay over one another. One of more than
  3,000 letters runs on to the next sheet now, as a long person did already; drawn with 3,000, 5,000 and 8,000 letters, every sentence is there and nothing lies over anything.
- Left, the same in the old print: a word of more than about 45 letters without a space is cut at the edge of the cover, and letters that Lora does not have come out as other signs. The field says so to the maker already.

## 4. The export's road

- Cured here, new with this look: the panel starts a worker as it opens. When that worker could not start (no network at that moment), the road of the worker was shut for the whole visit, and every later export
  drew on the page's own thread and froze it. Now the press tries once itself (src/utils/generateSettlementPDF.js, readyPdfWorker).
- Left: each export now starts a worker that fetches its code and its fonts again. vercel.json names no Cache-Control for /fonts, /print or the built files, so the browser may ask the server each time (read; the
  host's own rule was not looked at). A second export without network, which the living worker of before could draw, now fails. Cure: `public, max-age=31536000, immutable` for the built files and for
  /fonts, whose addresses carry a version; /print needs a version in its address first.
- Left, as every display preference: the choice of size and paper is not heard by another tab, and that tab's next change writes its own older choice back. What a panel shows chosen is what its own press prints.
- A second press, the panel closed while it draws, a picture that does not come and the memory of the pictures: nothing found (read; the worker's cases are run in tests/pdf/oneWorkerOneDocument.test.js). No telephone was used.

## What was run on this lane

- tests/pdf whole, in two halves: three red, the same three as on 4fea7c78ef (goldenViewModel, two; recordBatteryReceiptOnly, one), and the difference of the golden is the same letter for letter.
- After the last change of code: the tests that name Institutions, History or Plot hooks of the print (21 files), supplyInk, printedDossierCures, sections.smoke and recordsNotWhole, green; and every record of part 3 drawn once more.
- layerBoundaries, legacySaves.fixture, exportSheetReadiesOneWorker, tonightSheetCast, tieFaceServed: green. Types, strict types and lint: by the push hook. Not run: the build, the boot smoke, the whole suite.
