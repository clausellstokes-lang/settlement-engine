# LOOK LEDGER 3 (the eighteenth chair; `git rev-parse HEAD` at seating: 24470d8295671704212c19632f04c7b5879b5f7d; seated 20:46 UTC 2026-12-11; this section written from 21:25 UTC; K1 pushed, K2 next)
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

## FOR THE OWNER (old beside new; no word changed, added or cut)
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

