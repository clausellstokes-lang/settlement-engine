# SITE-DEFECTS E: STATE

Base: `git rev-parse HEAD` = 36da4bddd50fa3510a248b78cf6b2f819630c07f (the fourth join, `lane/fourth-join-2026-12-06`). Branch `lane/site-defects-e-2026-12-08`.

Unit P41: on a phone, a tap on the chat's send control reaches the send control.

## THE MEASURE (2026-12-08T23:32Z, by execution on `npx vite build` of the base, served by `vite preview`)

Instrument: a Playwright script in the scratchpad (Chromium, isMobile + hasTouch below 640 px), a seeded mock session (`settlement_mock_auth`, role admin, the e2e suite's own seam; no real account), the door opened, then `elementFromPoint` at the send control's centre and its four corners inset by 2 px, in three states: at rest (empty, blurred), focused (empty), text typed.

(1) WHICH CHAT. The Surveyor door's chat: `src/components/surveyor/SurveyorTextIntentShell.jsx`, mounted by `SurveyorDoor.jsx`, mounted by `FloatingAffordances.jsx`, mounted lazily by `src/App.jsx` with `visible={allowsFloatingFeedback(view)}`, so on every route of `src/lib/routes.js` except the seven auth routes (signin, register, reset-password, set-new-password, verify-email, confirm-email, checkout/success). The send control is the phone-only `IconButton` (glyph up-arrow, label "Send") inside `.sf-door-chat-composer`, drawn only below 640 px (`useIsMobile`). On a phone the composer is a sheet: `.sf-door-panel.sf-door-panel--sheet` in `src/styles/surveyorChat.css`, `position: fixed; bottom: 0`, z-index 60.

THE GATE. The chat is NOT behind a closed door: `src/lib/underDevelopment.js` closes realm, custom-content, share-maps and share-campaign only. It IS behind the Surveyor entitlement (`SurveyorDoor.jsx`: `isSurveyorTier`, i.e. a Surveyor entitlement, a Founder, tier premium, or role admin/developer). An anonymous visitor cannot reach the composer; a signed-in entitled account can. That is not a stop of this unit (the stop names the doors' registry), said for the chair.

(2) THE READING, 390x844, 360x640, 430x932, on all 28 non-auth routes (the 7 retired paths land on /create, /realm, /about/what-this-is, /privacy): identical on every route and in every state.

| viewport | send box (l,t,w,h) | sheet box | centre | tl | tr | bl | br | covering seat box |
|---|---|---|---|---|---|---|---|---|
| 390x844 | 267,791,44,44 | 0,762,320,82 | Gallery | send | send | Gallery | Gallery | 249,800,76,44 |
| 360x640 | 267,587,44,44 | 0,558,320,82 | Gallery | send | send | Gallery | About | 231,596,70,44 |
| 430x932 | 267,879,44,44 | 0,850,320,82 | Gallery | send | send | Compendium | Gallery | 273,888,84,44 |

The covering element: a seat `<button>` (display flex, flex-direction column: the "laid out as a column" the reader saw) of the shell's bottom navigation, `<nav aria-label="Primary" data-sf-bottom-nav>` in `src/App.jsx` (line 664), `position: fixed; bottom: 0; z-index: 100`, box 0,799,390,45 at 390x844 (0,595,360,45 and 0,887,430,45). The sheet sits at z 60 under it. Overlap: the send box (y 791 to 835) runs 36 px under the bar's top edge (799); the sheet (y 762 to 844) runs 45 px under it, the bar's whole height. `--sf-bottom-nav-h` on the root reads `calc(45px + 0px)` (ArrowHeader.jsx writes the bar's height plus the safe-area inset).

Also measured: the grown log on the phone (`.sf-door-panel--chat.sf-door-panel--sheet`, after one send) at 390x844: send 329,783,44,44; centre, bl, br hit the bar's "About" seat. Same cause, same sheet rule.

(3) WHAT COVERS IT: a part of the shell, the bottom navigation. Not one of the two floating scroll buttons, not the header, not the footer, not a page.

(4) 1440x900, /create: no send control is drawn (desktop sends on Enter; 0 buttons in the composer). The composer is the slip at the door's margin (12,421,320,58, class `sf-door-panel sf-door-composer`); `elementFromPoint` at its box's centre and bottom-right inset reads the composer. No bottom bar (`--sf-bottom-nav-h` 0px). Not covered.

(5) WHAT READS EITHER PART'S FILE (today's figures):
- `src/styles/surveyorChat.css`: `tests/components/surveyorProposalCard.test.jsx` (pins the shell's import set, which contains this sheet's path; the file's contents are not read). `tests/lint/bottomAnchoredChrome.walker.test.js` NAMES the sheet in its doc comment ("Today the only bottom-anchored one is the Surveyor door's MOBILE sheet (.sf-door-panel--sheet, bottom: 0)") but does not walk CSS: its LIFTED/EXEMPT/OPAQUE sets are JS-only and do not move.
- `SurveyorTextIntentShell.jsx`: `tests/components/surveyorDoor.test.jsx` (the X-22(c) phone-sheet arm reads the class and the keyboard inset var, jsdom, no layout), `tests/components/surveyorProposalCard.test.jsx`, `tests/components/postGenCoach.test.jsx`, `tests/lint/uiA11yContract.walker.test.js`, `tests/lint/bottomAnchoredChrome.walker.test.js` (LIFTED: this file 1), `tests/lint/presumedThings.widened.register.json`, `scripts/.observed-shape-readers-baseline.json`.
- The bar (`src/App.jsx`, `BOTTOM_NAV_ATTR`): `tests/lint/phoneBarOrder.walker.test.js`, `e2e/phone-horizontal-overflow.spec.js` (its reachability sweep runs anonymous, so the door is not on its pages: its counts do not include the chat).
- The cure touches neither App.jsx nor the shell's JSX.

STOPS: none holds. Not a scroll button; covered at every phone width measured; no door; the cure below changes no control's behaviour, no word, no order.

## THE CURE (built, 2026-12-08T23:43Z)

- 56b307738: the measure and this STATE (pushed before any cure).
- 21b4af651: the pictures ALONE, `p41-390x844-today.png` beside `p41-390x844-cured.png` (390x844, /create, composer open with text typed, device scale 2).
- afe49603d: THE CURE, by explicit paths: `src/styles/surveyorChat.css` (the phone sheet's `bottom: 0` becomes `bottom: var(--sf-bottom-nav-h, 0px)`, with a five-line comment) and `e2e/phone-horizontal-overflow.spec.js` (one new describe, one case).

WHAT MOVED, FOR THE OWNER'S VETO: on a phone only (below 640 px), the Surveyor chat's sheet (the composer, and the grown log) moves up by the bottom bar's height, 45 px at 390x844, 360x640 and 430x932 (plus the safe-area inset on a device that has one), from under the bar to standing on its top edge (390x844: sheet box 0,762,320,82 to 0,717,320,82; send glyph 267,791 to 267,746). No control changes what it does, no word changes, the bar is untouched, nothing moves at 640 px and up (1440x900 re-read: the composer at 12,421,320,58 as before). One thing to know: with the phone's software keyboard up, the sheet's keyboard lift (`--sf-door-kbd-inset`) now adds to the bar's height, so on a device the sheet would sit about 45 px higher above the keyboard than before (not measurable in headless Chromium, which draws no keyboard).

RE-MEASURE AT THE TIP (a `vite build` of afe49603d's tree, the same script): 28 routes x 3 phone widths x 3 states (rest, focused, typed) x 5 points: 420 of 420 points read the send control. The grown log sheet at 390x844, 360x640, 430x932: 5 of 5 each. 1440x900: unchanged, composer uncovered.

RED FIRST, `phone layout: the Surveyor chat's send control takes its own tap at 390px > P41: the element at the send control's centre and inset corners is the send control`, run by name (`-g "P41"`, project chromium, through `sh scripts/gate-tail.sh`): at the base RED (centre, bottomLeft, bottomRight read `button "Gallery"`); at the tip GREEN (1 passed). Plant P41-1 (the sheet left 12 px under the bar, `calc(var(--sf-bottom-nav-h, 0px) - 12px)`): RED, bottomLeft and bottomRight read `button "Gallery"` while the centre read send; taken out, the file byte-identical to the cure.
Note on running it here: the repository's `@playwright/test` wants a browser build this container lacks, so the case ran under a scratch config outside the tree that imports `playwright.config.js` unchanged and only adds `launchOptions.executablePath: /opt/pw-browsers/chromium`.

GATES (T-2), each through `sh scripts/gate-tail.sh`: `tests/components/surveyorProposalCard.test.jsx`, `tests/components/surveyorDoor.test.jsx`, `tests/lint/bottomAnchoredChrome.walker.test.js`: 3 files, 71 tests, green. `eslint e2e/phone-horizontal-overflow.spec.js`: clean. No test file added, so the anchor and sovereignty walkers are not owed.

COUNTS THAT MOVED: none. The phone sweep in `e2e/phone-horizontal-overflow.spec.js` runs anonymous and never draws the chat; its cases and figures are unchanged (one case added beside them). `bottomAnchoredChrome.walker` walks no CSS: LIFTED, EXEMPT, OPAQUE unchanged. Nothing re-recorded, no ceiling raised.
FOR THE OWNER, NOT CHANGED (outside the manifest): `tests/lint/bottomAnchoredChrome.walker.test.js`'s doc comment still says the phone sheet sits at "bottom: 0, where the inset is 0px anyway"; it is now lifted over the bar. Also seen, not mine: at rest the phone composer is 320 px wide, not full width (`.sf-door-composer`'s width outranks the sheet's by order), and the tucked door tab shows as an empty slate box mid-left while the composer is open (both visible in either picture).

SITE-DEFECTS E BUILT afe49603d

---

# SITE-DEFECTS F

Tip at seating: `git rev-parse HEAD` = e96f83bc6e64de966599681de7a382f3f8a92105. Branch `lane/site-defects-e-2026-12-08`. Two units, both unplaced: P41b (the keyboard) and P42 (the tucked tab). Measure first.

## P41b, THE KEYBOARD: THE MEASURE (2026-12-09T00:02Z, by execution)

Instrument: `npx vite build` of the base 36da4bddd (P41's parent, from `git archive` into the scratchpad) and of the tip e96f83bc6, each served by `vite preview`; a Playwright script (Chromium, isMobile + hasTouch), the suite's mock session (role admin; no real account), /create, the door opened.

(1) HOW THE LIFT IS WRITTEN. `src/components/surveyor/SurveyorTextIntentShell.jsx` (the effect headed THE MOBILE KEYBOARD INSET): while open on a phone it reads `window.visualViewport` and sets state `keyboardInset = max(0, round(innerHeight - vv.height - vv.offsetTop))` on `resize` and `scroll`; the dialog element carries it as an INLINE custom property `--sf-door-kbd-inset: <n>px` (only when mobile). `src/styles/surveyorChat.css` spends it in the phone sheet's rule as `padding-bottom: calc(16px + var(--sf-door-kbd-inset, 0px))`. So the product writes the lift (no stop: the browser does not move the sheet by itself), and it lifts the sheet's CONTENT by padding; the sheet's box keeps `bottom: var(--sf-bottom-nav-h, 0px)` (P41).

FOUND BY THE MEASURE: the lift reaches only the GROWN log (`sf-door-panel sf-door-panel--chat sf-door-panel--sheet`). The FIRST-OPEN composer (`sf-door-panel sf-door-composer sf-door-panel--sheet`) computes `padding-bottom: 8px` at every lift, at the base and at the tip: `.sf-door-panel.sf-door-composer { padding: 8px }` comes after the sheet rule at equal specificity and wins. The first-open composer was never lifted over a keyboard, before P41 or after.

(2) THE BAR AND A KEYBOARD. The bar (`src/App.jsx`, `<nav aria-label="Primary" data-sf-bottom-nav>`) is `position: fixed; bottom: 0` with no reading of any keyboard or visual viewport; `index.html`'s viewport meta is `width=device-width, initial-scale=1.0`, with no `interactive-widget`. By the browsers' default (iOS Safari; Chrome on Android from v108, `resizes-visual`), the layout viewport keeps its height when the keyboard rises, so the bar stays at the layout viewport's foot, UNDER the keyboard. That is inferred from the code and the browsers' documented default (training knowledge), not seen: a headless browser draws no keyboard. Where a browser does resize the layout viewport, the shell's own formula reads 0, and the bar rides above the keyboard: then standing on the bar is right.

(3) THE SIMULATION: the lift set exactly as the shell sets it (`dialog.style.setProperty('--sf-door-kbd-inset', L + 'px')`), the keyboard's upper edge taken as `innerHeight - L`. "Gap" is the keyboard's upper edge minus the lower edge of the composer row (`.sf-door-chat-composer`: the box and the send glyph); "box" is the same for the sheet's own border box (which may run under the keyboard by design: the lift is padding).

The grown log (after one send):

| tree | viewport | lift 0: gap (to the bar's top at the tip) | lift 150: gap | lift 300: gap | sheet box bottom |
|---|---|---|---|---|---|
| base 36da4bddd | 390x844 | 17 above the screen foot (the row's foot at 827, 28 px under the bar's top 799) | 17 | 17 | 844 |
| tip e96f83bc6 | 390x844 | 62 above the screen foot (17 above the bar's top) | 62 | 62 | 799 |
| base 36da4bddd | 360x640 | 17 (row's foot 623, under the bar's top 595) | 17 | 17 | 640 |
| tip e96f83bc6 | 360x640 | 62 (17 above the bar's top) | 62 | 62 | 595 |

The first-open composer (no send yet; padding 8px, no lift):

| tree | viewport | lift 0 | lift 150 | lift 300 |
|---|---|---|---|---|
| base | 390x844 | 9 (row foot 835, under the bar) | -141 (under the keyboard) | -291 |
| tip | 390x844 | 54 (row foot 790, 9 above the bar) | -96 | -246 |
| base | 360x640 | 9 | -141 | -291 |
| tip | 360x640 | 54 | -96 | -246 |

READING: THE DEFECT HOLDS FOR THE GROWN LOG. With a keyboard up the log's composer row now stands 62 px above the keyboard's edge where before P41 it stood 17 px above it: 45 px more, the bar's height, at every lift and both widths. The first-open composer is not made worse by P41 (it moved 45 px up, so it is 45 px LESS covered), but it is under any keyboard taller than about 54 px at the tip and about 9 px at the base: a defect older than P41, not this unit's, and its cure would be outside the sheet's rule (the composer's `padding: 8px` rule): SENT TO THE CHAIR, NOT BUILT.

(4) EVERY TEST THAT READS THE LIFT: `tests/components/surveyorDoor.test.jsx`, three cases: "publishes the keyboard inset as a CSS custom property, updates it, and removes BOTH listeners on close" (300px, then 160px), "X-22(c) PHONE: the log is a bottom sheet (no floating anchor, no fixed width), lifted over the keyboard" (300px), "with no visualViewport API the inset is zero" (0px); a fourth, "on mobile Return inserts a newline...", stubs the visual viewport but reads no inset. All read the inline property in jsdom, none reads layout or the CSS, so the CSS cure moves none of them. No e2e case reads the lift. `tests/lint/bottomAnchoredChrome.walker.test.js` names the sheet in its doc comment only ("bottom: 0, where the inset is 0px anyway").

STOPS: none holds for the grown log. The lift is the product's; the tip's distance differs from the base's by 45 px at lifts 150 and 300; the cure fits the sheet's own rule.

THE CURE TO BUILD: the sheet rule's `padding-bottom` becomes `calc(16px + max(0px, var(--sf-door-kbd-inset, 0px) - var(--sf-bottom-nav-h, 0px)))`, so the content's foot stands `16px + max(bar, lift)` above the layout viewport's foot: the greater, not the sum. The box keeps `bottom: var(--sf-bottom-nav-h, 0px)`.

STATE: P41b MEASURED, cure next.

## P41b, THE CURE (built, 2026-12-09)

- afb0af66d: the measure above (pushed before any cure).
- THE CURE COMMIT (this section's commit), by explicit paths: `src/styles/surveyorChat.css` (the phone sheet's `padding-bottom` becomes `calc(16px + max(0px, var(--sf-door-kbd-inset, 0px) - var(--sf-bottom-nav-h, 0px)))`, with a four-line comment; nothing else in the rule moves), `e2e/phone-horizontal-overflow.spec.js` (one case beside P41, in P41's describe), `tests/lint/bottomAnchoredChrome.walker.test.js` (its doc comment only: the sheet no longer described as `bottom: 0`; no expectation changes; the walker's 71-test file set reads green as before).

RE-MEASURE ON A BUILD OF THE CURED TREE (the same script, lifts set as the shell sets them), the grown log, gap from the composer row's foot to the keyboard's edge:

| tree | 390x844, lifts 0 / 150 / 300 | 360x640, lifts 0 / 150 / 300 |
|---|---|---|
| base 36da4bddd | 17 (under the bar) / 17 / 17 | 17 (under the bar) / 17 / 17 |
| tip before the cure | 62 (17 over the bar) / 62 / 62 | 62 / 62 / 62 |
| cured | 62 (17 over the bar) / 17 / 17 | 62 / 17 / 17 |

So with a keyboard the log stands where it stood before P41, and with none it stands on the bar (P41 holds). The first-open composer reads as at the tip at every lift (padding 8px, the lift never reaches it): unchanged by this cure and left to the chair.

WHAT MOVED, FOR THE OWNER'S VETO: on a phone only, with the keyboard up and the chat grown into its log, the log's composer row comes DOWN by the bar's height, 45 px (plus the safe-area inset on a device that has one), from 62 px above the keyboard's edge to 17, as it stood before P41. With a keyboard shorter than the bar (under 45 px) nothing moves. With no keyboard nothing moves. The sheet's box, the first-open composer, the desktop and the bar do not move. No word, no control, no order changes.

RED FIRST, `phone layout: the Surveyor chat's send control takes its own tap at 390px > P41b: with a keyboard lift the grown log stands on the keyboard's edge (the greater of bar and lift, not their sum)`, run by name under the scratch config (`-g "P41"`, project chromium, through `sh scripts/gate-tail.sh`): before the cure RED (a 30 px lift moved the row from 782 to 752: "a lift shorter than the bar leaves the row on the bar"); after the cure GREEN, with P41 green beside it (2 passed). Plant P41b-1 (the padding's max given 12 px too much: `... - var(--sf-bottom-nav-h, 0px) + 12px`): RED, "at a 150px keyboard ... Expected 17, Received 29"; taken out, the file byte-identical to the cure (cmp).
The scratch config (outside the tree, in the scratchpad) imports `playwright.config.js` unchanged and adds only the container's Chromium path, an absolute testDir and the webServer cwd.

GATES (T-2), each through `sh scripts/gate-tail.sh`: `npx vitest run tests/components/surveyorProposalCard.test.jsx tests/components/surveyorDoor.test.jsx tests/lint/bottomAnchoredChrome.walker.test.js`: 3 files, 71 tests, green (as at P41). `eslint` on the spec and the walker file: clean. No test file added: the anchor and sovereignty walkers are not owed.

COUNTS THAT MOVED: none. Nothing re-recorded, no ceiling raised.

TESTS ADDED OR EDITED ON THIS LANE BY SITE-DEFECTS F, WITH THEIR GUARANTEES:

| test | file | guarantee |
|---|---|---|
| P41b: with a keyboard lift the grown log stands on the keyboard's edge (the greater of bar and lift, not their sum) | `e2e/phone-horizontal-overflow.spec.js` (added) | at 390x844, with no lift the log's composer row stands on the bar (P41); a lift shorter than the bar does not move it; at lifts of 150 and 300 px it stands as far above the keyboard's edge as it stands above the bar with none |
| the walker's doc comment | `tests/lint/bottomAnchoredChrome.walker.test.js` (comment only) | none changed: the comment now says what the tree does |

STATE: P41b BUILT at 8a4bfb751 (the cure commit named above); P42 next.

## P42, THE TUCKED TAB: THE MEASURE (2026-12-09, by execution)

Instrument: a `vite build` of the tree with P41b's cure (8a4bfb751; P41b touches nothing of the tab) and of e96f83bc6, served by `vite preview`; Playwright, Chromium (isMobile + hasTouch at 390), the mock seam's identities; no real account.

(1) WHAT THE TAB IS MEANT TO DRAW. `src/components/surveyor/SurveyorDoor.jsx` (read whole): the tab is `<Button variant="ai" size="sm" className="sf-door-tab">` whose ONLY child is `<span className="sf-door-label" aria-hidden="true">Ask the Surveyor</span>`; no icon, no image, no glyph. Accessible name: `aria-label` "Ask the Surveyor". A press opens the composer and unfolds a folded log (`setPromptOpen(true); setFolded(false)`). `src/index.css` (.sf-door-tab): fixed at the left edge, vertically centred, `border-radius: 0 10px 10px 0`, and the label is `opacity: 0` until `:hover` or `:focus-visible` (the C13 ruling, 2026-07-18: "one floating slate tab on the LEFT edge ... no text until hover/focus"). TUCKED (`.sf-door-tab--open`, while the first-open composer is open): `left: 12px; z-index: 59; pointer-events: none`, so that it lies under the slip, "visually identical to the previous unmount" (the CSS comment). So at rest the tab was designed to draw nothing but its own pale slate box; and a touch phone has no hover, so its words never show there.

(2) WHAT A BUILD DRAWS, /create, role admin:

| viewport | state | box (l,t,w,h) | ground / ink / border | label opacity | glyph, pseudo content | element at the tab's centre | network failures |
|---|---|---|---|---|---|---|---|
| 390x844 | at rest | 0,400,44,44 | rgb(228,233,238) / rgb(67,84,99) / 1px rgb(90,110,130) | 0 | none, none/none | the tab | none |
| 390x844 | tucked (composer open) | 12,400,44,44 | same | 0 | none | the page's section beneath (the tab is inert, `pointer-events: none`, and NOTHING lies over it: the slip is a bottom sheet on a phone, so the tab stays in sight) | none |
| 1440x900 | at rest | 0,434,44,32 | same | 0 | none | the tab | none |
| 1440x900 | tucked | 12,434,44,32 | same | 0 | none | the slip's textarea (the tab lies UNDER the slip: the tuck works) | none |

No glyph, font or image failed to load: the network log holds no failed request and no response of 400 or above, at either width, for any identity. The pale box is the tab's own ground (the `ai` variant's SLATE_BG wash) with nothing drawn on it, by design.

(3) THE MOCK SEAM OR THE PRODUCT: the same reading, to the pixel and the colour, for every identity the seam offers that reaches the door: role admin, role developer, a Founder (tier free), tier premium (role user). Tier free, role user: no door at all (as ruled). The empty box is the product's own, not the seam's. (The lazily read Surveyor entitlement cannot be seeded by the mock seam; it reaches the same component.)

(4) WHAT LIES UNDER THE TAB AT REST, 390x844, every route the door shows on (the 28 paths of `src/lib/routes.js` that are not auth routes; retired paths land where they redirect), the page at the top, the tab hidden for the reading only, `elementFromPoint` at its centre and four corners inset 2 px:
- 27 routes: no control under the centre or any corner (section, main, div, p, h2, h3, li).
- /about/guide: the centre reads a list item (no control), but the top-right and bottom-right corners read LINKS: the guide's cards "Quick start" and "Power user".
Measured as P41 was, /about/guide:

| viewport | tab box | control | its box | under the tab | its centre | tl | tr | bl | br |
|---|---|---|---|---|---|---|---|---|---|
| 390x844 | 0,400,44,44 | link "Quick start ..." | 20,345,350,76 | 24x21 | own | own | own | THE TAB | own |
| 390x844 | 0,400,44,44 | link "Power user ..." | 20,438,350,76 | 24x6 | own | THE TAB | own | own | own |
| 360x640 | 0,298,44,44 | none | | | | | | | |
| 430x932 | 0,444,44,44 | link "Power user ..." | 20,440,390,76 | 24x44 | own | own | own | own | own |

A tap on either card's left 24 px strip, where it runs under the tab, opens the composer instead of the guide's page; each card's centre stays its own. The tab is fixed, so as any page scrolls its left 24 px passes under the tab's 44 px band; this reading is of the pages at rest only.

STOPS THAT HOLD (nothing built):
- THE TAB WAS NEVER GIVEN ANYTHING TO DRAW: what it shows is a matter of look, the owner's. The two smallest choices, as pictures (390x844, /create, committed alone): A, on a phone the tucked tab is not drawn while the composer is open (what the tuck's own comment promises, "visually identical to the previous unmount", which holds at the desk and not on a phone); B, on a phone (no hover) the tab shows its own words, the flag "Ask the Surveyor" it shows on hover at the desk. Neither adds a word; A changes what the tab shows while tucked, B how it shows at rest.
- THE CURE WOULD CHANGE WHAT THE TAB SHOWS OR ITS PLACE: either choice does.
- THE TAB COVERS A CONTROL OF A PAGE AT REST: /about/guide at 390x844 (two cards' corners) and 430x932 (a 24 by 44 px strip of one card). A second defect, measured above; the tab is not moved.

PICTURES: 527a84395, committed alone: `p42-390x844-today-rest.png`, `p42-390x844-today-tucked.png`, `p42-390x844-choice-a-tucked-unseen.png`, `p42-390x844-choice-b-words-shown.png` (390x844, device scale 2, /create, role admin; A and B drawn by a style injected into the page for the picture only, nothing in the tree). No test added or edited for P42; no count moved.

SITE-DEFECTS F BUILT 8a4bfb751 (P41b)
SITE-DEFECTS F STOP P42 (the tab was never given anything to draw; it covers a control of a page at rest, /about/guide; either cure would change what the tab shows)

---

# SITE-DEFECTS G

Tip at seating: `git rev-parse HEAD` = d417ad267e780e776aaa577a314cc739b85f4236 (the local checkout stood at e96f83bc6 and was fast-forwarded to the remote tip; no other move). Branch `lane/site-defects-e-2026-12-08`. Two units, ruled by the chair: P43 (the first-open row under a keyboard) and P42 (the Surveyor's tab on a phone). Measure first.

## P43, THE FIRST-OPEN ROW UNDER A KEYBOARD: THE MEASURE (2026-12-09T00:30Z, by execution)

Instrument: `npx vite build --mode e2e` of the base 36da4bddd and of the tip d417ad267 (each from `git archive` into the scratchpad), served by `vite preview`; Playwright, Chromium, isMobile + hasTouch, the suite's mock session (role admin; no real account), /create, the door opened, no send (the first-open composer). The lift is set as the shell sets it (`dialog.style.setProperty('--sf-door-kbd-inset', L + 'px')`); the keyboard's upper edge is `innerHeight - L`; "gap" is that edge minus the foot of the composer row (`.sf-door-chat-composer`).

(1) THE FIRST-OPEN COMPOSER'S BOX: the dialog `sf-door-panel sf-door-composer sf-door-panel--sheet` (SurveyorTextIntentShell.jsx builds the class; `--sheet` only on a phone). At the tip, 390x844: 0,717,320,82; 360x640: 0,513,320,82. At the base: 0,762,320,82 and 0,558,320,82. Inside it, 1 px border + 8 px padding + the row + 8 px padding + 1 px border.

(2) EVERY RULE THAT SETS ITS LOWER PADDING OR ITS PLACE, IN THE ORDER THEY APPLY:
1. `src/index.css` `.sf-door-panel` (one class, eager): `position: fixed; left: 12px; top: 50%; transform: translateY(-50%); width: 340px` (the desk slip's dock).
2. `src/styles/surveyorChat.css` `.sf-door-panel.sf-door-panel--sheet` (two classes): `left: 0; right: 0; top: auto; bottom: var(--sf-bottom-nav-h, 0px)` (P41; `bottom: 0` at the base); `transform: none; width: 100%`; `padding-bottom: calc(16px + max(0px, var(--sf-door-kbd-inset, 0px) - var(--sf-bottom-nav-h, 0px)))` (P41b; `calc(16px + var(--sf-door-kbd-inset, 0px))` at the base).
3. `src/styles/surveyorChat.css` `.sf-door-panel.sf-door-composer` (two classes, LATER in the same sheet, so it wins): `padding: 8px; width: 320px`. Its `padding` shorthand overrides rule 2's `padding-bottom`: computed `padding-bottom: 8px` at every lift.
4. The dialog's inline style (the shell): `border: 1px solid ...` and `--sf-door-kbd-inset: <n>px` (the lift itself, written but unread by the winning padding).

(3) THE GAP, row foot to keyboard edge (px; negative is under the keyboard):

| tree | viewport | lift 0 | lift 150 | lift 300 | row foot at lift 0 | bar top |
|---|---|---|---|---|---|---|
| base 36da4bddd | 390x844 | 9 (under the bar) | -141 | -291 | 835 | 799 |
| base 36da4bddd | 360x640 | 9 (under the bar) | -141 | -291 | 631 | 595 |
| tip d417ad267 | 390x844 | 54 (9 over the bar) | -96 | -246 | 790 | 799 |
| tip d417ad267 | 360x640 | 54 (9 over the bar) | -96 | -246 | 586 | 595 |

The row foot does not move with the lift at either tree (835/790 at every lift): the composer never takes the lift. Your predecessor's figures, retaken to the pixel.

(4) EVERY TEST THAT READS THE FIRST-OPEN COMPOSER: `tests/components/surveyorDoor.test.jsx`, the describe "X-22 first open: one composer" (five cases) and the cases that open it before a send (the "first send grows the composer" describe, "absence, the keyboard, and the composer that grows upward"): jsdom, by role and label, no stylesheet, no layout; the keyboard-inset cases read the INLINE property only. `tests/components/surveyorProposalCard.test.jsx` reads that the shell imports `surveyorChat.css` (a specifier, not its rules). `e2e/phone-horizontal-overflow.spec.js` P41 reads the first-open composer's send control at 390x844 with no lift (centre and inset corners); P41b reads the grown log only. `tests/lint/bottomAnchoredChrome.walker.test.js` names the sheet in its doc comment only. None reads the composer's padding.

STOPS: none holds yet. THE CURE TO BUILD: one rule after rule 3, `.sf-door-panel.sf-door-composer.sf-door-panel--sheet { padding-bottom: calc(8px + max(0px, var(--sf-door-kbd-inset, 0px) - var(--sf-bottom-nav-h, 0px))) }`: the sheet's own lift (the greater of bar and keyboard) on the composer's own 8 px. At lift 0 the max is 0, so 8 px, as today to the pixel; the selector needs `--sheet`, so nothing at a desk; it reads the shell's property as written, so no new reader of the keyboard.

STATE: P43 MEASURED, cure next.

## P43, THE CURE (built, 2026-12-09T00:36Z)

- 5279ce74b: the measure above (pushed before any cure).
- THE CURE COMMIT (this section's commit), by explicit paths: `src/styles/surveyorChat.css` (one rule after `.sf-door-panel.sf-door-composer`: `.sf-door-panel.sf-door-composer.sf-door-panel--sheet { padding-bottom: calc(8px + max(0px, var(--sf-door-kbd-inset, 0px) - var(--sf-bottom-nav-h, 0px))) }`, with a three-line comment; three classes outrank two whatever the order, and `--sheet` is only on a phone), `e2e/phone-horizontal-overflow.spec.js` (one case beside P41 and P41b, in their describe), this STATE.

RE-MEASURE ON A BUILD OF THE CURED TREE (the same script), the first-open composer, gap row foot to keyboard edge:

| tree | 390x844, lifts 0 / 150 / 300 | 360x640, lifts 0 / 150 / 300 |
|---|---|---|
| base 36da4bddd | 9 (under the bar) / -141 / -291 | 9 (under the bar) / -141 / -291 |
| tip d417ad267 | 54 (9 over the bar) / -96 / -246 | 54 / -96 / -246 |
| cured | 54 (9 over the bar) / 9 / 9 | 54 / 9 / 9 |

At lift 0 the composer is today's to the pixel at both sizes (box 0,717,320,82 and 0,513,320,82; row foot 790 and 586; padding-bottom 8px). At 1440x900 (the desk) the composer reads `sf-door-panel sf-door-composer`, 12,409,320,82, padding 8px, at the tip and cured alike. The shell's reading of the keyboard is untouched: the rule spends the property the shell already writes.

WHAT MOVED, FOR THE OWNER'S VETO: on a phone only, when the chat is first opened (before any message is sent) and the keyboard is up, the box a person types in now rises with the keyboard and stands 9 px above its edge, as it stands 9 px above the bottom bar with no keyboard. Before, it stayed put and lay under the keyboard: 96 px under a 150 px keyboard, 246 px under a 300 px one. With no keyboard, or one shorter than the bar (45 px), nothing moves. The sheet grows upward by the keyboard's height less the bar's (its pale ground runs behind the keyboard, as the grown log's already does). No word, no control, nothing at a desk, the bar and the grown log do not move.

RED FIRST, `phone layout: the Surveyor chat's send control takes its own tap at 390px > P43: with a keyboard lift the first-open composer row stands on the keyboard's edge (the greater of bar and lift, not their sum)`, run by name under the scratch config (`-g "P41|P43"`, project chromium, through `sh scripts/gate-tail.sh`): at the starting tip (the case in, the cure out) RED, "at a 150px keyboard ... (9px) ... Expected 9, Received -96", P41 and P41b green beside it (1 failed, 2 passed); after the cure GREEN (3 passed). Plant P43-1 (the max given 12 px too little: `... - var(--sf-bottom-nav-h, 0px) - 12px`): RED, "Expected 9, Received -3"; taken out, the file equal to the cure by cmp.

GATES (T-2), each through `sh scripts/gate-tail.sh`: `npx vitest run tests/components/surveyorProposalCard.test.jsx tests/components/surveyorDoor.test.jsx tests/lint/bottomAnchoredChrome.walker.test.js`: 3 files, 71 tests, green (as at P41 and P41b). `eslint e2e/phone-horizontal-overflow.spec.js`: clean. No test file added: the anchor and sovereignty walkers are not owed.

COUNTS THAT MOVED: none. Nothing re-recorded, no ceiling raised.

STATE: P43 BUILT (this section's commit); P42 next.

## P42, THE SURVEYOR'S TAB ON A PHONE: WHAT WAS MEASURED, AND THE STOP (2026-12-09T00:36Z)

Nothing of P42 is built: no file of the product is changed for it, no picture is taken, no case added.

(b) BY EXECUTION, the tip's build (d417ad267), 390x844, isMobile + hasTouch, /create, role admin (mock seam), touch taps:
- a tap on the tab at rest opens the first-open composer; the tab takes `sf-door-tab--open` (tucked, 12,400,44,44).
- a tap at the tucked tab's centre reaches the page's section beneath (the tab is `pointer-events: none`): the composer stays open. A tap on the page outside the composer: stays open. The first-open composer holds one control, Send. Only Escape closes it (useDialogDismiss, a key event: on a phone, only from an attached keyboard).
- after a send (the grown log): the tab is NOT tucked (`composing` is false; it stands at its resting place, its label hidden), a tap on it leaves the log open (its press is `setPromptOpen(true); setFolded(false)`: it opens or unfolds, never closes), and the log's head holds "Close the Surveyor", which closes it.
So THE TREE DOES NOT FIT (b) AS WRITTEN: the ruling's two branches turn on whether the tab is the way to close the chat, and it never is (its press only opens or unfolds; tucked, it takes no tap). With the grown log another control closes it (branch one would hide the tab while the log is open, which would also take away the tab's unfold of a folded log while the log is mounted: a change to what a press of the tab does, a stop of the unit). With the first-open composer NO control on a phone closes the chat at all (a separate defect, not the tab's; the X-22 ruling gave the first open "nothing else in the frame").

(a) FOR THE NEXT SEAT, read only: the phone sheet's condition is not a media query in the stylesheet; it is the class `sf-door-panel--sheet`, set by `useIsMobile()` (`src/hooks/useIsMobile.js`: `matchMedia('(max-width: 639px)')`, breakpoint 640). The stylesheet's one `hover: none` query (index.css, `.sf-welcome-leg`) is another surface's. The tab's CSS (`src/index.css` `.sf-door-tab`) has `min-height: 96px` while it measures 44 px tall on a phone and 32 at a desk (the Button's `size="sm"` wins somewhere): to be read before any resize.

THE CONTEXT: this seat's own estimate stood near 90,000 of its 110,000 after P43; P42's (a) and (c) (a contrast reading, 28 routes x 3 sizes x 5 points, a possible move along the edge, four picture pairs committed alone, a red-first case and a desk hold) will not fit the rest. By the seat's rule, not started.

TESTS ADDED OR EDITED ON THIS LANE (P41, P41b, P43), WITH THEIR GUARANTEES, WHOLE:

| test | file | by | guarantee |
|---|---|---|---|
| P41: the element at the send control's centre and inset corners is the send control | `e2e/phone-horizontal-overflow.spec.js` (added) | SITE-DEFECTS E | at 390x844, the first-open composer's send glyph takes its own tap at its centre and four inset corners, at rest and with text typed: the sheet stands on the bottom bar, never under it |
| P41b: with a keyboard lift the grown log stands on the keyboard's edge (the greater of bar and lift, not their sum) | `e2e/phone-horizontal-overflow.spec.js` (added) | SITE-DEFECTS F | at 390x844, with no lift the grown log's composer row stands on the bar; a lift shorter than the bar does not move it; at lifts 150 and 300 it stands as far above the keyboard's edge as above the bar with none |
| the walker's doc comment | `tests/lint/bottomAnchoredChrome.walker.test.js` (comment only) | SITE-DEFECTS F | none changed: the comment says the sheet stands on the bar |
| P43: with a keyboard lift the first-open composer row stands on the keyboard's edge (the greater of bar and lift, not their sum) | `e2e/phone-horizontal-overflow.spec.js` (added) | SITE-DEFECTS G | at 390x844, before any send, with no lift the first-open row stands on the bar; a lift shorter than the bar does not move it; at lifts 150 and 300 it stands as far above the keyboard's edge as above the bar with none (9 px), never under it |

SITE-DEFECTS G BUILT 91568ba94 (P43)
SITE-DEFECTS G STOP P42 (the tree does not fit (b) as written: the tab is never a way to close the chat, and on a phone nothing closes the first-open composer; and this seat's context will not carry the unit)

---

# SITE-DEFECTS H

Tip at seating: `git rev-parse HEAD` = 45f34448d2b019120d7cd81e0a0640de4e43c409 (the local checkout stood at e96f83bc6 and was fast-forwarded to the remote tip; no other move). Branch `lane/site-defects-e-2026-12-08`. Two units, ruled by the chair: P42 re-ruled (the Surveyor's tab on a phone) and P44 (a chat opened on a phone can be closed by touch).

## P44, CLOSING THE CHAT: THE MEASURE (2026-12-09T01:15Z, by execution)

Instrument: `npx vite build --mode e2e` of the tip 45f34448d into the scratchpad, served by `vite preview`; Playwright, Chromium; the desk at 1440x900 (mouse), the phones at 390x844 and 360x640 (isMobile + hasTouch, touch taps); the suite's mock session (role admin; no real account); /create. For each state the chat is reached afresh, one way is tried, and the state read after. "Outside" is a press at (three quarters of the width, 140), on the page's own ground (the desk: `main.app-route-main`; the phones: the page's h1), no control.

| state | 1440x900: Escape / outside / control / tab | 390x844 and 360x640 (the same at both): Escape / outside / control / tab |
|---|---|---|
| first opened | CLOSES / stays / none drawn / stays (tucked under the slip) | CLOSES (only from an attached keyboard) / stays / none drawn / stays (tucked, inert) |
| grown into its log | folds / stays / "Close the Surveyor" CLOSES / stays | folds / stays / "Close the Surveyor" CLOSES / stays |
| the log folded | stays / stays / none drawn / unfolds | stays / stays / none drawn / unfolds |

THE LISTENER: no pointer listener closes the chat at any width. The door's dismiss (`useDialogDismiss`, `src/components/primitives/useDialogFocusTrap.js`) listens to `keydown` on `window` for Escape only; there is no outside-press listener in the hook, the door or the shell. So at a desk a press outside the first-open chat does NOT close it either: the desk closes it by Escape alone. On a phone that key comes only from an attached keyboard, so the first-open chat has no way out by touch. Grown, the log's head carries "Close the Surveyor" (IconButton, `onClose` = the door's `retire`). Folded, nothing closes the chat directly at any width: the tab or the pill unfolds it, and then "Close the Surveyor" closes it (two taps on a phone, two presses at a desk).

THE DRAFT: typed text in the row when the chat closes is KEPT and is there again on the next open, at the desk and on the phone alike: the first-open chat closed by Escape (typed "half a thought", Escape, reopened: "half a thought"), and the grown log closed by "Close the Surveyor" (typed "second half", closed, reopened: "second half", the log gone). The shell stays mounted while the door is; its `retire` clears the log, never the draft.

READING: preference (1) does not fit (at a desk a press outside the first-open chat does not close it). Preference (2) fits: the grown log's own close control, "Close the Surveyor", drawn in the first-open state on a phone too. Its press runs the same `retire`, which in the first-open state closes the chat and keeps the draft, exactly as Escape does at a desk (`retire` on an empty log is `setPromptOpen(false)` plus resets of state that is already empty). The IconButton on a phone is at least 44 px in both axes (its own mobile floor). No new word, no new control kind; the desk is not touched (the control is drawn only where the shell already draws the phone's send glyph, `mobile`).

STATE: P44 MEASURED, cure next. P42 not started.

## P44, THE CURE (built, 2026-12-09T01:23Z): preference (2)

- 81585710c: the measure above (pushed before any cure).
- THE CURE COMMIT (this section's commit), by explicit paths: `src/components/surveyor/SurveyorTextIntentShell.jsx` (in the composer row, after the phone's send glyph: `{mobile && !grown && <IconButton glyph="×" label={t('surveyorDoor.close')} size="sm" onClick={onClose} />}`, with a two-line comment: the grown log's own close, its own glyph, words and size, drawn in the first-open state on a phone only), `e2e/phone-horizontal-overflow.spec.js` (one case, P44, in its own describe with touch on), `tests/components/surveyorDoor.test.jsx` (one expectation re-cast by the ruling, below), this STATE.

WHAT IT DOES: the close runs the door's `retire`, the same as the grown log's close. In the first-open state the log is empty, so `retire` is `setPromptOpen(false)` (and resets of state already empty): the chat closes and the typed draft stays for the next open, exactly as Escape does at a desk. It is drawn only where the shell already draws the phone's send glyph (`mobile`, the product's `useIsMobile`, below 640 px) and only before the first send (`!grown`); grown, the head's close is the one drawn, as today. The IconButton's own mobile floor makes it 44 by 44 px. It closes nothing on a tap inside the chat other than on itself; no new word (the label is `surveyorDoor.close`, "Close the Surveyor", the log's own).

THE TEST THE RULING RE-CASTS: `tests/components/surveyorDoor.test.jsx` > "SurveyorDoor, mobile: the keyboard inset and the bottom sheet" > "on mobile Return inserts a newline and the ONE send glyph in the composer sends". It held the phone's first-open buttons to `['Send']` (the X-22 "nothing else in the frame"); it now holds `['Send', 'Close the Surveyor']`, with a comment naming P44. Its other expectations (Return breaks the line; the one send glyph sends) are untouched and green.

RED FIRST, `phone layout: the Surveyor chat closes by touch at 390px > P44: the chat opened by touch closes by touch, and the page beneath takes a tap again`, run by name under the scratch config (`-g "P41|P43|P44"`, project chromium, through `sh scripts/gate-tail.sh`): at the starting tip (the case in, the cure out) RED, "the first-open chat on a phone draws no control that closes it", with P41, P41b and P43 green beside it (1 failed, 3 passed); after the cure GREEN (4 passed). The case: 390x844, touch; the tab tapped opens the first-open sheet; "half a thought" typed; the close is visible and at least 44 px; tapped, no dialog remains; where the sheet stood the element is the page's, not the door's; the tab tapped again opens the chat, the draft still "half a thought". Plant P44-1 (the close drawn but running nothing, `onClick={() => {}}`): RED, "a tap on the close left the chat open"; taken out, the file equal to the cure by cmp.

DESK HOLD (the proof tool: a Playwright script over two builds, the tip 45f34448d and the cured tree, 1440x900, mouse and keyboard): the tab's computed drawing (box, 17 properties, its label's opacity, position, transform and box) at rest, on hover, on keyboard focus, tucked, and beside the grown log; the first-open composer (class, box 12,409,320,82, its buttons: none) and the grown log (class, box, buttons: the close): EQUAL in every reading.

GATES (T-2), through `sh scripts/gate-tail.sh`: `npx vitest run tests/components/surveyorDoor.test.jsx tests/components/surveyorProposalCard.test.jsx tests/components/postGenCoach.test.jsx tests/lint/uiA11yContract.walker.test.js tests/lint/bottomAnchoredChrome.walker.test.js tests/lint/presumedThings.walker.test.js tests/lint/observedShapeReaders.walker.test.js tests/components/surveyorDoorPress.test.js tests/build/surveyorPanelsLazy.test.js` (every test that reads the shell or the door, found by search): 9 files, 215 passed, 2 skipped, green. No test file added: the anchor and sovereignty walkers are not owed.

WHAT MOVED, FOR THE OWNER'S VETO: on a phone only, when the chat is first opened (before anything is sent), a small "×" now stands at the right end of the typing row, after the send arrow: the same "×" the chat already shows in its top corner once it has grown. Tapping it puts the chat away and keeps whatever was typed, as Escape does at a desk. To make room the typing box is 50 px narrower on a phone (the cross's 44 px and the row's 6 px gap). Nothing at a desk moves; the grown chat and the folded chat are as they were.

COUNTS THAT MOVED: none. Nothing re-recorded, no ceiling raised.

STATE: P44 BUILT at ccf8f0838; P42 next.

## P42, THE SURVEYOR'S TAB ON A PHONE: THE CURE AND ITS MEASURE (built, 2026-12-09T01:38Z)

- PICTURES: a91f11567, committed and pushed alone: `p42-p44-390x844-rest-create-today-cured.png`, `p42-p44-390x844-rest-guide-today-cured.png`, `p42-p44-390x844-first-open-create-today-cured.png` (390x844, device scale 2, mock admin; each a labelled pair, "Today (45f34448d)" beside "Cured", from builds of the tip and of the cured tree).
- THE CURE COMMIT (this section's commit), by explicit paths: `src/components/surveyor/SurveyorDoor.jsx` (imports `useIsMobile`; `const phone = useIsMobile()` beside the door's other hooks, before its early return; the tab's class gains ` sf-door-tab--phone` when `phone`), `src/index.css` (three rules after `.sf-door-tab--open`, with a seven-line comment), `e2e/phone-horizontal-overflow.spec.js` (one case, P42, in its own describe with touch on), this STATE.

THE PHONE CONDITION: the product's own `useIsMobile()` (`matchMedia('(max-width: 639px)')`), the same flag that sets the shell's `sf-door-panel--sheet`, set on the tab as the class `sf-door-tab--phone`. No media query added.

THE RULES (index.css):
1. `.sf-door-tab.sf-door-tab--phone { top: 96px; translate: none; }`: the tab's resting place on a phone (below).
2. `.sf-door-tab.sf-door-tab--phone .sf-door-label { position: static; opacity: 1; transform: none; transition: none; }`: the label is the tab's content, shown, inside its box. It outranks the hover flag's rule by order at equal specificity, so a touch's sticky hover does not throw it out of the box.
3. `.sf-door-tab.sf-door-tab--phone.sf-door-tab--open { visibility: hidden; }`: tucked under the first-open chat (inert, `pointer-events: none`, a tap passes through) the tab is not drawn. Not `opacity`: the Button writes its opacity inline, which outranks a class (the first run of the red case caught it).

(a) THE LABEL, MEASURED ON A BUILD OF THE CURED TREE (Chromium, isMobile + hasTouch, mock admin, /create): the tab 116.5 by 44 px at (0, 96) at 390x844, 430x932 and 360x640 alike; the label ("Ask the Surveyor", unchanged, small caps, 12 px) at 9,110 to 107.5,126, wholly inside the tab; label opacity 1; ink rgb(67,84,99) (SLATE_DEEP) on fill rgb(228,233,238) (SLATE_BG), the `ai` variant's own pair as the tab already had them: CONTRAST 6.40 to 1 (WCAG relative luminance, computed colours). Over 4.5: no stop. The tab's 44 px height is the Button's own mobile floor. The label fits on one line inside a tab 116.5 px wide on a 360 px screen.

(b) TUCKED, NOT DRAWN: by execution (the red case and the close table): with the first-open chat open the tab's computed visibility is hidden and the element at its centre is the page's, not the tab. EVERY PRESS THAT DID SOMETHING STILL DOES IT, the P44 table retaken on the cured build (1440x900, 390x844, 360x640; Escape, outside, control, tab; first opened, grown, folded) against the tip's: every cell the same but one, the phones' first-open "control" (none drawn, then closes: P44). The tab at rest opens the chat; over a folded log it unfolds it; over the grown log it leaves it open; tucked, a tap reaches the page and the chat stays open: as at the tip.

(c) WHAT LIES UNDER THE TAB AT REST, the page at its top, the 28 paths (retired paths land where they redirect), the tab hidden for the reading only. Two readings: the five points (centre and four 2 px-inset corners, as SITE-DEFECTS F) and, stricter, every point of a 2 px grid over the box.

| place | 390x844 | 430x932 | 360x640 |
|---|---|---|---|
| today's place (vertical centre), the tab at its NEW size, 2 px grid | covers: /compendium link "Powers"; /about/guide links "Quick start", "Power user"; /gallery search box and sort select | covers: /create and /workshop button "Basic"; /compendium links "Powers", "Magic & Religion"; /about/guide link "Power user"; /gallery sort select | covers: /settlements button "New campaign"; /compendium link "Tiers & Routes"; /gallery button "Settlements" |
| tops on the left edge that cover no control on ANY route (2 px grid) | 44 to 102 | 44 to 108 | 44 to 96 |
| the new place, top 96 (one place for every route and size), five points on the cured build | no control on any route (page ground: div, h1, main, section, p, span) | the same | the same |

So no place below the header and above the pages' first controls is free at all three sizes but the band 44 to 96 (at 44 the header's home button begins above; past 96 at 360x640 /screen's "DM view" button, at y 140, comes under the tab's foot). The nearest place of that band to the tab's old place is its foot, top 96. THE TAB MOVED along the left edge, up: 304 px at 390x844 (top 400 to 96), 348 px at 430x932 (444 to 96), 202 px at 360x640 (298 to 96). Margins at top 96: 6 px to the nearest control at 390x844, 12 px at 430x932, 0 px at 360x640 (the /screen button's top meets the tab's foot; no overlap).

RED FIRST, `phone layout: the Surveyor tab shows its own words at 390px > P42: at rest the tab shows its label inside itself, tucked it is not drawn, and it covers no card of the guide`, by name under the scratch config: at the starting tip (the case in, the cure's two files swapped back to the tip's by `git show HEAD:<path>`, then restored and compared by cmp) RED, "at rest on a phone the tab's label is not shown: an empty box", with P41, P41b, P43 and P44 green beside it (1 failed, 4 passed); after the cure GREEN (5 passed). The case: 390x844, touch; /create at rest: the label's opacity 1, its box wholly inside the tab's, the tab at least 44 px tall, the element at the tab's centre the tab; the tab tapped, the first-open sheet open: the tab not drawn, its centre not the tab; /about/guide: the four inset corners of the cards "Quick start" and "Power user" (the two SITE-DEFECTS F named) each the card. Plant P42-1 (the phone tab put back at the screen's middle, `top: 50%; translate: 0 -50%`): RED, "a corner of the guide's 'Quick start' card is under the tab"; taken out, the file equal to the cure by cmp.

DESK HOLD (the proof tool, a Playwright script over the tip's build and the cured tree's, 1440x900): the tab's computed drawing (box, 17 properties, the label's opacity, position, transform and box) at rest, on hover (label opacity 1, shown as the flag), on keyboard focus (the same), tucked, and beside the grown log; the first-open composer and the grown log: EQUAL in every reading.

GATES (T-2), through `sh scripts/gate-tail.sh`: `npx vitest run` over every test that reads `src/index.css` or the door (found by search) and the walkers that read the shell: tests/build/fontsAndMeta, tests/build/surveyorPanelsLazy, tests/components/appShellResilience, buttonHouseFace, createHeadersOnPlates, doorsWorksSurveyor, pinnedFooter, pipelineRevealSteps, surveyorDoor, surveyorDoorPress, surveyorProposalCard, tests/config/pageBackgrounds, tests/domain/doorRouter, tests/lint/bottomAnchoredChrome.walker, uiA11yContract.walker, presumedThings.walker, observedShapeReaders.walker, tests/ui/globalSpinKeyframe, mainStrictMode, rootCardProduction, spinnerKeyframeGlobal: 21 files, 280 passed, 2 skipped, green. `eslint` on the spec and the door: clean. No test file added: the anchor and sovereignty walkers are not owed.

WHAT MOVED, FOR THE OWNER'S VETO (a phone only; nothing at a desk):
- The Surveyor's tab now says what it is. Where it was a small blank pale square (44 by 44) in the middle of the left edge, it is now a pale tab reading "Ask the Surveyor" in its own small capitals, 116.5 by 44, 72.5 px wider than before.
- It has moved up the left edge to sit just under the top bar: 304 px higher on a 390 by 844 phone, 348 px on a 430 by 932, 202 px on a 360 by 640. In the middle of the screen, at its new width, it would lie over buttons and links on six pages; just under the top bar it covers none on any page.
- When the chat is first opened, the tab disappears until the chat closes (before, it stayed as an empty box that did nothing when tapped; after a tap the browser even drew its flag outside the box, as the "Today" picture of the open chat shows).
- The two floating scroll buttons are not touched.

COUNTS THAT MOVED: none. Nothing re-recorded, no ceiling raised.

STATE: P42 BUILT (this section's commit).

## SITE-DEFECTS H: THE CLOSE

- 81585710c: P44 measure. ccf8f0838: P44 cure. a91f11567: the pictures, alone. 3e8f222dd: P42 cure. This commit: STATE only.
- Each red-first case, at the starting tip and after: P44 RED ("the first-open chat on a phone draws no control that closes it") then GREEN; P42 RED ("at rest on a phone the tab's label is not shown: an empty box") then GREEN; P41, P41b and P43 green beside both, before and after (5 passed on 3e8f222dd).
- Every count that moved: none.

TESTS ADDED OR EDITED ON THIS LANE (P41, P41b, P43, P44, P42), WITH THEIR GUARANTEES, WHOLE:

| test | file | by | guarantee |
|---|---|---|---|
| P41: the element at the send control's centre and inset corners is the send control | `e2e/phone-horizontal-overflow.spec.js` (added) | SITE-DEFECTS E | at 390x844, the first-open composer's send glyph takes its own tap at its centre and four inset corners, at rest and with text typed: the sheet stands on the bottom bar, never under it |
| P41b: with a keyboard lift the grown log stands on the keyboard's edge (the greater of bar and lift, not their sum) | `e2e/phone-horizontal-overflow.spec.js` (added) | SITE-DEFECTS F | at 390x844, with no lift the grown log's composer row stands on the bar; a lift shorter than the bar does not move it; at lifts 150 and 300 it stands as far above the keyboard's edge as above the bar with none |
| the walker's doc comment | `tests/lint/bottomAnchoredChrome.walker.test.js` (comment only) | SITE-DEFECTS F | none changed: the comment says the sheet stands on the bar |
| P43: with a keyboard lift the first-open composer row stands on the keyboard's edge (the greater of bar and lift, not their sum) | `e2e/phone-horizontal-overflow.spec.js` (added) | SITE-DEFECTS G | at 390x844, before any send, with no lift the first-open row stands on the bar; a lift shorter than the bar does not move it; at lifts 150 and 300 it stands as far above the keyboard's edge as above the bar with none (9 px), never under it |
| P44: the chat opened by touch closes by touch, and the page beneath takes a tap again | `e2e/phone-horizontal-overflow.spec.js` (added, describe "phone layout: the Surveyor chat closes by touch at 390px") | SITE-DEFECTS H | at 390x844 with touch, the first-open chat draws a close at least 44 px; a tap on it closes the chat; where the sheet stood the element is the page's; the tab tapped again opens the chat with the typed draft kept |
| on mobile Return inserts a newline and the ONE send glyph in the composer sends | `tests/components/surveyorDoor.test.jsx` (one expectation re-cast by the P44 ruling) | SITE-DEFECTS H | the phone's first-open buttons are `['Send', 'Close the Surveyor']` (was `['Send']`); Return breaks the line and the one send glyph sends, as before |
| P42: at rest the tab shows its label inside itself, tucked it is not drawn, and it covers no card of the guide | `e2e/phone-horizontal-overflow.spec.js` (added, describe "phone layout: the Surveyor tab shows its own words at 390px") | SITE-DEFECTS H | at 390x844 with touch, at rest the tab's label is shown (opacity 1) wholly inside the tab, the tab at least 44 px tall and its centre its own; with the first-open chat open the tab is not drawn and its centre is not the tab; on /about/guide the four inset corners of "Quick start" and "Power user" are each the card |

SITE-DEFECTS H BUILT 3e8f222dd

# SITE-DEFECTS I

Tip at seating: `git rev-parse HEAD` = 481525cfe10e606b37cdf1bab1e645a86c15b345 (the local checkout stood at e96f83bc6 and was fast-forwarded to the remote tip; no other move). Branch `lane/site-defects-e-2026-12-08`. One unit, ruled by the chair: P42 amended (DEFECTS CHECK 1's word `PD AMEND`: at rest the tab lay over the compendium sections' "Back" and a made settlement's "Back"). The guarantee: at rest on a phone the Surveyor's tab meets no control on any page a person can reach; a page's own Back takes its own tap.

## UNIT 1, THE MEASURE (2026-12-09T03:45Z, by execution)

Instrument: `npx vite build --mode e2e` of the tip 481525cfe (from `git archive` into the scratchpad), served by `vite preview --mode e2e`; Chromium, `isMobile` + `hasTouch`, device scale 1; the e2e suite's mock session (role admin; no real account). The tool: `tools/sd-free-map.cjs` with `tools/pd-lib.cjs` (DEFECTS CHECK 1's helper from `lane/defects-check-2026-12-09`, copied unchanged), digest `tools/sd-free-map-digest.cjs`. A control is DEFECTS CHECK 1's selector (every visible link, button, input, select, textarea, summary, ARIA button, link, tab, checkbox, switch, menuitem and focusable element in the viewport), the tab's own excepted; "meets" is any overlap of area above 0 between whole boxes. Every page at rest with the page at its top.

THE PAGES, 70 at each of 390x844, 430x932 and 360x640 (210 readings, 0 page errors):
- the 28 routes and `/` (DEFECTS CHECK 1's `paths.json`, copied as `out/sd-i-paths.json`);
- the compendium's 11 section pages, each reached by a tap on its link in /compendium;
- 15 compendium ENTRY pages, one of each family of the 289 `/compendium/<id>` pages in the sitemap (`out/sd-i-paths-subpages.json`, opened by address, as a link is followed), and `/compendium/search`;
- the gallery's sub-pages: the hubs `/gallery/at-war`, `/gallery/most-alive`, `/gallery/terrain/forest`, `/gallery/tier/town`, and an entry `/gallery/<slug>` (in a local build the gallery has no entries: it reads only the hosted database, so the entry page draws its "not available" state, with its Back; an entry WITH a dossier could not be opened here);
- a made settlement (/create, the generate press, the dossier up) and each of its four group tabs (Summary, Systems, World, Notes);
- a saved settlement opened from the Library (saved by "Save to Library", /settlements, its name tapped, "Back to list" drawn) and each of its four group tabs.
The dossier's group tabs do not change the top of the page: above y 188 every reading under every tab is the same. The inner strips' tabs (Overview, Foundations, Plot Hooks, Crisis) were not pressed (the tool's press by role timed out); they lie below y 238 and change the strip, not the top. The account's tickets and messages ("Back to tickets", "Back to messages") draw only with data a local build does not have; the map's interior ("Back to map") and the gallery's campaign and map viewers were not reached. Said as not read.

WHAT THE TAB MEETS AT REST (116.5 by 44 at (0, 96) at every size): 120 readings meet it, every one a page's own Back, nothing else (`out/sd-i-census-digest.txt`):

| the page's Back | pages | 390x844 | 430x932 | 360x640 |
|---|---|---|---|---|
| "Back" of the compendium | 11 sections and every entry page (25 of 25 read per size) | 28,93.2,45.5,44 | 28,99.4,45.5,44 | 28,88.4,45.5,44 |
| "Back to gallery" | 4 hubs; the entry page | 28,89.2,104.3,44; 32,93.2,112.3,44 | 28,95.4; 32,99.4 | 28,84.4; 32,88.4 |
| "Back" of a made settlement (the dossier's toolbar) | 5 (the dossier and its 4 group tabs) | 28,85.2,53.5,44 | 28,91.4,53.5,44 | 28,80.4,53.5,44 |
| "Back to list" of a saved settlement | 5 (the same) | 27,86.2,81.9,44 | 27,92.4,81.9,44 | 27,81.4,81.9,44 |

Beyond DEFECTS CHECK 1's 11 section pages and the made settlement: every compendium ENTRY page (289), the gallery's hubs and its entry page, and a saved settlement put a Back under the tab too. No header, bar or floating control meets it.

THE MAP OF FREE PLACES along the tab's own edge (the left edge; a box 116.5 by 44 at x 0, its top stepped by 0.5 px from 0 to the screen's foot; free where it meets no control on ANY of the 70 pages):

| size | free tops |
|---|---|
| 390x844 | NONE |
| 430x932 | 44 to 47 |
| 360x640 | NONE |

The nearest miss is top 44, flush under the header (whose controls end at 44): at 390x844 it meets only the made settlement's "Back" (by 2.8 px of its top) and "Back to list" (1.8 px); at 360x640 those by 7.6 and 6.6 px and "Back to gallery" by 3.6 px. Every top from 46 down to the bar meets a control on four or more kinds of page (the compendium's sub-pages, the gallery's, the dossier's, /screen, /compendium, /gallery; `out/sd-i-near-free.txt`). The RIGHT edge, read the same way: NONE at 390x844 and 360x640, 44 to 47 at 430x932.

READING: no one place on the tab's edge is free on every page at the three sizes. UNIT 2 STOPS at its step (2): the map and the two smallest choices as pictures, nothing built.

STATE: UNIT 1 MEASURED (this section's commit). Next: the two choices as pictures.

## UNIT 2, THE STOP: NO ONE PLACE IS FREE; THE TWO SMALLEST CHOICES (2026-12-09)

- 3942aa2bc: unit 1's measure, its tools and outputs, STATE.
- 3cb322007: THE PICTURES, committed alone: `p42-amend-choices-390x844-today-a-b.png` and `p42-amend-choices-360x640-today-a-b.png`. Made by `tools/sd-choices-pictures.cjs` (committed with this STATE; `PD_TIP_URL=<a vite preview --mode e2e of the tip> node sd-choices-pictures.cjs <outdir> 390x844`) on the tip's own build: each choice laid on by a style injected at picture time, nothing built. Rows: a made settlement, /compendium/tiers (reached by a tap in /compendium), /gallery/at-war, /create, /about/guide, each at its top (the top 300 px); columns Today, Choice A, Choice B; under each cell the tool's own reading of what the tab meets.

| page | Today | Choice A | Choice B |
|---|---|---|---|
| a made settlement | meets "Back" | meets none | meets none |
| /compendium/tiers | meets "Back" | meets none | meets none |
| /gallery/at-war | meets "Back to gallery" | meets none | meets none |
| /create, /about/guide | meets none | meets none | meets none |
(the same at 390x844 and 360x640)

CHOICE A (moves pages' own controls): the tab stays on its left edge and moves up 52 px to sit flush under the header (top 96 to 44); the made settlement's "Back", the saved settlement's "Back to list" and the gallery's "Back to gallery" each sit 8 px lower (the most the map asks, at 360x640: 7.6 px). The compendium's Back does not move. By the map, top 44 then meets no control on any page at the three sizes.

CHOICE B (changes the tab's edge): no page changes. The tab leaves the left edge and hangs from the header's foot, top 44, 150 px from the left, its rounded corners at the bottom. By the map a box of the tab's size at top 44 is free on every page at x 132.5 to 173 at 360x640, 109 to 203 at 390x844, 0 to 313.5 at 430x932; 150 is inside all three. It lies over page ground (on a made settlement the top of the dark title strip, above the settlement's name), no control.

Not offered: shrinking the tab. Its width cannot clear the Backs (they begin 27 to 32 px from the left edge, the words need 116.5 px); its height would have to drop under 44 px (to 36 at 360x640) to fit under the header, which breaks P42's standing 44 px floor.

FOR THE OWNER, in a person's words: as built, on a phone the "Ask the Surveyor" tab sits on top of the page's own Back button on every compendium page (the 11 sections and all 289 entries), on the gallery's collection pages, and on a settlement just made or opened from the Library, so tapping Back opens the chat instead of going back. There is no spot along the left edge of the screen where the tab clears every page's buttons on the common phone sizes. Two smallest ways out, both pictured: (A) put the tab right under the top bar and nudge three Back buttons down by 8 px; or (B) leave every page alone and hang the tab from the bottom of the top bar, a little left of the middle. Nothing has been changed; the choice is yours.

NOT BUILT, AND SAID: no cure, no red-first case, no plant P42-2, no standing guard. THE DESK PROOF SCRIPT: the lane's earlier desk proof lived in a scratchpad that is gone; with no cure there is no desk to hold, so it was not rewritten here and is still not in the repository. UNIT 3 (the plant of every lane test run once, its red beside it) was not started: my context would not carry it; the table of the lane's tests under "SITE-DEFECTS H: THE CLOSE" stands as written there, with no test added or edited by SITE-DEFECTS I.

COUNTS THAT MOVED: none. Nothing re-recorded.

SITE-DEFECTS I STOP <unit 2, no one place is free on the tab's edge>

# SITE-DEFECTS J

Tip at seating: `git rev-parse HEAD` = 728f4b5e7c1866c2048bc5ca046e8668b268dc40 (the fifth join's tip, `lane/fifth-join-2026-12-13` after its merge 23, named by the nineteenth chair's seating message; local branch made there, remote branch absent at seating). Branch `lane/site-defects-j-2026-12-14`, one writer. Seat of the nineteenth chair (session_01FbPLbd8Yzbwhf42pzargjB), start file `docs/chair/2026-12-13/nineteenth/prompts/START-SITE-DEFECTS-J.txt` on the record (sha256 5d160ff6...1bfc, matched), which binds the eighteenth chair's brief of the same name by pointer, narrowed by the release bar (N-77). Units, in order: 1 the merge; 2 form B; 3 the keyboard and "How this was simulated", measured; 4 two small faults; 5 the close.

## UNIT 1, THE MERGE (2026-12-14T05:59Z)

`lane/site-defects-e-2026-12-08` at 202d9709b93196038b7755db4b0c3f3f30bce8a3 (SITE-DEFECTS A to I: 19 commits, 27 files) merged into 728f4b5e7 in its own commit, 428c104c3d. NO CONFLICT: the merge base is 36da4bddd50f, and since it the join side changed none of the lane's seven source and test files (`src/components/surveyor/SurveyorDoor.jsx`, `src/components/surveyor/SurveyorTextIntentShell.jsx`, `src/index.css`, `src/styles/surveyorChat.css`, `tests/components/surveyorDoor.test.jsx`, `tests/lint/bottomAnchoredChrome.walker.test.js`, `e2e/phone-horizontal-overflow.spec.js`; `git diff --stat 36da4bddd50f 728f4b5e7 -- <those>` is empty), so both sides' work stands as each left it.

THE THREE GATES on the merged tree, each through `sh scripts/gate-tail.sh`: `npm run typecheck:ratchet` exit 0; `npm run typecheck:domain:strict` exit 0; `npm run lint` exit 0.

THE LANE'S TABLE (under "SITE-DEFECTS H: THE CLOSE"), each by name on the merged tree:

| test | file | class |
|---|---|---|
| P41 | `e2e/phone-horizontal-overflow.spec.js` | GREEN |
| P41b | `e2e/phone-horizontal-overflow.spec.js` | GREEN |
| P43 | `e2e/phone-horizontal-overflow.spec.js` | GREEN |
| P44 | `e2e/phone-horizontal-overflow.spec.js` | GREEN |
| P42 | `e2e/phone-horizontal-overflow.spec.js` | GREEN |
| the walker (its doc comment) | `tests/lint/bottomAnchoredChrome.walker.test.js` | GREEN |
| the phone's first-open buttons | `tests/components/surveyorDoor.test.jsx` | GREEN |

The five browser cases: `-g "P41|P43|P44|P42"`, project chromium, 5 passed, under a scratch config outside the tree (the repository's `playwright.config.js` imported unchanged, adding only the container's Chromium at `/opt/pw-browsers/chromium`, an absolute testDir, the default server's cwd, traces off; never committed). The two vitest files: 2 files, 58 tests, passed. No red of the base, none of the meeting.

THE LANE'S TOOLS ON THE MERGED TREE, AND A SURPRISE SENT TO THE CHAIR (06:09 UTC): a production build of the fifth join's tip 728f4b5e (in a worktree; `vite build` plain and `--mode e2e`, each served by `vite preview`) renders a blank page on every route: `#root` stays empty and the page throws `ReferenceError: Cannot access 'Oc' before initialization` in the chunk `coherence-lazy-BEURvQ_V.js`, the same chunk and hash as the merged tree's build, so it is the base's and not the merge's. Read in the chunk: `src/domain/facts/crisisKind.js` builds the inverse of `GEN_TO_PULSE_TYPE` (`src/domain/stressorPicker.js`) when it loads, and the two land in chunks that import each other. The chunk split is `vite.config.js`'s, not this lane's: nothing of it is touched here. The dev server is not affected. So the lane's map and the pictures run on the dev server (`vite --mode e2e`), the instrument the browser cases use; struck if the chair rules otherwise.

## UNIT 2, FORM B (built, 2026-12-14T06:46Z)

- 99da4a85e2: THE ARM, red at the base. c12f558f45: THE CURE. 8098722af2: THE PICTURES, alone. This commit: STATE, the map's two digests (`out/sd-j-map-base-digest.txt`, `out/sd-j-map-tip-digest.txt`) and the pictures' tool (`tools/sd-j-pictures.cjs`).

THE MEASURE AGAIN FIRST (the lane's map, both runs as in the RESUME PLAN, on the dev server of 428c104c3d): EQUAL TO SITE-DEFECTS I's. 70 pages at each of 390x844, 430x932 and 360x640 (210 readings), the tab at (0, 96) 116.5 by 44 on every one; 120 readings meet it, every one a page's own Back (90 "Back" of the compendium's sections and entries and of a made settlement, 15 "Back to gallery", 15 "Back to list"); free tops on the left edge NONE, 44 to 47, NONE. The inner strips' tabs (Overview, Crisis, Foundations, Plot Hooks) are still not pressed by the tool (its press times out, as before); they lie below the top. The header's painted band is 23.4 px tall at 390 (25.8 at 430, 21.6 at 360), but its two controls (the home button and the account menu) reach y 44: so the header's foot, for a tab that must meet no control, is 44.

THE ARM, `P42-B: at <size> the tab meets no control, a page's Back goes back, and the tab opens the chat`, `e2e/phone-horizontal-overflow.spec.js`, one case at each of 390x844, 430x932, 360x640, touch on, the suite's mock session: on a compendium section (tapped from /compendium), a compendium entry (/compendium/tier-thorp), a gallery hub (/gallery/at-war), a made settlement and a saved one (opened from /settlements), and on /create and /about/guide (two the tab never met): the tab's box meets no control (the map's selector and its test of meeting); a tap at the tab's centre opens the chat and its close shuts it; a touch at the centre of the page's own Back leaves the page with the chat shut. Every fault is gathered and asserted once, so a red names every kind of page. RED at 428c104c3d at all three sizes, the same 15 faults each: on each of the five kinds the tab meets the Back, a tap on Back opens the chat, and the page does not go back; /create and /about/guide hold none.

THE CURE, `src/index.css`, the phone's rule alone (`.sf-door-tab.sf-door-tab--phone`): `top: 96px` becomes `top: 44px`, and `left: 150px` is added (`translate: none` stays), with the comment re-worded. GREEN: P42-B at the three sizes with P41, P41b, P43, P44 and P42 beside it, 8 passed. PLANT P42-2 (the `left: 150px` line taken out: the tab back on the left edge, at top 44): RED at 390x844 (meets the made settlement's "Back" and the saved one's "Back to list") and at 360x640 (those and "Back to gallery"); at 430x932 the left edge at top 44 is free, as the map says. Taken out: `src/index.css` byte-equal to the cure, sha256 146560b33ae2052a71d065921aa564e964cb1e3a5d25e6a90bda3e1e651b4299 before and after.

THE CORNERS, A CHOICE NAMED (N-96 point 1 (b)): the brief words the tab's rounded corners at the bottom. The Button writes `border-radius: 4px` inline, so no class can round the tab's corners (the desk rule's `0 10px 10px 0` has never drawn either: today's tab has 4 px corners all round). The cheaper honest reading is taken: the tab keeps its own corners, its box unchanged. Rounding only the bottom corners would need the Button's inline radius to yield: not built, the chair's to overrule.

THE MAP, WHOLE, AT THE TIP (c12f558f45 on the dev server): 210 readings, the tab at (150, 44) 116.5 by 44 on every one, and IT MEETS NOTHING: 0 of 210 (the base: 120). NO PAGE'S CONTROL MOVED: on the 177 readings that are not a made or saved settlement every control's box is equal, base beside tip; on the 33 settlement readings (each a town drawn afresh, so their counts of controls differ by the town) every Back's box is equal.

AT A DESK NOTHING CHANGES: the phone's form is the door's own `useIsMobile()` (`matchMedia('(max-width: 639px)')`): at 639 px wide and under the tab hangs at (150, 44); at 640 and at 1440 it stands at the left edge's middle as at the base ((0, 384) 44 by 32 at 640x800; (0, 434) at 1440x900), read on the base and on the tip alike.

WHAT MUST NOT MOVE: P41b, P43 and P44 green and unedited (8 passed above); the chat itself, its words and its first-open tuck (P42 green); no word. GATES: the 21 vitest files the lane's P42 ran (those that read `src/index.css` or the door): 19 green, 2 red with 8 tests (`tests/lint/observedShapeReaders.walker.test.js`, 6; `tests/lint/presumedThings.walker.test.js`, 2): THE BASE'S, the same eight by name at 728f4b5e (the join's tip) and at 99da4a85e2 (before the cure), run in worktrees outside the tree. `eslint` on the spec: clean.

THE PICTURES (8098722af2, `sd-j-pictures/`, with a README in a person's words): by `tools/sd-j-pictures.cjs`, the choices' tool's five rows (a made settlement, /compendium/tiers tapped, /gallery/at-war, /create, /about/guide), Today (428c104c3d) beside Built (c12f558f45), at 390x844 and 360x640, each served by the dev server, nothing injected. Today: the tab meets "Back", "Back", "Back to gallery" on the first three rows, nothing on the last two; Built: nothing on any row, at both sizes. Looked at before the commit: the tab hangs under the header's arrow, clear of every Back and of the dossier's "..." control.

COUNTS THAT MOVED: none. Nothing re-recorded, no ceiling raised, no census row moved.

## UNIT 3, THE KEYBOARD AND "HOW THIS WAS SIMULATED" (measured and built, 2026-12-14T07:06Z)

- de85867902: THE ARM, red. 7fd64d7d65: THE CURE. This commit: STATE.

THE MEASURE (Chromium on the dev server, the faces opened as `e2e/support/pageProof.js` opens them: the owner's saved dossier at `/settlements/proof-save-1` with the `save` seed, the draft by "Forge a ..." on /create, both signed in through the mock seam; the Gallery's page `/gallery/dunham` and a players' link `/gallery/party-dunham` on a configured dev server with the backend answered from the fixed data, no account). Each page waited for until "Search this dossier" stands; the walk starts at the skip link and presses Tab until three stops past the search. THE CAMPAIGN'S PAGE is closed in this release (`src/lib/underDevelopment.js`): not walked.

| face | width | drawn? | reached by Tab | its place in the stops | the eye's place | a press: focus | shut by Escape: focus | shut by its close: focus |
|---|---|---|---|---|---|---|---|---|
| the owner's saved dossier | 1440, 390 | NO: the read-only Library face mounts no action band (`OutputContainer.jsx`, `{!readOnly && <DossierActionBand ...>}`) | | | | | | |
| the draft | 1440 | yes, the wizard's toolbar (`WizardOutputToolbar.jsx`) | yes | after "Back", before "Forge again" | the same row, left to right | into the panel ("Close") | back to the control | back to the control |
| the draft | 390 | yes, in the "More draft actions" menu | yes, once drawn (Tab from the menu's button) | the menu's first item | the menu's first item | into the panel | LOST: the menu shut with the panel, the focus on the page's body | back to the control |
| the Gallery's page | 1440 | yes (`PublicSimulationBand.jsx`) | yes | after the host's reactions, just before "Search this dossier" | the same (y 608, the search 644) | into the panel | back to the control | back to the control |
| the Gallery's page | 390 | yes | yes | the same | the same (y 976, the search 1024) | into the panel | back | back |
| a players' link | 1440 | yes | yes | after the header, just before "Search this dossier" | the same (y 310, the search 346) | into the panel | back | back |
| a players' link | 390 | yes | yes | the same (the phone's bottom bar is earlier in the stops, as on every page) | the same (y 277, the search 325) | into the panel | back | back |

THE OTHER SEAT'S WALK IS NOT CONFIRMED on this tree: on both visitor's faces the keyboard reaches the control where the eye reads it. A CAUSE THAT FITS (PLAUSIBLE, not proven): the control is lazily drawn (`PublicSimulationBand.jsx` and the drawer are lazy, behind the frame's own wait); this measure's first pass, taken before the page had settled, also saw the walk pass from the host's controls to the strips with no stop at the control, and the search box itself arrived late. A walk made before the band's code arrives misses it.

THE FAULT, AND WHY: on a phone the draft's menu (`WizardOutputToolbar.jsx`) shuts on any Escape the document hears (its listener on `document`); the panel's trap answers Escape on `window`, after it. So one Escape shut the menu first, which took the control away, and the trap's return of the focus landed on nothing. THE CURE (`src/components/dossier/SimulationDrawer.jsx`, the control's own file): while the panel is open, a native keydown listener on its node answers Escape (shuts the panel) and stops the event there, so neither the menu nor the trap hears it; the trap's return of the focus then finds the control, still in the open menu. A JSX handler on the panel was refused by the linter (jsx-a11y, a key handler on a non-interactive element), so the listener is native.

THE ARM, `SIM-FOCUS: from the draft's menu the keyboard opens the panel, and Escape or its close hands the focus back`, `e2e/phone-horizontal-overflow.spec.js`, 390x844, touch, a signed-in owner: the menu opened by Enter; once the control stands in it, one Tab reaches it; Enter opens the panel and the focus enters it; shut by Escape, then (opened again) by its close, the focus is the control each time. RED at c12f558f45: "when the panel shut by Escape the focus did not come back to the control", received "the page's body". GREEN at 7fd64d7d65. PLANT (the cure's `e.stopPropagation();` taken out): RED, the same message; taken out, the file byte-equal, sha256 aa0e0427c325bb9270fdf26717e02929ce2b37b2b13a28ef51fe7a0889d049ab before and after.

THE ARM'S FORM, A CHOICE NAMED (N-96 point 1 (b), N-77 point 2 (a)): the pointer's brief asks a case on the two visitor's faces and one of the owner's. The visitor's faces hold no fault (green at the base), so the guard is written for what was cured alone: the owner's draft on a phone. The chair's to overrule.

WHAT MUST NOT MOVE, MEASURED AT THE TIP: the walk again on every face, the same figures in every cell but the one cured; a pointer on the scrim still shuts the panel and the focus comes back; the panel's words unchanged (the diff touches no string). GATES: the six test files that read the drawer (`createWorkflowRail`, `pdfCureRoutes3`, `simulationDrawerPresentation`, `a11yNavigationWiring`, `wizardOutputToolbar`, `bottomAnchoredChrome.walker`): 45 of 45; `uiA11yContract.walker` green; the two base-red walkers the same eight by name; `eslint` on the drawer and the spec: clean.

NAMED, NOT BUILT: (1) the control is drawn lazily, so on the menu's first open a Tab pressed before its code arrives passes it (the arm waits for it to stand); (2) a phone's Tab order meets the bottom bar before the page, on every page, unlike the eye: an order that differs while every stop is reached is named, not built (the start file's unit 3).

## UNIT 4, TWO SMALL FAULTS OF THE LIVE APP (built, 2026-12-14T07:15Z)

- fe0ae926ba: both cures with their test, `tests/components/liveFaultsMarkAndPrice.test.jsx` (new; positive assertions only). This commit: STATE.

(a) MEASURED STANDING: `PlotHook` (`src/components/new/Primitives.jsx`) wrote the row's mark as JSX text `\u2746`; JSX text reads no escape, so the six characters printed before every plot hook on the Relationships tab's neighbour cards. Both faces mount the one card (`RelationshipsTab.jsx` passes every face the same `NeighbourLinkCard`), so both printed it. CURED: THE MARK IS NOT PRINTED (the chair's line of E-81 point 4 (vii): a star is a picture and is not drawn; the code named one mark and its comment another, so no one mark was the author's sure intent). A CHOICE NAMED (N-96 point 1 (b)): printing the mark was the other honest reading; the chair's to overrule. What a players' page shows or withholds is not touched: the row prints the same hook and source, less the six characters.
(b) MEASURED STANDING (the chair's search of `src` found no "Costs 1 credit" because the source writes `Costs {creditCost} credit`): `AIInlineCard` (`src/components/settlement/AIInlineCard.jsx`) defaulted its price to `'1'`, and its one caller (`SettlementDetail.jsx`) hands it none, so it stated "Costs 1 credit" while the active schedule charges 5 for a narration (`src/config/pricing.js`, `NEW_AI_COSTS.narrative`; 2 on the fast model). The plain surface's builders had not cut it. CURED: the default is gone; handed a price, the card prints it ("Costs 5 credits, ..."), handed none, it states none.

RED FIRST: the test at the source of c12f558f45 (both files unchanged since the join): (a) red, "the hook's mark printed as the characters of its code", received `\u2746`; (b) red, "handed no price, the card states one", received `credit`. GREEN at fe0ae926ba (3 of 3). PLANTS: (a) the mark's line put back: red, the same message; (b) the default `'1'` put back: red, the same message; each taken out, the file's sha256 equal to the cure (Primitives.jsx ea205bd6c85dea74c9bf3fb3aaf54f9b685ebf44aac89bd7aabbf0c174d6b656; AIInlineCard.jsx aef4c39cd95ec788ebcf641c87fa3cc418559eed998d26b5b5d390994e844de2).
GATES: the 16 test files that render the hook row or the neighbour cards, `lucideTotality` (which lists the card), `uiA11yContract.walker`: green. Red at the base and unchanged here, by name and by their whole lists (run at 99da4a85e2 in a worktree): `negativeAssertionAnchor.walker` (2 tests: 16 files of other lanes, none of this lane), `tests/ui/dossierWordsHold.test.jsx` (1 test, the record's word counts), and the two walkers named in unit 2. No record, golden or register touched.

## THE CLOSE (2026-12-14T07:20Z)

THE EDGE GUARD (N-120 point 1 (b)): this lane's commits change no import under `src`; its merge brought one (`SurveyorDoor.jsx` imports `useIsMobile`). `tests/architecture/engineCoreLazyEdge.test.js` by name: 2 red at fe0ae926ba and the same 2 at the join's tip 728f4b5e, on the same one edge (`src/domain/institutions/processorMatch.js -> src/domain/institutions/institutionCategory.js`, the base's, the first page's builder's). THIS LANE ADDS NO EDGE.

THE LANE'S TABLE ON THE FINAL TREE (fe0ae926ba): P41, P41b, P43, P44, P42, P42-B at 390x844, 430x932 and 360x640, SIM-FOCUS: 9 passed; `surveyorDoor`, `bottomAnchoredChrome.walker`, `liveFaultsMarkAndPrice`: 3 files, 61 tests, passed.

TESTS ADDED ON THIS LANE BY SITE-DEFECTS J, WITH THEIR GUARANTEES:

| test | file | guarantee |
|---|---|---|
| P42-B at 390x844, 430x932, 360x640 | `e2e/phone-horizontal-overflow.spec.js` (added) | on a phone, on a compendium section and entry, a gallery hub, a made and a saved settlement, /create and /about/guide, the Surveyor's tab meets no control, a tap on the tab opens the chat, and a tap on the page's own Back goes back with the chat shut |
| SIM-FOCUS | `e2e/phone-horizontal-overflow.spec.js` (added) | on a phone's draft, the keyboard reaches "How this was simulated" in the "More draft actions" menu, opens its panel with the focus inside, and the focus comes back to it when the panel shuts by Escape or by its close |
| (a) a neighbour card prints a plot hook's mark as the mark, or not at all | `tests/components/liveFaultsMarkAndPrice.test.jsx` (new) | the open card's hook row prints no escape code and nothing beside the hook but a drawn mark |
| (b) the inline card states a price only where it is handed one | the same | handed no price the card states none; handed 5 it prints "Costs 5 credits,"; handed 1, "Costs 1 credit," |

GUARANTEES, EACH WITH ITS PROOF: NO PAGE'S OWN CONTROL MOVES (the map at base and tip: 177 readings equal box for box, every settlement's Back equal, 33 of 33). NO CENSUS ROW MOVES, no golden, snapshot, stored figure or ceiling re-taken (no such file is in this lane's diff: `git diff --stat 728f4b5e7c HEAD` names only the seven source and test files of the site-defects lane, `src/index.css`, `src/components/dossier/SimulationDrawer.jsx`, `src/components/new/Primitives.jsx`, `src/components/settlement/AIInlineCard.jsx`, the spec, the new test, and this lane's docs). A RED THAT STANDS AT THE BASE STANDS AT THE TIP, no more and no fewer, in every file this lane ran (each named above, compared by name).

SIGNED BY THE SEAT (N-96 point 1): no count, register row, line number or pinned sentence moved, so no mechanical move is signed. THE CHOICES TAKEN UNDER N-96 POINT 1 (b), each the chair's to overrule:
1. `src/index.css`: the tab keeps the Button's own 4 px corners (the brief's "rounded corners at the bottom" cannot be drawn by a class; the Button writes its radius inline).
2. `e2e/phone-horizontal-overflow.spec.js`: SIM-FOCUS guards the one face cured; no case on the two visitor's faces, which held no fault (N-77 point 2 (a)).
3. `src/components/new/Primitives.jsx`: the plot hook's mark is not printed, rather than printed.
4. The instrument: the map, the pictures and the walks ran on the dev server, since no build of the join's tip boots (ruled STANDS, N-117 point 4).

FOR THE OWNER, IN A PERSON'S WORDS (old beside new; each visible change is yours to veto):

| where | before | now |
|---|---|---|
| on a phone, every page, the "Ask the Surveyor" tab | sits on the left edge just under the top bar, on top of the Back button of every compendium page, the gallery's collection pages, and a settlement just made or opened from the Library: a tap on Back opened the chat | hangs from the foot of the top bar, a little left of the middle; it covers no button or link on any page, and Back goes back. Its size, words and look are unchanged; nothing changes on a desk. Pictures: `sd-j-pictures/p42b-390x844-today-built.png`, `sd-j-pictures/p42b-360x640-today-built.png` |
| on a phone, a settlement just made, "How this was simulated" in the "..." menu, closed with the Escape key | the menu closed too and the keyboard's place was lost (a keyboard user had to start again from the top of the page) | the panel closes, the menu stays open, and the keyboard's place is back on "How this was simulated" |
| the Relationships tab, a neighbour's card opened, each plot hook | `\u2746A caravan from the hill town never arrived.` (six stray characters before every hook) | `A caravan from the hill town never arrived.` |
| a saved settlement not yet narrated, the card under its title | "Polish this draft with AI. Costs 1 credit, streams section by section. Partial failures keep your raw draft intact, and you can revert to raw any time." (the price was wrong: a narration costs 5) | "Polish this draft with AI. Streams section by section. Partial failures keep your raw draft intact, and you can revert to raw any time." |

FOR THE JOINER: this lane holds the fifth join at 728f4b5e7c1866c2048bc5ca046e8668b268dc40 (the commit it was made at) and the site-defects lane whole (`lane/site-defects-e-2026-12-08` at 202d9709b93196038b7755db4b0c3f3f30bce8a3, merged in 428c104c3d with no conflict), and on them the units of SITE-DEFECTS J. Its source files outside the site-defects lane's: `src/index.css` (the phone tab's rule), `src/components/dossier/SimulationDrawer.jsx`, `src/components/new/Primitives.jsx`, `src/components/settlement/AIInlineCard.jsx`. The dossier's new look will put one docked row under the header on a phone (the eighteenth chair's E-48 point 6 (e)): WHEN THAT FRAME IS SWITCHED IN, THE MAP IS RUN AGAIN ON THE DOSSIER'S PAGES (`tools/sd-free-map.cjs`, the made and the saved settlement), and a meeting found there is the frame's to cure. If the new frame does not mount `SimulationDrawer` the same way, SIM-FOCUS names the face it holds. The base's reds this lane met are listed by file in units 2 and 4; none is this lane's.

NAMED, NOT BUILT:
- THE LANE'S OWED PLANTS (the pointer's unit 2): not built, by N-77 point 2 (a guard for what was cured, and for nothing supposed).
- STORE-UPKEEP: the upkeep line of the eighteenth chair's E-70 point 6 (c), whose words went by message on another account and are on no record: not built.
- The tab's bottom-rounded corners (the Button's inline radius would have to yield).
- On the menu's first open on a phone's draft, "How this was simulated" is drawn when its code arrives; a Tab pressed before then passes it.
- On a phone the Tab order meets the bottom bar before the page, on every page (every stop is reached).
- The owner's saved dossier opened from the Library draws no "How this was simulated" at all (a read-only face): said, not judged.

## RESUME PLAN (current at every push)

UNITS 1 TO 5 ARE DONE; THE CLOSE IS `SITE-DEFECTS J BUILT <the tip pushed with this STATE>`. A successor on another account has nothing owed on this lane unless the chair's record names a further unit for it: read COMMON-NINETEENTH and `prompts/START-SITE-DEFECTS-J.txt` on the record (`lane/chair-2026-11-08`), then the chair's entries newer than N-120 that name SITE-DEFECTS J or this lane. To build here: `git fetch origin lane/site-defects-j-2026-12-14`, check out its tip, `npm ci`. Browser runs need a scratch Playwright config outside the tree (the repository's config imported unchanged, plus `launchOptions.executablePath: /opt/pw-browsers/chromium`, an absolute testDir, the default webServer's cwd, traces off); while no build of the joined tree boots, the lane's tools run on the dev server (`vite --mode e2e`; the visitor's faces on a second one with `VITE_SUPABASE_URL=https://mock.supabase.co VITE_SUPABASE_ANON_KEY=mock-anon-key-for-e2e VITE_E2E_LOCAL_DATA=false`, their backend answered by `e2e/support/pageProof.js`). The lane's map: `tools/sd-free-map.cjs` (two runs: `PD_PATHS=out/sd-i-paths.json SD_ONLY=paths,made,saved` and `PD_PATHS=out/sd-i-paths-subpages.json SD_DIRECT=1 SD_ONLY=paths`, each with `PD_TIP_URL` at the served tree), digest `tools/sd-free-map-digest.cjs`; the pictures: `tools/sd-j-pictures.cjs`.
- UNIT 1: DONE (428c104c3d, 7c2e0a28b4).
- UNIT 2 (form B): DONE (99da4a85e2 arm, c12f558f45 cure, 8098722af2 pictures, 06203e8998 STATE).
- UNIT 3: DONE (de85867902 arm, 7fd64d7d65 cure, c2444bb1ee STATE).
- UNIT 4: DONE (fe0ae926ba).
- UNIT 5, THE CLOSE: this STATE.
