Base: `git rev-parse HEAD` at seating = ea155aa2ad4ceaf3ef29589b1842a4b0f01c5b25 (the join `lane/fourth-join-2026-12-06`, JOINER 11 CLOSED). Branch `lane/site-page-landing-2026-12-08`.

# SITE-PAGE LANDING: STATE

The seat SITE-PAGE LANDING of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3), seated 2026-12-08. Family word `landing`; the page is `/`, signed out and signed in, at 1440 and at 390. THIS UNIT IS A MEASURE, A GATE CONFIRMED AND A PROPOSAL: NO CHANGE TO THE PRODUCT IS COMMITTED. The seating prompt's order: (i) PART 0; (ii) the gate confirmed by a plant; (iii) the measures; (iv) the proposal; then stop, `SITE-PAGE LANDING PROPOSAL <sha>`.

Read: START-SITE-PAGE.txt and START-SITE-PAGE-SAMPLED.txt (chair's record at 301aa0b799), COMMON-FOURTEENTH, COMMON-SEVENTEENTH, COMMON-REBUILD; the sample 6 folder (`new.html`, `new-edits.js` whole, `extra.css`, `SECOND-PASS.md` whole, `MEASURES.md`, `WORDS.md` by section); `samples/rulings/landing.md`; the roadmap's 4.A whole and wave 9's row of 8.3; ODQ section 934.27 (by search on the ledger branch); site-ground STATE's part 0 (a) and its recipe; words-build STATE-A's landing rows.

## THE REDS THAT STAND ON THIS BASE AND ARE NOT THIS SEAT'S (said once)

`presumedThings.walker` (one row of Privacy; the joiner re-keys it); `phoneChromeFloor` (rows that wait on the owner's signing); `voiceMechanics` (two, cured by a lane not yet joined); the doc counts of `architectureFreshness` (the final tree's); `tests/copy/hallWordsPin.test.jsx` (cured on another lane); the manifest's totality for `tests/design/siteGrammarSheet.test.js` (another lane's unit). None is run or touched by this seat except where a file of the proposal is read by one, and then it is named.

## (i) PART 0 FOR THE LANDING

(a) is the measures section (iii) below (taken once, for both uses). (b) and (f): PENDING in the next push. (c), (d), (e), (g), (h): read from source at ea155aa2ad by a reading agent of this seat (read only; one test run by name, `welcomeJourney.test.jsx`, red at the base, 1 of 4); line numbers are the base's.


Read at `ea155aa2ad` in /home/user/settlement-engine, read-only. Line numbers are from that tree.

**The route.** A bare `/` sends a signed-out visitor to `/home` and a signed-in member to `/create` (src/App.jsx:201-225). A member who goes to `/home` directly still gets the landing, by the header's nock or the footer's home button. The view is mounted at src/AppViews.jsx:162 (`HomeLanding`, lazy at :48).

**The phone.** The breakpoint is `useIsMobile()` at 640 px (src/hooks/useIsMobile.js:11), read once in src/App.jsx:135 and passed down. Below 640 px the landing is the hero alone (src/components/HomeLanding.jsx:180, :210). The below-fold chunk is not mounted there at all, not merely hidden.

**The file tree, as rendered:**

```
HomeLanding.jsx                          (hero, eager within its lazy chunk)
└─ home/LandingBelowFold.jsx             (React.lazy; desk/tablet only)
   ├─ home/WelcomeJourneyBackdrop.jsx    (the film)
   │  ├─ loadingJourney/JourneyFilm.jsx  (JourneyFilmView: <img> floor + <video>)
   │  │  └─ loadingJourney/journeyManifest.js (URLs)
   │  └─ loadingJourney/useScrollJourney.js
   ├─ home/LandingArtifacts.jsx          (MiniDossierCard, VoiceCards, VoiceNarrateButton,
   │                                      AdvanceTimeCard, RealmMapCard, cardStyle, SCENE)
   │  └─ home/landingFixture.js
   ├─ generate/FoundingWorlds.jsx        (React.lazy; the commons fallback; SHARED with /create)
   ├─ UnderDevelopmentMark.jsx, primitives/AvailableAtLaunchPill.jsx (→ Pill)
   └─ primitives/Button.jsx, StateBadge, Badge, RefusalNotice (→ generate/ClerkNote)
copy/landing.js (tl)  ·  src/index.css (.sf-landing-*, .sf-welcome-leg)  ·  components/theme.js → design/tokens.js
```

---

## (e) Files per change, and who else renders them

### The tokens the changes name

| Token | Where it is defined | Value | Note |
|---|---|---|---|
| `MUTED` (the pale ink the landing uses) | src/components/theme.js:42 → src/design/tokens.js:679 (`color['muted-500']`, :68) | #9C8068 | "chrome only"; it fails AA for body text (theme.js:43-46) |
| `SECOND` (theme.js) | src/components/theme.js:48 → src/design/tokens.js:685 (`color['ink-800']`, :51) | #2C2210 | **This is NOT the house's secondary ink.** It is ink-800, darker than `--oc-ink-secondary`. Mapping MUTED to `SECOND` would set ink-800. |
| `BODY` | theme.js:47 → tokens.js:684 (`ink-600`) | #4A3B22 | |
| `--oc-ink-secondary` | src/styles/organicVars.css:11 (GENERATED, do not hand-edit), from src/design/organic/ink.js:39 (`INK.secondary`) | #6B5340 | Eager CSS (main.jsx). It is used from JSX as `'var(--oc-ink-secondary)'` in src/components/primitives/Segmented.jsx:65. There is also a class `.oc-ink-secondary` (src/styles/organic.css:28, :85). Drift is guarded by tests/design/organicVars.test.js. |
| `BORDER` / `--oc-ink-hairline` | tokens.js:687 (`BORDER: '#C8B89A'`); organicVars.css:12 | #C8B89A | the hairline frame |
| `R` (radius) | tokens.js:738 → `radius` tokens.js:510-518 | sm 4, md 6, lg 8; `radius.button` 999 | |
| `ELEV` | tokens.js:763 → `elevation` tokens.js:521-525 | rgba shadows | |
| `FS` | tokens.js:751-754 | xs 11, sm 12, md 13, '12.5', lg 15, '14', '14.5', '16', xl 17 … | |
| Phone floor | src/design/proseScale.js:86 `PHONE_CHROME_FLOOR = 12`; `chromeFontSize` :104-107 | 12 | |

### Where the landing's classes are styled (all in src/index.css)

| Class | Lines | Used at |
|---|---|---|
| `.sf-landing-hero` | 341-350 (86vh floor; `background-attachment: fixed`) | HomeLanding.jsx:95 |
| `.sf-landing-scene-cream` (translucent rgba(247,240,228,0.9)) | 364-366 | LandingBelowFold.jsx:527, :583, :625, :672 |
| `.sf-landing-scene-dark` | 369-377 | LandingBelowFold.jsx:689 |
| `.sf-landing-cue` + reduced motion | 382-389 | HomeLanding.jsx:192 |
| `.sf-welcome-leg` (100vh; 70vh at hover:none / ≤768 / reduced motion) | 404-410 | LandingBelowFold.jsx:520, 563, 578, 620, 669, 684 |
| `.sf-landing-prose-fade` | 416-419 | LandingArtifacts.jsx:240 |

None of these classes is used outside the landing (grep of `src`).

### Changes 1 to 7: the exact sites

| # | File:line | What is there today | What would change |
|---|---|---|---|
| 1 | src/components/HomeLanding.jsx:168-170 | the hero's free line, `tl('hero.reassure')` = "Free. No account needed to forge your first town." (copy/landing.js:45), FS.sm 12 px, rgba(251,245,230,0.7) | add the text link beside it. The hero renders at **both** widths, so the link appears on the phone too. |
| 1 | src/copy/landing.js:163 | `voice.pricingLink: 'Credit pricing'` | **The words already exist.** The hero can read `tl('voice.pricingLink')`. Renaming or moving the key moves the launchLock pin (see d). |
| 1 | src/components/home/LandingBelowFold.jsx:607-614 | `<Button variant="ghost" size="sm" onClick={() => onNavigate('pricing')} style={capsLink}>{tl('voice.pricingLink')}</Button>` under "The voice" | remove it. Its row at :598-615 then holds only `VoiceNarrateButton`. |
| 1 | LandingBelowFold.jsx:91-95 (comment), :499-501 (comment) | prose naming `voice.pricingLink` as one of the pricing routes | stale comment only |
| 1 | route target | `onNavigate('pricing')` → `/pricing` (src/lib/routes.js, view `pricing`) | The hero already receives `onNavigate` (HomeLanding.jsx:71). |
| 2 | LandingBelowFold.jsx:80 | `PANEL_BG = 'rgba(255,251,245,0.9)'` (translucent) | opaque paper ground |
| 2 | LandingBelowFold.jsx:85 | `panelStyle` = PANEL_BG, `1px BORDER`, `borderRadius: R.lg`, `boxShadow: ELEV[1]`; used at :532 (Forge panel), :630 (Realm panel) | square plate, hairline |
| 2 | LandingArtifacts.jsx:114 | `cardStyle` = CARD, `1px BORDER`, `borderRadius: R.lg`, `boxShadow: ELEV[2]`. Exported. Used by MiniDossierCard :210, AdvanceTimeCard :402, RealmMapCard :452, and the gallery tile at LandingBelowFold.jsx:340 (which adds `boxShadow: ELEV[1]`) | square, no shadow |
| 2 | LandingArtifacts.jsx:341, :352 | VoiceCards' RAW and NARRATED cards: inline `R.lg` + `ELEV[1]` (narrated border rgba(123,79,207,0.35)) | square, no shadow |
| 2 | LandingArtifacts.jsx:245, :529 | the hook rows and chronicle rows (CARD_ALT, `R.md`) | inner plates; square them too if "cards" includes these |
| 2 | LandingArtifacts.jsx:460-463 | the realm-clock overlay box: rgba(255,251,245,0.94), `R.lg`, `ELEV[2]` | opaque, square |
| 2 | LandingBelowFold.jsx:460-468 | TierStrip cards on the **dark** closer: translucent rgba grounds, `R.lg` | **Ambiguous.** These are on the dark scene, so an "opaque paper ground" would re-theme them. The owner should decide. |
| 2 | (chips, not cards) LandingArtifacts.jsx:131 (Chip `R.sm`), :267 (Save chip `R.lg`), :473 (Advance time chip `R.lg`), :488/:495/:504 (pins and labels, with `ELEV[1]`), :540 (relationship chips `radius.button`); LandingBelowFold.jsx:112/:114 (waypoint dot, `ELEV[1]`), :122, :130 (waypoint pills `radius.button`), :349 (tile tier tag) | rounded and shadowed chips | Out of scope unless "cards" is read widely. They count in the kill list (see d). |
| 2 | src/index.css:364-366 | the sections' own translucent cream | Not a card. Leave it, or opaque the plates only. If changed, the film no longer shows through. |
| 2 | src/components/generate/FoundingWorlds.jsx:141-142, :128 | the curated cards are **already** square with a hairline and an opaque CARD_ALT, no shadow | nothing to do |
| 3 | src/components/generate/FoundingWorlds.jsx:168-170 | `<Button variant="primary" size="sm">Visit {name}</Button>` ×3 (SAMPLE_SETTLEMENTS: Cnocby, Mossgate, Black Crag) | secondary face. **This is a SHARED file** (also /create, GenerateWizard.jsx:373). Needs a prop, or the change applies to /create too. |
| 3 | LandingArtifacts.jsx:470-474 | the decorative "Advance time" `<span>`: GOLD fill, CARD ink, `R.lg`, FS.xs | the plain secondary look. It must stay a `<span>` (pinned). |
| 3 | (other gold today, for reference) HomeLanding.jsx:147 (hero CTA, primary); LandingBelowFold.jsx:653 (See Cartographer, primary, withheld while the Realm door is closed; launch skin while purchases are closed); :704 (closer CTA, primary); LandingArtifacts.jsx:221 (gold Population Badge); LandingBelowFold.jsx:126-135 (gold "Cartographer" waypoint pill); :111-114 (gold waypoint dots) | | not listed in the plan |
| 4 | **Hero (both widths):** HomeLanding.jsx:168 (reassure FS.sm 12), :187 (scroll cue `chromeFontSize(FS.xs)` = 11 at desk), :147/:156 (Button `lg` → FS.md 13, Button.jsx:133) | | ≥14 at desk; the phone floor is 12 |
| 4 | **LandingBelowFold.jsx:** :87 capsLink FS.sm (Full pricing; the Credit pricing button goes); :118 waypoint pill FS.xs; :128 gold pill FS.xs; :138 mark FS.sm; :347 tile tier tag FS.xs; :358, :361 FS.sm; :365 Button sm (11); :401 FounderSeatLine FS.xs (never renders, see h); :476 tier badge FS.xs; :488 tier body FS.md 13; :547, :550, :593, :657 FS.sm; :653 Button md (12); :655 launch pill (Pill FS.xs); :704 Button lg (13); :709 ghost sm + capsLink 12 | | |
| 4 | **LandingArtifacts.jsx:** :115 eyebrowGold FS.xs; :116 monoTag FS.xs; :129 Chip FS.xs; :197 Button sm 11; :220 StateBadge md (**11 px, hard-coded**); :221 Badge md (FS.xs); :227 tabs FS.xs; :248 FS.xs; :260 FS.sm; :266, :269, :275 FS.xs; :319 Button `ai` md 12; :323 Button sm 11; :343/:354 StateBadge; :346 FS['12.5']; :355 FS.xs; :411 FS.xs; :417 FS['12.5']; :428 FS.sm; :464 FS.xs; :472 FS.xs; :494 FS.xs; :502 FS.xs; :524 FS.sm; :532 FS.xs | | |
| 4 | **FoundingWorlds.jsx (shared):** :132 FS.sm; :155 FS.md 13; :156 `chromeFontSize(FS.xxs)` 10; :158 `proseFontSize(FS.xs)` 11; :162 `chromeFontSize(FS.xxs)` 10; :168 Button sm 11 | | moves /create too |
| 4 | **Primitives on the page:** Button.jsx:130-134 (sm 11 / md 12 / lg 13); Pill.jsx:42 (FS.xs); Badge.jsx:24-29 (sm 10 / md 11); StateBadge.jsx:63-65 (9 / 11); generate/ClerkNote.jsx:45 (rubric FS.xs), :52 (body FS.sm), reached through RefusalNotice | | see the shared-primitive flags below |
| 5 | MUTED on paper: LandingBelowFold.jsx:358 (votes); LandingArtifacts.jsx:116 (`monoTag`, used at :251, :344, :405, :429, :516), :228 (inactive tabs), :260 (brief.more), :269 (saveNote), :275 (deterministic), :411 (chapter season), :428 (derivedLine), :464 (clockLabel), :524 (regionLine), :532 (chronicle week); FoundingWorlds.jsx:156, :160 (shared) | MUTED #9C8068 | → `var(--oc-ink-secondary)` #6B5340 (or `INK.secondary` from design/organic/ink.js, a lazy module). LandingBelowFold and LandingArtifacts import MUTED from theme.js at :27 and :39. |
| 5 | (not pale) the `SECOND` uses at LandingBelowFold.jsx:119, :361, :535, :547, :550, :593, :657 and LandingArtifacts.jsx:240, :254, :266, :417 | SECOND = ink-800, darker | Not "pale". Do **not** swap them to `--oc-ink-secondary`: that would lighten them. |
| 5 | (dark grounds, out of scope) HomeLanding.jsx:141, :168, :188; LandingBelowFold.jsx:119-121, :402, :480-483, :488, :713 | rgba cream on dark | not on paper |
| 6 | LandingBelowFold.jsx:83 `h2Style(isMobile)`. It is shared by all four cream h2s: Forge :533, Voice :590, Realm :631, Commons :676 | no `textWrap` | add `textWrap: 'balance'` for Forge and Realm only, or locally |
| 6 | LandingBelowFold.jsx:699-702 | the closer h2 (inline style, FS 44/32) | same |
| 6 | copy (unchanged): landing.js:53 forge.h2 'Pick a size and forge. Eighteen dials when you want them.'; :175 realm.h2 'Make it canon. Then let the world happen to it.'; :271 closer.h2 'The world holds together. Yours can too.' | | "Each sentence on its own line" with no word change means splitting the string at render. **This changes the h2's text-node structure, which many pins read** (see d). |
| 6 | precedent | HomeLanding.jsx:134 already sets `textWrap: 'balance'` on the h1 | |
| 7 | src/components/home/WelcomeJourneyBackdrop.jsx:44-51 | `neared` turns true on the **first scroll event with scrollY > 0** (a window scroll listener), or at mount when the page is restored already scrolled. `filmEnabled = flag('welcomeJourneyFilm') && neared` | Swap for "reaches it" (for example an IntersectionObserver on leg 0, `[data-welcome-leg="0"]`, LandingBelowFold.jsx:520). Moves welcomeFilmNearing.test (see d). |
| 7 | src/components/loadingJourney/JourneyFilm.jsx:58-74, :121-149 | `<video src={legVideoUrl(n)} muted playsInline preload="auto">` for the current leg, plus a hidden **prefetch** `<video preload="auto">` for leg n+1. Mounted only when `filmEnabled && filmLive` (fine pointer, motion allowed) | **SHARED** with generate/PipelineReveal.jsx (the loading film). Gate it in the backdrop instead, if possible. |
| 7 | JourneyFilm.jsx:112-117 | the floor `<img src={stopStillUrl(floorStill)}>`, always (still-0 at the top; the hero uses the same URL, HomeLanding.jsx:57) | |
| 7 | src/components/loadingJourney/journeyManifest.js:34, :53-67 | the URLs `/media/journey-legs/bg/leg-N-…mp4` and `still-N-….jpg` | no change |
| 7 | src/lib/flagRegistry.js:127 | `welcomeJourneyFilm: true` | |

### Who else renders each component and stylesheet in that list

| File | Importers / renderers outside the landing | Shared primitive? Alter, or override for the landing? |
|---|---|---|
| src/components/HomeLanding.jsx | AppViews.jsx:48/:162 only; named in src/design/boundBook.js:97 | landing-only |
| src/components/home/LandingBelowFold.jsx | HomeLanding.jsx:50 only | landing-only |
| src/components/home/LandingArtifacts.jsx | LandingBelowFold.jsx:70-72 only (its exports `cardStyle`, `SCENE`, `Chip`, `REALM_MAP_GEOMETRY` are read by tests only) | landing-only |
| src/components/home/WelcomeJourneyBackdrop.jsx | LandingBelowFold.jsx:24 only | landing-only |
| src/components/loadingJourney/JourneyFilm.jsx | WelcomeJourneyBackdrop.jsx:27, **generate/PipelineReveal.jsx** (the /create loading film); boundBook.js:98 | **Shared.** Do not change `JourneyFilmView` for (7). Gate `filmEnabled` in the backdrop. |
| src/components/loadingJourney/useScrollJourney.js | WelcomeJourneyBackdrop.jsx only | landing-only |
| src/components/generate/FoundingWorlds.jsx | LandingBelowFold.jsx:69 (lazy), **GenerateWizard.jsx:36/:373 (/create)** | **Shared.** Changes (3), (4) and (5) inside it alter /create, unless a prop such as `face`/`variant` is added (the file still changes) or the landing wraps it. |
| src/components/primitives/Button.jsx | **251 files** | **Shared.** The landing can override per call: `style` spreads after `fontSize` and `borderRadius` (Button.jsx:191, :195, :201). The variant is a per-call prop. Do not alter `SIZES` (:130-134), because every page moves. |
| src/components/primitives/StateBadge.jsx | SettlementDetail.jsx, LandingArtifacts.jsx | **Shared, with no `style` prop.** Its font size is hard-coded 11/9 (:63-65) and its radius is 4. Change (4) cannot be met by override: the primitive must change (moving SettlementDetail), gain a prop, or the landing must drop it. |
| src/components/primitives/Badge.jsx | 11 files (surveyor panels, BottomSheet, Disclosure, DmScreen, TableLedgerPanel, ContentDraftEntry, AuspicePanel, LandingArtifacts) | Shared. `style` spreads last (:62), so override is possible. |
| src/components/primitives/AvailableAtLaunchPill.jsx → Pill.jsx | 32 importers | Shared. It accepts `style` (Pill spreads it last, Pill.jsx:45), so override is possible. |
| src/components/primitives/RefusalNotice.jsx → generate/ClerkNote.jsx | RefusalNotice: 12 files; ClerkNote: 11 | **Shared.** Inner sizes (ClerkNote.jsx:45, :52) cannot be overridden: `style` reaches the outer box only. (4) would need ClerkNote to change, which moves every refusal surface (also the /home, /create and /realm phone-floor rows). |
| src/components/UnderDevelopmentMark.jsx | 11 files (PricingPage, HowToUse, AnonTierTeaser, DossierLadderModal, CatalogTabs, RegistryHubs, AboutManifesto, LivingWorldTab, PricingTierCards, PricingBands, LandingBelowFold) | Shared. It inherits font, size and weight, so nothing to change. |
| src/copy/landing.js | HomeLanding, LandingBelowFold, LandingArtifacts (and src/copy/footer.js names it in a comment) | landing-only namespace |
| src/index.css | global eager sheet (every page) | The `.sf-landing-*` rules are landing-only, but the file is render-blocking and budgeted (see d, firstPaintNonJs). |
| src/components/theme.js, src/design/tokens.js | ~every component | Do not change MUTED globally. Override at the landing sites. |
| src/styles/organicVars.css | generated, eager, global | read it only |

---

## (c) IDs and anchors

### Every `id=` on the landing

| id | Element | File:line | Widths | Referenced by |
|---|---|---|---|---|
| `sf-hero-title` | hero `<h1>` | HomeLanding.jsx:132 | both | `aria-labelledby` :94. Tests select `section[aria-labelledby="sf-hero-title"]` (homeLanding, pinnedFooter, e2e/pinned-footer) |
| `forge` | §01 `<section>` | LandingBelowFold.jsx:525 | desk/tablet only | the scroll cue `href="#forge"` HomeLanding.jsx:182, and `scrollToForge` → `document.getElementById('forge')` :67-68; tests |
| `sf-forge-title` | §01 `<h2>` | LandingBelowFold.jsx:533 | desk | aria-labelledby :526 |
| `voice` | §02 `<section>` | :581 | desk | tests (homeLanding cream list) |
| `sf-voice-title` | `<h2>` | :590 | desk | :582 |
| `realm` | §03 `<section>` | :623 | desk | sellingDoors.test (`getElementById('realm')`) |
| `sf-realm-title` | `<h2>` | :631 | desk | :624 |
| `commons` | §04 `<section>` | :672 | desk | e2e/visual-polish waits on `#commons` |
| `sf-commons-title` | `<h2>` | :676 | desk | :672 |
| `closer` | §05 `<section>` | :687 | desk | many tests wait on `#closer`; sellingDoors |
| `sf-closer-title` | `<h2>` | :699 | desk | :688 |

There are no `id`s in LandingArtifacts, WelcomeJourneyBackdrop, JourneyFilm, FoundingWorlds, Button, Pill, Badge, StateBadge, ClerkNote or UnderDevelopmentMark. No other element in `src` carries `id="forge|voice|realm|commons|closer"`, so there are no collisions.

**Hooks that are not ids** (tests read them): `data-testid="commons-awaiting-gallery"` (LandingBelowFold.jsx:318/:319, with `data-reserve="curated|rows"`); `data-testid="founding-worlds-plate"` (FoundingWorlds.jsx:128); `data-welcome-leg="0..5"`; `data-welcome-journey` (WelcomeJourneyBackdrop.jsx:71); `data-journey-film` (JourneyFilm.jsx:108); `data-realm-pin`, `data-realm-pin-label` (LandingArtifacts.jsx:485, :492); `data-launch-pill`; `data-under-development-mark`.

### Every link into the landing or its sections, from anywhere under `src`

| From | Code | Resolves to |
|---|---|---|
| The hero scroll cue | HomeLanding.jsx:181-195, `<a href="#forge" onClick={scrollToForge}>` | `#forge` on the same page, smooth scroll (auto under reduced motion), :60-69. Desk only (:180). `preventDefault` means the URL hash never changes. |
| The header nock / logo ("SettlementForge home") | nav/ArrowHeader.jsx:204 `onClick={onHome}` ← App.jsx:642 `onHome={() => setView('home')}` | `/home`, the top of the page |
| The footer home button | footer/LegalRibbonRow.jsx:196 `onNavigate('home')` (when `showHome`) | `/home` |
| The bare-root front door | App.jsx:221-222 `replacePath(authTier === 'anon' ? '/home' : '/create')` | the landing for a signed-out visitor only |
| The route table | lib/routes.js:64 `{ view: 'home', path: '/home', title: 'Welcome' }` | |
| The canonical URL | lib/seo.js:256 (`view === 'home' ? '/' : …`) | the canonical for the landing is `/` |

The searches `href="/#`, `'/#`, `"/#`, `/home#`, `#sf-`, `navigate('/')` and every `scrollIntoView` / `getElementById` naming a landing id found **nothing else**. No redirect in `redirectForView` (routes.js:462-471) targets `home` with a hash, and no part of the app links to `/home#forge` or any other section.

A typed `/home#realm` would not scroll anyway: the sections arrive in a lazy chunk after load, and nothing reads `location.hash` for the landing.

---

## (d) The pins

Labels: **WOULD** = the planned change, as described, reds or forces an edit. **COULD** = it depends on how the change is built. **WOULD NOT** = unaffected.

### Rendering and behaviour tests

| Test | What it asserts that the change could move | Verdict |
|---|---|---|
| tests/components/launchLock.libraryHeaderLanding.test.jsx:283-294 | Renders `LandingBelowFold` alone, then `getByText(landing.voice.pricingLink, { selector: 'button' })` and `expectLive` (textContent === 'Credit pricing', enabled, no pill). Also See Cartographer locked with the pill (door opened by the double). | **WOULD** (1): the Credit pricing button leaves LandingBelowFold. The arm must move to HomeLanding, or read the hero, and it must use `<a>` if the hero link is an anchor (`selector: 'button'`). The See Cartographer half: would not. |
| tests/ui/homeLanding.test.jsx:96-104 | `findByText(h2)` for forge, voice, realm, commons and closer h2 | **WOULD/COULD** (6): splitting the h2 into spans or `<br/>` breaks `getByText` on the full string. The default matcher reads the element's own text nodes, so `<br/>` with the space kept may survive, but spans will not. |
| homeLanding.test.jsx:81-89, :112-127, :156-179, :390, :572-575 and most arms | `await screen.findByText(landing.closer.h2, …)` used as the "below fold arrived" anchor | **WOULD/COULD** (6, the closer h2) |
| homeLanding.test.jsx:156-179 | cream sections `['forge','voice','realm','commons']` with class `sf-landing-scene-cream`, paddingBottom 84 px, mask gradient; two grids `minmax(min(380px, 100%), 1fr)` | **COULD** (2): moves only if the sections, not the plates, change class or tail |
| homeLanding.test.jsx:187-207 | "Save to Library" and **"Advance time" are `<span>`s and not inside a button**; `Visit …` buttons count = SAMPLE_SETTLEMENTS.length (3); Forge exact is a BUTTON | **WOULD NOT** if the chip stays a span (3). It would if it becomes a Button. The variant change keeps the count. |
| homeLanding.test.jsx:209-243 | hero CTA a BUTTON; signed in (both widths): exactly one Library button in the hero, which navigates `settlements`; signed out: Sign in, no Library | **COULD** (1) if the new hero link is named "Library"/"Sign in" (it is not). Otherwise would not. |
| homeLanding.test.jsx:506-576 (phone block) | h1 text; sub, reassure, cta and signin present; **no** `#forge…#closer`; zero `section.sf-landing-scene-cream`; **exactly 1 `url()` in rendered styles and 0 `img/picture/video`**; hero minHeight calc | **COULD** (1): the Credit pricing link on the phone must add no image or style `url()`. The reassure text must stay a findable string (`getByText(landing.hero.reassure)`), so do **not** put the link inside the same text node or element as the reassure sentence. |
| homeLanding.test.jsx:415-489 | commons: no chunk before the fetch settles (reserve `data-reserve="curated"`); no `Visit` buttons before it settles; real rows → 3 "Open" buttons; fallback → 'Founding Worlds' heading | **WOULD NOT** (3 keeps the names) |
| tests/components/welcomeFilmNearing.test.jsx:46-66 | At scrollY 0, with a fine pointer: **no `<video>`**, still floor present. After `scrollY = 240` plus a `scroll` event, **a `<video>` with a leg-N mp4 src mounts**. Restored at scrollY 600, a video at once. The harness has only leg 0 and no layout. | **WOULD** (7): with an IntersectionObserver ("reaches it"), the scroll-240 arm and the restored-scroll arm red in jsdom (jsdom has no IntersectionObserver). The arm at the top of the page stays green. |
| tests/components/welcomeJourney.test.jsx:46-115 | backdrop fingerprint; still floor `img[src*="/media/journey-legs/"]`; no video without matchMedia; exactly 6 `[data-welcome-leg]` 0..5; hero, closer, forge.readOn, commons.readOn and realm.cta are buttons | **WOULD NOT** for legs and film. **ALREADY RED AT HEAD**: the arm at :89-115 reads `landing.forge.readOn` and `landing.commons.readOn`, which no longer exist (RULED-1 L7). Run: 1 failed / 3 passed (scratch log welcomeJourney.out). |
| tests/components/loadingJourneyFilm.test.jsx | `JourneyFilmView` floor still, fingerprint, still survives a video error | **COULD** (7), only if JourneyFilm.jsx is edited instead of the backdrop |
| tests/build/loadingJourneyLazy.test.js | dist only. The fingerprints `::loading-journey:v1:`, `::realm-unfurl:v1:`, `::welcome-journey:v1:` and `::progress-journey:v1:` must be **absent from the entry's static closure** (a BFS over `from './x.js'` imports). Skipped without dist; enforced with `VERIFY_DIST=1`. | **COULD** (7): green as long as the new lazy mechanism stays inside the lazy below-fold chunk. Do not import an IntersectionObserver helper from an eager module that pulls the backdrop in, and never import WelcomeJourneyBackdrop or JourneyFilm statically from HomeLanding. |
| tests/build/realmJourneyAsset.test.js | `public/videos/realm-journey.mp4` (the **progress/realm loading film**, used by ProgressJourneyOverlay and journeyProgress.js:27, **not the landing film**) is >1,000,000 bytes, its mvhd parses, and its duration is 1-120 s. runIf(file exists). | **WOULD NOT**: it is not on the landing |
| tests/components/sellingDoors.test.jsx:244-278 | Renders LandingBelowFold. Doors closed: `marks(#realm)` = 2, the 2nd mark `display: block`; See Cartographer and micro absent; one closer mark, colour `rgb(217, 181, 102)`, line textContent exact; total marks 3. Realm opened: marks 3, See Cartographer present. | **WOULD NOT** (6 does not touch the mark `<p>` under the h2; the closer tier line text is unchanged). **COULD** if TierStrip cards are re-grounded and the mark's ground changes ('dark'). |
| tests/components/landingNarrateRefusal.test.jsx | Narrate (`voice.cta`) refuses with no town; the notice door `voice.narrateDoor` navigates `generate`; with a town it navigates; source scan: LandingBelowFold renders `<VoiceNarrateButton` | **WOULD NOT** (1 removes only its sibling) |
| tests/copy/landingClaimsParity.test.js:77-93 | `renderToStaticMarkup(LandingBelowFold)` **html `toContain(landing.forge.h2)`**, forge.body and forge.ceiling | **WOULD** (6) if the forge h2 is split with `<br/>`/spans: the contiguous string is no longer in the HTML. CSS-only balance or a `\n` with `white-space: pre-line` keeps it. |
| tests/components/landingFooterMigration.test.jsx:171-205 | on the landing: one footer, one ribbon row, `getAllByText(t('footer.terms')).length === 1`; waits on `landing.closer.h2` | **COULD** (6, the anchor). The new "Credit pricing" does not equal the footer's "Pricing". |
| tests/components/pinnedFooter.test.jsx:~300-360, :522, :553 | the hero section has class `sf-landing-hero`, zIndex '1', minHeight calc; hero text contains 'Living settlements for game masters'; **index.css `.sf-landing-hero { … min-height: 86vh` }**; the eager sheet carries no landing rule | **WOULD NOT** unless index.css's hero rule is edited |
| tests/ui/landingRealmMapOverlay.test.jsx | RealmMapCard: no duplicated printed names; pins at the measured markers (`style.left/top`); geometry equals the PNG | **WOULD NOT** (2 styles only the clock box) |
| tests/ui/landingRealmTwins.test.js | `realmMapPreview()` background string (WebP/PNG plus plate) | **WOULD NOT** |
| tests/components/foundingWorlds.test.jsx; foundingWorldsForkRefusal.test.jsx; refusalSaysItOnce.test.jsx:146, :182; refusalDoesNotTravel.test.jsx; silentRefusalSurfaces.test.jsx:217; tierStockImageCards.test.jsx:110 | `getAllByRole('button', { name: /^Visit /i })` ×3 and their fork wiring | **WOULD NOT** (3 changes the face, not the name or role) |
| tests/components/createHeadersOnPlates.test.jsx:159-167 | FoundingWorlds' text sits on a house surface (a `.sf-btn` with a non-transparent `--sf-btn-bg` counts) | **WOULD NOT**: the secondary variant has a fill (`var(--oc-btn-fill)`). A `ghost` face would be transparent but still sits on the CARD footer. |
| tests/lint/launchPillHostWrap.walker.test.js:64 | `'src/components/home/LandingBelowFold.jsx': 1` Button site that wraps with the pill | **WOULD NOT** |
| tests/lint/lucideTotality.test.js:220 | HomeLanding.jsx is in `FROZEN_DIRECT_IMPORTERS` (ChevronDown) | **WOULD NOT** if the hero link adds no icon. Adding a lucide import elsewhere on the landing would red it. |
| tests/lint/refusalNoticeCoverage.walker.test.js | FoundingWorlds and LandingArtifacts render a RefusalNotice where they forge | **WOULD NOT** |
| tests/lint/copyKeyResolution.walker.test.js:49, :65 | every literal `tl('…')` key resolves in `landing` | **WOULD NOT** (`tl('voice.pricingLink')` from the hero resolves). Renaming the key to `hero.pricingLink` would need the copy key added, and launchLock re-pointed. |
| tests/components/doorSites.walker.test.js + tests/helpers/doorSites/selling.js:16-17 | Two rows name `src/components/home/LandingBelowFold.jsx` (doors realm and custom-content: 'marked'; realm: 'withheld'). Every file that calls `doorClosed(`, `customContentMayDraw(` or mounts `<UnderDevelopment(Mark)>` must be in a table. | **WOULD NOT**, unless a door call moves into a new file (for example HomeLanding asking a door) |
| tests/store/campaignRuntimeRouteGate.test.js:129 | AppViews mounts HomeLanding with plain `lazy`, not `campaignLazy` | **WOULD NOT** |
| tests/design/boundBookSubstrate.test.js:217-223 | boundBook.js:97-98: `HomeLanding.jsx` contains `HomeLanding`; `JourneyFilm.jsx` contains `JourneyFilmView` | **WOULD NOT** (no renames) |
| tests/copy/landingProseGrounding, landingNarrationGrounding, voiceMechanics; tests/build/landingFixtureFreshness, landingFixtureForgeRoad; tests/ui/aboutManifesto, anonPreGenLocked; tests/data/sampleSettlements; tests/build/aiMediaProvenance.test.js:122, :570 (leg-1 mp4 provenance) | copy words, fixture facts, media provenance | **WOULD NOT** (no words or media change) |
| tests/docs/docCounts.test.js:265 | landing.js makes no monthly-export claim | **WOULD NOT** |

### Stored figures: registers, censuses and baselines that name a landing file

| Register | The landing's row today | What moves it | Verdict |
|---|---|---|---|
| **tests/design/deepCraftKillList.test.js:302-308.** Ceilings: **borderRadius 82 · boxShadow 59 · rgbaLiterals 157 · tintedCallouts 160** over `src/components/**`, **tolerance 0** (`count toBe ceiling`; a shrink must lower the ceiling in the same commit) | Measured landing lines: **borderRadius 19** (LandingBelowFold 85, 112, 122, 130, 349, 467; LandingArtifacts 114, 131, 245, 267, 341, 352, 462, 473, 488, 495, 504, 529, 540); **boxShadow 11** (LBF 85, 114, 340; LA 114, 229, 341, 352, 462, 489, 496, 504); **rgba 30** (HomeLanding 135, 141, 142, 161, 162, 168, 188; LBF 80, 108, 109, 113, 119-121, 349, 353, 402, 461, 464-466, 480-483, 488, 713; LA 352, 461, 495); **tinted 8** (LBF 27, 129; LA 41, 105-109). FoundingWorlds 0/0/0/0. | (2) removes radius and shadow lines, and (2)/(3) opaque grounds remove rgba lines. `borderRadius: 0` is exempt from the count. | **WOULD**: every struck line lowers a count, and the test reds until the ceiling is lowered to the new measured count in the same commit |
| **tests/components/phoneChromeFloor.census.test.js:394** `ROUTE_BASELINE['/home'] = { roots 1, files 19, floored 8, ruled 4, bare 19, owner 'lane 28 — the landing' }`. `floored` and `ruled` exact; `bare` may only fall (owned); `files` is a floor | Bare 19 = LandingBelowFold 5 (:118, 128, 347, 401, 476) + LandingArtifacts 14 (:115, 116, 129, 227, 248, 266, 269, 275, 355, 464, 472, 494, 502, 532). Floored includes HomeLanding.jsx:187 (cue), Pill.jsx:42, FoundingWorlds :156, :162 (chrome) and :158 (prose), ClerkNote. Ruled: Button.jsx:131, Badge ×2, FoundingWorlds :162 (suppressed). | (4): raising bare sites to ≥14 lowers `bare` (allowed; no red). **Changing the cue at HomeLanding.jsx:187, or FoundingWorlds' helper sites, to a ≥12 literal drops `floored` → red** (also on `/create` for FoundingWorlds). Changing Button `SIZES` moves the ruled count. | **WOULD** for floored if the cue or FoundingWorlds sizes change. **COULD** otherwise. |
| phoneChromeFloor.census `RULINGS` (:596-601) | `Button.jsx: 1`, `Badge.jsx: 2`, `FoundingWorlds.jsx: 1` | Editing those primitives' ladders, or FoundingWorlds :159-162 | **COULD** |
| **tests/components/publicChromeFloor.census.test.js:103-106** ROSTER `FoundingWorlds.jsx: chrome 2, prose 1, ruled 0` (exact) | — | (4) in FoundingWorlds: :156, :158, :162 to ≥12 literals | **WOULD** if FoundingWorlds' sizes are raised. LandingBelowFold and HomeLanding are not on this roster. |
| **tests/lint/.prose-numerics-baseline.json:135** (read by tests/lint/proseNumerics.test.js, exact **path + line + snippet**) | `src/components/home/LandingArtifacts.jsx` **line 241** `{town.pressure}` floatInterpolation | Any added or removed line above LandingArtifacts.jsx:241 (cardStyle :114, eyebrow, Chip, ForgeExactButton, MiniDossierCard edits for 2/4/5) re-addresses it | **WOULD** (a line re-address; the file documents this as "address rot", re-recorded in the same commit) |
| tests/lint/presumedThings.widened.register.json:571-576, :28721-28736 | LandingArtifacts.jsx identities: `smith`/`family`/'[LandingArtifacts] fixture forge failed:' (hash d67052b9…), and the `chapter.entries`, `chronicle`, `receipts`, `town.hooks` "not-a-draw" rows | Changing those reads or that console string | **WOULD NOT** (style only) |
| scripts/.observed-shape-readers-baseline.json:3169, 4709, 4716 (+ 2 more manifests) | sha256 and size of HomeLanding.jsx, LandingArtifacts.jsx and LandingBelowFold.jsx | content edits | **WOULD NOT**: provenance only. The HomeLanding and LandingBelowFold hashes **already differ at HEAD** (c200fa…/9e8361… recorded vs 1fbc29…/3f8447… live). |
| tests/lint/sizeBaseline.test.js (600 effective-line ceiling per .jsx) | not in the baseline; effective lines HomeLanding 113, LandingBelowFold 422, LandingArtifacts 382, FoundingWorlds 89 | growth past 600 | **WOULD NOT** |
| **tests/build/firstPaintNonJs.test.js:37** render-blocking CSS ≤ **19,800 B** (VERIFY_DIST only); no media preload in index.html | landing rules live in the eager src/index.css | adding landing CSS (for example balance or plate classes) to index.css | **COULD**: put the rules in the lazy chunk (inline styles) to avoid it. Never add `<link rel=preload as=video>`. |
| tests/build/vendorPdfLazy.test.js | eager JS closure byte budget | Anything new imported eagerly. HomeLanding is lazy; `src/copy/landing.js` must stay out of `en.js` (landing.js:5-15). | **COULD** (only if an eager edge is added) |
| tests/design/contrast.test.js | **No landing row and no figure.** The organic ink-ramp arm (:320 on) pins `INK.secondary` #6B5340 ≥ 4.5:1 on parchment-100 (5.97:1, ink.js:39). The HomeSampleDossier eyebrow rows (:403-424) are a /create component, not the landing. | (5) uses an already-pinned token | **WOULD NOT** |
| tests/lint/pageClashCensus.walker.test.js + scripts/.page-clash-census.json | **no landing row** (dossier pages; 1,800 pages) | — | **WOULD NOT** |
| tests/helpers/doorSites/selling.js:16-17 | see above (2 rows, LandingBelowFold.jsx) | — | **WOULD NOT** |
| tests/lint/.style-law-baseline.json / scripts/lib/style-law-scan.mjs:89 | `src/copy/landing.js` is on the allow-list; no figure | — | **WOULD NOT** |

### e2e (Playwright; not in the vitest gate)

| Spec | Asserts | Verdict |
|---|---|---|
| e2e/visual-polish.spec.js:120-132 | at 1440: `section.sf-landing-scene-cream` ids are exactly forge, voice, realm, commons; computed paddingBottom **84px**; mask `linear-gradient(rgb(...) calc(100% - 84px), rgba(0, 0, 0, 0))` | **COULD** (2), only if the sections change |
| e2e/visual-polish.spec.js:136-175 | phone 390: no horizontal scroll; no below-fold ids; hero min-height > 600; one painted image | **COULD** (1): the hero link must wrap and add no image |
| e2e/pinned-footer.spec.js:195-230 | `/home` desk: the hero cue `a[href="#forge"]` bottom sits relative to the footer band at scroll 0; waits on `#closer` | **COULD** (1): an extra hero line raises the hero's content height |
| e2e/phone-horizontal-overflow.spec.js:~176-550 | `/` at phone: no sideways scroll; no control under the bottom bar (`clean.under` = []) | **COULD** (1): a new hero control on the phone |
| e2e/arrow-header.spec.js, mobile-pointer-targets.spec.js | /create, not the landing (mobile-pointer-targets enters /create directly, :50-53) | **WOULD NOT**. Note that **no** test checks the 44 px tap floor of a new hero `<a>` on the phone landing. A plain anchor will not inherit Button's mobile 44 px minHeight (Button.jsx:161). |

---

## (g) The controls

Tier note: the landing **does not branch on tier**. `isPremium` is passed (AppViews.jsx:162) but HomeLanding never reads it (:71). LandingBelowFold gets no auth prop at all. The **only** auth branch on the page is signed in vs signed out in the hero (:159, :165). Tier reaches the page only through the store's generation gate, which decides whether "Forge this exact town" and "Visit …" forge or refuse (src/store/settlementGenerateAction.js:383, 387, 417, 622-666: tierTooSmall, tier, dailyCap, staleBuild, generationFailed, resolvedTier). Wanderer = `free`, Cartographer = `premium`. Surveyor is not an auth tier; it is an AI-channel band in copy only.

Doors: REALM and CUSTOM_CONTENT are **closed today** (src/lib/underDevelopment.js:38-47). They open only by editing that registry (tests open them with tests/helpers/openDoors.js). Purchases: `purchasesOpen()` = `import.meta.env.VITE_PURCHASES_OPEN === 'true'` (src/lib/launchGate.js:31-34), **closed by default**.

| # | Visible text (copy key) | Element / face | What it does | Shows when |
|---|---|---|---|---|
| 1 | "Forge your first settlement" (`hero.cta`, landing.js:43) | Button primary lg (HomeLanding.jsx:147-149) | `onNavigate('generate')` → `/create` | always, both widths, signed in or out |
| 2 | "Sign in" (`hero.signin`, :44) | Button secondary lg, dark-hero override (:156-166) | `onSignIn` → `setAuthModalOpen(true)` (AppViews.jsx:162); the AuthModal renders only while `authTier === 'anon'` (App.jsx:886) | signed out, both widths |
| 3 | "Library" (NAV label of `settlements`, routes.js:67; HomeLanding.jsx:47) | the same Button slot (:156-166) | `onNavigate('settlements')` → `/settlements` | signed in, both widths |
| 4 | "Follow the road" (`hero.scrollCue`, :46) plus a ChevronDown | `<a href="#forge">` (:181-195) | `scrollToForge`: `preventDefault`, smooth `scrollIntoView` of `#forge` (auto under reduced motion) (:60-69) | desk/tablet only (≥640) |
| 5 | "Forge this exact town" (`brief.forgeExact`, :124), "Visiting"-style busy spinner | Button secondary sm, `busy` (LandingArtifacts.jsx:197-199) | Replays fixture mode, slider, neighbour and config, then `generate(fixture.seed, { at: LANDING_ARTIFACTS })`. On success → `onNavigate('generate')`. On refusal: no navigation, and a RefusalNotice (role=alert) under it (:200). Analytics `trackLandingFixtureForge`. | desk; any auth/tier. The refusal depends on tier and cap. |
| 6 | "Narrate" (`voice.cta`, :155) | Button `ai` md (slate) (LandingArtifacts.jsx:319) | With a settlement in the store → `onNavigate('generate')`. Without one → local refusal `narrateNeedsTown` (rubric "Nothing to narrate yet", en.js:534-537) rendered under it. | desk |
| 6a | "Forge a settlement" (`voice.narrateDoor`, :162) | Button secondary sm inside the refusal notice (:322-326) | `onNavigate('generate')` | desk, after a refused Narrate |
| 7 | "Credit pricing" (`voice.pricingLink`, :163) | Button ghost sm + capsLink (LandingBelowFold.jsx:607-614) | `onNavigate('pricing')` → `/pricing`; live whatever the purchase gate | desk. **The plan moves it to the hero (both widths).** |
| 8 | "See Cartographer" (`realm.cta`, :214) + caption "Turns on when you do. The free tier keeps working." (`realm.micro`, :215) | Button primary md (LandingBelowFold.jsx:651-659) | Purchases open → `onNavigate('pricing')`. Purchases closed → `disabled` + AvailableAtLaunchPill ("Available at launch") + launch skin (Button.jsx:154, :211-226); a click does nothing. | **Withheld while the Realm door is closed (today: never shown).** Realm open and purchases closed: locked. Both open: live. |
| 9 | "Open" (`commons.open`, :254), one per real row | Button secondary sm (LandingBelowFold.jsx:365-367) | `onNavigate('gallery', { params: { slug } })` → `/gallery/:slug` | desk, only when the gallery fetch returns ≥3 published rows (up to 6) |
| 10 | "Visit Cnocby" / "Visit Mossgate" / "Visit Black Crag" (literal in FoundingWorlds.jsx:169; busy "Visiting…") | Button **primary** sm (FoundingWorlds.jsx:168-170) | Fork: `updateConfig(forkConfigFor(sample))`, `generate(forkSeedFor(sample, forkIdentity(authUserId)), { intent: SAMPLE_FORK, at: FOUNDING_WORLDS })`. On success → `onNavigate('generate')`. On refusal → a RefusalNotice above the cards (:138). | desk, when the gallery returns <3 rows or errors (and always in local/dev with no Supabase) |
| 11 | "Forge your first settlement" (`closer.cta`, :275) | Button primary lg (LandingBelowFold.jsx:704) | `onNavigate('generate')` | desk |
| 12 | "Full pricing" (`closer.fullPricing`, :307) | Button ghost sm, capsLink gold (:709-716) | `onNavigate('pricing')` | desk |
| — | **Decorative, not controls** (pinned as spans): "Save to Library" (`brief.save`, LandingArtifacts.jsx:265-268); "Advance time" (`realm.clockCta`, :471-474, gold); the dossier tabs Summary/Systems/World/Notes (:225-231); realm pins and tags; "5 credits" (:355-357); the tier cards (LandingBelowFold.jsx:459-493) | `<span>` | none | desk |
| — | Under development marks (`doors.underDevelopment`, en.js:2033) at the Realm waypoint (LBF:628), under the Realm h2 (:632-634), and at the end of the Cartographer tier sentence (:426-438) | text | none | desk, while REALM or CUSTOM_CONTENT is closed (today: shown) |
| — | App chrome on the page, not the landing's own: the header (nock → home, stations, Sign in slip), the footer row (Pricing, Feedback & support, Terms, Privacy, Guide, Roadmap, home button), and the phone bottom bar | | | |

Founder tier: filtered out of the strip by `isInvitationOnly` (LandingBelowFold.jsx:447). So `FounderSeatLine` (:385-409) **never renders**, and neither does its seat fetch.

---

## (h) The states

| State | What decides it | Code |
|---|---|---|
| Phone (<640 px): the hero alone. No below-fold, no cue, hero minHeight `calc(100vh - FOOTER_INSET - BOTTOM_NAV_H)` | `isMobile` prop ← `useIsMobile()` | App.jsx:135 → AppViews.jsx:162 → HomeLanding.jsx:71, :120, :127-128, :133, :162, :180, :210; useIsMobile.js:11, :28 |
| Tablet 640-1023: below-fold mounts; bottom bar; FOOTER_INSET 0 | same; chromeInsets | HomeLanding.jsx:98-120 |
| Desk ≥1024: letterbox to the pinned footer band | `FOOTER_INSET` var | HomeLanding.jsx:120 |
| `LandingBelowFold`'s own `isMobile` branches (h2 size, tail, padding) | **unreachable**: it is only ever mounted with `isMobile=false` | HomeLanding.jsx:26-30, :212; LandingBelowFold.jsx:83, :149-150, :695, :700 |
| Signed out vs signed in (hero slot: Sign in vs Library) | `signedIn = authTier !== 'anon'` | AppViews.jsx:162; HomeLanding.jsx:159, :165 |
| A member at `/` never sees the landing (sent to /create); a signed-out visitor at `/` goes to /home | front-door effect | App.jsx:201-225 |
| Tiers (anon / free=Wanderer / premium=Cartographer / elevated) | **no landing branch.** `isPremium` is passed and ignored. Tier acts only through the generation gate's refusals for controls 5 and 10. | AppViews.jsx:162; HomeLanding.jsx:71; settlementGenerateAction.js:383-417 |
| Route chunk loading | shell Suspense → `<Loading>` (house mark + "Loading...") | App.jsx:796; AppViews.jsx:110-123 |
| Below-fold chunk loading | Suspense fallback: an empty `aria-hidden` div, minHeight 50vh | HomeLanding.jsx:211 |
| Chunk load error (HomeLanding or LandingBelowFold) | no local error boundary, so the shell's FeatureErrorBoundary takes the view | App.jsx:771-816 |
| Commons: the gallery fetch in flight | `tiles === null` → reserve. Curated shape if there is no Supabase config (`EXPECT_THIN_GALLERY`), else the rows shape; FoundingWorlds chunk prefetched when thin | LandingBelowFold.jsx:259, :291-320; lib/supabase.js:23 |
| Commons: <3 rows, empty, or fetch error → curated trio (lazy, its own Suspense reserve) | `real.length < COMMONS_MIN_REAL` (3); `.catch → []` | LandingBelowFold.jsx:202, :304, :326-332, :262-276 |
| Commons: ≥3 real rows → up to 6 tiles with "Open" | | LandingBelowFold.jsx:201, :334-372 |
| No samples → FoundingWorlds renders nothing | `!SAMPLE_SETTLEMENTS.length` | FoundingWorlds.jsx:117 |
| Busy: Forge exact / Visit | `forging` / `busyId` | LandingArtifacts.jsx:158, :197; FoundingWorlds.jsx:79, :168-169 |
| Refusal after Forge exact (cap, tier, stale build, engine…) | store `lastRefusal` raised at LANDING_ARTIFACTS | LandingArtifacts.jsx:156, :179-184, :200 |
| Refusal after Visit | `lastRefusal` at FOUNDING_WORLDS | FoundingWorlds.jsx:77, :103, :138 |
| Narrate: no settlement → local refusal + door; settlement present → navigate | `useStore(s => s.settlement)` | LandingArtifacts.jsx:306-313, :320-327 |
| Door closed (REALM or CUSTOM_CONTENT): marks shown; See Cartographer and caption withheld (REALM) | `doorClosed()`; `CLOSED_DOORS` | underDevelopment.js:38-56; LandingBelowFold.jsx:41, :628, :632-634, :651; UnderDevelopmentMark.jsx:33 |
| Locked action: Realm open and purchases closed → See Cartographer disabled, pill, launch skin | `purchasesOpen()` | launchGate.js:31-34; LandingBelowFold.jsx:508, :653-656; Button.jsx:154 |
| Reduced motion | cue bounce off (index.css:387-389, styles/a11y.css:91); smooth scroll → auto (HomeLanding.jsx:60-68); film never mounts (JourneyFilm.jsx:62-74); legs 70vh (index.css:408-410); the launch-skin shimmer collapses (a11y.css:91, global) | as listed |
| Touch / coarse pointer (hover:none) | no film; legs 70vh | JourneyFilm.jsx:61-63; index.css:408 |
| Film flag off | stills only, zero video bytes | WelcomeJourneyBackdrop.jsx:51; flagRegistry.js:127 (default ON) |
| Film not "neared" (scrollY == 0, first paint) | no `<video>`. It arms on the first scroll event with scrollY > 0, or at mount if already scrolled. | WelcomeJourneyBackdrop.jsx:44-51 |
| Film bytes not ready / video error | the still floor shows; video opacity 0; `onError → readyLeg null` | JourneyFilm.jsx:84-101, :130-132 |
| Scroll position: which stop or leg (floor still 0..6, leg scrub) | measured `[data-welcome-leg]` ranges; viewport centre | useScrollJourney.js:40-61, :87-142 |
| Realm map photo missing → parchment plate shows through | two background layers | LandingArtifacts.jsx:96-98, :458 |
| Hero background on iOS (fixed attachment ignored) | CSS | index.css:347 |
| Founder seat line | never (Founder filtered) | LandingBelowFold.jsx:447, :491 |

---

## How the film is fetched today (for the build order)

- **Who mounts the `<video>`:** `JourneyFilmView` in src/components/loadingJourney/JourneyFilm.jsx:121-135 sets the current leg's `<video key=leg-N src={legVideoUrl(N)} muted playsInline preload="auto">`. It is **paused and scrubbed**, never `autoplay`: `currentTime = legT * duration` at :86-96. It also mounts a hidden **prefetch** `<video src={legVideoUrl(N+1)} preload="auto">` at 1×1 px, opacity 0 (:139-149).
- **The gates on it** (all three must hold, :73-74): `filmEnabled` from the backdrop, and `filmLive` = `(hover: hover) and (pointer: fine)` and not `prefers-reduced-motion` (:58-71).
- **The existing lazy mechanism, which is not an IntersectionObserver:** WelcomeJourneyBackdrop.jsx:39-51 (site defects P31, 2026-12-06). `neared` starts as `window.scrollY > 0` and flips on the first passive `scroll` event with `scrollY > 0`. `filmEnabled = flag('welcomeJourneyFilm') && neared`. So today the film arms on **any** first scroll, however small, and at that moment fetches leg 1 (the leg the frame names) **plus the leg-2 prefetch**, about 12 MB by the comment's own figure. There is no IntersectionObserver anywhere in the landing. The only one in `src` is src/hooks/useSectionDwell.js:50-105, which guards a missing `IntersectionObserver`.
- **The JS chunk itself** is lazy (LandingBelowFold is React.lazy, HomeLanding.jsx:50; the backdrop's only importer is LandingBelowFold). On a phone none of it mounts.
- **The still floor** `<img>` (JourneyFilm.jsx:112-117) loads immediately with the below-fold. It is still-0, the same URL as the hero's own background (HomeLanding.jsx:57).
- **What tests/build/loadingJourneyLazy.test.js requires:** only that the **JS** fingerprints (`::welcome-journey:v1:` from WelcomeJourneyBackdrop.jsx:32, `::loading-journey:v1:` from journeyManifest.js:27, plus realm-unfurl and progress-journey) are absent from the entry chunk's transitive **static** import closure in `dist/`. It runs only when `dist/` exists and fails a missing dist under `VERIFY_DIST=1`. It says nothing about when video bytes are fetched. Any lazy-fetch rewrite passes as long as the backdrop and film stay reachable only through the dynamic imports.
- **What tests/build/realmJourneyAsset.test.js requires:** nothing of the landing film. It checks `public/videos/realm-journey.mp4` (the progress/realm **loading** film, ProgressJourneyOverlay / journeyProgress.js:27): size >1,000,000 bytes, a parseable `mvhd`, and a duration in (1 s, 120 s). It runs only if the file exists.
- **The test that pins the current trigger:** tests/components/welcomeFilmNearing.test.jsx (see d). Its arms "after scrollY 240 a video mounts" and "restored at scrollY 600 a video mounts at once" encode the scroll trigger. With jsdom and no IntersectionObserver, a reach-based trigger reds both unless the test is rewritten, for example by stubbing IntersectionObserver.
- Related: tests/build/firstPaintNonJs.test.js forbids any `<link rel=preload>` of a video in index.html. tests/components/loadingJourneyFilm.test.jsx pins `JourneyFilmView`'s floor and error behaviour. That view is shared with generate/PipelineReveal.jsx, so the gate belongs in WelcomeJourneyBackdrop and not in JourneyFilm.

### Status at HEAD, for reference
- tests/components/welcomeJourney.test.jsx is **red at HEAD** (1 failed, 3 passed): it reads the deleted keys `landing.forge.readOn` and `landing.commons.readOn`. (log in the seat's scratch, not kept)

## (ii) THE GATE, CONFIRMED BY A PLANT (CONFIRMED, executed in a separate worktree `/home/user/plant-tree` detached at ea155aa2ad; every run through `sh scripts/gate-tail.sh`; nothing committed; every planted file restored, sha256 equal)

| Guard (`tests/build/`) | What it holds | Green on the base | The plant (never committed) | Red under it | Restored |
|---|---|---|---|---|---|
| `firstPaintNonJs.test.js` | the first paint's byte budgets (index.html, the one render-blocking stylesheet, the two preloaded fonts), one sheet only, those two preloads only, nothing off-origin, no `@import`, no media preload | 8 of 8 with `VERIFY_DIST=1` (without it 5 pass, the 3 byte arms skip) | `src/index.css`: four probe rules appended (about 270 B), rebuilt | "render-blocking CSS = 20016 B (budget 19800)" | yes |
| `loadingJourneyLazy.test.js` | four fingerprints (`::loading-journey:v1:`, `::realm-unfurl:v1:`, `::welcome-journey:v1:`, `::progress-journey:v1:`) never in the entry chunk's static-import closure | 5 of 5 with `VERIFY_DIST=1` (with no dist the file skips) | `src/main.jsx`: a static import of `RealmUnfurlLoading.jsx`, used, rebuilt | arm `::realm-unfurl:v1:`: "a loading-journey conductor reached first paint via the static graph" | yes |
| `realmJourneyAsset.test.js` | `public/videos/realm-journey.mp4` over 1,000,000 B and its duration parses to 1 to 120 s | 1 of 1 | one byte of the mp4's `mvhd` box tag changed to `mvhx` | "mvhd duration must parse" | yes |
| `landingFixtureFreshness.test.js` | `src/components/home/landingFixture.js` equals, byte for byte, a fresh generator run at seed lf-033 (village, 12 weeks); `--check` agrees | 3 of 3 | `landingFixture.js` line 80, "two seasons" to "three seasons" | 2 arms: "THE LANDING PAGE IS SHOWING A TOWN THE ENGINE NO LONGER GENERATES." and "--check reported the fixture stale" | yes |

`aiMediaProvenance.test.js` (no plant; no change of this wave may move it): 29 of 29 green. ITS FIGURE: 91 rows in `scripts/ai-media-provenance.json`, 68 carrying markers (`PRESENT_COUNT = 68`), 0 unmarked (`UNMARKED_CEILING = 0`), 23 cohort A (`COHORT_A_COUNT = 23`). It covers `public/backgrounds`, `public/brand`, `public/evolution`, `public/media/journey-legs/bg`, `public/videos`: a rename, removal or new file there moves it.

NO GUARD STAYED GREEN UNDER ITS PLANT: no finding. Two notes, not findings: (1) every journey component already sits behind a lazy boundary, so the lazy guard's plant had to be a static import in the entry (making an inner `lazy()` static would rightly stay green); (2) `realmJourneyAsset` skips green when the mp4 is missing by design; a delete or rename is caught by `aiMediaProvenance` ("every registered file still exists"). After the plants the worktree was rebuilt clean: the stylesheet came back `index-CgM5Al90.css`, the base's name, and the three dist guards green again (8, 5, 1).

WHAT THE GUARDS PIN THAT A CHANGE OF THE LANDING WOULD TOUCH (today's build):

| Pinned | Today | Budget | Headroom |
|---|---|---|---|
| `dist/index.html` | 8,309 B | 8,600 | 291 B |
| the render-blocking stylesheet `index-CgM5Al90.css` (the only one) | 19,742 B | 19,800 | **58 B** |
| preloaded fonts (Nunito-Regular 42,124 + Lora-Bold 46,036) | 88,160 B | 90,000 | 1,840 B |

So any rule of the landing's that lands in the eager stylesheet (`src/index.css` or anything it imports) turns `firstPaintNonJs` red at about one short rule; the landing's own rules must ride a lazy chunk (`LandingBelowFold`'s, or `HomeLanding`'s, which `AppViews.jsx:48` already loads lazily). The lazy chain today: `AppViews.jsx:48` lazy `HomeLanding` -> `HomeLanding.jsx:50` lazy `LandingBelowFold` -> static `WelcomeJourneyBackdrop`. The film the guard names is `/videos/realm-journey.mp4` (`JOURNEY_VIDEO_SRC`, `src/components/loadingJourney/journeyProgress.js:27`), 20,715,193 B, about 15.04 s.

## (iii) THE MEASURES (CONFIRMED, executed on the base build `/home/user/base-dist` served by `vite preview` on 4181, Chromium, dsf 1, 1440x900 and 390x844, walked by real screens; requests off localhost 0 on every run; times are localhost, best case)

Tools (committed in `tools/`): `netMeasure.mjs` (first paint, film, totals: `node <tools>/netMeasure.mjs --width 1440|390 [--signed] --json out.json`), `pageMeasure.mjs` (type, gold, pale text, length, anatomy, printed text: `node <tools>/pageMeasure.mjs --width 1440|390 [--signed] --json out.json --text text.txt`), `lib/landing.mjs` (opener; signs in through the build's mock auth, localStorage `settlement_mock_auth` = `AUTH.free` of `e2e/support/pageProof.js`); words cross-checked with REBUILD-GUARD 1's `proofPages.mjs take --only landing`. Server: vite preview gzips JS and CSS, not fonts, pictures or video.

### What the first paint weighs and waits on (signed out)

| | 1440 | 390 |
|---|---|---|
| first paint / first contentful paint / load / largest paint (ms) | 78 / 231 / 139 / 892 | 67 / 186 / 126 / 796 |
| started before first paint | 12 requests, 480.6 KB transfer (1,305.9 KB decoded) | the same |
| render-blocking | ONE: `index-CgM5Al90.css`, 5,359 B transfer (19,742 B decoded; budget 19,800, 58 B left) | the same |
| before first paint, by kind (transfer) | document 3,520 B; fonts preloaded, not blocking: Nunito-Regular 42,444 + Lora-Bold 46,356; 8 JS modules, not blocking: index 157,089, engine-core 110,639, vendor-react 60,976, data 50,253 and 4 small; the stylesheet 5,359 | the same |
| what first contentful paint waits on | `#root` is empty in `index.html`, so the first contentful paint waits on the JS chain (which of the ~16 JS files that finish before it are on the chain: INFERRED) | the same |
| finished before first contentful paint | 20 requests, 515.9 KB (1,398.3 decoded) | 17, 493.2 KB |
| to the load event | 14 requests, 485.7 KB | the same |
| after 5 s idle, no scroll | 123 requests, 2,573.7 KB (JS 1,630.8; pictures 625.8; fonts 307.5; CSS 6.1; document 3.4; FILM 0) | 109 requests, 2,196.8 KB (JS 1,576.1; pictures 348.7; fonts 262.4; film 0) |
| the roadmap's figure (MEAS:18-76, study time) | 120 requests, 6,935 KB, 4,378 KB of it film | |

Largest paint: the hero painting `still-0-desk.jpg` (250 KB, requested about 570 ms). A large chunk on the first load that is no part of the landing's subject: `data-lazy-*.js` (the culture corpus) 529 KB transfer, 2,042 KB decoded, starts before the first contentful paint (noted; not in this wave's list).

THE ROADMAP'S "TAKE OUT 1" IS ALREADY DONE ON THIS BASE: the film is no longer fetched before a scroll (0 bytes at load and after 5 s idle). Script and pictures agree with the roadmap within 1%; the fall from 6,935 KB to 2,574 KB is the film.

### What the film costs and when it is fetched today

Six legs, `/media/journey-legs/bg/leg-1..6-*.mp4`: 6,539,940; 6,245,885; 7,637,278; 7,440,594; 7,184,218; 7,067,578 B (41,128 KB). `/videos/realm-journey.mp4` (20.7 MB, the guard `realmJourneyAsset`'s) is the loading film and is never requested by the landing.

How: `HomeLanding.jsx` mounts `LandingBelowFold` at 640 px and wider only; `WelcomeJourneyBackdrop.jsx:44-51` arms the film (`neared`) on the FIRST scroll event with scrollY > 0 (flag `welcomeJourneyFilm`, `flagRegistry.js:127`); `JourneyFilm.jsx:121-149` then mounts `<video src preload="auto" muted playsInline>` for the current leg (scrubbed by `currentTime`, no autoplay) AND a hidden 1 px `preload="auto"` `<video>` for leg n+1; only on a fine pointer with hover and motion allowed. No IntersectionObserver.

| When (1440) | Requested |
|---|---|
| load, and 5 s idle with no scroll | nothing |
| screen 2 (the first scroll) | legs 1 and 2 |
| screen 3 (#forge) | leg 3 |
| screen 5 | leg 4 |
| screen 6 (#voice) | leg 5 |
| screen 8 (#realm) | leg 6 |
| the whole walk | 31 range requests, **65,850 KB for 41,128 KB of files**: the prefetch element and the playing element each fetch every leg |
| 390 | never (not mounted) |

Pictures before any scroll: 1440 still-0-desk.jpg 250,542; create-1400.jpg (the closer's scene) 158,302; realm-cnocby.webp 123,616; one SVG 1,835; the header's own 103 KB. 390: still-0 and the header's. The whole walk at 1440: 18 pictures, 3,316 KB.

### The smallest type and where it stands

| | 1440 | 390 |
|---|---|---|
| sizes in main (px) | 10, 11, 12, 12.5, 13, 14, 14.5, 15, 16, 17, 18, 20, 22, 26, 34, 44, 58 (17; MEASURES: the same 17) | 12, 13, 18, 34 (4; MEASURES: the same) |
| smallest | 10 px, 18 runs: the Founding Worlds cards' tier and terrain line and tag list (`FoundingWorlds.jsx` ~156-162, `chromeFontSize(FS.xxs)`) | 12 px, the free line (`HomeLanding.jsx:168`) |
| runs under the floor | 119 of 156 under 14: the Realm 40, Founding Worlds 28, Forge 19, the voice 17, the closer 10, the hero 4, the commons 1 | 0 under 12 |

Outside main (the shell, not this page's): at 390 the header's "Sign In" 10 px; at 1440 header and footer 12 px.

### The gold actions on each screen (1440 by 900 px screens; 390 its one screen)

| Screen | Gold actions |
|---|---|
| 1 | "Forge your first settlement" (the hero) |
| 10 | "Visit Cnocby", "Visit Mossgate", "Visit Black Crag" (`FoundingWorlds.jsx:168`, shared with /create) |
| 12 | "Forge your first settlement" (the closer) |
| every other | none |
| 390 | 1: "Forge your first settlement" |

Five gold actions at 1440, three of them on one screen. On a gold face and no control: the "Advance time" chip on screen 8 (`LandingArtifacts.jsx:473`, a pinned `<span>`) and six gold waypoint dots of 10 to 11 px (`LandingBelowFold.jsx:112`). The launch skin: 0 on the page (the Realm door is closed, so "See Cartographer" does not render).

### The pale text's contrast

1440: 156 runs measured, 37 under 4.5 (MEASURES: 32 of 143). 36 are MUTED `#9C8068` (`muted-500`) on the cream cards, none on the bare page tone: 23 at 3.42 on `#FAF6EF` (CARD_ALT), 12 at 3.57 on `#FFFBF5` (CARD), 1 at 3.45 ("Realm clock"); by stop Forge 8, voice 1, Realm 9, Founding Worlds 18; sources `LandingArtifacts.jsx` 116, 228, 260, 269, 275, 411, 428, 464, 524, 532 and `FoundingWorlds.jsx` 156, 160. The 37th: "Advance time", cream on gold, 2.33. On the painted hero and closer none under 4.5 (lowest 4.62). 390: 0 of 5. The house's secondary ink `--oc-ink-secondary` #6B5340 is already pinned at 5.97:1 on parchment-100 (`tests/design/contrast.test.js`, the ink-ramp arm); on CARD_ALT it reads about 6.6:1 (MEASURES). TRAP: `SECOND` in `theme.js` is ink-800 #2C2210, darker than the secondary ink: its uses are not pale and must not be swapped.

### The page's length, words, anatomy

| | 1440 | 390 | MEASURES (study time) |
|---|---|---|---|
| screens | 11.88 (10,694 / 900) | 1.33 | 12.1 / 1.3 |
| words in main (the proof counter; proofPages agrees) | 1,080 (shell 13) | 48 (shell 18) | 1,175 / 77, a different counter, before the words lane |
| paragraphs of 3+ lines, characters a line | 10; median 53.8, largest 69 | 1; 34.8 | 56, 47 to 109 (last lines counted apart) |
| left stripes / gradients / rounded boxes (+controls) / shadows / tinted boxes with text (+controls) | 0 / 2 (the hero and closer scrims) / 47 (+10) / 17 / 47 (+7) | 0 / 1 / 0 (+2) / 0 / 0 (+1) | signs 51 and 5 (V2 counter) |

Headings in order (1440): h1 "Living settlements for game masters."; h2 "Pick a size and forge. Eighteen dials when you want them."; h2 "The same town, in a voice for the table."; h2 "Make it canon. Then let the world happen to it."; h2 "Towns others have forged."; h2 "Founding Worlds"; h3 Cnocby, Mossgate, Black Crag; h2 "The world holds together. Yours can too." At 390 the h1 alone.

SIGNED IN (the same tools, `--signed`): 126 requests, 2,589.8 KB at 1440 and 112, 2,212.9 KB at 390 after 5 s idle (3 more JS requests, +16 KB); type, gold actions, screens the same; words 1,079 and 47; the one change in main: the hero's second button reads "Library" for "Sign in". The hero's button stays "Forge your first settlement" (the "Forge a {size}" button is `HomeHero.jsx`, /create's hero, not the landing's).
