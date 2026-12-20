# CARDS 1: STATE (lane `lane/cards-2026-12-20`, made at `9ba59548ee643c7d70ff034a61b32255bb25b89f`)

The boxed cards the owner refused (AA-9 point 4: "Look the card. I refuse any of those cards and they must be integrate
in theme and brand"). Seated 06:05 UTC on 2026-12-20; the first builder of this lane. Look work on the fast track.

## RESUME PLAN (a successor on another account starts here alone)

1. Read COMMON (the five files of the seating message), the start file
   `docs/chair/2026-12-19/twenty-fourth/prompts/START-CARDS-1.txt` on the record, and the chair's file
   `CHAIR-HANDOFF-TWENTY-FOURTH.md` from AA-9 on, for every entry that names CARDS.
2. DONE: STEP 1 (M-CARDS) was sent to the chair at 06:39 UTC; its table is below. STEP 2 (the Delete question) is
   committed and pushed on this lane; the chair has its sha.
3. NEXT: STEP 3 WAITS FOR THE CHAIR'S RULING on the M-CARDS table. When it comes, do one kind or one page per commit,
   red first, with pictures old beside new. The tools are below.
4. OPEN FOR STEP 3: the walk did not reach Edit mode (`canEditSettlement` is false in the e2e build). It also did not
   reach the error, admin or Surveyor states. Before a kind is built, its places are reached in a browser, or named
   as not reached.

## M-CARDS (STEP 1)

BY THE SOURCE: 87 files hold 118 side-bar lines (a 2 to 4 px coloured left or right border). They split into:
- 57 lines drawn by live code;
- 43 lines behind a closed door: REALM 28, CUSTOM_CONTENT 20, SHARE_CAMPAIGN 2, and `SESSION_VIEW_SHOWN` false 2;
- 18 dead lines: no importer, samples only, or never rendered.

The 57 live lines by kind:

| kind | live lines |
|---|---|
| a question before an act | 7 |
| a warning | 14 |
| a notice of a state | 14 |
| an aside or a quotation | 8 |
| a locked or sold thing | 0 |
| other records | 14 |

Of the 14 other records, 11 are the dossier search's old cards (`DossierSearchResults`).

BY THE WALK (a scratch tool outside the repository): 390 by 844 and 1440 by 900, as a visitor and as a signed-in maker
with one saved town; 31 pages; every group and tab of a saved town and of a visitor's fresh town; the Library's Delete
question opened; the probe reads every block's computed style.
- ONE side bar is drawn: `DeleteConfirmation` in the Library.
- Other hits are not cards and stay: the About page's plates; the roadmap's status pills; the sign-in pop-up (it stays
  geometric by the owner's word); the Sharing page's image field; the bookmark's ground (the bookmark's lane); the
  Services tab's category frame (`ServicesTab`, `lk-services-cat`, a full box): listed for STEP 3.

THE TWO WAYS DO NOT YET AGREE. The other live lines appear only on errors, in Edit mode, or for admin and the Surveyor.
They are listed by source and are not claimed as walked.

FORMS PROPOSED, one a kind, from the kit:
- a question: as STEP 2;
- a warning: one line in the danger ink, with no ground (as the Library row's export error already reads);
- a notice: one line in the second ink under the kit's hairline (`.lk-entry` top rule);
- an aside: the kit's `Quotation` (`.lk-quote`, as the Overview uses it);
- a record: the page's own `Entry`.

NOT MINE, LISTED ONLY:
- the auth `Alert` (`src/components/auth/authUI.jsx`);
- the money and account panels (`PurchaseModal.jsx`, `WelcomeCreditCard.jsx`, the AI error notice of
  `DossierSessionNotices.jsx`, the account sections, the Surveyor's `RefusalNote`);
- `src/components/townPages/townPages.css` `.tp-warn` (TownAddingPage and TownPersonPage; the town lane's);
- the search's 11 cards;
- every Realm and map line.

ALSO FOR STEP 3, in the Library:
- the bulk bar's export-error alert (`BulkActionBar.jsx`, a red ground);
- the destruction question (`DestroySettlementControl.jsx`, a border and a ground);
- the locked share's question row (`LockedShareStop.jsx`, not yet read).

## STEP 2: THE QUESTION THAT DELETE ASKS (done)

THE CHANGE:
- `src/components/DeleteConfirmation.jsx`: the panel's ground, border and side bar go. Padding 11 px top and bottom
  keeps the old outer height, so nothing outside the question moves.
- `src/components/settlements/SettlementCard.jsx`, one line: the question's ledger cell takes the ledger's own top
  rule and the ledger's side padding.

No word, answer, order, spoken name or keyboard path changes.

THE CASE: `e2e/delete-question-on-paper.spec.js`, two tests (390, 1440):
- the question's block and everything in it but the answers draw no border, ground or shadow;
- the question is in the danger ink (rgb 139, 26, 26) and the line under it in the body ink (rgb 107, 83, 64);
- the danger ink is at least 4.5 to 1 on the paper beneath it;
- the answers read "Delete" then "Keep";
- the question's ledger cell stands under a rule of at least 1 px.

RED on the base (2 of 2 failed: seven drawn borders and a ground), GREEN after (2 of 2). PLANT: a 3 px danger side bar
put back reds both; taken out, `DeleteConfirmation.jsx` sha256 equal.

THE FIVE PLACES' CASES BY NAME, base `9ba5954` and this lane, `--maxWorkers=3`: 14 files, 179 cases; 175 green, 4 red,
the same four on both trees:
- `campaignFolderAdvanceInterval` "a premium, canonized, populated folder renders no advance control";
- `deepCraftKillList` borderRadius;
- `deepCraftKillList` boxShadow;
- `libraryLivingSurface` "canManageCampaigns=false ...".

The merger's STATE names `deepCraftKillList` as red on the combined copy. The 14 files:
`settlementsPanelDelete`, `libraryRowDateAndDelete`, `libraryMobile`, `libraryLivingSurface`,
`campaignFolderAdvanceInterval`, `customContentSavedCard`, `libraryLedgerPhone`, `lookSiteLibraryList`,
`librarySettlementDestroy`, `galleryPage`, `civilityBlockWiring`, `deepCraftKillList`, `designPrimitives`, `contrast`.

PIXELS OUTSIDE THE QUESTION, old against new, at scale 2:
- the bulk bar and a campaign's folder, at 390 and at 1440: everything above and everything below the question is
  EQUAL to the pixel;
- the Library row: everything above is equal (at 1440, 2 px differ by one level of 255, at the far right). Everything
  below moves down 1 px because of the ledger's rule (FOR STRIKING, below).

THE FIRST PAINT, by the three functions of `tests/build/vendorPdfLazy.test.js` on a scratch build of each tree:

| tree | chunks | raw | gzip | Brotli |
|---|---|---|---|---|
| base | 8 | 1,325,866 | 416,708 | 349,154 |
| this lane | 8 | 1,325,866 | 416,733 | 349,056 |

The 8 chunks are equal letter for letter except the content-hash names of the lazy chunks they name. No changed file
is on the first paint. The +25 gzip bytes and the -98 Brotli bytes are those names alone. They are said to the chair.

PICTURES (`pictures/`, scale 2, OLD at the left, NEW at the right):
- `1-library-row-390-old-beside-new.png` and `1-library-row-1440-...`;
- `2-bulk-bar-390-...` and `2-bulk-bar-1440-...`;
- `3-campaign-folder-390-...` and `3-campaign-folder-1440-...`.

NOT PICTURED:
- a Gallery comment: the comment list needs the configured backend, which the local build does not serve;
- a custom entry in the Compendium: CUSTOM_CONTENT is closed, so nothing draws it.

Both use the same piece unchanged.

## CHOICES MADE, FOR STRIKING

- The question keeps the old card's outer height (11 px above and below). Old: a 1 px border and 10 px padding. New:
  11 px padding, no border.
- Its words start at the flow's left edge. Old: inset 15 px inside the bar. New: at the text's edge; in the Library,
  at the ledger cell's own 12 px.
- In the Library the question's row gains the ledger's 1 px rule above it. Everything below it moves down 1 px.
  Old: the card's own pink top border; new: the ledger's rule.

## SIGNED BY THE SEAT (N-96)

Nothing.

## FOR THE OWNER'S SIGNING

Nothing. The first paint is as above.

## FOR THE MERGER

`src/components/settlements/SettlementCard.jsx`: one line, the Delete question's cell (about line 739). No other
lane's file is changed.
