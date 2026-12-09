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

STATE: P41b BUILT; P42 next.
