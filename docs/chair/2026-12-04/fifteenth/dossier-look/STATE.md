# LOOK LEDGER 3 (the eighteenth chair; `git rev-parse HEAD` at seating: 24470d8295671704212c19632f04c7b5879b5f7d; seated 20:46 UTC 2026-12-11; this section written from 21:25 UTC; CLOSED `LOOK LEDGER 3 BUILT 5766357ed1`, see CLOSE)
Start file: `docs/chair/2026-12-11/eighteenth/prompts/START-LOOK-LEDGER-3.txt` on the record ("written 20:25 UTC on
2026-12-11", checked); COMMON-EIGHTEENTH read whole; E-34, E-38 point 3, E-39 point 4, E-40 point 4, E-48 points 6 and 7,
E-49 point 1, E-51, E-52 point 2 read; the record read again at 21:24 UTC (E-54 to E-56: nothing that changes K1).
CONFIRMED = run here.

## STEP 1, THE RESUME PLAN'S STEP 1 (CONFIRMED, 20:47 to 21:01 UTC)
`npm ci`; the module's proof `tests/ui/lookPatternGuard.test.jsx` 12 of 12; the tool `signing-red-set.mjs` 202 / 202,
EQUAL (20:50 UTC); Resources' guard 11 of 11 (217 s); Economics' guard 20 of 20 (373 s).
RESOURCES' PLANTS, on `ResourcesLedger.jsx` in a scratch worktree, each restored (sha256 e425073acae631cb before and
after every one), the guard run by name (`-t "fixture towns"`, then the whole table where the fixture towns cannot hold
the plant):
| Plant (the reader's kind) | Run | Result |
|---|---|---|
| a house name of the record in a `data-` attribute (E2's kind) | whole table | RED, (c): 8 of 11 tests |
| the terrain's word in a `data-` attribute | fixture towns | green, AS THE ARM IS BUILT: an attribute whose value the live page prints is carried (`attributeFaults`); no finding |
| the desk's audience from playerView alone (`economyDeskRead`'s `publicDossier: playerView`) (E3's kind) | fixture towns | RED, in "Reveal DM content, marked and unmarked" (473 rows) and "the narrated copy in the record's place" (229 rows) |
| a read of a field the live tab does not read (`resourceAnalysis.lookPlantProbe`) (E4's kind) | fixture towns | RED, (d) on every page |
| the exports reversed (E5b's kind) | fixture towns, then whole table | green on the fixture towns (neither holds two exports), RED on the whole table: 3 of 11 tests |
| the strengths reversed ("What the land offers") | fixture towns | RED, (b) rows |
NO ARM OF RESOURCES' GUARD IS LEFT WITHOUT A PLANT THAT REDS IT.

## UNIT K1, THE MEASURE (CONFIRMED, 20:51 to 21:20 UTC)
| Row | Measured |
|---|---|
| THE LIVE "?" | `src/components/primitives/InfoPill.jsx`. A real button the keyboard reaches: `:52-57` (`<button type="button" aria-label="What this shows">`). Hover shows: `:58-59` (hover state), `:35` (`open = pinned \|\| hover`). Focus shows: `:60-61` (the same hover state). A press toggles: `:57` (`setPinned(v => !v)`); what is shown toggles only where neither hover nor focus holds it open. Escape and a press outside close: `:37-47`, listened for ONLY WHILE PINNED, and they unpin only: words opened by focus or a hover stay. The words are its description: `:55` (`aria-describedby`), `:76` (the id), `:34` (the id spelled from the words, `info-pill-${slugify(text, { max: 48 })}`), `:85` (kept in the page at opacity 0). Placed: `:80-81`, absolute under the button, left edge at the button's, `max-width: min(360px, 80vw)`, z-index 3. |
| THE KIT'S "?" AT THE BASE | `Devices.jsx :: InfoPill`: a `<span role="img" aria-label="What this shows">` and a tip `role="tooltip"` with no id; the sheet shows the tip on `:hover` and `:focus-within`, absolute, left 0, 18rem wide, z-index 2. Nothing takes focus; no press, Escape or press outside; no description. |
| WHERE THE KIT'S PILL IS DRAWN | THE DEVICES: `SectionHead` and `SectionFold` (beside the head; in `SectionFold` inside the `<summary>`). THE TWINS: `EconomicsLedger.jsx:189` (Economic flows, 1); `ResourcesLedger.jsx` none. SAMPLE COMPONENTS: `LookEconomics.jsx` 1, `LookInstitutions.jsx` 1 (direct), `LookOverview.jsx` 2, `LookPeople.jsx` 1. SAMPLE PAGES: 25 pages carry 31 pills (look-overview-city/-thorp 2 each, look-f1-overview-city/-thorp 2 each, look-f3-overview-city/-thorp 2 each; 1 each on look-economics-city, -players-city, look-f1-economics-city, look-f2-economics-city, -players-city, look-f3-economics-city, -players-city, look-f3-institutions-city/-thorp, look-f3-people-city/-thorp, look-institutions-city-a/-b/-c, -thorp-a/-b/-c, look-people-city/-thorp). ALL 37 LOOK PAGES INLINE THE KIT'S SHEET WHOLE, so a change to the sheet moves the bytes of all 37 (the six that are not look pages do not inline it). |
| TESTS THAT READ ITS MARKUP | `tests/ui/organicDevices.test.jsx:66-68` and `:204` (`class="lk-pill__q"`, `role="tooltip">words</span>`, `aria-label="What this shows"`); `economicsLedgerProves` and `resourcesLedgerProves` (role `img`/`tooltip` as constants; a tooltip not seen; `.lk-pill` not counted; `openEverything` presses every `[aria-expanded="false"]`); `lookPatternGuard.js:205` (a tooltip not seen); `tests/design/organicSamples.test.js` (the 37 pages byte for byte). |
| WHERE THE OPENED WORDS LIE TODAY, IN THE APP (the pictures seat's method: its `housesApp.mjs`, the rebuild guard's two builds, the one route line, its town `houses-pictures-1`, sha256 2253364d3096372c; the "?" of Economic flows placed 200 px from the window's top and 150 px from its foot; opened by the pointer and by a press (a tap at 390); an 8 px grid of `elementFromPoint` over the words) | THE TWIN TODAY: at 1440, inside the window and covered by nothing on the owner's page; on the players' page 13% covered by the party link's own bar in two of four openings. AT 390, CUT BY THE WINDOW: the words run from x 301 to 589 (owner) and 309 to 597 (players), 199 and 207 px beyond the right edge, and 18% and 40% of what lies inside is covered (the app's main column, the party link's bar). A press (tap) at 390 opens nothing. A PRESS ON IT FOLDS OR UNFOLDS ITS SECTION (the span lies in the `<summary>`). Keyboard: not reached. THE LIVE "?" OF THE SAME SECTION, for comparison and NOT CURED (the live part is not edited): at the right end of its row, under the "Actions" panel at 1440 (covered whole, every opening, both faces; cut 48 px on the players' page) and cut 156 to 172 px at 390; on the players' page at 390, Escape and a press outside leave the words open. |
| WHAT MUST BE TRUE OF THE DEVICE | (i) a real button in the tab order, named as the live one; (ii) open on hover, focus or a press; a press closes what it opened; Escape and a press outside close whatever opened them; (iii) the words its description under the live part's own name for the same words (so the guards' attribute arm reads it as carried); (iv) the opened words placed from the button's box and the window's, and set where nothing of the page can lie over them (the dossier's column is its own layer: the `lk-page` container, and the app's fixed bars, lie over anything inside it); (v) its markup at rest the same circle; (vi) a press on it must not reach the section's fold. (vii) FOUND IN THE BUILD: THE HOUSE LINT REFUSES A RAW `<button>` in the kit's file (`jsx-hygiene/no-raw-button`; the baseline only shrinks). Cured as this lane already does it: the house's `Button`, every inline mark of its box unset (`EconomicsLedger.jsx :: AS_WORDS`), drawn by the kit's sheet alone. |

## UNIT K1, THE BUILD (CONFIRMED; commit K1, then the minting commit, then this STATE)
COMMIT K1 IS 29ebc2da9f4fa08bf9d99f61de09a9d2dc635ae3 (the minting commit 661be468aa after it). It changes `src/components/organic/Devices.jsx` and `src/styles/organicDevices.css` and adds
`tests/ui/organicInfoPill.test.jsx`; nothing else. THE DEVICE: the house's `Button` (`AS_DRAWN`: every inline mark unset;
classes `oc-m-press sf-btn lk-pill__press`), the SAME circle inside it (`<span class="lk-pill__q">?</span>`, its rule
unchanged); hover, focus and a press show the words; a press closes what it opened; Escape and a press outside close
whatever opened them; `aria-expanded`; `aria-describedby` to the words under the live part's spelling
(`info-pill-` and the words' slug, the kernel's `slugify`, cap 48). OPENED, the words are set in the browser's top layer
(the popover attribute added on opening and taken off on closing, so it is in no typeset markup) and placed by
`pillTipPlace` (exported, pure): under the "?", above it where the window has no room below, as wide as the words or the
window less 8 px a side, moved left so the whole lies inside; placed again on scroll and resize. Where a browser has no
top layer, the words are placed the same way inside the page. TYPESET WITHOUT A SCRIPT (the sample pages) the sheet
shows them on hover and focus as before. NOTHING IS STORED. The words' box is 312 px wide (18rem and its padding, as
the shown pages draw it).
| Arm (`tests/ui/organicInfoPill.test.jsx`) | At the base 24470d829 | At K1 | Its plant (in the scratch worktree; restored, sha256 Devices.jsx 1c0cf6219bf90541 and organicDevices.css 2a263a303fc4d0ec equal after) |
|---|---|---|---|
| (1) the keyboard reaches it | RED | green | a span in the button's place: RED (and 2 to 9 with it) |
| (2) focus shows | RED | green | focus not heard: RED |
| (3) hover shows | RED | green | hover not heard: RED |
| (4) a press toggles | RED | green | a press only opens: RED |
| (5) Escape closes, however opened | RED | green | another key: RED |
| (6) a press outside closes, a press on the words does not | RED | green | the outside not heard: RED |
| (7) the words are its description, closed and open, a stable name | RED | green | a per-render counter: RED |
| (8) nothing is stored | green (the base stores nothing) | green | a stored key: RED |
| (9) at rest the same circle, the words hidden, the button drawing nothing | RED | green | the circle's edge redrawn: RED |
| (10) the words inside the window at 1440 and 390, a "?" at either edge, above or below | RED | green | no placement: RED |
10 of 10 at K1. AS A MEASURE IN A BROWSER, the kit's "?" in the app (the same method, a third build with K1):
| Face, width | The words (x, y) | Inside the window | Covered | In the top layer | The section after a press |
|---|---|---|---|---|---|
| owner, 1440, top / foot | 409 to 721, 533 to 598 / 780 to 845 | yes / yes | 0 / 0 | yes | not moved |
| owner, 390, top / foot | 70 to 382, 230 to 270 / 724 to 764 | yes / yes | 0 / 0 | yes | not moved |
| players, 1440, top / foot | 527 to 840, 649 to 713 / 780 to 844 | yes / yes | 0 / 0 | yes | not moved |
| players, 390, top / foot | 70 to 382, 325 to 364 / 724 to 763 | yes / yes | 0 / 0 | yes | not moved |
Each opened by the pointer and by a press (a tap at 390), the same figures; closed after Escape and a press outside, every
row. BESIDE K1: `tests/ui/organicDevices.test.jsx` and the live part's `tests/components/infoPill.test.jsx` 34 of 34 with
the arm; Economics' guard 20 of 20 (362 s) and Resources' 11 of 11 (196 s) on the new kit (the twin's "?" is read as
carried: its name, `aria-expanded` and description are the live part's own values); eslint clean.
THE MINTING COMMIT: `UPDATE_ORGANIC_SAMPLES=1 npx vitest run tests/design/organicSamples.test.js`. 37 PAGES MOVED (all
the look pages, because each inlines the kit's sheet; the six other pages did not move). THE PROOF that nothing moved but
the pill: on each of the 37, putting back the old pill's markup (31 pills on 25 pages) and the old sheet gives the old
page byte for byte (37 of 37). AND AT REST NOTHING MOVED TO THE EYE: each of the 37, old and new, taken whole in the
browser at 1440 and at 390: 74 of 74 pictures identical to the pixel (62 pills in them). Typeset, a hover still shows the
words (312 by 41 px on look-f2-economics-city, old and new).

## UNIT K2, THE MEASURE (CONFIRMED, 21:05 to 21:40 UTC; read in the code at 24470d829, the key lines read by me; nothing built before it)
THE LIVE STRIPS AND THE KIT'S TABS, side by side (OC is `src/components/OutputContainer.jsx`):
| | Live group strip (`DossierGroupTabStrip.jsx`) | Live sub-tabs (`DossierTabStrip.jsx` desk, `MobileTabStrip.jsx` phone) | Kit `IndexTabs` today | Kit `IndexTabs` handed a selection (K2) |
|---|---|---|---|---|
| element, role | the house `Button`: `<button role="tab">` in `<div role="tablist">` (`:15-17`, `:50-56`) | `<button role="tab">` in `<div role="tablist">` (desk `:22-25`, `:73-88`; phone `:140-170`) | `<a role="tab" href="#id">` in two unnamed tablists inside `<nav aria-label="Dossier sections">` | the house `Button` as `role="tab"` in each tablist, the same drawing |
| names | list "Dossier sections" (`:17`); a tab its label | list "Dossier tabs" (`:25`; OC:929); a tab its label (desk also a 14 px icon) | the nav only | groups' list "Dossier sections", sub-tabs' list "Dossier tabs"; a tab its label; no icon (the kit's rule) |
| ids, relations | `sf-group-{id}` (`:52`); no aria-controls | `sf-tab-{id}`, `aria-controls="sf-panel-{id}"` (`:77`, `:83`); the one panel `sf-panel-{selected}` labelled by its tab (OC:1018-1020) | none | the same ids and `aria-controls` (prefix handed, `sf` by default) |
| selected | `aria-selected`, roving `tabIndex` 0 / -1 (`:54-55`) | the same (`:79`, `:86`) | `aria-selected` only | the same as live |
| a press | `handleGroupClick(id)` (`:56`; OC:610-619 lands the group's first tab, analytics) | `setActiveTab(id)` (`:76`; OC:310-313 also clears the search) | follows the address | calls the handler it is handed (`onGroup(id)`, `onTab(id)`); what follows is the caller's |
| keys | on the list: Right/Down next, Left/Up previous, both wrapping; Home, End; preventDefault; selection follows the key; focus moves to the new tab on the next frame (`:18-35`) | the same (desk `:30-47`, phone `:84-101`) | none | the same as live |
| disabled, busy | none | none | none | none |
| LAUNCH TONE | not on groups | `tone: 'launch'` (War, Faith, Rumors while each is a teaser; `useLaunchTones.js:24-47`, OC:463-464): DRAWING ONLY (ground, ink, gold rule when lit, a shimmering label); no aria, no lock, no other handler | `is-launch` class (ground, ink) | the same class; the drawing stays the kit's (no shimmer: a difference of drawing, named) |
| CRISIS TONE | not on groups | `tone: 'crisis'`: DRAWING ONLY (dark ground, red ink, bold idle and lit); the tab exists only while the town holds a stress entry and never on a visitor's face (OC:533); second in Summary by its declared order; never selected by force; no word, no live region, no icon of its own | `is-crisis` class (dark ground, red, 800) | the same class; `tone` accepted beside `crisis` and `launch` |
| overflow | none | desk: two buttons "Scroll tabs left/right" (focus stops; 120 px); phone: edge shades (hidden from readers) and the selected tab scrolled into view on a change (`:77-82`) | the row scrolls | the selected tab scrolled into view on a change. NOT DRAWN: the desk's two scroll buttons (the frame's drawing to decide; every tab is still reached by the keys) |
THE LIVE VERBS (the bar, the "Actions" panel, the narrative choice) AND WHAT THE KIT'S VERB NEEDS:
| Live | Element, name | States and how said | Hint, cost | What the kit's `Verb` needs |
|---|---|---|---|---|
| a rail row (`ActionRail.jsx:103-180`; its items `NextActionRail.jsx:160-294`) | `<button>`, `aria-label` = its label (`:118`) | native `disabled` (`:117`); the first `primary` drawn with a gold ground, the same size and weight (`:62-65`); no busy, no pressed | a hint line under every row, its description `{id}-hint` (`:112`, `:119`, `:165-176`); cost in the hint ("{N} credits · ...", Polish and Regenerate) | handed an action: a button; `hint` its description under `{id}-hint` (the live spelling), shown under the main verb and on hover and focus for the rest (E-52 point 2 (e)); `cost` said beside it, described too; `main`, the heaviest drawing |
| "Show N more" (`:77-92`) | `<button aria-expanded>` | open or shut | none | `expanded` (and `controls`): what opens a set (E-52 point 2 (i): the phone's one "Actions" control) |
| waiting for launch: THE TEASER (`LaunchGatedExport.jsx`) | still a button, `aria-haspopup="dialog"`, the pill "Available at launch" as a tooltip it is described by | a press opens the launch dialog | | `note` "Available at launch" said in words beside it, small, in the launch hue, no box (E-52 point 2 (c)); `haspopup`; the press is the handler handed |
| waiting for launch: THE LOCK (`lockForLaunch`, `NextActionRail.jsx:130-143`) | native `disabled`, the pill inside its described hint | | | `disabled`, with the same `note` |
| the bar's verbs (`WizardOutputToolbar.jsx:90-196`) | the house `Button`; "Forge again" `aria-label`; "⋯" `aria-haspopup="menu"` `aria-expanded` | busy: disabled and the label swapped ("Forging...") | `title` on each | `busy` (inert; the words the caller's); `haspopup`, `expanded`; no title (the hint is the description) |
| THE NARRATIVE CHOICE (`DossierNarrativeButtons.jsx:96-106`) | ONE `Button` whose label flips "View Narrative" / "View Raw Simulation"; no `aria-pressed`, no radio, no tabs | disabled while regenerating | `title` | AS RULED (E-51 point 3 (d)(i)) a selection of two: two verbs handed actions, each `pressed` or not (`aria-pressed`, as the twin's filter words already are), the group and its name the bar's |
THE KIT'S TWO DEVICES TODAY: `Verb` = `<a class="lk-verb" href>` with a text span; `IndexTabs` as in the table. DRAWN ONLY BY `samples/look/LookOverview.jsx` (13 verbs, 1 tabs; through `LookPrimitives.jsx:77`); no twin draws either. READ BY `tests/ui/organicDevices.test.jsx:157-166` (the tabs' classes) and `:191-195` (the verb's exact markup). THE FORM CARRIES ALL OF IT: handed an address, each draws today's anchors to the byte; handed an action or a selection, buttons with the same drawing (the house `Button`, its box unset, as in K1). NO STOP.

## UNIT K2, COMMIT 1: THE VERB (CONFIRMED, 4875516845fa73ecee843e856b6714378ce97c8d; minting 44380fe48d after it)
Changes `Devices.jsx :: Verb` and its rules in `organicDevices.css`, adds `tests/ui/organicVerb.test.jsx`; nothing else.
HANDED AN ADDRESS: today's anchor, byte for byte. HANDED AN ACTION (`onAction`): the house's `Button`, its box unset
(`AS_DRAWN`), classes `lk-verb lk-verb--act` and the drawing's own; the sheet undoes every mark a button draws of its own
(margin, padding, border, ground, font, appearance; its box measured as an anchor's, `content-box`) and, on a page, puts
on the page's own link underline that an anchor verb wears today (`.lk-page a` outranks `.lk-verb`: TODAY EVERY ANCHOR
VERB ON A PAGE DRAWS TWO UNDERLINES, the page's hairline and its words' own; the button draws the same two). It carries
`disabled`, `busy` (inert; no spinner: the house Button's spinner is an icon, which the kit does not draw), `main`
(t4, 800, the page's ink), `hint` (`{id}-hint`, its description; under the main verb in the flow; on hover or focus a
small panel under the rest), `cost` and `note` (beside it, each described; the note small, in the launch edge's hue
`--lk-launch-edge`, no box), `pressed`, `expanded` with `controls`, `haspopup`. Its name is its words alone.
| Arm (`tests/ui/organicVerb.test.jsx`) | At the base (K1's tip) | At 4875516845 | Its plant (scratch; restored, sha256 Devices.jsx 24d9e68c47866da1, organicDevices.css b3ca61180b801495 equal after) |
|---|---|---|---|
| (1) an address draws today's anchor to the byte | green (the guarantee held) | green | a role added to the anchor: RED |
| (2) an action: a button the keyboard reaches; a press calls it once | RED | green | the press not heard: RED |
| (3) the same drawing: the button's marks undone, before the launch drawing | RED | green | its padding not undone: RED |
| (4) disabled and busy are inert | RED | green | disabled ignored: RED |
| (5) the hint its description under `{id}-hint`; shown under the main verb, on hover and focus for the rest | RED | green | the hint undescribed: RED (and (6)) |
| (6) a cost and a state in words, each described; the note small, in the launch hue, no box | RED | green | the note in a box: RED |
| (7) the main verb heavier | RED | green | main not drawn: RED |
| (8) pressed; expanded and controls; haspopup | RED | green | pressed not said: RED |
THE SAME DRAWING, AS A MEASURE IN A BROWSER (each form alone on a page of the look's styles with the current sheet and
the app's `a11y.css`, a plain verb and a launch verb, inside an `lk-page` and outside one): 10 OF 10 PICTURES IDENTICAL TO
THE PIXEL (at rest and under the pointer on each verb, at 1440 and 390; boxes 86 by 44 and 102 by 46 at 1440). A first
measure that set the two forms one above the other differed by at most 1 of 255 in the launch ground's gradient: the two
sat on different fractions of a pixel, not a difference of drawing. THE MINTING: 37 pages moved, by their
inlined sheet alone (the old sheet put back gives each old page byte for byte); 74 of 74 pictures identical to the
pixel. A CORRECTION OF A WORD OF THE START FILE, for the chair: "No sample page moves a byte" holds of every page's
markup, not of its bytes, since every look page inlines the kit's sheet whole; each device commit is followed by a
minting commit, as K1's was. Beside it: `organicSamples` 6 of 6, `organicDevices`, `organicInfoPill`, `organicVerb`
48 of 48; eslint clean.
FOR THE FAMILIES: `git cherry-pick 4875516845fa73ecee843e856b6714378ce97c8d` (after K1's 29ebc2da9f), then mint again.

## UNIT K2, COMMIT 2: THE TABS (CONFIRMED, eaf77050eef8a389972d24446492326e4d36fcb0; minting 5766357ed1 after it)
Changes `Devices.jsx :: IndexTabs` and its rules in `organicDevices.css`, adds `tests/ui/organicIndexTabs.test.jsx`;
nothing else. HANDED ADDRESSES: today's anchors, byte for byte (a tab's `tone` is now read beside `crisis` and `launch`,
which changes no markup for today's props). HANDED A SELECTION (`onGroup`, `onTab`, `idPrefix` `sf` by default): each row
a `role="tablist"` named "Dossier sections" and "Dossier tabs" (no `nav` around them, as live); each tab the house's
`Button` (box unset) with `role="tab"`, `aria-selected`, the live ids `sf-group-{id}` and `sf-tab-{id}`, the sub-tab's
`aria-controls="sf-panel-{id}"`, a roving tabIndex; Right and Down, Left and Up (wrapping), Home and End select through the
row's handler, prevent the default and move the focus on the next frame; the selected sub-tab is brought into view in its
row (`inline` and `block` nearest) when the selection changes. The tones change the drawing only, as live. The two
tablists carry the live strips' own reasoned lint exception (the WAI-ARIA tabs pattern). THE HOUSE'S TARGET FLOOR
(`a11y.css`: 24 px on anything with a tabIndex) outranks a tab's own height and width; the tabs hold their own (2.75rem
high), as an anchor's are held.
| Arm (`tests/ui/organicIndexTabs.test.jsx`) | At the base (the verb's tip) | At eaf77050ee | Its plant (scratch; restored, sha256 Devices.jsx e35433245d6c935b, organicDevices.css cfb67d90591f2468 equal after) |
|---|---|---|---|
| (1) addresses: today's markup exactly | green (the guarantee held) | green | the nav renamed: RED |
| (2) each row a tablist named as live; each tab a button, role tab | RED | green | the sub-tabs' list unnamed: RED |
| (3) selected, the live ids and relations, a roving tabIndex | RED | green | every tab tabIndex 0: RED |
| (4) a press calls the row's handler with the id | RED | green | the press not heard: RED (and (6)) |
| (5) the keys: arrows wrap, Home, End; default prevented; focus on the next frame; another key left alone | RED | green | Home not heard: RED |
| (6) the tones by `tone` or as today; no behaviour changed | RED | green | `tone` not read: RED |
| (7) the button's marks undone before the tabs' rules | RED | green | its padding not undone: RED |
| (8) the selected sub-tab brought into view on a change | RED | green | not brought into view: RED |
THE SAME DRAWING, AS A MEASURE IN A BROWSER (each form alone on a page of the look's styles with the current sheet and the
app's `a11y.css`, inside an `lk-page` and outside one, four groups and four sub-tabs with crisis and launch): 34 OF 34
PICTURES IDENTICAL TO THE PIXEL (at rest, and under the pointer on each of the 16 tabs, at 1440 and 390). THE MINTING: 37
pages moved by their inlined sheet alone (the old sheet put back gives each old page byte for byte); 74 of 74 pictures
identical. Beside it: `organicSamples` 6 of 6; the kit's four test files 50 of 50; eslint clean.
FOR THE FAMILIES (the frame): `git cherry-pick eaf77050eef8a389972d24446492326e4d36fcb0` after the verb, then mint again.
NAMED, NOT BUILT (the frame's drawing to decide): the desk strip's two "Scroll tabs" buttons; the launch tab's shimmer.

## FOR THE OWNER (old beside new; no word changed, added or cut)
THE KIT'S VERB AND TABS (K2): nothing a person meets today changes; no page draws the new forms yet. What they make
possible for the frame: a verb on a rebuilt page can now be a real control that acts (today it is a link to nowhere),
with its hint read to a screen reader and shown on hover or focus, its cost beside it, "Available at launch" said in
small words in the launch colour; a selection of two (the narrative or the raw simulation) said as pressed or not; and
the rebuilt tab strip can select tabs with the arrow keys, Home and End as the live strip does, in the kit's drawing.
The "?" beside a section's head on every rebuilt tab: TODAY a picture with words shown on a mouse's hover only; the
keyboard never reaches it, a phone cannot open it, a screen reader hears nothing; on a phone its words run off the
right edge; pressing it folds or unfolds its section. AS BUILT it is the live "?" in the kit's drawing: Tab reaches it
and shows its words; a tap or a click opens them and the next one closes them; Escape or a tap elsewhere closes them; a
screen reader hears "What this shows, button" and the words; the words always lie whole inside the window with nothing
over them, at a desk and on a phone; pressing it leaves its section as it was. At rest it looks exactly as before.

## FOR THE FAMILIES
THE KIT'S "?": commit K1, 29ebc2da9f4fa08bf9d99f61de09a9d2dc635ae3 (three files: the device, its sheet, its arm file). A
family's branch takes it by `git cherry-pick 29ebc2da9f4fa08bf9d99f61de09a9d2dc635ae3` and then mints its own pages again (`UPDATE_ORGANIC_SAMPLES=1 npx vitest run
tests/design/organicSamples.test.js`), since every look page inlines the kit's sheet.

## FOR THE OWNER'S SIGNING
Nothing.

## GUARANTEES
(i) No live tab's file edited (the live "?" read, not edited); nothing routed (the route line only in scratch builds).
(ii) The tool `signing-red-set.mjs` EQUAL (202 / 202) at seating (20:50 UTC) and on 661be468aa (21:30 UTC). (iii) No choice read but from `DEVICE_CHOICES`;
no default changed. (iv) Every new arm has a plant that reds it. (v) No red cured or added at the base.

