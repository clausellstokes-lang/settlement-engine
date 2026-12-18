# EDIT PAGE: STATE (EDIT PAGE 1)

Seat: EDIT PAGE 1, a builder (SECURITY CLASS BY GUARANTEE) of the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy),
seated 2026-12-18 at about 15:55 UTC. Branch: `lane/edit-page-2026-12-18`, made at `05ab163e558eb1ff5cbeeae488f2b3a210bac6ec`
(the tip of `lane/edit-mode-2026-12-17`, where EDIT MODE 5 closed). Start file:
`docs/chair/2026-12-18/twenty-third/prompts/START-EDIT-PAGE-1.txt` on the chair's record (sha256 `4af3458e...6336`, matched
at seating). Its design: EDIT MODE 1's start file, X-22, the drawings and their README; newer and binding: Y-2 point 2, Y-4
to Y-11, Z-1. The contract with the server: `docs/chair/2026-12-17/twenty-second/edit-mode/STATE.md` and migration 225,
never changed here. The server's builder, EDIT MODE 6, works beside this lane on `lane/edit-mode-2026-12-17`.

## Where the lane stands

- (P0) MEASURE: sent to the chair by message at 16:02 UTC; RULED in Z-3 (its plan, its calls and its two choices accepted;
  "Preview as reader" is a read on the server for the maker alone; the status line is the server's answer).
- SCOPE CHANGED by Z-4 point 6: U2; then THE READERS' SIDE ("Preview as reader" drawn from the server's answer, a closed
  card drawn by its name alone there and on the shared pages, G-P1 and G-P2 pinned on those pages, G-P5); then U4 and U5.
  U3 on the maker's own page is EDIT KIT 1's (`lane/edit-kit-2026-12-18`). In the bookmark's file the lines that go are this
  lane's; the "Edit" line and the "Full editor" line are EDIT KIT 1's.
- (P1) U2 SHARING IN THE COMMUNITY TAB: BUILT (this push). See below.
- THE READERS' SIDE: not begun. It waits on the server's two reads (Z-3 points 2 and 3), which EDIT MODE 6 names in its
  STATE's stored shapes when they stand.
- U4 THE SWITCH IN STEP WITH THE EYES: not begun (U2 keeps the switch on the row, applied at the press).
- U5 IMPORT HIDDEN, THE RULED WORDS: not begun. Of the ruled words, U2 built the private link's line (WORDS (a)).
- U6 PICTURES: not begun.

## U2, what is built

- The maker's own page of a saved settlement shows the Community tab from the first save, with two sub tabs, "Sharing"
  and "Comments" (`src/components/gallery/MakerCommunity.jsx`). The tab's group takes the id `community_sharing`
  (`src/components/OutputContainer.jsx`, one line).
- "Sharing" (`src/components/gallery/MakerSharing.jsx`, its sheet `makerSharing.css`, its words `src/copy/sharing.js`),
  top to bottom as the design gives it: "Who can see this", Public and Private (the shared Button's chosen black blot),
  Public chosen on a town never shared, the chosen one's hint; once shared, the chosen way's own address with a copy mark
  (two boxes, `src/components/editMode/marks.jsx`), shortened with an ellipsis; "Hide all secrets", Yes and No, starting
  on Yes, with its ruled line; the title ("Gallery title" on Public, "Title" on Private); under Public only the Summary
  (two lines that grow), the Description (its own editor, unchanged) and the cover image (its own field, unchanged),
  folded away on Private with nothing typed lost; once shared, the status line; the gold press, "Share", then "Update
  shared page" with "Stop sharing" beside it.
- Gone from the maker's page: the share panel as a panel of its own and the bookmark's "Share" line, in read mode and in
  the full editor (`src/components/SettlementDetail.jsx`, `src/components/organic/editModeVerbs.jsx`). A made draft's
  "Share" (`?share=open`) now opens the Community tab's Sharing once (`SettlementDossierHero.jsx`, `OutputContainer.jsx`).
- NOT REMOVED, NAMED FOR THE CHAIR: `src/components/ShareToGallery.jsx` stays whole, still mounted on the Gallery page's
  owner card (`GalleryDetail.jsx`) and in `DossierActionBand.jsx`; two security files read it by path
  (`gallery_privacy.contract`, `playerFilesAtRest`). Whether the owner card's panel goes too is the chair's to rule.

## The calls the page makes to the server, by name

| act | call |
|---|---|
| Share, Public | the Sharing fields by a row update (`updateGalleryMetadata`), then `publish_settlement`, then `update_shared_page` |
| Share, Private | the same, with `share_settlement_unlisted` |
| Update shared page | the Sharing fields, the switch and the hides with the frozen page's mode written away, by a row update; the share where the chosen way differs; then `update_shared_page` |
| Stop sharing | `stop_sharing_settlement`, at once, no press |
| a field typed | a row update of that Sharing field (kept as typed; readers see it at the press) |
| the switch | a row update of `gallery_share_dm` (Yes is false); readers see it at the press (Y-5) |
| the status | none yet: the server's answer (Z-3 point 3), its read not yet standing; neither sentence shows |

## Cases (`tests/security/editPageSharing.test.jsx`): 10 of 10

Red first: on the base `05ab163e` the file fails to load (`MakerSharing.jsx` absent): red.

| guarantee | holds | plant (each taken out, the file's sha256 shown equal) |
|---|---|---|
| G-P4 | the form and its presses stand only on the maker's own saved town for a signed-in maker; the form draws nothing signed out or unsaved | the signed-in check taken out of `makerCommunityStands`: red |
| G-P5 the answer not known | neither sentence shows, whatever the copy holds | the answer taken as known ("up to date") at first: red |
| G-P5 no answer of the page's own | the form, the press and the tab read no shared copy | a read of the copy planted in the press: red |
| G-P5 between presses | the switch and the fields are kept with no press; only Share and Update press; Stop sharing stops with no press | a press added after Stop sharing: red |
| G-P5 the frozen mode | the press writes the frozen page's mode away and keeps every hide | the mode kept: red |
| G-P9 | none of the five new files reads or writes browser storage | a storage write planted in the form: red |

A first form of U2 computed the status on the page from the maker's row and its copy; Z-3 point 3 ruled the status the
server's answer, so it was taken out before this push and never pushed.

## Tests re-aimed by U2 (the owner's design changes what they pinned), every other assertion kept

| file | case | old | new |
|---|---|---|---|
| `tests/ui/makerCommunity.test.jsx` | the pages | Description and Comments, on a listed town only | Sharing and Comments, from the first save; a town not listed now stands |
| `tests/ui/makerCommunity.test.jsx` | the Save | the Description saved alone by its own Save | Sharing keeps the Description through the same function and sanitizer, with the Sharing fields |
| `tests/ui/editModeVerbsInTheBox.test.jsx` | the order, the hints, the box | ends with "Share" | no "Share" line in any state |
| `tests/components/partyLinkShareDialog.test.jsx` | the private link's line | "...as it changes." | "...as of your last update." (WORDS (a), ruled) |

## Words (U2), old beside new

Built letter for letter as ruled: every line of the design's point (6), and WORDS (a) in `UnlistedShareBar.jsx`.
DRAFTED, for the chair:
- the press's error: (none) -> "Could not update the shared page. Try again."
- dropped from the maker's form (they stay in `ShareToGallery.jsx`): the field notes "Blank uses the settlement name.",
  "Shown whole on its Gallery card.", "Shown in its Community tab.", the summary's count, and the notes on Reveal DM,
  import, per-member visibility, Snapshot or Live, the event chronicle line and the AI overlay line, as the design's
  point (7) removes their controls.

## CHOICES MADE, FOR STRIKING

- Once the server's answer stands, a field typed and not yet kept, or another way chosen, reads as a change whatever it says.
- A field typed is kept on the row on leaving it (the Description a moment after typing stops, the picture when chosen).
- "Hide all secrets" is kept on the row at once and reaches readers at the press.
- "Update open pages live" is not drawn in Sharing; its stored column stays.
- The copy mark is the page's own outline mark, drawn inline (the icons-off gate governs lucide alone).
- The address is shown only for the way the town is shared now; choosing the other way shows its hint alone until the press.
- Look: labels in the kit's small capitals; fields drawn as an underline; the form at most 40rem wide.

## FOR THE MERGER

- `src/components/OutputContainer.jsx`: two lines (the community group's ids; the first tab on arrival).
- `src/components/organic/editModeVerbs.jsx`: the "Share" line out (EDIT KIT 1 changes the same file's "Edit" lines).
- `src/components/SettlementDetail.jsx`: the share panel and its import out; the arrival flag; `MUTED` out of its import.
- `tests/lint/lucideTotality.test.js`: one row out (below).

## SIGNED BY THE SEAT (N-96)

- `tests/lint/lucideTotality.test.js`: `src/components/SettlementDetail.jsx` out of FROZEN_DIRECT_IMPORTERS. Cause: its one
  lucide import (the share panel's mark) left with the panel.

## Reds on the base, not this lane's (each red at `05ab163e` too, by the same case)

`playerFilesAtRest` (f) (a row of another file), `aboutCurrent`, `errorCopyBaseline` (2), `loadingNarrationRatchet`,
`oneList.walker`, `dossierRailLive`, `powerTabSwitch` (3), `sectionListLive`.

## FOR THE OWNER'S SIGNING

Nothing.

## RESUME PLAN (for a successor on another account, holding none of this account's sessions)

1. Read COMMON (twentieth, with the twenty-first, twenty-second and twenty-third beside it), the start file, Z entries
   newer than Z-1 naming EDIT PAGE, and this STATE. `git fetch origin lane/edit-mode-2026-12-17` and read its STATE's
   stored shapes and its newest commits' words: the server half moves beside this lane.
2. `npm ci`. By name: `tests/security/editPageSharing.test.jsx` 14 of 14, `tests/ui/makerCommunity.test.jsx`,
   `tests/ui/editModeVerbsInTheBox.test.jsx`.
3. U2 waits on the chair's reading. Then THE READERS' SIDE (Z-4 point 6): "Preview as reader" drawn from the server's read
   for the maker (Z-3 point 2: never a cut made on the page), a closed card drawn by its name alone, with no empty box, in
   the preview and on the shared pages, a closed card with no name not shown (G-P2), no eye, quill, mark, word, tooltip or
   spoken name of an edit or a hide there (G-P1), and the status line from the server's answer (G-P5; MakerSharing's
   `answer`). Read the server's reads by name in the Edit mode lane's STATE first. Then U4 and U5. U3 is EDIT KIT 1's.
4. Each unit: push, send the chair its sha, end the turn.
