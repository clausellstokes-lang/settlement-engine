# SITE-GROUND 1: STATE

STATE: seated 2026-12-08 16:5x UTC; BASE `58358e2b8beed66b42e357d8f35ade40cb975d9f` (the fourth join's tip as checked out:
"FOURTH JOIN DOORS 5 228919a16f", one commit after the chair's e5ce0621e7, which it holds). Branch
`lane/site-ground-2026-12-08`. Chair: session_019yED1SKqbHW8cJMgVvEVp3. Start file:
`docs/chair/2026-12-08/seventeenth/prompts/START-SITE-GROUND-1.txt` on `lane/chair-2026-11-08`.

CONFIRMED = executed by this seat; UNVERIFIED = not.

## PART 0: MEASURED FIRST (before any change; base `58358e2b8b`, built at `/home/user/base`, 2026-12-08 ~16:58 UTC)

### (a) How the two legal views reach the browser; the landing's first paint

- CONFIRMED. `/terms`, `/privacy` and `/refunds` are lazy views: `src/AppViews.jsx:95-96` `lazy(() => import('./components/legal/TermsPage.jsx'))`
  and `PrivacyPage.jsx`; `/refunds` renders `<TermsPage scrollToId="terms-refunds" />` (`AppViews.jsx:225`). Built chunks:
  `TermsPage-*.js` 8,755 B, `PrivacyPage-*.js` 6,679 B, both importing a shared `LegalPage-*.js` 1,618 B (which
  `CovenantPage` and `BountyPage` also import: they use `LegalSection`, `LegalP`, `LegalList`). No legal chunk carries a
  stylesheet today.
- CONFIRMED. The prerendered `dist/terms/index.html` (8,256 B) carries the shell only (`<div id="root"></div>`, the same
  one render-blocking stylesheet `index-*.css` and the same modulepreloads as the landing); the page's body comes with its chunk.
- CONFIRMED (the mechanism, read in the build): a stylesheet imported by a lazy module is emitted as its own CSS file and
  listed in the dynamic import's dependency array (precedent: `src/components/UnderDevelopment.jsx` imports
  `styles/underDevelopment.css` -> `assets/UnderDevelopment-*.css`, listed beside its chunk in `index-*.js`). Vite's preload
  helper (in `vendor-state-*.js`) appends `<link rel="stylesheet">` for each such CSS file and WAITS for its `load` before the
  chunk runs. So a stylesheet a page imports arrives WITH that page, before it renders, and never before it: never with
  the landing's first paint.
- CONFIRMED. The landing's first paint today (`dist/index.html` and `tests/build/firstPaintNonJs.test.js` with
  `VERIFY_DIST=1`): index.html 8,345 B (budget 8,600); ONE render-blocking stylesheet `index-CgM5Al90.css` 19,742 B
  (budget 19,800: 58 B of headroom); preloaded fonts Nunito-Regular 42,124 + Lora-Bold 46,036 = 88,160 B (budget 90,000).
  THE GATE IS GREEN ON THE BASE, 8 of 8 (the record said it was over its line: on this base it is not; it is 58 B under).

### (b) What each named test pins today (read whole)

| Test | What it pins that my files touch |
|---|---|
| `tests/config/pageBackgrounds.test.js` | every CLEAN_VIEW resolves a `/backgrounds/*.jpg` url; every clean view but `home` paints below the header with a profile in busy/dark/calm; SCRIM_PROFILES keys only painted clean views; the five named profiles; admin shares account's painting; generate-flow and `map` not painted-below-header; `index.css` defines `.page-painted.scrim-{busy,dark,calm}` and `.hero-dark`; no hex literal in the config's code; `paintsPageBackground` agrees with the two classes for every known view; `home` the ONE view that paints nothing; no file under `src` (js/jsx/css) but the config names `hero-dark` |
| `tests/build/pageBackgroundsAssets.test.js` | every painting named by `PAGE_BACKGROUNDS`/`MODE_BACKGROUNDS` ships jpg + webp; webp under 480 KB; webp smaller than jpg (no painting file may change: none will) |
| `tests/design/legalLinkInk.test.jsx` | on Terms and Privacy every `a[href]` carries the INLINE body ink and underline (`a.style.color` = BODY); the sha256 of each page's whole `textContent` (Terms `5167421c...`, Privacy `22b8bb90...`): the legal text to the character |
| `tests/components/termsRefundsSection.test.jsx` | `#terms-refunds` is an `H2` inside a `section` with "Refunds and cancellation"; the five refund lead-ins and three load-bearing clauses; a Refund mailto in that section; `#terms-content`'s section holds `a[href="/covenant"]`; `scrollToId` scrolls (smooth / reduced-motion auto / none without the prop) |
| `tests/components/privacyPolicyParity.test.js` | reads `PrivacyPage.jsx`'s SOURCE for wordings (settings count, market tier, deletion, retention, operator messages) |
| `tests/components/founderPurchasePathAbsent.test.jsx` | renders TermsPage; its text states the covenant, not a sale (words only) |
| `tests/components/pinnedFooter.test.jsx` | renders `App` (TermsPage mocked) at `/terms` on phone and 640-1023: the footer's position/z/padding, the wrapper `.parchment-bg` padding-bottom = BOTTOM_NAV_H, one ribbon row; `index.css` carries none of the footer's rules |
| `e2e/visual-polish.spec.js` | the Realm's locked gate, Pricing's Surveyor card, the landing's cream stops; its arm (c) notes `home` carries neither painting class. Nothing on the legal pages |
| others found by search | 74 files in all name `src/App.jsx`, `pageBackgrounds`, `TermsPage`, `PrivacyPage`, `index.css` or `src/styles`, plus the lints, the kill list, the build suites, `contrast`, `doorSites.walker`: list in `tools/gates.txt`. No door table (`tests/helpers/doorSites/*.js`) names any file of mine |

BASE RUN OF THOSE 74 FILES (CONFIRMED, `VERIFY_DIST=1`, at `/home/user/base` with its own dist): 69 files green, 5 red by
9 tests, ALL RED ON THE BASE before any change of mine: `architectureFreshness` (2: the migration count/head),
`phoneChromeFloor.census` (1: the seven stored rows T-25 names), `negativeAssertionAnchor.walker` (1),
`proseCorpusBytes` (2), `dossierProseManifest` (3). The tip is held to the same 9 and no other.

### (c) The tokens the sample's stylesheets name

| Token | Defined in the product | Value |
|---|---|---|
| `--sem-page-bg` | `src/design/tokens.js:137` (`semantic.pageBg = color['parchment-50']`, :45), emitted by `emitCssTokens` (:618-623, called `src/main.jsx:25`) | #FBF5E6 |
| `--parchment-step-card` | `tokens.js:533` (`PARCHMENT_STEPS.card = parchment-100`, :46), emitted :627 | #F4EAD0 |
| `--parchment-step-page`, `--parchment-step-nested` | `tokens.js:532`, `:534` (named in the sample's comment only) | #FBF5E6, #E8D9B0 |
| `--oc-ink-deepest` / `-strong` / `-body` / `-secondary` / `-hairline` | `src/styles/organicVars.css:8-12` (eager, `main.jsx:10`) | #1B1408 / #2C2210 / #4A3B22 / #6B5340 / #C8B89A |
| `--oc-rubric` | `organicVars.css:20` | #8B2E2E |
| `--oc-btn-fill` / `-ink` / `-border` | `organicVars.css:24-26` | #F4EAD0 / #2C2210 / #A6863C |
| `--color-gold-500`, `--color-gold-700` | `tokens.js:55`, `:57`, emitted :621 | #C9A24C, #8C6F32 |
| `--sf-focus` | `src/styles/a11y.css:27` (eager, `main.jsx:5`) | #a0762a |
| `--sf-header-h` | written by `src/components/nav/ArrowHeader.jsx:148` (`HEADER_HEIGHT_VAR`, `src/lib/chromeInsets.js:75`) | the band's height, per width |
| `--sf-bottom-nav-h` | `ArrowHeader.jsx:152` (`chromeInsets.js:79`) | `0px` at full width, else `calc(45px + env(safe-area-inset-bottom))` |
| `--space-1` .. `--space-10` | `tokens.js:494-507`, emitted :624 | 4 8 12 16 20 24 32 48 64 96 px |
| `--page-bg` | `src/App.jsx:630` (the painting's `url()`) | per view |

NO STOP ROW: every token the samples name is defined. ONE LITERAL WITHOUT A TOKEN, named for the chair (not a token the
sample names, a value it writes): the "?" mark's ring (`.sg-q`, device 8) is drawn on legacy `CARD` #FFFBF5
(`tokens.js` legacy, no CSS custom property). It is NOT carried into the product sheet: the product's own `InfoPill.jsx`
draws that mark, and a page uses it.

### (d) The lints

CONFIRMED by reading their walks: NONE of the three reads a stylesheet. `tests/lint/rawColorLiteral.test.js:182-186` walks
`src/**` for `.js/.jsx/.ts/.tsx`; `tests/lint/forkedColorBaseline.test.js:33-42` walks `src/components/**` `.js/.jsx/.ts/.tsx`;
`tests/design/deepCraftKillList.test.js:26-31` walks `src/components/**` `.js/.jsx`. So `tests/design/siteGrammarSheet.test.js`
(part 1) holds both new stylesheets to the same law: no rounded corner, no shadow, no colour that is not a token, no
`!important`, every selector under its root class.

## PART 1: THE GRAMMAR'S STYLESHEET (BUILT)

- GUARD FIRST, CONFIRMED RED: `tests/design/siteGrammarSheet.test.js` before the sheet existed: 4 failed (exists; the
  laws; the three widths; device 1 without paper), its 3 control arms green (the checker binds on control strings).
- `src/styles/siteGrammar.css`: the sample's `site-grammar.css`, every rule under `.sg` (the sample's `.sg-sheet`,
  `.sg-label` etc. are now `.sg .sg-sheet`, `.sg .sg-label`), every value a token by `var()` with NO fallback literal,
  no `!important`. Device 1: the sheet keeps its box (1040 / 666) and padding, no `background`, no `border`; the
  sample's `main#main-content:has(> .sg) { padding: 0 !important }` is gone (main's padding belongs to the wash, part 2).
  The three widths are three named values on `.sg`: `--sg-sheet-work: 1040px`, `--sg-sheet-read: 666px`,
  `--sg-read: 34.5rem` (552 px). CONFIRMED GREEN: 7 passed, 3 skipped (the wash's arm and the two build arms wait for
  their files).
- WHERE THE SHEET DIFFERS FROM THE SAMPLE, by the chair's rules for the product (FOR THE CHAIR TO SEE):
  1. the gold and plain buttons (`.sg-btn`, device 7) have NO CORNER: the sample kept Button.jsx's 4 px, and the guard
     allows no `border-radius` but 0. A page lane that needs the product's own button uses `Button.jsx`;
  2. the "?" mark (`.sg-q`, device 8) is not redrawn: its ring rests on legacy CARD #FFFBF5, which has no CSS token;
     the product's `InfoPill.jsx` draws it;
  3. links are `.sg a:not(.sg-btn)` so the button's colours win by specificity, not by `!important`;
  4. `.sg-vh` (visually hidden) and the reduced-motion rule lose their `!important`; the specimen's label is dropped.
- THREE PLANTS, CONFIRMED, each red and restored byte for byte (sha256 `56a98216aa0f1b57...` before and after, by
  `tools/plant.mjs`): (1) `border-radius: 4px` on `.sg .sg-cards` -> "rounded"; (2) `--sg-sheet-read: 708px` -> the
  widths arm; (3) an appended `.sg-note { color: #4A3B22; font-size: 13px !important; }` -> `!important`, selector
  outside `.sg`, colour literal, text under 14 px.
- Commands: `npx vitest run tests/design/siteGrammarSheet.test.js`;
  `node docs/chair/2026-12-08/seventeenth/site-ground/tools/plant.mjs <file> <test> <find> <replace>`.

## NEXT STEP

Part 2: the wash (generator with `--check` and its test; `siteWash.css`; the config; `App.jsx` two places; the
off-paper tool; print; the cost; a production build).
