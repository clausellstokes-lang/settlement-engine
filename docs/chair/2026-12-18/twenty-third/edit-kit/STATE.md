# EDIT KIT: STATE (EDIT KIT 1, at work)

Seat: EDIT KIT 1, a builder (security class by guarantee) of the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy), seated
2026-12-18 at about 16:26 UTC. Branch `lane/edit-kit-2026-12-18`, made at `4a976521837c28e7d1919db3bbde533ec02fd69e` (the tip of
`lane/edit-mode-2026-12-17`: migration 225, its cases and that lane's STATE). Start file:
`docs/chair/2026-12-18/twenty-third/prompts/START-EDIT-KIT-1.txt` on the chair's record (sha256 `6b195cb6...3cb2`, matched at
seating), with its seating message (Z-5: the editing page ordered, drawn by the chair first; until a Z entry names the drawing
and its builder, nothing of the editing page is built here).

## Where the lane stands

- (K0) THE MEASURE: sent to the chair by message at 16:35 UTC (the kit's parts, every tab's marks, the pattern, the line on a
  town not yet saved, how far a part's fields can be listed from the record, what the kit needs of the server).
- K1 THE FRAME: BUILT. K2 THE EYES: BUILT on the pattern's cards. K3 THE QUILL'S MARK AND THE MAKER'S WORDS: BUILT. K4 THE
  PATTERN (History): BUILT. Pictures: NOT YET TAKEN (see RESUME PLAN).
- THE QUILL'S ONE FUNCTION is the editing page's door: `openPart(address)` in `src/components/editKit/editKitState.js`. It takes
  the part's address and, for now, does nothing (Z-5). No writing area, toolbar, save of an edit or rewind is built.

## THE KIT, IN PLAIN WORDS (how a tab is hung with it)

The kit is hung once and is INERT wherever the maker's own page has not turned it on.

1. `src/components/editKit/EditKitContext.jsx`: Edit mode's one state as the kit reads it. Only `SettlementDetail.jsx` (the
   maker's own saved page) provides it. Every other page reads `INERT_KIT`, with which no part draws anything.
2. `src/components/editKit/editKitState.js`: the hook behind it on the maker's page (`useEditKitState`). Edit mode's on and off is
   this hook's own state, keyed to the page and the viewer, so leaving the page leaves it; no store key, no browser storage.
   An eye writes where hides are kept today: the row's `gallery_member_overrides`, through the veil's own writer, as a CARD
   ADDRESS `card:<kind>:<veil id>` (the id is `CARD_KINDS[kind].idOf(card)` in `src/domain/display/galleryVeil.js`). Closed, the
   address is written hidden; opened, its writing is taken away (a person's through its own entry), so the part returns to the
   share's defaults. `kitHiddenAddresses(overrides)` is THE ONE FUNCTION through which "Hide all secrets" (EDIT PAGE 1's U4) reads
   the eyes' state.
3. `src/components/editKit/editMarks.jsx`: the marks: open eye, closed lid, the quill by its five paths, the circle arrow (the
   arrow is drawn by no part: the rewind lives on the editing page, held).
4. `src/components/editKit/PartMarks.jsx`: `PartMarks` (one part's marks: `address`, `label`, `eye`, `quill`, `path`) and
   `FieldWords` (ONE PART DRAWS A FIELD'S WORDS: the generated words, or the maker's edit at that path through the Description's
   cleaner `sanitizeGalleryHtml`, in the fixed font, size and ink classes) and `useFieldStands` (an edit whose words are all
   deleted leaves its line out, lead and all).
5. `src/domain/editKit/partFields.js`: a part's fields from the record alone, `[{ path, lead, words }]`, for the editing page.
   Its `PART_KINDS` table lists each kind's home in the record and its fields with their fixed leads.
6. `src/styles/editKit.css`: the marks' column (desk), the float at a phone's width, the footnote mark out of Edit mode, the fold
   marks hidden in Edit mode, the maker's words' classes. No blot is drawn here.

TO HANG A TAB: (a) for each card that the veil can close, `<PartMarks address={`card:${kind}:${CARD_KINDS[kind].idOf(card)}`}
label={name} eye quill={editable} path={partPath(kind, index)} />`, placed right after the card's words (Edit mode moves it to
the column by the sheet); (b) for each section with words of its own, the same with `quill` alone, in the section fold's head;
(c) every field's words through `<FieldWords path={[...]}>` and every lead's line kept only where `useFieldStands()(path)`;
(d) the kind and its fields added to `PART_KINDS`; (e) a part of the Compendium's foundations (Y-11) gets no `quill` and no
kind; (f) a row whose bar sits beside a field drawn by `FieldWords` hides its bar when the field holds an edit (no bar on
History; owed on the tabs that have them).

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

## WORDS, old beside new

- The bookmark's paid editor line: "Edit dossier" becomes "Full editor" (ruled, Y-2 point 2 (d)), in `NextActionRail.jsx` and
  `editModeVerbs.jsx`.
- NEW, ruled: the bookmark's "Edit" line (the design's point (1)); out of Edit mode a closed eye's name "Hidden from readers" and
  a gold quill's "Edited: readers see your words" (Y-2 point 2 (d)). The long form " once you update your shared page" is NOT
  BUILT: it needs the server's answer of whether the shared page shows the part (Z-3 point 3).
- NEW, DRAFTED, the owner's to veto: in Edit mode an eye's name and tooltip "Hide {part}" / "Show {part}"; a quill's
  "Edit {part}" (the part's own name, e.g. "Hide The Long Flood", "Edit Founding").
- NEW: on a made draft signed out, an "Edit" line that opens the sign-in pop-up.

## SIGNED BY THE SEAT (N-96)

- Tests that pinned "Edit dossier", re-aimed to the ruled "Full editor", every other assertion kept:
  `tests/components/launchLock.dossier.test.jsx` (4 lines), `tests/components/actionsPanelRelocation.test.jsx` (2),
  `tests/ui/editModeVerbsInTheBox.test.jsx` (1), `tests/ui/dossierRailLive.test.jsx` (1).

## CHOICES MADE, FOR STRIKING

- History is the pattern (small; every kind of part; a timeline with no quill).
- A section's quill only where the section has words of its own (History: Founding); a section whose words are all in cards has
  its quills on the cards.
- Opening an eye takes the card's writing away rather than writing it shown, so nothing the share's defaults hide is opened with it.
- The marks are drawn at the stroke 2 on the 24 grid; the gold quill's ink `#8A6414` (a darker gold, readable on the paper as a
  mark); the inks Sepia `#6B4A2B`, Red the rubric, Slate the dossier's slate.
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

- `src/lib/saves.js`: `dossier_edits` in `supabaseList`'s select and one line in `saveEntryFromSupabaseRow`. IT SHIPS ONLY WITH
  225 APPLIED: a read naming a column the hosted table lacks fails the library's whole read.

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

## RESUME PLAN (for a successor on another account, holding none of this account's sessions)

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
