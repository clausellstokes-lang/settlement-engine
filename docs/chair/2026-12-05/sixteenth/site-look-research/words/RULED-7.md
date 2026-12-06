# The Library and the DM Screen, ruled (the seventh words ruling)

The sixteenth chair, 2026-12-06 22:56 UTC. It rules `PAGE-library.md` (SITE-WORDS 7, which stopped at its line before part
4; its lane `lane/site-words-7-2026-12-06` at c22ac5533b; the record's W-153). The product was read on the release's
join, commit 582b51b569. Nothing here is applied. Every line is the owner's to veto: name its row.

A row marked "by message" is ruled in the private hand-over the owner holds, not here (rule 13).

## 1. Accepted as tabled

| Section | Rows | What the owner reads |
|---|---|---|
| The page's name | N1, N2, N4 to N8 | The page is "Library" wherever it is named: the tab's title, the heading, the page's own sentences. The eyebrow "Your settlements" goes. The heading "Settlements ({n})" prints only when campaigns exist; the toolbar beside it already gives the count, and the table keeps its caption for a screen reader |
| The head and the quota | H1, H3 changed; H2, H6 to H9 kept | The subtitle keeps its first sentence. "· at cap" goes: "0 of 3 saves left on Wanderer." says the state in words, and the hatch on the bar stays (`SaveQuotaMeter.jsx:79-82`, the comment over the bar) |
| The toolbar | T2, T5, T11 changed; the rest kept | The sort says "Size", the name of the column over the same value (`LibraryToolbar.jsx:42`, `UnassignedLedger.jsx:56`) |
| The shelf's states | S4, S5, S6 changed; S1 to S3, S7 kept | An error says what to do next. ONE AMENDMENT BY THE CHAIR: S5 reads "Your 3 active slots are in use. Free one, then try again.", so that S4 and S5 call the slot by one name. Both show only to a Wanderer reactivating a frozen town (`SettlementsPanel.jsx:281`, `:366-383`) |
| A settlement's row | C6, C7, C8 changed; the rest kept | "Restoring..." becomes "Reactivating…": one act, one verb. The frozen row's export title loses "yours to keep even while frozen" (rule C; `SettlementCard.jsx:513`) |
| The destruction confirm | X1 to X5 kept | "Cannot be undone" holds: the act is marked irreversible in the operation registry |
| Many rows at once | B3, B5, B8 changed; the rest kept | B3: "No campaigns yet. Make one with New campaign." The menu and the button show under the same gate (`SettlementsPanel.jsx:85`, `:805`; `BulkActionBar.jsx:101`). B5: the bulk export's failure says to try again and nothing else |
| A campaign folder | F6, F11 changed; the rest kept | F6: the World Book is "the full record, for the DM". F11, DELETING A CAMPAIGN: "Its {n} settlements stay in your Library, unassigned. The rest of the campaign is deleted with it[, its saved map included]. This cannot be undone." Read in the store (`src/store/campaignSlice.js:691-712`: the campaign leaves with its world state and its undo stacks; no settlement is touched). The server's own delete is PLAUSIBLE: the builder who applies F11 reads it first |
| The DM Screen | D1, D3, D5, D6, D7 changed; D2, D4, D8, D9 kept | The eyebrow, the subtitle and the kicker go. D6, the empty screen: "Open a settlement from the Library to show it here." It names the page by its nav label. The defect stays a defect: the empty screen has no control that leads to the Library. A control is not a words change: named for after the release |
| The Session Ledger | L1, L2, L9, L10 changed; L3 to L8 kept | L10 TRACED BY THE CHAIR: the button applies the queued entries through the edit queue's commit (`TableLedgerPanel.jsx:130-131`, `:278`). So "Apply them" says what it does, and L9 "{n} to apply" sits above it |
| The Library signed out | V2, V5, V6, V7 changed; V1, V3, V8 kept | V7: "Three samples you can fork into a draft." (or "into your own saves"). "Hand-picked" goes: it is a claim about how a thing was made (rule B) |
| The Surveyor's note | V4: THE OWNER'S TO WEIGH | The chair's pick is the seat's shorter form: "You have an empty study and a whole country to chart. Start with one settlement." with the mark and the sign-off. The first of the two lines goes whole (a claim with no source, and it speaks of the Realm). The alternative is to cut the note |

## 2. Not accepted in this release

- N3, the page's address (`/settlements` to `/library` with a redirect). An address is not a printed line, and moving
  a route moves bookmarks, the sitemap, the prerender list and their tests. Named for after the release.

## 3. By message

C17 and B6 (the two delete confirmations); L11 (the Session Ledger's clerk). Each is ruled in the private hand-over.
The clerk's ruling is also in the record's W-153: a builder withholds the clerk's control and the manual picker stays.

## 4. Door lines

H5 (census row 30), C13 (census row 32), F4 and F14 (census row 54) are the census's: no wording here. H4, B7, D10, D11
and D12 are not in the census: they go to the doors' reader, who classes each, and the chair rules them then. D10 is
also a defect with every door open: with no campaign, the DM Screen prints "Session prep" over an empty frame.

## 5. Not yet tabled, for the next words seat

- Part 4: the campaign dialogs (`CampaignImportPanel.jsx`, `StructuredCampaignReconciliation.jsx` and its parts).
- `region/RegionalGraphSummary.jsx`, mounted in each open campaign folder.
- Two lines of the Session Ledger the table did not reach: the note after a partial apply (`TableLedgerPanel.jsx:133`,
  "... entries reached the world; ... remain for review.", the same figure as L10), and the card shown with no town
  (`:146-149`).
- Whether any line of the Realm's strips prints while the Realm is closed (`LivingWorldSignalRow.jsx` is mounted on
  every Library row): to the doors' reader.

## 6. The pins and the peers

The pins are listed in `PAGE-library.md`, section 5.4. None is changed by this ruling. A builder who applies a row
moves its pin in the same commit, and names it. The study saw no peer's library or DM screen whole; no comparison is
made.
