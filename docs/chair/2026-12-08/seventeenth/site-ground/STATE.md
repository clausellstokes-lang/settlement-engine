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

## PART 2: THE WASH (BUILT; NOTHING A VISITOR SEES CHANGES: no view is listed yet)

FILES. New: `scripts/generate-wash-outlines.mjs`; `src/styles/wash/wash-terms.css`, `wash-privacy.css` (generated);
`src/styles/siteWash.css`; `tests/config/viewGrounds.test.js`, `tests/build/washOutlines.test.js`,
`tests/components/washWrapper.test.jsx`; tools `lib/open.mjs`, `offPaper.mjs`, `scrollCost.mjs`, `printMeasure.mjs`,
`samePixels.mjs`, `compareOutlines.mjs`. Changed: `src/config/pageBackgrounds.js`, `src/App.jsx` (two places),
`tests/design/siteGrammarSheet.test.js` (two arms for the wash). NOT changed: `src/index.css` (the wash wins over
today's ground by specificity, `.page-wash.page-painted.parchment-bg` 0,3,0 against `.page-painted.scrim-*` 0,2,0, so no
rule of today's ground needed to yield), every painting file, `PageHeader.jsx`, the floating buttons.

- THE CONFIG. `WASH_NAMES = ['terms', 'privacy']` (the ONE list the generator reads), `WASH_WIDTHS = ['reading',
  'working']`, `VIEW_GROUNDS = {}` (view -> `{ wash, width }`; empty in this part). `resolveViewBackground` returns
  today's seven fields unchanged plus `ground` ('today' | 'wash'), `washName`, `width`; the generation flow never takes
  the wash. GUARD FIRST, CONFIRMED RED (the exports absent), then green: `viewGrounds.test.js` holds every view the router
  declares, plus one that is no view, to its base resolution (read off the base into the test) with today's ground,
  and every listed view to a known name, a decided width and today's painting. Plants (each red, restored sha-equal):
  an unlisted view given a width; a listed view with an unknown name.
- THE OUTLINES, GENERATED. The generator is the sample's `gen-wash.cjs` at its final settings (A), seeded as the sample
  (FNV-1a of "<name>:wash", xorshift32); it writes `.page-wash[data-wash="<name>"] { --wash-dl/dr/dt/db; --wash-mask }`
  and the phone's pair, and `--wash-phone-pos` where the sample had a phone position. `--check` exits 1 on a missing
  file, a file not the generator's own, or an unlisted file. COMPARED WITH THE SAMPLE (CONFIRMED,
  `tools/compareOutlines.mjs <chair record>/site-look-research/samples/grammar/ground/css terms privacy`): for both names
  the four desk bands, the two phone bands and both masks' data URIs are EQUAL character for character (terms 187/204/
  121/191, phone 96/153; privacy 209/190/113/186, phone 90/149; mask sha256 terms 59be4e40.., b6e07364..; privacy
  7fc8edbb.., 8794c5f0..). `washOutlines.test.js` runs `--check`, holds the four mask hashes and the seeds, and holds each
  outline to the law. NOT RED FIRST: this test was written after the generator; its bite is shown by a plant
  (`--wash-dl: 186px` typed into wash-terms.css: red, restored).
- `src/styles/siteWash.css`: the sample's `wash.css` + `wash-grammar.css` as product rules, every selector under
  `.page-wash`. THE VEIL'S STRENGTH is ONE named value `.page-wash { --wash-veil: 0.62; }`; its tone is
  `color-mix(in srgb, var(--sem-page-bg) calc(var(--wash-veil) * 100%), transparent)` (computed by Chromium as
  `color(srgb 0.984 0.961 0.902 / 0.62)`, the sample's rgba(251,245,230,.62)). The clearing's width from `data-sheet`
  (666 / 1040, held equal to the grammar's two boxes). The paper is `main::before` on its own layer (`will-change`).
  Phone: the painting whole across the head, `100% auto`, `background-attachment: scroll`; the sheet's top padding 12 px.
  PRINT: no veil, no painting, no paper layer. Guarded by `siteGrammarSheet.test.js` (the law; one veil value; the two
  widths). Plants: veil 0.5; a `box-shadow` added: each red, restored.
- `src/App.jsx`, TWO PLACES, NET ONE COUNTED LINE (the file is at 599 of its 600 ceiling, `max-lines`; it is now AT 600,
  so A PAGE LANE CANNOT ADD A LINE TO App.jsx): the wrapper's class list takes `page-wash` and its tag
  `data-wash={pageBg.washName} data-sheet={pageBg.width}` (null for today's views: React writes no attribute); `main`'s
  style spreads the four paddings to `undefined` under the wash. GUARD FIRST, CONFIRMED RED (2 failed, the 6 today arms
  green), then green: `washWrapper.test.jsx` (pinnedFooter's harness) holds Terms, the Compendium and sign-in on today's
  ground at desk and phone (classes exactly today's, no attribute, main's four paddings set) and Terms put on the wash
  (classes + `page-wash`, both attributes, main without padding). Three plants red, restored.
- PARTS 1 AND 2 CHANGE NOTHING A VISITOR SEES (CONFIRMED, my interim check `tools/samePixels.mjs`, base build on 4181
  beside this tip's build on 4182; the guard lane's proof tool replaces it when its sha comes): /create, /pricing,
  /terms, /privacy, /refunds, a Compendium entry, /gallery, /about/what-this-is at 1440 and 390: 16 of 16 first screens
  0 pixels changed; whole pages 0 changed but two: /pricing at 390 (200 px; base against BASE gives 138, so noise of
  that page) and /refunds at 390 (283,217 px on the first run: its smooth scroll to the section; re-run 0). Printed
  text equal on all 16. The public frame is not in this check (it needs a server).
- THE COST (CONFIRMED, `tools/scrollCost.mjs`, 3 runs each; Terms with the wash forced on this tip's build by
  `--force-wash terms:reading`, today's legal frame unchanged on it):

  | | 1440 today | 1440 wash | 390 today | 390 wash |
  |---|---|---|---|---|
  | frames dropped (over 25 ms) | 2, 5, 1 of 150 | 6, 4, 4 of 141 | 2, 1, 0 of 324 | 0, 1, 1 of 291 |
  | paints / ms | 333 / 307-369 | 314 / 241-269 | 1299 / 865-952 | 21 / 18-28 |
  | raster ms | 2424-2435 | 2512-2726 | 1633-1687 | 251-304 |

  Worst today at 1440 is 5; twice that is 10; the wash's worst is 6. NO STOP. (The sample: 1 to 27 of 327 against today's
  0 to 14.) On a phone the wash is cheaper: the painting scrolls with the page and is no longer repainted each frame.
- PRINT (CONFIRMED, `tools/printMeasure.mjs`: print media, text made transparent, the whole page photographed, which
  draws backgrounds as a printer does with "background graphics" on; share of main's pixels that are neither white nor
  the page tone): Terms TODAY 38.9% at 1440, 21.3% at 390 (the painting under its veil prints); UNDER THE WASH 1.1% and
  4.8%, and those pixels are the old note's tinted box (Part 3 takes it out) and, at 390, the fixed phone bar drawn into
  the full-page shot. PDF (default, no backgrounds): 2 pages at 1440 and 3 at 390, both trees.
- THE OFF-PAPER TOOL `tools/offPaper.mjs` is committed; its bite is shown in Part 3 on the built page (it needs `.sg`).
- SIZES (production build, CONFIRMED): index.html 8,345 B and the render-blocking CSS 19,742 B, EQUAL to the base;
  fonts equal; the entry chunk `index-*.js` 490,007 -> 490,467 B (+460 B: the config and App); all assets
  26,736,584 -> 26,737,044 B. No stylesheet of mine ships yet (no page imports one). FOR THE OWNER'S LIST.

- GATES AT PART 2 (CONFIRMED, `VIEW_GROUNDS` empty, `VERIFY_DIST=1` on this tip's build; `tools/gates.txt`, 80 files,
  plus my four test files): 78 files green, 6 red by 13 tests, EVERY ONE RED ON THE BASE BY THE SAME NAME: the base's 9
  (part 0 (b)) and `tests/build/vendorPdfLazy.test.js` (4: the engine chunk 939,443 against 909,928, and the entry's
  static closure over its three budgets; the base reads raw 1,221,322 / gzip 390,821 / br 327,625, this tip 1,221,782 /
  390,971 / 327,729). The five other files added to the list after part 0 (`contractTestAntiVacuity`, `controlBytes`,
  `goldenFreeze`, `engineGatedRuleKeys`, `sizeBaseline`) are green on base and tip.

## FOR THE OWNER'S SIGNING (a figure that rises; nothing signed by this seat)

| Figure | Test | Base | Tip (part 2) |
|---|---|---|---|
| first-paint JS closure, raw / gzip / brotli | `tests/build/vendorPdfLazy.test.js` (already over its budgets on the base: 1,175,492 / 373,999 / 313,994) | 1,221,322 / 390,821 / 327,625 | 1,221,782 / 390,971 / 327,729 (+460 / +150 / +104) |
| entry chunk `index-*.js` | (no gate of its own) | 490,007 | 490,467 |

## SITE-GROUND 2 (successor seat, 2026-12-08 from ~18:05 UTC)

STATE: `git rev-parse HEAD` at seating = `27c7849f4eeadf3cb2610ffa06571b6089872b13` (the base the chair gave). Prompt's
point 5 replaced the start file's "eight sentences are another lane's": the words of the two legal pages came to this
lane first, then the layout. Commits, in order (all pushed on `lane/site-ground-2026-12-08`):

| sha | what |
|---|---|
| ef0d9a9236 | merge of REBUILD-GUARD's 1e343d9f76 (the legal pin, the proof tool); pin green on the base |
| 572c443809 | merge of WORDS-BUILD B's tip 7e8993ff8f (it deleted the retired BountyPage/CovenantPage) |
| a2fc2fe308 | the pin re-cast ALONE on WORDS-BUILD B's legal rows: 7 lines, each one of T2, T4, L1, L5, P6, P12, L7h (S2 is the search description, not page text); nothing else |
| 162aa81d9f | words: Privacy BM1, BM2+BM10, BM3+BM3a, BM5, BM6, BM7, BM9, M1 |
| f6cc43e3a4 | words: Terms M2 |
| b7ff8cd9b | `tools/legalMeasures.mjs` (a tool only) |
| ef60705866 | words: Privacy BM4, BM8, BM8b. THE WORDS TIP |
| a9b4c56beb | LAYOUT, one step: the frame in the grammar; terms, refunds, privacy on the wash |

CONFIRMED facts the rows rested on: migration `081_client_error_events.sql:55` prunes at `interval '30 days'` (BM5);
Stripe (`supabase/functions/create-checkout/index.ts:48`, esm.sh/stripe), `api.anthropic.com` (generate-narrative,
parley, construct-settlement), `api.openai.com` (generate-narrative), `challenges.cloudflare.com` (TurnstileGate.jsx,
verifyTurnstile.ts) are all called (BM9). No mail service named (the owner's word). The Account line "The Privacy page
lists what is kept." is NOT in `src` at the words tip (another lane's; BM8 must agree with it when it lands).

### THE OWNER'S LIST: the legal rows, old beside new (his to veto row by row)

NOT MOVED: `POLICY_VERSION` / `POLICY_EFFECTIVE` (`src/lib/policyVersion.js`): the pages still print "v2 · under review"
and "Last updated 2026-08-02" over the changed text. The owner signs a new version and date; not cured here.

Built by this seat (pin diff a2fc2fe308..ef60705866: 23 lines = 10 removed, 13 added: Privacy 9 lines changed and 3
added, Terms 1 changed; every line is one of these rows and nothing else):

| Page | Row | Old | New |
|---|---|---|---|
| Privacy | BM1 | Account data: if you register, your email address and account settings. Recovery answers are stored so you can regain access. | Account data: if you register, your email address and account settings; the names and picture you enter or your sign-in provider passes on; a public author name, shown on what you share; and an account number. Recovery answers are stored so you can regain access. |
| Privacy | BM2 + BM10 | Essential product telemetry: cookieless usage signals that keep the app working and let us find and fix problems. This is on by default and turns off if your browser sends Do Not Track, or if you opt out. | Essential product telemetry: cookieless usage events that keep the app working and let us find and fix problems. They are tied to a random token kept in your browser and, when you are signed in, to a pseudonymous id linked to your account. Each carries a session id and a country code, and a short summary of a settlement you generate or save (its size, prosperity and counts). Your IP address is used to limit abuse and is not stored with the events. This is on by default and turns off if your browser sends Do Not Track, or if you opt out. |
| Privacy | BM3 | Research structure: anonymous, structural snapshots of generated settlements that help improve the generator. This tier is off by default (opt-in) and reversible at any time. | Research structure: structural snapshots of generated settlements, with the seed that generates them, stored under the same pseudonymous id, that help improve the generator. This tier is off by default (opt-in) and reversible at any time. |
| Privacy | BM3a | The research tier captures settlement structure only, never names, prose, or secrets. | The research tier captures a settlement's structure and its seed, never your own names, prose, or secrets. |
| Privacy | BM3a | … essential product telemetry, the anonymous research contribution, an opt-in anonymous market-research tier … | … essential product telemetry, the research contribution, an opt-in anonymous market-research tier … |
| Privacy | BM4 | Your private campaign text, NPC secrets, and personal notes are never collected. | Telemetry never includes your private campaign text, NPC secrets, or personal notes. What you save to your account is stored so that you can open it again. When you use an AI feature, the content it works on is sent to the AI provider that writes the result. |
| Privacy | M1 | We do not place tracking pixels in email or measure email opens. | We do not place tracking pixels in the notices and announcements we email you, and we do not measure whether you open them. Emails about signing in (confirming your address, a sign-in link, a password reset) may record whether they were opened. |
| Privacy | BM5 (added, after the Do Not Track paragraph) | (none) | Crash reports are separate: when the app fails it sends the error, the page's address, your browser's name and the settlement's seed, and a hashed IP address is kept with it for 30 days. |
| Privacy | BM6 | We store only the record of what you bought and the entitlement it granted, so we can honor it. | We store the record of what you bought, the entitlement it granted, and the ids that link your account to Stripe's records, so we can honor it. |
| Privacy | BM7 | We use your browser’s local storage to keep you signed in and to remember settings such as your telemetry choices. | We use your browser's local storage to keep you signed in, to remember settings such as your telemetry choices, to hold work you have not saved to an account, and to keep a random device token with the usage events waiting to be sent. |
| Privacy | BM8 | After a short grace window your sign-in is removed, billing stops, and your profile is irreversibly anonymised and locked. | After a short grace window your sign-in is removed, billing stops, your email address and display name are removed, and the profile is locked. Your other profile details (the names and picture you entered or your sign-in provider passed on, and your account number) stay on the locked profile. Deleting your account does not delete your saved settlements, maps and campaigns, and does not unpublish what you have shared: delete and unpublish those first. |
| Privacy | BM8b (the chair's, on this seat's find) | The anonymised shell can never be signed into or written to again. | The locked profile can never be signed into or written to again. |
| Privacy | BM9 (a new section "Services we use", id `privacy-services`, after "Deleting your data", before "Changes") | (none) | Stripe takes payments. Our hosting and database providers run the site and store your account. When you use an AI feature, the content it works on goes to the provider that writes the result (Anthropic or OpenAI). Our email provider sends our email. Cloudflare checks sign-ups for automated abuse. |
| Terms | M2 | We do not track email opens. | We do not track opens of these emails. |

THE PIN'S DIFF BESIDE THE TABLE, line for line (a2fc2fe308..ef60705866, `git diff a2fc2fe308 ef60705866 -- tests/copy/pins/`):
Privacy, 9 lines changed: (1) "Account data" = BM1; (2) "Essential product telemetry" = BM2+BM10; (3) "Research structure" =
BM3; (4) the "What we never collect" first paragraph = BM4 + BM3a (first); (5) its second paragraph = M1; (6) "Telemetry
consent has four" = BM3a (second); (7) "Purchases and subscriptions" = BM6; (8) "Our analytics are cookieless" = BM7;
(9) "You can delete settlements" = BM8 + BM8b. Privacy, 3 lines added: "Crash reports are separate" = BM5; "Services
we use" and its paragraph = BM9. Terms, 1 line changed: "We may place service communications" = M2. 13 lines, 14 rows.
BM4 in public words: the old sentence said more than is true of what an account saves.

Built by WORDS-BUILD B and re-pinned here (its STATE-B lists them): Terms T2 (cut "not generated by AI"), T4 (saving
needs an account), L1 (the Portability Covenant sentence becomes the Account page's export, import and deletion, linked),
L5 ("given and is not for sale"); Privacy P6 (research "off by default (opt-in)"), P12 ("The research contribution is off
by default."), L7h (the free tier's 3 saves stay active; a bought PDF's settlement is kept).

Tests moved WITH the rows, in the same commits: `tests/design/legalLinkInk.test.jsx` (the two text hashes: Terms
c2851136…ba53, Privacy 2206269a…8bee); `tests/components/privacyPolicyParity.test.js` (M1's line; BM8's
"anonymised and locked" now "the profile is locked"; the migration arms kept); `tests/lint/presumedThings.widened.register.json`
(the two Privacy `market` rows re-keyed with their lines: f4e89b5733a0eac7, 12509f06279b88a4). The presumed-things
walker's one remaining red is `src/components/generate/PlaceInRegionCard.jsx` (not a file of this lane; UNVERIFIED on
the base, inferred: this lane's commits do not touch it).

### PART 3, THE LAYOUT: WHAT IS BUILT (a9b4c56beb)

- `LegalPage.jsx`: `.sg > .sg-sheet.sg-sheet--reading > .sg-head (kicker, h1, deck) + div[role=note].sg-notice + sections`.
  `LegalSection` = `<hr class="sg-rule">` + `<section class="sg-prose" aria-labelledby>` with its `h2 id`; `LegalP` a bare
  `p`; `LegalList` a bare `ul`/`li`; `LegalLink` keeps its inline body ink (legalLinkInk holds it). No PageHeader, no
  Page, no theme colour but BODY. The retired pages that shared these helpers are deleted (WORDS-BUILD B), so no other
  page reads them. The `strong` lead-ins on Terms keep their inline INK (not changed).
- `TermsPage.jsx`, `PrivacyPage.jsx`: import `siteGrammar.css`, `siteWash.css`, their `wash/wash-<name>.css` (built:
  `LegalPage-*.css`, `TermsPage-*.css`, `PrivacyPage-*.css`, arriving with the chunks).
- `VIEW_GROUNDS`: `terms`, `refunds` (outline `terms`), `privacy`; all `reading`. BOTH PAGES, not Terms alone: the
  frame is shared, and Privacy in the grammar's markup without its stylesheet would have been a broken page.
- `siteGrammar.css`: `.sg .sg-prose ul/li` (16 px, 1.5, 24 px indent, 4 px between items); `.sg .sg-notice` gains
  24 px below; `.sg .sg-notice + .sg-rule { display: none }` (the notice's hairline stands for the first rule).
- `washWrapper.test.jsx` re-cast: today's arm uses `pricing`; the wash arm reads the real config for terms, refunds, privacy.
- CONFIRMED: the legal pin GREEN UNCHANGED at the layout tip (no block and no word moved; legalLinkInk's textContent
  hashes equal too). 15 files 167/167 green: legalTextPin, legalLinkInk, termsRefundsSection, privacyPolicyParity,
  founderPurchasePathAbsent, pinnedFooter, campaignRuntimeRouteGate, washWrapper, viewGrounds, pageBackgrounds,
  washOutlines, siteGrammarSheet, rawColorLiteral, forkedColorBaseline, deepCraftKillList. In the built page
  (vite preview :4182): body Lora 16 px; the note without fill; Terms 11 ids, 10 rules drawn; `/refunds` lands at
  scrollY 2622 (1440) / 3443 (390) with the heading's top at 57 / 39 px, just under the header (40.8 / 23.4 px).

### WHAT IS LEFT (for a successor), in order, each with its command

1. THE MEASURES base beside tip beside the sample (`terms/MEASURES.md`): base = `ef60705866` (the words tip), tip =
   `a9b4c56beb`. Build each (`npm run build`, copy `dist` aside), serve on 4181 / 4182 (`npx vite preview --outDir <dist>
   --port 4181 --strictPort`), then for /terms and /privacy at 1440 and 390:
   `node docs/chair/2026-12-08/seventeenth/site-ground/tools/legalMeasures.mjs --base http://localhost:418x --route /terms --width 1440`
   (face, size, leading, median characters to a line, worst contrast, screens, words). Sample: 70 / 40 chars, 9.95.
2. OFF THE PAPER at both widths, must be 0, and its bite: `node <tools>/offPaper.mjs --base http://localhost:4182
   --route /terms --width 1440` (and 390; and /privacy); `--plant ".sg .sg-prose { margin-left: -400px }"` must count.
3. COST and PRINT base beside tip: `scrollCost.mjs --route /terms --width 1440 --runs 3` (STOP if worse than twice the
   base's worst) and `printMeasure.mjs` (print shows no painting).
4. THE PROOF TOOL, base beside tip, the two legal pages and the fixed set:
   `T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs; node $T build --tree <checkout> --work <dir>;
   node $T take --work <dir> --out <run> --chromium /opt/pw-browsers/chromium --fixed; node $T compare <runA> <runB> --md proof.md`
   (base checkout: `git worktree add --detach ../sg-base ef60705866`). Expect terms, privacy, refunds to differ in pixels
   and NOT in text; every other page equal (the signed-in name at 390 is masked, not this lane's).
5. THE GATES of part 3 (T-2): the 15 above plus `tools/gates.txt` and `prerenderRoutes`, `metaShell`, `sitemap`,
   `firstPaintNonJs` by name, base beside tip; one production build's sizes (first paint and the whole) for the owner.
6. COMMON-REBUILD 11: merge the fourth join's tip, gates again; close `SITE-GROUND <n> BUILT <sha>`.

## HOW A PAGE TAKES THE GROUND

For the page lanes (six: the reading pages, Pricing and Account, the Compendium, the Gallery and the frames, the shell,
Create's forms). Written from parts 1 and 2; part 3 (the legal pages) is the worked example and this list is amended
with it if it teaches a step. Commands from the repository's root. A page behind a closed door takes nothing.

1. STAND ON THE JOIN THAT HOLDS THIS LANE. `git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit FETCH_HEAD`.
   Check: `ls src/styles/siteGrammar.css src/styles/siteWash.css scripts/generate-wash-outlines.mjs`.
2. MEASURE THE PAGE TODAY, before any change (base build: `npm run build`, copy `dist` aside, serve it:
   `npx vite preview --outDir <base dist> --port 4181 --strictPort`). Tools under
   `docs/chair/2026-12-08/seventeenth/site-ground/tools/` (they launch the installed Chromium by path):
   `node <tools>/scrollCost.mjs --base http://localhost:4181 --route <route> --width 1440 --runs 3` (and `--width 390`);
   `node <tools>/printMeasure.mjs --base http://localhost:4181 --route <route> --width 1440` (and 390).
3. NAME THE PAGE'S OUTLINE. Add ONE name to `WASH_NAMES` in `src/config/pageBackgrounds.js` (lower-case letters, digits,
   dashes; the page's own word: the outline is seeded by it, so a name is never reused or renamed later). Then generate,
   never type: `node scripts/generate-wash-outlines.mjs` writes `src/styles/wash/wash-<name>.css`;
   `node scripts/generate-wash-outlines.mjs --check` must print OK. Never edit a `wash-*.css` by hand.
   The sample's phone positions (`PHONE_POS` in the generator: pricing 18% 0%, gallery 64% 0%, terms 50% 0%) are now
   HONOURED through `--wash-phone-pos`; in the sample's own pictures they were overridden by a stronger selector, so the
   owner saw the centre top on every page. A lane whose name has a position looks at its page at 390 and says which it
   keeps; a change there is a change to the generator and its outline, re-generated, and is said in STATE.
4. COMPOSE THE PAGE IN THE GRAMMAR (`site-look-research/samples/grammar/GRAMMAR.md`, the thirteen devices). The page's
   root is `<div className="sg">`, its sheet `<div className="sg-sheet">` (working, 1040 px box) or
   `<div className="sg-sheet sg-sheet--reading">` (reading, 666 px box, 552 px line); the devices are the sample's class
   names (`sg-head`, `sg-kicker`, `sg-deck`, `sg-prose`, `sg-rule`, `sg-table`, `sg-fields`, `sg-actions`, `sg-btn--main`,
   `sg-notice`, ...). THE ONE RULE: nothing may depend on the sheet's edge (it has no paper, no hairline, no background).
   In the product: the gold button has no corner (use `primitives/Button.jsx` for the product's own); the "?" mark is
   `InfoPill.jsx`; links in `.sg` are the body ink, underlined. Import in the page's own module, so they arrive with its
   chunk and never with the landing's first paint:
   `import '<rel>/styles/siteGrammar.css'; import '<rel>/styles/siteWash.css'; import '<rel>/styles/wash/wash-<name>.css';`
   LAYOUT AND WORDING IN SEPARATE COMMITS; the page's printed text equal before and after.
   WORKED EXAMPLE (part 3): `src/components/legal/LegalPage.jsx` (head = `.sg-head` with `.sg-kicker`, `h1`, `.sg-deck`;
   a notice `.sg-notice`; each section a `<section class="sg-prose sg-legal">`). AMENDED (the chair's ruling (a), 2026-12-08):
   on the legal pages no rule is drawn (sections part by 28 px, `src/styles/legalPages.css`); on every other reading page a
   section stands under the grammar's rule. Keep the kicker's capitals by its class (`.sg-kicker` sets uppercase), so the printed text does not move. A
   frame or helper SHARED with another page moves that page too: list every page that renders it, or keep it apart.
   Inline styles on the page's own elements beat the grammar: take them off where the grammar must set the type.
5. LIST THE VIEW. In `VIEW_GROUNDS` (same file): `'<view>': { wash: '<name>', width: 'reading' | 'working' }`, for EVERY
   view id that renders the page (an alias too: `refunds` renders Terms). AMENDED (SITE-GROUND 4): a view that renders
   more than one page (`gallery`, `compendium`) is listed BY ITS PAGES, never whole: see "HOW A VIEW LISTS ITS PAGES"
   (SITE-GROUND 4's section, below), and run `tests/config/viewPages.test.js` and `tests/components/viewPageGround.test.jsx`. The width is the page's sheet: `reading` only
   when every sheet on it is `sg-sheet--reading`. App.jsx then gives the painted wrapper `page-wash`, `data-wash` and
   `data-sheet`, and takes main's padding away (the `.sg` root carries the room). DO NOT TOUCH `src/App.jsx` (it is at its
   600-line ceiling and owns nothing per page) nor `src/index.css` nor `siteWash.css`'s veil (one value, 0.62, for every
   painting). A view that paints nothing at page level (`home`) or the generation flow cannot take the wash.
6. A RULE OF THE PAGE'S OWN, only if no device serves: in a stylesheet of its own under `src/styles/`, every selector
   under `.sg`, under the same law, and add one arm to `tests/design/siteGrammarSheet.test.js` that reads it and expects
   `breaches(css, '.sg')` to equal `[]`.
7. THE GATES, by name (if your page is a view `washWrapper.test.jsx` uses as a TODAY example, move that example to a
   view no lane lists): `npx vitest run tests/config/viewGrounds.test.js tests/config/pageBackgrounds.test.js
   tests/build/washOutlines.test.js tests/components/washWrapper.test.jsx tests/design/siteGrammarSheet.test.js`, plus the
   page's own tests and every test that reads a file it changes. `viewGrounds.test.js` keeps holding the listed view's
   painting fields to the base's and every other view to today's ground; do not edit its TODAY table (it is the base's).
8. MEASURE ON THE TIP (`npm run build`, serve on 4182): text OFF THE PAPER must be 0 at both widths:
   `node <tools>/offPaper.mjs --base http://localhost:4182 --route <route> --width 1440` (and 390) prints
   `offPaper`; show it bites with `--plant "<a rule that moves one block off the paper>"`. Then THE SCROLL PROOF (item
   11) and `printMeasure.mjs` base beside tip (print shows no painting), and the
   guard lane's proof tool on the page and the fixed set, base beside tip. THE HEADER STRIP (SITE-GROUND 4, unit 2) is
   compared with everything under it hidden (main's children invisible, main's ::before/::after removed: the wash's
   paper reaches up behind the transparent header): `node <tools>/headerProbe.cjs`, its `flat+main` rows must be 0.
9. ON A MERGE: `WASH_NAMES` and `VIEW_GROUNDS` are shared lines; keep every lane's entries, then run the generator and its
   `--check` again (a name merged in without its file fails the check).
10. FIXED LAYERS ON THE WASH (SITE-GROUND 6; rewritten by SITE-GROUND 7 on the chair's ruling (C), which replaces
   point 3 of the ruling of 23:12 UTC: the page lanes are not each asked for the cure's proofs). A page lane MAY rely
   on this: a fixed layer (or a sticky one with a z-index) mounted anywhere inside `<main>` on a washed page is painted
   against the header, the footer, the phone's bar, the scroll buttons and every other layer exactly as on a page
   without the wash (`e2e/pinned-footer.spec.js`, "on a washed page every fixed layer ..."). A page lane MUST: give
   `<main>` and the page's wrapper NO stacking context (no `isolation`, no `z-index` on a positioned `<main>` or
   wrapper, no `transform`, `filter`, `opacity` below 1, `will-change`, `contain: paint` or the like on either), and
   author NO z-index on a direct child of `<main>` (each would put a fixed layer inside it under the shell again, or
   wake a z-index the cure's `position: relative` would make live). A part of the page that must stick or float
   (`position: sticky`, `absolute`, `fixed`) goes INSIDE the page's wrapper (the direct child of `<main>`, e.g.
   `div.sg`), NEVER ON IT: the wash sets every direct child of `<main>` `relative` at (1,1,1), and the e2e case "on a
   washed page no direct child of main is given a position by a stylesheet the wash would override" reds on a
   stylesheet rule that gives the wrapper another position (an inline position wins and is allowed). A page lane runs
   NO proof of the cure itself. THE
   PROOF IS RUN ONCE ON THE JOIN, after the lane is joined, by whoever joins it, in one command from the join's tree:
   `node docs/chair/2026-12-08/seventeenth/site-ground/tools/mainChildren.mjs --out <file.md>` (base: the join's HEAD
   less the cure's hunk of siteWash.css, ffe61c76e; tip: the join's tree; both built; every page VIEW_GROUNDS lists, at
   1440 and 390; about 10 minutes). It must end `NAMED 0` (exit 0); a row it names is a STOP to the chair with the row.
   If a later commit changes the cure's rule, pass it too: `--revert ffe61c76e,<that commit>`.
11. THE SCROLL PROOF (the chair, 2026-12-08 22:42 UTC; this wording replaces every earlier one). It answers one
   question: does the page paint a scrolled frame slower than a page already accepted? ONE SITTING, the page and its
   reference turn about, at least three runs each:
   `node <tools>/scrollCost.mjs --base <tip> --route <route> --width <w> --runs 3 --frames --ref <base><route>`
   (against the accepted pages: `--ref <tree>/terms,<tree>/pricing --ref-kind accepted`). THE REFERENCE is the page's
   own base where the base page is at least two screens long; otherwise /terms and /pricing as they stand in the
   seat's tree, the worse of the two. Three readings, each written with its counts and frames beside it:
   (i) RASTER TIME A FRAME: the page's, on its worst run, is no more than a quarter above the reference's.
   (ii) THE REST OF A PASS: among the frames after the fourth frame of each pass, the page's share of dropped frames on
   its worst run is no more than twice its own base's on its worst run (against /terms and /pricing: no more than the
   worse of them). A worst run of no more than one dropped frame passes whatever the reference read.
   (iii) THE START OF A PASS: among the first four frames of each pass, the page drops no more a pass on its middle run
   than the reference does on its middle run.
   A reading that fails is a finding: one fresh sitting of ten runs of every row and the figures to the chair; it holds
   a lane's close, not its building.

## SITE-GROUND 3

Base `git rev-parse HEAD` = 91ebd67cfbd8145fbd93d3cf1432aae9eb4da305 (2026-12-08 19:23 UTC). NO PRODUCT FILE differs from
a9b4c56beb (`git diff --name-only a9b4c56beb 91ebd67cfb`: this STATE only). CONFIRMED, the five legal tests by name on the
base: legalTextPin, legalLinkInk, termsRefundsSection, privacyPolicyParity, founderPurchasePathAbsent: 5 files, 25/25 green.
The chair's order of 2026-12-08 put the pictures (iv) before the measures: pictures commit 5455f30c52 (pushed).

### (i) THE MEASURES, base beside tip beside the sample

CONFIRMED (executed): base = ef60705866, tip = a9b4c56beb (= HEAD's product), each `npm run build`, `dist` copied aside,
served by `npx vite preview --outDir <dist> --port 4181|4182 --strictPort`; `tools/legalMeasures.mjs` and
`tools/offPaper.mjs` (base: `--root main`, as the base has no `.sg`), 1440 x 900 and 390 x 844 (phone), no request off
localhost. The sample is `terms/MEASURES.md` (Terms only; its text is older than both builds' text: 1055 words in main).

| Measure | Terms 1440 base / tip / sample | Terms 390 base / tip / sample | Privacy 1440 base / tip | Privacy 390 base / tip |
|---|---|---|---|---|
| Body face, size, leading | Nunito 13 1.7 / Lora 16 1.5 / Lora 16 1.5 | Nunito 13 1.7 / Lora 16 1.5 / Lora 16 1.5 | Nunito 13 1.7 / Lora 16 1.5 | Nunito 13 1.7 / Lora 16 1.5 |
| h2 (Lora-Bold), h1 size | 17, 28 / 22, 32 / 22, 32 | 17, 28 / 22, 28 / 22, 32 | 17, 28 / 22, 32 | 17, 28 / 22, 28 |
| Median characters to a line (full lines) | 131 (32) / 70 (69) / 70 (69) | 54 (93) / 43 (120) / 40 (127) | 131 (43) / 69 (88) | 53 (117) / 42 (147) |
| Worst contrast, min / 1st pct | 4.59, 5.32 / 9.95, 9.95 / 9.95, 9.95 | 4.62, 5.30 / 9.86, 9.95 / 5.60, 9.27 | 4.65, 5.31 / 9.95, 9.95 | 4.62, 5.40 / 9.86, 9.95 |
| Text off the paper, px (boxes off / measured) | 960,318 (97/97) / 0 (0/136) / 0 asked | 965,182 (159/159) / 0 (0/189) / 0 asked | 1,110,919 (86/86) / 0 (0/133) | 1,015,975 (163/163) / 0 (0/194) |
| Header strip, px differing from base (of) | / 3,329 of 57,600, max 81 / 0 | / 835 of 8,970, max 78 / 0 | / 3,289 of 57,600, max 81 | / 835 of 8,970, max 78 |
| Footer band, px differing from base | / see line (c) / 0 | / 0 of 109,590 (phone bar) / 0 | / see line (c) | / 0 of 109,590 |
| Length in screens | 2.6 / 5.1 / 4.1 | 4.7 / 7.0 / 6.4 | 2.7 / 5.2 | 5.1 / 7.3 |
| Words in main; text sha256 (16) | 1062 / 1062 / 1055; 72c3fb1757c43347 both | same | 1206 / 1206; 7fcdff4287e2df03 both | same |

Off the paper BITES: `--plant ".sg .sg-prose { margin-left: -400px }"` on the tip's Terms at 1440 counts 803,984 px,
119 of 136 boxes. The base reproduces the sample's old figures (131 vs its 132 at 1440, 54 vs 54, 2.6 screens vs 2.6),
so the tool measures as the sample did. The sample states no numeric tolerance of its own; its two counts of one page
differ by 17 characters (132 and 115), the only spread it gives. The lines below are for the chair's ruling, not mended:

(a) THE PAGE IS LONGER THAN THE SAMPLE: Terms 5.1 screens against 4.1 at 1440 (+24 %), 7.0 against 6.4 at 390 (+9 %).
    Cause PLAUSIBLE (measured on the tip, not tried by a change): each section stands under the grammar's rule, 48 px
    above and 24 px below, 730 px of the page at 1440 across ten rules; paragraphs part by 16 px. The sample drew no
    rule and parted sections by 28 px and paragraphs by 12 px. The start file asked for sections under a rule.
(b) TERMS AT 390 SETS 43 CHARACTERS TO A LINE AGAINST THE SAMPLE'S 40 (Privacy 42). Within the sample's own spread of
    method; said because it misses the figure. Cause UNVERIFIED (inferred: the phone column's side room differs).
(c) THE HEADER STRIP IS NOT EQUAL TO THE PIXEL (asked: equal; the sample: 0). 3,329 px at 1440 (5.8 % of rows 0-40),
    835 px at 390, largest channel difference 81, in rows 0-39 of the first screen; Privacy 3,289 and 835. Cause
    UNVERIFIED (inferred: where the header's painting is not opaque the ground behind it shows, and that ground is now
    the wash where it was the page's painting). THE FOOTER at 1440: 149,717 of 172,800 px differ when the bands are
    laid side by side, but the band sits at a different fraction of a pixel on each build (top 779.44 base, 778.88
    tip); base Terms' footer and tip Privacy's footer, at the same fraction (.44 / .38, 121 px tall), give the SAME
    sha256 of their pixels. So the footer is equal: PLAUSIBLE, not proven to the pixel. At 390 the phone bar is 0.
(d) TIP AGAINST BASE: the tip is worse only in length (2.6 to 5.1 screens on Terms at 1440), the cost of 16 px type in a
    reading column, as the sample's own 2.6 to 4.1.

Commands (from the repository root, the two builds served on 4181 / 4182): the table's rows by `tools/legalMeasures.mjs`
and `tools/offPaper.mjs` as above; the header strip and the footer band by `node <tools>/bands.cjs`; the pictures by
`node <tools>/pictures.cjs <out dir>`.

### (ii) THE PROOF, base beside tip

CONFIRMED (executed, 2026-12-08): the guard lane's tool, `T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs`;
`node $T build --tree ../sg-base --work <pb>` (base = ef60705866 worktree), `node $T build --tree . --work <pt>` (tip =
981909f003, product = a9b4c56beb); `node $T take --work <dir> --out <run> --chromium /opt/pw-browsers/chromium --only
terms,privacy,refunds,create,pricing,compendium-entry,public-frame`; `node $T compare <run-base> <run-tip> --md proof.md`.
Builds and takes exit 0 (14 of 14 taken); compare exit 1 (something differs, as it must).

**14 page-widths compared; 6 differ: terms, refunds (Terms at its section) and privacy, each at 1440 and 390. NO PAGE
OUTSIDE THE TWO DIFFERS. The text is equal on all 14.**

| Page @ width | Pixels changed (height base to tip) | Share | Text | Page words base to tip | Shell words |
|---|---|---|---|---|---|
| create @1440 / @390 | 0 / 0 | 0 % | equal | 185 to 185 | 13 / 18 |
| pricing @1440 / @390 | 0 / 0 | 0 % | equal | 757 to 757 | 13 / 18 |
| compendium-entry @1440 / @390 | 0 / 0 | 0 % | equal | 1013 to 1013 | 13 / 18 |
| public-frame @1440 / @390 | 0 / 0 | 0 % | equal | 309 to 309 | 13 / 18 |
| terms @1440 | 5,810,082 (2373 to 4548) | 88.7 % | equal | 1062 to 1062 | 13 |
| terms @390 | 2,273,594 (4007 to 5905) | 98.7 % | equal | 1062 to 1062 | 18 |
| refunds @1440 / @390 | as terms | as terms | equal | 1062 to 1062 | 13 / 18 |
| privacy @1440 | 5,986,650 (2400 to 4662) | 89.2 % | equal | 1206 to 1206 | 13 |
| privacy @390 | 2,383,587 (4320 to 6187) | 98.8 % | equal | 1206 to 1206 | 18 |

No signed-in page is in this set, so nothing was masked.

### (iii) THE PRINT MEASURE

CONFIRMED (executed): `node <tools>/printMeasure.mjs --base http://localhost:418x --route /terms|/privacy --width 1440|390`,
and `node <tools>/printWhere.cjs` for where the tip is not plain. A screenshot under print media draws backgrounds (the
worst case, a printer with "background graphics" on); the PDF is printed with backgrounds off (the browsers' default).

| Page @ width | Base: ground share in main; PDF pages | Tip: ground share in main (pixels); PDF pages |
|---|---|---|
| Terms @1440 | 0.385; 2 | 0.0005 (3,208); 3 |
| Terms @390 | 0.216; 3 | 0.013 (27,622); 5 |
| Privacy @1440 | 0.380; 2 | 0.0005 (3,208); 3 |
| Privacy @390 | 0.199; 3 | 0.013 (27,622); 5 |

**NEITHER THE PAINTING, NOR THE VEIL, NOR THE WASH PRINTS on the tip.** What is not plain on its printed page:
the section rules (hairlines 553 px wide at 1440, 350 px at 390: type, as asked), and one screen's worth of a fixed
control: at 1440 the two floating scroll buttons (x 1370 to 1433, rows 720 to 790), at 390 the phone's bottom bar (full
width, rows 760 to 850). Those are the same count on both pages. The scroll buttons are protected (COMMON-REBUILD 3) and
the bar is the shell's; neither is this lane's, and both are seen only with background graphics on. On the base the
painting prints (38 % of main at 1440). A printed Terms page is 3 sheets (base 2) from a wide window, 5 (base 3) from a
phone: the larger type. Not a finding against the three; said for the owner.

### (iv) THE PICTURES, AND THE CLOSE OF SITE-GROUND 3

Pictures: commit 5455f30c52 (14 JPEG viewports, q70, each under 200 KB: Terms and Privacy at 1440 as separate before and
after files, at 390 side by side, top and one middle screen each; `/refunds` at both widths, tip only), sent to the
chair. Removed in this lane's closing commit; the README stays in `pictures/` with the sha and the command that shows
them. CONFIRMED at 2026-12-08 20:04 UTC on the closing tree: the five legal tests, 5 files, 25/25 green (no product
file changed by this seat).

FOR THE CHAIR'S RULING (from (i)): (a) Terms is 5.1 screens against the sample's 4.1 at 1440; (b) 43 characters to a
line at 390 against 40; (c) the header strip differs from the base by 3,329 px at 1440 and 835 at 390 (asked equal),
cause unverified; the footer at 1440 equal only PLAUSIBLY (a sub-pixel offset defeats a straight comparison).

STILL LEFT ON THE LANE (not in this seat's unit; from "WHAT IS LEFT" above): item 3's scroll cost (`scrollCost.mjs`,
base beside tip, `--runs 3`, STOP if dropped frames pass twice the base's worst); item 5, the gates of part 3 by name
(the 15, `tools/gates.txt`, `prerenderRoutes`, `metaShell`, `sitemap`, `firstPaintNonJs`) and one production build's
sizes for the owner; item 6, COMMON-REBUILD 11 (merge `lane/fourth-join-2026-12-06`'s tip, gates again).

### SITE-GROUND 3, AFTER THE CHAIR'S RULINGS (a) TO (c) AND ONE MORE UNIT

(a) BUILT, commit 5ba921e2ce (layout only): `LegalSection` draws no rule; a section is `sg-prose sg-legal`, parted by
28 px above its heading in `src/styles/legalPages.css` (`.sg .sg-prose.sg-legal { margin-top: 28px; }`), imported by
TermsPage.jsx and PrivacyPage.jsx; the notice keeps its own line; paragraphs keep 16 px; `siteGrammar.css` unchanged.
GUARD FIRST, CONFIRMED: two new arms in `tests/design/siteGrammarSheet.test.js` red on 87c307e03f (2 of 14), green after
(14 of 14); plants (`!important`: 2 red; `16px`: 1 red), file restored, sha256 bcce8f5df78206da before = after. Green by
name: siteGrammarSheet, the five legal tests (39/39 together), rawColorLiteral, forkedColorBaseline, deepCraftKillList,
pinnedFooter, washWrapper (61/61). Pictures, second set: 5d1182b007 (four, the README says each).
THE MEASURES AGAIN, tip 5ba921e2ce (built, served on 4182; base as in (i)), CONFIRMED:

| Row | Terms 1440 | Terms 390 | Privacy 1440 | Privacy 390 | Sample (Terms) |
|---|---|---|---|---|---|
| Length in screens (was) | 4.6 (5.1) | 6.5 (7.0) | 4.7 (5.2) | 6.9 (7.3) | 4.1 / 6.4 |
| Text off the paper, px (boxes) | 0 (0/136) | 0 (0/189) | 0 (0/133) | 0 (0/194) | 0 asked |
| Median characters, worst contrast | 70, 9.95 | 43, 9.95 | 69, 9.95 | 42, 9.86 | 70 / 40, 9.95 |
| Words; text sha | 1062; 72c3fb1757c43347 | same | 1206; 7fcdff4287e2df03 | same | |

The plant still bites (788,972 px). `/refunds` lands at scrollY 2335 (1440) / 3156 (390) with the heading's top at
57 / 39 px, under the header's bottom at 40.8 / 23.4 px. The rest of the gap to the sample at 1440 is the 16 px
paragraph spacing the ruling keeps.
(b) ACCEPTED by the chair: 43 characters at 390 (the roadmap's 40 to 43).
(c) THE HEADER STRIP, VERIFIED BY THE RULING'S METHOD: **STOP.** `node <tools>/bandsFlat.cjs --flat` (html, body, #root,
main and the painted wrapper given one flat grey, their pseudo-elements hidden, on base and tip alike): at 390 the strip
is EQUAL (0 of 8,970 px on both pages). At 1440 it is NOT: 435 of 57,600 px (Terms) and 536 (Privacy) differ, all in
rows 38 and 39 (the strip's bottom edge; the header ends at 40.8), largest channel difference 36 / 19. The layers at
row 39 (x 200, 720, 1300) are the same on both builds: button > div > header > div.parchment-bg.page-painted > div >
body. Cause NOT FOUND: something under the strip's last two rows that the flat style does not reach differs, or the
header's own edge does. Sent to the chair; nothing changed. The footer: accepted by the chair.
NOT DONE (the chair's further unit, for the successor): the mutation coverage manifest's totality arm is red on the
join because `tests/design/siteGrammarSheet.test.js` has no entry. Measure first: find the manifest and its totality
arm (`grep -rln "totality" tests/`), run that arm by name red on the tip, add the entry in the form of its last entries
(with the test's plant if it asks one), arm green, one commit on this lane. Also still left: the scroll cost, part 3's
gates and sizes, and the join merged ("WHAT IS LEFT" items 3, 5, 6).

## SITE-GROUND 4

Base `git rev-parse HEAD` = 67b65aa1d9386107c0e769f484e98aff720d552c (2026-12-08; the container's checkout stood at
91ebd67cfb, fast-forwarded to the lane's tip before any change).

UNIT 0: the pictures leave the branch. Both sets removed (`git rm`); the README stays and names the commits that hold
them: 5455f30c52 (first set) and 5d1182b007 (second set).

### UNIT 1a, MEASURED FIRST: the pages of `gallery` and `compendium`, and what tells each apart (base 67b65aa1d9)

`gallery` renders `GalleryPage` (`src/AppViews.jsx:210`, props `routeSlug = params.slug`, `routeHub = params.hub`);
which page it shows is decided in `src/components/GalleryPage.jsx:97-168` from `activeSlug` (hook state,
`src/hooks/useGalleryPageState.js:89`, initialised from `routeSlug`) and from the fetch's answer:

| Page | Address that opens it | What the component reads |
|---|---|---|
| the list (tabs inside are local state) | `/gallery`, `/?view=gallery` | no slug, no hub |
| a hub page (and its own not-found for an unknown value) | `/gallery/terrain/<v>`, `/gallery/tier/<v>`, `/gallery/at-war`, `/gallery/most-alive` | `params.hub` |
| the public frame over a shared settlement (`GalleryDetail`) | `/gallery/<slug>`; `/?view=gallery&slug=<s>` (params.slug); `/gallery?slug=<s>` (the query: params empty; the first render shows the LIST, an effect then opens the frame on the same address; the canonical upgrade writes legacy links into this form) | `activeSlug`, then the fetch |
| the players' link (`CampaignPlayerView`, or the door's two words) | the same address as a frame | `unlistedCampaign`: hook state set by a SECOND fetch when the first finds no settlement |
| the notice for a dead address (`GalleryDetail` with `error`) | the same address as a frame | `dossierError`: hook state set by the fetch |

No value of the store tells the frame, the players' link and the dead address apart (the hook keeps them in its own
state, after a network answer). So by the address and the store alone they are ONE page, named `frame`.

`compendium` renders `CompendiumPanel standalone` (`src/AppViews.jsx:182`, `routeEntry = params.entry`,
`routeSection = params.section`); the page is decided by those two props alone (`CompendiumPanel.jsx:146-152`):

| Page | Address | Reads |
|---|---|---|
| the front page | `/compendium` (and `?tab=`, `?mode=custom`, `?cat=`, `#anchor`: an effect replaces each with its section page AFTER a first render of the front page) | neither |
| a section | `/compendium/<slug>` for the eleven slugs of `COMPENDIUM_SECTION_SLUGS` but `custom` | `params.section` |
| an entry | `/compendium/<entry-id>` | `params.entry` (an id NOT in the index renders the front page; the index is a generated module of the panel's chunk, so it cannot be read in App's chunk: an unknown id is named `entry`) |
| custom content (behind the door: `UnderDevelopment`) | `/compendium/custom`, `?cat=` kept | `params.section === 'custom'` (no indexed entry lives in the custom tab: `searchIndex.js` excludes it) |

`generate`: unit 1b, below.

### HOW A VIEW LISTS ITS PAGES

1. An entry of `VIEW_GROUNDS` is a ground for the whole view, `'<view>': { wash, width }`, or a ground per page:
   `'<view>': { pages: { '<page>': { wash, width }, ... } }`. A page not named keeps today's ground, field for field.
2. `viewPage({ view, params, search, wizardMode, settlement })` (exported, pure, `src/config/pageBackgrounds.js`)
   names the page: `gallery`: `list`, `hub`, `frame` (a frame, the players' link and a dead address share it);
   `compendium`: `hub`, `section`, `entry`, `custom` (both from the address alone); `generate` (AMENDED, SITE-GROUND 5,
   unit 1b), from the store: `first` (no mode, no settlement: the first screen), `basic` and `advanced` (the mode's
   form, its busy state included), `settlement` (a settlement in the store: the wait and a made settlement, whatever
   the mode); a mode the UI cannot reach (`custom`) names no page. Every other view: `null` (list it whole).
3. App.jsx passes the route's `params` and `window.location.search` at both calls, and the two store values it already
   reads (`wizardMode`, `settlement` as a boolean); the first render decides. No new subscription.
3a. THE FLOW GUARD (unit 1b): a page of the generation flow (`basic`, `advanced`, `settlement`) takes the wash ONLY
   where a `pages` entry names it; a whole-view entry `generate: { wash, width }` washes `first` alone and never the flow.
4. The painting fields stay today's; only `ground`, `washName` and `width` change for a named page. Under a form that
   means the MODE'S OWN SCENE (thorpe, village), with `is-flow` kept: the wrapper is `parchment-bg page-bg is-flow
   page-wash`, and siteWash.css's veil (0.62) replaces the flow's 0.49/0.56 by its stronger selector.
5. Held by `tests/config/viewPages.test.js` (names; a named page washed, every other today's; every listed page a
   name `viewPage` returns; the equality arm over every address, `viewPages.today.json`) and
   `tests/components/viewPageGround.test.jsx` (App's first render). Run both by name with the recipe's gates.
6. EXAMPLE, the Gallery's list alone on the wash, its frames on today's ground:
   `gallery: Object.freeze({ pages: Object.freeze({ list: Object.freeze({ wash: 'gallery', width: 'working' }) }) }),`
7. WHAT CREATE'S LANE DOES WHEN IT LISTS ITS TWO FORMS (unit 1b; this lane adds no entry):
   (a) add the outline name `create` to `WASH_NAMES` (the paper's outline only, never a painting), run
       `node scripts/generate-wash-outlines.mjs` and its `--check`, and import `src/styles/wash/wash-create.css` with
       the grammar's two sheets in the form's own module (never the landing's first paint);
   (b) list the forms BY THEIR PAGES, never the view whole:
       `generate: Object.freeze({ pages: Object.freeze({ basic: Object.freeze({ wash: 'create', width: 'working' }),
       advanced: Object.freeze({ wash: 'create', width: 'working' }) }) }),` (`first` and `settlement` keep today's
       ground; a later lane names them in the same entry if the owner rules it);
   (c) MOVE THE FORM'S OWN COLUMN INTO THE SHEET: with the wash on, main loses its padding, so the form's column
       (GenerateWizard's PAGE_MAX box with `padding: SP.xl 0`) is carried by `.sg` and its `sg-sheet`, not by main;
   (d) run `tests/config/viewPages.test.js` (its `ADDRESS_OF.generate` keys are held against the entry) and
       `tests/components/viewPageGround.test.jsx` by name, with the recipe's gates;
   (e) FOR THE OWNER, one line: the sample's pictures showed Create's forms over the first screen's painting; the
       product keeps the chosen mode's scene under them.

### UNIT 1a, BUILT: a ground for one page within a view

`src/config/pageBackgrounds.js`: `viewPage` (exported, pure) and `resolveViewBackground({ ..., params, search },
grounds = VIEW_GROUNDS)` (the second argument is the test's seam; App passes none). `src/App.jsx`: the two calls pass
`params` and `window.location.search`; the preload effect's dependency list gains `params` (the only other change:
the effect's answer cannot differ by page, since a page's wash keeps the painting fields, and a same-value write to the
link fetches nothing: CONFIRMED in Chromium, 1 request after the append, still 1 after five same-value writes with
`cache-control: no-store`). No entry added. No door table names either file.
RED FIRST, CONFIRMED on 67b65aa1d9: `viewPages.test.js` 17 of 264 red (the 14 names; the three named pages not washed),
`viewPageGround.test.jsx` 2 of 6 red (the list not washed in App's first render: `expected 'today' to be 'wash'`).
THE EQUALITY TABLE: `node docs/chair/2026-12-08/seventeenth/site-ground/tools/viewGroundTable.mjs` run on the base
(48 addresses: the bare root, the 42 exact paths, one per param route and four more; five store states each: 240
rows) = `tests/config/viewPages.today.json`. GREEN on the tip: the two files 272/272 with the existing five.
THE PLANT, CONFIRMED: `viewPage` answering `list` for a slug: 10 red (names, the unnamed frame's fields, App's first
render on both addresses at both widths); restored, sha256 0e6ecf68de1a86c7 before = after. A temporary `pages` entry
for the Gallery's list: green (308/308); the same entry misspelt `lists`: 1 red; file restored to the same sha.
THE LANE'S EXISTING TESTS by name (viewGrounds, pageBackgrounds, washWrapper, washOutlines, siteGrammarSheet): base
87 passed 2 skipped = tip 87 passed 2 skipped. `viewGrounds.test.js`'s listed-view arm skips a `pages` entry (held in
viewPages.test.js); its TODAY table untouched.
EVERY TEST THAT READS App.jsx OR pageBackgrounds.js (47 files, `grep -rlE "src/App\.jsx|/App\.jsx'|pageBackgrounds" tests`):
base 7 red in 4 files, tip the same 7 in the same 4 (phoneChromeFloor census, its 13 rows identical; the
negative-assertion walker on washOutlines.test.js lines 78-79; proseCorpusBytes x2; dossierProseManifest x3): none
names a file of this unit; they are the join's (the census and the walker name SITE-GROUND 1/2 files). Typecheck
ratchet OK (167, ceiling 167). Lint clean on the five files.

### UNIT 3b (the chair's addition): washOutlines.test.js takes its root from its own place

`tests/build/washOutlines.test.js` line 22 read `const ROOT = resolve(process.cwd());` at module scope; now
`const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');` (the ratchet's own cure). CONFIRMED,
`npx vitest run tests/lint/moduleScopeCwdRatchet.test.js`: before, `tests/build: 31 module-scope working-directory
roots, banked at 29` (red); after, `30 ..., banked at 29` (still red, A4 only). The join's tip 692d26669e counts 31
as well, with the same set of files: the other root above the bank is `tests/build/accountGalleryLazy.test.js`
(DOORS 14, b5d9a7860), not this lane's. The ceiling is not raised. washOutlines.test.js green, 7/7, and green run from
`/tmp` as its working directory (7/7).

### UNIT 2: THE HEADER'S TWO ROWS (STOP (c) of SITE-GROUND 3), DONE: the header is equal

CONFIRMED, `node docs/chair/2026-12-08/seventeenth/site-ground/tools/headerProbe.cjs` (base ef60705866 on 4181, tip
2091b27206 on 4182, both `npm run build`, `npx vite preview`; no request off localhost).
(1) COMPUTED STYLE, base = tip at 1440 and 390: the header (`background-color: rgba(0, 0, 0, 0)`, background-image
none, backdrop-filter none, border none, box-shadow none, opacity 1, sticky, z 50, 40.8 / 23.36 px high) and the
zero-height layer after it (the same transparent values, sticky, z 35, at 40.8 / 23.37 px) are EQUAL in every property
read. What differs is under them: on the tip `main::before` is the wash's paper, `background-color: rgb(251, 245, 230)`,
absolute, z -1, with `top: -40.8px` at 1440 (it reaches up BEHIND the header to the page's top) and `top: 26px` at 390.
(2) THE STRIP, on bandsFlat's flat ground: `flat` and `flat+children` (main's children invisible): Terms 435 / 57,600
px, Privacy 536, rows 38-39, at 1440; 0 at 390. `flat+main` (main's children invisible AND its ::before/::after
removed): 0 of 57,600 on both pages at 1440 and 0 of 8,970 at 390.
CAUSE: the header's own background is transparent (`background-color: rgba(0, 0, 0, 0)`, no backdrop filter); the
painting's last two rows are partly transparent, so what lies behind them shows: the flat grey on the base, the
wash's paper on the tip (which `.page-painted::before`-style flattening does not reach: it is main's own ::before).
At 390 the paper starts 26 px down, below the header's 23.4, hence equal there. Nothing changed in the product.
RECIPE AMENDED (step 8 of HOW A PAGE TAKES THE GROUND): the header strip is compared with what lies under it hidden.

### UNIT 3: the manifest's entry for siteGrammarSheet.test.js

`scripts/mutation-coverage-manifest.json`: one row after legalLinkInk's, `kind: mutation`, label `site-ground/S4 the
site grammar's sheet breaks none of its laws`; `scripts/mutation-sweep.sh`: plant 169 (a `border-radius: 4px` rule
appended to `src/styles/siteGrammar.css`, which joins MUTATED_FILES) with its `check_caught` naming the arm "breaks
none of the sheet's laws". CONFIRMED: the plant run by hand: 2 red, 12 passed, exactly one FAIL line ending in the
title; restored, sha256 2ceddd106a049c57 before = after, 14/14. RED FIRST: `tests/lint/mutationCoverageManifest.test.js`
on 0b9df42f3: TOTALITY red, naming only `tests/design/siteGrammarSheet.test.js`; after: 10/10. The 26 files that read
the manifest or the sweep: base 8 red, tip 7 red, the same seven (prose/edge-bundle freshness, past-EOF citations,
the shipped corpus reading: none names a file of this lane).

### THE CHAIR'S ACCEPTANCE OF UNIT 1a, AND UNIT 1b RULED (2026-12-08, recorded whole)

UNIT 1a ACCEPTED AS BUILT at 2091b27206 (the joiner merges the lane at that sha). The two points the code forbids are
accepted as named and stand in "HOW A VIEW LISTS ITS PAGES": a frame, the players' link and a dead address share
`frame`; an entry id missing from the index is named `entry`.

UNIT 1b, `generate`, RULED (NOT BUILT; the ground's lane adds no entry):
1. THE PAGE NAMES: `first`, `basic`, `advanced`, `settlement` (the wait and a made settlement under one name).
   `viewPage` takes `wizardMode` and `settlement` for `generate`, the two values App already subscribes to; no new
   subscription. (Measured: GenerateWizard.jsx:341 no mode and no settlement = the first screen; :386 a mode and no
   settlement = the form, its busy state being local `generating`; a settlement = the reveal (`pipelineRevealActive`)
   or the made settlement. No `custom` mode is reachable in the UI.)
2. THE FLOW GUARD: a flow page takes the wash ONLY when a `pages` entry names it; a whole-view entry never washes the flow.
3. THE PAINTING UNDER A FORM STAYS THE MODE'S SCENE, as today; the painting fields stay today's for every page; the
   preload does not move. `create` is the paper's outline name only (Create's lane adds it to `WASH_NAMES`), never a
   painting. FOR THE OWNER, one line: the sample's pictures showed Create's forms over the first screen's painting;
   the product keeps the chosen mode's scene under them.
4. THE ARMS: the names under the five store states; an entry `{ pages: { basic, advanced } }` washes the two forms and
   leaves `first` and `settlement` field for field; the equality table green with no entry added; App's first render
   with the mode `basic`.
5. NO ENTRY IS ADDED by the ground's lane. Create's own lane lists its two forms.
Measured for the builder: with a form on the wash the wrapper is `parchment-bg page-bg is-flow page-wash`;
siteWash.css's `.page-wash.page-bg.parchment-bg` (3 classes) beats index.css's `.page-bg.is-flow` (2): the 0.62 veil
replaces the flow's 0.49/0.56; main loses its padding, so the form's column (PAGE_MAX, `padding: SP.xl 0`) moves into
`.sg` (Create's lane).

### SITE-GROUND 4: CLOSE, AND THE RESUME PLAN

The chair's order (2026-12-08 ~21:02 UTC) reached this seat after units 3b and 3 were already built and in a push;
they stand as recorded above (3b 4b92fe2ea, 2 0b9df42f3, 3 3b3ef6768). The unit 4 measure begun was stopped
unrecorded; its two numbers already taken are listed for the owner below, not as a finished unit.
FOR THE OWNER'S SIGNING (a figure that rises; signed by no one here): production build, base ef60705866 beside tip
2091b27206 (part 3's layout and unit 1a together): first paint (the 9 js and css files index.html names) 1,240,678 ->
1,241,440 bytes raw (+762), 394,190 -> 394,460 gzip (+270); every js and css file 26,719,293 -> 26,744,260 raw
(+24,967), 8,565,544 -> 8,569,770 gzip (+4,226). (`python3` over each `dist`; not yet the house's own size gate.)

RESUME PLAN, in the chair's order:
1. 3b, WHAT IS LEFT OF IT: the ratchet in `tests/build` now counts 30 against 29 on this lane (washOutlines cured,
   4b92fe2ea); the other root above the bank is `tests/build/accountGalleryLazy.test.js` (DOORS 14), not this lane's:
   say so to the chair rather than cure it. STILL RED AND THIS LANE'S: `tests/lint/negativeAssertionAnchor.walker.test.js`
   names `tests/build/washOutlines.test.js` lines 78-79 (two bare `not.toContain`/`not.toMatch`): anchor each as the
   walker's message says (a positive assertion on the same collection beside it), red first by name, then green.
2. 1b: build as ruled above, in `src/config/pageBackgrounds.js` (`viewPage` for `generate`; the guard) and the arms in
   `tests/config/viewPages.test.js` and `tests/components/viewPageGround.test.jsx` (store state through `makeState`);
   regenerate nothing; the equality table `tests/config/viewPages.today.json` must stay green unchanged.
3. 3: DONE (3b3ef6768); nothing left but to see the sweep's line 169 in the next full sweep.
4. 4: the scroll cost (`node <tools>/scrollCost.mjs --base http://localhost:4181|4182 --route /terms|/privacy
   --width 1440|390 --runs 3`, base ef60705866 beside tip, ALONE on the machine: STOP if dropped frames pass twice the
   base's worst); part 3's gates by name (`npx vitest run $(cat <tools>/gates.txt)`, base beside tip); then
   `git fetch origin lane/fourth-join-2026-12-06`, merge its tip (692d26669e when last fetched), gates again, say its sha.

## SITE-GROUND 5

`git rev-parse HEAD` = f4f458a8c7dc3a44e06172ba24a8d7cf85c784ad (2026-12-08 21:15 UTC; the container's checkout stood
at 91ebd67cfb, fast-forwarded to the lane's tip before any change; `npm ci` first, the container had no node_modules).

### UNIT 1b, BUILT: `generate`'s four pages and the flow guard (as ruled; no entry added)

`src/config/pageBackgrounds.js` alone: `viewPage` takes `wizardMode` and `settlement` and names `generate`'s pages
(`settlement` if a settlement is in the store; else `first` with no mode; else `basic` / `advanced`; a `custom` mode
names none: THIS SEAT'S CALL, vetoable: the ruling names four pages and `custom` is not reachable in the UI, so it
keeps today's ground under any entry); `resolveViewBackground` passes both to it and holds THE FLOW GUARD
(`const entry = listed && (listed.pages || !today.isFlow) ? listed : null`). The painting fields are `today`'s for every
page. `src/App.jsx` UNCHANGED: its two calls already pass `wizardMode` and `settlement: hasSettlement` (0 lines; the
ceiling is not approached). No new subscription. Typecheck ratchet OK (167, ceiling 167); eslint clean on the 3 files.
THE ARMS (`tests/config/viewPages.test.js`, `tests/components/viewPageGround.test.jsx`, 24 new):
the names under the five store states of the table and a settlement made in each form's mode (7) and a store value
naming no page of another view (1); THE FLOW GUARD under `{ pages: { basic, advanced } }` (the two forms washed over the
table's painting fields; `first`, `custom` and `settlement` field for field) and under a whole-view entry (`first`
washed; the four flow states field for field) (10); App's first render at both widths with the mode `basic` (washed,
`parchment-bg page-bg is-flow page-wash`, the painting thorpe), no mode (today, `create`) and a made settlement
(today, `is-flow`) (6). The equality table `viewPages.today.json` UNCHANGED and green (240 rows); its arm and the
"every entry listed by its pages" arm now read the store state with the address (`ADDRESS_OF` keys are table keys:
`generate`'s four pages share `/create`).
RED FIRST, CONFIRMED on f4f458a8c7 (the arms written, the source not): 11 of 295 red (6 names, the two forms under
`pages`, `ADDRESS_OF`, App's mode `basic` desk and phone). GREEN after: 295/295.
THE PLANTS, CONFIRMED (sha256 of `pageBackgrounds.js` 70b062fd0c720490 before = after, 295/295 restored):
A, the guard dropped (`const entry = listed;`): 4 red, the whole-view entry washing `basic`, `advanced`, `custom`,
`null/true`. B, a settlement named by its mode (`if (settlement && !wizardMode)`): 4 red (`basic/true`,
`advanced/true`, App's made settlement desk and phone). C, the guard over-strict (the base's `!today.isFlow`): 4 red
(the two forms under `pages`, App's mode `basic` desk and phone).
THE LANE'S SEVEN FILES by name (viewGrounds, pageBackgrounds, washWrapper, washOutlines, siteGrammarSheet, viewPages,
viewPageGround): base f4f458a8c7 358 passed 2 skipped, tip 382 passed 2 skipped (the 24 new arms; both run here, the base in a detached worktree).
"HOW A VIEW LISTS ITS PAGES" AMENDED: items 2, 3, 3a, 4 and 7 (what Create's lane does).


### UNIT 3b'S REMAINDER, BUILT: the walker's red on washOutlines.test.js cured in the test

`tests/lint/negativeAssertionAnchor.walker.test.js` on bd50d18cc: red, naming only `tests/build/washOutlines.test.js`
"2 un-anchored negative assertion(s) at line(s) 79, 80 (frozen ceiling 0)" (78-79 before unit 3b's import moved them).
CURE, in the test only, by the walker's own form (`tests/helpers/anchoredNegatives.js`):
`expectAbsentWithAnchor(code, '!important', '--wash-mask: url()', ...)` (the anchor is the mask's declaration as the
same read and strip leave it), and the colour check as a selection over each declaration's kind
(`expectAbsentWithAnchor(kinds, 'colour', 'plain', ...)`, a kind being `colour` when the value names a hex or rgb
colour). No roster row added, no ceiling raised. AFTER: the walker and the file 16/16 (9 + 7); eslint clean.
THE BITE, BEFORE AND AFTER (plants on `src/styles/wash/wash-terms.css`, sha256 db96d4a9fdd93c23 before = after):
I, `!important` in a declaration: before, the law arm red (`not to match /!important/`); after, red
(`EXCLUSION [wash-terms]`). II, `color: #123456` outside the mask: before red (`not to match /#[0-9a-f]...`); after
red (`EXCLUSION [wash-terms: no colour outside its mask]`). III, the mask's declaration stripped away (the drift a
bare negative survives): BEFORE, the law arm GREEN (2 passed, run on f4f458a8c7 in a detached worktree: the vacuity
the walker names); AFTER, red (`LIVENESS ANCHOR [wash-terms]`). In each plant the two `--check` arms red as well (a
typed file is not the generator's own). The module-scope ratchet's A4 row (`tests/build` 30 against 29) is
`tests/build/accountGalleryLazy.test.js` (DOORS 14), not this lane's: said to the chair, not cured here.

### UNIT 4, MEASURED; STOPPED AT THE SCROLL COST (a STOP row for the chair: count or rate)

THE SCROLL COST, CONFIRMED (`node <tools>/scrollCost.mjs --base http://localhost:4181|4182 --route <r> --width <w>
--runs 3`; base ef60705866 on 4181, tip 947dc07ca on 4182, both `npm run build` + `npx vite preview`; alone on the
machine, 2026-12-08 21:28 to 21:33 UTC; dropped = frame interval over 25 ms under a fourfold slowdown):

| page, width | base: dropped of frames, 3 runs | tip: dropped of frames | base worst | tip worst | twice base worst |
|---|---|---|---|---|---|
| /terms 1440 | 2, 0, 1 of 153 | 0, 4, 1 of 324 | 2 (1.31%) | 4 (1.23%) | 4 |
| /terms 390 | 0, 0, 1 of 321 | 0, 0, 0 of 465 | 1 | 0 | 2 |
| /privacy 1440 | 0, 1, 0 of 153 | 3, 2, 0 of 342 | 1 (0.65%) | 3 (0.88%) | 2 |
| /privacy 390 | 0, 1, 0 of 351 | 0, 0, 1 of 498 | 1 | 1 | 2 |

Re-measured, interleaved base/tip/base/tip, /privacy 1440 (21:31 to 21:33 UTC): base 0,1,0 and 0,1,0 of 153; tip
0,1,2 and 0,0,1 of 342. Over nine runs each: base worst 1, tip worst 3 (once in nine; the other eight 0 to 2).
THE STOP: by the rule as written (dropped frames over twice the base's worst) /privacy at 1440 passes it, 3 against 2,
in one run of nine. By rate it does not (0.88% against a ceiling of 1.31%): the tip's scroll is 342 frames against the
base's 153 (the reading sheet makes the page more than twice as long at 1440), so a count compares unequal lengths.
At 390 the tip paints far less (48 paints against 1,287 on Terms; raster 591 ms against 1,161 to 1,367). At 1440 it
paints more (1,307 paints, raster 4.5 to 4.9 s, against 339 and 1.8 to 2.2 s), over the longer scroll.
THE CHAIR RULES: count or rate. This seat does not read the rule its own way; the join's merge (the plan's last step
of unit 4) is NOT done, and waits on the ruling.

PART 3'S GATES BY NAME (`npx vitest run $(cat <tools>/gates.txt)`, 80 files): base ef60705866 9 red in 5 files, tip
947dc07ca 8 red in 4 files: the same eight (phoneChromeFloor census; architectureFreshness x2, the migration count;
proseCorpusBytes x2; dossierProseManifest x3); the base's ninth is the walker, cured by unit 3b. None names a file of
this lane.
EVERY TEST THAT READS App.jsx OR pageBackgrounds.js (the same grep: 49 files now, the 47 and unit 1a's two), base
f4f458a8c7 beside tip 947dc07ca: base 7 red in 4 files, tip 6 red in 3: the same six (the census, its body identical
by md5 5335babb8a35f646; proseCorpusBytes x2; dossierProseManifest x3); the walker cured. 1,369 passed on the tip
against 1,344 on the base (unit 1b's 24 arms, and the 3b file's own).

FOR THE OWNER'S SIGNING (a figure that rises; signed by no one here; `python3` over each `dist`, gzip level 9; first
paint = the 9 js and css files index.html names; the whole = every js and css file under assets):

| build | first paint raw | first paint gzip | whole raw | whole gzip |
|---|---|---|---|---|
| base ef60705866 (reproduced here to the byte) | 1,240,678 | 394,190 | 26,719,293 | 8,565,544 |
| SITE-GROUND 4's tip 2091b27206 (its record) | 1,241,440 | 394,460 | 26,744,260 | 8,569,770 |
| this tip 947dc07ca | 1,241,609 | 394,523 | 26,744,429 | 8,570,079 |
| this tip less the base | +931 | +333 | +25,136 | +4,535 |

Unit 1b's own share (947dc07ca less 2091b27206, `pageBackgrounds.js` rides the first paint): +169 raw, +63 gzip.

### SITE-GROUND 5: CLOSE

`SITE-GROUND 5 STOP <unit 4: the scroll cost, count or rate>`. Built and pushed: unit 1b (bd50d18cc), unit 3b's
remainder (947dc07ca). Left: the chair's ruling on the scroll cost; then the join's merge
(`git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit FETCH_HEAD`, the gates of part 3 and the 49
again, its sha said). WHAT A PAGE LANE DOES NEXT: Create's lane lists its two forms by "HOW A VIEW LISTS ITS PAGES"
item 7; the Gallery and the Compendium list their pages by items 1 to 6.

## SITE-GROUND 6

HEAD c9d474ebd5e625547bc32a77dddbab1dc85182e4 (the lane's tip 04e83c59b6320a0cb91da83354c0ebfe59c37198 merged with the
join `lane/fourth-join-2026-12-06` at c9d474ebd5e625547bc32a77dddbab1dc85182e4: a fast-forward, the join holds the tip).
Seated 2026-12-08 ~22:45 UTC to cure THE DEFECT OF THE WASH: `isolation: isolate` on a washed `main#main-content` makes
`<main>` a stacking context, so every fixed layer mounted inside it is painted under the shell's parts whatever its own
z-index (the e2e case "the generation reveal covers the in-flow phone footer; ..." in `e2e/pinned-footer.spec.js`).
The container had no `node_modules`: `npm ci` (589 packages) before any build.

### UNIT 1 (a): THE CENSUS OF FIXED LAYERS (`tools/fixedLayers.mjs`; its output `paint-order/census.txt`)

`node docs/chair/2026-12-08/seventeenth/site-ground/tools/fixedLayers.mjs` scans `src` (tests excluded) for every
`position: fixed`, and every sticky that carries a z-index, in CSS and in style objects; reads the z-index of the same
rule or object; and says where the layer mounts by the import graph from `src/App.jsx`: `main` (App's route block,
`<main id="main-content">` at App.jsx 750 to 817, and all it reaches), `shell` (App outside that block, and all it
reaches), `body` (a file that calls `createPortal`). A stylesheet's layer mounts where its rule's classes are used.
Its figures: 66 declarations; mounted in main 40, in the shell 27 (a module reached both ways counts in both), carried
to the body 1 (`AvailableAtLaunchDialog`, z 310), not reached from App 3 (`StaleDeployNotice`, `Toast`, the door tab).
Distinct z-index inside `<main>`: auto, 0, 1, 10, 40, 45, 60, 90, 100, 120, 300, 310, 420, 900, 1000, 1100, 4000, 9100.
In the shell: auto, 35, 50, 60, 100, 200, 260, 300, 900, 910, 1000, 1100, 2000, 9500, 10000, 99999 (and the footer's
own `narrow ? 2 : 50`). The shell's parts by the census: the header (ArrowHeader.jsx 198, sticky, z 50; its hang 231,
z 35), the footer (App.jsx 842: sticky z 50 on the desk, the pinned form; relative z 2 below 1024, the in-flow form),
the phone's bar (App.jsx 665, fixed z 100), the scroll buttons' stack (App.jsx 862, fixed z 200).
Read with care: a row reads `auto` when its own style object names no z-index (PostGenCoach 253 is the dragged branch
of the object whose z 900 the script reads at 255; WorldMapTour 85 to 97 sit inside its own z 4000 layer;
`useFloatingCard` returns a position its caller layers). No layer the census finds carries `z-index` below 0.

### UNIT 1 (b): THE PAINT ORDER TABLE (`tools/paintOrder.mjs`; outputs `paint-order/terms-<width>-base.json`)

`node <tools>/paintOrder.mjs --base http://localhost:4181 --route /terms --width 1440|390 [--json]`, on the production
build of c9d474ebd served by `vite preview`. The shell's parts, and a stand-in (fixed, inset 0, opaque) at every
distinct z-index of the census at each mount point (35 stand-ins: main 18, shell 16, body 1). For every part against
every stand-in (at the part's centre) and every stand-in against every stand-in of ANOTHER mount point (at the
screen's centre): which is PAINTED on top, by the e2e's own probe (pointer-events lifted for one hit-test), first on
the washed page and then on the same page with `page-wash` taken off the wrapper. Pairs within one mount point share
every ancestor and are not read. Desk: scrolled a third down (header, pinned footer, both buttons in view); phone: a
third down and at the end (the in-flow footer in view).

| width, place | cells | DIFFER |
| --- | --- | --- |
| 1440, a third down | 462 | 146 |
| 390, a third down | 429 | 136 |
| 390, at the end | 463 | 151 |

THE DIFFERING CELLS (the same law at both widths): on the washed page every layer mounted inside `<main>` with a
z-index above 0 is painted UNDER every shell part and every shell layer and body layer that it should be over:
under the header and the pinned footer (main z 60 to 9100), under the phone's bar (main z 100 to 9100), under the
in-flow footer (main z 10 to 9100: the reveal's 45 among them, the e2e's red), under the scroll buttons (main z 300 to
9100), under a shell layer of z s (every main z above s, and main z 1 to 9100 against a shell layer of z auto), and
under the body's dialog at 310 (main z 420 to 9100). Unwashed, each of those is on top. main z auto and z 0 do not
differ (they lie at level 0 either way). No cell where the shell or body is on top unwashed turns over.

### UNIT 2: THE CURE (in `src/styles/siteWash.css` alone)

THE CURE: `<main>` under the wash forms no stacking context (no `isolation`), the paper (`main::before`) has no
z-index and is painted first of `<main>`'s in the page's own order, and every child of `<main>` is positioned without
a z-index (`.page-wash main#main-content > * { position: relative; }`), so the content is painted over the paper and a
fixed layer anywhere inside keeps its z-index against the whole page. A child's inline position (a layer mounted on
`<main>` itself) wins over the rule. The census finds no fixed layer inside `<main>` positioned by a stylesheet, and no
negative z-index in `src`.

THE PAINT ORDER TABLE AFTER (the cure injected on the base build first; then the tip): DIFFER 0 of 462 (1440),
0 of 429 (390, a third down), 0 of 463 (390, at the end).

RED FIRST, AND A FINDING. The named e2e case is red word for word on the base, on the tip, and at ef60705866 (run in a
scratch worktree): it looks for the footer's Terms as `footer nav[aria-label="Footer"] button`, and Terms has been an
`<a>` since 886b4900f (2026-12-06), so it throws (getBoundingClientRect of undefined, spec line 627) before it reads any
paint. It stays word for word (the chair told). A scratch copy, untracked and deleted, with only `button` read as `a`:
RED on the uncured tree, GREEN on the cure.
MY ARM (`e2e/pinned-footer.spec.js`, "on a washed page every fixed layer is painted against the shell and the other
layers as on a page without the wash"): the table's differing cells (`paint-order/terms-<width>-base.json`) read on
/privacy at 1440 (a third down) and 390 (at the end), each must show the unwashed winner. RED on the uncured tree (spec
line 740), GREEN on the cure.
PLANTS: `isolation: isolate` put back on the washed `<main>`: the scratch copy of the named case RED and my arm RED.
`isolation: isolate` on the wrapper (`.page-wash.parchment-bg`): my arm RED, 22 cells at 1440, 6 of them the body
dialog's (z 310) and the rest the scroll buttons' (the stack mounts outside the wrapper).

PROOFS (base = e4fe25002 built by the proof tool, tip = this tree):
(ii) Off the paper on the tip: /terms 0 at 1440 (136 boxes, 7 screens) and 0 at 390 (188, 11); /about/guide 0 at 1440
(503, 21) and 0 at 390 (603, 29). Plant `.sg .sg-prose { margin-left: -400px }` counts 788,972 px (/terms 1440) and
1,770,078 px (/about/guide 1440); at 390 that plant pushes the block off the screen (not counted), and
`.sg .sg-prose { position: relative; top: -600px }` counts 3,629 px on /terms 390; on /about/guide 390 neither that
plant nor `.sg .sg-sheet > *:first-child { position: relative; top: -400px }` was counted (both move the block out of
the counted area): no plant of mine bites there.
(iv) Print on /terms 1440, base beside tip: ground share 0.0006 and 0.0006 (3,208 px each), PDF 579,772 and 579,772
bytes, 3 pages and 3.
(v) By name: viewGrounds, viewPages, pageBackgrounds, washOutlines, washWrapper, viewPageGround, siteGrammarSheet:
7 files, 392 tests passed; `node scripts/generate-wash-outlines.mjs --check` OK (6 outlines).
(vi) First paint: the blocking stylesheet `index-CgM5Al90.css` 19,742 bytes, the same hash base and tip; index.html
8,395 bytes both, one line differs: the entry script's hashed name (the chunks that import siteWash.css name its new
hash; the entry is 502,705 bytes both).
(i) the pixel proof and (iii) the scroll proof: in the next STATE push.

### UNIT 3: THE SCROLL TOOL NAMES ITS FRAMES (`tools/scrollCost.mjs`)

New options, all off by default: `--save <file>` (each run's frame intervals and trace figures to a run file),
`--from <file>` (no browser: the lines again from a run file), `--frames` (each dropped frame named `p<pass>#<place>:<ms>`
and each line given point 4's figures: the start of a pass (its first four frames), the rest of a pass, raster ms a
frame), `--ref <url>[,<url>]` (the reference run TURN ABOUT with the page in the one sitting; with `--frames` the three
readings of point 4 printed at the end, each with its counts and named frames, page beside reference; `--ref-kind
base|accepted` sets how (ii) bounds). The counting (an interval over 25 ms) is the same code on the same intervals.
PROOF (tip build, /terms 1440, one run, `--save`): the live line and the `--from` line are equal byte for byte; the
line's keys equal the old tool's (run from HEAD's copy, then deleted); with `--frames` on the same run file: dropped 10,
named 10 (start 2 + rest 8 = 10), the first named `p1#4:33.3 p1#44:33.4 p1#45:33.3 p1#46:33.4 p1#48:33.3 p2#2:33.3`.

### SITE-GROUND 6: CLOSE (`SITE-GROUND 6 STOP <unit 2: the chair's proofs (a) to (c), the named case on the join, (i), (iii)>`)

Built and pushed: unit 1 e4fe25002, unit 2 ffe61c76e (the cure), unit 3 cf9431f39, unit 4 759c87e64. The seat closes at
its context line; a successor builds from here. THE CHAIR'S RULING, 2026-12-08 23:12 UTC (recorded whole in substance):
1. THE NAMED CASE. Do not edit the spec. JOIN-REDS 4's commit 057d844dc (`lane/join-reds-build-2026-12-08`) re-points the
   helper's locator to `a[href]`; JOINER 14 merges that lane into the join and the chair sends its sha. THEN merge the
   join (`git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit FETCH_HEAD`): the case as the join then
   holds it is the red first: RED on the merged tree with the cure's commit (ffe61c76e's siteWash.css hunk) reverted in a
   scratch worktree, GREEN at the tip. Until then the scratch copy (button read as a) stands as the evidence. The
   chair corrects the record "green at ef60705866" (red there for the locator).
2. THREE PROOFS THE CURE NEEDS BESIDE THE TABLE:
   (a) AN AUTHORED POSITION WINS: write the rule at zero specificity, e.g. `.page-wash main#main-content > :where(*)` is
   NOT zero (it is (1,1,1)); the rule must be `:where(.page-wash main#main-content > *) { position: relative; }` or
   another zero-specificity form, and the sheet's law (`tests/design/siteGrammarSheet.test.js`: every selector begins
   with `.page-wash`) must be read for whether `:where(` is admitted (if not: a STOP row to the chair, not a change of the
   law). The rule as written today: `.page-wash main#main-content > *`, specificity (1,1,1). Hold it with an arm: a direct
   child of `<main>` whose own class says `position: sticky` computes `sticky` on a washed page.
   (b) NO z-index WAKES UP: on every washed page (terms, refunds, privacy, first-hundred, about-what-this-is, roadmap,
   about-guide, and generate's listed pages), each direct child of `<main>`: computed `position` and `z-index`, base
   beside tip; a child whose z-index at the tip is not `auto` is named, with `paintOrder.mjs` run on that page.
   (c) NO BOX MOVES BECAUSE ITS CONTAINING BLOCK DID: at the base, every element under `<main>` whose offsetParent is
   `<main>` (at rest, and once with each control that opens something pressed: `aria-haspopup`, `aria-expanded`, a help
   mark): its box base beside tip, equal or named. Where `<main>` has one child whose box equals `<main>`'s own, say so.
3. UNIT 4's item 10 then carries (a), (b) and (c) for the lane's own washed pages, and the proof tool on the lane's
   pages before the cure beside after: 0 pixels.
UNIT 2's (i) THE PIXEL PROOF, finished after the close was written: proofPages.mjs, base e4fe25002 beside the tree
with the cure, every page of the list at 1440 and 390: "150 page-widths compared; 0 differ" (compare exit 0): 0 pixels
on every page, washed and not. STILL OPEN FROM UNIT 2: (iii) THE SCROLL PROOF
by item 11 of "HOW A PAGE TAKES THE GROUND" on /terms, /about/guide and the longest washed page (the guide by the proof
tool's heights: 21 screens at 1440), base beside tip, `--frames --ref <base build>/<route>`, three runs at least.
HOW THIS SEAT RAN THINGS (the container had no `node_modules`: `npm ci` first): e2e by name with the installed browser,
the repository pins Playwright 1.60 whose build 1223 is not installed: make a scratch folder with
`ln -s /opt/pw-browsers/chromium_headless_shell-1243 <dir>/chromium_headless_shell-1223`, the same for `chromium-1223`
and `ffmpeg-1011`, then `PLAYWRIGHT_BROWSERS_PATH=<dir> sh scripts/gate-tail.sh npx playwright test
e2e/pinned-footer.spec.js --project=chromium -g "<name>" --trace off --reporter=line`.
WHAT A PAGE LANE DOES NEXT: Create's forms may take the wash once (a) to (c), (i) and (iii) stand and the named case is
green on the join; until then a page lane follows items 10 and 11 and gives `<main>` and its wrapper no stacking context.

## SITE-GROUND 7

`git rev-parse HEAD` at the seat's start: 38a60c45addce3823e5cdd499b77629799a07cdc (the remote lane's tip; the
container's checkout stood at 91ebd67cf and was fast-forwarded to it, the tree clean). The lane's one writer from
2026-12-08 23:27 UTC.

### UNIT 1: THE JOIN MERGED; THE NAMED CASE RED, THEN GREEN

THE JOIN: `lane/fourth-join-2026-12-06` at 5d8f21c642 (it holds the build reds' cures, 8a11d9a605, and the locator's
re-point, 057d844dc). Merged without a conflict: 6d9a8461bb (7 files from the join: the named case's helper, the
landing fixture's generator, settlementContentRuntime.js, silentFamilyRenders.test.jsx and three STATE files).
STEP 9 ON THE MERGE: the join changed neither `WASH_NAMES` nor `VIEW_GROUNDS` (pageBackgrounds.js is not in the
merge's diff), so every lane's entries stand as this lane had them; `node scripts/generate-wash-outlines.mjs --check`:
OK, 6 outlines (terms, privacy, first-hundred, about, roadmap, guide).
THE NAMED CASE, as the join holds it ('the generation reveal covers the in-flow phone footer; the desktop band shows
over it like the header'), the spec not edited:
RED on the merged tree with the cure's hunk of `siteWash.css` (ffe61c76e) reverted by `git apply -R` in a scratch
worktree (detached, nothing committed there, deleted after): line 657, expected `{ inView: true, reveal: true, terms:
false }`, received `reveal: false, terms: true` (the footer's Terms painted over the reveal). GREEN at the merge.
THE ARM ('on a washed page every fixed layer is painted against the shell ...'): GREEN at the merge; RED on the same
scratch worktree (line 744, the differing cells show the washed winner).
By name, the seven files (viewGrounds, viewPages, pageBackgrounds, washOutlines, washWrapper, viewPageGround,
siteGrammarSheet): 7 files, 390 passed, 2 skipped (392). The 2 skipped are siteGrammarSheet's two cases that read a
production build's `dist/` (none in this container at that hour); they run in unit 2 after the build.

### UNIT 2: PROOF (a), AN AUTHORED POSITION WINS: STOP (a row for the chair; nothing built)

THE LAW READ (`tests/design/siteGrammarSheet.test.js`, `breaches(css, '.page-wash')`): every selector of siteWash.css
must match `^\.page-wash(?![\w-])`. A selector beginning `:where(` is a breach, and no selector that begins with
`.page-wash` can be of zero specificity (it carries (0,1,0) at least). So the ruled form cannot be written under the
law, and the law is not changed. Sent to the chair at 23:37 UTC with two law-keeping forms for its ruling, neither
built: (1) `.page-wash :where(main#main-content > *)`, (0,1,0): an authored one-class position ties and wins only by
source order (siteWash.css is a lazy chunk, so the tie likely goes to the wash): not a guarantee; (2) the rule inside
an `@layer` block: the law's reader takes `@layer` as an at-rule and reads the rule's selector as `.page-wash ...`;
`src` has no `@layer` anywhere, so every unlayered authored rule wins over it whatever its specificity (inline styles
too). This seat recommends (2). The arm ("a direct child of `<main>` whose own class says `position: sticky` computes
`sticky`") is red on the rule as it stands and is written with the ruled form, not before. TODAY no washed page has an
authored position on a direct child of `<main>`: each has one child, `div.sg`, `static` at the base (proof (b) below).

### UNIT 3: PROOFS (b) AND (c) ON EVERY WASHED PAGE; THE TOOL; ITEM 10 REWRITTEN

THE TOOL: `tools/mainChildren.mjs` (its head is its usage). One command on any tree:
`node docs/chair/2026-12-08/seventeenth/site-ground/tools/mainChildren.mjs --out <file.md>`: the base is the tree's
HEAD less the cure's hunk of siteWash.css (ffe61c76e, reversed in a scratch worktree that is removed after; `--base
<commit>` and `--revert <commits>|none` change it), the tip is the tree as it stands; both built (`--mode e2e`); the
pages are the ones the TIP's VIEW_GROUNDS lists (a view listed by page is named as not taken); 1440 and 390. Exit 0
when it names nothing.
THE RUN on the merged tree (base d8f40ec99 less ffe61c76e's hunk, tip d8f40ec99), the table whole in
`paint-order/main-children.md`: the seven washed pages (terms, refunds, privacy, first-hundred, about-what-this-is,
roadmap, about-guide; `generate` lists no page), 14 page-widths: `NAMED 0`, exit 0.
(b) On every page and width `<main>` has ONE child, `div.sg`: `static/auto` at the base, `relative/auto` at the tip.
No z-index wakes (none is authored on it), so `paintOrder.mjs` had no page to be run on.
(c) On every page and width the one child's box EQUALS `<main>`'s own (the table says so on each row), and every
element whose offsetParent is `<main>` at the base keeps its box at the tip (0 differ on all 14; e.g. /about/guide
1440: 415 of 415 equal). No washed page has a control inside `<main>` that opens something (`[aria-haspopup]`,
`[aria-expanded]`, `summary`, `[data-help]`: 0 on each, base and tip), so only the rest state was read; the tool's
pressed path is in it and ran on no page.
PLANT (the tool bites): the tip build's copy, the cure's rule made `position:relative;z-index:2;margin-left:40px`,
`--only /terms --widths 1440`: exit 1, (b) names `div.sg z-index 2 at the tip` with the paintOrder command, (c) names
68 of 68 boxes (and says which lost `<main>` as their offsetParent).
`siteGrammarSheet.test.js` with a build in `dist/`: 18 passed (its two dist cases ran).
ITEM 10 of "HOW A PAGE TAKES THE GROUND" is rewritten on the ruling (C).

### UNIT 4: THE SCROLL PROOF (item 11, the chair's rule of 22:42 UTC): A FINDING ON /terms AT 390, (iii)

THE SITTING: the tip build (d8f40ec99, `--mode e2e`, the cure in; the dist the unit 3 tool built) served on 4180, the
reference the page's own base, e4fe25002 (the lane before the cure, built `--mode e2e` in a scratch worktree, removed
after) on 4190; every base page is at least two screens long (terms 7 at 1440, guide 21). Page and reference turn
about: `node <tools>/scrollCost.mjs --base http://localhost:4180 --route <r> --width <w> --runs 3 --frames --ref
http://localhost:4190<r> --save <file>`. The lines whole: `scroll-cure/three_*.txt` (23:40 to 23:48 UTC) and
`scroll-cure/ten_*.txt` (23:48 to 00:13 UTC). Page beside reference; (iii) gives the start-of-pass frames named.

THREE RUNS (23:40 UTC):
- /terms 1440: (i) 16.817 beside 17.356 ms a frame PASS; (ii) 6 of 324 (0.0128) beside 8 of 324 (0.0224), bound
  0.0448 PASS; (iii) middle run 0.33 a pass (p1#4) beside 0.67 PASS.
- /terms 390: (i) 1.499 beside 1.473 PASS; (ii) worst run 2 dropped of 465, 1 after the start (p1#33), so the
  one-frame clause passes it; (iii) FAIL: middle run 0.33 a pass (p3#2:33.4) beside 0 (none dropped).
- /about/guide 1440: (i) 20.43 beside 19.98 PASS; (ii) 24 of 1065 (0.018) beside 42 (0.0361), bound 0.0722 PASS;
  (iii) 1.67 beside 1.67 PASS.
- /about/guide 390: (i) 2.237 beside 2.163 PASS; (ii) 8 of 1425 (0.0028) beside 8 (0.0042) PASS; (iii) FAIL: middle
  run 1.33 a pass (p1#4:33.4 p2#1:27.8 p3#1:26.9 p3#2:33.3) beside 0.67 (p1#4:33.3 p2#2:33.3).
TWO READINGS FAILED, so by the rule ONE FRESH SITTING OF TEN RUNS OF EVERY ROW (23:48 UTC):
- /terms 1440: (i) 21.356 beside 19.926 (7% above; bound 25%) PASS; (ii) 21 of 324 (0.0577) beside 26 (0.0705),
  bound 0.141 PASS; (iii) 0.33 (p1#4:49.9) beside 1 (p1#4 p2#3 p3#2) PASS.
- /terms 390: (i) 1.734 beside 1.664 PASS; (ii) 3 of 465 (0.0044) beside 5 (0.0066), bound 0.0132 PASS;
  (iii) FAIL: middle run 0.67 a pass (p2#2:33.3 p3#2:33.4) beside 0.33 (p3#2:33.4).
- /about/guide 1440: (i) 22.414 beside 22.291 PASS; (ii) 67 of 1065 (0.0589) beside 90 (0.0798), bound 0.1596
  PASS; (iii) 1.67 (p1#4 p2#1 p2#3 p3#1 p3#2) beside 1.67 (p1#4 p2#1 p2#2 p3#1 p3#3) PASS.
- /about/guide 390: (i) 2.304 beside 2.278 PASS; (ii) 9 of 1425 (0.0042) beside 7 (0.0028), bound 0.0056 PASS;
  (iii) 1 (p1#4:49.9 p2#1:38.6 p3#1:37.0) beside 1 (p1#4 p2#3 p3#2) PASS.
THE FINDING (sent to the chair; it holds the close): /terms at 390, reading (iii), failed in both sittings, by one
dropped frame at the start of a pass on the middle run (three runs: 1 beside 0; ten runs: 2 beside 1); each dropped
frame is one missed frame (33.3 ms). Every other reading of both sittings passes, the guide at 390 included in ten
runs. WHAT I INFER, NOT MEASURE: the cure takes the stacking context off `<main>` and the z-index off the paper, so the
first frames of a pass may composite the paper differently on the phone; the size (one frame in a pass's first four,
the base dropping the same frame p3#2) is at the edge of the reading's resolution. Not loosened, not re-run beyond the
rule's one sitting. Caveat: the reference e4fe25002 is also before the join's merge (the join's diff touches no
stylesheet and no washed page's file).

### UNIT 5: THE READER'S TABLE

EVERY TEST AND SPEC CASE THIS LANE ADDED OR EDITED (SITE-GROUND 1 to 7, read from the lane's commits), with its last
run on this seat's tree (6d9a8461b and on; by name):
| file | added / edited | last run here |
| --- | --- | --- |
| tests/config/viewGrounds.test.js | added, edited | green (7 files: 390 passed, 2 skipped (dist), then 18/18 in siteGrammarSheet with a build) |
| tests/config/viewPages.test.js (+ viewPages.today.json) | added, edited | green (in the 7) |
| tests/build/washOutlines.test.js | added, edited twice | green (in the 7) |
| tests/components/washWrapper.test.jsx | added, edited | green (in the 7) |
| tests/components/viewPageGround.test.jsx | added, edited | green (in the 7) |
| tests/design/siteGrammarSheet.test.js | added, edited twice | 18 passed with `dist/` built |
| tests/config/pageBackgrounds.test.js | read (not edited) | green (in the 7) |
| tests/components/privacyPolicyParity.test.js | edited twice | green |
| tests/design/legalLinkInk.test.jsx | edited three times | green |
| tests/copy/pins/legal-terms.txt, legal-privacy.txt (read by legalTextPin.test.jsx) | edited 2 and 3 times | green |
| tests/lint/presumedThings.widened.register.json (read by presumedThings.walker.test.js) | edited twice | green |
| (those four together: 4 files, 55 passed) | | |
| e2e/pinned-footer.spec.js, case 'on a washed page every fixed layer is painted against the shell and the other layers as on a page without the wash' (THE ARM) | added (SITE-GROUND 6, ffe61c76e) | GREEN at the tip, RED uncured (line 744) |
| e2e/pinned-footer.spec.js, case 'on a washed page no direct child of main is given a position by a stylesheet the wash would override' (PROOF (a), re-cast) | added (SITE-GROUND 7) | GREEN at the tip; the plant `.sg { position: sticky }` RED, naming page, child and rule |
| e2e/pinned-footer.spec.js, case 'the generation reveal covers the in-flow phone footer; the desktop band shows over it like the header' (THE NAMED CASE) | not edited by this lane (its helper re-pointed by JOIN-REDS 4, 057d844dc, through the join) | GREEN at the tip, RED uncured (line 657) |

THE GUARANTEE, BEFORE (the tree before the cure, e4fe25002, as the defect read): on a washed page `<main>` is a stacking
context (`isolation: isolate`), so a fixed layer mounted inside it is painted under the footer and the header whatever
its z-index.
THE GUARANTEE, AFTER, word for word (T-50): "ON A WASHED PAGE, EVERY FIXED LAYER THE PRODUCT CAN SHOW, wherever it is
mounted, IS PAINTED OVER AND UNDER THE SHELL'S PARTS AND EVERY OTHER LAYER EXACTLY AS ON A PAGE WITHOUT THE WASH. AND
EVERY WASHED PAGE IS, AFTER THE CURE, EQUAL TO THE PIXEL TO ITSELF BEFORE IT, at rest." HELD BY: the paint order table
(0 differing cells at 1440, 390 a third down, 390 at the end), the arm, the named case, the pixel proof (150
page-widths, 0 differ), proofs (b) and (c) (NAMED 0 on the 7 washed pages), and proof (a) as the chair re-cast it
(the case below: no authored position on a direct child of `<main>` loses to the wash in silence). NOT YET HELD: the
scroll finding on /terms 390 (iii).
THE PLANTS AND THEIR REDS: `isolation: isolate` back on the washed `<main>`: the named case (scratch copy) RED, the arm
RED (SITE-GROUND 6). `isolation: isolate` on the wrapper: the arm RED, 22 cells at 1440 (SITE-GROUND 6). The cure's
hunk reversed on the merged tree: the named case RED (line 657), the arm RED (line 744) (SITE-GROUND 7). The cure's
rule given `z-index:2; margin-left:40px` in a copy of the tip build: mainChildren.mjs exit 1, (b) names the z-index,
(c) names 68 of 68 boxes (SITE-GROUND 7). Off-the-paper plants: SITE-GROUND 6's (ii).

### FOR THE OWNER: WHAT A VISITOR SEES CHANGE

A fixed layer, such as the generation's reveal, now covers the phone footer on a washed page (Terms, Refunds, Privacy,
The First Hundred, About, Roadmap, Guide), as it does on every other page of the site; before the cure the footer's
links showed through it. Nothing else moves: the pixel proof compared every page of the list at 1440 and 390, 150
page-widths, and 0 differ. Two things are the chair's to rule before this lane closes: the form of the rule that lets
a page's own authored position win (proof (a)), and one dropped frame at the start of a scroll pass on /terms on a
phone (unit 4's finding). [Amended after the chair's ruling of 23:39 UTC: proof (a) is ruled and built; only
the scroll finding is left for the chair.]

### UNIT 2 AFTER THE CHAIR'S RULING (sent 2026-12-08 23:39 UTC, read by this seat at 00:23 UTC): PROOF (a) RE-CAST, BUILT

THE RULING, in substance: NEITHER FORM. The law stands and the rule stays as it is, at (1,1,1) (form (1) ties to
source order; form (2) would be the product's first cascade layer, and a browser that does not know the at-rule drops
the block, so the children of `main` lose their position and the content falls under the paper). PROOF (a) RE-CAST,
replacing the earlier wording: "AN AUTHORED POSITION ON A DIRECT CHILD OF `main` ON A WASHED PAGE NEVER LOSES TO THE
WASH IN SILENCE." The rule does not change, so the pixel proof and the paint order table are not re-taken.
(i) THE CASE, beside the arm in `e2e/pinned-footer.spec.js`: 'on a washed page no direct child of main is given a
position by a stylesheet the wash would override'. On every washed page reachable by its address (each whole view of
VIEW_GROUNDS at its ROUTES path, read from the source text: the 7 pages), for each direct child of `<main>`: every
rule of every stylesheet but the wash's own (rules under @media and other grouping rules read whatever the width)
that matches the child must not declare a position other than relative or static; inline positions are allowed.
Presence controls: the page is on the wash, the wash's sheet is there, more than 50 other rules are read, `<main>` has
a child. GREEN at the tip (with the named case and the arm: 3 passed). PLANT: `.sg { position: sticky; }` appended to
`src/styles/siteGrammar.css` (the class on each washed page's wrapper): RED, "/terms (terms): an authored position on a
direct child of main would lose to the wash", received `div.sg: .sg { position: sticky } (.../src/styles/
siteGrammar.css)`; restored byte for byte (`cmp` equal, the file not in `git status`). WASHED PAGES THE CASE CANNOT
REACH BY ADDRESS: none today (VIEW_GROUNDS lists no view by page; `generate`'s pages would need the flow's state, and
none is listed).
(ii) ITEM 10 now says where such a part goes: inside the page's wrapper, never on it.
(iii) FROM THE TABLE OF (b): no child's authored position is lost today: 0 of 7 (each washed page's one direct child
of `<main>`, `div.sg`, computes `static` at the base, at 1440 and at 390: 0 of 14 page-widths).

### SITE-GROUND 7: CLOSE

`SITE-GROUND 7 STOP <unit 4: the /terms 390 (iii) finding (ten-run sitting recorded)>`; proof (a) is built on the
chair's re-cast (above). Built and pushed: unit 1 d8f40ec99 (the join 5d8f21c642 merged as 6d9a8461b), units 2 and 3
f2b4f26ff, unit 4 91eaaf4df, unit 5 be3635f35, proof (a) re-cast this commit. A SUCCESSOR waits on the chair's word on
the /terms 390 finding (accepted, or a cure to find). HOW THIS SEAT RAN THINGS: as
SITE-GROUND 6's note (npm ci; the Playwright browser links in a scratch folder); the scroll sitting served the two
dist folders with a 12-line static server in the scratchpad (mainChildren.mjs's own `serve` does the same).

## SITE-GROUND 8

`git rev-parse HEAD` at the seat's start: ebb3d3b3082f7dda55ca47ebfa69820e9a3c62f7 (the container's checkout stood at
91ebd67cf and was fast-forwarded to the lane's tip, the tree clean). The lane's one writer from 2026-12-09 00:39 UTC.

THE CHAIR'S RULING ON THE PREDECESSOR'S ONE OPEN ROW, word for word: THE /terms 390 (iii) FINDING IS ACCEPTED AS NO
DIFFERENCE, AND THE CURE IS BUILT. Over the ten runs the tip dropped 17 starts (2,1,1,1,2,0,2,3,2,3) against the base's
14 (1,2,1,2,1,1,2,1,2,1), the same frame on both sides (the second after the jump); the means differ by 0.3 a run and
the standard error of that difference is 0.34, so the sitting cannot tell them apart; readings (i) and (ii) pass and
the Guide passes all three. The predecessor's close is re-named `SITE-GROUND 7 BUILT ebb3d3b30` by this ruling. HOW
THE CHAIR JUDGES A TEN-RUN SITTING FROM NOW ON (every lane): the three-run sitting's middle run stays the screen that
orders ten runs; on the ten runs a reading is a real finding when the page's mean exceeds the reference's by more than
twice the standard error of the difference (the square root of the sum of each side's variance over ten), and no
difference otherwise; a seat sends both lists of ten.

THE OWNER'S ORDER (2026-12-09, about the New password page): "Isn't the new border (on the right) way taller than it
needs to be. Can it be measured to be at an appropriate dimension according to the bottom text on display and width?
Can you do that for all such cases?"

### UNIT 1: THE MEASURE (`tools/paperSize.mjs`; its rows in `paper-size/measure-*.json`)

`node <tools>/paperSize.mjs --dist <built dist> --routes <r,...> [--widths 1440,390] [--ref /terms] [--json <file>]`
(its head is its usage). On a production build (`npm run build -- --mode e2e --outDir <dir>`; the postbuild
prerender looks for `./dist` and says so; the pages are served by the tool's own static server with the app's
fallback), each page at rest, scrolled to its end, in document pixels: LAST the bottom of the last thing (the lowest
visible element in `<main>` with its own text, or a control, image or drawing); FOOT the foot of the opaque paper
(main::before's box less `--wash-db`); FOOTER the footer's top; WIDEST the widest such thing; PAPERW the opaque paper's
width (the box less `--wash-dl` and `--wash-dr`, clipped to the screen); ROOM = FOOT - LAST; SLACK = PAPERW - WIDEST.
The reference is /terms (a long reading page). SHORT: ROOM above the reference's by more than 1 px; NARROW: SLACK above
the reference's (THE READING RELATION) by more than 1 px; each with the pixels.
The tip's seven washed pages from this tree's build; the sign-in family from a SCRATCH MERGE, never pushed
(`lane/site-page-signin-2026-12-08` at 1e024e67af merged `--no-commit` into ebb3d3b30 in a worktree under the
scratchpad; two conflicts, both shared lines: WASH_NAMES and VIEW_GROUNDS took both lanes' entries, the grammar
sheet's test took both describe blocks; the generator then wrote `wash-signin.css`, `--check` OK, 7 outlines).
Run 2026-12-09 00:43 UTC.

THE LONG PAGE'S ROOM (the chair asked it first): 80 px at 1440 and 64 px at 390 on /terms, /refunds, /privacy, /first-hundred,
/about/what-this-is and /about/guide (the sheet's bottom padding, 64 and 48, and the last paragraph's own bottom margin,
16); /roadmap 64 and 48 (its last thing, a span in a list, carries no margin of its own). NOT BETWEEN 16 AND 32 PX:
sent to the chair before any build (below). THE READING RELATION: 114 px at 1440 (paper 666 beside the 552 line: 57 a
side), 40 px at 390 (390 beside 350: 20 a side).

| page | width | last | foot | footer | widest | paperW | room | slack | SHORT | NARROW |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| /terms | 1440 | 3666 | 3746 | 3981 | 552 | 666 | 80 | 114 | - | - |
| /refunds | 1440 | 3666 | 3746 | 3981 | 552 | 666 | 80 | 114 | - | - |
| /privacy | 1440 | 3830 | 3910 | 4140 | 552 | 666 | 80 | 114 | - | - |
| /first-hundred | 1440 | 766 | 846 | 1064 | 552 | 666 | 80 | 114 | - | - |
| /about/what-this-is | 1440 | 5531 | 5611 | 5828 | 666 | 666 | 80 | 0 | - | - |
| /roadmap | 1440 | 1673 | 1737 | 1969 | 552 | 666 | 64 | 114 | - | - |
| /about/guide | 1440 | 10740 | 10820 | 11069 | 554 | 666 | 80 | 112 | - | - |
| /signin | 1440 | 825 | 889 | 1129 | 460 | 666 | 64 | 206 | - | NARROW +92 |
| /register | 1440 | 613 | 677 | 917 | 460 | 666 | 64 | 206 | - | NARROW +92 |
| /reset-password | 1440 | 510 | 660 | 900 | 460 | 666 | 150 | 206 | SHORT +70 | NARROW +92 |
| /set-new-password | 1440 | 456 | 660 | 900 | 460 | 666 | 204 | 206 | SHORT +124 | NARROW +92 |
| /verify-email | 1440 | 323 | 660 | 900 | 460 | 666 | 337 | 206 | SHORT +257 | NARROW +92 |
| /confirm-email | 1440 | 323 | 660 | 900 | 460 | 666 | 337 | 206 | SHORT +257 | NARROW +92 |
| /terms | 390 | 4925 | 4989 | 5178 | 350 | 390 | 64 | 40 | - | - |
| /refunds | 390 | 4925 | 4989 | 5178 | 350 | 390 | 64 | 40 | - | - |
| /privacy | 390 | 5256 | 5320 | 5505 | 350 | 390 | 64 | 40 | - | - |
| /first-hundred | 390 | 849 | 913 | 1088 | 350 | 390 | 64 | 40 | - | - |
| /about/what-this-is | 390 | 7289 | 7353 | 7527 | 350 | 390 | 64 | 40 | - | - |
| /roadmap | 390 | 2099 | 2147 | 2333 | 350 | 390 | 48 | 40 | - | - |
| /about/guide | 390 | 14303 | 14367 | 14567 | 350 | 390 | 64 | 40 | - | - |
| /signin | 390 | 843 | 891 | 1084 | 350 | 390 | 48 | 40 | - | - |
| /register | 390 | 634 | 682 | 875 | 350 | 390 | 48 | 40 | - | - |
| /reset-password | 390 | 559 | 651 | 844 | 350 | 390 | 92 | 40 | SHORT +28 | - |
| /set-new-password | 390 | 478 | 651 | 844 | 350 | 390 | 173 | 40 | SHORT +109 | - |
| /verify-email | 390 | 369 | 651 | 844 | 350 | 390 | 282 | 40 | SHORT +218 | - |
| /confirm-email | 390 | 369 | 651 | 844 | 350 | 390 | 282 | 40 | SHORT +218 | - |

READ: no washed page on this tree is SHORT or NARROW at either width (/about/what-this-is reads SLACK 0: a figure's
caption spans the whole sheet box; it is wider, not narrower). THE SIGN-IN FAMILY at 1440: every page NARROW by 92 px
(the lane's sheet is 572 px, 460 + 2 x 56, `signinSheet.css`, but the listing says `reading`, so the paper stands at
666); Reset SHORT by 70, New password by 124, Verify and Confirmed by 257 (the paper runs to 240 px above the footer
whatever the page holds); Sign in and Register fill their paper (their room, 64, is the reference's less the last
paragraph's margin, 16). At 390: Reset SHORT by 28, New password by 109, Verify and Confirmed by 218; none NARROW (the
phone's paper is edge to edge by design).

THE FIGURE SENT TO THE CHAIR BEFORE ANY BUILD (2026-12-09 ~00:47 UTC): the long page's room is 80 px at 1440 and 64 px at
390, not the 16 to 32 of "one line's room". This seat recommends building to the guarantee as written (the same room as
a long page: the sheet's bottom padding and the last thing's own margin), because a short page then matches a long one
exactly and no page that fills its paper moves; one line's room would move every long page's paper too. Unit 2 waits
on the chair's word.

### THE CHAIR'S RULING ON UNIT 1 (sent 2026-12-09 01:04 UTC; read by this seat at 01:03 UTC by its clock), in substance

1. (A): THE PAPER'S FOOT ON A SHORT PAGE IS THE LONG PAGE'S OWN: the same room under the last thing as a long page has
   today (80 px at 1440, 64 px at 390), then the same dissolve. One rule for every page; no page that fills its paper
   moves by a pixel. ("One line" was the chair's loose word to the owner; the owner has been told the figure.)
2. PROMISED TO THE OWNER IN ITS PLACE: New password THREE WAYS in one picture at 1440: "Today" / "Built: a long page's
   foot" / "One line's foot (24 px)". The third pane is a SCRATCH variant, never pushed as product. If he picks the
   third, every page's foot moves together in a later unit.
3. THE MECHANISM (below) IS ACCEPTED ON THESE GUARANTEES, each proved by running:
   (a) on every washed page that fills its paper, every box under main and the paper's own box equal to the pixel, base
       beside tip, at 1440, at one width between 640 and 1023, and at 390;
   (b) SITE-GROUND 7's proof (an authored position on a direct child of main never loses to the wash in silence) and the
       (b)/(c) tools (`mainChildren.mjs`) still read as at ebb3d3b30; SITE-GROUND 6's paint order unchanged (fixed layers
       read equal);
   (c) a page whose main has more than one direct child keeps every child on or off the paper exactly as today (say how
       the paper spans them);
   (d) main still reaches the footer and the footer does not rise: under a short page's paper the veiled painting runs to
       the footer;
   (e) no text stands on the dissolve at any width measured;
   (f) print unchanged;
   (g) no cost added at scroll: one three-run sitting on /terms, readings (i) and (iii), tip beside ebb3d3b30;
   (h) if the grid changes how any child's margin, percentage height or min-height resolves on any page, STOP and name
       the page.
   THE RED-FIRST CASE runs on this lane's own tree, which holds no short page: make a real washed page short inside the
   test (its own wrapper kept, its content taken out of the DOM).
   THE WIDTH NAME `form` AT 572 px, the value in one place: ACCEPTED. The law's and the config's lists of names take it
   (old beside new in STATE). The sign-in lane adopts it later, not this lane.
4. THE PHONE: build nothing there. Picture it two ways (today / the foot cut as in (A), in scratch) for New password and
   Confirmed.
5. ORDER: unit 2 (the build), then unit 3 (the three-pane New password first, ALONE, its sha to the chair at once).

### THE PAPER'S COST (a finding of the ground's own, open)

Named by SITE-PAGE PRICING 7 (the chair's words, in substance): what costs at a jump and at the start of a pass on a long
washed page is THE PAPER ITSELF. Its own layer (main::before, composited alone by `will-change: transform`), 1427 x 5123
px on Pricing at 1440, has its mask's turbulence filter rastered tile by tile: 160 to 170 ms of the window's 217 to 230
ms; the jump's frame 82 ms. With the mask off the frame stands at 32.5 ms (the base's figure); with will-change off it
is worse (99 to 133 ms). /terms pays the same paper at 63 percent of the area (jump 59 to 83 ms). The tool and its
12-row table: `lane/site-page-pricing-2026-12-08` at ab544cadee (`tools/jumpLayers.mjs`; that lane's STATE). OPEN: a
successor measures and cures it. Unit 2 here must not make it worse (guarantee (g)). (Inferred, not measured: a paper
cut to the content makes the layer SMALLER on a short page, never larger.)

### UNIT 2: THE BRIEF (not built; this seat's context will not carry the build and its eight proofs)

THE MECHANISM, worked out but not yet run; every line below is a design to prove, not a result:
- ALL IN `src/styles/siteWash.css`, inside `@media (min-width: 601px)` (the phone keeps today's absolute paper to the
  footer). Every selector begins `.page-wash` (the law).
- `<main>` (inline `flex: 1` from App.jsx, so it already reaches the footer: (d)) becomes
  `display: grid; grid-template-columns: minmax(0, 1fr); align-content: start;` (rows from the top; the leftover height
  below the rows is empty main, the veiled painting, down to the footer).
- THE PAPER stays `main::before`, `position: relative` (no z-index; it keeps `will-change` and the mask), placed
  `grid-area: 1 / 1` with the wrapper (`main > .sg`, also `grid-area: 1 / 1`). Stretched in the cell, its box is set by
  MARGINS against the cell, which equal today's absolute offsets against main: `margin-top: var(--wash-band)` (desk:
  minus the header's height), `margin-bottom: var(--wash-fband)`, `margin-left: calc(50% - var(--core-half) -
  var(--wash-dl))`, `margin-right: calc(50% - var(--core-half) - var(--wash-dr))` (percentages of a grid item's margin
  resolve against the cell's width, which is main's, so `--core-half`'s `100%` reads the same width as today; width by
  stretch = 2 x core-half + dl + dr, as today). Clear today's `top`, `bottom`, `left`, `width` there.
- PAINT ORDER (SITE-GROUND 6): `::before` and the wrapper are both positioned without a z-index, in main's step of
  positioned descendants, `::before` first in tree order: the paper is still painted first and the content over it.
  A non-positioned `::before` would NOT do: with the mask and will-change it is a stacking context painted in that
  same late step, after an unpositioned content box. Keep it positioned.
- ON A LONG PAGE the row's height is the wrapper's, which is main's own, so every box equals today's ((a)). ON A SHORT
  PAGE the row's height is the wrapper's content height, so the paper's foot is the wrapper's bottom less `--wash-fband`
  and the opaque foot is the sheet's bottom: the long page's room by construction ((A)).
- MORE THAN ONE DIRECT CHILD ((c)): no washed page has one today (SITE-GROUND 7: one child, `div.sg`, on all 7). Placing
  every child in `1 / 1` would stack them: instead give the wrapper `grid-row: 1` and let other in-flow children take
  the next rows, which leaves them OFF the paper where today they could lie on it. A successor must decide and prove
  (c) by a case with a second child (e.g. the paper `grid-row: 1 / span 2` is not general). Out-of-flow children
  (fixed, absolute) take no grid row; a fixed child with an `auto` inset takes its static position from the grid
  container's padding box, not after its preceding siblings: (h) must read every fixed layer mounted on main.
- THE WIDTH NAME `form`: `WASH_WIDTHS` in `src/config/pageBackgrounds.js` gains `'form'` (old `['reading','working']`,
  new `['reading','working','form']`); `siteWash.css` gains `.page-wash[data-sheet="form"] { --frame-max: 572px; }`
  (the value's one place; 460 px column + 2 x 56). Read every test that lists the widths (`viewGrounds`,
  `pageBackgrounds`, `siteGrammarSheet`'s "three widths") and say old beside new. No view of this lane takes it.
- THE RED FIRST: an e2e case beside the arm in `e2e/pinned-footer.spec.js`: on /terms (wrapper kept, the sheet's
  children but its head removed from the DOM) the opaque foot (read as `paperSize.mjs`'s `measureInPage` reads it) less
  the last thing's bottom equals the long page's room (80 at 1440) to the pixel, and the opaque paper's width less the
  widest thing equals the reading relation (114); on /terms whole, both hold. Red on the short one at ebb3d3b30 (the foot
  runs to main's bottom), green on the long; a plant for each relation (e.g. `margin-bottom` of the paper made 0; the
  data-sheet made `working`), restored byte for byte.
- THE PROOFS ((a) to (h)): `tools/mainChildren.mjs` (base ebb3d3b30) for (b) and boxes; the proof tool's fixed set
  (`proofPages.mjs`) at 1440, 800 and 390 for (a); `paperSize.mjs` for the room and widths; `offPaper.mjs` for (e) on
  the short variant too; `printMeasure.mjs` for (f); `scrollCost.mjs --runs 3 --frames --ref <ebb3d3b30>/terms` for (g).
- UNIT 3's pictures: the sign-in scratch merge (recipe in UNIT 1 above) with the listing's `width` changed to `form`
  IN THE SCRATCH TREE ONLY; New password's three panes first, pushed alone.

### SITE-GROUND 8: CLOSE

`SITE-GROUND 8 STOP unit 2`. Built and pushed: unit 1 4ac099d27 (the measure). The chair's ruling on unit 1, the paper's
cost finding and unit 2's brief are recorded above; nothing of unit 2 is built. HOW THIS SEAT RAN THINGS: `npm ci`; the
builds by `npm run build -- --mode e2e --outDir <dir>` (the postbuild prerender looks for `./dist` and fails, the vite
build itself is whole); the sign-in scratch merge by `git worktree add --detach <scratch> HEAD`, `git merge --no-commit
1e024e67af`, the two shared conflicts resolved by taking both lanes' entries, `node_modules` linked in; the worktree
removed at the close.

## SITE-GROUND 9

`git rev-parse HEAD` at the seat's start: 230f85e5298e9dcf9ba9b1b77673e3636ea67d28 (the container's checkout stood at
91ebd67cf and was fast-forwarded to the lane's tip, the tree clean). The lane's one writer from 2026-12-09 01:23 UTC.

### UNIT 2a: THE MECHANISM, MEASURED BEFORE ANY PRODUCT CHANGE (no product file is changed by this push)

THE TOOL: `node <tools>/mechanismB.mjs --base <served build> --routes <r,...> [--views 1440x900,800x900,1440x1400]
[--mech B|A2|C] [--second] [--json <file>]` (its head is its usage). On TODAY's build, each page scrolled to its end:
every box in the shell is read (every element under `<main>`, the fixed ones apart; every other child of the shell's
column; the painted wrapper; the footer's top; the document's height; the paper's box foot), the mechanism is applied IN
THE PAGE ONLY, and every box is read again. BETWEEN: the pixels from the paper's new foot down to the footer, against
the same region with the paper alone hidden (0: only the veiled painting stands there, nothing of main's own).
THE BUILD MEASURED: the sign-in scratch merge (this tree at 230f85e52 with `lane/site-page-signin-2026-12-08` at ITS
CURRENT TIP 2647d068dc, not the 1e024e67af of unit 1; merged `--no-commit` in a worktree under the scratchpad; the same
two shared conflicts, both taken whole; the generator wrote `wash-signin.css`, `--check` OK, 7 outlines); it holds this
tree's seven washed pages and the six sign-in pages. Run 2026-12-09 01:28 to 01:37 UTC. Rows: `mechanism/measure-*.txt`.

MECHANISM B (the chair's: at a desk under the wash, main's inline `flex: 1` lifted, main's min-height 0, the footer's
own `margin-top: auto`): `mechanism/measure-B.txt`, 39 rows.
(i) NOTHING under main depends on main's height: 0 boxes move on every page at every view (one row, /first-hundred at
    1440x1400, names an `hr.sg-rule` that is not displayed: a 0 x 0 box read at the scroll's top, which moved because the
    document shortened; not a dependent).
(ii) THE FOOTER RISES ON EVERY SHORT PAGE, BY ITS OWN HEIGHT: at 1440x900 Reset 900 to 814, New password, Verify and
    Confirmed 900 to 779 (121 px, the footer's height); at 800x900 Reset 900 to 814, New password 900 to 761, Verify and
    Confirmed 900 to 734 (the in-flow footer, up to 166 px); at 1440x1400 First hundred, Sign in, Register and the four
    others 1400 to 1279. The document shortens by the same. Pages that fill their paper: the footer to the pixel.
    WHY: today the footer of a short page stands BELOW the first screen. Main's floor (`.app-route-main`'s min-height,
    the viewport less the header, `src/index.css`) puts the footer's top at the viewport's foot; the shell's column
    (min-height 100vh) then holds the header, main and the footer, so the column is a screen plus the footer. Lift
    main's floor and the column's own 100vh holds the footer's FOOT at the viewport's foot: no top margin of the
    footer's own can take back its own height. The floor is there on purpose (index.css: "it keeps the IN-FLOW footer
    (below 1024 px) under the first viewport: without it the short Loading card lets that footer enter the viewport, and
    the resolved page then pushes it away"), and the wash's view is known before its chunk has landed.
(iii) BETWEEN = 0 on every row: under the paper's new foot only the veiled painting, to the footer.
(iv), (v) not run: (ii) decides.
B FAILS (d).

MECHANISM A (the brief's grid) AND A2 (this seat's variant: the grid of eight explicit auto rows, the paper kept
absolute with its own rules over all of them, `grid-row: 1 / -1`, so an in-flow second child would stay on it):
`mechanism/measure-second-child.txt`. With a REAL second child planted after `div.sg` (`margin: 20px auto; max-width:
400px`, one line of text), at 1440 and 800, on /terms and on New password: the footer and the document hold, but THE
CHILD'S BOX CHANGES: 400 px wide and centred today, 205 px under the grid (a grid item's auto margins shrink it to its
content), and sibling margins no longer collapse. That is (h): a grid changes how a child's margin resolves; on this
tree's pages no such child exists, but the post-generation coach is an in-flow child of main below 1024 px on the pages
its registry names. A (the brief's) also puts any in-flow second child in a second row, OFF the paper. A and A2: STOP
under (h) for any page that grows a second child; A under (c).

MECHANISM C (this seat's, measured): `<main>` UNTOUCHED (its floor, its flex, block flow; App.jsx not changed at all).
At a desk (min-width 640 px, so the band 601 to 639 and the phone are today's), in `siteWash.css` only:
`.page-wash main#main-content::after { content: ""; display: block; anchor-name: --wash-foot; }` (an empty block at
the end of main's flow, under its last in-flow child, whatever their number; a fixed or absolute child does not move it)
and `.page-wash main#main-content::before { bottom: calc(anchor(--wash-foot top) + var(--wash-fband)); }` (the paper's
foot set against it: CSS anchor positioning). The paper stays absolute, positioned, first painted; every other rule of
it untouched. `mechanism/measure-C.txt`, 39 rows: 0 boxes move under main on every page at every view; the footer and
the document to the pixel everywhere; BETWEEN 0 everywhere; the paper's foot on pages that fill their paper to the
pixel; on the short ones it rises to the content's: 1440x900 Reset 856 to 770, New password 856 to 717, Verify and
Confirmed 856 to 583 (the same feet B gave, the long page's room by construction); 1440x1400 First hundred 1356 to
1020, Sign in to 1085, Register to 873. With the planted second child: nothing moves, the paper's foot 856 to 775 on New
password. WHERE ANCHOR POSITIONING IS NOT SUPPORTED the declaration is dropped at parse and the paper is today's: never
worse than today. (Training knowledge, not checked live: Chrome and Edge 125 and later, Safari 26; Firefox I do not
know.) THE PAPER'S COST: no new layer; the paper's layer is smaller on a short page, never larger (inferred).

THE QUESTION (every mechanism, C included): A SECOND IN-FLOW CHILD AFTER THE WRAPPER, ON A SHORT PAGE. Today it stands on
the opaque paper (main fills to its floor). Once the paper ends with the content it stands where such a child stands on
a LONG page today: its lower part on the dissolve, because the room under the last thing is the wrapper's own bottom
padding, which a child after the wrapper does not carry (measured: the child's foot 799, the paper's box foot 775).
Guarantee (c) "exactly as today" and the ruling (A) "the long page's room under the last thing" cannot both hold for
that child; for a child before the wrapper, and for every fixed child, C holds (c). No washed page has such a child
today. THIS SEAT RECOMMENDS: C, with (c) read for a child after the wrapper as "as on a long page today", and the lane
rule (HOW A PAGE TAKES THE GROUND, item 10) amended: a part of the page that must stand on the paper goes INSIDE the
wrapper. Crux: whether the chair accepts a mechanism that is today's paper on a browser without anchor positioning.
SENT TO THE CHAIR 2026-12-09 ~01:40 UTC; NOTHING OF UNIT 2b IS BUILT UNTIL THE RULING.

### THE CHAIR'S RULING ON UNIT 2a (read by this seat 2026-12-09 01:49 UTC), in substance

B fails (d) and A fails (h), accepted as measured. C IS ACCEPTED on conditions: (1) the fallback inside the function,
`anchor(--wash-foot top, 0px)`, proved by two plants (the anchor's name taken away; the declaration taken away) on a short
and a long page, the paper as today's; (2) (c) re-read: a child of main AFTER the wrapper stands as such a child stands
on a LONG page today; before the wrapper, and every fixed child, exactly as today; item 10 amended (below); (3) the paper
follows its content without script, proved once on New password with its refusal lines shown; (4) which of WebKit and
Firefox the container runs; (5) why 640 and not 601, one line; (6) the phone as ruled, and one line on what the phone
would need to take C. Support, checked by the chair on the public tables 2026-12-09: Chrome and Edge 125, Safari 26,
Firefox 147; older browsers keep today's paper.

### UNIT 2b: BUILT (23d9bf3f3 the paper; 1a018761d the width name), PUSHED 1a018761d

THE CHANGE, `src/styles/siteWash.css` only (App.jsx and index.css untouched): inside `@media (min-width: 640px)`,
`.page-wash main#main-content::after { content: ''; display: block; anchor-name: --wash-foot; }` and
`.page-wash main#main-content::before { bottom: calc(anchor(--wash-foot top, 0px) + var(--wash-fband)); }`.
WHY 640 AND NOT 601: 640 is the product's own phone line (`useIsMobile`, max-width 639px), where the shell already
changes its padding, its nav and the coach's mounting; from 601 to 639 the page keeps today's paper (the desk's rules
with main reaching its floor), a third regime that changes nothing a visitor has today. THE BAND 601 TO 639 AFTER THE
BUILD: today's, by the media condition (not run).
THE PHONE (<= 600): nothing built. To take C there, the media condition alone would not do: the phone's paper is set by
its own rules (`--wash-band` 26 px, `--wash-fband` 36 px, the core edge to edge) and main's floor there includes the
bottom bar's reserve; the rule would move to a condition without a lower bound and the phone's room under the last
thing would be measured against its own long page (64 px at 390) first.

THE WIDTH NAME `form` (1a018761d): `WASH_WIDTHS` old `['reading', 'working']`, new `['reading', 'working', 'form']`;
`siteWash.css` gains `.page-wash[data-sheet="form"] { --frame-max: 572px; }` (the value's one place). No view of this
lane takes it. `tests/config/viewGrounds.test.js` "the widths are the two decided" became "the widths are the three
decided (form: the chair, 2026-12-09)", expecting `['form', 'reading', 'working']`.

THE READER'S TABLE (every test and e2e case this lane added or edited in this seat):
| test | before | after |
| --- | --- | --- |
| `tests/config/viewGrounds.test.js` | "the widths are the two decided": `['reading', 'working']` | "the widths are the three decided (form: the chair, 2026-12-09)": `['form', 'reading', 'working']` |
| `e2e/pinned-footer.spec.js` NEW | none | "on a washed page the paper ends with its content: a short page keeps a long page's room and the reading relation" (/terms at 1440x900 whole: room 80, slack 114; made short, the head and the last section kept: room 80, slack 114) |
| `e2e/pinned-footer.spec.js` NEW | none | "on a washed page a second child of main stands on the paper as today before the wrapper, and as on a long page after it" ((c) as re-read) |

RED FIRST AND THE PLANTS (Chromium, the e2e's own dev server, 2026-12-09 ~01:50 UTC; the project pins a headless shell
build 1223, the container holds 1243: this seat linked `/opt/pw-browsers/chromium_headless_shell-1223` to the 1243
directory, a container path, no browser installed):
- at 230f85e52's siteWash.css: the room case RED, the short page's room 267 (expected 80; the long page 80 and 114 held);
  the (c) case RED (the child after the wrapper -39 px against the paper's foot on the short page, 24 on the long one).
- at the tip: both GREEN.
- plant 1, the anchor's name taken away (the function resolves to its fallback): RED, the short page's room 267, today's
  to the pixel; the long page 80/114 held. plant 2, the declaration taken away: RED, room 267, the long page held.
  plant 3, the reading frame 666 made 700: RED on /terms whole, slack 148. Each restored byte for byte (sha256 of
  siteWash.css 1d638f6a1112fbe1 before and after).
GATES RUN: `tests/design/siteGrammarSheet.test.js`, `tests/config/viewGrounds.test.js`,
`tests/config/pageBackgrounds.test.js`, `tests/components/washWrapper.test.jsx`, `tests/build/washOutlines.test.js`,
`tests/config/viewPages.test.js` by name: exit 0 (through `scripts/gate-tail.sh`), on each commit's tree. The push hook
passed on each push.
THE OTHER ENGINES (point 4): `npx playwright --version` 1.60.0; WebKit does not launch (no executable at
`/opt/pw-browsers/webkit-2287`), Firefox does not launch (none at `/opt/pw-browsers/firefox-1522`); none installed.
PROVED IN CHROMIUM; IN SAFARI AND FIREFOX BY THE STANDARD ONLY.

THE GUARANTEES, WHERE EACH STANDS AT THIS CLOSE:
- (d) by construction (main untouched) and read in unit 2a's C rows (39 rows: the footer and the document to the pixel on
  all 13 pages at 1440x900, 800x900, 1440x1400); NOT re-run on the built tree.
- (h) the same 39 rows (0 boxes move under main) in the page; NOT re-run on the built tree.
- (c) as re-read: the e2e arm, green at the tip, red at the base.
- (A) the room: the e2e case, green.
- NOT RUN (the context line): (a) proofPages at 1440/800/390 base beside tip; (b) mainChildren.mjs and the fixed layers;
  (e) offPaper on the short pages; (f) printMeasure; (g) scrollCost on /terms; condition (3), New password with its
  refusal lines. Each is a command of the brief's (UNIT 2: THE BRIEF, "THE PROOFS"); the successor runs them on the tip.

### UNIT 3: THE PICTURES (first pane set pushed ALONE at a72590998)

`pictures-foot/new-password-1440-three.png`: New password at 1440x900, whole page, three panes: "Today" / "Built: a long
page's foot" / "One line's foot (24 px)". From the sign-in scratch merge (2647d068dc) with the listing's width `form`
IN THE SCRATCH TREE ONLY; the third pane cuts the sheet's bottom padding in the page only. Tool:
`node <tools>/footPanes.mjs --out <png> --route <r> --width 1440 --height 900 --pane "<label>=<url>[@cut=<px>]" ...`.
FOR THE OWNER, in a person's words (unit 2a's figures, 1440 by 900): New password's paper now stops 139 px higher (it
used to run 240 px above the footer whatever the page held; it now ends a long page's room under "Back to sign in"),
and stands 94 px narrower (572 px of opaque paper's box beside 666; the form's own column is 460). Reset stops 86 px
higher, Verify and Confirmed 273 px higher; Sign in and Register already filled their paper and only narrow by 94.
NOT MADE (the context line): Sign in, Reset, Verify and Confirmed at 1440 Today beside Built; the phone two ways for New
password and Confirmed. One command each with the tool above (the phone pane's scratch variant needs the foot cut as in
(A): `@cut=64` against the scratch tree with the media condition lowered, scratch only).

### HOW A PAGE TAKES THE GROUND, ITEM 10, AMENDED (the chair's ruling of 2026-12-09 01:49 UTC)

To item 10 add: A PART OF THE PAGE THAT MUST STAND ON THE PAPER GOES INSIDE THE WRAPPER: from 640 px the paper ends with
the content, at the room a long page has under its last thing, and a child of main after the wrapper stands as such a
child stands on a long page today (its foot on the dissolve). The post-generation coach is such a child where it is in
flow (below 1024 px): a page that shows it and takes the wash names it in its own proofs.

### SITE-GROUND 9: CLOSE

`SITE-GROUND 9 STOP unit 2b proofs`. Built and pushed: 143dcf02a (unit 2a), 23d9bf3f3 and 1a018761d (unit 2b), a72590998
(New password's three panes, alone). Not done: the proofs listed NOT RUN above, the rest of unit 3, units 4 and 5. HOW
THIS SEAT RAN THINGS: `npm ci`; builds by `npm run build -- --mode e2e --outDir <dir>` (the postbuild prerender looks
for `./dist` and fails; the vite build is whole); served by `npx vite preview --outDir <dir> --port <p> --strictPort`
from the repository's root (4191 the scratch merge today, 4192 the scratch merge with the tip's siteWash.css and the
listing at form); the scratch worktree at `<scratchpad>/scr` (detached at 230f85e52, the sign-in lane merged
`--no-commit`, node_modules linked); e2e by `npx playwright test e2e/pinned-footer.spec.js -g "<name>" --project=chromium
--trace off`.

## SITE-GROUND 10

`git rev-parse HEAD` at the seat's start: 8d7962f307229dc99825211eb48067791086d4e0 (the container's checkout stood at
91ebd67cf, clean, and was fast-forwarded to the lane's tip). The lane's one writer from 2026-12-09 02:17 UTC. No product
file is changed by this seat.

### UNIT 1: THE PROOFS ON THE BUILT TREE (run 2026-12-09 02:20 to 02:41 UTC; rows in `proofs-built/`)

THE BUILDS. BASE: 230f85e52 (the lane before the mechanism; its `src/` equals ebb3d3b30's, `git diff ebb3d3b30 230f85e52
-- src/` empty) with `lane/site-page-signin-2026-12-08` AT ITS CURRENT TIP d19051166 (not the 2647d068dc of SITE-GROUND
9) merged `--no-commit` in a scratch worktree. TIP: 8d7962f30 with the same merge. The two shared conflicts
(`pageBackgrounds.js`, `siteGrammarSheet.test.js`) taken whole, both sides (WASH_NAMES the union); the generator `--check`
OK, 7 outlines. The two trees' `src/` differ in `siteWash.css` and `WASH_WIDTHS` only. Each holds this lane's 7 washed
pages and the 6 sign-in pages; the sign-in listing as that lane has it (`reading`). Built by `npm run build -- --mode e2e
--outDir <dir>`, served by `npx vite preview` (base 4191, tip 4192).

(a), (d), (h): EVERY BOX, BASE BESIDE TIP, ON THE BUILT TREE. NEW TOOL `tools/builtBoxes.mjs` (its head is its usage):
`node builtBoxes.mjs --base <url> --tip <url> --routes <13> --views 1440x900,800x900,1440x1400,390x844`. Rows:
`proofs-built/boxes-a-d-h.txt`. RESULT: 52 rows (13 pages x 4 viewports), exit 0: ON EVERY ROW 0 boxes moved under
`<main>` (11 to 415 a page), 0 fixed, 0 in the shell's column, `<main>` equal, the footer's top equal, the document's
height equal. THE PAPER'S OWN BOX equal to the 0.1 px on every page that fills its paper: all 7 of this lane's at every
viewport but First hundred at 1440x1400; Sign in and Register at 1440x900 and 800x900; all 13 at 390x844 (the phone: no
mechanism). On a short page only the paper's foot rises, nothing else of it: 1440x900 and 800x900 Reset 856 -> 772.4
(84 px), New password 856 -> 718.4 (138), Verify and Confirmed 856 -> 584.4 (272); 1440x1400 First hundred 1356 -> 1020.4
(336), Sign in -> 1089.7 (266), Register -> 873.7 (482), Reset -> 772.4 (584), New password -> 718.4 (638), Verify and
Confirmed -> 584.4 (772). (a), (d) and (h) HOLD.

(b): THE AUTHORED POSITION AND THE PAINT ORDER. (i) SITE-GROUND 7's case and SITE-GROUND 9's two, on this tree (the
lane's 7 pages): `sh scripts/gate-tail.sh npx playwright test e2e/pinned-footer.spec.js -g "no direct child of main is
given a position|the paper ends with its content|a second child of main stands on the paper" --project=chromium --trace
off`: 3 passed, exit 0. (ii) `mainChildren.mjs --tip <tip merge> --base-dist <base> --tip-dist <tip> --widths
1440,800,390` on the 13 pages: 39 page-widths, NAMED 0; each page's one direct child of `<main>`, `div.sg`, computes
`relative`/`auto` at base and tip, its box equal (`proofs-built/main-children-b.md`). (iii) `paintOrder.mjs --json` on
/terms and New password at 1440 and 390, base beside tip: every cell of every table EQUAL base to tip, and 0 cells differ
between the washed page and the same page unwashed (462, 394, 429 and 463 cells: the cure of SITE-GROUND 6 as at
ebb3d3b30; `proofs-built/paint-order-b.txt`). (b) HOLDS.

(e) NO TEXT ON THE DISSOLVE: `offPaper.mjs` on the tip, all 13 pages at 1440, 800 and 390 (39 page-widths; the short
pages, New password, Reset, Verify and Confirmed at 1440 and 800, included): 0 pixels off the paper and 0 boxes on every
one (`proofs-built/off-paper-e.txt`; one box of 210 on /about/what-this-is at 800 is not whole on any clear screen and is
not measured, as the tool rules). (e) HOLDS.

(f) PRINT: `printMeasure.mjs`, base beside tip, /terms, /first-hundred, /signin, /set-new-password, /verify-email at 1440
and 390: every figure equal (ground pixels, the PDF's bytes and pages; `proofs-built/print-f.txt`). (f) HOLDS.

(g) THE COST AT SCROLL, THE CHAIR'S TEN-RUN RULE: `scrollCost.mjs --base <tip> --route /terms --width 1440 --runs 10
--frames --ref <base>/terms`, one sitting 02:38:05 to 02:41:16 UTC, tip and base turn about, nothing else running
(`proofs-built/scroll-g.txt`, `scroll-g-tenrule.txt`).
| reading | tip, ten runs | base, ten runs | mean tip | mean base | diff | 2 x SE |
| --- | --- | --- | --- | --- | --- | --- |
| steady (share dropped after a pass's 4th frame) | 0.0096, 0, 0.0032, 0.0064, 0.0032, 0.0064, 0.0096, 0.0096, 0.0032, 0.0032 | 0.0032, 0.0032, 0.0032, 0.0064, 0.0128, 0.0096, 0.0096, 0.0096, 0.0096, 0.0064 | 0.0054 | 0.0074 | -0.0019 | 0.0030 |
| jump (dropped a pass in the first 4 frames) | 0.67, 0.67, 0.33, 0.67, 0.67, 0.67, 0.67, 0.67, 0.67, 0.67 | 0.33, 1, 0.67, 0.67, 1.33, 0.33, 0.33, 0.67, 0.33, 0.67 | 0.636 | 0.633 | +0.003 | 0.221 |
NO REAL FINDING on either reading (the tip's mean is not above the base's by more than twice the standard error of the
difference). The mechanism adds no cost at scroll on /terms at 1440. (g) HOLDS.

CONDITION 3, THE PAPER FOLLOWS ITS CONTENT WITHOUT SCRIPT. NEW TOOL `tools/refusalRoom.mjs` (its head is its usage). New
password at 1440x900 and 800x900 on the tip merge; the e2e build is unconfigured, so the form's own checks answer inside
the browser (no service called, no account; every request off localhost refused). A MutationObserver on `<main>`, the
painted wrapper and `<html>` set before the first keystroke. The built JS holds no `wash-foot` (0 files; the CSS 1).
| step (1440 and 800 alike) | last thing | paper's opaque foot | room | attribute changes | base: foot, room |
| --- | --- | --- | --- | --- | --- |
| before any refusal | 457 | 522 | 65 | 0 | 660, 203 |
| "Those passwords do not match." (two fields unequal) | 506 | 571 | 65 | 0 | 660, 154 |
| "Your password must be at least six characters." | 506 | 571 | 65 | 0 | 660, 154 |
The foot follows the line down by its height, 49 px, and the room under the last thing does not change, by CSS alone.
CONDITION 3 HOLDS. (`proofs-built/refusal-room.txt`.)

THE ROOM, READ ON EVERY PAGE (`paperSize.mjs` at 1440 and 800, base beside tip): the room under the last thing is the
SHEET'S OWN, the same on a short page as on a long one of its family: /terms, /refunds, /privacy, /first-hundred,
/about/what-this-is, /about/guide 80 px; /roadmap 64; Sign in and Register (long, unchanged) 64; at the tip Reset 64,
Verify 64, Confirmed 64, New password 65 (its last thing is an inline link, 1 px inside its line). So "the same room a
long page has today" reads per family: 80 on the legal and reading pages, 64 on the sign-in family, each to the pixel.
The mechanism ends the paper at the sheet's own content foot, which is where a long page's paper ends.

UNIT 1: ALL HOLD. No STOP.

### UNIT 2: THE PICTURES STILL OWED (pushed ALONE)

FROM: Today = the base merge (230f85e52 + sign-in d19051166, the listing as that lane has it); Built = the tip merge with
the sign-in listing's width `form` IN THE SCRATCH TREE ONLY; the phone's second pane = that scratch tree with the
mechanism's media condition lowered from `min-width: 640px` to `min-width: 0px`, scratch only, restored byte for byte
after its build (`cmp` equal to the lane's sheet). Tool: `footPanes.mjs` (SITE-GROUND 9's).
- `pictures-foot/signin-1440-two.png`, `reset-password-1440-two.png`, `verify-email-1440-two.png`,
  `confirm-email-1440-two.png`: 1440x900, "Today" / "Built".
- `pictures-foot/set-new-password-390-phone-two.png`, `confirm-email-390-phone-two.png`: 390x844, "Today" / "The paper
  ending with the page (not built)".
/confirm-email opened without a real link shows its own "We could not confirm this link" state (no account is used);
that is the state pictured as Confirmed, here and in SITE-GROUND 9's figures.
THE PHONE'S SECOND PANE NEEDS NO CUT: with the mechanism let down to the phone the paper ends at the sign-in family's own
long-page room at 390, 48 px (Sign in and Register, long, have 48 there today; New password 49, its inline link), as the
desk's ends at that family's 64. (SITE-GROUND 9's note asked for a cut to /terms' 64; the mechanism itself gives the
family's room, so none was made.)

FOR THE OWNER, IN A PERSON'S WORDS (390 by 844, measured with `paperSize.mjs`): on a phone today the paper of a short
sign-in page runs down to just above the menu bar whatever the page holds. If the paper ended with the page, it would
stand 123 px shorter on New password (ending 48 px under "Back to sign in" instead of 172), 233 px shorter on Confirmed
and on Verify, and 42 px shorter on Reset. Sign in and Register already fill their paper and would not change. Below the
paper's new end the phone shows the same faint veiled ground the desk shows, down to the bar; the difference on a phone
is slight to the eye, as the panes show. Nothing of this is built.

### UNIT 3: THE OTHER LANES' PAGES, READ ONLY (2026-12-09 ~02:50 to 03:02 UTC; rows `proofs-built/other-lanes-u3.txt`)

Each lane's tip merged `--no-commit` into this lane's 13177a60a in a scratch worktree (never committed, never pushed);
every merge clean after the two shared conflicts taken whole; the generator `--check` OK on each; each built
(`--mode e2e`) and its reachable washed address read by `paperSize.mjs` at 1440 and 390, /terms the reference (room 80
and 64, slack 114 and 40). Tips: pricing 8e7e6dc1f, create fe06914c0, create-first 51b98ff90, compendium e91b7e43e,
gallery 0bc277e03, guide 8452b906b, landing 26a0a9a2d, the join cdd43784b. SHORT: the room under the last thing above
the reference's; NARROW: the opaque paper's width less the widest thing above the reference's (more than 1 px each).
| lane | address | 1440: room / slack | 390: room / slack | reads |
| --- | --- | --- | --- | --- |
| pricing | /pricing (working) | -7 / 96 | -47 / 40 | not short, not narrow; the last `p` stands 7 px (desk) and 47 px (phone) BELOW the opaque paper's foot, on the dissolve; at 390 no mechanism applies, so it is the page's own |
| compendium | /compendium, the hub (working) | 64 / 96 | 48 / 40 | neither (the sheet's own room, 64 as the sign-in family's) |
| gallery | /gallery, the list (working) | -191 / 352 | -145 / 40 | NARROW by 238 px at 1440 (widest the search field, 688 of 1040); the lowest thing the measure finds is `input#_r_t_` at 951 (desk), a `span` at 959 (phone), under the paper's foot: the page's own (390 has no mechanism), to be read by that lane |
| create | /create (the lane washes `basic` and `advanced`, reached only with a state) | no paper at the address | no paper | not read: no washed page by address |
| create-first | /create, the first screen (working) | 64 / 320 | 48 / 40 | NARROW by 206 px at 1440 (widest the `h1`, 720 of 1040) |
| guide | /about/guide (reading) | 80 / 112 | 64 / 40 | neither |
| landing | / | no wash listed | no wash | not read: the lane lists no washed view |
| the join (the Hall) | /first-hundred (reading) | 80 / 114 | 64 / 40 | neither |
THE CREATE FIRST-SCREEN ROW (asked by that lane): at 1440 by 900, /create's document is 1552 px high with this lane's tip
merged and 1552 px without it (the lane's tip alone, built the same way): THIS LANE'S PAPER ADDS NO HEIGHT THERE (as (d)
proves on every page: the mechanism moves no box and no footer). The floating arrow showing is that page's own height,
652 px past the screen, not the paper's foot.

### SITE-GROUND 10: CLOSE

`SITE-GROUND 10 BUILT a7189f5ba` and this STATE's push: UNIT 1 done (every proof holds, no STOP; pushed 13177a60a), UNIT
2 done (the pictures alone, a7189f5ba), UNIT 3 done (read only, above). UNIT 4 ("HOW A PAGE DECLARES A NARROW COLUMN")
NOT STARTED: this seat's context would not carry it; a successor writes it from unit 3's two NARROW rows (gallery 238,
create-first 206) and the `form` width name of SITE-GROUND 9. No product file changed by this seat. HOW THIS SEAT RAN
THINGS: `npm ci`; scratch worktrees under the scratchpad (`base`, `mb`, `mt` the merges, `u3-<lane>`, `cf-alone`),
node_modules linked; builds `npm run build -- --mode e2e --outDir <dir>` (the postbuild prerender fails on `./dist`, the
vite build is whole); served `npx vite preview --outDir <dir> --port <p> --strictPort` (4191 base merge, 4192 tip merge,
4193 tip merge with `form`, 4194 the phone variant); the headless shell link 1223 -> 1243 as SITE-GROUND 9 made it.

### THE CHAIR'S TWO MESSAGES (sent 2026-12-09 02:21 and 02:25 UTC; read by this seat at 03:06 UTC, after its close)

1. THE OWNER'S WORD, relayed by the chair: "I take it back. I like the lighter color for the paper you had originally as
   long as the margins are corrected". READ BY THE CHAIR: the paper keeps its ORIGINAL colour; the colour lane
   (`lane/site-paper-tone-2026-12-09`) is withdrawn and will not be taken into this lane; the prompt's point 8 line about
   it is VOID. The paper ending with its page is WANTED (this lane's work, now carrying his word). He did not choose
   between the built foot and the one-line foot: THE BUILT FOOT STANDS unless a later message of the chair's says
   otherwise. Nothing in units 1 to 3 changes.

2. UNIT 5 OF THIS LANE, NOT BUILT (this seat's context would not carry it). THE RESUME PLAN, the chair's message word
   for word:

   THE CHAIR TO SITE-GROUND 10: A UNIT MORE FOR YOUR LANE, from the reader PAGE CHECK GROUND, which read the wash's
   paint-order cure (base e4fe25002, tip ebb3d3b30). Its word is PC AMEND on the cure's GUARDS. The product is right as it
   stands (what a visitor can reach STANDS; nothing else moved STANDS; the bounds STAND).
   ITS THREE CURES, AS GUARANTEES:
   (A1) A fixed layer mounted INSIDE the wrapper and deep in the page paints as on an unwashed page, and an e2e case goes
   red when it does not. Its plant P2 (the cure's own rule given z-index 0) leaves all three of the lane's cases GREEN
   though a layer inside div.sg at z 45 and at z 1000 is then painted under the footer and the header: both cases mount
   their stand-ins only beside the wrapper. P2, and an `isolation: isolate` put on the wrapper, must each red it.
   (A2) An authored position on main's direct child never loses to the wash in silence IN ANY STATE THE PAGE CAN REACH.
   Its plant P4 (a class put on the wrapper at the first scroll, with a rule `.sg.pc-later` sticky) is GREEN though the
   position is lost. P4 must red it.
   (A3) The proof tool mainChildren.mjs names ANY stacking context on main's direct child, by any trigger (it names 0
   under isolation on the wrapper while z 1000 inside it sits under the shell).
   Its tables: `git fetch origin lane/page-check-ground-2026-12-09` (STATE.md and READINGS.md in its folder, its tools
   beside them).
   THIS IS UNIT 5 OF YOUR LANE: yours only if your context carries it after unit 2; otherwise write it into your resume
   plan word for word and your successor builds it. THE GROUND DOES NOT JOIN until these three guards bite and a reader
   has read them again.

THE SUCCESSOR'S ORDER: unit 5 (the three guards, each red by its plant first), then unit 4 (HOW A PAGE DECLARES A NARROW
COLUMN). Tools of this seat that help: `builtBoxes.mjs`; the scratch-merge recipe of UNIT 1 above.

## SITE-GROUND 11

`git rev-parse HEAD` at the seat's start: b23ebcb1c968b3c75c9d6b74e88ab3b46530c064 (the container's checkout stood at
91ebd67cf, clean, and was fast-forwarded to the lane's tip). The lane's one writer from 2026-12-09 03:17 UTC. THE
OWNER'S LAW OF THE PAPER (2026-12-09): the original colour; the organic outline, never a straight line; as much of the
painting as possible; widths standardised; the height following the last line; the paper and its text centred in the
picture, height and length.

### UNIT 1: THE MEASURE (2026-12-09 03:20 to 03:27 UTC; rows `centre/unit1-base.txt` and `.json`)

THE BUILD: the base merge as SITE-GROUND 10 made it, on this seat's start: b23ebcb1c with `lane/site-page-signin-2026-12-08`
at d19051166 merged `--no-commit` in a scratch worktree (the two shared conflicts taken whole, WASH_NAMES the union, the
generator `--check` OK, 7 outlines), built `--mode e2e`, served on 4191. 13 washed pages (this lane's 7, the sign-in 6).
NEW TOOL `tools/paperCentre.mjs` (paperSize's measure extended; its head is its usage). ACROSS: the window's centre, the
content column's centre (the union of every visible thing with its own text, a control or a drawing), the paper's box's
centre, and THE VISIBLE SHAPE'S centre: the paper rendered alone, black on white, in the page only (the painting, the
veil, the content, the header, the footer and every fixed layer taken away), its alpha read from the picture; on each
row of the opaque core's middle half the leftmost and rightmost pixel of alpha >= 0.5, the centre the mean of their
midpoints. DOWN: the header's foot, the paper's head as seen (the first row of alpha >= 0.5 under the header on the
shape's centre line), the first line's top, the last thing's foot, the paper's foot as seen, the footer's top, SHORT
(main's height exceeds its in-flow content by more than 1 px).
WHERE THE FOOTER STANDS: at 1440 the footer is PINNED (fixed, its top 849 at 900 high, 1349 at 1400); main's floor runs
under it to the window's foot. At 800 it is in flow under main. So the room between the header and the footer is the
header's foot (40.8) to the footer's top (849 / 1349) at 1440, and main's own box at 800.

WHAT STANDS OFF ITS LINE BY MORE THAN 2 PX, AND WHOSE:
| row | off | whose |
| --- | --- | --- |
| ACROSS, the box, every view but the phone | terms and refunds +8.5, privacy -9.5, roadmap +8, first-hundred -3, about -2.5 (guide and signin 0) | THE GROUND'S: the outline's two side bands differ (`--wash-dl` / `--wash-dr` 187/204, 209/190, 196/212, 198/192, 195/190); the core is centred, the box is not |
| ACROSS, the visible shape, 1440 | signin +21.4, register +16.8, reset +13.9, new password +11.9, verify and confirmed +8.9, first-hundred +12.8, terms +5.7 (+9 at 1400), roadmap +5.7, privacy -5.5, about -3.5; guide on its line | THE GROUND'S: the torn edge's own noise (the seeded turbulence thresholded) is wider on one side than the other; the sign-in outline has equal bands (208/208) and its shape still stands 9 to 21 px right. TO BALANCE IT AN OUTLINE WOULD HAVE TO MOVE: a STOP of the prompt's point 8 (listed for the owner, below); nothing built for it |
| ACROSS, the visible shape, 800 | first-hundred +8.5, signin +8.3, register +4.3, reset +2.7, verify and confirmed +2.2 | the ground's, as above (the narrower window shows less of the side bands) |
| ACROSS, the column against the window | every page within 1 px of the window's centre at every view (the reading column 552 left in its 666 sheet reads 719 for 720) | none: no page's column stands to one side of its sheet on these 13 pages |
| ACROSS, the phone | the shape on the window's line on every page (the bands lie off the screen) | none |
| DOWN, SHORT pages at 1440x900 | Reset, New password, Verify, Confirmed: painting above the head 17 to 19, below the foot 140 to 301; room above the first line 72 to 74, under the last 197 to 224 | THE GROUND'S: the head is the long page's (the head band under the header strip, the first line a sheet's head room under it), the content starts at the top |
| DOWN, SHORT at 1440x1400 | the same four and First hundred, Sign in, Register: above 17 to 19, below 369 to 801 | the ground's, as above |
| DOWN, SHORT at 800x900 | Reset, New password, Verify, Confirmed: above 20, below 191 to 351 | the ground's |
| DOWN, LONG pages | the room above the first line (the head band's seen part plus the sheet's head) 92 to 128, under the last 112 to 224: not equal on a long page either (terms 128 / 134, signin 74 / 112, first-hundred 100 / 214) | the sheet's own rooms (the reading sheets' 80 at the foot, the sign-in family's 64, each plus the band's seen part): not touched by unit 2 (long pages stay equal) |
| DOWN, the phone (no centring by the order) | the short sign-in pages' room under the last thing 169 to 360 against 51 above | the paper's foot does not follow the page below 640: unit 3 |
CREATE'S ADVANCED FORM: NOT READ. Its lane's state (`lane/site-page-create-advanced-2026-12-08`) is reached only through
the generator's mode with a store state; no address reaches it, and this seat did not build that lane (the context
line). Its figure (about 870 wide) is taken from the prompt for unit 4 and is not this seat's measure.
FOR THE OWNER'S SIGNING (point 8; nothing built): to stand the visible paper on the window's centre line the outlines
would have to move: sign-in (shape +21 px at 1440), first-hundred (+13), terms and roadmap (box +8.5 and +8, shape +6),
privacy (box -9.5, shape -5.5), about (-3.5). That is a new seed or new side bands for each, re-generated and re-pinned
in `tests/build/washOutlines.test.js`: the owner's word, not this lane's.

UNIT 1 PUSHED 5c8e525df (the hook's three gates passed).

### UNIT 2a: THE MECHANISM, MEASURED (2026-12-09 03:28 to 03:35 UTC; no product file changed; rows `mechanism2/`)

THE FINDING, BEFORE ANY CANDIDATE: the guarantee asks two things that no layout without script can give at once for
EVERY page. Call K the sheet's own asymmetry: the room from the last line to the foot of the sheet's root (`.sg`: the
sheet's foot padding, the wash's foot band and room, the page's own trailing room) less the room from its head to the
first line (the head band under the header strip, the sheet's head padding). Here K is 120 to 170 px. For the lines to
stand in the middle of the room R between the header and the footer, the sheet's root must start (R - h + K) / 2 down,
h its height. At h = R (the page just reaches the footer) that is K / 2, 60 to 85 px; at h = R the guarantee calls the
page LONG and wants it moved 0. CSS layout (block, flex and grid alignment, min-height, the anchor) is continuous in the
content's height, so between "just short" and "just long" it cannot jump 60 to 85 px. Pages whose root falls within K of
the room cannot meet "to 2 px"; pages shorter than that can, if K is known to the sheet.

CANDIDATE E (measured in the page, `mechanism2/candidate-E.css`, the tool's new `--css`): at a desk `main` aligns its
content to its end (`align-content: end`, block flow kept, no grid, no flex: a second child's margins resolve as today),
and the sheet's root takes a floor, the room less K, centring its own content in it (`align-content: center`); K from
the tokens (the foot band, its room and the sheet's foot padding, less the head's). At 1024 and wider the floor adds the
pinned footer's 51 px (main runs under it).
| view | LONG pages (every washed page that reaches the footer) | SHORT pages: room above the first line / below the last, base -> E |
| --- | --- | --- |
| 1440x900 | terms, privacy, first-hundred, about, roadmap, guide, signin, register: 0 moved, the document's height equal | Reset 91/337 -> 175/253 (78 apart: the in-between band); New password 91/392 -> 217/265 (48); Verify and Confirmed 91/525 -> 284/331 (47) |
| 1440x1400 | terms, privacy, about, roadmap, guide: 0 moved, equal | First hundred 118/583 -> 342/358 (16); Sign in 91/519 -> 282/329 (47); Register 91/735 -> 390/437 (47); Reset -> 440/487 (47); New password -> 467/515 (48); Verify and Confirmed -> 534/581 (47) |
| 800x900 | the eight long pages: 0 moved, equal | Reset 91/388 -> 175/304 (in-between); New password 91/443 -> 229/305 (in-between); Verify and Confirmed 91/576 -> 310/357 (47) |
READ: the long-page line HOLDS (0 moved, the document equal, on every long row). The short-page line FAILS: the lines
come down to near the middle but stand 47 px high on every sign-in page (16 on First hundred): the sheet's K from the
tokens is not the page's K, because the page's own trailing room under its last line (an empty line kept for a
message, a paragraph's own margin) is the page's and differs page by page (unit 1's roomB, 112 to 224 on the sign-in
family). And Reset at 1440x900, Reset and New password at 800x900 sit in the in-between band (the root within K of the
room), where E puts the lines low.
THE PAINTING EQUALITY (above the head, below the foot) was not reached: the paper's head is free (it is absolute and can
be set from an anchor on the sheet, `.sg-sheet`, its foot likewise, the long page equal by construction), but it is
balanced about the lines only once the lines are; not built.

UNIT 2: STOP, by the prompt's rule ("unless it fails a line of the guarantee: then STOP with the table"). The table is
above. Nothing of unit 2 is built; no picture was taken.

### SITE-GROUND 11: CLOSE

`SITE-GROUND 11 STOP unit 2`. UNIT 1 BUILT AND PUSHED (5c8e525df): the measure, the tool `paperCentre.mjs`. UNIT 2:
STOP (above). UNITS 3 AND 4: NOT STARTED, this seat's context would not carry them after unit 2a. No product file is
changed by this seat.

FOR THE OWNER, IN A PERSON'S WORDS: nothing a visitor sees has changed. What was learned: (1) a short page can be brought
down to near the middle of the window by the stylesheet alone without moving any long page, but not to the pixel: the
pages carry their own empty room under their last line, different on each, and a page that nearly fills the window
cannot be centred without a jump the stylesheet cannot make. (2) The paper's torn edge is not even side to side: its
visible shape stands up to 21 px right of the window's middle on the sign-in pages and 3 to 13 px off on the reading
pages; straightening it means new outlines, which are yours to sign.

RESUME PLAN (the successor's order):
1. THE RULING THE CHAIR MUST MAKE ON UNIT 2 (the crux): either (a) "to 2 px" is read for the GROUND'S part only, the
   page's own trailing room named per page for its lane (each sign-in page's lane takes its empty last room into its
   own column, then E's K holds), and the in-between band (root within K of the room) is ruled "start at the top as a
   long page" or "as near the middle as the room allows"; or (b) the centring is done by a measured value the page
   writes (a script, which the guarantee forbids today). Candidate E is the form this seat would build under (a): main
   `align-content: end`, `.sg` a floor of the room less K and `align-content: center`, inside the existing `min-width:
   640px` condition; long pages are equal by construction and measured so here. Under (a) the paper's head and foot are
   then set from an anchor on `.sg-sheet` (top and bottom), with the long page's values equal by construction (on a long
   page the sheet's top less the root's head padding is the root's top). Before building: the proofs of the prompt's
   unit 4 (builtBoxes, mainChildren, the paint order, print, ten runs on /terms) and the e2e cases; `align-content` on a
   block makes it a block formatting context: `main` already is one (a flex item), `.sg` must be read for floats (none
   seen) and for a child's margin through its edges (none: its padding is never 0 at a desk).
2. UNIT 3 (the phone): as the prompt's point 5: the media condition `min-width: 640px` of rule 2b lowered so the foot
   follows the page at every width (SITE-GROUND 10 proved it in a scratch tree, no cut needed); its proofs at 390x844 and
   360x640 and the scroll sitting at 390 on /terms.
3. UNIT 4 (the narrow column): as the prompt's point 6. From the figures: the gallery's list 688 and Create's first
   screen 720 on the 1,040 sheet; Create's Advanced about 870 (the prompt's figure; not read here, no address reaches it).
   By the `form` rule (the column plus 2 x 56) a 720 column gives 832: a width `narrow` of 832 holds the gallery list and
   Create's first screen, not the Advanced form (870 + 112 = 982, nearer `working`). Not added here.
4. ONE ROOM FOR EVERY SHEET (a later seat's): unit 1 reads the long pages' rooms as seen: above the first line 92 to 128
   (reading) and 72 to 74 (sign-in), under the last 112 to 224; the differences are the sheet families' head and foot
   paddings and the pages' own trailing room, the same K that unit 2 meets.
HOW THIS SEAT RAN THINGS: `npm ci`; the scratch worktree `mb` under the scratchpad (this tree with the sign-in tip
merged, never committed), node_modules linked; `npm run build -- --mode e2e --outDir <dir>` (the postbuild prerender
fails on `./dist`, the vite build is whole); served by `npx vite preview --outDir ../dist-base --port 4191 --strictPort`.

## SITE-GROUND 12

`git rev-parse HEAD` at the seat's start: e40a830aea355d262431dead70934598bd4df5b7 (the container stood at 91ebd67cf,
clean, fast-forwarded to the lane's tip). The lane's one writer from 2026-12-09 03:51 UTC.

### UNIT 1: THE RULING BUILT (candidate E, the trailing-room hook, the paper on the sheet)

THE MECHANISM (`src/styles/siteWash.css` 2c, inside `@supports (anchor-name: ...)` and `min-width: 640px`):
`main` `align-content: end`; `.sg` `min-height: floor - K - var(--wash-trail, 0px)` and `align-content: center`, where
floor = `100vh - --sf-header-h + --sf-footer-inset` (main's floor at a desk is 100vh less the header, read 859.2 at
1440x900; the pinned footer's band, 51 px at 1024 and wider and 0px below, is the part of main under the footer) and K
= db + fband + space-9 - band - dt - space-8 (the token asymmetry). THE HOOK: `--wash-trail` on the sheet's root
`.sg`, default 0. THE PAPER: `.sg > .sg-sheet` is anchor `--wash-sheet`; the head `top: anchor(--wash-sheet top) - dt`
(today's head on a long page by construction: every washed .sg has exactly one child, the sheet, margin 0, read on
all 13 pages); the foot `bottom: max(today's foot, floor - anchor(--wash-sheet top) - (dt + db) / 2)`: on a short page
the head mirrored about the room's middle on the dissolve's middle line; on a long page today's foot wins (the mirror
is 34 to 60 px the smaller inset there, worked for every outline's dt/db); continuous between.
A BROWSER WITHOUT ANCHOR POSITIONING (Firefox before its anchor release, Safari before 26, Chrome before 125) reads
none of 2c and shows today's page exactly. No browser has anchors without `align-content` on a block.
`.sg` READ AS A FORMATTING CONTEXT: 0 floats under any washed `.sg` (13 pages, 1440 and 800); its head and foot padding
are never 0 at a desk (80.2 / 235 and like), so no child's margin passed through its edges before: nothing changes.

BOXES ON THE BUILT TREE (`proofs-centre/boxes.txt`, builtBoxes base 4191 = e40a830 + sign-in cb286882e merged, tip
4192 = the same with 2c, NO trail declared, 13 pages x 4 views): EVERY LONG ROW 0 boxes moved and the paper FILLS
(equal): all 7 reading pages at 1440x900, 800x900, 1440x1400 but First hundred at 1440x1400; Sign in and Register at
1440x900 and 800x900; ALL 13 at 390x844 (0 moved, equal). MOVED (short or band, by design): 1440x900 and 800x900 Reset
(16 boxes), New password (22), Verify and Confirmed (11); 1440x1400 First hundred (18), Sign in (37), Register (30),
Reset, New password, Verify, Confirmed. Footer and document equal on every row. The tool exits 1 because short rows move.
Tests by name: `tests/design/siteGrammarSheet.test.js`, `tests/build/washOutlines.test.js`: exit 0.

THE EQUALITIES, trail declared in the scratch merge only (47 px on the sign-in family, 16 on First hundred;
`proofs-centre/equalities.txt`, tools `paperCentre.mjs` and `paperNominal.cjs`):
| rows | lines against the room's middle | on the dissolve's middle line | AS SEEN (alpha >= 0.5, one x) |
| --- | --- | --- | --- |
| SHORT: Verify, Confirmed at 1440x900, 800x900, 1440x1400; Sign in, Register, Reset, New password, First hundred at 1440x1400 | 0.0 to 0.5 px | both equalities to 1 px (New password's room 66.5 / 67.5, its inline link) | MISSES: painting above / below Verify 1440x900 237 / 174, room above / under 71 / 134; Sign in 1440x1400 231 / 282 and 74 / 23; seen foot 33 to 67 px off its mirror, either way |
| BAND (root between floor less K and main's floor) | Reset 1440x900 -39.1 (root 776 in main 859), New password 1440x900 -12.6 (722 in 859), Reset 800x900 -64.6, New password 800x900 -38.1: above the middle, never below | paper partly balanced | as seen likewise |
| LONG | equal | equal | equal |
WHY THE SEEN EDGE MISSES: the torn edge is the mask's seeded noise sampled at the paper's own height, so the seen foot
on the centre line stands wherever the noise puts it, 33 to 67 px from the dissolve's middle, and it MOVES WITH THE
PAPER'S HEIGHT (the one sign-in outline: +67 on Verify at 697 high, -43 on Sign in at 1197 high): by far more than 10 px.
THE TRAILING ROOM, FOR THE PAGES' LANES: sign-in family 47 px (THE ELEMENT: `.sg .sg-sheet.sg-signin-sheet {
padding-top: 0 }` in signinSheet.css, the sheet's head room taken away, 48 px less 1 of the first line); New password
48 (its last thing an inline link); First hundred 16 (its closing paragraph's margin, as SITE-GROUND 11 read it); the
reading pages 0.

THE PICTURES: PUSHED ALONE 7ff8bfad7 (`pictures-centre/`, README beside them).

THE CHAIR'S RULING AFTER THE PICTURES (04:13 UTC): (d) IS AS SEEN, over the centre column's span (the mean seen edge
across the column's width), to 10 px at 1440x900 and 1440x1400; the cure is each OUTLINE's pair (its seen head and
seen foot from the dissolve's middle line over the column's span), read by the anchors with default 0, kept in their
own block apart from the outlines' other figures (no conflict with `lane/site-ground-shapes-2026-12-09`), printed by
a tool for every outline. NOT BUILT by this seat: its context line was reached. FINDING FOR THAT CURE: the seen foot
moves with the paper's height by more than 10 px on one outline (above), so per the ruling the pair must be built for
the page at rest, not the outline; tell the chair.

NOT RUN (the context line): mainChildren, the paint order, print, the e2e cases, paperCentre on all 13, the ten-run
scroll sitting; unit 3 (the phone) not started.

### SITE-GROUND 12: CLOSE

`SITE-GROUND 12 STOP unit 1 (d)`. BUILT: 2c (candidate E, the hook `--wash-trail`, the paper's head and foot on the sheet
balanced on the dissolve's middle line); the pictures (7ff8bfad7). NOT BUILT: the as-seen cure; unit 3.

FOR THE OWNER: on a desk, a short page (Verify, Confirmed, and on a tall window every sign-in page and First hundred)
now stands in the middle of the window, the paper with it; a page that nearly fills the window (New password, Reset at
1440x900) stands a little above the middle; a long page does not move. Phones are unchanged. The paper's torn edge is
balanced along its middle, but the edge you see can sit up to about 60 px lower at the foot: the next seat cures that.

RESUME PLAN:
1. THE AS-SEEN CURE as the chair ruled (04:13 UTC): a tool that prints, per outline AND per page at rest (the foot moves
   with height), the seen head and seen foot from the dissolve's middle line as the mean over the column's span; the
   pairs in their own block read by 2c's anchors, default 0; then the same pictures again, pushed alone.
2. The proofs of unit 1 with the cure in: builtBoxes (rerun as above), mainChildren, paintOrder, printMeasure, the e2e
   cases, paperCentre on 13 pages, ten runs on /terms by T-52's rule, both lists.
3. UNIT 3, the phone: 2b's `min-width: 640px` let down; rows at 390x844 and 360x640; the scroll sitting at 390.
4. The narrow column and THE PAPER LAW's rows; the merge of the guards' branch (e86fa533b) and the shapes' branch with
   all proofs again; the paper's cost cure when its measure seat proposes it; ONE ROOM.
HOW THIS SEAT RAN THINGS: SITE-GROUND 11's recipe (scratch worktree `mb`, conflicts in pageBackgrounds.js and
siteGrammarSheet.test.js taken both sides, generator --check OK 7 outlines); `npx vite build --mode e2e --outDir`;
served 4191 base, 4192 tip, 4193 tip + scratch trail, 4194 tip + trail + centred text.

## SITE-GROUND 13

`git rev-parse HEAD` at the seat's start: c791143dc51dc0ecc6bd0d03d54543ec5c8bc437 (the container stood at 91ebd67cf,
clean, fast-forwarded to the lane's tip). The lane's one writer from 2026-12-09 04:21 UTC.

### UNIT 1: THE AS-SEEN CURE (BUILT)

THE TREES (scratch, never committed): `mb` = this lane with the sign-in lane at cb286882e merged `--no-commit` (the two
shared conflicts taken both sides, WASH_NAMES the union, generator `--check` OK, 7 outlines) plus the SCRATCH trailing
room as SITE-GROUND 12 declared it (`--wash-trail` 47 px on the sign-in family, 16 px on First hundred: the sign-in
lane's to declare, not this lane's). Served `--mode e2e`: 4191 "today" (e40a830 + sign-in, before 2c), 4192 c791143dc +
sign-in + trail (2c, no cure), 4194 the cure + sign-in + trail, 4195 the plant.

THE TOOL: `tools/paperPairs.mjs` (its head is its usage). The paper rendered alone in the page (paperCentre's scratch),
its alpha read from the picture. THE EDGE IS CALLED SEEN AT ALPHA 0.5. For every x of the content column (the span of
every visible thing in main with its own text, a control or a drawing: 460 px on the sign-in family, 552 on the reading
pages) the first and last seen row INSIDE THE PAPER'S BOX; the seen head and foot are their means over the column. The
pair: head = seen head less the head's dissolve middle line (box top + dt/2), foot = the foot's middle line (box foot -
db/2) less seen foot, each px inward. SHORT = the centring leaves room under the sheet (slack > 0.5 px). `--iterate n`
seeks each pair's fixed point (the tear is the noise sampled at the paper's height, so moving the foot moves the tear;
secant per page), `--print` prints the block, `--check <css>` exits 1 when the file's block is more than 2 px off what
it measures, `--grow 1|2` puts a notice of one or two lines under the sheet's head, `--css` a scratch sheet in the page.
A FIRST READ WAS WRONG and is not used: a mark of the shell at the header's foot (alpha 0.47 at y 40) read as paper and
put the "seen head" 37 to 133 px high; the scan now starts at the paper's box.

THE MEASURE BEFORE (4192, `seen/measure-before.txt`): ON A SHORT PAGE THE PAPER'S HEIGHT DOES NOT CHANGE WITH THE
WINDOW (Verify's box 488.9 at 900, 1400 and 2160: 2c centres the sheet and mirrors the head), so ONE PAIR PER PAGE
HOLDS AT EVERY HEIGHT WHERE THE PAGE IS SHORT. The head stands on its middle line (-0.7 to -7.3 px); the foot does not:
| page | short at 1440x | pair head / foot (before) | painting above / below at 900 or 1400 | paper above first / under last |
| --- | --- | --- | --- | --- |
| Verify, Confirmed | 900, 1400, 2160 | -0.7 / -57 | 240.7 / 184.4 (900); 490.7 / 434.4 (1400) | 67.2 / 123.5 |
| New password | 1400, 2160 (900: band) | -0.7 / -43.7 | 423.7 / 380.7 | 67.2 / 111.2 |
| Reset | 1400, 2160 (900: band) | -0.7 / -31.5 | 396.7 / 365.9 | 67.2 / 98 |
| Register | 1400, 2160 (900: long) | -1.1 / -11.2 | 345.7 / 335.6 | 67.6 / 77.7 |
| Sign in | 1400, 2160 (900: long) | -1.1 / +13.3 | 237.7 / 252 | 67.6 / 53.2 |
| First hundred | 1400, 2160 (900: long) | -7.3 / -35.1 | 239.5 / 211.8 | 110.8 / 138.6 |
| Roadmap | 2160 only | -2.5 / -27.9 | 171.2 / 145.8 (2160) | 118 / 143.4 |
| Terms, Refunds, Privacy, About, Guide | never (long at 2160) | no pair | equal (long) | |
A negative foot: the seen foot stands below its middle line.

THE MECHANISM (`src/styles/siteWash.css` 2c and 2d; `src/App.jsx` the wrapper's attributes, one line): the wrapper of a
page on the wash carries `data-view` (its view), the key of its pair. 2c's mirrored foot is moved up by (seen head -
seen foot), the pair `--wash-seen-head` / `--wash-seen-foot` set on main by the block, default 0. THE SHIFT IS BOUNDED BY
FOUR TIMES THE ROOM THE CENTRING LEAVES UNDER THE SHEET (`anchor(--wash-sheet bottom)` less the root's foot padding):
that room is 0 on a long page and in the band, so there the pair does nothing and the paper is today's to the pixel by
construction, and a page that grows into the band loses its shift without a jump. (Four, not one: with one, a notice of
two lines left Verify at 900 only 19 px of room and the miss rose to 38.8; with four it is 15.6.) The tear is not
touched: same noise, seed, depth, softness; all four edges torn.
THE PAIRS (THE BLOCK `/* THE PAIRS: BEGIN ... END */`, printed by `paperPairs.mjs --iterate 4 --print`, fixed point in
two rounds, worst 1 px; `seen/fixed-point.txt`): Confirmed -1/-44, First hundred -7/-32, Register -1/-17, Reset -1/-40,
Roadmap -2/-25, New password -1/-55, Sign in -1/+10, Verify -1/-44. Six are the sign-in lane's views: on this lane alone
no wrapper carries them and they do nothing; they act when that lane joins. THEY ARE MEASURED WITH THE SCRATCH TRAIL:
when the sign-in lane declares its own trailing room, or the shapes branch moves an outline, run the tool again.

THE MEASURE AFTER (4194, all 13 pages at 900, 1400, 2160; `seen/measure-after.txt`; `--check` OK, every pair within 1 px):
| short rows | painting above / below, miss | paper above / under, miss | lines vs the room's middle |
| --- | --- | --- | --- |
| Verify, Confirmed 900 / 1400 / 2160 | 240.7 / 239.2, 1.5 (900) | 67.2 / 68.8, 1.6 | 0 |
| New password 1400 / 2160 | 423.7 / 423.1, 0.6 | 67.2 / 68.8, 1.6 | -0.5 |
| Reset 1400 / 2160 | 396.7 / 396.4, 0.3 | 67.2 / 67.5, 0.3 | 0 |
| Register 1400 / 2160 | 345.7 / 345.8, 0.1 | 67.6 / 67.5, 0.1 | 0 |
| Sign in 1400 / 2160 | 237.7 / 238.3, 0.6 | 67.6 / 67, 0.6 | 0 |
| First hundred 1400 / 2160 | 239.5 / 239.9, 0.4 | 110.8 / 110.6, 0.2 | 0 |
| Roadmap 2160 | 171.2 / 171.6, 0.4 | 118 / 117.5, 0.5 | 0 |
THE GUARANTEE HOLDS ON EVERY SHORT ROW AT 1440x900 AND 1440x1400, WORST 1.6 PX. THE BAND ROWS ARE NOT SHORT AND NOT
CURED (the rule leaves them as built): New password at 900 painting 161.7 / 124.6, paper 67.1 / 129.4, lines 12.6 above
the middle; Reset at 900 107.7 / 88.5, 67.1 / 164.5, lines 39.1 above. The chair rules whether a band page is "short".
WHEN A SHORT PAGE GROWS (a notice under the head; `seen/grow-one-line.txt`, `grow-two-lines.txt`; the lines stay in the
middle, 0 to 0.5 px): ONE LINE (40 to 48 px) worst miss 19.1 (Register 1400; Verify and Confirmed 13.9 at both heights,
New password 9.5, Reset 9.6, Sign in 5, First hundred 5.1). TWO LINES (64 to 72 px) worst 29.7 (Register 1400; Verify
and Confirmed 15.6, New password 15.4, Reset 11.9, Sign in 11.2, First hundred 7.9). THE TWO-LINE FIGURE ON REGISTER IS
OVER THE 20 PX: the whole shift applies there (its room is 124 px); the miss is the tear's noise sampled 72 px lower,
which no pair at rest can follow without touching the tear. FOR THE CHAIR.

THE READER'S TABLE (tests added or edited):
- `e2e/pinned-footer.spec.js`, NEW: "on a short washed page the paper as seen stands even about the lines (Verify, New
  password)". The guarantee word for word in its head: "on every washed page that stands short at a desk, at rest, at
  1440 by 900 and at 1440 by 1400, read as seen over the centre column's span (the mean seen edge across the column's
  width; a pixel is paper as seen at alpha 0.5 or more): the painting above the paper's seen head equals the painting
  below its seen foot, and the paper above the first line equals the paper under the last line, each to 10 px." Before:
  no case read it. RED at c791143dc (4192): "Verify at 1440x900: painting above 240.7 / below 184.4; paper above the
  first line 67.2 / under the last 123.5", received 56.29. GREEN on the cure (4194), 1 passed. A tree where the page
  is not on the wash (this lane alone) skips the page by name, and the whole case when neither page is read.
- THE PLANT: Verify's pair put back to 0/0 in a copy of `mb` (4195): the case RED, received 56.29 (Verify 1440x900);
  `paperPairs.mjs --check` RED ("file 0/0 measured -1/-57 OFF by more than 2 px", exit 1). Restored: sha256 of the
  scratch tree's `siteWash.css` af9c9690adc8dbaa50c2b9559a9448fdad81a54d57801c3c21ab7435d733043f before and after.
- `tests/components/washWrapper.test.jsx`, EDITED: a washed view's wrapper carries `data-view` = its view; a view not on
  the wash carries none (before: data-wash and data-sheet only). Green with `viewPageGround`, `siteGrammarSheet`,
  `washOutlines` (51 passed, 2 skipped: the two build-reading cases that skip without a dist, as before).
- `tools/footPanes.mjs`: a pane may carry `@css=<file>` (a scratch sheet in the page only).
OUTSIDE THE PROMPT'S MANIFEST, SAID: `src/App.jsx` (the wrapper's `data-view`, two lines changed, none added: the file stands at its
600-line ceiling; in the place the start file gives this
lane): the pairs must be per page and six sign-in pages share one outline and one sheet; nothing else names the page.

NOT MEASURED: every proof here runs in one browser engine (Chromium). 2c and 2d stand inside `@supports (anchor-name:
...)`: a browser without anchor positioning shows today's page. Whether the other engines that have it draw the centred
page alike is not measured in this environment.

### UNIT 2: THE PICTURES (BUILT, PUSHED ALONE 495f0563b)

`pictures-seen/` with its README in a person's words (which tree each pane is, what is not in it): Verify at 1440x900
and New password at 1440x900, each "Today" / "Centred, lines left" / "Centred, lines centred"; New password at 1440x1400
and First hundred at 1440x1400, "Today" / "Centred". Today = 4191; Centred = 4194 (the unit 1 commit with the sign-in
merge and the scratch trail); lines centred = 4194 with `centred-lines` in the page only (the sign-in head, the line
under it and the closing line set to the centre). No long page pictured whole. Sent to the chair.

### UNIT 3: THE PROOFS WITH THE CURE IN (PUT DOWN at the chair's stop, 2026-12-09 04:59 UTC)

RUN: builtBoxes, 4192 (c791143dc + sign-in + trail, no cure) beside 4194 (the cure), 13 pages x 4 views
(`seen/boxes.txt`): EVERY LONG ROW 0 boxes moved and the paper equal (FILLS), on all 13 pages at 390x844, every
reading page at 1440x900, 800x900 and 1440x1400 but First hundred at 1400, Sign in and Register at 900 and 800, Reset
and New password at 900 and 800 (the band: equal, as built). Footer, main and document equal on all 52 rows; 0 boxes
under main moved anywhere. MOVED, BY DESIGN, ONLY THE PAPER'S FOOT OF A SHORT ROW: Verify and Confirmed 43 px up at
1440x900, 800x900 and 1440x1400; First hundred 25 up, Register 16 up, Reset 39 up, New password 54 up at 1440x1400; Sign
in at 1440x1400 11 px DOWN (its pair is +10: its seen foot stood high), which the tool names OTHER because it only
knows a foot that rises (exit 1 for that row alone). Rows that moved: those 10 paper feet, nothing else.
NOT RUN: mainChildren, the paint order, print, paperCentre on all 13, the ten runs a side on /terms (both lists of the
sitting: none taken). The e2e case by name was run (unit 1).

### UNIT 4 (the guards merged) and UNIT 5 (the shapes): NOT STARTED.

### THE CHAIR'S RULINGS AT THE STOP (2026-12-09, for the successor; nothing built on them here)
(a) `data-view` in App.jsx is GRANTED as an addition to the manifest, on three conditions: it carries only the page's
own name as the route table has it (it is the view id, nothing of an account or a town); STATE lists the two lines for
the joiner; every test and census that reads the wrapper is run and named. THE TWO LINES, for the joiner (src/App.jsx,
the painted wrapper):
  `// \`page-wash\`, its outline's name, its sheet's width, its view (its seen edge's pair's key); others: no attribute.`
  `].filter(Boolean).join(' ')} data-wash={pageBg.washName} data-sheet={pageBg.width} data-view={pageBg.washName && view}`
Run so far: `tests/components/washWrapper.test.jsx` (edited), `viewPageGround.test.jsx`, `siteGrammarSheet.test.js`,
`washOutlines.test.js` green. OWED: a search for every other test and census reading the wrapper, run by name.
(b) A BAND PAGE: wherever the WHOLE paper stands inside the window at rest with painting above and below it, the two are
equal as seen; a page that scrolls at that window is long there and today's. New password and Reset at 1440x900 are
OWED if their whole paper is in the window there (New password: painting 161.7 above / 124.6 below; Reset 107.7 /
88.5; both read inside the window): measure whether it can be held without moving a word or a control from where the
centring puts it, and say why with figures if not. Note: the shift's bound (the room under the sheet) is 0 in the band,
so 2d does nothing there today; the cure for the band needs another bound.
(c) NOT GUARANTEED, in a person's words: when a short page grows by two lines (a notice), the paper's edge you see can
stand up to about 30 px further from the lines at the foot than at the head (Register on a tall window: 29.7 px),
because the torn edge is drawn from a noise that moves with the paper's height. One added line stays within 20 px (worst
19.1) and that is the guarantee.

### SITE-GROUND 13: CLOSE

`SITE-GROUND 13 STOP unit 3`. BUILT: unit 1 (48ca4c19e), unit 2's pictures (495f0563b). PUT DOWN: unit 3 (builtBoxes
run, the rest not). NOT STARTED: units 4, 5. No plant stands: the one plant was in a scratch copy (`mplant`), restored,
sha256 af9c9690... equal to the unplanted scratch file; no product file is left changed and uncommitted.
THE PAIRS AS PRINTED (in siteWash.css 2d): Confirmed -1/-44, First hundred -7/-32, Register -1/-17, Reset -1/-40,
Roadmap -2/-25, New password -1/-55, Sign in -1/10, Verify -1/-44. `--check`: CHECK OK (every pair within 1 px).

RESUME PLAN (a successor can start from this alone):
1. Set up: `npm ci`; fetch `lane/site-page-signin-2026-12-08`; scratch worktree = this tip + cb286882e merged
   `--no-commit` (conflicts in pageBackgrounds.js and siteGrammarSheet.test.js: take both sides, WASH_NAMES the union),
   node_modules linked, append the scratch trail (47 px `.page-wash .sg:has(> .sg-signin-sheet)`, 16 px
   `[data-wash="first-hundred"] .sg`); `npx vite build --mode e2e --outDir <dir>`; `npx vite preview --outDir <dir>
   --port <p> --strictPort`. Base for builtBoxes: c791143dc the same way.
2. `node tools/paperPairs.mjs --base <tip> --routes <13 routes> --check src/styles/siteWash.css` (expect OK).
3. Ruling (a): search every test and census reading the wrapper (`data-wash`, `data-sheet`, the wrapper's attributes),
   run each by name. Ruling (b): the band rows (New password, Reset at 1440x900): measure with paperPairs (they read
   `long/band slack 0`); design a bound for the band that leaves long pages today's, or say why not with figures.
   Ruling (c): write NOT GUARANTEED (done above).
4. Unit 3's rest: mainChildren, paintOrder, printMeasure, paperCentre on 13, ten runs a side on /terms at 1440 by T-52's
   rule (scrollCost.mjs), both lists. Teach builtBoxes that a short row's foot may move down (Sign in +10).
5. Unit 4: merge `lane/site-ground-guards-2026-12-09` (expected e86fa533b), A1 to A3 by name, plants. Unit 5 only on the
   shapes branch's close line; then `paperPairs.mjs --iterate 4 --print` and paste its block whole.
E2E: `PLAYWRIGHT_BROWSERS_PATH=<dir of links: chromium_headless_shell-1223 -> /opt/pw-browsers/chromium_headless_shell-1243,
chromium-1223 -> chromium-1243, ffmpeg-1011> E2E_BASE_URL=<served build> sh scripts/gate-tail.sh npx playwright test
e2e/pinned-footer.spec.js --project=chromium -g "paper as seen stands even" --trace off --reporter=line`.

## SITE-GROUND 14

`git rev-parse HEAD` at the seat's start: e324574a814090024176d216a1df78e481b96b61 (the lane's remote tip, as the start
file expects; the container clean). The lane's one writer from 2026-12-11 13:03 UTC.

THE TREES (scratch, outside the repository, never committed): `mb` = this tip with the sign-in lane at its tip of today,
14ce9f7cb (not cb286882e: the sign-in lane moved on; Sign in, Register and Reset are its pop-up there, New password and
Verify and Confirmed stay pages), merged `--no-commit` (the two shared conflicts taken both sides, WASH_NAMES the union,
generator `--check` OK, 7 outlines) plus SITE-GROUND 12's scratch trailing room (47 px on the sign-in family, 16 px on
First hundred). Built `npx vite build --mode e2e`, served: 4194 = `mb` (the cure, "built"); 4192 = `mb` with 2d's
pairs block taken out (2c, no cure); 4191 = e40a830ae alone (before 2c); `mbr` = `mb` less the cure's hunk ffe61c76e (the
base of mainChildren).

### U1: NEW PASSWORD AT 1440 x 900: STOP (nothing built)

MEASURED FIRST (`paperPairs.mjs --routes /set-new-password,/reset-password,/verify-email,/signin --heights 900,1080` on
4194; at rest, as seen over the column):
| page, window | stands | painting above / below | paper above first line / under last | lines vs the room's middle |
| --- | --- | --- | --- | --- |
| New password 1440x900 | band (slack 0) | 161.7 / 124.6 | 67.1 / 129.4 | 12.6 px above |
| Reset 1440x900 | band | 107.7 / 88.5 | 67.1 / 164.5 | 39.1 px above |
| New password 1440x1080 | short | 263.7 / 263.1 | 67.2 / 68.8 | 0.5 |
| Reset 1440x1080 | short | 236.7 / 236.4 | 67.2 / 67.5 | 0 |
| Verify 1440x900 and 1080 | short | 240.7 / 239.2; 330.7 / 329.2 | 67.2 / 68.8 | 0 |
The whole paper stands inside the window at 900 on both band pages: the guarantee applies there.
WHY IT CANNOT BE HELD WITH THE LINES WHERE THE CENTRING PUTS THEM: moving the paper's head or foot trades one for one
between the painting and the paper on that side, so (painting above less below) + (paper above less under) = twice
the lines' offset from the room's middle, wherever the paper stands. New password: 37.1 + (-62.3) = -25.2 = 2 x -12.6.
Both equalities at once need the lines in the room's middle; by the paper alone the best is a miss of 12.6 px on each
(New password) and 39.1 (Reset), over the lane's 10 px. The only cure is to centre the lines in the band too (every word
and control down 12.6 / 39.1 px, the room under the last line given up so the page does not scroll): a word moves,
the start file's STOP. Sent to the chair 13:08 UTC; its ruling asked: may the band's words move, or does the band go
under NOT GUARANTEED. No mechanism is designed (CSS cannot read the flow's height there; a long page must not move).
U1's pictures: none (nothing built).

### U2: THE PHONE (390 x 844): TABLE (nothing built)

MEASURED (scratch `u2/phone.mjs` on paperPairs' own `measure`, 4194; the window's edges: the header's foot and the top of
the bottom bar pinned at 799):
| page | document | whole paper in the window | painting above / below | paper above first line / under last | lines vs the window's middle |
| --- | --- | --- | --- | --- | --- |
| Register | 1157 | yes | 67 / none | 68 / 110.6 | 14.4 above |
| Reset | 1125 | yes | 67 / none | 68 / 161.5 | 51.6 above |
| New password | 1125 | yes | 67 / none | 68 / 243.5 | 92.6 above |
| Verify, Confirmed | 1125 | yes | 67 / none | 68 / 352.5 | 147 above |
| Sign in, First hundred | 1370, 1369 | no (seen foot 983, 1020) | | | long |
| the six reading pages | 2614 to 14848 | no | | | long |
WHY NO PAGE CAN HOLD IT: (1) every page scrolls at 390 x 844 (the footer is in the flow under main; the least document
is 1125), so by ruling (b)'s words every phone page is long there and today's; (2) on a phone the painting is set across
the page's head only (219 px at 390, part 4), so there is no painting below any paper; (3) the paper's foot is not seen:
the paper is 251,245,230 and the ground under it 249 to 250, 243 to 244, 229 to 230 (1 to 2 levels of 255), so moving
the foot (2b let down to the phone) changes nothing a person sees; (4) what a person does see is the lines high in the
window, which only centring the words cures. Sent to the chair 13:09 UTC.

### U3: RULING (a)'S OWED SEARCH (RUN)

THE SEARCH: `grep -rlE "data-wash|data-sheet|data-view|page-wash" tests e2e scripts` (8 files) and every file under
tests/, e2e/, scripts/ that reads `src/App.jsx` (48 more under tests/, 3 e2e specs, 7 scripts and baselines).
RUN BY NAME on this tip (e324574a8), `sh scripts/gate-tail.sh npx vitest run <the 56 files>`: 53 files green, 3 red with
5 cases, and the same 3 red with the same 5 cases and the same rows at c791143dc (BEFORE `data-view`): so none is the
wrapper's:
- `tests/components/phoneChromeFloor.census.test.js` (ROUTE_BASELINE rows: /create floored 624 -> 625, /about/guide
  files 12 -> 8 and others: the page lanes' and the shell's, not the wrapper's);
- `tests/lint/proseCorpusBytes.test.js` (two cases: the dossier's generated prose grew; not this lane's);
- `tests/docs/architectureFreshness.test.js` (two cases: the migration count and head in the docs).
The 56: the 8 attribute readers (`tests/components/washWrapper.test.jsx`, `viewPageGround.test.jsx`,
`tests/config/viewGrounds.test.js`, `viewPages.test.js`, `tests/design/siteGrammarSheet.test.js`,
`tests/build/washOutlines.test.js`, `e2e/pinned-footer.spec.js` (below), `scripts/generate-wash-outlines.mjs` (its
`--check`: OK)) and the App.jsx readers (list: `scratch u3-files.txt`, every file under tests/ whose text names App.jsx).
CENSUSES: `npm run validate:hazard-registry` exit 0; `npm run check:observed-shape-readers` exit 1 here AND at the base
(it asks for a commit this clone does not hold: "Not a valid object name f7a10dcd..."): not run in this environment.
THE E2E READERS (`e2e/pinned-footer.spec.js -g "washed page"`, on 4194): 3 passed, 2 RED; the two red since 2c:
| case | 4191 e40a830 (before 2c) | 2c alone (c791143dc) | 4194 |
| --- | --- | --- | --- |
| :847 "the paper ends with its content: a short page keeps a long page's room" | green | red | red |
| :863 "a second child of main stands on the paper as today before the wrapper" | green | red | red |
:847 reds on its presence control (main past the last thing 34, needs > 100: 2c centres the short page by design).
:863 reds on "on the LONG page the child before the wrapper stands on the paper": 2c sets the paper's head on the
sheet's head, so a child of main before `.sg` stands above the paper even on a long page (no page has one today). A
SURPRISE sent to the chair 13:14 UTC; neither test touched; the chair rules.
THE TWO LINES FOR THE JOINER (src/App.jsx, the painted wrapper), unchanged:
  `// \`page-wash\`, its outline's name, its sheet's width, its view (its seen edge's pair's key); others: no attribute.`
  `].filter(Boolean).join(' ')} data-wash={pageBg.washName} data-sheet={pageBg.width} data-view={pageBg.washName && view}`

### U4: UNIT 3'S REST

THE BOX PROOF TAUGHT (`tools/builtBoxes.mjs`): a row is SHORT when only the paper's foot moved, UP OR DOWN, and the tip
stands short there (2c leaves room under the sheet: paperPairs' slack > 0.5); a foot that moves on a row that is not
short is OTHER.
THE ARM: RED at its base (the tool as committed, 4192 beside 4194, 13 pages at 1440x1400): exit 1, "/signin
paper=OTHER 179,214,1082,1208.2 -> 179,214,1082,1219.2" (its pair +10 takes its foot 11 px down). GREEN at the tip (the
taught tool, 13 pages x 1440x900, 800x900, 1440x1400, 390x844 = 52 rows): exit 0, "52 rows; 0 with anything moved but a
short page's paper foot"; 0 boxes under main moved on every row; main, footer and document equal on every row; the paper
equal (FILLS) on every long row; moved, only the paper's foot of a short row: Verify and Confirmed 43 up (1440x900,
800x900, 1440x1400), First hundred 25 up, Register 16 up, Reset 39 up, New password 54 up, Sign in 11 down (1440x1400).
THE PLANT: `T.short = false` put in the tool: exit 1, Sign in and Verify OTHER, /terms FILLS. Taken out: sha256
ec0e6dd91ffee9522bcf473779d1ef52028dc93da7c65029332e72e0175eb4ac before and after.
mainChildren (`tools/mainChildren.mjs --tip mb --base-dist mbr --tip-dist 4194's dist`): the 13 washed pages at 1440 and
390 (26 rows), `NAMED 0`, exit 0.
THE SCROLL COST ON /terms, ten runs a side (`scrollCost.mjs --base 4194 --route /terms --width 1440 --runs 10 --frames
--ref 4191/terms --ref-kind base`, one sitting, turn about; 13:27 to 13:31 UTC): (i) raster a frame, worst run 19.944 ms
against the base's 19.884: PASS; (ii) the rest of a pass, worst run 4 of 324 (0.0064) against the base's 3 of 324
(0.0096 on its worst): PASS; (iii) the start of a pass, middle run 0.33 a pass against 0.33: PASS.
PRINT (`printMeasure.mjs`, 13 pages at 1440 and 390, 4192 beside 4194): 26 of 26 equal (box, ground pixels, PDF bytes
and pages).
PAINT ORDER (`paintOrder.mjs`, 4194, 13 pages at 1440 and 390): 26 exit 0; 23 rows 0 cells differ; 3 rows (First hundred
390, Roadmap 1440, Sign in 390) 35 cells, all against the "Scroll to bottom" button, which is painted on the washed page
and not on the page with the wash taken off (the page's length differs); /roadmap 1440 reads the same 35 on 4191
(e40a830, before 2c): not this lane's 2c or 2d. Named, not cured (the button is not this lane's).
paperCentre (`paperCentre.mjs`, 4194, 13 pages at 1440x900 and 1440x1400): 26 rows, exit 0 (its own nominal reading;
the guarantee is paperPairs', above). Its across-the-page OFF figures (the column against the paper's shape, 3.7 to 8.1
px on the sign-in family) are as SITE-GROUND 11 recorded them; not this sitting's.
GATES of U4: the tool alone changed (a docs tool); no product file, no test.

### U5: THE GUARDS' BRANCH MERGED (BUILT)

`lane/site-ground-guards-2026-12-09` at e86fa533b (as expected) merged by an ordinary merge commit, f01d22ec0, with no
conflict (it changes `e2e/pinned-footer.spec.js`, `tools/mainChildren.mjs` and its own `guards/STATE.md`; no product file).
ITS ARMS BY NAME on the joined tree (the spec and the tool from this tree; the served build 4194, whose product files
the merge does not touch):
| arm | unplanted | plant | on the plant |
| --- | --- | --- | --- |
| A1 "on a washed page a fixed layer mounted inside the wrapper or deep in it is painted as one on main, and as on the page without the wash" | 1 passed | P2: `.page-wash main#main-content>*{z-index:0}` appended to a COPY of the built wash sheet (4195) | RED: "/terms 375: a layer at z 45 on the wrapper (div.sg) is painted at Terms as one on main" |
| A2 "on a washed page no direct child of main is given a position by a stylesheet the wash would override" | 1 passed | `html.pc-scrolled main > .sg { position: sticky; top: 0; }` appended to src/styles/aboutPage.css | RED: "div.sg: html.pc-scrolled main > .sg (read as: html main > .sg) { position: sticky } (src/styles/aboutPage.css)" |
| A3 `tools/mainChildren.mjs` (13 pages, 1440 and 390, base-dist `mbr`, tip-dist 4194's) | NAMED 0, exit 0 | the same copy as A1's plant, `--only /privacy` | exit 1, NAMED 4: "div.sg forms a stacking context at the tip: z-index 0" |
THE PLANTS TAKEN OUT: aboutPage.css sha256 dbf86a22625be1aa9db5401478a388e8794bd0f069e50bb5e885f84e4c1383e0 before and
after, `git status` clean; the A1 and A3 plant was in a scratch copy of a build, never in a tracked file.

### FOR THE OWNER (what a visitor sees change): NOTHING in this sitting. No product file changed: U1 and U2 are
stopped with their tables, and U3 to U5 are proofs, a proof tool and the guards' tests.

### FOR THE OWNER'S SIGNING: nothing new. The two e2e cases red since 2c (U3: :847's presence control, :863's long
page) wait on the chair's ruling; neither test is touched.

### SITE-GROUND 14: CLOSE

`SITE-GROUND 14 STOP U1`. U1 stopped with its figures: on New password and Reset at 1440x900 the guarantee cannot be held
unless a word moves. U2 is a table: on a phone no page can hold it. BUILT: U3 (the search, run by name), U4 (the box proof
taught, a06674299; the proofs on the 13 routes), U5 (the guards merged, f01d22ec0, arms green and red on their plants).
Rulings asked of the chair: (1) may the band's lines move to the room's middle (New password 12.6 px, Reset 39.1 px down
at 1440x900), or does the band go under NOT GUARANTEED; (2) the phone: centre the words, or NOT GUARANTEED; (3) the two
e2e cases red since 2c (:863: keep the paper's head on the sheet, or fall back to today's head when `.sg` is not main's
only child).

RESUME PLAN (a successor can start from this alone):
1. Set up as "THE TREES" above: `npm ci`; scratch worktree = this tip + `lane/site-page-signin-2026-12-08` merged
   `--no-commit` (two conflicts, both sides, WASH_NAMES the union; generator `--check` OK, 7 outlines), node_modules
   linked, SITE-GROUND 12's scratch trail appended to siteWash.css (47 px `.page-wash .sg:has(> .sg-signin-sheet)`, 16 px
   `.page-wash[data-wash="first-hundred"] .sg`); `npx vite build --mode e2e --outDir <dir>`; `npx vite preview`.
   E2E: `PLAYWRIGHT_BROWSERS_PATH=<dir of links chromium_headless_shell-1223 -> /opt/pw-browsers/chromium_headless_shell-1243,
   chromium-1223 -> chromium-1243, ffmpeg-1011>`, `E2E_BASE_URL=<served build>`, `sh scripts/gate-tail.sh npx playwright
   test e2e/pinned-footer.spec.js --project=chromium -g "<name>" --trace off --reporter=line`.
2. On the chair's ruling (1): if the words may move, design measure-first a bound for 2c in the band that leaves every
   long page to the pixel (builtBoxes 52 rows) and the page unscrolled (the room under the last line given up), then the
   pairs again (`paperPairs.mjs --iterate 4 --print`), the e2e guarantee case extended to the band rows, the pictures
   (New password at 1440x900 and 1440x1080, base beside built, one other band page) pushed alone. Otherwise write the
   band into NOT GUARANTEED in a person's words.
3. On ruling (2), likewise for the phone (2b and 2c are `min-width: 640px`; the phone's paper ends at main's floor).
4. On ruling (3): the cure or the re-signing of :847 and :863, by the chair's word.
5. Left whole as the start file left them: the shapes' branch, the paper's cost, the pairs printed again when the
   sign-in lane declares its room under the last line, the ground's one join.

### THE CHAIR'S THREE RULINGS, READ AFTER THE CLOSE (sent 13:08, 13:11 and 13:16 UTC; read at 13:52 UTC, when this seat's turn ended at its context line). Recorded whole; NOTHING BUILT ON THEM by this seat. They bind the successor as its start file does.

RULING 1, ON `SITE-GROUND 14 STOP U1`:
RULED: THE BAND'S WORDS MOVE TO THE MIDDLE. Your identity is accepted: both pairs can be equal only with the lines in the room's middle, so the lines go there. That is the owner's law itself ("the paper and text centred in the painting wherever appropriate and possible") and New password is his own example; leaving the band under NOT GUARANTEED would keep his first complaint. Where my start file said STOP "if a word or a control would have to move from where the centring puts it", read: the centring puts the lines in the middle wherever the whole paper stands inside the window; the band is where it failed to. Design it measure-first, then build U1.
THE GUARANTEE (what a person sees; how is yours):
(a) Wherever the whole paper stands inside the window at rest, the painting above the paper equals the painting below it and the paper above the first line equals the paper under the last, within the lane's tolerance, AT EVERY WINDOW HEIGHT, not only 900 and 1080: print the pairs for New password and one other band page over a sweep of heights, every 20 px, from the shortest height where the whole paper is inside the window up to 1100.
(b) A page that scrolls at a window is long there and is today's TO THE PIXEL (your box proof on the long rows).
(c) No page that does not scroll today begins to scroll, and none scrolls further than today.
(d) NO JUMP: through the heights where a page passes from long to band to short the lines never move by more than the window changed; and the words stand at their final place in the first painted frame, nothing shifting after it. If only a script that measures after paint could place them, STOP and send the figures: I will not trade the miss for a shift on load.
(e) The column moves as ONE BLOCK, vertically only: every word and control keeps its order, its size and its horizontal place. The paper's foot may rise (more painting shows: his law asks for that).
(f) IT HOLDS WHATEVER ROOM THE SIGN-IN LANE DECLARES under the last line: run the pairs with SITE-GROUND 12's scratch room and with none. That room is the sign-in lane's to declare or take away later; your cure must not lean on its figure.
(g) No first-paint figure, size, census row or stored picture moves; if one would, list it for the owner's signing and stop where your gate cannot pass.
(h) ONE MECHANISM FOR DESK AND PHONE if the phone's measure (U2) shows the same fault: read the phone's pairs before you fix the design, but push U1 for the desk as soon as it is green; do not hold it for the phone. [FALLS AWAY by ruling 2, point 2.]
Reset is covered while it is a page (the cure is general); build nothing special for it. The arm: red at your base on New password at 1440 x 900, green built, a plant, sha256 restored. U1's pictures as your start file says, plus one pane of New password at a height inside the band other than 900. One message when U1 is pushed, with the sweep's worst miss before and after. A STOP at once.

RULING 2, ON THE U2 TABLE:
RULED: THE PHONE STAYS AS IT IS. NOTHING IS CENTRED ON A PHONE AND NOTHING IS BUILT FOR IT. Your three facts are accepted: every phone page scrolls; there is no painting below any paper; the paper's foot cannot be seen. Your point 4 (the lines stand high in the window) is ruled NOT a fault on a phone: the lines begin under the painting at the page's head, which is where the painting is. The owner's law centres the paper and the text IN THE PAINTING, and on a phone there is no painting below and no edge to centre against; a block centred in a phone's window would also move with the browser's own bar and with the keyboard on the three pages that are forms. It goes to the owner as my ruling, his to strike.
1. NOT GUARANTEED gains one sentence in a person's words: on a phone a short page begins under the painting at the page's head; it is not centred in the window.
2. U1's point (h) falls away: the desk's cure need not serve the phone and MUST NOT TOUCH IT. The guarantee's own condition bounds the cure: it acts only where painting stands above AND below the paper. Wherever the painting stands at the page's head only (the phone's drawing), every page is equal to your base TO THE PIXEL: hold that in the arm at 390 x 844 and by the box proof at 390.
3. U2's PICTURES are two panes of what stays, no built pane: New password and Verify at 390 x 844 at rest, as they stand on your scratch tree. Push them in the same picture commit as U1's (one push, the sha to me), the README saying that nothing is built on a phone, why in one sentence, and that it is the owner's to strike.
4. Do not let 2b's "paper ends with its content" down to the phone: it changes nothing a person can see.
U1 stands as ruled (the band's words move to the middle at a desk). Go on in your order.

RULING 3, ON THE SURPRISE IN U3:
A. THE CASE AT :863 ("a second child of main stands on the paper"): YOUR SECOND WAY. THE GUARANTEE OF SITE-GROUND 9's RULING (c) STANDS: every child of main stands on the paper, never on the bare painting. 2c's head on the sheet, the centring, and U1's cure for the band act ONLY where the sheet is main's only child; where main has another child the page is drawn as before 2c. THE TEST'S TEXT IS NOT EDITED: it goes green by the cure. A commit of its own, BEFORE U1: the case red at your base and green built; a plant (the fall-back taken out) red, sha256 restored; and the 13 pages equal to your base TO THE PIXEL at 1440 and at 390 (each has the one child today, so nothing a person sees may move). STOP if any page moves.
B. THE CASE AT :847 ("the paper ends with its content: a short page keeps a long page's room"): THE CLAIM STANDS, AND ITS PRESENCE CHECK IS RE-CAST BY YOU. It is not the owner's to sign: it is an arm's own premise, not a stored figure, and the centring that removed the premise was ruled and shown to him. FIRST READ whether the real claim holds at your tip. If the claim itself is red, STOP with the figures: that is a fault of 2c and comes before anything else. THEN re-cast the presence check ONCE, AFTER U1's cure is built (the band moves the same room again): it must still refuse a page that is not short, asking for the same spare room as before, counted above and below the sheet together. In STATE, a reader's-table row: the check old beside new, the guarantee before and after word for word, a plant (the paper stretched past its content) red, sha256 restored. No other line of either case changes.
C. CLOSE THE DEBT: every case of the wash's own in `e2e/pinned-footer.spec.js`, run by name, each named in STATE with its result at e40a830, at c791143dc and at your tip, so that no successor inherits "the e2e cases: not run". The three unit files that are red identically at the base: named, unchanged, the joiner's. The reader check that cannot run in your clone: named with the missing commit, not worked around.
D. FOR THE OWNER in STATE, one line a person can read: nothing he sees changes by A or B.
YOUR ORDER NOW: A (its own commit and push), then U1 as ruled (the band's words move to the middle, at a desk only), then B's re-cast, the pictures (U1's and the two phone panes, one picture push), then U4 and U5 as your context carries. One message when A and U1 are pushed.

WHERE THE RULINGS FIND THE LANE: U4 and U5 were already built and pushed before they were read (a06674299, f01d22ec0). C is part done: U3 above ran the five washed-page cases at e40a830, c791143dc and the tip (two red: :847, :863; three green), and A1 and A2 from the guards' branch are green at the tip; the spec's OTHER wash cases (the fixed-layer and paint cases outside `-g "washed page"`) are NOT yet run at the three trees. The missing commit for check:observed-shape-readers: f7a10dcdaeda43c57cffb9211d81847ad29911e5.

### RESUME PLAN AFTER THE RULINGS (replaces the resume plan above; a successor starts from this alone)
1. Set up as "THE TREES" (point 1 of the resume plan above is still the recipe). Note: 4192 for the arms = the scratch tree with 2d's pairs block taken out; 4191 = e40a830ae alone; `mbr` = the scratch tree less ffe61c76e's hunk.
2. RULING 3 A: in siteWash.css 2c (and 2d), confine every rule to `main#main-content:has(> .sg:only-child)` or the like (a selector, so the first paint holds; read whole first), so that a main with another child is drawn as before 2c. Arm: `-g "second child of main"` red at e324574a8's successor tip, green built; plant (the confinement taken out) red; sha256 restored; builtBoxes (taught) on the 13 pages at 1440x900, 800x900, 1440x1400 and 390x844, base = this tip, tip = A: 52 rows, 0 moved, paper equal everywhere. Own commit, push.
3. RULING 3 B, first read: on /terms made short, does `room: 80, slack: 114` hold at the tip (paperRoom in the spec, by a scratch script)? Red claim: STOP with the figures.
4. RULING 1 (U1): design measure-first a band bound at a desk only (min-width 640 and the painting above and below), moving the column as one block, no script, first paint final, long pages to the pixel, no page newly scrolled; the sweep of heights every 20 px up to 1100 on New password and Reset, with the scratch trail and without it; arm red at base on New password 1440x900; plant; pictures (New password 1440x900, 1440x1080, one other band height; one other band page; the two phone panes New password and Verify at 390x844 as they stand) in ONE picture push, README as ruled; one message.
5. RULING 3 B re-cast, after U1; RULING 3 C, every wash case of the spec by name at the three trees; RULING 2's NOT GUARANTEED sentence; RULING 3 D's line for the owner.
6. Still left whole: the shapes' branch, the paper's cost, the pairs printed again when the sign-in lane declares its room, the ground's one join.

NOT GUARANTEED, the sentence ruling 2 asks (written now, words only): on a phone a short page begins under the painting at the page's head; it is not centred in the window.
FOR THE OWNER (ruling 3 D): nothing you see changes by A or B.

## SITE-GROUND 15

`git rev-parse HEAD` at the seat's start, after a fast-forward to the lane's remote tip: 80a376809e2575f8901614b579ccbfb7a353279e
(as the start file expects). The lane's one writer from 2026-12-11 13:58 UTC.

THE TREES (scratch, outside the repository, never committed): `mb` = this lane's tip with the sign-in lane at 14ce9f7cb
(the predecessor's, so its figures can be read again; that lane's tip today is e2a7c0b72, two pop-up commits on) merged
`--no-commit` (the two conflicts both sides, WASH_NAMES the union, generator `--check` OK, 7 outlines), node_modules
linked, SITE-GROUND 12's scratch trail appended (47 px sign-in family, 16 px First hundred). Served builds
(`npx vite build --mode e2e`): 4194 = `mb` at 80a376809 (the base); 4196 = `mb` with ruling 3 A; 4197 = 3 A's plant.

### THE MEASURE THAT COULD REFUTE THE START FILE (run first; `paperPairs.mjs --routes /set-new-password,/reset-password --heights 900,1080` on 4194)
New password 1440x900: painting above / below 161.7 / 124.6; paper above the first line / under the last 67.1 / 129.4;
lines 12.6 above the room's middle. Reset 1440x900: 107.7 / 88.5; 67.1 / 164.5; 39.1 above. At 1080 both short and
even (New password 263.7 / 263.1, 67.2 / 68.8). EQUAL TO THE PREDECESSOR'S FIGURES TO 0.1 PX: no STOP.

### STEP 2: RULING 3 A, THE CENTRING ONLY WHERE THE SHEET IS MAIN'S ONLY CHILD (BUILT, `src/styles/siteWash.css` alone)
THE CHANGE: 2c's four rules take the condition by selector, so the first paint holds it: main's
`main#main-content:has(> .sg:only-child)` (its floor and `align-content`; the paper's head and foot, `::before`), the
root `> .sg:only-child` (its floor) and the sheet `> .sg:only-child > .sg-sheet` (its anchor). Where <main> holds any
other child, none of 2c applies and the page is drawn as before 2c (2b's paper, its head above every child). 2d's
pairs are left as printed: they are custom properties read only by 2c's paper rule, so without 2c they do nothing
(the block is the tool's, never typed). 2c's comment gains four lines naming the condition. No word, no test text.
THE BROWSERS (start file point 2): the product names no list of its own (no browserslist; vite.config.js sets no
target), so its list is Vite 7.3.6's default build target: Chrome 107, Edge 107, Firefox 104, Safari 16. `:has()` is
not understood by Firefox 104 to 120 (from 121 it is); Chrome 107, Edge 107 and Safari 16 understand it. Every rule of
2c already stands inside `@supports (anchor-name: --wash-sheet)`, and no browser on that list that lacks `:has()` has
anchor positioning, so such a browser never reached 2c before this change and does not now: it draws today's page
before the centring, whole (2b, the wash and the paper as before 2c). The confinement adds no browser that draws a
part of 2c. No picture asked.
THE ARM (`e2e/pinned-footer.spec.js`, `-g "second child of main"`, 1440x900, chromium, by name):
| tree | result |
| --- | --- |
| 4194, the base (80a376809) | RED: "presence control: on the long page the child before the wrapper stands on the paper" |
| 4196, built | GREEN, 1 passed |
| 4197, the plant: the paper's rule (`::before`) without its `:has(> .sg:only-child)` | RED, the same line |
The plant was in the scratch tree's copy only; sha256 7d84009f37b67bb2b5c92f57667edd54e4a5cf2fa7254e41d810a5fb2904d830
before and after. The lane's file: ea7a03f0... at the base, db1d7841... built.
THE 13 PAGES TO THE PIXEL (`builtBoxes.mjs --base 4194 --tip 4196`, the 13 washed routes at 1440x900, 800x900,
1440x1400 and 390x844): 52 rows, every row moved=0 fixed=0 shell=0, main, footer and document equal, paper FILLS
(equal); exit 0. No page moved: no STOP.
UNIT FILES by name (`siteGrammarSheet`, `washWrapper`, `washOutlines`): 3 files green (39 passed, 2 skipped).
NOTE, NOT BUILT (an optional follow-up): a layer that a page mounts as a second child of <main> while it is shown would
now take the page out of the centring for as long as it stands; no page does so today (mainChildren: one child on
every washed page).
Step 2 PUSHED: 782a93bf8a95591c2c21ddb6d8f52ff6b2485191 (the hook's three gates passed; the remote tip read by name equal).

### STEP 3: RULING 3 B, THE FIRST READ: THE CLAIM IS RED. STOP 3 (nothing built on it)
THE READ: the case at `e2e/pinned-footer.spec.js` :1042 ("the paper ends with its content: a short page keeps a long
page's room and the reading relation"), copied whole into a scratch spec in the scratch tree with ONE line changed: its
presence check (`> 100`) printed instead of asserted; its claim (`toMatchObject({ room: 80, slack: 114 })` on /terms
made short) asserted as written. The lane's spec is not touched. /terms at 1440x900, chromium, the spec's own helpers
(`paperRoom`, `makeShort`):
| tree | /terms whole: room, slack | /terms made short: room, slack | presence (needs > 100) | the claim |
| --- | --- | --- | --- | --- |
| 4196, the tip (782a93bf8, step 2 built) | 80, 114 | 29, 114 | 34 | RED: room 29, not 80 |
| 4194, the base (80a376809) | 80, 114 | 29, 114 | 34 | RED, the same |
`room` is the paper's opaque foot (the box foot less the foot's dissolve, db 191 px) less the last line's foot.
WHAT A SECOND SCRATCH READ ADDS (the same page, the same tree 4196, box measure, top of the page): the paper's opaque
head above the first line (the box top plus dt 121 px, to the first line) is 48 on the long page and 48 on the short; the
opaque foot under the last line is 80 on the long page and 29 on the short. So on a short page 2c keeps the head's room
and takes 51 px off the foot's: the mirror sets the foot by the dissolve's middle lines (dt / 2 and db / 2 inside the
box), and the two dissolves are not of one depth (121 and 191 on /terms), so what stays opaque under the last line is
not the long page's 80. Whether the paper AS SEEN is even about the lines on this made-short page (2c's own guarantee,
read by paperPairs on the real short pages) was not read: /terms has no pair and is not a page that stands short.
Ruling 3 B: "If the claim itself is red, STOP with the figures: that is a fault of 2c and comes before anything else."
STOPPED HERE. Step 4 (the band's cure) is NOT started: the chair's word on the claim comes first.
THE SWEEP TOOL for step 4 is written in scratch (`u1/sweep.mjs`: paperPairs' `measure` per height plus the document's
height); not run.
Step 3's STOP pushed: 7246767cc1fa8f6662d9f046f0e35bf88f134e68 (gates passed; remote tip read by name equal).

### THE CHAIR'S RULING ON STOP 3 (sent 14:15 UTC, read 14:17 UTC; to be E-10 on the record), in substance
The claim "a short page keeps a long page's room" gives way to the centring's seen-edge guarantee (the later ruling,
shown to the owner, wins), in new words: ON A PAGE SHORTER THAN ITS WINDOW THE PAPER ENDS WITH ITS CONTENT: (1) the
words stand midway between the paper's two seen edges, each taken at the middle of its fade, within the lane's
tolerance; (2) NO LINE AND NO CONTROL STANDS IN A FADE: clear paper above the first line and under the last line or
control, never less than 24 px, on each of the 13 pages at every window of the box proof; (3) a long page is unchanged.
(2) is measured FIRST, before step 4; any figure under 24 px: STOP with the table (the foot is then a fault and comes
first). The re-cast of the case after the band's cure, its plants, and the owner's line and pane are as the ruling
says; none is started.

### (2) MEASURED: STOP 3b (nothing built)
On 4196 (the tip, 782a93bf8 with the sign-in lane at 14ce9f7cb and the scratch trail), the 13 pages at the box
proof's four windows, at rest, in document px. The first line and the last line or control: every visible element of
<main> with its own text, or a control (paperPairs' definition). Two readings in each cell, `above / below`:
FIRST, AS RENDERED (scratch `u1/clearAlpha.mjs`): the paper alone black on white (paperPairs' scratch), a pixel clear
paper at alpha >= 0.95; over the column's span across, the WORST column: the lowest row where clear paper begins above
the first line, the highest where it ends under the last; 0 under means some column has no clear paper at all between
the last thing and the paper's box foot (the last thing reaches into the fade). IN BRACKETS, BY THE BOX (scratch
`u1/clear.mjs`): the paper's box top + dt to the first line; the last line to the box foot - db (the fades' own
depths, the seeded edge not read). Under 24 in bold.
| page | 1440x900 | 800x900 | 1440x1400 | 390x844 |
| --- | --- | --- | --- | --- |
| /terms | 61 / 98 (48 / 80) | 61 / 98 (48 / 80) | 61 / 98 (48 / 80) | **21** / 77 (**12** / 64) |
| /refunds | 61 / 98 (48 / 80) | 61 / 98 (48 / 80) | 61 / 98 (48 / 80) | **21** / 77 (**12** / 64) |
| /privacy | 58 / 119 (48 / 80) | 58 / 119 (48 / 80) | 58 / 119 (48 / 80) | 34 / 121 (**12** / 64) |
| /first-hundred | 69 / 119 (48 / 80) | 61 / 119 (48 / 80) | 69 / **17** (48 / **-8.5**) | 30 / 87 (**12** / 64) |
| /about/what-this-is | 70 / 95 (48 / 80) | 63 / 95 (48 / 80) | 70 / 95 (48 / 80) | 31 / 77 (**12** / 64) |
| /roadmap | 73 / 92 (48 / 64) | 73 / 92 (48 / 64) | 73 / 92 (48 / 64) | 26 / 56 (**12** / 48) |
| /about/guide | 64 / 114 (48 / 80) | 64 / 114 (48 / 80) | 64 / 114 (48 / 80) | 25 / 76 (**12** / 64) |
| /signin | **17** / 86 (**1** / 64) | **17** / 86 (**1** / 64) | **17** / **0** (**1** / **-20.5**) | **20** / 67 (**13** / 48) |
| /register | **17** / 81 (**1** / 64) | **17** / 81 (**1** / 64) | **17** / **0** (**1** / **-47.5**) | **20** / 59 (**13** / 48) |
| /reset-password | **17** / 67 (**1** / 46.7) | **17** / 84 (**1** / 64) | **17** / **0** (**1** / **-70.5**) | **20** / 101 (**13** / 90) |
| /set-new-password | **17** / 32 (**1** / **-6.3**) | **17** / 73 (**1** / 44.7) | **17** / **0** (**1** / **-84.5**) | **20** / 183 (**13** / 172) |
| /verify-email | **17** / **0** (**1** / **-74.5**) | **17** / **0** (**1** / **-74.5**) | **17** / **0** (**1** / **-74.5**) | **20** / 292 (**13** / 281) |
| /confirm-email | **17** / **0** (**1** / **-74.5**) | **17** / **0** (**1** / **-74.5**) | **17** / **0** (**1** / **-74.5**) | **20** / 292 (**13** / 281) |
RESULT: as rendered, 27 of 52 rows under 24 (by the box, 32): smallest above 17 (the whole sign-in family at every desk
window: its first line, the "SettlementForge" mark, 1 px under the head's fade by the box); smallest below 0 (Verify and
Confirmed at 1440x900 and 800x900, and the whole sign-in family at 1440x1400: the last control, "Go to sign in" on
Verify and Confirmed, reaches into the foot's fade; by the box it stands 74.5 px inside it). First hundred at
1440x1400: 17 below. On the phone the head is 20 to 34 as rendered (12 to 13 by the box), the long pages included.
The reading pages at the desk (long there): 58 to 73 above, 92 to 119 below.
STOPPED: by the ruling, the foot (and the sign-in family's head) is a fault that comes first. Step 4 not started.
NOT READ: the same table on the base (80a376809); step 2 moved no box (52 rows equal), so it is the same to the pixel.
Step 3b's STOP pushed: 07ecafba79cfceaaabb0828fa4355cb1af45df36 (gates passed; remote tip read by name equal).

### THE CHAIR'S RULING ON STOP 3b (sent 14:36 UTC, read 14:36 UTC; to be E-12 on the record), recorded whole in substance
RULED: THE FOOT IS A FAULT, IT IS THE PAPER'S, AND IT IS CURED IN ONE DESIGN WITH THE BAND, BEFORE ANYTHING ELSE. The
table above is accepted whole.
1. THE GUARANTEE (replaces point (2) of the STOP 3 ruling): ON EVERY WASHED PAGE AT EVERY WINDOW, NO LINE AND NO CONTROL
   STANDS IN A FADE. Both readings must hold: BY THE BOX never negative (the first line not inside the head fade's own
   depth, the last line or control not inside the foot fade's); AS RENDERED never under 12 px of clear paper in the
   worst column. The 24 is withdrawn.
2. FAULTS by that reading: the foot on Verify and Confirmed at the three desk windows; the foot of the whole sign-in
   family at 1440x1400; New password's foot at 1440x900 by the box; First hundred's foot at 1440x1400 by the box. NOT
   faults: every phone row (to the pixel, as ruled); the sign-in family's head (1 by the box, 17 as rendered); the
   reading pages at the desk.
3. WHOSE: THE PAPER'S, this lane's. The room between the last line or control and the paper's foot is the paper's own
   on every family, declared in the ground's own files and nowhere else. SITE-GROUND 12's scratch trails (47 and 16)
   are RETIRED: measure with none. Ruling 1 (f) is replaced: the sign-in lane declares no room (its P8 becomes a measure
   only). If the room cannot be held from the ground's own files without editing a page lane's file, STOP with the file
   and the line.
4. ONE DESIGN WITH THE BAND (step 4), measure-first: the floor is a bound of the centring. Where the whole paper stands
   inside the window, the paper's foot stands far enough under the last line or control that ruling 1 (a)'s two pairs
   hold AND point 1 holds. Where they cannot all hold, THE FLOOR WINS and the pair's miss is printed. One commit or two;
   each arm red at its base and green built, each with its plant.
5. RULING 1 (c) GIVES WAY BY EXACTLY THE FLOOR: a page whose last control stands in the fade today may grow by what the
   floor needs, and so may begin to scroll at heights where today it fits by less than that. Print those heights in
   the sweep (page, from, to): they go to the owner. No other page scrolls sooner or further.
6. UNCHANGED: long pages to the pixel wherever they are long; the phone to the pixel (390x844 in the arm and the box
   proof); 1 (d) no jump, the first painted frame final, no script; 1 (e) one block, vertically only; 1 (g) no stored
   figure moves.
7. THE SWEEP prints, per page and height, the two pairs AND the two clear rooms (by the box and as rendered), every
   20 px: New password, Verify, and First hundred where it stands short.
8. FOR THE OWNER, in the ONE picture push after the cure: Verify's foot at 1440x900 without the cure beside built, with
   New password's panes and the two phone panes as ruled. The README says which tree each pane is of, and that
   /signin, /register and /reset-password stop being pages on the sign-in lane (they open the pop-up there since
   today), so their rows are covered only while they are pages and nothing special is built for them.
9. The claim's re-cast (ruling 3 B) follows the cure, in the words of point 1 here and of (1) and (3) of the STOP 3
   ruling (the STOP 3 ruling's plants and the owner's line, above, stand).
MESSAGES: if the design's measure shows a row that cannot hold, STOP with its table before building; else build, and
one message at the push with the sweep's worst before and after and point 5's heights.

### A DESIGN NOTE FOR THE SUCCESSOR (analysis only; nothing measured for it, nothing built)
Inside one sheet's root (.sg), let h be its natural height, F the room (2c's --wash-floor), and K' = K + the room under
the last line (2c's K plus any declared or floor room). The lines' middle stands (h - K') / 2 under the root's head.
To centre the lines the root's head must stand at (F - h + K') / 2, so its foot stands at (F + h + K') / 2, which is
inside the room only while h <= F - K', the short page. IN THE BAND (F - K' < h <= F) THE LINES CAN BE CENTRED ONLY BY
GIVING UP (h - F + K') / 2 OF THE ROOM UNDER THE LAST LINE (or by scrolling). And at the band's upper edge (h = F) a
long page today stands with its lines K' / 2 above the room's middle; ruling 1 (b) keeps that to the pixel, so a band
centred to the tolerance meets it with a step of about K' / 2 (New password and Reset: K' / 2 >= 39 px by the
predecessor's table), against 1 (d) "no jump", WHEREVER THE WHOLE PAPER STANDS INSIDE THE WINDOW AT THAT EDGE. So the
first measure of the design is: per page, F at the band's upper edge, K' / 2, and whether the whole paper stands inside
the window there (the sweep, step 1 below). If it does on any page, the guarantee (a) with (b) and (d) cannot all hold
there: STOP with that table (point "MESSAGES" above) before building. Point 4's floor makes K' larger on Verify and
Confirmed (their last control in the fade today), so the step grows there.

### SITE-GROUND 15: CLOSE (`SITE-GROUND 15 STOP 3b`, closed at the context line on the chair's ruling of 14:36 UTC)
BUILT AND PUSHED: step 2 (ruling 3 A, 782a93bf8). READ AND STOPPED: step 3 (the claim red, 7246767cc) and the chair's
(2) (lines and controls in a fade, 07ecafba7). Nothing of the band or the foot is built. FOR THE OWNER: nothing he sees
changes by step 2 (52 rows equal to the pixel). FOR THE OWNER'S SIGNING: nothing new. Words: none changed.

RESUME PLAN (a successor starts from this alone, with the ruling above):
1. TREES, WITHOUT THE SCRATCH TRAIL (retired): `npm ci`; a scratch worktree OUTSIDE the repository = this tip with
   `lane/site-page-signin-2026-12-08` merged `--no-commit` (at 14ce9f7cb the two conflicts were pageBackgrounds.js and
   siteGrammarSheet.test.js, both sides, WASH_NAMES the union; generator `--check` OK, 7 outlines; that lane's tip is
   now e2a7c0b72 or later, where /signin, /register, /reset-password open the pop-up: read which pages are still pages
   there and say so); node_modules linked; `npx vite build --mode e2e --outDir <dir>`; `npx vite preview --outDir <dir>
   --port <p> --strictPort`. E2E: PLAYWRIGHT_BROWSERS_PATH = a directory of links chromium_headless_shell-1223 ->
   /opt/pw-browsers/chromium_headless_shell-1243, chromium-1223 -> /opt/pw-browsers/chromium-1243, ffmpeg-1011 ->
   /opt/pw-browsers/ffmpeg-1011; E2E_BASE_URL = the served build; `sh scripts/gate-tail.sh npx playwright test
   e2e/pinned-footer.spec.js --project=chromium -g "<name>" --trace off --reporter=line`. A scratch spec goes in the
   scratch tree's e2e/ (it reads the spec's helpers), never the lane's.
2. THE SCRATCH TOOLS (lost with this container; rewrite from these words): (i) the sweep: for each route and each height
   every 20 px at 1440 wide, paperPairs.mjs's exported `measure(browser, base, route, w, h)` (the pairs, `lines`, `slack`)
   plus, from a second load, the document's scrollHeight against the window (scrolls or not); (ii) clear paper BY THE
   BOX: on the page at rest, the first line (paperPairs' definition: own text or a control, visible, not fixed) less
   (main::before's box top + --wash-dt), and (box foot - --wash-db) less the last line or control; (iii) clear paper AS
   RENDERED: paperPairs' scratch (the paper alone black on white), a pixel clear at alpha >= 0.95, over the column's span
   the worst column's first clear row above the first line and last clear row under the last line (no clear row: 0).
   The STOP 3b table above is (ii) and (iii) at four windows on the scratch-trailed tree; read them again WITHOUT the
   trail first, as the new base.
3. THE DESIGN'S FIRST MEASURE (the note above): the sweep on New password, Verify (and Confirmed), First hundred where
   short, from the shortest height where the whole paper stands inside the window to 1100, without the trail: per row
   the stands (long/band/short), the pairs, the two clear rooms, the lines against the room's middle, and at the band's
   upper edge K' / 2 and whether the whole paper is inside. If any row cannot hold point 1 with the pairs and (d): STOP
   with the table. Else design in siteWash.css 2c alone (a selector or custom property per family for the floor room,
   declared in the ground's files; no page lane's file), then the arms, plants, box proof (long rows and 390 to the
   pixel), the sweep before and after, point 5's heights, ONE picture push (point 8), the re-cast of :1042 (point 9 and
   the STOP 3 ruling), the owner's line.
4. Still left whole: the shapes' branch, the paper's cost, the ground's one join; RULING 3 C (every wash case of the
   spec by name at e40a830, c791143dc and the tip); RULING 2's NOT GUARANTEED sentence; RULING 3 D's line.

## SITE-GROUND 16

`git rev-parse HEAD` at the seat's start, after a fast-forward to the lane's remote tip: 51ad87fd325f76db15285d0b098cd5aef5339617
(as the start file expects). The lane's one writer from 2026-12-11 14:44 UTC. ONE UNIT: the foot's floor and the band's
centring, one design, measure-first, at a desk only, under the chair's ORDER (the start file): 1 the shape and the fades
as drawn; 2 THE FLOOR; 3 a long page today's to the pixel (and the phone); 4 the centring; 5 no step but one.

### THE TREES (scratch, outside the repository, never committed)
`mb` = this lane's tip with `lane/site-page-signin-2026-12-08` at its later tip 9748394ba (P4's pictures on 2967f1476)
merged `--no-commit`, NO scratch room. Three conflicts, both sides: App.jsx (the sign-in lane's `SIGNIN_ADDRESS_MODE[view]
? 'home' : view` inside this lane's call with `params` and `search`, twice), pageBackgrounds.js (WASH_NAMES the union;
VIEW_GROUNDS both sides), siteGrammarSheet.test.js (both describes). Generator `--check` OK, 7 outlines. WASHED PAGES
THERE: the seven reading pages (/terms, /refunds, /privacy, /first-hundred, /about/what-this-is, /roadmap, /about/guide)
and the three mail pages (/set-new-password, /verify-email, /confirm-email); /signin, /register and /reset-password open
the pop-up over the landing. `m13` = this lane's tip with the sign-in lane at 14ce9f7cb (two conflicts as SITE-GROUND 15
recorded), where all 13 pages are washed: the box proof's own tree. Served builds (`npx vite build --mode e2e`): 4200 =
`mb` base, 4201 = `mb` built, 4202 = `m13` base, 4203 = `m13` built, 4211 to 4215 the plants.
E2E in the container: a scratch config in the scratch tree (`pw.scratch.config.mjs`: the repository's config spread, no
webServer, one worker, traces off, the chromium project launched with `executablePath: '/opt/pw-browsers/chromium'`),
`E2E_BASE_URL=<served build> sh scripts/gate-tail.sh npx playwright test -c pw.scratch.config.mjs
e2e/pinned-footer.spec.js --project=chromium -g "<name>" --trace off --reporter=line`, the lane's spec copied into the
scratch tree. `playwright install` never run.

### THE FIRST MEASURE (base `mb` 4200, and the design injected in the page; sent to the chair as message (1))
The sheet's insets measured at 1440 and 800 wide: the reading pages 48 above the first line, 80 under the last (Roadmap
64); the sign-in family 1 above, 64 under (New password 65). Today 2c's K assumes 48 and 64 + 16 = 80 minus 16: every
fitting page stands with its lines 8 px (reading) or 23.5 px (sign-in family) above the room's middle.
| page (1440 wide) | long today and built | today: band / short | built: fits, held above the middle / centred | step at the long edge | floor over the mirror |
| --- | --- | --- | --- | --- | --- |
| Verify, Confirmed | to 628 | 629-743 / 744+ | 629-662 (worst 11.1) / 663+ | 64 | 89.6 |
| New password | to 762 | 763-877 / 878+ | 763-796 (worst 8.6) / 797+ | 64 | 67.4 |
| First hundred | to 1064 | 1065-1177 / 1178+ | none / 1065+ | 64.4 | 8.5 |
| Roadmap | to 1968 | 1969-2071 / 2072+ | none / 1969+ | 51.4 | 2.1 |
| Terms, Refunds, Privacy, About, Guide | to 3981, 4140, 5828, 11069 (every height swept) | - | - | 68 to 78 (beyond 2160) | - |
THE FLOOR TODAY (by the box / as rendered, under the last line or control, fitting rows): New password -29.1 to -37.5 /
11.4 to 3.4; Verify and Confirmed -18.1 to -27.5 / 24.4 to 15.4; the head 1 / 16.6 to 17.2 (not a fault). HEIGHTS WHERE A
PAGE NEWLY SCROLLS: NONE (main's growth equal to the base at every swept height).

### THE CURE (BUILT, `src/styles/siteWash.css` alone; 2c replaced, 2d's comment brought in line)
WHAT A PERSON SEES: on every washed page that fits its window at a desk the words stand in the middle of the room
between the header and the footer (to 0.5 px), and no line and no control stands in the paper's fade; a long page and
every phone page are as before to the pixel.
HOW: at a desk, where the sheet's root is main's only child, main lays it out as a grid at its head (`align-content:
start`); the root keeps its own height and, on a page that fits, is moved down by its relative offset `top`, read from
the free room (main's floor less the root's own height, the root's percentage of its grid area): max(0, min(free / 2 +
KAPPA, free + tail - room, free x 10000)). KAPPA is the asymmetry of the root's paddings and the sheet's insets about the
lines; the second term holds the paper's foot inside the footer's band (the room under the last line given up only down
to the floor); the third is the step: 0 while the page is long, the whole offset from the first fitting pixel. No box
is resized, no flow moves, the document is not taller: a relative offset (no stacking context, no new containing
block: the root was already positioned). The paper's head stands on the sheet's head (as before); its foot on a fitting
page is the mirror (the dissolve's middle lines the same distance from the first and the last line, as seen through
2d's pair) held between THE FLOOR (the opaque paper reaches `--wash-room`, 0 px, under the last line or control) and
the footer's band (`--wash-fband` above main's foot); on a long page `--wash-fband`, as 2b sets it. The sheet's insets
are declared per outline in the ground's own file: `--wash-lead` and `--wash-tail` (48 / 80 by default, Roadmap's tail
64, the sign-in family's 1 / 64, the family's least). No page lane's file is touched. No script; the first painted
frame is final (one layout pass: grid, relative offset, anchors).
THE BROWSERS: as 2c before (inside `@supports (anchor-name)`, `:has()`); `svh`, grid and relative percentages are in
every browser that has anchor positioning.

### THE ARMS (`e2e/pinned-footer.spec.js`, chromium, by name; red at the base, green built, a plant red)
| case | `mb` base 4200 | built 4201 | plant (scratch copy only) |
| --- | --- | --- | --- |
| NEW `no line and no control stands in a fade` (every washed page of the tree, 1440x900, 800x900, 1440x1400, 390x844, by the box and as rendered) | RED, 8 rows: New password, Verify, Confirmed at 1440x900 and 1440x1400, Verify and Confirmed at 800x900 (worst -37.5 by the box, 3.4 rendered) | GREEN | p1, the floor's term taken out of the foot: RED, 10 rows (Verify -74.5 / 0.9) |
| the same on `m13` (13 pages) | RED, 10 rows | GREEN | |
| NEW `lines stand in the middle of the room, and a phone is not touched` (New password 1440x900 and 1440x1080, Verify 1440x900, within 2 px; both at 390x844: main not a grid, the root not moved) | RED: New password at 1440x900 -24.0 | GREEN (also on `m13`) | p2, the root's offset taken out: RED (-150.2); p2b, 2c's media from 300 px: RED (390x844: main laid out by the centring) |
| RE-CAST :1042 `the paper ends with its content: ...` | RED: (1) 16.0 off | GREEN | p3, the paper stretched to main's foot: RED (108.5 above, 201.2 under) |
| RE-CAST :1098 `the paper as seen stands even about the lines` | RED: Verify 1440x900, the lines 47.0 off as seen | GREEN | p4, `--wash-room: 20px`: RED (the pair misses by 109.0 and the foot stands 20.0 under the floor) |
Every plant was made in the scratch tree's copy only and rebuilt; the scratch file's sha256 before the plants and after:
47c94cdd2c3fd6582116e8d8b0a229f28d5460145b07112cfc36ad4719d16400, equal to the lane's file built. The lane's file at the
seat's start: db1d784118654766ee9b139819df96c17d63f455c4239cd44ad754feaffb8879.
EVERY WASHED-PAGE CASE OF THE SPEC on 4201 (`-g "washed page"`, 8 cases: :729, :789, :940, :1048, :1071, :1118, :1240,
:1273): 8 passed. UNIT FILES by name (`siteGrammarSheet`, `washWrapper`, `washOutlines`): 3 files green (39 passed, 2
skipped, as at the base).

### THE READER'S TABLE (the two re-cast cases; nothing else of either case changes)
| case | the check, old | the check, new | the guarantee, before | the guarantee, after |
| --- | --- | --- | --- | --- |
| :1042, title old `... a short page keeps a long page's room and the reading relation`, new `... a short page's words stand midway in its paper, no line in a fade, and the reading relation` | presence: `short.mainBottom - short.last - (long.mainBottom - long.last) > 100`; claim `toMatchObject({ room: 80, slack: 114 })` on /terms made short | presence: the same spare room, counted above the first thing and under the last together (`short.spare - long.spare > 100`); claim: `slack: 114`; the words midway between the fades' middles by the box within 2 px; by the box >= 0 above and under; as rendered >= 12 above and under | "a short page's paper keeps the room a long page has under its last thing, then the same dissolve" | ON A PAGE SHORTER THAN ITS WINDOW THE PAPER ENDS WITH ITS CONTENT: (1) the words stand midway between the paper's two edges, each taken at the middle of its fade; (2) no line and no control stands in a fade (by the box never negative, as rendered never under 12 px); (3) a long page is unchanged (the long page's own line, room 80 and relation 114, kept) |
| :1098 (title kept) | presence: the root keeps room under the sheet (`slack > 0.5`); `abs(above - below) <= 10`; `abs(roomA - roomB) <= 10` | presence: the page fits its window (main not past its floor); `abs(above + roomA - (below + roomB)) <= 10` (the lines in the middle as seen); where `abs(roomA - roomB) > 10`, the paper under the last line is the more and its opaque foot stands 0 to 2 px under the last line by the box | "the painting above the paper's seen head equals the painting below its seen foot, and the paper above the first line equals the paper under the last line, each to 10 px" | the lines in the middle as seen to 10 px; the two pairs to 10 px AS FAR AS THE FLOOR LETS THEM, and where it does not, the foot at the floor and no lower (the miss printed: Verify 89.6, New password 67.4) |
Why :1098 changed (the chair was told in message (1), struck nothing yet): under the order the floor wins on Verify and
New password by 67 to 90 px, and the old presence (`slack`) no longer exists in the design, so unchanged it would have
skipped itself.

### THE BOX PROOF (`tools/builtBoxes.mjs`, base beside built, 1440x900, 800x900, 1440x1400, 390x844)
`mb` (10 pages, 40 rows) and `m13` (13 pages, 52 rows): main, footer and document EQUAL ON ALL 92 ROWS (nothing scrolls
further). Every long row and every 390x844 row: 0 boxes moved, paper FILLS (equal). Moved (as designed: the page fits):
`mb` 10 rows, `m13` 15 rows (New password, Verify, Confirmed at 1440x900, 800x900, 1440x1400; First hundred 1440x1400;
on `m13` also Reset at 1440x900, 800x900, 1440x1400 and Sign in, Create your account at 1440x1400): every box of the
sheet moved down by one offset, fixed 0, shell 0. The tool's exit is 1 by its own old rule (a moved row is OTHER unless
`slack`); read row by row as above.

### THE SWEEP BEFORE AND AFTER (`tools/sweep.mjs`; the rows under `floor/`: `sw-base.txt` 4200, `sw-built.txt` 4201,
1440 wide, 600 to 1100 every 20, 1400, 2160, on First hundred, Roadmap, New password, Verify, Confirmed; `swl-*` the five
long reading pages at 600, 900, 1400, 2160; `sw-*800.txt` 800 wide; `bx10.txt`, `bx13.txt` the box proof)
On the rows that fit with the whole paper inside the window, worst, base / built:
| reading | base | built |
| --- | --- | --- |
| the lines' middle from the room's middle | -75.1 (Verify 640) | -11.1 (Verify 640, held above by the floor), 0 to -0.5 from 663 (Verify) and 797 (New password) |
| clear paper under the last line, by the box | -37.5 (New password 920 and up) | 0 (the floor) |
| the same as rendered | 3.4 (New password 920 and up) | 24.4 (First hundred 1080 and up) |
| clear paper above the first line, as rendered | 16.6 | 16.6 (unchanged) |
| painting above less below (the first pair) | 58.1 | 89.6 (Verify: the floor's miss, printed) |
| paper above the first line less under the last (the second pair) | -146.9 | -89.8 (Verify: the same miss) |
The built rows equal the design injected in the page on every one of the 140 rows. The pairs per height for New password
and Verify (ruling 1 (a)'s print, every 20 px from the shortest height where the whole paper is inside the window to
1100) are the `paint` and `room` columns of `sw-built.txt`: New password 66.4 / -67.4 from 800, Verify 89.6 / -89.6 from
680, constant (the floor's miss, nothing else).
AT 800 WIDE (no pinned footer, the room to the window's foot): the band held above the middle is longer (KAPPA grows by
the footer's band): New password -34.1 at 780, centred (-0.5) from 900; Verify -36.6 at 640, -6.6 at 700, 0 from 780;
First hundred -2.1 at 1080. The floor 0 to 1 by the box, 25 to 41 as rendered. Today at 800: -98.1, -100.6, -82.1.

### FOR THE OWNER (what a visitor sees change; each his to strike)
1. At a desk, New password, Verify and Confirmed (and the sign-in pages wherever they are still pages) now stand with
   their words in the middle of the painting whenever the page fits the window, from about 800 px high (New password)
   and 663 px (Verify) up; before, the words stood 24 px high at 900 and up to 75 px high just above the height where
   the page stops scrolling.
2. The paper under the last button or link reaches past it on every washed page: on Verify and Confirmed the "Go to
   sign in" button and on New password the last link no longer sit in the paper's fade. The paper's foot therefore
   stands lower than the paper's head is high: on Verify the painting below the paper is 89.6 px less than above it, on
   New password 67.4 px (the floor wins over the even paper, as ruled).
3. First hundred at 1440 by 1100 and taller, and Roadmap when it fits (about 1970 px high and taller), stand in the
   middle too; the long reading pages (Terms, Refunds, Privacy, About, Guide) and every phone page are unchanged to the
   pixel.
4. THE ONE STEP (the chair's line 5, his to strike): when the window is dragged taller through the one height where a
   page stops scrolling, the words step down once: Verify and Confirmed at 629 px by 64 px; New password at 763 px by
   64 px; First hundred at 1065 px by 64.4 px; Roadmap at 1969 px by 51.4 px (the long reading pages only beyond 2160,
   by 68 to 78 px). Everywhere else they move with the window by no more than its change.
5. NO PAGE NEWLY SCROLLS: none scrolls sooner or further than before (main, footer and document equal on all 92 rows).
FOR THE OWNER (ruling 3 D): nothing you see changes by the re-cast of the two cases; they now hold what is built.
NOT GUARANTEED (ruling 2's sentence): on a phone a short page begins under the painting at the page's head; it is not
centred in the window.
FOR THE OWNER'S SIGNING: nothing (no size, first-paint figure, census row, golden or picture baseline moves; the pairs
block of 2d is not re-printed).
WORDS: none changed.

### OPTIONAL FOLLOW-UPS (named, not built)
1. `tools/paperPairs.mjs` reads "short" by the old room under the sheet (`slack`), which the design no longer keeps: its
   `--print` and `--check` now find no page short. Re-cast its test to "fits" before the pairs are printed again.
2. `--wash-lead` and `--wash-tail` are declared by hand from the measure (as the pairs once were not): a tool could
   print them per family and check them, as paperPairs does the pairs.
3. `tools/builtBoxes.mjs` classifies a moved row by the old `slack`; a "fits" reading would let its exit code stand alone.

Step pushed: d0bfb06cc1945bb77cd3883955beae51e651e0e2 (the hook's three gates passed: typecheck:ratchet,
typecheck:domain:strict, lint; the remote tip read by name equal). Message (2) sent.

### THE PICTURES (`pictures-floor/`, one push, each looked at by this seat; README in a person's words)
Verify 1440x900, New password 1440x900, 1440x1080 and 1440x800, First hundred 1440x1100: without the cure (4200) beside
built (4201); New password and Verify at 390x844 as they stand on the built tree (nothing built on a phone). The widest
side 2952 px. `tools/footPanes.mjs --route <r> --width <w> --height <h> --pane "Without the cure (base)=<4200>" --pane
"Built=<4201>"`.
Pictures pushed: 1630db0cc4c4c250bdcd954d3cb342003d578018 (gates passed; remote tip read by name equal). Message (3) sent.

### SITE-GROUND 16: CLOSE (`SITE-GROUND 16 BUILT 1630db0cc`, closed at its context line)
BUILT AND PUSHED: the unit (d0bfb06cc: the floor and the centring in one design, the two new arms, the re-casts of
:1042 and :1098) and its pictures (1630db0cc). The chair's record read before the close (through E-20): no entry rules
on this seat. Messages (1) to (3) sent; nothing struck when read.
NOT DONE, for a successor (the start file's "as your context carries"):
- RULING 3 C: every wash case of `e2e/pinned-footer.spec.js` by name at e40a830, at c791143dc and at this tip, each named
  here with its result. At this tip on `mb` (4201) the 8 washed-page cases passed (above); at the two older trees not
  run by this seat. The three unit files red identically at the base and the reader check that cannot run in a clone
  (missing commit f7a10dcdaeda43c57cffb9211d81847ad29911e5) stand as SITE-GROUND 14 and 15 named them; not re-read.
- RULING 2's NOT GUARANTEED sentence and RULING 3 D's line are written above (words only).
- LEFT WHOLE: the shapes' branch, the paper's cost, the ground's one join; the optional follow-ups above.

RESUME PLAN (a successor starts from this alone):
1. Read this section whole, then the chair's record (`CHAIR-HANDOFF-EIGHTEENTH.md`, entries after E-20 naming
   SITE-GROUND 16 or 17): if the chair STRUCK the re-cast of :1098 or the step, that ruling comes first.
2. TREES as "THE TREES" above (`mb` with the sign-in lane at 9748394ba or later; `m13` with it at 14ce9f7cb); the scratch
   Playwright config in words: the repository's config spread, `webServer` undefined, one worker, traces off, the
   chromium project with `launchOptions.executablePath = '/opt/pw-browsers/chromium'`; never committed.
3. RULING 3 C: `git worktree add --detach <scratch>/e40 e40a830` and `.../c79 c791143dc`, `npm ci` linked, `npx vite
   build --mode e2e`, serve, run each wash case of THAT tree's spec by name (`-g "washed page"` lists them), and this
   tip's; a table per case and tree into this file; push.
4. The sweep and the box proof are `tools/sweep.mjs` and `tools/builtBoxes.mjs` (the latter's exit is 1 on fitting rows
   by its old `slack` rule: read the rows). The plants are in words in THE ARMS table.

### AFTER THE CLOSE: THE CHAIR'S E-17 (sent 15:13 UTC, read 15:52 UTC), BUILT
E-17: the first measure NOT STRUCK; the step allowed by E-13 point 4 (5); THE OLD CASE AT :1098 IS RE-CAST as this seat
said, made no blunter than the old: (a) where centred, the lines' middle within 1 px of the room's middle; (b) where
the floor wins, the foot at the floor to the pixel (0 to 1 by the box) and the miss printed per page, equal to the table
within 1 px; (c) where it does not win, the pairs within 10; (d) in the band held above the middle, no further than the
table's worst plus 1; (e) every page and height of the old case kept. A plant for (a) and (b). The README to say what
the eye meets under Verify's and New password's pictures, with the two figures.
:1098, OLD (d0bfb06cc) BESIDE NEW, with the line each rests on:
| line | old | new | rests on |
| --- | --- | --- | --- |
| heights | 900, 1400 | Verify 640, 900, 1400; New password 780, 900, 1400 | (e) kept, (d) the held band added |
| the lines | as seen, `abs(above + roomA - (below + roomB)) <= 10` | `abs(lines) <= 1` (centred); `<= worst + 1` at 640 (12.1) and 780 (9.6) | (a), (d) |
| where the floor wins | `atFloor` 0 to 2 | `atFloor` 0 to 1 (rounded to 0.1); the miss annotated and within 1 of 89.6 (Verify) and 67.4 (New password) | (b) |
| where it does not | pairs within 10 | unchanged | (c) |
Runs (`mb`, by name): base 4200 RED (Verify 640, -75.1); built 4201 GREEN; plant (a), the sign-in family's
`--wash-lead` 1 -> 5 px: RED (Verify 900, -2.0); plant (b), the floor's term in the paper's foot 2 px lower: RED (Verify
900, the foot 2.0 under the last line). Plants in the scratch copy only; its sha256 after each equal to the lane's,
47c94cdd2c3fd6582116e8d8b0a229f28d5460145b07112cfc36ad4719d16400 (`siteWash.css` not changed by E-17).
README: "WHAT THE EYE MEETS" added under New password's pictures (Verify 67 / 157 as seen, New password 67 / 135).

### THE CHAIR'S E-22 (sent 15:55 UTC, read 16:00 UTC): THE CURE ACCEPTED; (b) AND (c) BUILT
(a) the centring within 2 px in the new case: accepted by the chair (the re-cast :1098 holds 1 px, as built at b504a301d).
(b) THE PRINTED MISS HELD: the re-cast :1098 (as built at b504a301d) holds the miss within 1 of the page's figure (Verify
89.6, New password 67.4), the figures now named beside their table in the test (`floor/sw-built.txt`). PLANT, the foot's
fade made deeper (the sign-in outline's desk `--wash-db` 196 -> 236 px in the scratch copy of `wash/wash-signin.css`):
RED (Verify 1440x900: the miss 126.8 against 89.6).
(c) THE HELD BAND READ: the new centring case also reads Verify at 1440x640 and New password at 1440x780 (the sweep's
worst rows): the page fits; the lines above the middle by no more than 11.1 + 1 and 8.6 + 1, and not below it. PLANT,
`--wash-room: 10px` in the scratch copy of siteWash.css: RED (New password 780: -18.6).
Both cases GREEN on the built tree (4201, 2 passed). Scratch copies restored: siteWash.css 47c94cdd..., wash-signin.css
9822ecc6..., equal before and after. The spec and STATE only; no product file.

### CLOSE, SECOND TIME: `SITE-GROUND 16 BUILT` at this commit
MY CONTEXT, by my own estimate: past the 160,000 line (about 185,000). Ruling 3 C is NOT run by this seat: the cases
by name at the three trees are the successor's first step. Counted at this tip only (`mb`, 4201): the spec's wash
cases are the 8 named under THE ARMS (:729, :789, :940, :1048, :1071, :1118 the re-cast, :1240 the floor, :1273 the
centring), 8 passed at d0bfb06cc; :1118 and :1273 passed again after E-17 and E-22. At e40a830 and c791143dc: not run.
RESUME PLAN: 1. the record after E-22 naming this lane. 2. RULING 3 C as step 3 of the plan above (the trees, the
scratch config in words, each case by name and count per tree into this file, push). 3. Left whole as before.
