# EDIT KIT: STATE (EDIT KIT 3, at work; succeeding EDIT KIT 2, which succeeded EDIT KIT 1)

Seat now: EDIT KIT 3, a builder (security class by guarantee) of the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy),
seated 2026-12-18 at about 22:30 UTC by pointer at `e6ff1089251e6d7adc7a17c2defb75e4c595769d`, where EDIT KIT 2 closed. Start file:
`docs/chair/2026-12-14/twentieth/prompts/START-SUCCESSOR.txt` (sha256 `53f5e946...47f2`, matched), with the chain's start file and
seating messages, Z-5 to Z-10 of the chair's file, and the seating message's point 5 (the work in order: K6.1 point 1's four
changes with point 2, one push; point 3, the report, its lines held for the owner; point 4, the count). The particulars of K6 came
by message (22:34 UTC) and are in no file.

Seat now: EDIT KIT 2, a builder (security class by guarantee) of the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy),
seated 2026-12-18 at about 17:42 UTC by pointer at `2817de5f1d78244cf2ee0c73f3b2f71a03a06c3c`, where EDIT KIT 1 closed. Start file:
`docs/chair/2026-12-14/twentieth/prompts/START-SUCCESSOR.txt` (sha256 `53f5e946...47f2`, matched), with EDIT KIT 1's start file and
seating message, Z-5, Z-6 point 3 and Z-7 points 8 to 14 of the chair's file, and the seating message's point 5 (the work in
order: K4b, G-P11, (K5.0), K5, pictures). EDIT KIT 1's own seating paragraph follows.

Seat: EDIT KIT 1, a builder (security class by guarantee) of the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy), seated
2026-12-18 at about 16:26 UTC. Branch `lane/edit-kit-2026-12-18`, made at `4a976521837c28e7d1919db3bbde533ec02fd69e` (the tip of
`lane/edit-mode-2026-12-17`: migration 225, its cases and that lane's STATE). Start file:
`docs/chair/2026-12-18/twenty-third/prompts/START-EDIT-KIT-1.txt` on the chair's record (sha256 `6b195cb6...3cb2`, matched at
seating), with its seating message (Z-5: the editing page ordered, drawn by the chair first; until a Z entry names the drawing
and its builder, nothing of the editing page is built here).

## Where the lane stands

- K4b (Z-7 point 10 (a) to (e), and the part-and-field ruling relayed at seating, recorded as Z-8): BUILT, EDIT KIT 2, pushed alone.
- G-P11 (Z-7 point 11): BOTH HALVES BUILT IN THE KIT (EDIT KIT 2, after the chair's relay of 19:47 UTC): the eye's one door calls
  the server's `set_dossier_eye(target_id, address, closed)`, asking the state it wants, and lays the row's hides from its answer;
  Save calls `save_dossier_part(target_id, part, entries)` and lays the row's list from its answer; the kit writes neither list
  itself. Case `tests/security/editKitOneEye.test.jsx`, red first on `00ae0f36`: two pages from one old state each press a
  different eye, and both end as pressed.
- A TOWN THE PLAN HAS LOCKED (the chair's 19:47 UTC point 4): MEASURED: the door did not hold (the kit's owner was the signed-in
  maker of the row, whatever its access state; some library paths refuse to open an inactive save, not all, and a plan can change
  while the page stands). CLOSED: `editKitOwnerOf` (editKitState.js) also asks `isSaveActive` (src/lib/saveAccess.js); a case,
  red first.
- (K5.0): sent and ruled by the chair at 18:46 UTC (six points; recorded in RESUME PLAN D). Point 3 (`heading`, `fixed`) pushed
  alone at `20e09e08c533`.
- K5, THE EDITING PAGE: BUILT (this push), with its cases and plants, and the PICTURES (the pattern and the editing page, 1440 and
  390 px, from the built site) under `pictures/` with a README. Save's writer is the server's function alone (`save_dossier_part`,
  the chair's working names, in `src/lib/dossierEdits.js` alone): until the server's builder applies it, a Save on the real page
  is refused and says so; nothing is stored by any other path.

EDIT KIT 1's lines, as it left them:
- (K0) THE MEASURE: sent to the chair by message at 16:35 UTC (the kit's parts, every tab's marks, the pattern, the line on a
  town not yet saved, how far a part's fields can be listed from the record, what the kit needs of the server).
- K1 THE FRAME: BUILT. K2 THE EYES: BUILT on the pattern's cards. K3 THE QUILL'S MARK AND THE MAKER'S WORDS: BUILT. K4 THE
  PATTERN (History): BUILT. Pictures: NOT YET TAKEN (see RESUME PLAN).
- THE QUILL'S ONE FUNCTION is the editing page's door: `openPart(address)` in `src/components/editKit/editKitState.js`. It takes
  the part's address and, for now, does nothing (Z-5). No writing area, toolbar, save of an edit or rewind is built.

## THE KIT, IN PLAIN WORDS (how a tab is hung with it)

The kit is hung once and is INERT wherever the maker's own page has not turned it on.

AN EDIT IS {part, field, and the words with their look} (K4b; the chair's ruling relayed at seating, Z-8). `part` is the part's own
address: for a card, the address the page's hiding gives it, the one the eyes write (`card:<kind>:<veil id>`, the id being
`CARD_KINDS[kind].idOf(card)` in `src/domain/display/galleryVeil.js`); for a single part that is no card, a fixed name with no
position in it (the founding: `part:history.founding`). `field` is the keys from the part to the words; a position stands in it
only inside the part (one line of a card's own list, e.g. `['lastingEffects', 0]`). A part is found in the record by its address
alone; where no card answers to the address, or more than one does, the part is not in the record: it takes no quill and an edit
naming it is drawn nowhere. NO PLACE IN A LIST NAMES A PART.

1. `src/components/editKit/EditKitContext.jsx`: Edit mode's one state as the kit reads it. Only `SettlementDetail.jsx` (the
   maker's own saved page) provides it. Every other page reads `INERT_KIT`, with which no part draws anything. Its members:
   `owner`, `editing`, `isHidden(address)`, `hasPart(address)`, `editOf(part, field)`, `isEdited(part)`, `failedEye(address)`,
   `toggleHide(address)` (THE EYE'S ONE DOOR), `openPart(address)` (THE EDITING PAGE'S DOOR), `toggleEditing()`.
2. `src/components/editKit/editKitState.js`: the hook behind it on the maker's page (`useEditKitState`, handed the row's
   overrides, its edits and the saved record). Edit mode's on and off is this hook's own state, keyed to the page and the viewer,
   so leaving the page leaves it; no store key, no browser storage. An eye writes where hides are kept today: the row's
   `gallery_member_overrides`, through the veil's own writer, as the card address. Closed, the address is written hidden; opened,
   its writing is taken away (a person's through its own entry), so the part returns to the share's defaults. An eye whose write
   fails returns to what the row holds and leaves `failedEye(address)` set until the next press of any of the kit's marks.
   `kitHiddenAddresses(overrides)` is THE ONE FUNCTION through which "Hide all secrets" (EDIT PAGE 1's U4) reads the eyes' state.
3. `src/domain/editKit/editEntry.js`: THE ONE PLACE THAT READS A STORED EDIT'S KEY NAMES (`ENTRY_KEYS`, `readEdit`, `readEdits`).
   When the server's builder states 225's stored shape, only `ENTRY_KEYS` changes. An entry that names no part or no field (an
   entry naming its words by a place in the record) is read as no edit.
4. `src/domain/editKit/partFields.js`: `PART_KINDS` (each kind: a single part's `address` and `home`, or a card's veil `card` kind
   and home `lists`; its fields with their fixed leads), `cardPartAddress(kind, card)`, `partAt(record, address)` and
   `partFields(record, address)` = `[{ field, lead, words }]`, from the record alone, for the editing page.
5. `src/components/editKit/editMarks.jsx`: the marks: open eye, closed lid, the quill by its five paths, the circle arrow (drawn by
   no part yet: the rewind lives on the editing page).
6. `src/components/editKit/PartMarks.jsx`: `PartMarks` (one part's marks: `address`, `label`, `eye`, `quill`), `FieldWords` (ONE
   PART DRAWS A FIELD'S WORDS: handed `part` and `field`; the generated words, or the maker's edit through the Description's
   cleaner `sanitizeGalleryHtml` in the fixed font, size and ink classes; where an edit comes from is ONE FUNCTION, `editFor`) and
   `useFieldStands()` = `(part, field) => boolean` (an edit whose words are all deleted leaves its line out, lead and all).
6a. A SECRET'S OWN EYE (EDIT KIT 2; the chair's ruling of 20:48 UTC, point 3), the tabs' builder's contract: the part is
   `SecretEye` (exported by `src/components/editKit/PartMarks.jsx`); it takes `address` = `field:npc:<key>:secret` (the key the
   person's card eye uses, `galleryMemberKey`) and `name` = the person's name; it stands right after the secret's words on a
   person's card, as the card's own marks do. It draws only in Edit mode on the maker's own page. What it draws is ONE pure
   function, `secretEyeState` (editKitState.js): the person's card closed: closed and inert; a private link: closed and inert;
   else its own last writing (shown: open; hidden: closed); else "Hide all secrets" (Yes: closed; No: open; not known: closed).
   A press goes through the eye's one door, asking the state it wants (`set_dossier_eye(..., address, closed)`). The way and the
   switch are read from the row by `sharingWayOf` and `secretsSwitchOf` (editKitState.js), handed to the kit by
   SettlementDetail.jsx. A private link shows no secret. NOT HUNG ON ANY TAB BY THIS LANE.
6b. `src/components/editKit/toolMarks.jsx` (EDIT KIT 2): THE EDITING PAGE'S TOOL MARKS, the kit's own outline drawings, stroke 2 on
   the 24 grid, in one module that imports nothing: bullets, numbers, link, clear, and the link field's apply and cancel. Bold,
   Italic, Underline and Heading stay letters in their own styles. Each press keeps its spoken name, its words as its tooltip.
7. `src/styles/editKit.css`: the marks' column (desk), the float at a phone's width, the footnote mark out of Edit mode, the fold
   marks hidden in Edit mode, the failed eye's line, the maker's words' classes. Every colour by the house's name; no blot.

FROZEN FROM K4b ON (Z-7 point 13; a change of any of them comes to the chair first): `PartMarks`'s props `{ address, label, eye,
quill }`; `FieldWords`'s props `{ part, field, children, as }`; `useFieldStands()(part, field)`; the shape of `PART_KINDS` above.
THE ONE ADDITION RULED (the chair, 18:46 UTC, point 3): each kind of `PART_KINDS` gains `heading` (the heading of the section the
part stands under) and, where a kind needs it, `fixed` (keys of the part's plain lines that are not fields, in reading order; no
History kind needs one); `partFrame(record, address)` reads both. THE HAND-OFF IS FROZEN AGAIN FROM THAT COMMIT (pushed alone;
the tabs' builder is seated on it).

TO HANG A TAB: (a) for each card that the veil can close, `<PartMarks address={cardPartAddress(kind, card)} label={name} eye
quill={editable} />`, placed on the part's first line that always stands (never inside words that an edit can delete: a part's
marks never leave with its words); Edit mode moves it to the column by the sheet; (b) for a single part with words of its own, the
same with its fixed address and `quill` alone, in the section fold's head; (c) every field's words through `<FieldWords
part={address} field={[key]}>` and every lead's line kept only where `useFieldStands()(address, [key])`; (d) the kind and its
fields added to `PART_KINDS`; (e) a part of the Compendium's foundations (Y-11), what is in an institution, and what the engine
works out (Z-5 point 7) get no `quill` and no kind; (f) a row whose bar sits beside a field drawn by `FieldWords` hides its bar when
the field holds an edit (no bar on History); (g) an item of a list that is no card of the veil (no address of its own) takes no
quill until the server's builder states how such an item is named (relayed by the chair).

## Every other tab, and the files it would touch

| tab | files | marks |
|---|---|---|
| NPCs | `NPCsTab.jsx`, `UnaffiliatesSection.jsx`, `peopleView.js` | eye `card:npc` (each person); quill on the town's words of a person (name, role, title, traits after their leads, secret, whereabouts) |
| Relationships | `RelationshipsTab.jsx`, `relationshipsView.js` | eye `card:relationship`, `card:conflict`; quill on tie and conflict words |
| Power | `PowerTab.jsx`, `power/*`, `powerView.js` | eye `card:faction`; quill on a power's name and goals; none on the kind's text (Y-11) or the ratings |
| Overview | `OverviewTab.jsx` | eye `card:tension`, `card:conflict`; quill on stored words only (`arrivalScene`, `settlementReason`, `pressureSentence`, ...) |
| Economics, Resources, Outlook, Defense | their tab files and `*View.js` | eyes where the veil has a card or block address; quill on stored words only, none on accounts or ratings |
| Institutions, Services, Magic | their tab files | eye `card:institution` (a house the veil may close); no quill (Y-11) |
| Crisis, Foundations, Daily Life, Traditions, Rumors, Guidance, Plot Hooks | their tab files | no quill today: their words are composed as the page draws, with no path in the record |
| Notes, Chronicle, Versions, Community | none | none |

SECTION EYES: an eye on a section needs a section address that both the veil and the server withhold. History's three sections
have none (the veil's section addresses are `tab:` and `block:` rows in `GROUPING_REMOVERS`), so History draws card eyes only.
Named to the chair.

## Cases

| file | case | red first on the base `4a976521` | plant (each taken out, the file's sha256 equal after) |
|---|---|---|---|
| `tests/security/editKitInert.test.jsx` (9) | G-P1 kit form: no provider, or a provider not the maker's, draws nothing; the History tab with no provider carries no trace; the maker's page does (not vacuous) | red (the kit absent) | INERT_KIT owner and editing true: red (2); PartMarks without its owner check: red; FieldWords without its owner check: red |
| same | G-P4: for anyone but the maker the state is off and an eye writes nothing | red | toggleHide without its owner check: red |
| same | G-P9: Edit mode and an eye touch no browser storage; the eye writes the row's overrides alone | red | a storage write in toggleEditing: red |
| same | G-P8: no Compendium foundation has a kind; a part handed no quill draws none | red | (a pin) |
| same | G-P3 (held part): markup the Description does not allow never reaches the page; classes are the fixed sets | red | the cleaner taken out of FieldWords: red |
| `tests/components/editKitHistory.test.jsx` (9) | the pattern: marks in and out of Edit mode, a press never folds, the eye's address, the maker's words, words deleted leave the line out, where hides are kept, a part's fields | red | - |
| `tests/components/editKitBookmarkLine.test.jsx` (3) | "Edit" before "Full editor", pressed while on; none on another page; "Full editor" | red | - |

Files run by name on this tree that touch the changed files: 93; red on this tree and red on the base alike (not of this lane):
npcAuthoringScope 16, dossierStateProseProjection 4, errorCopyBaseline 2, launchPillHostWrap 1, oneList 1, rawColorLiteral 1
(858 on both), styleShorthandLonghand 1, dossierRailLive 1 (the HowToUse import), dossierWordsHold 1, sectionListLive 1,
silentFamilyRenders 1, pdfCureRoutes3 1.

K4b (EDIT KIT 2), red first on the lane's tip `2817de5f` (the new cases copied into a scratch worktree at that tip and run there:
13 red), each plant taken out and the file's sha256 shown equal after:

| file | case | red first on `2817de5f` | plant |
|---|---|---|---|
| `tests/components/editKitParts.test.jsx` (6) | NAMED BY THE PART: as saved, each edit on its own part; the lists reordered, each still on its own part and none on the part now in its old place; the edited items lost, their edits drawn nowhere and the rest in place; two cards answering to one address, neither takes a quill and the edit is drawn nowhere; an entry naming a place in the record read as no edit | red (5 of the 5 then written) | `editOf` matching the field without the part: red (3); `partAt` taking the first of several: red; the quill without `hasPart`: red; `editFor` without `hasPart`: red |
| same | AN EYE THAT FAILS SAYS SO: the eye returns, the line "Could not hide this. Try again." by the part, `role="status"`, gone at the next press | red | the failure not kept: red; `openPart` not clearing it: red |
| `tests/components/editKitHistory.test.jsx` (10) | A PART'S MARKS NEVER LEAVE WITH ITS WORDS: an event whose description is all deleted keeps its eye and quill | red | the description's line dropped with its words again: red |
| same | AN EYE NAMES ITS ACT, NO PRESSED STATE (the case re-aimed, SIGNED below) | red | `aria-pressed` put back: red |
| same | a part's fields by its address; a bare-sentence tension no part; two cards on one address no part | red | `partAt` taking the first of several: red |
| `tests/design/editKitInks.test.js` (2) | EVERY COLOUR BY THE HOUSE'S NAME: no colour literal or fallback in the kit's sheet; the four inks and the gold quill by name | red (2) | a fallback literal on the sepia ink: red (2) |
| `tests/lib/saves.dossierEdits.test.js` (5) | THE MAKER'S READ SURVIVES A TABLE WITHOUT THE COLUMN: on the database's answer naming the column, read again without it (the columns equal less that one), no edits; any other failure (another column, another code, no code) fails with no second read | red (1) | the test of the answer always false: red; always true on an error: red |
| `tests/security/editKitInert.test.jsx` (9) | the G-P1 trace now counts the failed eye's line too; every case on the part-and-field props | green on the tip (its cases are of the kit form) | (as above) |

K4b's files run by name (113: every test that imports or reads a changed file, and the sheets' censuses): 109 green; red, and red
alike on `2817de5f` (not of this unit): rawColorLiteral 1 (858, unchanged), dossierWordsHold 1 (History's words equal),
evictedSaveRenewalOrder 5, lifecycleRoundTrip 2 (its register's `gallery_summary` row, not this lane's, and an anonymous draft's
clear; this lane's `dossier_edits` row is now registered, SIGNED below). The push hook's three gates: green.

K6.1 (1) changes (a) to (d) with K6.1 (2) (EDIT KIT 3), red first on the lane's tip `e6ff1089` (the new and changed cases copied
into a scratch worktree at that tip and run there: 12 red), each plant taken out and the file's sha256 shown equal after:

| file | case, by label | red first on `e6ff1089` | plants (each red) |
|---|---|---|---|
| `tests/security/editKitCarry.test.js` (13) | (a) the old switch's showing; (b) a showing stands only on the same person; (c) no report; the five cases of K6.1 (1) kept | red (7) | three in the carry's rule; the unmarked row's branch |
| `tests/security/editKitSecretTrue.test.jsx` (7) | (d) the page reads a secret's eye as the server does; one eye, one write | red (4) | the reader's branch; the writer's branch |
| `tests/security/editKitCarryFold.test.js` (3) | the fold's fifth home, through the store and the real pipeline; nothing to carry; (c) history leaves every writing on a person as it was | red (1); the two dormancy cases green on the tip by design | the fold not calling the carry; the cloud write dropped; the history branch calling the carry |

Files run by name that import or read a changed file (87): 81 green; red, and red alike on `e6ff1089` (not of this unit):
lifecycleRoundTrip 2, savedSettlementPatchKeysWalker 1 (named to the chair), serverOwnedColumns 1, servedReadCost 1,
playerFilesAtRest 1, printedFiguresOnPlayersPage 1.

K6.1 (3), the report's read (EDIT KIT 3), red first on `5a8a190f`: `tests/security/editKitRegenReport.test.js` (7; the module
absent) and the fold's two store cases with their new assertions (2 red); five plants, each red, sha256 equal after: a showing
that followed its person told as taken; every person told as new; a hide laid by the carry told; words that stand told as gone;
the step not computing the report. Files run by name that import or read a changed file (57): red, and red alike on `5a8a190f`
(not of this unit): dossierPhoneFloorAllViews 2, deepCraftKillList 2, negativeAssertionAnchor 1 (the kit's older component cases
among its 52), rawColorLiteral 1, printedFiguresOnPlayersPage 1; every other file green.

## WORDS, old beside new

- THE SWITCH AS DRAWN (EDIT KIT 3), NEW, the chair's words, FOR THE OWNER to strike: a card's eye the share holds back to start
  with is named "Hidden from readers to start with".
- K6.1 (3), THE REPORT (EDIT KIT 3), every line NEW (old: none; the card had no such block), RULED BY THE CHAIR at 23:49 UTC AND
  HELD FOR THE OWNER: the label "Your hides and words"; "Still hidden: {name}, new here"; "Still hidden: {A} and {B}, a new tie";
  "Still hidden: {issue}, a new conflict"; "Still hidden: {name}, regenerated" (an event, a tension); "No longer shown: {name}'s
  secret"; "Your words kept: {name}"; "Your words wait: {name} is gone. They return if it does."

- K5, THE EDITING PAGE (EDIT KIT 2), every word NEW: the drawing's "Editing", "Cancel", "Save", "Saving…", "Leave this edit?",
  "This edit is not saved and will be lost.", "Keep editing", "Discard and go back", "Put back the original words"; DRAFTED FOR THE
  OWNER (the chair's rulings, standing as drafted): the region's name "Editing {part}", the field names "Name", "Description",
  "Lasting effect {n}", the refusal "Could not save this. Try again."; the tools' spoken names as the Description's editor has them
  (Bold, Italic, Underline, Heading, Bulleted list, Numbered list, Add link, Clear formatting, Link URL, Apply link, Cancel); NEW,
  DRAFTED BY THE SEAT, FOR STRIKING: the toolbar's name "Formatting" and the sets' names "Font" (Lora, Nunito), "Size" (Small, Body,
  Large), "Color" (Ink, Sepia, Red, Slate). A leadless field of any other key is named "Description".
- K5, THE TOOLS' MARKS (the chair's ruling of 20:48 UTC, point 2: marks, not words, X-22): the letters B, I, U, H in their own
  styles and the kit's own outline marks (`toolMarks.jsx`) for the rest; no visible word; each press keeps its spoken name.
- A SECRET'S OWN EYE, DRAFTED, HELD FOR THE OWNER: "Show {Name}'s secret", "Hide {Name}'s secret", and on a private link
  "Secrets stay hidden on a private link"; where the person's card is closed, the card's own "Hidden from readers".
- THE SIGNED-OUT PRESS (the chair's word of 20:22 UTC: NO NEW WORDS): BUILT. A Save or an eye pressed while the maker is signed
  out opens the site's own sign-in pop-up (the store's `setAuthModalOpen`, as a made draft's Save does) and makes no call; the kit
  knows it from the account state before any call. The maker of the page whose account signs out under it stays its maker to the
  kit, so the editing page and every word typed stand; another account signed in is no maker. Case
  `tests/security/editKitSignedOut.test.jsx` (4), red first on `e9484aad`; plants (each red, sha256 equal after): the eye calling
  while signed out, Save calling while signed out, the page dropped when the account signs out, another account kept as maker.
  MEASURED, NAMED TO THE CHAIR: on the real site a sign-out also clears the library (`clearSavedSettlementsCache`) and the saved
  page's eviction flow takes over; the kit keeps its words for as long as the page itself stands, and no further.

- The bookmark's paid editor line: "Edit dossier" becomes "Full editor" (ruled, Y-2 point 2 (d)), in `NextActionRail.jsx` and
  `editModeVerbs.jsx`.
- NEW, ruled: the bookmark's "Edit" line (the design's point (1)); out of Edit mode a closed eye's name "Hidden from readers" and
  a gold quill's "Edited: readers see your words" (Y-2 point 2 (d)). The long form " once you update your shared page" is NOT
  BUILT: it needs the server's answer of whether the shared page shows the part (Z-3 point 3).
- NEW, DRAFTED, the owner's to veto: in Edit mode an eye's name and tooltip "Hide {part}" / "Show {part}"; a quill's
  "Edit {part}" (the part's own name, e.g. "Hide The Long Flood", "Edit Founding").
- NEW: on a made draft signed out, an "Edit" line that opens the sign-in pop-up.
- NEW, DRAFTED FOR THE OWNER (K4b (d), the chair's drafting): by a part whose eye failed to write, "Could not hide this. Try
  again." or "Could not show this. Try again.", said politely to a screen reader, gone at the next press.
- CHANGED (K4b (c)): an eye no longer says "pressed" to a screen reader; its name alone says what a press will do.

## SIGNED BY THE SEAT (N-96)

- EDIT KIT 2, K5: `src/components/GalleryDescriptionEditor.jsx`: three of its helpers (`exec`, `visibleText`, `capVisible`)
  exported, unchanged, for the editing page (K5.0 as measured, read by the chair).

- Tests that pinned "Edit dossier", re-aimed to the ruled "Full editor", every other assertion kept:
  `tests/components/launchLock.dossier.test.jsx` (4 lines), `tests/components/actionsPanelRelocation.test.jsx` (2),
  `tests/ui/editModeVerbsInTheBox.test.jsx` (1), `tests/ui/dossierRailLive.test.jsx` (1).
- EDIT KIT 2: `tests/components/editKitHistory.test.jsx`, the case that pinned the eye's pressed state (`aria-pressed` "true"),
  re-aimed to its absence on a closed and on an open eye (Z-7 point 10 (c)); every other assertion kept.
- EDIT KIT 2: `tests/store/lifecycleRoundTrip.test.js`, `SETTLEMENTS_DB_READ_COLUMNS` gains the row `dossier_edits`, the column
  this lane's read adds (EDIT KIT 1's), so that its register counts it.
- EDIT KIT 2: the kit's own cases moved to the part-and-field shape (`editKitHistory`, `editKitInert`): their edits written
  `{ part, field, html }`, their kits given `hasPart`; every assertion kept but the path-based field list, re-aimed by address.

## SIGNED BY THE SEAT (N-96), EDIT KIT 3

- `tests/security/editKitSwitch.test.jsx`, re-aimed by the chair's ruling of 01:41 UTC, OLD beside NEW: the No case, OLD "every
  secret's own writing taken out, shown and hidden, with every old true", NEW "only the secrets' own writings that read hidden go;
  every shown writing and every old true stand, deep-equal; nothing else moves; twice equals once", with one case more (No then
  Yes takes the kept shown writings and old trues out); the last close's cases, OLD the store's writer called, NEW the server's
  writer called once with the row and Yes and the store laid only after it resolves, a rejecting writer laying nothing, and no
  call from a card's eye, at a stored Yes, while a secret reads open, or on a private link.
- `tests/store/updateSavedSettlementAllowlist.test.js`: its census `CENSUS_KEYS` gains `dossier_edits`, the row this lane's
  own key adds (the chair's word of 23:49 UTC).

## CHOICES MADE, FOR STRIKING

- THE SWITCH AS DRAWN (EDIT KIT 3): the kit's `cardEye` reads the same rule as `cardEyeState` from the veil's defaults resolved
  once a row (memoized), not by calling it for every card; the kit's `isHidden` reads a held-back card as closed, so it keeps its
  closed mark out of Edit mode too.

- K6.1 (3) (EDIT KIT 3): the report's block opens the card by itself where a regeneration changed nothing else (unlike the DM's
  fields, which never summon the card): the maker is told where the hand stands; the header's count of changes is unmoved.

- K6.1 (EDIT KIT 3): on a row the veil never marked, a regeneration marks nothing: a showing is taken out there and none is
  added (which fails closed; STANDS by the chair's word of 23:49 UTC); a member's hide is carried in the entry's own spelling.

- A SECRET'S OWN EYE draws nothing out of Edit mode (a secret closed by the switch would otherwise mark every person); an inert
  eye is a press with `aria-disabled`, its name saying why.

- AT A SIGN-OUT the site's own flow takes the private settlement off the page, as it always has; an edit not yet saved is lost
  with the page (the chair's ruling of 20:48 UTC, point 1: not kept).

- K5 (EDIT KIT 2): no prompt of the browser's own on reload or on closing the tab in this build (the chair's ruling, point 2).
- K5: the page draws the section's heading and the part's fields under their leads alone; a bar, a badge, a figure and the card's
  other plain lines (its years, its kind, its scale) are not drawn, where the drawing says such things stay as drawn (point 4).
- K5: THE WASH: the rest of the dossier is gone at once (the body is not drawn while the page stands) and the page rises from where
  its quill stood, its ink coming up, on the house's settle time and curve (`--oc-motion-settle`, `--oc-ease-settle`), place and
  opacity alone, none under reduced motion; the drawing's fade of the rest as ink washed off is not drawn (it would need the body
  kept mounted under the page).
- K5: at 390 px the tools stand in three rows, not two (the tools; Font and Size; Color), and the last tool reaches the column's
  edge: the measured widths of the house's presses do not fit two rows in 332 px. The chosen ink's dot sits in the black blot
  (the shared part draws a chosen option so), where the drawing has a ring.
- K5: on opening, the writing mark in the first field; on Save and on Cancel, back to the quill that opened the page.
- K5: Escape closes the link field only; the leave question is the site's own confirm dialog, which also carries its "Close".

- History is the pattern (small; every kind of part; a timeline with no quill).
- A section's quill only where the section has words of its own (History: Founding); a section whose words are all in cards has
  its quills on the cards.
- Opening an eye takes the card's writing away rather than writing it shown, so nothing the share's defaults hide is opened with it.
- The marks are drawn at the stroke 2 on the 24 grid.
- K4b (b), EDIT KIT 2: the gold quill reads THE HOUSE'S NAMED GOLD FOR A MARK ON PAPER, the entry-point gold `--_entry`
  (organicKit.css, from `--oc-entry`, the rubrication's `entry`, gold-800; on the paper about 6.2:1, a text gold, and on the
  dark field its own field gold). The four inks: "ink" reads the body ink `--_ink-body`, "sepia" the secondary ink
  `--_ink-secondary`, "red" the rubric `--_rubric`, "slate" the dossier's slate `--lk-slate`. Each clears the words' floor on the
  paper (the house's own pins); nothing named to the chair. The stored names stay 225's fixed set.
- K4b, EDIT KIT 2: a part is found only where exactly one card answers to its address; two cards on one address (none in 40
  generated towns, thorp to metropolis) take no quill and draw no edit, rather than draw one edit twice.
- K4b (d), EDIT KIT 2: "the next press" read as the next press of any of the kit's marks (an eye or a quill) or the Edit line;
  the line stands in the part's first standing line, below its words, in the dossier's form for an error (the working face at
  the detail size, bold, the rubric), as the Versions tab writes one.
- K4b (a), EDIT KIT 2: an event's marks stay in its description's line, which now stands for the marks alone where its words are
  all deleted (as a tension's line does), rather than moving to the name's line; the look out of Edit mode is unchanged.
- In Edit mode the marks' column stands 6.5rem wide at the page's right; at a phone's width (the page's container under 40rem)
  they float right of the part's first line.
- On a town not yet saved: signed out, "Edit" opens the sign-in pop-up; signed in, no Edit line until the town is saved.
- While the paid full editor is open, Edit mode's marks are off.

## FOR THE MERGER

- THE BOOKMARK: `src/components/organic/DossierRail.jsx` (the "Edit" line, inserted before the paid editor's line, one block and
  one import), `src/components/settlement/NextActionRail.jsx` and `src/components/organic/editModeVerbs.jsx` (one word each:
  "Full editor"), `src/components/organic/DraftActions.jsx` (the signed-out "Edit" line). EDIT PAGE 1 retires the "Share" lines
  in the same files.
- `src/components/SettlementDetail.jsx`: the provider round the page and `data-edit-kit` on its root; EDIT PAGE 1 retires the
  share panel's mount in the same file.

- `src/lib/saves.js`: `dossier_edits` in `supabaseList`'s select and one line in `saveEntryFromSupabaseRow`; K4b (e): on the
  database's own answer that the column does not exist, the library is read again without it (`LIST_COLUMNS_BEFORE_225`), so a
  site deployed before 225 is applied still reads every library. The runbook still applies 225 first (Z-7 point 14).
- `src/hooks/useRoute.js` (GRANTED by the chair for this one change, 18:46 UTC): one leave guard (`setLeaveGuard`) that `navigate`
  and `navigatePath` ask before they move; with no guard set, both behave as before (a case holds it).
- `src/components/OutputContainer.jsx`: the editing page in place of the body below the name bar, on the maker's page alone (one
  fork, joined onto existing lines to hold the file's line ceiling), and one lazy import.
- `src/components/GalleryDescriptionEditor.jsx`: three helpers exported. AFTER THE MERGE the Description's toolbar on the Sharing
  form draws the same marks from `src/components/editKit/toolMarks.jsx` (one cure, the chair seats it).
- `sharingWayOf` (editKitState.js) becomes the Sharing form's own `wayOf` (`src/components/gallery/MakerSharing.jsx` on the page's
  lane), and `secretsSwitchOf` its `switchOf`, with a case that each pair agrees over a table.
- `src/lib/dossierEdits.js` calls the server's `save_dossier_part` by the chair's working names: change them there when relayed.
- G-P11 (Z-7 point 11): the doors call the server's two functions (built here); this lane merges WITH the server's lane that
  defines them (225 on `lane/edit-mode-2026-12-17`), never before it. The server's parity case imports this lane's
  `overridesAfterEye` (`src/components/editKit/editKitState.js`): keep its name and export.
- `tests/store/lifecycleRoundTrip.test.js`: one row of its read register (`dossier_edits`).
- K6.1 (2) (EDIT KIT 3): `src/store/settlementSliceHelpers.js`, GRANTED by the chair for the fold and one helper: in
  `foldRegeneratedRoster` the line `const before = get().settlement;`, the line `const veil = carryShareVeilAfterRegen(...)` and
  `veil` in its `Promise.all`; the new helper `carryShareVeilAfterRegen` right after it. Its write is the store's row, then the
  cloud through `updateGalleryMetadata` (the rename's carry's way): the row write of `persistSaveUpdate` carries no
  `gallery_member_overrides`, so the roster and the overrides do not ride one row write (named to the chair).
- THE STORE'S PATCH LIST (EDIT KIT 3, the chair's word of 23:49 UTC): `src/store/settlementSliceHelpers.js ::
  SAVED_SETTLEMENT_PATCH_KEYS` gains `dossier_edits` (one line, beside the server's own list of the edits' one writer), so the
  editing page's Save lays the row's list into the store; `tests/store/updateSavedSettlementAllowlist.test.js` (its census and
  one case: the key lands, and not beside a key off the list) and the walker, red first, green after.
- K6.1 (3) (EDIT KIT 3): `src/store/settlementRegenAction.js`, GRANTED: one helper `savedRowOf` above the action's doc block; in
  the action, the row's overrides read before the regeneration (`rowBefore`, `overridesBefore`, `preservation`), the people's
  branch keeping the report (`preservation = _preservation;`), and after the delta the report put on it as `delta.hand`.
- K6.1 (3) (EDIT KIT 3): `src/components/primitives/RegenerationDeltaCard.jsx`, GRANTED for the block alone: one import, the
  block's lines added to `countItems`, and one `Section` before the summary lines.
- THE SWITCH AS DRAWN (EDIT KIT 3): the Sharing form (`MakerSharing.jsx`, the page's) draws "Hide all secrets" by `switchDrawn`
  and writes the switch with `overridesAfterSwitch`'s overrides in one update of the row; the kit's own eyes keep reading the
  stored switch (`secretsSwitchOf`).
- RED ON THE BASE, NOT THE KIT'S (EDIT KIT 3, measured by name on the tip `f7886f48` and on the combined copy `3dec08d4`, the
  same assertion on both, nothing changed): `tests/store/lifecycleRoundTrip.test.js` "settlements DB: read columns, writer
  columns, and no orphaned write" (the read column `gallery_summary` not in its register) and "a clear retires this tab's own
  draft, and only its own"; `tests/ui/dossierRailLive.test.jsx` "MOUNTED BY THE PAGE ALONE" (`HowToUse.jsx` imports the part
  beside `OutputContainer.jsx`).
- K6.1 (4) (EDIT KIT 3): EDIT PAGE's "Hide all secrets" reads the eyes through `kitHiddenAddresses`: where it shows a number,
  it hands the saved record as the second argument, so the number counts only things that are there.
- K6.1 (1) (d) (EDIT KIT 3): `secretWritten` (editKitState.js) is exported, so the page's writing of a secret's eye can be set
  beside the server's `set_dossier_eye` by an agreement case after the merge.

## SECTIONS THAT CANNOT BE HIDDEN TODAY (Z-7 point 9 (a); EDIT KIT 2, from a survey of the tab files), FOR THE OWNER

A section takes an eye only where the page's hiding holds an address of its own for it (the `tab:` and `block:` rows of
`GROUPING_REMOVERS`, `src/domain/display/galleryVeil.js`) and the server withholds it by that address (the server's builder confirms
the second half). SECTIONS WITH SUCH AN ADDRESS: Overview's Coherence Notes; Power's Crime and the hall; Defense's Criminal
Architecture & Public Order and Vulnerabilities; Services' Criminal Services; War's "DM · what this town believes of its
neighbours"; Rumors' "Rumors in {name}"; the whole Plot Hooks tab. EVERY OTHER SECTION CANNOT BE HIDDEN TODAY, by heading:
- Overview: The settlement; Systems Health; Tensions & Conflicts; Settlement Origin; Notable connection; The pressure from outside;
  What the settlement is living through (and its unheaded crisis, site lines, pressure and steadings blocks).
- Power: Who runs this settlement?; The Seat (and Its Contenders); The Powers; The Web; The shape of authority; Rule and
  succession; Who really runs this {town}; Sides and combinations; The Ladder.
- Defense: Threat Assessment; Armed Forces & Fortifications; Supporting Capabilities.
- Economics: Income Sources; Trade Profile; Market Prices; Food Security; Economic Flows; Shadow Economy (it goes with Power's
  criminal address); Custom Supply Chains; Live Trade Flow.
- Resources: Resource Exploitation; Nearby Resources; Gaps & Opportunities; Export Potential; Terrain Effects.
- Services: each category's fold (Lodging, Food & Drink, Goods & Crafts, Magical Services, Information, Healing, Transportation,
  Legal & Financial, Entertainment, Employment).
- NPCs: Key NPCs; Without a place here. Institutions: no headed sections.
- Relationships: Neighbour Network; Cross-Settlement Contacts; Cross-Settlement Engagements; NPC Relationships; Active Conflicts;
  What the neighbours have been shown.
- History: Current Tensions; Founding; Major Historical Events.
- Outlook: Critical Issues; Issues; Active Stress Effects; By-Design Contradictions; Warnings (Generator checks (staff) is the
  maker's alone).
- Crisis: each crisis's block. Magic: Standing; Roles; Reliance on magic; Deity & magic. Faith: Faith; Divine influence; Pantheon.
- War: The war(s); Muster & condition; Units abroad; Treaties. Guidance: Guidance; Identity Markers; Friction Points; Connections
  Map. Notes: DM Notes; Campaign Context. Foundations: Foundations. Traditions, Daily Life, Chronicle: no headed sections.
Addresses with no section: `block:housekeeping.firstSurvey`, `.receipt` (the Versions tab), `.decrees`; `.structuralIssues` reaches
the staff checks and Defense's vulnerabilities by their rows, not as a section of its own.

## PARTS WHOSE WORDS ARE COMPOSED AS THE PAGE DRAWS (the chair's ruling (2) of 16:47 UTC: an eye, no quill)

An edit names a place in the saved record; these lines have none. Tab by tab, in plain words (from the tab survey of K0; each
tab's builder confirms its own list against its file before hanging it):
- Overview: the town's systems health (its ratings and status words); the lines drawn at the page's mounts (the settlement's
  account, the pressure from outside beyond its stored sentence, what the settlement is living through).
- Crisis: the whole page (cast, stakes, levers, what to see first, if nothing is done, the hook), composed from the town's stress.
- Foundations: every band row (worked out by the engine).
- Plot Hooks: the hooks drawn from a crisis or a tradition (the stored hooks of people, events, tensions and conflicts have places).
- Economics: the lines drawn at mounts (the commercial profile and the like), the income descriptions as shown, the accounts.
- Defense: the threats worked out, the criminal operations' notes, the ratings.
- Magic: the posture, its standing and roles, the fallback paragraph.
- Outlook: the verdict's rating and the staff checks (its stored summary, issues and warnings have places).
- Daily Life: the facts and engine lines (the saved narrated account has a place in the narration, not in the record).
- Traditions: each tradition's description (composed); its name has a place.
- Rumors & News: every rumor (composed from the town, and the realm's from the campaign).
- History: the founding's sentence of texture and the legacy lines beneath the events (the desk's), and the timeline.
- Power: the ladder, the shape of authority, the ratings and legitimacy words (worked out).
The chair names this list to the owner (each composed line a name of its own that an edit could point at); built by no one now.

## ROWS WHERE A STORED WORD SITS BESIDE A BAR (the chair's ruling (3) of 16:47 UTC)

On History: NONE (its only figure is the timeline, which carries no stored word an edit can change). On the other tabs, from the
K0 survey: Power's legitimacy rating sits beside the worked-out legitimacy words (composed, not stored), Defense's threat and
capability ratings beside worked-out threats, Outlook's verdict rating beside the stored summary (`economicViability.summary`):
that one row is the candidate, confirmed by the builder of Outlook against its file.

## FOR THE OWNER'S SIGNING

Nothing.

## WHAT THE KIT NEEDS OF THE SERVER (named to the chair at (K0))

1. The maker's row read: BUILT (the chair's ruling (1) of 16:47 UTC): `src/lib/saves.js`'s full read (`supabaseList`) names
   `dossier_edits` and carries its list onto the entry (`[]` where absent); case `tests/lib/saves.dossierEdits.test.js` 3 of 3,
   red on the base (the column absent). The light read (`supabaseListMeta`) does not carry it (the page reads the full entry).
2. The server's refusal of an edit of a part that cannot be edited (Y-11 (f)) is not built.
3. E3b (a secret's own eye) is not stated: no secret has an eye here.
4. Section addresses for the eyes of sections (above).
5. (EDIT KIT 2) 225's stored shape of an edit as {part, field, the words with their look} (the chair relays its key names; the
   kit reads them in `ENTRY_KEYS` alone, today `part`, `field`, `html`, `font`, `size`, `ink`).
6. (EDIT KIT 2) How an item of a list with no id of its own is named by its own generated words (until then it takes no quill).
7. (EDIT KIT 2) G-P11's two functions: one that moves one eye, one that saves one part's words, each on the row as it stands.

## RESUME PLAN (for a successor on another account, holding none of this account's sessions)

EDIT KIT 3's plan (the seating message's point 5 and the chair's messages of 22:34 and 23:49 UTC; their particulars in no file):
J. DONE, each pushed alone, in this order: K6.1 (1) (a) to (d) with K6.1 (2) (`5a8a190f`); the report's read (`e760db5e`);
   `dossier_edits` in the store's patch list (`57bfeec5`); a member's hide on every row (`517256a1`); the report's block drawn
   (`4ad0e00f`); K6.1 (4), the count (this push). The one measure more and the answer on the first press of an eye on an
   unmarked row went to the chair by message only.
K. (ii) THE SWITCH AS DRAWN (the chair's ruling of 01:13 UTC on 2026-12-19): BUILT, EDIT KIT 3, one push: `switchDrawn`,
   `overridesAfterSwitch`, the last close in the eye's door, and `cardEyeState` with the kit's `cardEye` (editKitState.js) and its
   drawing in PartMarks.jsx. Case `tests/security/editKitSwitch.test.jsx` 13, red first on `2f7ebf42`; eight plants, each red,
   sha256 equal after. TWO CHANGES (the chair's ruling of 01:41 UTC), one push: (A) the last close writes the server's row
   first, through `writeSwitchToRow(saveId, hideAll)` (`src/lib/dossierEdits.js`, the switch alone by the Sharing form's own
   path), the hook's writer `setSwitch`, and lays the store only once it has resolved; (B) a press of No takes nothing from
   readers before the update. Cases `editKitSwitch.test.jsx` 14 and `editKitSwitchWriter.test.js` 2, red first on `5cd86f03`;
   six plants, each red, sha256 equal after. STILL ON THE CHAIR'S WORD AND NOT BEFORE (BY LABEL ONLY): (i) THE NAME RULE FOR THE MAKER'S WORDS, when
   the server's shape stands.
   Nothing of K6 is left on the kit's side. A successor reads the chair's newest Z entries naming EDIT KIT and waits for the
   chair's message; it runs first, by name, all green at this push: tests/security/editKitCarry.test.js, editKitCarryFold.test.js,
   editKitSecretTrue.test.jsx, editKitRegenReport.test.js, editKitUnmarked.test.jsx, editKitHiddenCount.test.js,
   editKitSecretEye.test.jsx, editKitSignedOut.test.jsx, editKitOneEye.test.jsx, editKitPage.test.jsx, editKitInert.test.jsx;
   tests/components/editKitPage.test.jsx, editKitParts.test.jsx, editKitHistory.test.jsx, editKitBookmarkLine.test.jsx;
   tests/design/editKitInks.test.js; tests/lib/saves.dossierEdits.test.js; tests/store/updateSavedSettlementAllowlist.test.js.

EDIT KIT 2's plan, in order (the seating message's point 5; EDIT KIT 1's lines below are history):
A. K4b: BUILT and pushed alone (this push). By name: `tests/components/editKitParts.test.jsx` 6 of 6,
   `tests/components/editKitHistory.test.jsx` 10 of 10, `tests/security/editKitInert.test.jsx` 9 of 9,
   `tests/components/editKitBookmarkLine.test.jsx` 3 of 3, `tests/lib/saves.dossierEdits.test.js` 5 of 5,
   `tests/design/editKitInks.test.js` 2 of 2.
B. Z-7 point 9 (a): DONE (the section above).
C. G-P11 (Z-7 point 11; its particular by message alone): the eye keeps its one door (`toggleHide`, its writer handed in); the
   editing page's Save and rewind get one door of the same kind (with K5); nothing else in the kit writes either list. When the
   chair relays the server's two functions, the doors call them, the kit's own writes of the two lists leave, and a case pins it,
   red first (a page holding old hides presses one eye, and no other eye moves).
D. (K5.0): SENT to the chair by message (18:5x UTC on 2026-12-18), with six questions: Save's writer (the server's function alone,
   recommended, or an interim row write); a leave guard in `src/hooks/useRoute.js` (not this lane's file) or the question on Cancel
   and Back alone; `heading` added to the frozen `PART_KINDS`; only fields and leads drawn; the drafted field names ("Name",
   "Description", "Lasting effect {n}"); the server's shape, save function and refusal words. RULED at 18:46 UTC (all six as asked; nothing
   other path stores an edit; the tools built inside `EditingPage.jsx`). The measure in brief: new `EditingPage.jsx`, `EditingField.jsx`, `editKitPage.css`;
   `OutputContainer.jsx` forks (name bar kept, the page in the body's place); motion from `--oc-motion-ink`/`--oc-ease-ink` (the
   fade) and `--oc-motion-settle`/`--oc-ease-settle` (the rise), none under reduced motion; the Description editor's helpers reused.
E. K5, THE EDITING PAGE: BUILT. By name: `tests/components/editKitPage.test.jsx` 10 of 10, `tests/security/editKitPage.test.jsx`
   8 of 8 (both red on `20e09e08`: the page and the guard absent); plants, each taken out with the file's sha256 equal: Save's door
   without the owner check, `openPart` without the record check, the page without the owner check, the door laying its own memory,
   the guard never asked, clearing any guard, Save sending every field, put back not reseeding, the cleaner out of the field, the
   guard outliving the page, Save pressable while saving, the refusal unsaid: each red.
E2. A SECRET'S OWN EYE, the kit's part: BUILT (point 3 of 20:48 UTC). `tests/security/editKitSecretEye.test.jsx` 12 of 12, red on
   `56ba8fb4`; plants, each red, sha256 equal after: an unknown switch read as No, the private link not inert, the card not winning,
   the door asking for an inert eye, the part pressing an inert eye, the eye drawn without the kit on, the optimistic write
   replacing the row.
F. PICTURES: TAKEN, `pictures/` with its README (12, at 1440 and 390 px).
G. DONE (EDIT KIT 2, after the relay of 19:47 UTC): G-P11's two halves wired; the locked town's door closed. WAS: G-P11's eye: when the chair relays that `set_dossier_eye(town id, address, closed)` stands, the eye's door calls it with
   `closed` true or false, lays the row's hides it returns into the store, the kit's whole-row write of the overrides leaves, and a
   case, red first: a page holding old hides presses one eye, and no other eye moves. Save's writer likewise when its names are
   relayed. The sign-in refusal's words (WORDS). Then K6 (the chair's 18:46 UTC message: where a regeneration leaves a hide or an
   edit holding no longer, the maker is told which), its particulars by message; nothing of it built.
Before each unit: fetch the chair's record and read the Z entries newer than Z-7 that name EDIT KIT; `git fetch origin
lane/edit-mode-2026-12-17` and read its STATE's section on the stored shapes (225's shape of an edit: when it names part and field
by its own key names, change `ENTRY_KEYS` in `src/domain/editKit/editEntry.js` alone).

H. DONE: the tool marks (`56ba8fb4`), a secret's own eye (`50972d73`), K6.0's measure (by message, no file). All stand by the
   chair's message of 21:31 UTC.
I. K6 (security by guarantee; a pushed file says only: "when a town's people or history are regenerated, what the maker hid
   stays hidden, and what the maker showed or wrote passes to no other thing"):
   - K6.1 point 1, THE CARRY: BUILT at `9fe3cf16` (`src/domain/display/veilRegeneration.js`, `tests/security/editKitCarry.test.js`).
   - K7, THE FAILURE LINE: BUILT at `a1f6bd10`.
   - K6.1 point 1's four changes, (a) to (d), ruled at 22:04 UTC, WITH K6.1 point 2, THE FOLD'S FIFTH HOME: BUILT, EDIT KIT 3,
     one push (`src/domain/display/veilRegeneration.js`, `src/components/editKit/editKitState.js`,
     `src/store/settlementSliceHelpers.js`; cases `tests/security/editKitCarry.test.js` 13, `editKitSecretTrue.test.jsx` 7,
     `editKitCarryFold.test.js` 3). The tabs' builder takes this commit (the reader of a secret's eye changed by (d)).
   - K6.1 point 3, THE REPORT: ITS READ BUILT, EDIT KIT 3 (`src/domain/editKit/regenerationReport.js ::
     regenerationHandReport`, four lists, each thing by its own name; the regeneration's step puts it on the delta as `hand`, on
     the maker's own saved town alone). NOTHING OF IT IS DRAWN: its lines are drafted and HELD FOR THE OWNER, sent to the chair
     by message; the card's block waits for the chair's word (`primitives/RegenerationDeltaCard.jsx`, granted for that block
     alone). Cases `tests/security/editKitRegenReport.test.js` 7 (one pins that the card draws the same with the report as
     without it, until the word), and three assertions more in `editKitCarryFold.test.js`.
   - A MEMBER'S HIDE ON EVERY ROW (the chair's ruling of 23:49 UTC, point 2 (a) to (c); security by guarantee): BUILT, EDIT KIT
     3, one push: the carry, the kit's reader of closed cards and the report read a member's entry that hides the person on a row
     the veil never marked as on a marked one; such a row stays unmarked. Case `tests/security/editKitUnmarked.test.jsx` 6, 4 red
     first on `57bfeec5`; four plants, each red, sha256 equal after.
   - K6.1 point 3's BLOCK, DRAWN (EDIT KIT 3, the chair's ruling of 23:49 UTC): one more group of
     `primitives/RegenerationDeltaCard.jsx`, its label as the card's other labels, one line a thing, shown only where a list holds
     a thing; its lines in `src/domain/editKit/regenerationReportLines.js`, which imports nothing (the card carries no byte of the
     read). The case that pinned the card unchanged is re-pointed to the block as drawn (`editKitRegenReport.test.js` 8, 2 red
     first on `517256a1`; three plants, each red, sha256 equal after).
   - K6.1 point 4, THE COUNT OF HIDDEN THINGS: BUILT, EDIT KIT 3: `kitHiddenAddresses(overrides, record)` (editKitState.js),
     handed the saved record, holds only the parts the record holds; a gone thing's hide stays stored on the row. Case
     `tests/security/editKitHiddenCount.test.js` 5, 3 red first on `4ad0e00f`; two plants, each red, sha256 equal after. The one
     measure more went to the chair by message only.
   - K6 IS BUILT WHOLE ON THE KIT'S SIDE (K6.1 points 1 to 4, the four changes of 22:04 UTC, and the ruling of 23:49 UTC).
   A successor starts at the first NOT BUILT label, from the chair's message, after `npm ci` and these by name, all green at
   `a1f6bd10`: tests/security/editKitCarry.test.js, editKitSecretEye.test.jsx, editKitSignedOut.test.jsx, editKitOneEye.test.jsx,
   editKitPage.test.jsx, editKitInert.test.jsx; tests/components/editKitPage.test.jsx, editKitParts.test.jsx, editKitHistory.test.jsx,
   editKitBookmarkLine.test.jsx; tests/design/editKitInks.test.js; tests/lib/saves.dossierEdits.test.js.

EDIT KIT 1's plan, as it left it:
1. Read the chair's record for Z entries newer than Z-5 naming EDIT KIT; the chair reads K1 to K4 whole and divides the tabs.
   Z-5 point 2: THE EDITING PAGE is this lane's (K5), after K1 to K4 is read, by `drawings/EDITING-PAGE.md` beside the chair's
   file. Z-5 point 3 and the chair's message of 16:47 UTC: done here (the column, the composed list, the bar rows, a case per kind
   of partFields). K5 waits for the chair's answer to K1 to K4.
2. `npm ci`. By name: `tests/security/editKitInert.test.jsx` 9 of 9, `tests/components/editKitHistory.test.jsx` 9 of 9,
   `tests/components/editKitBookmarkLine.test.jsx` 3 of 3.
3. OWED: the pictures of the pattern from the BUILT site (`vite build --mode e2e`, then `vite preview`), Edit mode on, a part
   hidden, a part holding the maker's words, the page after Edit mode, at 1440 and 390 px, under
   `docs/chair/2026-12-18/twenty-third/edit-kit/pictures/` with a README. A part holding the maker's words cannot show on the real
   page until server need 1 is ruled; picture it from a case's provider or wait.
4. Then the tabs the chair gives, by the table above.
