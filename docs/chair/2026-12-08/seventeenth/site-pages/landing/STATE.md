> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

SITE-PAGE LANDING BUILT 9ad81c362 (SITE-PAGE LANDING 5, 2026-12-08; the join 36da4bddd merged; the merge's one red, the phone census's floor, ruled by the chair the owner's figure: LANDING 5's last section)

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

## (i) PART 0, CONTINUED: (b) THE MAP AND (f) THE WORDS

Made by a reading agent of this seat from the base's printed text (`pageMeasure.mjs --text`) and the sample's `WORDS.md`, `new-edits.js`, `new.html`; (f) by the committed script `tools/wordsTable.mjs <dir of the text files>` (it stops if any base line of main is unaccounted for). The sample's "Today" is the product at bbe955c40d (194de33b7c^), where the town's cards are byte-identical to the base.

(f) COUNTS, 164 rows: SAME 130, RULED 19, THE PRODUCT'S 4, SAMPLE-NEW 1, GONE 10. SAMPLE-NEW: "Credit pricing" beside the free line (both widths; the product's own key, moved). THE PRODUCT'S: the Realm's second paragraph (the base prints P40's 83 words; the sample's further cut to 61 is the chair's order on the sample, no words row); "See Cartographer", "Available at launch", "Turns on when you do. The free tier keeps working." (withheld by the doors while the Realm is closed). GONE: "Every dossier answers the same question…", "No account needed", "Save to Library", "free account · saves to your Library", "Credit pricing" under The voice (moved), three doors' "Under development" marks (after the sample), the closing heading "The world holds together. Yours can too." (the sample's cut; L9 has cut the sub-line the sample put in its place), and "Library" signed in (P29). No ruling cuts any GONE row: each STAYS.

THE 20 ROWS OF 5 (e): the 19 RULED strings carry 14 row ids; 12 of them are in the words lane's 20 (WORDS-BUILD A's landing 15, d68591937d and 4b1b8b6191, plus A3's 5, e6ac990e7c: 17 changed, 3 cut, L7, L9, B3). Of the 20, 8 do not print on `/` in the measured states: B3 and B21 (no page prints them), HC12 (the Founder card, by invitation), DS5 (after "Narrate" is pressed), A1, A3, A18 (the forge's empty state, `HomeHero` and `HomeSampleDossier`, not `/`), N1 (no component reads `brief.library`). RULED here and not in the 20: L4 (881deffdb8) and EA1 (RULED-9, 585c7c7680). PLAUSIBLE (an agent's count from the files; the table is the script's).

(b) A QUESTION rows: three, all at 1440 (the doors' marks, question 7 of the proposal). Frames and faces in (b) are read in the source; sizes and inks are the base measure's.

### Table (f): the landing's words, sample 6 against the base (ea155aa2ad)

Made by `docs/chair/2026-12-08/seventeenth/site-pages/landing/tools/wordsTable.mjs` (its header gives the command and how each
string was resolved). Compared in full; strings over 60 characters shortened here. "(1440, 390)" marks a string
both widths print (the phone is the first screen only); every other row is 1440. Signed out unless named.

| # | Where | Sample prints | Base prints | Mark | Row id |
|---|---|---|---|---|---|
| 1 | Hero (1440, 390) | Your players have a thousand choices. Now you have every ans… | Living settlements for game masters. | RULED | L1 |
| 2 | Hero (1440, 390) | One click makes a town: its economy, its people, the quarrel… | Forge a town and it comes with its economy, its people and t… | RULED | L2 |
| 3 | Hero (1440, 390) | Forge your first settlement | Forge your first settlement | SAME |  |
| 4 | Hero (1440, 390) | Sign in | Sign in | SAME |  |
| 5 | Hero (1440, 390) | Free. No account needed to forge your first town. | Free. No account needed to forge your first town. | SAME |  |
| 6 | Hero, beside the free line (moved from The voice) (1440, 390) | Credit pricing | (nothing) | SAMPLE-NEW |  |
| 7 | Hero | Follow the road | Follow the road | SAME |  |
| 8 | 01 Forge, label | 01 · Forge | Forge | RULED | L3 |
| 9 | 01 Forge, heading | A living town in one click. Twenty dials when you want them. | Pick a size and forge. Eighteen dials when you want them. | RULED | L4 |
| 10 | 01 Forge, paragraph | Pick a size and forge. Everything after that is derived, not… | Everything after the size is worked out from the place: wher… | RULED | L5 |
| 11 | 01 Forge, the limit | Without an account, forge a Town. Sign in free for every siz… | Without an account, forge a Town. Sign in free for every siz… | SAME |  |
| 12 | 01 Forge, read-on link | Read on: the voice | (nothing) | RULED | L7 |
| 13 | 01 Forge, the sample dossier | road village · mountain | road village · mountain | SAME |  |
| 14 | 01 Forge, the sample dossier | Cnocby | Cnocby | SAME |  |
| 15 | 01 Forge, the sample dossier | Draft | Draft | SAME |  |
| 16 | 01 Forge, the sample dossier | Population 82 | Population 82 | SAME |  |
| 17 | 01 Forge, the sample dossier | Summary | Summary | SAME |  |
| 18 | 01 Forge, the sample dossier | Systems | Systems | SAME |  |
| 19 | 01 Forge, the sample dossier | World | World | SAME |  |
| 20 | 01 Forge, the sample dossier | Notes | Notes | SAME |  |
| 21 | 01 Forge, the sample dossier | Cnocby has no one thing to look at as you come in, only a gr… | Cnocby has no one thing to look at as you come in, only a gr… | SAME |  |
| 22 | 01 Forge, the sample dossier | A dispute over water access has run for two seasons, and tho… | A dispute over water access has run for two seasons, and tho… | SAME |  |
| 23 | 01 Forge, the sample dossier | NPC | NPC | SAME |  |
| 24 | 01 Forge, the sample dossier | derived · npcs | derived · npcs | SAME |  |
| 25 | 01 Forge, the sample dossier | Fearghus O'Brien, elder | Fearghus O'Brien, elder | SAME |  |
| 26 | 01 Forge, the sample dossier | · goal: get the mill through the season without borrowing. | · goal: get the mill through the season without borrowing. | SAME |  |
| 27 | 01 Forge, the sample dossier | NPC | NPC | SAME |  |
| 28 | 01 Forge, the sample dossier | derived · npcs | derived · npcs | SAME |  |
| 29 | 01 Forge, the sample dossier | Étaín Sullivan, the priestess | Étaín Sullivan, the priestess | SAME |  |
| 30 | 01 Forge, the sample dossier | · goal: have the old rights of the house of worship read out… | · goal: have the old rights of the house of worship read out… | SAME |  |
| 31 | 01 Forge, the sample dossier | +3 more in the dossier | +3 more in the dossier | SAME |  |
| 32 | 01 Forge, the sample dossier | Forge this exact town | Forge this exact town | SAME |  |
| 33 | 01 Forge, the sample dossier | Same seed, same town. Every time. | The same seed makes the same town every time. | RULED | L6 |
| 34 | 02 The voice, label | 02 · The voice | The voice | RULED | L3 |
| 35 | 02 The voice, heading | The same town, in a voice for the table. | The same town, in a voice for the table. | SAME |  |
| 36 | 02 The voice, paragraph | Left is what the engine derived about Cnocby: the road it ro… | Left is what the engine derived about Cnocby: the road it ro… (parts at character 163: sample "The Narrative Layer never invents facts.…", base "Everything it needs is already in the br…") | RULED | LN1 |
| 37 | 02 The voice, the AI note | The Narrative Layer is powered by AI. Every AI feature here … | The Narrative Layer is powered by AI. Every AI feature here … | SAME |  |
| 38 | 02 The voice, the Raw card | Raw | Raw | SAME |  |
| 39 | 02 The voice, the Raw card | what the engine derived | what the engine derived | SAME |  |
| 40 | 02 The voice, the Raw card | route | route | SAME |  |
| 41 | 02 The voice, the Raw card | : | : | SAME |  |
| 42 | 02 The voice, the Raw card | road · Picked from coherence-safe pool: road, road, road, is… | road · Picked from coherence-safe pool: road, road, road, is… | SAME |  |
| 43 | 02 The voice, the Raw card | resource | resource | SAME |  |
| 44 | 02 The voice, the Raw card | : | : | SAME |  |
| 45 | 02 The voice, the Raw card | mountain_timber · present but depleted (The accessible mount… | mountain_timber · present but depleted (The accessible mount… | SAME |  |
| 46 | 02 The voice, the Raw card | institution | institution | SAME |  |
| 47 | 02 The voice, the Raw card | : | : | SAME |  |
| 48 | 02 The voice, the Raw card | blacksmith · selected (Base chance 4% lifted by ×2.50 from n… | blacksmith · selected (Base chance 4% lifted by ×2.50 from n… | SAME |  |
| 49 | 02 The voice, the Narrated card | Narrated | Narrated | SAME |  |
| 50 | 02 The voice, the Narrated card | 5 credits | 5 credits | SAME |  |
| 51 | 02 The voice, the Narrated card | The road made Cnocby by a coin’s width, three chances of it … | The road made Cnocby by a coin’s width, three chances of it … | SAME |  |
| 52 | 02 The voice, the Narrated card | Narrate | Narrate | SAME |  |
| 53 | 03 The Realm, label | 03 · The Realm | The Realm | RULED | L3 |
| 54 | 03 The Realm, label pill | Cartographer | Cartographer | SAME |  |
| 55 | 03 The Realm, heading | Make it canon. Then let the world happen to it. | Make it canon. Then let the world happen to it. | SAME |  |
| 56 | 03 The Realm, first paragraph | Canonize the draft and Cnocby becomes part of your campaign:… | Canonize the draft and Cnocby becomes part of your campaign:… | SAME |  |
| 57 | 03 The Realm, second paragraph | Then advance time. In its first week Cnocby turned to the fa… | Then advance time. In its first week Cnocby turned to the fa… (parts at character 71: sample "Vael; by week three the village had gone…", base "Vael, its patron creed after a long cont…") | THE PRODUCT'S | (P40 194de33b7c; T-23 standing) |
| 58 | 03 The Realm, the button | See Cartographer | (nothing) | THE PRODUCT'S | (doors b74e08b0cc) |
| 59 | 03 The Realm, the button's pill | Available at launch | (nothing) | THE PRODUCT'S | (doors b74e08b0cc) |
| 60 | 03 The Realm, the caption | Turns on when you do. The free tier keeps working. | (nothing) | THE PRODUCT'S | (doors b74e08b0cc; L8 not built) |
| 61 | 03 The Realm, the timeline card | Advance time · week 12 | Advance time · week 12 | SAME |  |
| 62 | 03 The Realm, the timeline card | the spring of year 1 | the spring of year 1 | SAME |  |
| 63 | 03 The Realm, the timeline card | Week 1 | Week 1 | SAME |  |
| 64 | 03 The Realm, the timeline card | Cnocby turns to the faith of Vael | Cnocby turns to the faith of Vael | SAME |  |
| 65 | 03 The Realm, the timeline card | After a long contest of devotion, Vael has become the patron… | After a long contest of devotion, Vael has become the patron… | SAME |  |
| 66 | 03 The Realm, the timeline card | Week 3 | Week 3 | SAME |  |
| 67 | 03 The Realm, the timeline card | Cnocby goes onto a war footing | Cnocby goes onto a war footing | SAME |  |
| 68 | 03 The Realm, the timeline card | Cnocby is mustering its levies and doubling its watch. | Cnocby is mustering its levies and doubling its watch. | SAME |  |
| 69 | 03 The Realm, the timeline card | Week 4 | Week 4 | SAME |  |
| 70 | 03 The Realm, the timeline card | The split between the faiths is over | The split between the faiths is over | SAME |  |
| 71 | 03 The Realm, the timeline card | Religious conversion fracture is over, but it leaves sectari… | Religious conversion fracture is over, but it leaves sectari… | SAME |  |
| 72 | 03 The Realm, the timeline card | Week 6 | Week 6 | SAME |  |
| 73 | 03 The Realm, the timeline card | Elder Council contests a rival's power | Elder Council contests a rival's power | SAME |  |
| 74 | 03 The Realm, the timeline card | In Cnocby, Elder Council and Religious Authorities are fight… | In Cnocby, Elder Council and Religious Authorities are fight… | SAME |  |
| 75 | 03 The Realm, the timeline card | Week 11 | Week 11 | SAME |  |
| 76 | 03 The Realm, the timeline card | Étaín Sullivan shields their people | Étaín Sullivan shields their people | SAME |  |
| 77 | 03 The Realm, the timeline card | Étaín Sullivan is shielding their people in a bid to protect… | Étaín Sullivan is shielding their people in a bid to protect… | SAME |  |
| 78 | 03 The Realm, the timeline card | Week 12 | Week 12 | SAME |  |
| 79 | 03 The Realm, the timeline card | Crime takes hold of Cnocby | Crime takes hold of Cnocby | SAME |  |
| 80 | 03 The Realm, the timeline card | Thieves and racketeers are working Cnocby's streets in the o… | Thieves and racketeers are working Cnocby's streets in the o… | SAME |  |
| 81 | 03 The Realm, the timeline card | Every change carries its cause. | Every change carries its cause. | SAME |  |
| 82 | 03 The Realm, the timeline card | 12 weeks in | 12 weeks in | SAME |  |
| 83 | 03 The Realm, the map | Realm clock | Realm clock | SAME |  |
| 84 | 03 The Realm, the map | Week 12, Year 1 | Week 12, Year 1 | SAME |  |
| 85 | 03 The Realm, the map | Advance time | Advance time | SAME |  |
| 86 | 03 The Realm, the map | Border incident | Border incident | SAME |  |
| 87 | 03 The Realm, the Chronicle | The Chronicle | The Chronicle | SAME |  |
| 88 | 03 The Realm, the Chronicle | writes itself | writes itself | SAME |  |
| 89 | 03 The Realm, the Chronicle | Beside it, the region: what the neighbours did while Cnocby … | Beside it, the region: what the neighbours did while Cnocby … | SAME |  |
| 90 | 03 The Realm, the Chronicle | faith | faith | SAME |  |
| 91 | 03 The Realm, the Chronicle | Week 1 | Week 1 | SAME |  |
| 92 | 03 The Realm, the Chronicle | After a long contest of devotion, Korl has become the patron… | After a long contest of devotion, Korl has become the patron… | SAME |  |
| 93 | 03 The Realm, the Chronicle | stressor | stressor | SAME |  |
| 94 | 03 The Realm, the Chronicle | Week 3 | Week 3 | SAME |  |
| 95 | 03 The Realm, the Chronicle | Cnocby is mustering its levies and doubling its watch. | Cnocby is mustering its levies and doubling its watch. | SAME |  |
| 96 | 03 The Realm, the Chronicle | crime | crime | SAME |  |
| 97 | 03 The Realm, the Chronicle | Week 12 | Week 12 | SAME |  |
| 98 | 03 The Realm, the Chronicle | Thieves and racketeers are working Cnocby's streets in the o… | Thieves and racketeers are working Cnocby's streets in the o… | SAME |  |
| 99 | 03 The Realm, the Chronicle | Cnocby | Cnocby | SAME |  |
| 100 | 03 The Realm, the Chronicle | ⇆ | ⇆ | SAME |  |
| 101 | 03 The Realm, the Chronicle | Keshigordu | Keshigordu | SAME |  |
| 102 | 03 The Realm, the Chronicle | · | · | SAME |  |
| 103 | 03 The Realm, the Chronicle | trade partner | trade partner | SAME |  |
| 104 | 03 The Realm, the Chronicle | Penshaw | Penshaw | SAME |  |
| 105 | 03 The Realm, the Chronicle | ⤬ | ⤬ | SAME |  |
| 106 | 03 The Realm, the Chronicle | Cnocby | Cnocby | SAME |  |
| 107 | 03 The Realm, the Chronicle | · | · | SAME |  |
| 108 | 03 The Realm, the Chronicle | border incident | border incident | SAME |  |
| 109 | 04 The commons, label | 04 · The commons | The commons | RULED | L3 |
| 110 | 04 The commons | Towns others have forged. | Towns others have forged. | SAME |  |
| 111 | 04 The commons | You have just read one town. Walk the Gallery and take one t… | You have just read one town. Walk the Gallery and take one t… | SAME |  |
| 112 | 04 Founding Worlds | Founding Worlds | Founding Worlds | SAME |  |
| 113 | 04 Founding Worlds, lead | Start somewhere already alive. Fork one of these curated set… | Fork one of these curated settlements into your own draft, a… | RULED | L10 |
| 114 | 04 Founding Worlds, card Cnocby | Cnocby | Cnocby | SAME |  |
| 115 | 04 Founding Worlds, card Cnocby | village | village | SAME |  |
| 116 | 04 Founding Worlds, card Cnocby | · | · | SAME |  |
| 117 | 04 Founding Worlds, card Cnocby | mountain | mountain | SAME |  |
| 118 | 04 Founding Worlds, card Cnocby | A mountain village on a through road, where the good timber … | A mountain village on a through road, where the good timber … | SAME |  |
| 119 | 04 Founding Worlds, card Cnocby | Mountain road | Mountain road | SAME |  |
| 120 | 04 Founding Worlds, card Cnocby | Exhausted timber | Exhausted timber | SAME |  |
| 121 | 04 Founding Worlds, card Cnocby | Farms and grazing | Farms and grazing | SAME |  |
| 122 | 04 Founding Worlds, card Cnocby | Visit Cnocby | Visit Cnocby | SAME |  |
| 123 | 04 Founding Worlds, card Mossgate | Mossgate | Mossgate | SAME |  |
| 124 | 04 Founding Worlds, card Mossgate | town | town | SAME |  |
| 125 | 04 Founding Worlds, card Mossgate | · | · | SAME |  |
| 126 | 04 Founding Worlds, card Mossgate | coastal | coastal | SAME |  |
| 127 | 04 Founding Worlds, card Mossgate | A harbour town with docks and a harbour master, where the me… | A harbour town with docks and a harbour master, where the me… | SAME |  |
| 128 | 04 Founding Worlds, card Mossgate | Coastal trade | Coastal trade | SAME |  |
| 129 | 04 Founding Worlds, card Mossgate | Merchant guilds | Merchant guilds | SAME |  |
| 130 | 04 Founding Worlds, card Mossgate | Religious authority | Religious authority | SAME |  |
| 131 | 04 Founding Worlds, card Mossgate | Visit Mossgate | Visit Mossgate | SAME |  |
| 132 | 04 Founding Worlds, card Black Crag | Black Crag | Black Crag | SAME |  |
| 133 | 04 Founding Worlds, card Black Crag | city | city | SAME |  |
| 134 | 04 Founding Worlds, card Black Crag | · | · | SAME |  |
| 135 | 04 Founding Worlds, card Black Crag | mountain | mountain | SAME |  |
| 136 | 04 Founding Worlds, card Black Crag | A mountain city built on iron, where the merchant guilds hol… | A mountain city built on iron, where the merchant guilds hol… | SAME |  |
| 137 | 04 Founding Worlds, card Black Crag | Industrial | Industrial | SAME |  |
| 138 | 04 Founding Worlds, card Black Crag | Guild power | Guild power | SAME |  |
| 139 | 04 Founding Worlds, card Black Crag | Dwindling resource | Dwindling resource | SAME |  |
| 140 | 04 Founding Worlds, card Black Crag | Visit Black Crag | Visit Black Crag | SAME |  |
| 141 | 04 The commons, read-on link | Read on: set out | (nothing) | RULED | L7 |
| 142 | 05 Set out, label | 05 · Set out | Set out | RULED | L3 |
| 143 | 05 Set out, heading (the sample sets its sub-line as the heading) | Cnocby took one click and twelve weeks. Yours can start befo… | (nothing) | RULED | L9 |
| 144 | 05 Set out | Forge your first settlement | Forge your first settlement | SAME |  |
| 145 | 05 Set out, tier Wanderer | Wanderer | Wanderer | SAME |  |
| 146 | 05 Set out, tier Wanderer badge | Free · account | Free account | RULED | L11 |
| 147 | 05 Set out, tier Wanderer | A free account unlocks every size with full settlement custo… | A free account unlocks every size with full settlement custo… | SAME |  |
| 148 | 05 Set out, tier Cartographer | Cartographer | Cartographer | SAME |  |
| 149 | 05 Set out, tier Cartographer | Premium | Premium | SAME |  |
| 150 | 05 Set out, tier Cartographer body | The living simulation: the Realm, wars that end themselves, … | Unlimited saves, unlimited exports, and gallery import. The … | RULED | T-10a |
| 151 | 05 Set out, tier Surveyor | Surveyor | Surveyor | SAME |  |
| 152 | 05 Set out, tier Surveyor badge | AI · early access | AI | RULED | EA1 |
| 153 | 05 Set out, tier Surveyor body | The AI workshop, with Cartographer: an analyst for your worl… | The AI workshop, with Cartographer: an analyst for your worl… (parts at character 144: sample "It never writes canon. Bring your own ke…", base "Bring your own key.…") | RULED | RULED-4 (Surveyor card) |
| 154 | 05 Set out | Full pricing | Full pricing | SAME |  |
| 155 | 01 Forge | — | Every dossier answers the same question: given these constra… | GONE |  |
| 156 | 01 Forge | — | No account needed | GONE |  |
| 157 | 01 Forge, the sample dossier | — | Save to Library | GONE |  |
| 158 | 01 Forge, the sample dossier | — | free account · saves to your Library | GONE |  |
| 159 | 02 The voice, under the Narrated card | — | Credit pricing | GONE |  |
| 160 | 03 The Realm, beside the label pill | — | Under development | GONE |  |
| 161 | 03 The Realm, the paragraph mark | — | Under development | GONE |  |
| 162 | 05 Set out, heading | — | The world holds together. Yours can too. | GONE |  |
| 163 | 05 Set out, after the Cartographer body | — | Under development | GONE |  |
| 164 | Hero, the second button (signed in) (1440, 390) | — | Library | GONE |  |

## The GONE rows: what the base prints and the sample does not

| # | Where | Base prints | Cause; ruling |
|---|---|---|---|
| 155 | 01 Forge | Every dossier answers the same question: given these constra… | the sample's own cut (new-edits.js "axiom"); no words ruling; the base still prints it |
| 156 | 01 Forge | No account needed | the sample's own cut ("micro"); no words ruling; the base still prints it |
| 157 | 01 Forge, the sample dossier | Save to Library | the sample's own cut ("save row", with the line under it); no words ruling (N1 is another key, brief.library, which no component prints); the base still prints it |
| 158 | 01 Forge, the sample dossier | free account · saves to your Library | cut with "Save to Library"; no words ruling; the base still prints it |
| 159 | 02 The voice, under the Narrated card | Credit pricing | the sample MOVES it beside the free line (row "Credit pricing" above); no words ruling; the base still prints it here |
| 160 | 03 The Realm, beside the label pill | Under development | added after the sample by the doors (b74e08b0cc, the mark); no words ruling |
| 161 | 03 The Realm, the paragraph mark | Under development | added after the sample by the doors (b74e08b0cc); no words ruling |
| 162 | 05 Set out, heading | The world holds together. Yours can too. | the sample's own cut (its sub-line becomes the heading); no words ruling cuts it; L9 cut the sub-line, so the base keeps this heading alone |
| 163 | 05 Set out, after the Cartographer body | Under development | added after the sample by the doors (b74e08b0cc; T-10a moved its place to "custom content."); no words ruling |
| 164 | Hero, the second button (signed in) (1440, 390) | Library | the product's (site defects B, P29, 1c70e65056): signed in, the slot leads to the Library; the sample was taken signed out (at its Today the button was hidden signed in); no words ruling |

## The sample's own cuts (new-edits.js) against the base

| The sample cuts | Base still prints it? | Ruling |
|---|---|---|
| "Every dossier answers the same question…" | yes | none |
| "No account needed" (under the paragraph) | yes | none |
| "Save to Library" and "free account · saves to your Library" | yes, both | none (N1 is the unprinted brief.library key) |
| "Credit pricing" under The voice (moved beside the free line) | yes, under The voice; not beside the free line | none |
| Closing heading "The world holds together. Yours can too." (replaced by its sub-line) | yes, the heading; the sub-line: no (L9 cut it) | the heading: none; the sub-line: L9 cut |
| (the sample KEEPS) "Read on: the voice", "Read on: set out" | no | L7 cut both |
| The Realm's second paragraph, two clauses (order 1, 83 to 61 words) | yes, the 83-word P40 sentence whole | none (P40 is the product's, 194de33b7c; the order-1 cut is the chair's order on the sample, not a words row) |

## Counts

| Mark | Rows |
|---|---|
| SAME | 130 |
| RULED | 19 |
| THE PRODUCT'S | 4 |
| SAMPLE-NEW | 1 |
| GONE | 10 |
| all | 164 |

## RULED against the words lane's 20 landing rows (17 changed, 3 cut)

RULED rows here: 19 (strings), 14 distinct row ids: L1, L2, L3, L4, L5, L7, L6, LN1, L10, L9, L11, T-10a, EA1, RULED-4 (Surveyor card).
Of the lane's 20: 12 appear here (L1, L2, L3, L5, L6, L7, L9, L10, L11, LN1, RULED-4 (Surveyor card), T-10a); as strings, changed 14, cut 3 (L3 is five labels, L7 two links).

| Row | The lane's 20? | Here? | Why not here, or why extra |
|---|---|---|---|
| L1 | yes, changed | yes |  |
| L2 | yes, changed | yes |  |
| L3 | yes, changed | yes |  |
| L5 | yes, changed | yes |  |
| L6 | yes, changed | yes |  |
| L7 | yes, cut | yes |  |
| L9 | yes, cut | yes |  |
| L10 | yes, changed | yes |  |
| L11 | yes, changed | yes |  |
| B3 | yes, cut | no | a key no page prints (en.js hero.antiAi) |
| B21 | yes, changed | no | the realm picture's provenance record, not a page |
| LN1 | yes, changed | yes |  |
| RULED-4 (Surveyor card) | yes, changed | yes |  |
| HC12 | yes, changed | no | the Founder card, which prints nowhere while the tier is by invitation |
| DS5 | yes, changed | no | the Narrate notice, printed only after "Narrate" is pressed (not in the measured page) |
| A1 | yes, changed | no | the signed-in hero's button, HomeHero.jsx (the forge's empty state), not `/` |
| A3 | yes, changed | no | the signed-in hero's lead, HomeHero.jsx:340, not `/` |
| A18 | yes, changed | no | the sample footer, HomeSampleDossier (the forge's empty state), not `/` |
| N1 | yes, changed | no | landing.brief.library, which no component reads |
| T-10a | yes, changed | yes |  |
| L4 | no | yes | RULED-1 L4 as ruled by T-29, 881deffdb8 (with L5 whole) |
| EA1 | no | yes | RULED-9 EA1, 585c7c7680 (supersedes L11's "AI, early access") |

### Table (b): the map of the base landing (ea155aa2ad), and what sample 6 does with each thing

What a visitor sees in `main`, top to bottom (the header and footer apart). Sizes and inks from the base measure
(`measure/page-1440-out.txt`, `text-1440-out.txt`); frames and faces read in the source (`LandingBelowFold.jsx`,
`LandingArtifacts.jsx`, `FoundingWorlds.jsx`). The sample's treatment read in `new-edits.js` and `extra.css`.
A row can carry more than one treatment, joined by "+". "Pale" is the product's muted ink, rgb(156,128,104), 3.4 to 3.6 to 1
on its cream (the 36 runs the measure lists under 4.5). Every frame named "rounded" has a corner radius, and most have a shadow.

## 1440

| # | Stop | What the visitor sees | Today (size, face) | What the sample does |
|---|---|---|---|---|
| 1 | Hero | the painted scene behind the first screen | painting with the moving film | KEPT AS COMPOSED |
| 2 | Hero | the big heading, "Living settlements for game masters." | 58 px serif, cream, one line | KEPT AS COMPOSED (words: L1, table f) |
| 3 | Hero | the italic line under it | 18 px serif italic | KEPT AS COMPOSED (words: L2) |
| 4 | Hero | the gold button, "Forge your first settlement" | 13 px, gold primary face | KEPT AS COMPOSED + TYPE TO 14 |
| 5 | Hero | the outlined button beside it, "Sign in" (signed in: "Library") | 13 px, translucent cream ghost | TYPE TO 14 (the "Library" form, signed in, the sample never showed; its type rule reaches it) |
| 6 | Hero | the free line, "Free. No account needed to forge your first town." | 12 px, cream at 0.7 | TYPE TO 14 (and the pricing link set after it: row 25) |
| 7 | Hero | "Follow the road", the scroll cue | 11 px caps | TYPE TO 14 |
| 8 | All five stops | the road mark over each stop's label: a fading line and a small gold dot | 1 px gradient line; 11 px rounded dot with shadow | PLATE IN A HAIRLINE FRAME (the dot goes square, no shadow; the line becomes a plain secondary rule) |
| 9 | All five stops | the stop's label in a small rounded tag ("Forge", "The voice", "The Realm", "The commons", "Set out") | 11 px mono caps, rounded pill | PLATE IN A HAIRLINE FRAME + TYPE TO 14 (Nunito caps, body ink, on paper; words: L3) |
| 10 | All stops but the last | the cream wash each stop sits on, the film reading through around it | translucent cream section | KEPT AS COMPOSED |
| 11 | 01 Forge | the left panel holding the heading and its text | translucent cream card, rounded, shadow | PLATE IN A HAIRLINE FRAME (opaque paper) |
| 12 | 01 Forge | the heading, "Pick a size and forge. Eighteen dials when you want them." | 34 px serif, two sentences | SENTENCE A LINE (words: L4) |
| 13 | 01 Forge | the paragraph, "Everything after the size is worked out ..." | 17 px serif | KEPT AS COMPOSED (words: L5) |
| 14 | 01 Forge | the grey italic line, "Every dossier answers the same question ..." | 16 px italic, secondary ink | CUT BY THE SAMPLE (no ruling governs it; the base still prints it) |
| 15 | 01 Forge | "No account needed" | 12 px bold, secondary ink | CUT BY THE SAMPLE (no ruling) |
| 16 | 01 Forge | the limit, "Without an account, forge a Town. ..." | 12 px bold, secondary ink | TYPE TO 14 |
| 17 | 01 Forge, the sample dossier | the card with the town's name (the sample dossier) | cream card, rounded, deep shadow | PLATE IN A HAIRLINE FRAME |
| 18 | 01 Forge, the sample dossier | the gold eyebrow, "road village · mountain" | 11 px gold caps | TYPE TO 14 |
| 19 | 01 Forge, the sample dossier | the town's name, "Cnocby" | 26 px serif | KEPT AS COMPOSED |
| 20 | 01 Forge, the sample dossier | the two badges, "Draft" and the gold "Population 82" | 11 px, rounded chips (the population chip gold-tinted) | PLATE IN A HAIRLINE FRAME + TYPE TO 14 (the gold chip loses its tint, keeps its words in a hairline frame) |
| 21 | 01 Forge, the sample dossier | the four tabs, "Summary" underlined in gold, "Systems", "World", "Notes" pale | 11 px caps; the underline an inset shadow | TYPE TO 14 + INK TO SECONDARY (the three pale tabs; the gold underline drawn as a 2 px ink rule) |
| 22 | 01 Forge, the sample dossier | the two prose paragraphs (the arrival, the water dispute fading out) | 15 px serif, the second italic | KEPT AS COMPOSED |
| 23 | 01 Forge, the sample dossier | the two people cards (Fearghus O'Brien, Étaín Sullivan): the "NPC" tag, the pale "derived · npcs", the name and goal | rounded inner cards; 11 px tags; 14 px name and goal | PLATE IN A HAIRLINE FRAME + TYPE TO 14 (the tags) + INK TO SECONDARY ("derived · npcs") |
| 24 | 01 Forge, the sample dossier | "+3 more in the dossier" | 12 px, pale | TYPE TO 14 + INK TO SECONDARY |
| 25 | 01 Forge, the sample dossier | the fake button "Save to Library" and its pale note "free account · saves to your Library" | 11 px; a rounded span drawn as a button that does nothing | CUT BY THE SAMPLE (no ruling) |
| 26 | 01 Forge, the sample dossier | the button "Forge this exact town" | 11 px, secondary face | TYPE TO 14 |
| 27 | 01 Forge, the sample dossier | the pale line beside it, "The same seed makes the same town every time." | 11 px, pale | TYPE TO 14 + INK TO SECONDARY (words: L6) |
| 28 | 02 The voice | the heading, "The same town, in a voice for the table." | 34 px serif, one sentence | KEPT AS COMPOSED |
| 29 | 02 The voice | the paragraph, "Left is what the engine derived ..." | 17 px serif | KEPT AS COMPOSED (words: LN1) |
| 30 | 02 The voice | the AI note, "The Narrative Layer is powered by AI. ..." | 12 px bold, secondary ink | TYPE TO 14 |
| 31 | 02 The voice | the Raw card | cream card, rounded, shadow | PLATE IN A HAIRLINE FRAME |
| 32 | 02 The voice | its "Raw" badge and the pale "what the engine derived" | 11 px badge; 11 px mono, pale | TYPE TO 14 + INK TO SECONDARY (the pale tag) |
| 33 | 02 The voice | its three receipt lines (route, resource, institution) | 12.5 px mono | TYPE TO 14 |
| 34 | 02 The voice | the Narrated card, the page's one violet border | cream card, violet border, rounded, shadow | PLATE IN A HAIRLINE FRAME (the frame takes the hairline colour) |
| 35 | 02 The voice | its "Narrated" badge and "5 credits" | 11 px | TYPE TO 14 |
| 36 | 02 The voice | its italic narration | 16 px serif italic | KEPT AS COMPOSED |
| 37 | 02 The voice | the violet "Narrate" button | 12 px, AI face | TYPE TO 14 |
| 38 | 02 The voice | the caps link "Credit pricing" under the cards | 12 px ghost caps link | MOVED (beside the hero's free line, as a link in the line's own ink) |
| 39 | 03 The Realm | the gold tag "Cartographer" beside the stop's label | 11 px caps, gold-tinted rounded pill | PLATE IN A HAIRLINE FRAME + TYPE TO 14 (what is paid in purple, in words) |
| 40 | 03 The Realm | the two words "Under development" beside that tag | 12 px mono, the doors' mark | A QUESTION (added after the sample; the sample never showed it) |
| 41 | 03 The Realm | the left panel holding the heading and two paragraphs | translucent cream card, rounded, shadow | PLATE IN A HAIRLINE FRAME |
| 42 | 03 The Realm | the heading, "Make it canon. Then let the world happen to it." | 34 px serif, two sentences | SENTENCE A LINE |
| 43 | 03 The Realm | the block mark "Under development" over the paragraphs | 17 px, the doors' mark | A QUESTION (added after the sample; never shown) |
| 44 | 03 The Realm | the two paragraphs ("Canonize the draft ...", "Then advance time. ...") | 17 px serif | KEPT AS COMPOSED (the second's words: table f, THE PRODUCT'S) |
| 45 | 03 The Realm | the timeline card ("Advance time · week 12") | cream card, rounded, deep shadow | PLATE IN A HAIRLINE FRAME |
| 46 | 03 The Realm | its gold title and the pale season, "the spring of year 1" | 11 px gold caps; 11 px mono, pale | TYPE TO 14 + INK TO SECONDARY (the season) |
| 47 | 03 The Realm | its six week chips ("Week 1" ... "Week 12") | 11 px, rounded neutral chips | PLATE IN A HAIRLINE FRAME + TYPE TO 14 |
| 48 | 03 The Realm | its six bold headlines ("Cnocby turns to the faith of Vael" ...) | 12.5 px bold, secondary ink | TYPE TO 14 |
| 49 | 03 The Realm | its six one-line stories under them | 14.5 px serif | KEPT AS COMPOSED |
| 50 | 03 The Realm | its pale foot, "Every change carries its cause." and "12 weeks in" | 12 px and 11 px, pale | TYPE TO 14 + INK TO SECONDARY |
| 51 | 03 The Realm | the wide card of the map and the Chronicle | cream card, rounded, deep shadow | PLATE IN A HAIRLINE FRAME |
| 52 | 03 The Realm, the map | the map picture of the region | photograph of the product's realm | KEPT AS COMPOSED |
| 53 | 03 The Realm, the map | the clock plate on the map: pale "Realm clock", "Week 12, Year 1" | translucent plate, rounded, shadow; 11 px pale; 22 px serif | PLATE IN A HAIRLINE FRAME + TYPE TO 14 + INK TO SECONDARY ("Realm clock") |
| 54 | 03 The Realm, the map | the gold "Advance time" on the clock plate (looks like a button, does nothing) | 11 px, gold face, rounded | PLAIN FACE + TYPE TO 14 |
| 55 | 03 The Realm, the map | the pins on the map and the amber "Border incident" tag | rounded dots and tag with shadows; 11 px | PLATE IN A HAIRLINE FRAME (square, no shadow) + TYPE TO 14 |
| 56 | 03 The Realm, the Chronicle | "The Chronicle", the pale "writes itself" and the pale region line "Beside it, the region: ..." | 18 px serif; 11 px and 12 px pale | TYPE TO 14 + INK TO SECONDARY (the two pale lines; the title KEPT AS COMPOSED) |
| 57 | 03 The Realm, the Chronicle | its three entry cards: the coloured kind chip (faith, stressor, crime), the pale week, the story | rounded inner cards; 11 px chips and pale weeks; 14.5 px stories | PLATE IN A HAIRLINE FRAME + TYPE TO 14 + INK TO SECONDARY (the three pale weeks) |
| 58 | 03 The Realm, the Chronicle | the two relationship chips ("Cnocby ⇆ Keshigordu · trade partner", "Penshaw ⤬ Cnocby · border incident") | 11 px, rounded chips | PLATE IN A HAIRLINE FRAME + TYPE TO 14 |
| 59 | 04 The commons | the heading, "Towns others have forged.", and its paragraph | 34 px serif; 17 px | KEPT AS COMPOSED |
| 60 | 04 The commons, Founding Worlds | the header plate: "Founding Worlds" and its lead | square plate with a hairline already; 15 px heading; 12 px lead | KEPT AS COMPOSED + TYPE TO 14 (the lead; words: L10) |
| 61 | 04 The commons, Founding Worlds | the three town cards (Cnocby, Mossgate, Black Crag) with their pictures | square cards with a hairline already | KEPT AS COMPOSED |
| 62 | 04 The commons, Founding Worlds | the three card names and the three italic teasers | 13 px serif; 11 px italic | TYPE TO 14 |
| 63 | 04 The commons, Founding Worlds | the 18 small grey lines in the three cards (size · terrain, and the three tags of each) | 10 px, pale | TYPE TO 14 + INK TO SECONDARY |
| 64 | 04 The commons, Founding Worlds | the three gold buttons "Visit Cnocby", "Visit Mossgate", "Visit Black Crag" | 11 px, gold primary face | PLAIN FACE + TYPE TO 14 |
| 65 | 05 Set out | the dark closing painting | painted scene | KEPT AS COMPOSED |
| 66 | 05 Set out | the big closing heading, "The world holds together. Yours can too." | 44 px serif, cream | CUT BY THE SAMPLE (its sub-line set as the heading; no ruling governs the heading, and L9 cut that sub-line, so the base prints the heading alone) |
| 67 | 05 Set out | the second gold button, "Forge your first settlement" | 13 px, gold primary face | KEPT AS COMPOSED + TYPE TO 14 |
| 68 | 05 Set out | the three tier cards (Wanderer, Cartographer gold-edged, Surveyor violet), their names, badges and bodies | translucent rounded cards on the painting; 20 px names; 11 px caps badges; 13 px bodies | PLATE IN A HAIRLINE FRAME (paper plates, ink type) + TYPE TO 14 (badges, bodies) + INK TO SECONDARY (badges) (words: L11, EA1, T-10a, RULED-4) |
| 69 | 05 Set out | the two words "Under development" after the Cartographer body | 13 px, the doors' mark | A QUESTION (added after the sample; never shown) |
| 70 | 05 Set out | the caps link "Full pricing" | 12 px ghost caps link, light gold | TYPE TO 14 |

## 390 (the hero only: `main` at 390 prints the first screen and nothing else)

| # | What the visitor sees | Today (size, face) | What the sample does |
|---|---|---|---|
| 1 | the painted scene behind the first screen | painting | KEPT AS COMPOSED |
| 2 | the big heading, "Living settlements for game masters." | 34 px serif, cream | KEPT AS COMPOSED (words: L1) |
| 3 | the italic line under it | 18 px serif italic | KEPT AS COMPOSED (words: L2) |
| 4 | the gold button, "Forge your first settlement" | 13 px, gold primary face | KEPT AS COMPOSED (the phone's ruling: buttons stay 13 px; its floor is 12) |
| 5 | the outlined button, "Sign in" (signed in: "Library") | 13 px, translucent cream ghost | KEPT AS COMPOSED (the "Library" form never shown; nothing in the phone pass touches it) |
| 6 | the free line, "Free. No account needed to forge your first town." | 12 px, cream at 0.7 | KEPT AS COMPOSED (12 px stays on the phone) |
| 7 | (nothing today) the pricing link | — | MOVED ("Credit pricing" added after the free line, 12 px, underlined, the line's own ink) |

The header's "Sign In" (10 px at 390) is the shell's, outside `main`; the sample keeps it as drawn (its rule 2).

## The A QUESTION rows

1440 rows 40, 43 and 69: the doors' two words "Under development" (beside the Realm's tag at 12 px, as a block over the
Realm's paragraphs at 17 px, and after the Cartographer body at 13 px on the closing painting). The doors came after the
sample (b74e08b0cc); nothing in the sample serves them. Its type rule would raise the 12 and 13 px ones to 14, and its
tier plates would put the last on paper, but the sample never showed the mark, its gold, or its place.

## (iv) THE PROPOSAL (nothing below is built; the chair rules)

The landing keeps its composition, its film, its first screen and its full painting; no wash, no sheet, no grammar class (5 (a)). Every rule below is an inline style in the landing's own lazy modules (`HomeLanding` is lazy at `AppViews.jsx:48`, `LandingBelowFold` lazy at `HomeLanding.jsx:50`), so NOTHING reaches `src/index.css`, whose render-blocking stylesheet has 58 B of headroom. No word changes: "Credit pricing" is the existing key `voice.pricingLink` (`src/copy/landing.js:163`), moved. Each step: the guard written first and seen red on the base, the change, a plant that reds it, restored byte for byte.

### In build order

| # | The change | Files | The guard that holds it | The figure it moves, and by how much | What a visitor sees differently | The owner can strike it alone |
|---|---|---|---|---|---|---|
| 1 | THE FILM: stop fetching every leg twice. Today the playing `<video>` and the hidden prefetch `<video>` of leg n+1 each fetch every leg. The cure, measured before it is chosen, between two shapes: (a) the landing passes `prefetchNext={false}` and the next leg's element is mounted with `preload="metadata"` until the visitor is in the last third of leg n; (b) the prefetch element becomes the playing one at the hand-over instead of a fresh mount. The arming stays the first scroll (see "not built", 1) | `src/components/home/WelcomeJourneyBackdrop.jsx`; `src/components/loadingJourney/JourneyFilm.jsx` by a new prop whose default keeps /create's `PipelineReveal` exactly as it is | a new arm in `tests/components/welcomeFilmNearing.test.jsx` (the landing mounts the film with the prop; the default path unchanged for `PipelineReveal`); `netMeasure.mjs --walk` as the measured proof (whole-walk film bytes no more than the six files, 41,128 KB); `loadingJourneyLazy` 5 of 5 and `firstPaintNonJs` 8 of 8 by name with `VERIFY_DIST=1` | the whole walk at 1440: 65,850 KB of film to about 41,128 KB, down about 24.7 MB (37%) (INFERRED until built). First paint: 0 bytes moved. Before a scroll: 0 today, 0 after | nothing visible; a visitor on a metered line who walks the page downloads about a third less. Risk to name: a stall at a leg's hand-over, measured by `scrollCost.mjs` (dropped frames base beside tip; STOP past twice today's worst) | yes |
| 2 | THE POINTER TO PRICES beside the free line, both widths: an underlined text link "Credit pricing" in the free line's own ink and size, to `/pricing` through the hero's existing `onNavigate('pricing')`; the ghost button under "The voice" removed | `src/components/HomeLanding.jsx:168-170`; `src/components/home/LandingBelowFold.jsx:607-614` (and its two stale comments at :91-95, :499-501) | `tests/ui/homeLanding.test.jsx`, new arm at both widths: the hero holds one link named by `voice.pricingLink` to pricing, after the free line; the below-fold holds none. RE-CAST, not new: `tests/components/launchLock.libraryHeaderLanding.test.jsx:292` looks for "Credit pricing" as a button inside `LandingBelowFold` (an exact pin: FOR THE OWNER'S SIGNING) | words in main 1,080 to 1,080 at 1440 (moved), 48 to 50 at 390. The `HomeLanding` chunk grows by about 200 B (INFERRED), on the lazy path to the first contentful paint; no budget holds it; the three first-paint figures do not move | "Beside 'Free. No account needed to forge your first town.' there is now an underlined 'Credit pricing'. The pricing button under The voice is gone." On a phone this is the one addition to the first screen (the chair's accepted second pass; ODQ 934.27 is the owner's and vetoable) | yes |
| 3 | THE PLATES: the journey's panels and cards square, a hairline frame, no shadow, an opaque paper ground; the chips and waypoint pills square; the gold-tinted chips a hairline frame in body ink; the waypoint road segment a plain rule; the tier strip on the closing painting paper plates with ink type (as `extra.css` did). The sections' own cream wash stays, so the film reads through around the plates | `LandingBelowFold.jsx` (`PANEL_BG` :80, `panelStyle` :85, waypoint dot and pills :112-135, gallery tile :340-349, tier strip :460-468); `src/components/home/LandingArtifacts.jsx` (`cardStyle` :114, chips :131, :245, :267, :473, :488-504, :529, :540, voice cards :341, :352, clock box :460-463). `FoundingWorlds.jsx` needs nothing (already square, hairline, opaque) | `tests/design/deepCraftKillList.test.js` (tolerance 0) binds: its ceilings LOWERED in the same commit (base: borderRadius 82, boxShadow 59, rgbaLiterals 157, tintedCallouts 160; the landing holds 19, 11, 30 and 8 of those lines); a new arm in `tests/ui/homeLanding.test.jsx`: no element of the below-fold outside a button carries a radius or a shadow. Every edit IN PLACE (one line for one line) so `tests/lint/.prose-numerics-baseline.json:135`'s exact pin of `LandingArtifacts.jsx` line 241 holds | rounded boxes in main 47 to 0 (+10 controls kept: buttons keep their 4 px); shadows 17 to 0 in main (MEASURES: 17 to 1, the shell's floating button); the kill list's ceilings down by up to 19, 11 and 30 (exact figures measured at the build; each ceiling's base, tip and difference said for the joiner); signs (V2) 51 to about 18 (MEASURES) | "The cards along the road are square with a thin brown line round them, no soft shadow, and solid paper behind their text. The three price cards at the bottom sit on paper instead of the dark painting." | yes |
| 4 | ONE GOLD ACTION ON A SCREEN: the three "Visit" buttons take the product's secondary face; the "Advance time" chip (a pinned `<span>`, kept a span) takes the plain face | `src/components/generate/FoundingWorlds.jsx:168` by a new prop (`visitVariant`, default `primary`, so /create is unchanged to the pixel); `LandingArtifacts.jsx:470-474` | a new arm in `tests/ui/homeLanding.test.jsx`: the landing renders exactly two primary buttons (the hero's and the closer's); an arm in FoundingWorlds' own test that /create still renders three primary "Visit" buttons | gold actions at 1440: 5 to 2, at most one a screen (screen 10: 3 to 0); "Advance time" 2.33:1 to the plain face's ink on fill (about 13:1, INFERRED) | "The three 'Visit' buttons in Towns others have forged are cream with a gold edge, not solid gold; only the two 'Forge your first settlement' buttons are gold." | yes |
| 5 | THE PALE TEXT: MUTED `#9C8068` on the cards' paper taken to `var(--oc-ink-secondary)` #6B5340, the house's secondary ink, at the sites measured; NOT the `SECOND` uses (ink-800, darker: swapping them would lighten them) | `LandingArtifacts.jsx` 116, 228, 260, 269, 275, 411, 428, 464, 524, 532; `LandingBelowFold.jsx:358`; `FoundingWorlds.jsx` 156, 160 by the same landing-only prop | `tests/design/contrast.test.js` already pins the secondary ink at 5.97:1 on parchment-100 (run by name, unchanged); a new source arm: no `MUTED` on the landing's paper sites; `pageMeasure.mjs` as the measured proof (runs under 4.5 in main at 1440: 0 but the launch skin if ever shown) | runs under 4.5 at 1440: 37 to 0 (36 by this step, "Advance time" by step 4); text colours fall by one | "The small grey notes in the cards are a darker brown, easier to read." | yes |
| 6 | NOTHING UNDER 14 PX AT DESK WIDTH (the phone keeps its 12 floor, already met in main: 0 under 12): every text of the landing's own under 14 raised to 14 at 640 px and wider (the hero's free line 12, its scroll cue 11, the two hero buttons 13; the below-fold and artifacts' FS.xs, FS.sm, FS.md, 12.5; FoundingWorlds by the prop). `StateBadge` (hard-coded 11 px, no style prop, shared with `SettlementDetail`) is not changed: the landing ceases to use it there and sets its three words in its own label at 14 | `HomeLanding.jsx` (:147, :156, :168, :187, desk only); `LandingBelowFold.jsx`; `LandingArtifacts.jsx`; `FoundingWorlds.jsx` by the prop | a new arm in `tests/ui/homeLanding.test.jsx` at desk width: no inline `fontSize` under 14 in the landing's tree (but a refusal notice's, question 2); `pageMeasure.mjs` (smallest in main at 1440: 14). THE CENSUSES: `phoneChromeFloor.census` `ROUTE_BASELINE['/home']` (bare 19 may only fall: lowered by its door if it falls; floored 8 and ruled 4 exact); `publicChromeFloor.census` ROSTER `FoundingWorlds.jsx: chrome 2, prose 1` (exact: a prop with sizes may move it: FOR THE OWNER'S SIGNING, old beside new) | sizes in main at 1440: 17 to about 12 (10, 11, 12, 12.5, 13 go); runs under 14: 119 to 0; length 11.88 screens to about 12.0 (MEASURES: 12.1 to 12.2; a tenth or less) | "All the small print along the road (labels, tags, the grey notes, the buttons) is a size larger; nothing is tiny any more." | yes |
| 7 | A HEADING'S SENTENCES EACH ON ITS OWN LINE: the Forge, Realm and closing headings split at render into two blocks at the sentence's full stop, each balanced (`textWrap: 'balance'`, the precedent `HomeLanding.jsx:134`); the Voice, Commons and Founding Worlds headings left (as the sample's order 2) | `LandingBelowFold.jsx` (`h2Style` :83, the closer h2 :699-702) | a new arm: each of the three headings renders two blocks whose joined text equals the copy key's text, to the character. RE-CAST IF IT REDS: `tests/copy/landingClaimsParity.test.js:90` reads the forge heading as one contiguous string in the rendered HTML (an exact pin: FOR THE OWNER'S SIGNING if it must be re-read as text) | headings that end on one word alone at 1440 (the forge heading today: "Pick a size and forge. Eighteen dials when you want them."): today's count to 0 (measured at the build); words 0 | "The big headings along the road break after their first sentence, so no word is left alone on the last line." | yes |

Steps 3 to 7 are desk-only but for step 2's link; on a phone the first screen changes by the one link and nothing else (5 (c); ODQ 934.27 read: the phone landing is the hero alone, below the fold not mounted, "Vetoable").

### First-paint figures (the owner's signing): what this proposal does to them

`dist/index.html` 8,309 B, the render-blocking stylesheet 19,742 B, the preloaded fonts 88,160 B: NONE MOVES (no rule in `index.css`, no new preload, no new eager import). The bytes before the first contentful paint rise by the `HomeLanding` chunk's growth for step 2 and the desk-only sizes of step 6, about 0.2 to 0.5 KB decoded (INFERRED; measured at the build, base beside tip, by `netMeasure.mjs`); no budget holds the lazy chunk. The film: 0 before a scroll, today and after.

### What I would NOT build, and why

1. RE-ARMING THE FILM BY AN INTERSECTION OBSERVER per section. On this base the film is already fetched on the first scroll and never before (the roadmap's "Take out 1", 4,378 KB at load, is done); leg 1 is the hero's own descent, so "when it is reached" is the first scroll. An observer would red two arms of `welcomeFilmNearing.test.jsx` (jsdom has no IntersectionObserver) for no byte at first paint. The waste left is the double fetch (step 1).
2. THE SAMPLE'S WORD CUTS ("Every dossier answers…", "No account needed", "Save to Library" and its line, the closing heading replaced by its line, the Realm paragraph's cut): words, not layout; the words rulings govern (table (f)).
3. THE SECTIONS' CREAM WASH made opaque: the sample left it so the film reads through.
4. ANY CHANGE TO A SHARED PRIMITIVE (`Button`, `Badge`, `StateBadge`, `ClerkNote`, `JourneyFilm`'s default, `FoundingWorlds`' default): /create and the dossier stay to the pixel.
5. THE CULTURE CORPUS (`data-lazy-*.js`, 529 KB transfer, 2,042 KB decoded) that starts before the landing's first contentful paint: real weight, but not on this wave's list; named for the chair.
6. A RULE IN `src/index.css`: 58 B of headroom, and the landing's rules are not first paint's.

### Questions that are the chair's

1. THE FILM: is step 1 (the double fetch) the wave's film change, with the first-scroll arming read as "fetched when it is reached"? Or an observer per leg, with `welcomeFilmNearing`'s two arms re-cast?
2. A REFUSAL NOTICE on the landing ("Forge this exact town", "Narrate", "Visit" refused) draws `ClerkNote` at 11 and 12 px, a primitive shared by 11 surfaces: exempt from the 14 floor, or the floor reaches it (and 11 surfaces move)?
3. THE EXACT PINS that steps 2, 6 and 7 may move (`launchLock.libraryHeaderLanding:292`; `publicChromeFloor` ROSTER for FoundingWorlds; `landingClaimsParity:90`): re-cast by the builder and listed for the owner's signing, or does a pin hold the step back?
4. THE PHONE LINK'S TAP TARGET: at the free line's 12 px the link is about 16 px tall; nothing tests a 44 px target on the hero. Pad its hit area (no change to how it looks), or leave it?
5. THE TIER STRIP on the closing painting: the source reading flagged "paper on a dark painting" as a re-theme; the sample built it and the chair accepted 1440 as built. Confirm it is in (step 3).
7. THE DOORS' MARKS: three "Under development" marks print on the desk landing at 12 and 13 px (beside the Realm's tag, as a block over the Realm's paragraphs, after the Cartographer tier text; table (b) rows 40, 43, 69, A QUESTION). They came after the sample. A door's line is "as the doors' lanes built them": step 6 leaves them at their size unless the chair rules the floor reaches them (nothing removes a mark either way; `doorSites.walker` and the selling table's tests by name, before and after, in any case, since `LandingBelowFold.jsx` is named in `tests/helpers/doorSites/selling.js`).
8. "CREDIT PRICING" BESIDE THE FREE LINE is SAMPLE-NEW in table (f) (the words are the product's own key, moved; no words row names the move). This seat reads it as ruled by the roadmap's 4.A Add 2 and the chair's acceptance of the second pass; it is built in step 2 only on the chair's word that this is so.
9. THE GONE ROWS OF (f) THAT NO RULING NAMES stay on the page, as the sampled start file orders: "Every dossier answers the same question…", "No account needed", "Save to Library" with "free account · saves to your Library", the closing heading "The world holds together. Yours can too." (the sample put its sub-line, which L9 has since cut, in its place). The sample's cuts of them are for a words ruling, not this wave.
10. A RED ON THIS BASE NOT ON THE SEATING PROMPT'S LIST: `tests/components/welcomeJourney.test.jsx`, 1 of 4, reads the cut keys `forge.readOn` and `commons.readOn` (words-build STATE-A had it at 41a4751040). Whose?

## FOR THE OWNER (what he would see changed, if the proposal is built whole)

At desk width: the cards along the road square with a thin brown line and solid paper behind their words, no soft shadows; the small print a size larger everywhere, nothing tiny; the grey notes a darker brown; the three "Visit" buttons cream with a gold edge, so only the two "Forge your first settlement" buttons are gold; the road's big headings breaking after their first sentence; "Credit pricing" as an underlined link beside "Free. No account needed to forge your first town.", and no longer under The voice; the film the same, but a full walk downloads about a third less. On a phone: today's first screen with the one link added, and nothing else.

## FOR THE OWNER'S SIGNING (nothing signed by this seat; nothing built)

| Figure | Base | If built | Held by |
|---|---|---|---|
| first paint: `dist/index.html` / render-blocking stylesheet / preloaded fonts | 8,309 / 19,742 / 88,160 B | unchanged (no rule in `index.css`, no preload, no eager import) | `firstPaintNonJs` |
| the `HomeLanding` lazy chunk, on the path to the first contentful paint | (measured at the build) | about +0.2 to 0.5 KB decoded (INFERRED) | no budget |
| `launchLock.libraryHeaderLanding.test.jsx:292` ("Credit pricing" a button in the below-fold) | pinned there | re-cast to the hero's link | exact pin (step 2) |
| `publicChromeFloor.census` ROSTER `FoundingWorlds.jsx` chrome 2, prose 1 | exact | may move with step 6's prop | exact pin |
| `landingClaimsParity.test.js:90` (the forge heading one string in the HTML) | pinned | may need reading as text after step 7 | exact pin |

Ceilings that would FALL (lowered by the builder in the commit that lowers them; the joiner sets the sum): `deepCraftKillList` borderRadius 82, boxShadow 59, rgbaLiterals 157 (the landing holds 19, 11, 30 lines); `phoneChromeFloor` `/home` bare 19.

## FOR THE OWNER'S VETO (words)

No word is changed by the proposal. One string moves: "Credit pricing" (the key `voice.pricingLink`), from a button under "The voice" (desk only) to a link after the free line on the first screen (desk and phone); question 8.

## RESUME PLAN (a successor starts here)

This unit is CLOSED at the proposal. Nothing of the product is changed on this branch. The next unit is the chair's ruling on the questions of (iv), then PART 1 of `START-SITE-PAGE.txt` as amended by the ruling: the steps of (iv) in their order, one commit each (the guard first, red on the base, the change, a plant, restored), the measures re-taken on the tip with `tools/netMeasure.mjs` and `tools/pageMeasure.mjs` (serve a tip build on 4182), the proof tool base beside tip on `/` and the fixed set, the join merged before the close. Rebuild the base's text files with `pageMeasure.mjs --text` before rerunning `wordsTable.mjs`.

SITE-PAGE LANDING PROPOSAL (this commit)

---

## SITE-PAGE LANDING 2

`git rev-parse HEAD` at seating: 6c450fa07006ef2830e8fb83f7dd19c46dde8eec. The join `lane/fourth-join-2026-12-06` at be48e037e3 merged clean: merge commit df0a2864f4. The seat builds the ruled proposal (iv), one commit a step. Every run below through `sh scripts/gate-tail.sh`, tests by name.

### The gate after the merge (dist built on the merge plus step 2, which touches no eager file; `VERIFY_DIST=1`)

| Guard | Result |
|---|---|
| `tests/build/firstPaintNonJs.test.js` | 8 of 8 green |
| `tests/build/loadingJourneyLazy.test.js` | 5 of 5 green |
| `tests/build/realmJourneyAsset.test.js` | 1 of 1 green |
| `tests/build/landingFixtureFreshness.test.js` | 3 of 3 green |
| `tests/components/welcomeJourney.test.jsx` | 4 of 4 green (the join's words lane C cured it; the predecessor's question 9 closed) |
| `tests/components/welcomeFilmNearing.test.jsx` | 3 of 3 green, unedited |
| `tests/build/aiMediaProvenance.test.js` | 29 of 29 green, `PRESENT_COUNT` 68 unchanged |

### First paint, old beside new

| Figure | Merge (df0a2864f4) | Tip | Held by |
|---|---|---|---|
| render-blocking stylesheet | `index-CgM5Al90.css` 19,742 B | the same file, same name, 19,742 B | `firstPaintNonJs` |
| `dist/index.html` | 7,272 B (the join's; the predecessor's 8,309 was measured on ea155aa2ad) | 7,272 B | `firstPaintNonJs` |
| eager imports | none added | none added | `loadingJourneyLazy`, `vendorPdfLazy` |

No rule reaches `src/index.css`. Nothing rose.

### Built

| Step | Commit | What | Guard (red on the merge, green on the tip, red under a plant, restored to the byte) |
|---|---|---|---|
| 2 THE POINTER TO PRICES | 18407ed11 | "Credit pricing" (`tl('voice.pricingLink')`, the existing key) moved from a ghost button under The voice (`LandingBelowFold.jsx`, desk only) to a text link after the hero's free line (`HomeLanding.jsx`), both widths: the `Button` primitive (a raw `<button>` is barred by `rawButtonBaseline`) stripped to the free line's own ink, size (12) and weight, underlined; it calls `onNavigate('pricing')`, where the closer's "Full pricing" goes. The free line's sentence stays its own text node | new describe in `tests/ui/homeLanding.test.jsx` (desk and phone: one such control, inside the free line and the hero, routing to pricing; none below the fold). Merge: 3 red (the two arms and the re-pointed pin), 34 green. Tip: 83 of 83 across homeLanding, launchLock, landingNarrateRefusal, sellingDoors, copyKeyResolution, rawButtonBaseline, deepCraftKillList, landingFooterMigration. Plant: the hero link's route to `generate`: 2 red; restored, sha256 equal |

Its hover: the sample lightened the link's ink on hover; an inline style cannot, and a rule would go to a sheet. The link keeps the free line's ink and underline on hover (the primitive's hover fill is set transparent). Named, not built.

### THE PIN RE-CAST (ruling 3): old beside new, for the reader seat

| Pin | Guarantee (word for word, unchanged) | Old host and selector | New host and selector |
|---|---|---|---|
| `tests/components/launchLock.libraryHeaderLanding.test.jsx`, the closed describe, arm "LandingBelowFold: See Cartographer is disabled with the pill, and a click does not route" | "The pricing links are information, not purchases, and stay live." `expectLive` unchanged (a BUTTON, its text the label, enabled, no aria-disabled, no pill) | `render(<LandingBelowFold isMobile={false} …/>)`, then `getByText(landing.voice.pricingLink, { selector: 'button' })` | after `cleanup()`, `render(<HomeLanding isMobile={false} signedIn={false} …/>)`, then the same `getByText(landing.voice.pricingLink, { selector: 'button' })` |

The See Cartographer half of that arm is untouched. The pins of the public floor's roster and of the parity of claims are not yet moved (steps 6 and 7).

### Ruling (2): the refusal notices' shared part, counted and left

`src/components/generate/ClerkNote.jsx` (rubric `FS.xs` 11 px at :45, body `FS.sm` 12 px at :52), reached on the landing through `RefusalNotice` from "Forge this exact town", "Narrate" and each "Visit". It is drawn on eleven surfaces (the predecessor's count, table (e) row 4). NOT THIS LANE'S: the shared controls' lane has it. Step 6's figure will be stated with those runs named apart.

### FOR THE OWNER'S VETO (wave 9), old beside new

| Where a visitor sees it | Old | New |
|---|---|---|
| The first screen, desk and phone, after "Free. No account needed to forge your first town." | nothing | "Credit pricing", underlined, goes to Pricing (a NEW row: ruling 7) |
| The voice stop (desk), beside "Narrate" | a "CREDIT PRICING" button | nothing |

### RESUME PLAN

Next: step 3 (plates in hairline frames; `tests/design/deepCraftKillList.test.js` ceilings lowered in the same commit), then 4, 5, 6, then the pictures (alone, sha to the chair at once), then 7, ruling 4, ruling 1, the commons, the proofs. Setup in a fresh container: `npm ci`; `npx vite build`; guards by `VERIFY_DIST=1 sh scripts/gate-tail.sh npx vitest run <file>`. The predecessor's tables (e) and (d) above name every site and pin per step; their line numbers in `LandingBelowFold.jsx` are 8 lower after :598 since step 2.

### STEP 3, NOT STARTED (the seat's context would not carry it): its sites at b721dfb55, for the successor

`grep -n "borderRadius\|boxShadow\|PANEL_BG =" src/components/home/LandingBelowFold.jsx src/components/home/LandingArtifacts.jsx` gives every site. At b721dfb55: `LandingBelowFold.jsx` :80 `PANEL_BG` translucent, :85 `panelStyle` (R.lg, ELEV[1]), :113/:115 waypoint dot (radius.button, ELEV[1]), :123 and :131 waypoint pills (radius.button), :341 gallery tile (`cardStyle` plus ELEV[1]), :350 tile tier tag (R.sm, rgba ground), :468 the tier strip's cards (R.lg, translucent on the dark closer: ruling 5, paper plates as the sample drew them; `tests/components/sellingDoors.test.jsx` reads the closer's mark colour rgb(217, 181, 102) and line text: run it by name before and after, with `tests/components/doorSites.walker.test.js` and its count of sites). `LandingArtifacts.jsx` :114 `cardStyle` (exported; R.lg, ELEV[2]), :131 Chip (R.sm), :229 the tab underline (an inset rule, not a shadow of a plate: keep), :245 and :529 inner rows (R.md), :267 Save chip (R.lg), :341 and :352 voice cards (R.lg, ELEV[1]), :462 the realm clock box (R.lg, ELEV[2]), :473 "Advance time" (step 4 owns its face), :488/:489 map pins (dots on the map), :495/:496 and :504 map labels (R.sm, ELEV[1]), :540 relationship chips (radius.button). Read the sample's `extra.css` section 2 (`git show origin/lane/chair-2026-11-08:docs/chair/2026-12-05/sixteenth/site-look-research/samples/landing/extra.css`) for which of the dots and pins it squared. Edit IN PLACE, one line for one line, so `tests/lint/.prose-numerics-baseline.json`'s pin of `LandingArtifacts.jsx` line 241 holds. Then run `sh scripts/gate-tail.sh npx vitest run tests/design/deepCraftKillList.test.js`: it reports each measured count; lower the ceilings (base borderRadius 82, boxShadow 59, rgbaLiterals 157, tintedCallouts 160, at its :302-308) to the measured counts in the same commit, base, tip and difference said here for the joiner. Guard: a new arm in `tests/ui/homeLanding.test.jsx` (no element of the below-fold outside a button carries a radius or a shadow), red on b721dfb55 first.

SITE-PAGE LANDING 2 STOP step 3 (step 2 built and pushed; steps 3 to 7, the pictures, rulings 4 and 1, the commons and the proofs remain, in the prompt's order)

---

## SITE-PAGE LANDING 3

`git rev-parse HEAD` at seating: 6fbd84e61410103f7d9a9da008f5655a46226c50 (the local checkout was at 6c450fa070 and was fast-forwarded to the lane tip). The seat builds steps 3 to 6, then the pictures (alone), then step 7, ruling 4 (the phone link's tap target), ruling 1 (the film's double fetch), and last the commons through the shared cards if the join holds them. Every run through `sh scripts/gate-tail.sh` or to a file, tests by name.

### The reds that stand on the lane's base and are not this seat's

Run at 6fbd84e61 in a separate worktree (`/home/user/base-tree`): `tests/lint/proseNumerics.test.js` red (rows of `OutputContainer.jsx` and `LivingWorldTab.jsx` moved 160 to 166 and 188 to 190; no landing row), and `tests/build/landingFixtureForgeRoad.test.js` arms (a) and (b) red (the fixture town's forge has 39 keys against the store's 40). Both red identically on the tip; the landing pin of `LandingArtifacts.jsx` line 241 (`{town.pressure}`) holds on the tip.

### Step 3, THE PLATES (built)

What: the journey's panels (the forge and realm text plates) on opaque paper (`CARD` #FFFBF5) in the hairline frame, no radius, no shadow; every artifact card (`cardStyle`, the voice cards, the realm clock box, the inner rows, the save chip, the "Advance time" span) square and without a lift; the chips (`Chip`) and the relationship chips square; the waypoint's road segment a plain rule (hairline on cream, parchment on the dark closer), its dot square, its pills square on paper in the hairline frame with body ink (the gold "Cartographer" pill included); the commons tiles without their lift, the tile's tier tag square; the realm map's labels and tags square, on paper, no lift (the map's own pins stay round dots, their lift gone); the tier strip on the closing painting paper plates in the hairline frame with ink type (name in ink, the badge's segments in the secondary ink, violet and gold kept in their ink tokens `SLATE_DEEP` and `GOLD_TXT`, body in body ink, the founder line in `GOLD_TXT`). The shared `StateBadge` and `Badge` (rounded, no style prop) are no longer used by the landing: `LandingArtifacts.jsx` draws the same words with the same role, name and title as square labels (`StateLabel`, `squareLabel`, at the end of the file so line 241 stays line 241). No shared primitive changed. No word changed.

Guard: new describe in `tests/ui/homeLanding.test.jsx`, two arms (desk: no element of the five stops outside a button carries a radius or a shadow, the map's pins excepted as dots; the tier strip's plates are `rgb(255, 251, 245)` in `1px solid rgb(200, 184, 154)`). On 6fbd84e61: 2 red, 24 green. Tip: green. Plant (`cardStyle` given `borderRadius: 8`): 1 red; restored, sha256 equal (57e8e374bdd6af8e).

Gates by name on the tip (15 files): `landingFixtureForgeRoad`, `landingNarrateRefusal`, `launchLock.libraryHeaderLanding`, `sellingDoors`, `landingClaimsParity`, `deepCraftKillList`, `launchPillHostWrap.walker`, `proseNumerics`, `refusalNoticeCoverage.walker`, `homeLanding`, `landingRealmMapOverlay`, `landingRealmTwins`, `doorSites.walker`, `publicChromeFloor.census`, `landingFooterMigration`: 160 of 163 green, the 3 red being the base's reds above. `doorSites.walker` green before and after (its count of sites unmoved: no door site added or removed).

THE KILL LIST, lowered in the same commit (base, tip, difference, for the joiner):

| Ceiling | Base | Tip | Difference |
|---|---|---|---|
| borderRadius | 82 | 64 | -18 |
| boxShadow | 59 | 48 | -11 |
| rgbaLiterals | 157 | 138 | -19 |
| tintedCallouts | 160 | 158 | -2 |

THE PIN RE-POINTED (for the reader seat; the guarantee word for word unchanged):

| Pin | Guarantee (the test's name, unchanged) | Old | New |
|---|---|---|---|
| `tests/components/sellingDoors.test.jsx`, rows 40/41, arm "doors closed: marks at the waypoint, under the heading and on the closer line; See Cartographer withheld" | the closer line wears one mark, after the sentence that sells the closed things | `expect(line.style.color).toBe('rgb(217, 181, 102)')` (the mark's dark-ground gold, `GOLD_B`, on the translucent dark plate) | `toBe('rgb(92, 70, 27)')` (`GOLD_TXT_PAINTED`, the mark's own light-ground gold: the plate is paper now). The mark is the same two words, at the same place; `withTierMark` passes `ground="light"` |

FOR THE OWNER (step 3): "The cards along the road are square with a thin brown line round them, no soft shadow, and solid paper behind their text. The small tags (Draft, Raw, Narrated, the population, the road's stop names) are square too. The three price cards at the bottom sit on paper with dark type instead of on the dark painting; the 'Under development' words on the Cartographer card are in the darker gold that reads on paper."

First paint, old beside new: step 3 touches only `LandingBelowFold.jsx` and `LandingArtifacts.jsx`, both lazy (below the fold, desk only); measured on the build in the next push's table.

### Step 4, ONE GOLD ACTION A SCREEN (built)

What: the commons' three "Visit" buttons wear the product's plain (secondary) face on the landing; the realm clock's "Advance time" (a decorative span, kept a span) wears the same plain face (`--oc-btn-fill`, `--oc-btn-ink`, `--oc-btn-border`, the pair pinned AA in `contrast.test.js`). `FoundingWorlds.jsx` takes a new prop `face` ('create', the default, leaves /create to the pixel; 'landing' gives the plain face), passed by `LandingBelowFold.jsx`. The gold fill on the desk landing is now on the two "Forge your first settlement" buttons only (the hero's and the closer's).

Guard: new describe in `tests/ui/homeLanding.test.jsx` (the gold fill's texts equal exactly [hero CTA, closer CTA]; the three Visit buttons and "Advance time" on the plain face). On the base: 2 red (gold on "Advance time" and the three Visits). Tip: green. New describe in `tests/components/foundingWorlds.test.jsx`: /create with no prop keeps three gold Visits (a hold, green on the base and the tip); the landing's face gives three plain. Plant (the prop's default set to the landing's face): the /create arm red; restored, sha256 equal (f92c89d16ec1f8bd).

A correction carried in this commit: step 3's square labels were set at 11 px bare, which raised `phoneChromeFloor.census`'s `/home` bare 19 to 20 (a rise, on the landing's own row). Cured here by setting the square label at 14 (`FS['14']`, the desk floor of step 6; the below-fold is desk only): `/home` bare 19 holds. The same census measured `/home` ruled 4 to 2 (the landing stopped drawing `StateBadge` and `Badge`); the row is re-recorded `ruled: 2` (a fall, banked; FOR THE OWNER: old 4, new 2). The census stays red on the base's other rows (`/create`, `/settlements`, `/realm`, `/map`, `/account`, `/gallery`, `/terms`, `/privacy`, said once, not this seat's); its `/home` row is green on the tip.

Gates by name (30 files: every test that names `FoundingWorlds`, step 3's fifteen, `contrast`, `rawButtonBaseline`): 328 of 332 green; the 4 red are the base's (`landingFixtureForgeRoad` (a)(b), `proseNumerics`, `phoneChromeFloor.census` on its other rows).

FOR THE OWNER (step 4): "The three 'Visit' buttons in Towns others have forged are cream with a gold edge, not solid gold, and so is 'Advance time' on the realm's clock; only the two 'Forge your first settlement' buttons are gold."

### Step 5, THE PALE TEXT (built)

What: every note the landing set in `MUTED` (#9C8068, "chrome only", under AA on paper) on the cards' paper now takes the house's secondary ink, `var(--oc-ink-secondary)` (#6B5340, pinned 5.97:1 on parchment-100 by `contrast.test.js`): in `LandingArtifacts.jsx` the ten sites (the provenance tag, the dossier's quiet tab, "+N more", the save and deterministic notes, the chapter's season, the derived line, the clock's label, the timeline's lead and weeks) through one constant `NOTE_INK` (set in place of four comment lines, so line 241 stays line 241); in `LandingBelowFold.jsx` the commons tile's votes; in `FoundingWorlds.jsx`, on the landing's face only, the tier-and-terrain line and the tags (/create keeps `MUTED`). `SECOND` (ink-800, darker) is not touched.

Guard: new describe in `tests/ui/homeLanding.test.jsx` (no element of the five stops is coloured #9C8068; the derived line is the secondary ink). On 6fbd84e61: red. Tip: green. Plant (`FoundingWorlds`' landing note ink back to `MUTED`): 1 red; restored, sha256 equal (6c31b75034d94d2a).

FOR THE OWNER (step 5): "The small grey notes in the cards are a darker brown, easier to read."

### Step 6, NOTHING UNDER 14 PX AT A DESK (built)

What: at desk width every text of the landing's own is 14 px or more. The hero (desk only; the phone keeps 12 for the free line and 13 for its buttons): the free line 12 to 14 (the "Credit pricing" link inherits it), the two hero buttons 13 to 14, the scroll cue 11 to 14. The below-fold (desk only): every `FS.xs` (11), `FS.sm` (12), `FS.md` (13) and `FS['12.5']` of `LandingBelowFold.jsx` (13 sites) and `LandingArtifacts.jsx` (19 sites, in place) set to `FS['14']`, and its own buttons ("Forge this exact town", "Narrate", each tile's "Open", the closer's "Forge your first settlement") given `fontSize: 14` through the primitive's `style`. `FoundingWorlds.jsx` on the landing's face only: its lead, the towns' names, the tier line, the teaser, the tags and the Visit buttons at 14 (the census-visible `chromeFontSize`/`proseFontSize` calls kept as they are, the landing's size spread after them, so `publicChromeFloor`'s roster stays chrome 2, prose 1). LEFT AT THEIR SIZE: the waypoint's door mark wrapper (12, the doors' own face; the mark on the Cartographer line inherits its line's 14); the refusal notices' shared part (`ClerkNote`, ruling 2: not this lane's; not drawn at rest); "See Cartographer" and its pill (withheld while the Realm's door is closed; a selling control). `HomeLanding.jsx` no longer imports `useIsMobile` or `chromeFontSize` (its one use was the desk-only cue).

Guard: new describe in `tests/ui/homeLanding.test.jsx`: desk, every inline size on the landing at 14 or more (a door's mark wrapper excepted); phone, the first screen none under 12 and the free line still 12 (a hold). On 6fbd84e61: the desk arm red (87 sizes under 14), the phone arm green. Tip: green. Plant (the free line's desk size back to 12): 1 red; restored, sha256 equal (97eab43710ae2c17).

CENSUS: `phoneChromeFloor.census` `/home` floored 8 to 7 (the cue), re-recorded (a fall, banked; FOR THE OWNER: old 8, new 7); `/home` bare 19 holds; ruled 2 (step 4's) holds. `publicChromeFloor.census` roster for `FoundingWorlds.jsx` unchanged (chrome 2, prose 1): green.

Gates by name (38 files: step 4's thirty, every test that names `HomeLanding`, `phoneChromeFloor.census`): green but the base's reds (`landingFixtureForgeRoad` (a)(b), `proseNumerics`, `phoneChromeFloor.census` on its other rows).

FOR THE OWNER (step 6): "All the small print along the road (labels, tags, the grey notes, the buttons) is a size larger at a desk; nothing is tiny any more. On a phone the first screen is as it was."

### PICTURES (pushed alone): abb236f2aedb9fc3b6b5f24caf118faf965b46ea

`pictures/`, 14 pairs and a README: 1440 the first screen and each stop, 390 the first screen, today (6fbd84e61) beside rebuilt (97eef4096); the accepted sample 6 mounted on the lane before step 2 (df0a2864f, the DOM its edits were written for) beside the build. The sha was sent to the chair at once.

First paint after steps 3 to 6, old (6fbd84e61) beside new (97eef4096): `dist/index.html` 7,272 B and 7,272 B (the same bytes but the hashes); the render-blocking stylesheet `index-CgM5Al90.css` 19,742 B, the same file; the entry chunk 490,216 B to 490,180 B (fell 36); no eager import added. The lazy `HomeLanding` chunk 10,842 B to 10,803 B (fell).

### Step 7, A HEADING'S SENTENCES EACH ON ITS OWN LINE (built)

What: the Forge and Realm headings set each sentence as its own block with `text-wrap: balance`; the closing heading breaks once after its first sentence (its sentences each fit a line; its text nodes stay, so the many tests that find it by its text are unmoved). The text of each heading is the copy key's, to the character (the first part keeps its trailing space). Measured in Chromium at 1440 on the build: Forge "Pick a size and forge. / Eighteen dials when / you want them." (today: ".../ Eighteen dials when you / want them."), Realm "Make it canon. / Then let the world / happen to it." (today: "Make it canon. Then let the / world happen to it."), closer "The world holds together. / Yours can too." (today one line). Voice and Commons unchanged. Also: the "Advance time" comment's long dash (step 4's rewrite) replaced by a colon.

Guard: new describe in `tests/ui/homeLanding.test.jsx` (each of the three headings reads as its key, breaks once after its first sentence; Voice and Commons do not break). At 97eef4096: red. Tip: green. Plant (`sentenceLines` returning the text whole): 1 red; restored, sha256 equal (de836b040c9b5740, the file before the blocks variant).

PINS RE-POINTED (for the reader seat; each guarantee word for word unchanged):

| Pin | Guarantee (unchanged) | Old | New |
|---|---|---|---|
| `tests/copy/landingClaimsParity.test.js`, arm "the anon size ceiling is actually RENDERED in §01 Forge", its first ANCHOR | the arm's first ANCHOR message, unchanged ("§01 Forge did not render", the arm below would be vacuous) | `expect(html).toContain(landing.forge.h2)` | `expect(html.replace(/<[^>]+>/g, '')).toContain(landing.forge.h2)` (the heading read as text; its two blocks are tags) |
| `tests/ui/homeLanding.test.jsx`, "all five section headings render from the copy registry" | the five headings render from the registry | `screen.findByText(h2)` | `screen.findByRole('heading', { name: h2 })` (a heading whose sentences are blocks has no single text node) |

### THE REALM'S SECOND PARAGRAPH, BY CUTTING ONLY (built; the sixteenth chair's order 6 on sample 6)

What: `realm.body2` (`src/copy/landing.js`) from 83 words to the ruled 61, by two cuts and nothing else: ", its patron creed after a long contest of devotion" and ", and soon the split between the faiths ended, leaving its sectarian memory behind". Now: "Then advance time. In its first week Cnocby turned to the faith of Vael; by week three the village had gone onto a war footing; then Étaín Sullivan set out to shield their people; and by week twelve crime had taken hold of its streets. Every one of those is a record the engine wrote, and every one carries its cause." The card beside it prints all six beats.

Guard: new describe in `tests/ui/homeLanding.test.jsx` (the key and the rendered paragraph are the ruled text, 61 words). On the base: red. Tip: green. Plant (the first clause restored): 1 red; restored, sha256 equal (a9efe32602b2f670).

PIN RE-CAST (for the reader seat and FOR THE OWNER'S SIGNING): `tests/copy/landingProseGrounding.test.js`, "the realm body narrates the advance timeline the fixture carries": the pair `['the split between the faiths', 'the split between the faiths']` is retired with the words that narrated it (a comment names the order); the other four pairs, and the arm's guarantee that every beat the paragraph narrates is one the fixture carries, are unchanged. Old: five beats narrated. New: four.

FOR THE OWNER'S VETO (words): the Realm's second paragraph, old (83 words) beside new (61 words), above. Gates: the twelve tests that import `copy/landing` by name, green but `docCounts` (the base's red, ARCHITECTURE.md's migration count).

### RULING 4, THE PHONE LINK'S TAP TARGET (built)

What: on a phone, "Credit pricing" beside the free line takes `padding: 14px 0` and `margin: -14px 0` (a button is laid out as an inline block, so the padding is taken back by an equal negative margin). Measured in Chromium at 390 on the build: the link's box 16 px tall today, 44 px now; the free line's box 16 px and its top 563 px, today and now (nothing moved); its type unchanged (12 px, inherited). The desk link is as step 2 built it.

Guard: new describe in `tests/ui/homeLanding.test.jsx` (phone: 14 px padding above and below with the equal negative margin, inline, size inherited; desk: no padding, a hold). At 97eef4096: the phone arm red. Tip: green.

### THE LINK'S HOVER (NOT BUILT, as the prompt allows)

The landing loads no stylesheet of its own after first paint: its two lazy chunks (`HomeLanding`, `LandingBelowFold`) reference only the blocking `index-*.css`; the only other sheets in the build belong to other surfaces (`FloatingAffordances`, the legal pages). A hover rule can live in neither the blocking stylesheet nor index.html. Left: the underline is the link's sign.

### First paint at the tip (old 6fbd84e61 beside new, measured on the build of the tip's tree)

`dist/index.html` 7,272 B = 7,272 B (the same bytes but the hashes); the render-blocking stylesheet `index-CgM5Al90.css` 19,742 B, the same file; the entry chunk 490,216 B to 490,180 B; the lazy `HomeLanding` chunk 10,842 B to 10,717 B; `LandingBelowFold` 28,430 B to 28,331 B. Nothing rose.

### FOR THE OWNER'S SIGNING (this seat; nothing signed by it)

The pins re-pointed above (`sellingDoors` closer mark colour; `landingClaimsParity` anchor read as text; `homeLanding` headings by role; `landingProseGrounding` pair retired), and the census rows re-recorded on a fall (`phoneChromeFloor` `/home` ruled 4 to 2, floored 8 to 7). No figure rose.

### RESUME PLAN (a successor starts here)

Built and pushed: steps 3, 4, 5, 6, the pictures, step 7, the Realm's cut, ruling 4. NOT STARTED (this seat's context would not carry it): RULING 1, THE FILM'S DOUBLE FETCH (its cause measured first with `tools/netMeasure.mjs --walk` on a base build beside the tip; a commit of its own; each leg starting no later than today; no new observer; `welcomeFilmNearing`, `loadingJourneyLazy`, `firstPaintNonJs` by name with `VERIFY_DIST=1`; the scroll proof read as a share of dropped frames on the worst of three runs, base beside tip, the counts beside each share). Then LAST the commons' three "Visit" actions through the shared cards, ONLY IF the join holds them (`lane/site-page-create-first-2026-12-08`); not checked by this seat. Then BEFORE YOU CLOSE: merge the join, the recipe's step 9, the gates again. Setup: `npm ci`; builds with `npx vite build --outDir <dir>` outside the tree; `vite preview --outDir <dir> --port <n>`; the picture script this seat used is not in the tree (Playwright, pairs composed by a page screenshot).

SITE-PAGE LANDING STOP ruling 1, the film (steps 3 to 7, the Realm's cut and ruling 4 built; the film, the commons and the close remain)


## SITE-PAGE LANDING 4

`git rev-parse HEAD` at seating: 6cea367ed45bdba090983d1c058969fb697ce3be (the local checkout was at 6c450fa070 and was fast-forwarded to the lane tip). The seat builds: the three pictures (first, alone), ruling 1 (the film's double fetch: measured first, then the cure in a commit of its own), the commons' cards only if the join holds them, the proofs and the close. Every run through `sh scripts/gate-tail.sh` or to a file, tests by name.

### PICTURES (pushed alone): fbf3e2eca054d9fb4147033a7a2748e754796543

`pictures/` 15 (the Forge), 16 (the Realm), 17 (the closer), at 1440 by 900, today (6fbd84e61) beside rebuilt (6cea367ed: step 7's headings and the Realm's 61 words). They replace 02, 04 and 06 (which stand in abb236f2a), so the folder holds 14 pictures and its README (the sampled start file's sixteen). Each under 200 KB (175,543; 185,562; 173,966 B), JPEG 70. Taken by `tools/pictures.mjs` (in this folder, Playwright with the pre-installed Chromium). The sha was sent to the chair at once.

### RULING 1, THE FILM'S DOUBLE FETCH: THE MEASURE (before any change)

How: `tools/netMeasure.mjs` (this folder; it always walks the page by real screens, 1,500 ms at each) on two production builds served by `vite preview`, signed out, 1440, a cold context, requests off localhost 0: today (the lane at 6fbd84e61, port 4181) and the tip (6cea367ed, port 4182). The film's code is the same file in both (the lane has not touched `JourneyFilm.jsx` or `WelcomeJourneyBackdrop.jsx`).

| Leg (file bytes) | Today: requests / KB fetched | Tip: requests / KB fetched |
|---|---|---|
| 1 (6,387 KB) | 3 / 4,208 | 5 / 4,787 |
| 2 (6,100 KB) | 6 / 11,953 | 6 / 9,923 |
| 3 (7,458 KB) | 6 / 14,004 | 7 / 17,364 |
| 4 (7,266 KB) | 6 / 16,856 | 6 / 14,538 |
| 5 (7,016 KB) | 6 / 12,641 | 6 / 13,928 |
| 6 (6,902 KB) | 6 / 13,085 | 6 / 13,597 |
| the walk | 33 / 72,746 KB for 41,128 KB of files | 36 / 74,137 KB |

THE CAUSE (CONFIRMED by the requests' ranges, screen by screen): when leg N becomes current, `JourneyFilmView` mounts a NEW `<video key="leg-N">` for it, while the hidden `<video key="prefetch-N">` that had already fetched leg N (as the next leg) is unmounted; the media cache is the element's, so each of legs 2 to 6 is fetched twice, once by each element (each pair: an open `bytes=0-` cancelled, the tail's `moov` read, then the body). Leg 1 is never prefetched, so it is fetched once. Before any scroll: nothing (both builds). The second fetch is there on a production build: the cure is built.

### RULING 1, THE CURE (built, a commit of its own)

What: `JourneyFilmView` (`src/components/loadingJourney/JourneyFilm.jsx`) takes a new prop `keepNextLeg` (default false). When true, the current leg and the next are rendered as ONE keyed list in leg order (`key="leg-N"` for both), so the element that prefetched leg N+1 is the same element that plays it when the visitor scrolls into it; its bytes are kept. Readiness is held per mounted leg (a leg that leaves the window loses its entry in the same render), so the kept element arrives ready and fades in by `legT` as before. `WelcomeJourneyBackdrop.jsx` passes `keepNextLeg`. Left false, the clock driver's film (generation and realm loading, `PipelineReveal`) renders the old two elements exactly: the shared view is kept apart for this page, not changed under the other. No new observer; the arming on the first scroll is unchanged; the next leg's element mounts at the moment it does today.

Measured on the build of the cure (`netMeasure.mjs`, the same walk, port 4183), old (the tip 6cea367ed) beside new:

| Figure | Old | New |
|---|---|---|
| film requests over the walk | 36 | 18 (3 a leg: the open request, the tail's index, the body) |
| film KB fetched over the walk | 74,137 | 39,167 (files: 41,128) |
| each leg, KB fetched (files 6,387 / 6,100 / 7,458 / 7,266 / 7,016 / 6,902) | 4,787 / 9,923 / 17,364 / 14,538 / 13,928 / 13,597 | 6,739 / 5,704 / 7,333 / 6,915 / 6,768 / 5,709 |
| the screen at which each leg's first request starts (legs 1 to 6) | 2, 2, 3, 5, 6, 8 | 2, 2, 3, 5, 6, 8 (no leg later) |
| film before any scroll | none | none |

(Leg 1 at 6,739 KB is its file and the open request's cancelled head; no leg is fetched twice.)

FIRST PAINT, old beside new (the build of the tip beside the build of the cure): `dist/index.html` 7,272 B = 7,272 B; the render-blocking stylesheet `index-CgM5Al90.css` 19,742 B, the same file; the entry chunk 490,180 B = 490,180 B; no eager import (`JourneyFilm` stays reachable only through `LandingBelowFold`'s and `PipelineReveal`'s dynamic imports). The lazy `JourneyFilm` chunk 2,520 B to 3,146 B (it is fetched below the fold at desk width, after first paint, and by the generation's loading film); `LandingBelowFold` 28,331 to 28,346 B.

Guard: new file `tests/components/welcomeFilmOnce.test.jsx`, two arms: (a) on the Welcome backdrop (six leg spacers, the scroll driven into leg 1 then leg 2) the element that prefetched leg 2 is the element that plays it, full size, and the mounted legs are [1, 2] then [2, 3]; (b) a hold: `JourneyFilmView` without the prop mounts a fresh element for leg 2 (the generation's film as it was). On 6fbd84e61: (a) red ("leg 2 was mounted afresh"), (b) green. Tip: green. Plant (`keepNextLeg={false}` on the backdrop): (a) red; restored, sha256 equal (bb79460ab78df965).

Gates by name, `VERIFY_DIST=1` on the cure's build: `welcomeFilmNearing`, `loadingJourneyLazy`, `firstPaintNonJs`, `welcomeFilmOnce`, `loadingJourneyFilm`, `welcomeJourney`, `pipelineRevealSteps`, `sellingDoors`, `flags`: 9 files, 67 of 67 green. eslint on the three files: clean.

FOR THE OWNER (ruling 1): "Nothing you can see changes. Scrolling the landing at a desk now downloads the background film once: about 39 MB for the whole walk instead of about 74 MB, and each part of it starts at the same point of the page as before. On a phone nothing is downloaded, as before."

### THE COMMONS' CARDS: NOT HELD

`git fetch origin lane/fourth-join-2026-12-06` at 1c63d4508ca227acec7b22b364034687c0aba832: `src/components/generate/FoundingWorldsCards.jsx` is not in its tree. The commons are left as they are (step 4's plain Visits, step 5's ink, step 6's sizes).

### THE SCROLL PROOF, AS RE-RULED (the chair, 2026-12-08 22:42 UTC; this wording replaces every earlier one in this file, the resume plans above included)

It answers one question: does the rebuilt page paint a scrolled frame slower than a page already accepted? ONE SITTING, the page and its reference run turn about, at least three runs each. THE REFERENCE: the page's own base where the base page is at least two screens long (the landing at a desk is: so the base build beside the tip at 1440; at 390 the landing is its first screen alone, so there /terms and /pricing as they stand in the tree, the worse of the two). Three readings, each written with its counts and frames beside it: (i) RASTER TIME A FRAME: the page's, on its worst run, no more than a quarter above the reference's. (ii) THE REST OF A PASS: among the frames after the fourth of each pass, the page's share of dropped frames on its worst run no more than twice its base's on its worst run (against /terms and /pricing: no more than the worse of them); a worst run of no more than one dropped frame passes whatever the reference read. (iii) THE START OF A PASS: among the first four frames of each pass, the page drops no more a pass on its middle run than the reference on its middle run. A reading that fails is a finding: one fresh sitting of ten runs of every row and the figures to the chair; it holds the close, not the building. The tool's counting is not changed; to name each dropped frame by pass and place, a copy of the tool goes in this folder's `tools/`.

### RESUME PLAN (a successor starts here)

Built and pushed by this seat: the three pictures (fbf3e2eca), ruling 1 measured (4492c61cd) and cured (af0fc293a). The commons: not held (above). LEFT, unit 4, THE PROOFS AND THE CLOSE, in this order (this seat's context would not carry it, so it was not started):
1. Merge the join: `git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit FETCH_HEAD` (1c63d4508 when this seat looked; say the sha merged). Then the recipe's step 9 on the merge (site-ground STATE, "HOW A PAGE TAKES THE GROUND"): the lists of outlines and of grounds are shared lines, keep every lane's entries, run the generator and its check again. Then the gates again by name: SITE-PAGE LANDING 3's 38 files (steps 3 to 6), the twelve that import `copy/landing`, ruling 1's nine (`VERIFY_DIST=1`), `contrast`, `pageClashCensus.walker`, `doorSites.walker` (its count of sites said). The base's reds named in LANDING 3 are not this lane's; say whether the merge cures or keeps them.
2. Kill list: `tests/design/deepCraftKillList.test.js` read on the merge; a ceiling that falls is banked old beside new; one that would rise is a STOP.
3. The proof tool (the start file's step 8): the base (ea155aa2a, the lane's seating) beside the tip, on the landing (printed text equal, word count equal, signed out and signed in) and on the fixed set (every other page equal to the pixel at 1440 and 390).
4. The scroll proof, as re-ruled above: 1440 the base build beside the tip, turn about, three runs each at least; 390 the landing beside /terms and /pricing.
5. The pictures out in a commit of their own (`git rm -r` this folder's `pictures/`; `tools/pictures.mjs` stays).
6. STATE's first line `SITE-PAGE LANDING BUILT <sha>`; one last section for the owner: every veto row old beside new with its wave (wave 9: the free line's "Credit pricing" moved (LANDING 2), the Realm's second paragraph 83 to 61 words (LANDING 3), and LANDING 2's wave-9 table) and every figure that moved, old beside new (the kill list's four ceilings of step 3; `phoneChromeFloor` `/home` ruled 4 to 2 and floored 8 to 7; the entry chunk 490,216 to 490,180 B; the film 74,137 to 39,167 KB over the walk; the lazy chunks of LANDING 3 and of ruling 1).
Setup in a fresh container: `npm ci`; builds with `npx vite build --outDir <dir>` outside the tree (a worktree at the base with `node_modules` linked); `npx vite preview --outDir <dir> --port <n> --strictPort`; the measures with this folder's `tools/netMeasure.mjs`, `tools/pageMeasure.mjs`, `tools/pictures.mjs`.

SITE-PAGE LANDING STOP unit 4, the proofs and the close (the pictures and ruling 1 built; the commons not held; the join's merge, step 9, the proofs and the close remain)

## SITE-PAGE LANDING 5

`git rev-parse HEAD` at seating: 6c450fa07006ef2830e8fb83f7dd19c46dde8eec (the local checkout); fast-forwarded to the lane tip 0182f562573501a18e1dda316711e59b8f3c6a5c. The seat's unit: unit 4 of the plan above (the join merged, the gates, the proofs, the pictures out, the close). It builds nothing of the page.

### 1. THE JOIN MERGED: 36da4bddd50fa3510a248b78cf6b2f819630c07f

`lane/fourth-join-2026-12-06` at 36da4bddd (its tip when fetched, 23:25 UTC), merged as 244f26494. One conflict: `tests/design/deepCraftKillList.test.js`, borderRadius, lowered from the same 82 by two lanes (the Guide 82 to 77, the landing 82 to 64). The merged tree measures 59 (82 - 5 - 18): banked 59 in the merge commit (step 2 below). Nothing else conflicted; the join touches neither `JourneyFilm.jsx` nor `WelcomeJourneyBackdrop.jsx` (its diff against the lane names neither), so ruling 1's measures stand as taken and are not re-measured.

Step 9 (site ground, HOW A PAGE TAKES THE GROUND): the landing lane adds no name to `WASH_NAMES` and no row to `VIEW_GROUNDS`; the merge holds the join's six names (terms, privacy, first-hundred, about, roadmap, guide). `node scripts/generate-wash-outlines.mjs` wrote the six files byte-equal (no diff); `--check`: "OK: 6 outline(s) are the generator's own".

GATES ON THE MERGE (one run, `VERIFY_DIST=1` on a `npx vite build` of the merge, through `sh scripts/gate-tail.sh`): 55 files by name (every test that names `FoundingWorlds`, `HomeLanding` or `copy/landing`; LANDING 3's step-3 fifteen; `contrast`, `rawButtonBaseline`, `phoneChromeFloor.census`, `pageClashCensus.walker`; ruling 1's nine; the recipe's step 7: `viewGrounds`, `pageBackgrounds`, `washOutlines`, `washWrapper`, `siteGrammarSheet`): 685 of 694 green, 9 red in 5 files. Each red run again on the join's own tip (a worktree at 36da4bddd, its own build):

| Red on the merge | On the join's tip | Whose |
|---|---|---|
| `vendorPdfLazy` 4 arms (first paint 1,222,147 B against 1,175,492; gzip 390,978; br 327,653; the engine chunk 939,443 against 909,928) | the same 4 (1,222,183; 390,997; 327,804; 939,443) | the join's (the merge is 36 B smaller) |
| `docCounts` (ARCHITECTURE.md's migration count) | red | the base's (LANDING 3) |
| `proseNumerics` (the committed baseline) | red | the base's (LANDING 3) |
| `sovereigntyLightingContract.walker` (the estate's file count 4,183 against 3,996) | red (4,182) | the join's (the merge adds one file: ruling 1's guard) |
| `phoneChromeFloor.census`, "each surface matches its registry row" | red | the base's (rows awaiting the owner's signing) |
| `phoneChromeFloor.census`, "the walk is live": sub-floor sizes judged 1,985 against its floor of 2,000 | GREEN (2,005) | THE MERGE'S: the lane's tip read 2,000 (green, at the floor), the join 2,005; the two lanes' removals of sub-floor sizes together fall under the floor. The floor's comment reads "never relaxed to admit a budget"; this seat does not move it. TO THE CHAIR for a ruling. |

Cured by the merge: `landingFixtureForgeRoad` (a) and (b) GREEN (the script's birth equals the store's forge, under the tree's dials and with every law lit; LANDING 3's red of 39 keys against 40 is gone). `doorSites.walker` green, its sites 47 (customContent 11, guide 15, selling 10, works 11), equal on the lane's tip, the join and the merge. `pageClashCensus.walker` 4 of 4 green. `e2e/pinned-footer.spec.js`: not run (the join's red, the ground lane's; ruling A).

### 2. THE KILL LIST ON THE MERGE

`tests/design/deepCraftKillList.test.js` 4 of 4 green on the merge. borderRadius FELL and is banked old beside new: lane 64, join 77, merge measured 59, ceiling 59. boxShadow 48, rgbaLiterals 138, tintedCallouts 158: the lane's figures, measured equal on the merge (the join's 59, 157, 160 were the base's). No ceiling rose.

### 3. THE PROOF TOOL (the rebuild guard's `proofPages.mjs`, unchanged), two comparisons

The tool's list holds the landing signed out only; for SIGNED IN a scratch row was added in a scratch worktree's copy of `pages.mjs` (`landing-member`: `/home`, `who: 'free'`), never committed. Builds by the tool's `build`; pictures by `take --chromium /opt/pw-browsers/chromium`; `--only landing,landing-member` and `--fixed`.

(a) THE PLAN'S PAIR, the lane's base ea155aa2a beside the tip c5f8eef03: every page differs, the fixed set too (create, compendium-entry, public-frame, pricing: 1,828 px each, the footer's words "© 2026 SettlementForge · Simulated, not AI-generated." now "© 2026 SettlementForge. Simulated from constraints."; terms: its height 4,548 to 4,102 at 1440). Those are the JOIN'S changes (its footer and the legal pages' ground), not the lane's: the base predates the join. So:

(b) THE LANE ALONE, the join's tip 36da4bddd beside the merge c5f8eef03:

| Page @ width | Pixels changed | Text | Page words join to merge | Shell words |
|---|---|---|---|---|
| create, compendium-entry, public-frame, pricing, terms @ 1440 and @ 390 (the fixed set, 10) | 0 each | equal each | equal (169, 1,013, 303, 754, 1,062) | equal (13 at 1440, 18 at 390) |
| landing @ 1440, signed out | 4,605,366 (34.3%; height 9,074 to 9,312) | -6 +8 lines | 1,080 to 1,058 | 13 = 13 |
| landing @ 390, signed out | 2,309 (0.5%) | -1 +1 | 48 to 50 | 18 = 18 |
| landing @ 1440, signed in | 4,605,341 (34.3%; same heights) | -6 +8 | 1,079 to 1,057 | 12 = 12 |
| landing @ 390, signed in | 2,309 (0.5%; the masked name moved 210 px, the tool's mask) | -1 +1 | 47 to 49 | 17 = 17 |

THE LANDING'S TEXT DIFF, every line (both signed states alike): the free line gains "Credit pricing" (the hero's link, both widths: +2 words) and the below-fold "CREDIT PRICING" button goes (-2 words at 1440); three headings print their sentences on lines of their own (Forge, Realm, the closer: lines, no word); the Realm's second paragraph 83 to 61 words (-22). Nothing else. So at 1440 1,080 - 22 = 1,058, and at 390 48 + 2 = 50. Every other page of the fixed set: equal to the pixel and the character.

### 4. THE SCROLL PROOF, AS RE-RULED (one sitting, 23:42 to 23:46 UTC)

THE TWO-SCREEN TEST, MEASURED (scrollHeight over innerHeight, `vite preview` of each build, signed out): the base landing at 1440 is 10,694 px over 900, 11.88 screens (the tip 10,932, 12.15): at least two, so THE BASE BUILD BESIDE THE TIP at 1440. The base landing at 390 is 1,125 over 844, 1.33 screens (the tip the same): under two, so at 390 THE TIP'S LANDING BESIDE /terms (5,459 px) AND /pricing (5,857 px) of the tip tree.

THE FILM'S STATE, HELD THE SAME: the film behind the landing held AT ITS STILLS FLOOR in both builds, by refusing every request for a video file (`--hold-film`, a route abort of `.mp4`/`.webm`/`.mov`): no video byte reaches either build, so neither decodes a frame of film; the floor's stills paint as they do for every visitor before a leg arrives. The page itself is the motion page a desk visitor gets (reduced motion was NOT used: it changes the page's own height, 10,694 to 9,074 on the base). Before the first scroll neither build asks for video (ruling 1's measure). Requests refused over a run: base 33, tip 18 (the base's elements ask twice: ruling 1's cause), each refused alike. At 390 no film is mounted (0 refused).

THE TOOL: `tools/scrollPasses.mjs` (this folder), a copy of the site ground's `scrollCost.mjs` whose counting is not changed (CPU slowed four times, 30 px a frame by requestAnimationFrame, three passes a run, a frame over 25 ms dropped, raster tasks from the trace); it keeps each interval with its pass and place, and adds `--hold-film`. Builds: `npx vite build --outDir` of ea155aa2a (port 4181) and of c5f8eef03 (port 4182). Order: base, tip, base, tip, base, tip at 1440; then landing, /terms, /pricing three times about at 390.

| Run | Frames | Dropped (places by pass, 0-based) | Raster ms / a frame | After the 4th: dropped / frames | First four: drops a pass |
|---|---|---|---|---|---|
| base 1 @1440 | 984 | 5 ([3,4] [1,75] [1]) | 1.030 | 2 / 972 (0.21%) | 1.00 |
| tip 1 @1440 | 1,008 | 3 ([3,4] [1] []) | 0.944 | 1 / 996 (0.10%) | 0.67 |
| base 2 @1440 | 984 | 4 ([3,16] [1,2] []) | 1.049 | 1 / 972 (0.10%) | 1.00 |
| tip 2 @1440 | 1,008 | 6 ([3,4,16,17] [2] [4]) | 1.026 | 4 / 996 (0.40%) | 0.67 |
| base 3 @1440 | 984 | 5 ([3,4,132] [] [170,172]) | 1.101 | 4 / 972 (0.41%) | 0.33 |
| tip 3 @1440 | 1,008 | 5 ([3,5,23] [1] [1]) | 0.965 | 2 / 996 (0.20%) | 1.00 |
| landing 1 @390 | 33 | 0 | 3.199 | 0 / 21 | 0 |
| terms 1 @390 | 465 | 0 | 1.387 | 0 / 453 | 0 |
| pricing 1 @390 | 507 | 0 | 4.388 | 0 / 495 | 0 |
| landing 2 @390 | 33 | 0 | 2.889 | 0 / 21 | 0 |
| terms 2 @390 | 465 | 1 ([] [1] []) | 1.545 | 0 / 453 | 0.33 |
| pricing 2 @390 | 507 | 2 ([3] [] [16]) | 5.084 | 1 / 495 (0.20%) | 0.33 |
| landing 3 @390 | 33 | 0 | 2.279 | 0 / 21 | 0 |
| terms 3 @390 | 465 | 2 ([16] [1] []) | 1.356 | 1 / 453 (0.22%) | 0.33 |
| pricing 3 @390 | 507 | 1 ([99] [] []) | 4.377 | 1 / 495 (0.20%) | 0 |

THE THREE READINGS:

| Reading | 1440: tip against the base | 390: the landing against /terms and /pricing (the worse) | Verdict |
|---|---|---|---|
| (i) raster a frame, worst run, no more than a quarter above the reference's | tip worst 1.026 against base worst 1.101 (the bar 1.376): 0.93 of it | landing worst 3.199 against /pricing's worst 5.084 (the bar 6.355); /terms' worst is 1.545 | PASS both |
| (ii) after the fourth frame, worst run's share, no more than twice the reference's worst | tip worst 0.40% (4 of 996) against base worst 0.41% (4 of 972; the bar 0.82%) | landing worst 0 dropped (passes at one or fewer, whatever the reference) | PASS both |
| (iii) the first four frames, drops a pass, middle run, no more than the reference's middle | tip middle 0.67 against base middle 1.00 | landing middle 0 against /terms' 0.33 and /pricing's 0 | PASS both |

No reading failed: no ten-run sitting was owed. (The landing's raster a frame at 390 is high for a small count: its 33 frames carry the first tiles' paint of a 1.33-screen page.)

### 5. THE PICTURES OUT: 9ad81c362

`git rm -r` of this folder's `pictures/` (15 files: the README and fourteen pictures; the owner has them). `tools/pictures.mjs` stays.

### THE READER'S TABLE (whole): every test whose text a seat of this lane edited

Collected from the lane's own commits (`git log --first-parent --no-merges ea155aa2a..HEAD -- tests e2e`) and the merge's one edit. Every guarantee is word for word unchanged unless the row says RE-CAST.

| Test, arm | Seat, step | Guarantee before | Guarantee after | Old | New |
|---|---|---|---|---|---|
| `tests/components/launchLock.libraryHeaderLanding.test.jsx`, closed describe, "LandingBelowFold: See Cartographer is disabled with the pill, and a click does not route" | LANDING 2, step 2 (RE-CAST, host moved) | "The pricing links are information, not purchases, and stay live." | the same words | `render(<LandingBelowFold isMobile={false} .../>)`, `getByText(landing.voice.pricingLink, { selector: 'button' })` | after `cleanup()`, `render(<HomeLanding isMobile={false} signedIn={false} .../>)`, the same query |
| `tests/components/sellingDoors.test.jsx`, rows 40/41, "doors closed: marks at the waypoint, under the heading and on the closer line; See Cartographer withheld" | LANDING 3, step 3 (re-pointed) | the closer line wears one mark, after the sentence that sells the closed things | the same | `line.style.color` `rgb(217, 181, 102)` (`GOLD_B`, dark ground) | `rgb(92, 70, 27)` (`GOLD_TXT_PAINTED`, the plate is paper) |
| `tests/design/deepCraftKillList.test.js`, the four ceilings | LANDING 3, step 3; LANDING 5, the merge | shrink-only, count equals ceiling | the same | borderRadius 82, boxShadow 59, rgbaLiterals 157, tintedCallouts 160 | 64, 48, 138, 158 (step 3); borderRadius 59 at the merge |
| `tests/components/phoneChromeFloor.census.test.js`, the `/home` registry row | LANDING 3, steps 4 and 6 | "each surface matches its registry row, and an owned surface may only shrink" | the same | `floored: 8, ruled: 4` | `ruled: 2` (step 4: the landing stopped drawing `StateBadge` and `Badge`), `floored: 7` (step 6: the scroll cue set at 14) |
| `tests/copy/landingClaimsParity.test.js`, "the anon size ceiling is actually RENDERED in §01 Forge", first ANCHOR | LANDING 3, step 7 (re-pointed) | "§01 Forge did not render" | the same | `expect(html).toContain(landing.forge.h2)` | `expect(html.replace(/<[^>]+>/g, '')).toContain(landing.forge.h2)` |
| `tests/ui/homeLanding.test.jsx`, "all five section headings render from the copy registry" | LANDING 3, step 7 (re-pointed) | the five headings render from the registry | the same | `screen.findByText(h2)` | `screen.findByRole('heading', { name: h2 })` |
| `tests/copy/landingProseGrounding.test.js`, "the realm body narrates the advance timeline the fixture carries" | LANDING 3, the Realm's cut (RE-CAST, FOR THE OWNER'S SIGNING) | every beat the paragraph narrates is one the fixture carries | the same | five pairs, among them `['the split between the faiths', ...]` | four pairs: that pair retired with its words |
| `tests/ui/homeLanding.test.jsx`, eight new describes (steps 2 to 7, the Realm's 61 words, ruling 4's tap target) | LANDING 2 and 3 (ADDED) | none | each its title | none | red on the base, green at the tip, each planted (their sections above) |
| `tests/components/foundingWorlds.test.jsx`, "FoundingWorlds: the Visit face" (two arms) | LANDING 3, step 4 (ADDED) | none | /create keeps the gold Visit; the landing wears the plain face | none | as LANDING 3 |
| `tests/components/welcomeFilmOnce.test.jsx` (new file, two arms) | LANDING 4, ruling 1 (ADDED) | none | (a) the element that prefetched leg 2 plays it; (b) the hold: without the prop a fresh element | none | (a) red on 6fbd84e61, green at the tip, plant red, sha256 equal on restore |
| `tests/ui/homeLanding.test.jsx`, step 3's describe, arm 1 | LANDING 6, the owner's veto (RE-CAST) | "desk: no element of the road outside a button carries a radius or a shadow" | "desk: no element of the four stops before the closer, outside a button, carries a radius or a shadow" | `STOPS = '#forge, #voice, #realm, #commons, #closer'` | `STOPS = '#forge, #voice, #realm, #commons'`, and the four found |
| `tests/ui/homeLanding.test.jsx`, step 3's describe, arm 2 | LANDING 6, the owner's veto (REPLACED) | "desk: the tier strip on the closing painting sits on paper plates in a hairline frame" | "desk: the closer's tier cards and its marker are the base's drawing" | each plate `rgb(255, 251, 245)` in `1px solid rgb(200, 184, 154)` | the base's literals of table (1): the segment's gradient, the dot's edge, round corner and lift, the pill's ink, ground, edge and round corner; each card's tint, edge and 8 px corner, name, badge and body inks; the mark `rgb(217, 181, 102)` |
| `tests/components/sellingDoors.test.jsx`, rows 40/41, the closer line's mark | LANDING 6 (RETURNS TO THE BASE; the file byte-equal to 6fbd84e61's) | the closer line wears one mark, after the sentence that sells the closed things | the same | `rgb(92, 70, 27)` (light ground), with two lines of comment | `rgb(217, 181, 102)` (`GOLD_B`, dark ground), the comment gone |
| `tests/design/deepCraftKillList.test.js`, three ceilings | LANDING 6 (RAISED by the veto, under the lane's base 82 / 59 / 157 / 160) | shrink-only, count equals ceiling | the same | borderRadius 59, boxShadow 48, rgbaLiterals 138, tintedCallouts 158 | 62, 49, 150, 158 |
| `tests/ui/homeLanding.test.jsx`, step 7's describe, its one arm | LANDING 7, the owner's veto (RE-CAST) | "desk: the Forge, Realm and closing headings break once, after the first sentence, and read as their keys" (three headings; the closer by one `<br>`) | "desk: the Forge and Realm headings break once, after the first sentence, and read as their keys" (two headings, each two sentence blocks; the closer moved to the arm below) | green | green |
| `tests/ui/homeLanding.test.jsx`, "HomeLanding: the closing heading is today's" (new describe, one arm) | LANDING 7, the owner's veto (ADDED) | none | the closer's h2: no `<br>`, no child element, one text node, the copy key's text, no `text-wrap` in its style, 44 px / 600 / 1.15 | RED at e4a6fc22d | green |

THE FILM'S CURE (af0fc293a), for the reader (LANDING 4's figures; the merge touches neither `JourneyFilm.jsx` nor `WelcomeJourneyBackdrop.jsx`, so nothing was re-measured):

| What | Before | After |
|---|---|---|
| What a visitor can tell | nothing (the film looks and starts the same) | nothing; about 39 MB downloaded over the whole walk at a desk instead of about 74 MB; the phone downloads no film, as before |
| Film requests over the walk (1440, signed out, cold) | 33 on the lane at 6fbd84e61 (72,746 KB); 36 on the tip 6cea367ed (74,137 KB) | 18 (39,167 KB; the files 41,128 KB): three a leg, no leg fetched twice |
| KB fetched a leg, legs 1 to 6 (tip, then cure) | 4,787 / 9,923 / 17,364 / 14,538 / 13,928 / 13,597 | 6,739 / 5,704 / 7,333 / 6,915 / 6,768 / 5,709 |
| The screen at which each leg's first request starts | 2, 2, 3, 5, 6, 8 | 2, 2, 3, 5, 6, 8 (no leg later); before any scroll: none, both |
| The guard (`welcomeFilmOnce`, arm a) | RED on the base 6fbd84e61 ("leg 2 was mounted afresh") | GREEN at the tip; PLANT `keepNextLeg={false}` on the backdrop: red; restored, sha256 equal (bb79460ab78df965) |
| Where the old code still runs | | `JourneyFilmView` without `keepNextLeg` (default false): the clock-driven film of the generation and realm loading (`PipelineReveal`), two elements as before; arm (b) holds it |

### FOR THE OWNER: THE LAST SECTION (every veto row and every figure that moved, old beside new)

THE VETO ROWS (all wave 9):

| Where a visitor sees it | Old | New | Seat |
|---|---|---|---|
| The first screen, desk and phone, after "Free. No account needed to forge your first town." | nothing | "Credit pricing", underlined, goes to Pricing (a NEW row: ruling 7) | LANDING 2 |
| The voice stop (desk), beside "Narrate" | a "CREDIT PRICING" button | nothing | LANDING 2 |
| The Realm's second paragraph | 83 words: "Then advance time. In its first week Cnocby turned to the faith of Vael, its patron creed after a long contest of devotion; by week three the village had gone onto a war footing, and soon the split between the faiths ended, leaving its sectarian memory behind; then Étaín Sullivan set out to shield their people; and by week twelve crime had taken hold of its streets. Every one of those is a record the engine wrote, and every one carries its cause." | 61 words: "Then advance time. In its first week Cnocby turned to the faith of Vael; by week three the village had gone onto a war footing; then Étaín Sullivan set out to shield their people; and by week twelve crime had taken hold of its streets. Every one of those is a record the engine wrote, and every one carries its cause." | LANDING 3 |
| The closer (desk), the three tier cards and the "Set out" marker | paper plates on the dark painting, square, in a thin brown line, dark type; a square marker on paper | the closer: paper plates on the dark painting, struck by the owner on 2026-12-09, restored at 23bd62d2d (dark translucent rounded cards with their tinted edges and light type, the mark in its dark-ground gold, the round pill and dot); the type keeps its 14 px | LANDING 6 |
| The closer (desk), its headline "The world holds together. Yours can too." | two lines, one sentence on each (step 7), balanced | ONE line, as today (the base 6fbd84e61), restored at 5abdfd2a6; the closing stop is now today's drawing to the pixel save the five texts that were under 14 px and stand at 14 (the "Set out" pill, the three badges, the three bodies, the gold action "Forge your first settlement", "Full pricing"), and what their growth moves (proved by taking them away: 0 differing pixels) | LANDING 7 |

THE FIGURES THAT MOVED:

| Figure | Old | New |
|---|---|---|
| kill list borderRadius / boxShadow / rgbaLiterals / tintedCallouts | 82 / 59 / 157 / 160 | 64 / 48 / 138 / 158 (step 3); borderRadius 59 on the merge with the Guide's lowering |
| kill list after the owner's veto (LANDING 6) | 59 / 48 / 138 / 158 | 62 / 49 / 150 / 158 (the closer's base drawing back) |
| `phoneChromeFloor` `/home` ruled / floored | 4 / 8 | 2 / 7 |
| the entry chunk (first paint) | 490,216 B | 490,180 B; `index.html` 7,272 B and the blocking stylesheet 19,742 B unmoved |
| the lazy `HomeLanding` chunk / `LandingBelowFold` chunk (LANDING 3) | 10,842 B / 28,430 B | 10,717 B / 28,331 B |
| the lazy `JourneyFilm` chunk / `LandingBelowFold` (ruling 1) | 2,520 B / 28,331 B | 3,146 B / 28,346 B |
| the film over a desk walk | 36 requests, 74,137 KB | 18 requests, 39,167 KB |
| the landing's words at 1440 / at 390 (the proof tool, join beside merge) | 1,080 / 48 | 1,058 / 50 |
| the landing's height at 1440 (the proof tool) | 9,074 px | 9,312 px |
| the scroll proof at 1440, worst run: raster ms a frame; share dropped after the 4th frame | base 1.101; 0.41% | tip 1.026; 0.40% |
| the landing's type sizes at 1440 / at 390, signed out (`pageMeasure.mjs`, the lane's first measure) | 17 / 4 (the base 6fbd84e61) | 13 / 4 (5abdfd2a6) |
| the landing's text colours at 1440 / at 390, signed out (distinct computed `color` of the same runs) | 25 / 5 | 22 / 5 |
| the landing's height at 1440 (the proof tool, 97f421224 beside 5abdfd2a6) | 9,312 px | 9,262 px (the closer's headline on one line) |
| the closer's lowest contrast, text against the ground under it (5th percentile), 1440 | 4.77, "Under development" (the base 6fbd84e61) | 4.74, "Under development" (5abdfd2a6); every text of the closer 4.74 or above |

THE KILL LIST'S CEILING BANKED AT THE MERGE: borderRadius 64 (this lane) and 77 (the join) to 59, the merged tree's count (82 less the Guide's 5 and the landing's 18).

THE PHONE CENSUS'S FLOOR (the chair's ruling, 2026-12-08 23:39 UTC: not moved by this seat, does not hold the close, the owner's figure to sign at the final tree). `phoneChromeFloor.census`, "the walk is live", requires at least 2,000 sub-floor font sizes judged. Measured: the common ancestor of the lane and the join (be48e037e) 2,020; the lane's tip 2,000 (the landing removed 20); the join's tip 2,005 (the join's lanes removed 15); the merge 1,985 (both: 35 removed). Its comment reads "never relaxed to admit a budget"; the count falls because pages rebuilt take their small sizes away, and it can only fall further as more pages are rebuilt.

FOR THE JOINER, one line: from the day this lane is joined, `phoneChromeFloor.census` "the walk is live" is red on the join (1,985 against 2,000), and that floor is the owner's figure, not a lane's.

SITE-PAGE LANDING BUILT 9ad81c362

## SITE-PAGE LANDING 6

`git rev-parse HEAD` at the seat's start: 97f4212242f7ae00ce7c8f7012e398e96833fd33 (the lane's tip). SITE-PAGE LANDING 6, seated 2026-12-09 00:20 UTC.

THE OWNER'S VETO (2026-12-09, about 00:02 UTC, under `06-landing-1440-closer-today-rebuilt.jpg`: "For the following I want the former:"): the closer goes back to today's drawing. "The base" for the closer's drawing is 6fbd84e61 (the lane's last tree before step 3). Inside the closer the type keeps its rebuilt SIZES (step 6), the one gold action (step 4) and every word stay; every fill, edge, corner, shadow and ink is the base's. The four stops before the closer stay as rebuilt.

### 1. THE MEASURE (CONFIRMED, by execution; the whole extent of the work)

Two production builds (`npm run build -- --mode e2e`): the base 6fbd84e61 (worktree `/home/user/base-tree`) and the starting tip 97f421224, each served by `vite preview`, Chromium, 1440 by 900, dsf 1, signed out, every request off localhost refused. The page walked by real screens so the lazy parts mount, then `#closer` brought to the top and every element of it from the road marker to the foot of the tier strip read by `getComputedStyle`: background (colour and image), each border side, border-radius, box-shadow, color, opacity, backdrop-filter (both spellings). Tools: `tools/closerPaint.mjs` (the read) and `tools/closerPaintDiff.mjs` (the compare, by DOM path). 33 elements on the base, 34 on the tip (the one more is step 7's `<br>` in the heading, no paint). The section's own painting differs only by the server's port in its URL (4181 against 4182): not a difference. A border of width 0 takes the element's colour (`currentColor`), so those rows are the colour's and are not repeated. The heading, the gold "Forge a settlement" action and "Full pricing" (below the cards' foot) do not differ. Opacity and backdrop-filter differ nowhere.

17 elements differ, every one in `LandingBelowFold.jsx` (the waypoint's `dark` branch and `TierStrip`/`withTierMark`); nothing of `LandingArtifacts.jsx` is drawn in the closer:

| Element (DOM path under `#closer`) | Property | Base 6fbd84e61 | Starting tip 97f421224 |
|---|---|---|---|
| the marker's road segment (`0/0`) | background | `linear-gradient(rgba(244, 234, 208, 0), rgba(244, 234, 208, 0.55))`, colour transparent | `rgb(244, 234, 208)` (`PARCH_100`), no image |
| the marker's dot (`0/1`) | border, each side | `2px solid rgba(251, 245, 230, 0.9)` | `2px solid rgb(255, 251, 245)` |
| | border-radius | `999px` (`radius.button`) | `0px` |
| | box-shadow | `rgba(27, 20, 8, 0.08) 0px 1px 3px 0px` (`ELEV[1]`) | `none` |
| the marker's pill "Set out" (`0/2/0`) | background | `rgba(0, 0, 0, 0)` (transparent) | `rgb(255, 251, 245)` |
| | border, each side | `1px solid rgba(244, 234, 208, 0.35)` | `1px solid rgb(200, 184, 154)` |
| | border-radius | `999px` | `0px` |
| | color | `rgba(244, 234, 208, 0.85)` | `rgb(74, 59, 34)` |
| the Wanderer card (`2/0`) | background | `rgba(251, 245, 230, 0.08)` | `rgb(255, 251, 245)` |
| | border, each side | `1px solid rgba(244, 234, 208, 0.25)` | `1px solid rgb(200, 184, 154)` |
| | border-radius | `8px` (`R.lg`) | `0px` |
| the Cartographer card (`2/1`) | background | `rgba(251, 245, 230, 0.08)` | `rgb(255, 251, 245)` |
| | border, each side | `1px solid rgba(224, 192, 128, 0.55)` | `1px solid rgb(200, 184, 154)` |
| | border-radius | `8px` | `0px` |
| the Surveyor card (`2/2`) | background | `rgba(123, 79, 207, 0.1)` | `rgb(255, 251, 245)` |
| | border, each side | `1px solid rgba(123, 79, 207, 0.5)` | `1px solid rgb(200, 184, 154)` |
| | border-radius | `8px` | `0px` |
| the three names, "Wanderer", "Cartographer", "Surveyor" | color | `rgb(251, 245, 230)` (`PARCH`) | `rgb(27, 20, 8)` (`INK`) |
| the badge "Free account" | color | `rgba(244, 234, 208, 0.7)` | `rgb(107, 83, 64)` |
| the badge "Premium" | color | `rgb(224, 192, 128)` | `rgb(106, 81, 31)` (`GOLD_TXT`) |
| the badge "AI" | color | `rgb(180, 150, 235)` | `rgb(67, 84, 99)` (`SLATE_DEEP`) |
| the three bodies | color | `rgba(251, 245, 230, 0.85)` | `rgb(74, 59, 34)` (`BODY`) |
| the mark "Under development" (Cartographer's body) | color | `rgb(217, 181, 102)` (dark ground) | `rgb(92, 70, 27)` (light ground) |

The badges' separator " · " is drawn by no public tier (each badge is one segment): not measured, restored with its base value with the rest of the strip's code.

### 2. THE RESTORATION (built; one file of the product: `src/components/home/LandingBelowFold.jsx`)

Every row of table (1) takes the base's value back, by the base's own code where it was the closer's alone:

- THE MARKER. `Waypoint`'s `dark` branch is the closer's alone (no other stop passes `dark`), so the split is in place, no new constant: the road segment `dark ? 'linear-gradient(rgba(244,234,208,0), rgba(244,234,208,0.55))' : BORDER`; the dot `dark ? '2px solid rgba(251,245,230,0.9)' : 2px solid CARD`, and only when `dark` `borderRadius: radius.button, boxShadow: ELEV[1]`; the pill only when `dark` `color rgba(244,234,208,0.85), background transparent, border 1px solid rgba(244,234,208,0.35), borderRadius radius.button`. The light branch (the four stops before) is the rebuilt code to the character. The pill keeps its rebuilt size (`FS['14']`, the base's `FS.xs` 11 px).
- THE TIER CARDS. `TierStrip`'s card, name, badge and body inks are the base's lines (the card's base comment with them); the body keeps its rebuilt `FS['14']` (the base's `FS.md` 13 px), the badge its rebuilt `FS['14']` (the base's `FS.xs`). `withTierMark` gives the mark `ground="dark"` again. `TierStrip` and `withTierMark` serve only the closer: no split needed. `FounderSeatLine` is not drawn (Founder is invitation-only and filtered out): untouched.
- Imports: `radius` (tokens), `R` and `ELEV` (theme) back; `SLATE_DEEP` out (its only reader was the strip). No new word, no new control, no new file in `src`. `LandingArtifacts.jsx` untouched (`cardStyle`, the plates' frame and every label keep their rebuilt values).

THE MEASURE AGAIN on the build of the restored tree (port 4183), base beside it: 1 element "differs", the section's painting by its server's port alone; the one more element is step 7's `<br>`. Every fill, edge, corner, shadow and ink of the closing stop is the base's (CONFIRMED, `closerPaintDiff.mjs`).

GUARDS (each through `sh scripts/gate-tail.sh`; red first on a scratch worktree at the starting tip 97f421224 with the new test files copied in):

| Guard | Starting tip 97f421224 | This tree | Plant (red), restored |
|---|---|---|---|
| (a) `homeLanding`, arm 1 RE-CAST: the four stops before the closer square | green (a narrowing: the four were already square) | green | `panelStyle` given `borderRadius: 8`: red |
| (a) `homeLanding`, arm 2 REPLACED: the closer's tier cards and marker are the base's drawing (the base's literals from table 1) | RED ("linear-gradient(...)" expected, `rgb(244, 234, 208)` received) | green | the dark dot's `borderRadius` dropped: red |
| (b) `sellingDoors` rows 40/41, the closer line's mark | RED (`rgb(217, 181, 102)` expected, `rgb(92, 70, 27)` received) | green | `withTierMark` `ground="light"`: red (and arm 2 red) |

Every plant restored by `cp`; `cmp` equal; sha256 66680aa38964d554 before and after. The old arm 1 (five stops, the closer in them) would be red on this tree by design: the closer is rounded again.

(c) THE KILL LIST, set to the tree's counts in the same commit (the lane's base figures 82 / 59 / 157 / 160; none passed):

| Ceiling | Lane's base | Before (97f421224) | After | Difference |
|---|---|---|---|---|
| borderRadius | 82 | 59 | 62 | +3 (the dot, the pill, the card) |
| boxShadow | 59 | 48 | 49 | +1 (the dot's lift) |
| rgbaLiterals | 157 | 138 | 150 | +12 (segment, dot, pill, the cards' tints, edges and inks) |
| tintedCallouts | 160 | 158 | 158 | 0 |

GATES BY NAME (`sh scripts/gate-tail.sh npx vitest run` the 18 files: step 3's fifteen, `contrast`, `rawButtonBaseline`, `phoneChromeFloor.census`): this tree 258 of 261 green; the starting tip 258 of 261 green; the same 3 reds on both, the lane's standing reds (`phoneChromeFloor.census` "the walk is live" 1,985 against 2,000 and "each surface matches its registry row", `proseNumerics` baseline). The census's moved surfaces are the same 20 lines on both trees (md5 equal), and `/home` is not among them: its row (`floored: 7, ruled: 2`) did not move. `doorSites.walker` green on both. eslint on the four changed files: clean.

### 3. THE PICTURES (pushed alone): 9d2b36f90e87aacf7ac4fd1fe06be6126077b0d6

`pictures/17b-landing-1440-closer-today-restored.jpg` (the base 6fbd84e61 "Today" beside the restored tip "Restored", the closing stop at 1440 by 900, 176,224 B) and `pictures/17c-landing-1440-road-markers.jpg` (the tip's five road markers cropped and set in one row, labelled Forge, Voice, Realm, Commons, Closer: four square on paper, the closer's round on the dark ground). Taken by a scratch script (not committed): the lane's picture method (walked by real screens, each stop brought to the top, off-host requests refused: 0), a white label band above each half.

### 4. THE PROOF

(a) THE PROOF TOOL (`rebuild-guard/tools/proofPages.mjs`, unchanged; run from the scratch worktree at 97f421224 whose `pages.mjs` carries the scratch row `landing-member` (`/home`, `who: 'free'`), never committed), the starting tip 97f421224 beside this tip 9d2b36f90:

| Page @ width | Pixels changed | Text | Page words | Shell words |
|---|---|---|---|---|
| create, compendium-entry, public-frame, pricing, terms @ 1440 and @ 390 (the fixed set, 10) | 0 each | equal | equal (169, 1,013, 303, 754, 1,062) | equal |
| landing @ 1440, signed out | 158,760 (1.184%; height 9,312 both) | equal | 1,058 = 1,058 | 13 = 13 |
| landing @ 1440, signed in | 158,760 (the same) | equal | 1,057 = 1,057 | 12 = 12 |
| landing @ 390, both states | 0 | equal | 50 / 49 equal | 18 / 17 equal |

At 1440 the differing pixels' box is x 380 to 1059, y 8,405 to 9,094; the closing stop `#closer` is x 0 to 1440, y 8,405 to 9,191 (measured on the tip's proof build under the tool's own conditions, height 9,312 equal to the picture's). All 158,760 lie inside the marker's box (y 8,405 to 8,517) and the three cards' boxes (380,8772 to 714,8927; 726,8772 to 1060,8927; 380,8939 to 714,9095); 0 outside them. CONFIRMED.

(b) THE CLOSING STOP ALONE, this tip beside the base 6fbd84e61 at 1440 (an element picture of `#closer` from each build, the tool's conditions: reduced motion, UTC, dsf 1; aligned at the section's top left): 311,441 differing pixels inside the three cards and the marker, 815,451 outside them (the section 718 px tall on the base, 786 on the tip). What each is: every paint value is equal (unit 2's measure, CONFIRMED); inside, the type at its rebuilt size (the body 13 to 14 px, the badges and the pill 11 to 14 px) and the cards 6 px taller and the marker 5 px taller because of it; outside, the heading on two lines (step 7: 51 to 101 px tall) moves the gold action, the strip (311 to 367 px from the section's top) and "Full pricing" 55 to 68 px down, and the section 68 px taller, so its painting (`cover`, centred) is scaled and placed differently under everything. A check with the section pinned at 820 px in both and every ink transparent still left 649,032 differing pixels outside every moved box (the largest channel difference 246 in the top row, 8 to 150 below): the cause of those is NOT isolated (PLAUSIBLE: the fixed header and the corner button over a section scrolled to a different place, and the painting's placement); it is a finding, not chased, and it touches no paint value of the closer.

(c) THE SCROLL PROOF AS RE-RULED (the lane's `tools/scrollPasses.mjs`, `--hold-film`; builds by `vite build --outDir` of the lane's base ea155aa2a (4191) and this tip (4192); 1440 only). Sitting 1, 00:56 to 00:58 UTC, base and tip turn about, three runs each:

| Run | Frames | Dropped (places by pass) | Raster ms a frame | After the 4th | First four: drops a pass |
|---|---|---|---|---|---|
| base 1 | 984 | 2 ([3,4] [] []) | 1.167 | 1 / 972 | 0.33 |
| tip 1 | 1,008 | 2 ([3,4] [] []) | 1.053 | 1 / 996 | 0.33 |
| base 2 | 984 | 3 ([3] [1] [1]) | 1.178 | 0 / 972 | 1.00 |
| tip 2 | 1,008 | 3 ([3,4] [] [1]) | 1.220 | 1 / 996 | 0.67 |
| base 3 | 984 | 2 ([3] [52] []) | 1.242 | 1 / 972 | 0.33 |
| tip 3 | 1,008 | 3 ([3,4] [] [2]) | 1.037 | 1 / 996 | 0.67 |

(i) tip worst 1.220 against base worst 1.242 (bar 1.553): PASS. (ii) tip worst 1 dropped after the fourth (a worst run of one passes): PASS. (iii) the middle run's first-four drops a pass: tip 0.67 against base 0.33: FAIL. So the ruled fresh sitting of ten runs, 00:58 to 01:06 UTC, turn about:

| Runs 1 to 10 | Raster ms a frame | After the 4th (dropped / frames) | First four: drops a pass |
|---|---|---|---|
| base | 1.214, 1.176, 1.211, 1.156, 1.151, 1.177, 1.455, 1.241, 1.388, 1.233 | 0, 0, 0, 0, 1, 1, 1, 1, 0, 1 of 972 | 0.33, 0.67, 0.67, 0.67, 0.67, 0.67, 1.00, 0.33, 0.67, 1.00 |
| tip | 1.061, 1.063, 1.070, 1.106, 1.178, 1.158, 1.111, 1.187, 1.231, 1.145 | 0, 1, 1, 2, 1, 1, 0, 2, 1, 1 of 996 | 0.33, 0.33, 1.00, 0.67, 0.67, 1.00, 1.00, 0.67, 1.00, 1.00 |

Places of the tip's drops: every run's first pass at frame 3, most at 4; frame 324 twice (runs 8, 10), 233 once, 16 once; passes 2 and 3 at frames 1 and 2. Ten-run readings: (i) tip worst 1.231 against base worst 1.455: PASS. (ii) tip worst 2 / 996 (0.20%) against twice the base's worst 1 / 972 (0.21%): PASS, by 0.01 point. (iii) the middle of ten (the 5th and 6th sorted): tip 0.67 and 1.00 against base 0.67 and 0.67: FAIL, by one drop in one run. A FINDING FOR THE CHAIR; it holds the close. What I infer, not measured: the first four frames of a pass are at the page's top (0 to 90 px of scroll), where the closer (y 8,405 at rest) is not painted; LANDING 5's sitting had this lane's tip before the restoration at 0.67 against the base's 1.00 on the same reading. To know whether the restoration bears on it: one sitting of 97f421224 beside this tip.

### RESUME PLAN (a successor starts here)

Built and pushed: units 1 to 4 (23bd62d2d the product; 9d2b36f90 the pictures). The reader's table and FOR THE OWNER: THE LAST SECTION carry this seat's rows (above, in place). The close is held by the scroll proof's reading (iii), as ruled; when the chair rules on it, the close is this line replaced by `SITE-PAGE LANDING BUILT <sha>`. Scratch worktrees (never committed): `/home/user/base-tree` (6fbd84e61), `/home/user/start-tree` (97f421224, its `pages.mjs` carries the scratch row), `/home/user/lane-base` (ea155aa2a).

(Superseded below: the chair added a unit before the close.)

THE CHAIR'S ADDED UNIT (01:06 UTC, 2026-12-09), NOT STARTED: this seat's context line was reached (its own estimate past 110,000), so it closes as the chair allows. Found in picture 17b: the restored closer's headline stands on TWO lines at 1440 ("The world holds together." / "Yours can too."); the base's and the vetoed picture's stand on ONE. The break is the DOM's, not paint (unit 1 measured paint only): `src/components/home/LandingBelowFold.jsx:717` renders `{sentenceLines(tl('closer.h2'))}` where the base 6fbd84e61 renders `{tl('closer.h2')}` (step 7, 2eaf1e952). THE GUARANTEE (the chair's): the closer's boxes and paint equal the base's at 1440 and at 390, save only where a text that was under 14 px now stands at 14 px and what that text's own growth moves; the closer's h2 renders as the base's, content and style (one line at 1440, the base's own wrap at 390); the Forge's and the Realm's headings keep step 7. Note: the h2's style also carries step 7's `...BALANCED` (`textWrap: 'balance'`), which the base's h2 has not: that is "style" and goes back with the break unless the chair rules otherwise.

FOR THE SUCCESSOR, in order: (a) measure first every BOX of `#closer` (position and size), base 6fbd84e61 beside the tip, at 1440 and at 390 (extend `tools/closerPaint.mjs`, which already reads every element to the strip's foot by DOM path, with `getBoundingClientRect` relative to the section; the third argument is the width), beside the paint table of unit 1; for each differing box say whether the 14 px floor explains it (the pill 11 to 14 px, the badges 11 to 14 px, the cards' body 13 to 14 px); anything else goes back, a doubt goes to the chair as a row. Known already (1440): the heading 51 to 101 px tall (the break), the marker 108 to 113 (the pill's 14 px), the cards 150 to 156 (the body's 14 px), the strip 311 to 367 px from the section's top. (b) red first: a new arm in `tests/ui/homeLanding.test.jsx` that the closer's heading carries no `<br>` and no sentence block (its text the copy key's, as the base), red at 53acffa2d; step 7's own guard, the describe "HomeLanding: a heading's sentences each start their own line (site-page landing step 7, 2026-12-08)" at line 715, re-cast to except the closer, old beside new in the reader's table; planted, restored to the byte. (c) pictures `pictures/17d-landing-1440-closer-today-restored.jpg` and `pictures/17e-landing-390-closer-today-restored.jpg` (base beside tip, labelled "Today" and "Restored"; 17b's method), pushed ALONE, the sha to the chair at once. Then the proofs again (the proof tool, 97f421224 beside the tip: the fixed set equal; the landing's changes inside `#closer` only, at 1440 AND now at 390 if the heading's wrap moves there; the scroll proof, one sitting) and the close. The scroll proof's reading (iii) finding above stands for the chair's ruling meanwhile.

SITE-PAGE LANDING STOP <closer heading>

## SITE-PAGE LANDING 7

`git rev-parse HEAD` at the seat's start: e4a6fc22d464e003b2ad9b0de9cce00fd6a9da9a (the lane's tip; the container's checkout stood at 6c450fa07 and was fast-forwarded to it, the tree clean). SITE-PAGE LANDING 7, seated 2026-12-09 01:29 UTC. THE GUARANTEE (the chair's): the landing's closing stop is today's drawing; its boxes and paint equal the base's (6fbd84e61) at 1440 and at 390, save only where a text that was under 14 px now stands at 14 px and what that text's own growth moves; the closer's heading renders as the base's, content and style; the Forge's and the Realm's headings keep step 7; no word changes.

THE CHAIR'S RULINGS ON LANDING 6'S OPEN ROWS (2026-12-09):

(a) The heading's `textWrap: 'balance'` (step 7's) goes back WITH the break: the closer's h2 carries the base's style and nothing more.

(b) THE SCROLL PROOF'S READING (iii) IN ITS TEN-RUN SITTING IS NOT A FINDING. By the rule of the chair's record (on ten runs a reading is a real finding when the page's mean exceeds the reference's by more than twice the standard error of the difference, the square root of the sum of each side's variance over ten): first-four drops a pass, tip mean 0.767 against base 0.668, difference 0.099, twice the standard error 0.224. It no longer holds the close.

(c) Reading (ii) of that sitting passed its bar and by the same rule stands near the line (tip mean 1.0 against base 0.5, difference 0.5, twice the standard error 0.537): this seat's sitting after the heading's change is ten runs from the start, turn about, both lists of ten for each of the three readings to the chair; a reading over the line is a real finding, named by taking the landing's own changes away one at a time.

(d) The 649,032 pixels of LANDING 6's unit 4(b) are not chased: unit C replaces that comparison with one that can come out equal.

### A. THE MEASURE: EVERY BOX OF `#closer` (CONFIRMED, by execution)

Builds: `npm run build -- --mode e2e` of the base 6fbd84e61 (worktree `/home/user/base-tree`) and of the starting tip e4a6fc22d (this checkout before unit B), each moved out of `dist/` and served by `vite preview` (4181, 4182). Tools (new, this folder): `tools/closerBoxes.mjs` (closerPaint's walk, then every element of `#closer` whole, its box relative to the section's top left, its font size, its text-wrap, the lines its own text stands on; reduced motion, UTC, dsf 1, signed out, off-host refused) and `tools/closerBoxesDiff.mjs` (by DOM path). Units are CSS px; a box is [x, y, width, height] from the section's top left.

AT 390 THERE IS NO CLOSING STOP, on the base or on the tip: `src/components/HomeLanding.jsx:236` mounts nothing below the fold on a phone (the owner's ruling, ODQ §934.27: "for the landing page, I only want this part to show"). Measured: at 390 by 844, with and without touch, scrolled to the foot, `#closer` absent and the page 1,125 px tall on both builds. So every 390 clause of the guarantee holds with nothing to compare (the proof tool's landing at 390 reads 0 pixels changed, LANDING 6 unit 4(a)), and no 390 picture of the closer can be taken (unit D).

AT 1440: 35 elements on the base, 36 on the starting tip (the one more step 7's `<br>`); 33 differ in box, size, wrap or lines. Each, and what explains it:

| Element | Base 6fbd84e61 | Starting tip e4a6fc22d | Explained by |
|---|---|---|---|
| the pill "Set out" | 11 px; 85.6 by 25.4 at x 677.2 | 14 px; 100.8 by 29.6 at x 669.6 | the floor (11 to 14) |
| the marker (its column) | 108.4 tall | 112.6 tall | the pill's growth (+4.2) |
| THE HEADING | one line, 50.6 tall, wrap `wrap` | TWO lines, 101.2 tall, wrap `balance`, a `<br>` | NOT the floor: step 7. GOES BACK (unit B) |
| the gold action "Forge your first settlement" | 13 px; 199.7 by 44 at y 219 | 14 px; 212.4 by 45 at y 273.8 | the floor (13 to 14), and moved down by the heading (+50.6) and the marker (+4.2) |
| the strip | y 311, 680 by 311.1 | y 366.8, 680 by 323.5 | moved +55.8 (heading 50.6, marker 4.2, action 1.0); taller by the cards' growth |
| each card | 334 by 149.6 | 334 by 155.8 | the body's growth (+6.2) |
| the badges "Free account", "Premium", "AI" | 11 px, 15 tall (95.7, 58.5, 13.3 wide) | 14 px, 19 tall (121.7, 74.5, 17 wide) | the floor (11 to 14) |
| the three bodies | 13 px; 60.4, 80.6, 80.6 tall | 14 px; 65.1, 86.8, 86.8 tall | the floor (13 to 14) |
| the mark "Under development" (end of the Cartographer's body) | 13 px; 115.9 wide at x 804.1 | 14 px; 124.8 wide at x 858.8 | the floor (13 to 14) and the body's rewrap at 14 px |
| "Full pricing" | 12 px; 106.2 wide at y 638.1 | 14 px; 120.9 wide at y 706.3 | the floor (12 to 14), moved by everything above |
| the section | 718.1 tall | 786.3 tall | the sum (heading 50.6, the rest the floor) |

The names "Wanderer", "Cartographer", "Surveyor" keep their size and width and move only with their card. Nothing else differs. A ROW FOR THE CHAIR (a doubt, not built): the prompt names three floored texts (the pill, the badges, the cards' body); the measure finds two more, the gold action (13 to 14 px) and "Full pricing" (12 to 14 px), both step 6's floor (LANDING 3, "nothing under 14 px at a desk") and so inside the guarantee's words "a text that was under 14 px now stands at 14 px". Unit C puts all five back in its scratch tree so that its picture can come out equal.

### B. THE HEADING (built; red first; one file of the product: `src/components/home/LandingBelowFold.jsx`)

THE CHANGE: the closer's h2 renders `{tl('closer.h2')}` (one text node) with the base's style (`margin`, `fontFamily: serif_`, `fontSize: isMobile ? FS['32'] : FS['44']`, `fontWeight: 600`, `lineHeight: 1.15`, `color: PARCH`), the base 6fbd84e61's lines to the character; `...BALANCED` and `sentenceLines(...)` gone from it (ruling (a)). The comment over `sentenceLines` says the closer is not set that way. The Forge's and the Realm's headings keep `sentenceLines(..., true)` and `BALANCED`, untouched. No word changed.

THE ARM (new, `tests/ui/homeLanding.test.jsx`, describe "HomeLanding: the closing heading is today's (the owner's veto of 2026-12-09; SITE-PAGE LANDING 7)"): the closer's heading holds no `<br>`, no child element (no sentence block), exactly one child node and that a text node, its text the copy key's (`landing.closer.h2`), its style attribute without `text-wrap`, its size, weight and line height the base's (44 px, 600, 1.15).

| Arm | Starting tip e4a6fc22d | This tree | Plant (red), restored |
|---|---|---|---|
| the closing heading is today's (new) | RED (`expected <br></br> to be null`) | green | `...BALANCED` put back on the closer's h2 alone: RED (`expected 'margin: 0px 0px 12px; font-family: "C…' not to match /text-wrap/`); restored by `cp`, `cmp` equal, sha256 566690876fb9ea08 before and after |
| step 7's describe, RE-CAST (old beside new in the reader's table) | green | green | (a narrowing: the closer's case moved to the arm above) |

GATES BY NAME (32 files: every test that names `LandingBelowFold`, `HomeLanding`, `copy/landing` or `sf-closer-title`; `contrast`, `rawButtonBaseline`, `phoneChromeFloor.census`; the recipe's step 7 `viewGrounds`, `pageBackgrounds`, `washOutlines`, `washWrapper`, `siteGrammarSheet`; `doorSites.walker`; `deepCraftKillList`), each tree through `sh scripts/gate-tail.sh npx vitest run`: the starting tip 474 of 513 passed, this tree 475 of 514 (the one more the new arm); the same 4 reds on both and none this seat's: `docCounts` "ARCHITECTURE.md states the real migration count", `phoneChromeFloor.census` "the walk is live" and "each surface matches its registry row" (the final tree's, item 6 of the prompt), `sovereigntyLightingContract.walker` "THE CENSUS IS AN ASSERTION". The kill list green on both (the change adds or removes no radius, shadow, rgba literal or tinted callout). eslint on the changed files: clean.

AFTER (the measure again, unit A's tools, on the build of this tree): see C, which proves it by taking away.

### C. THE PROOF BY TAKING AWAY (CONFIRMED: 0 differing pixels)

A SCRATCH TREE (`/home/user/scratchC`, never committed or pushed): this tree with the closer's floored texts put back to the base's sizes and nothing else: the pill `dark ? FS.xs : FS['14']` (the four stops before keep 14), the badges `FS.xs`, the cards' body `FS.md`, and the two more the measure found (row A): the gold action without its `fontSize: FS['14']` (the Button's own `lg` size, the base's) and "Full pricing" `fontSize: FS.sm` at the closer alone (`capsLink` serves other stops). Built (`npm run build -- --mode e2e`), served (4183).

THE PICTURE: `tools/closerShot.mjs` (new): an element picture of `#closer` from each build under one set of conditions: reduced motion, UTC, dsf 1, 1440 by 900, signed out, off-host refused, the page walked by real screens, every fixed or sticky element outside the section that crosses it hidden (on both: the corner button at 1380,733, 44 by 44; the header does not cross it), and THE SECTION SET AT ONE PLACE: its top margin set so its top stands at document y 9,000 in both builds and the screen scrolled to the foot (8,939 on both). Compared by `tools/pixDiff.py` (any channel).

| Comparison (1440) | Size | Differing pixels |
|---|---|---|
| base 6fbd84e61 beside the scratch tree, the section at its own place on each page (base y 8,235.047, scratch 8,404.891) | 1440 by 719 both | 781,227 over the whole section, the largest channel difference 232, most 1 to 4 (sampled: (54,41,18) beside (55,41,19)) |
| the same, the section moved by its fraction of a pixel onto a whole pixel | 1440 by 719 both | 287,300, the whole section |
| THE SAME, THE SECTION SET AT DOCUMENT Y 9,000 IN BOTH | 1440 by 719 both | 0 |

0 differing pixels: with the five floored texts at the base's sizes, the closing stop is the base's drawing to the pixel, its boxes and paint with it; nothing but the floor differs. What the first two rows were: the painting (`cover`, centred, `background-attachment: scroll`) and the type raster where the section lies on the page, down to a fraction of a pixel, and the four rebuilt stops above it place it 169.84 px lower on the tip; not the closer's drawing. This is also the cause LANDING 6's unit 4(b) could not isolate (its 649,032 pixels, the section at a different place on each page); ruling (d): not chased, and not needed now. At 390: no closing stop on either build (A).

THE MEASURE AFTER B (unit A's tools, the build of 5abdfd2a6, 1440): the heading ONE line, 50.6 tall, 880 wide, the base's box and wrap; the section 735.7 tall against the base's 718.1 (+17.6: the pill 4.2, the gold action 1.0, each card row 6.2); every remaining box difference is a floored text or what it moves (A's table without the heading row).

### D. THE PICTURES (pushed alone): 566c343bb611811288c893aec551bd98e5e84fea

`pictures/17d-landing-1440-closer-today-restored.jpg` (the base 6fbd84e61 "Today" beside 5abdfd2a6 "Restored", the closing stop at 1440 by 900, 178,058 B; 17b's method: `pictures.mjs`'s shots through `lib/landing.mjs`, a white label band of 56 px above each half, off-host requests aborted 0 and 0; the scratch script not committed). The headline stands on one line on both. NOT TAKEN: `17e-landing-390-closer-today-restored.jpg`: at 390 there is no closing stop on either build (A); a row to the chair.

### E. TWO FIGURES THE OWNER IS OWED (CONFIRMED, by execution)

(1) THE LANDING'S TYPE SIZES AND TEXT COLOURS, signed out, by `tools/pageMeasure.mjs` (the lane's first measure: every visible text run of `main`, its computed size; the colours are the distinct computed `color` of the same runs), the base 6fbd84e61 (4181) beside 5abdfd2a6 (4184):

| | 1440 base | 1440 tip | 390 base | 390 tip |
|---|---|---|---|---|
| type sizes | 17 (10 to 58 px; 64 runs at 11) | 13 (12 to 58 px; 122 runs at 14, one at 12) | 4 (12, 13, 18, 34) | 4 (the same) |
| text colours | 25 | 22 | 5 | 5 |
| runs | 156 | 158 | 6 | 6 |

(2) THE CLOSER'S TEXT ON TODAY'S DRAWING, 1440 (`pageMeasure.mjs`'s contrast: the text made transparent, the ground photographed, every second pixel of each line box; the ratio's median and its 5th percentile). At 390 there is no closer (A).

| Text | Size | Ink | Median | 5th percentile (base 6fbd84e61) |
|---|---|---|---|---|
| "Set out" | 14 | rgba(244,234,208,0.85) | 7.56 | 6.93 (6.90) |
| the headline | 44 | rgb(251,245,230) | 13.20 | 10.07 (10.06) |
| "Forge your first settlement" | 14 | rgb(27,20,8) on gold | 7.61 | 7.61 (7.61) |
| "Wanderer" / "Cartographer" / "Surveyor" | 20 | rgb(251,245,230) | 9.56 / 8.79 / 12.35 | 8.57 / 8.52 / 11.01 |
| "Free account" | 14 | rgba(244,234,208,0.7) | 5.48 | 4.85 (4.80) |
| "Premium" | 14 | rgb(224,192,128) | 5.14 | 5.00 (5.06) |
| "AI" | 14 | rgb(180,150,235) | 5.29 | 5.09 (5.05) |
| the three bodies | 14 | rgba(251,245,230,0.85) | 7.70 / 6.89 / 9.10 | 6.90 / 6.50 / 8.68 |
| "Under development" | 14 | rgb(217,181,102) | 4.89 | 4.74 (4.77) |
| "Full pricing" | 14 | rgb(224,192,128) | 8.93 | 8.05 (7.99) |

THE LOWEST: "Under development", 4.74 to 1 at its 5th percentile. Every text of the closer stands at 4.74 or above. Nothing is built for it: it is the drawing the owner chose.

### F. THE PROOFS AGAIN (the proof tool and the kill list done; the scroll proof is a FINDING and holds the close)

(a) THE PROOF TOOL (`rebuild-guard/tools/proofPages.mjs`, unchanged; run from the scratch worktree `/home/user/start-tree` at 97f421224, its `pages.mjs` carrying the scratch row `landing-member` (`/home`, `who: 'free'`), never committed), 97f421224 beside 5abdfd2a6:

| Page @ width | Pixels changed | Text | Page words | Shell words |
|---|---|---|---|---|
| create, compendium-entry, public-frame, pricing, terms @ 1440 and @ 390 (the fixed set, 10) | 0 each (create @ 1440 on the second take: see below) | equal | equal (169, 1,013, 303, 754, 1,062) | equal |
| landing @ 1440, signed out and signed in | 1,112,566 (height 9,312 to 9,262) | the headline's two printed lines now one (`- The world holds together.` `- Yours can too.` `+ The world holds together. Yours can too.`) | 1,058 = 1,058; 1,057 = 1,057 | 13 = 13; 12 = 12 |
| landing @ 390, both states | 0 | equal | 50 / 49 equal | 18 / 17 equal |

Where the landing's pixels lie (`tools/pixDiff.py` on the two runs' pictures): 0 above y 8,405 (the closer's top); below the closer, the footer of the tip equals the base's moved up 50 px (0 differing pixels at that offset); so every changed pixel is the closing stop's, and the text's one change is the headline's line, no word. CREATE @ 1440, FIRST TAKE: 4,440 pixels at x 1,367 to 1,437, y 722 to 792 and a "↓" in the tip's text: the owner's floating scroll button, present in the tip's take and absent in the base's. Taken again: base beside base 4,440 (the first base take the odd one), the second base take beside the tip 0 and its text with the "↓": equal. Not a change of the tree (the only source difference between the two trees is `LandingBelowFold.jsx`, in the landing's lazy chunk); a still-ness fault of one take, said for the rebuild guard, not chased.

(b) THE KILL LIST AND THE NAMED GATES: B's run (the product of 5abdfd2a6; the tip after it adds a picture only): the kill list green, its counts unmoved by B (62 / 49 / 150 / 158); 475 of 514, the four reds the starting tip's.

(c) THE SCROLL PROOF AS RULED IN 3(c) (`tools/scrollPasses.mjs --hold-film`, 1440; `npx vite build --outDir` of the lane's base ea155aa2a (4191) and of 5abdfd2a6 (4192)); ONE SITTING OF TEN RUNS FROM THE START, turn about, 02:15 to 02:23 UTC. Frames a run: base 984 (972 after the fourth), tip 1,002 (990).

| Runs 1 to 10 | Raster ms a frame | Dropped after the 4th (of 972 / 990) | First four: drops a pass |
|---|---|---|---|
| base | 2.626, 2.271, 2.214, 2.678, 2.486, 2.592, 2.842, 2.132, 2.090, 2.059 | 69, 46, 53, 82, 135, 153, 130, 19, 54, 22 | 2.00, 1.67, 1.33, 1.67, 2.00, 1.67, 2.00, 1.33, 1.33, 1.00 |
| tip | 2.019, 1.863, 2.193, 2.323, 2.530, 2.223, 2.029, 1.944, 1.957, 1.900 | 86, 40, 120, 194, 216, 176, 129, 63, 102, 68 | 2.00, 1.67, 2.33, 2.33, 2.33, 1.67, 1.67, 1.67, 2.00, 1.67 |

By the chair's rule (a real finding when the page's mean exceeds the reference's by more than twice the standard error of the difference): (i) raster: tip mean 2.098 against base 2.399, difference -0.301: PASS. (ii) the rest of a pass: tip mean 119.4 against base 76.3, difference 43.1, twice the standard error 48.2: within, NEAR THE LINE. (iii) the start of a pass: tip mean 1.934 against base 1.600, difference 0.334, twice the standard error 0.291: OVER THE LINE, A REAL FINDING (and on the older reading, the middle of ten: tip 1.67 and 2.00 against base 1.67 and 1.67).

WHAT IS SEEN, NOT A CAUSE: this sitting stands in another regime from LANDING 6's on the same tools (raster about 2.1 to 2.4 ms a frame against about 1.2; tens to hundreds of frames dropped after the fourth against 0 to 2), so this container is slower or busier than that one, on both builds alike. The tip's drops after the fourth cluster at frames about 189 to 233 of a pass in nearly every pass (scroll about 5,700 to 7,000 px); the base's do not cluster there. The start of a pass (frames 1 to 4) is the page's top, the hero, at 0 to 90 px of scroll, where the closer is not painted. THE CAUSE IS NOT NAMED: naming it by taking the landing's own changes away one at a time asks a build and a twenty-run sitting for each of the lane's changes, and this seat's context will not carry that (its own estimate near its line of 110,000). By the prompt it is not run again until it passes.

THE JOIN: not merged. The lane does not close BUILT, so "BEFORE YOU CLOSE" is not reached.

### RESUME PLAN (a successor starts here)

Built and pushed: A (147503008), B and C (5abdfd2a6, the product: the closer's heading), D (566c343bb, 17d alone), E and F(a)(b) in this file. The reader's table and FOR THE OWNER: THE LAST SECTION carry this seat's rows (in place). OPEN: (1) the scroll proof's reading (iii), a real finding: name its cause by taking the lane's own changes away one at a time (a scratch tree each, ea155aa2a beside it, ten runs turn about, the same rule); begin with what the first four frames draw (the hero and the first screen) and with the cluster at frames 189 to 233; the chair may first want a sitting of ea155aa2a beside itself in the successor's container, to read the container's noise. (2) The chair's word on the 390 rows (no closer on a phone: 17e not taken, E(2) at 390 empty) and on the two floored texts beyond the three named. Then the join (if it has moved past 36da4bddd), the gates again, and the close `SITE-PAGE LANDING BUILT <sha>`. Scratch worktrees (never committed): `/home/user/base-tree` (6fbd84e61), `/home/user/start-tree` (97f421224, its `pages.mjs` carries the scratch row), `/home/user/lane-base` (ea155aa2a), `/home/user/start7` (e4a6fc22d), `/home/user/scratchC` (unit C's tree), `/home/user/tip1` (5abdfd2a6); builds under `/home/user/builds`, the proof's runs under `/home/user/proof`.

THE CHAIR ON THIS SEAT'S TWO DOUBTS (02:15 UTC, read after the STOP was written; both accepted as measured): (1) AT 390: absent on both builds, nothing to compare (`#closer` absent at 390 by 844 with touch and without; the page 1,125 px on both); 17e not taken, unit E(2) at 390 empty; no picture of a thing that is not there. (2) The gold action (13 to 14 px) and "Full pricing" (12 to 14 px) are inside the guarantee's words; the owner's row names all five floored texts (above). Unit C's proof is the proof by taking away asked for: 0 differing pixels of 1,035,360 with the five at the base's sizes, the section at one document y in both; the 781,227 at the section's own place on each page is placement, not drawing. The owner may ask for the section to the pixel: a later unit, not this lane's.

SITE-PAGE LANDING STOP <F, the scroll proof's reading (iii)>

## SITE-PAGE LANDING 8

Seated at `git rev-parse HEAD` = 26a0a9a2db35a8194888c0269a71b5e3693d3e73 (the local checkout stood at 6c450fa07; fast-forwarded to the pushed tip, the tree clean). THE WHOLE SEATING: the scroll proof's reading (iii) at 1440, measured and named; no product file changed. J, the newest commit of the join the tip holds (`git merge-base HEAD origin/lane/fourth-join-2026-12-06`): 36da4bddd50fa3510a248b78cf6b2f819630c07f; `git merge-base --is-ancestor ea155aa2a J`: yes; J an ancestor of 5abdfd2a6: yes. The landing's own product changes since J (`git diff --stat 36da4bddd 5abdfd2a6 -- src`): 7 files, HomeLanding.jsx, generate/FoundingWorlds.jsx, home/LandingArtifacts.jsx, home/LandingBelowFold.jsx, home/WelcomeJourneyBackdrop.jsx, loadingJourney/JourneyFilm.jsx, copy/landing.js.

THE SETUP (scratch, never pushed): `npm ci` in the checkout (package.json and its lock equal across ea155aa2a..HEAD); worktrees `/home/user/w-base` (ea155aa2a), `/home/user/w-J` (36da4bddd), `/home/user/w-tip` (5abdfd2a6), each with the checkout's node_modules linked; `vite build --outDir /home/user/builds/<base|J|tip>`; `vite preview --strictPort` on 4191 (base), 4193 (base, a second server), 4194 (J), 4192 (tip). THE TOOL: `tools/scrollPasses.mjs --hold-film --width 1440 --route /home`, unchanged; a sitting by `tools/sitting.sh` (A then B, one run each, ten times), read by `tools/readSitting.py` (both added by this seat; the counting is the tool's). Sittings' raw lines under `/home/user/proof`.

### UNIT 1, THE CONTAINER'S NOISE: ea155aa2a BESIDE ITSELF (02:47 to 02:54 UTC, ten runs a side, turn about, A on 4191 first)

THIS CONTAINER IS IN THE FAST REGIME, LANDING 6's (raster about 1.25 ms a frame, 1 to 5 drops after the fourth), NOT LANDING 7's (about 2.1 to 2.4 ms, tens to hundreds). Frames a run 984 on both, page 10,694 px on both.

| Runs 1 to 10 | Raster ms a frame | Dropped after the 4th (of 972) | First four: drops a pass |
|---|---|---|---|
| A (4191) | 1.318, 1.306, 1.280, 1.242, 1.386, 1.281, 1.233, 1.249, 1.300, 1.285 | 5, 4, 1, 1, 2, 1, 4, 4, 3, 1 | 0.33, 0.67, 1.00, 1.00, 1.00, 0.67, 0.67, 1.00, 0.67, 1.33 |
| B (4193) | 1.273, 1.245, 1.250, 1.176, 1.212, 1.298, 1.246, 1.246, 1.213, 1.325 | 2, 1, 1, 4, 2, 3, 1, 3, 3, 4 | 1.00, 0.67, 1.00, 1.00, 1.00, 1.00, 0.33, 1.00, 0.33, 1.00 |

(i) raster: A 1.288 against B 1.248, difference 0.040, twice the standard error 0.039 (paired 0.040 against 0.040): AT THE LINE, a build against itself; so on reading (i) a difference of about 0.04 ms is noise here. (ii) after the fourth: 2.6 against 2.4, difference 0.2, twice the standard error 1.244: within. (iii) the start of a pass: 0.833 against 0.833, difference 0, twice the standard error 0.253 (paired 0.199): WITHIN. The rule CAN see a difference of LANDING 7's size (0.334) on reading (iii) in this container, so unit 2 runs at TEN runs a side. Drops at frames 189 to 233: one in run 8 of each side, none else in twenty runs.

### UNIT 2, WHOSE IS IT (ten runs a side, turn about, the page under test first)

(a) J 36da4bddd (4194) BESIDE ea155aa2a (4191), 02:58 to 03:06 UTC. Frames a run 984 on both, page 10,694 px on both.

| Runs 1 to 10 | Raster ms a frame | Dropped after the 4th (of 972) | First four: drops a pass |
|---|---|---|---|
| J | 1.167, 1.248, 1.197, 1.242, 1.295, 1.271, 1.276, 1.253, 1.279, 1.256 | 1, 2, 2, 2, 9, 13, 5, 3, 2, 1 | 1.00, 0.67, 1.33, 1.00, 0.67, 1.00, 0.67, 1.00, 0.67, 1.00 |
| ea155aa2a | 1.205, 1.165, 1.200, 1.368, 1.331, 1.263, 1.268, 1.264, 1.268, 1.215 | 3, 0, 2, 11, 8, 2, 2, 5, 4, 2 | 0.67, 0.67, 1.00, 1.00, 1.33, 1.00, 1.00, 0.67, 0.67, 0.67 |

(i) 1.248 against 1.255, difference -0.006, twice the standard error 0.046: within. (ii) 4.0 against 3.9, difference 0.1, twice the standard error 3.272: within. (iii) 0.900 against 0.867, difference 0.033, twice the standard error 0.205 (paired 0.033 against 0.209): WITHIN. Drops at frames 189 to 233: J none; the base 5 and 2 (runs 4 and 5).

(b) 5abdfd2a6 (4192) BESIDE J (4194), 03:06 to 03:13 UTC. Frames a run: tip 1,002, J 984; page: tip 10,882 px, J 10,694.

| Runs 1 to 10 | Raster ms a frame | Dropped after the 4th (of 990 / 972) | First four: drops a pass |
|---|---|---|---|
| 5abdfd2a6 | 1.036, 1.128, 1.109, 1.007, 1.036, 1.061, 1.101, 1.077, 1.103, 1.110 | 1, 2, 0, 2, 1, 1, 2, 3, 5, 2 | 0.67, 1.33, 0.67, 1.00, 0.67, 0.67, 0.67, 1.00, 0.67, 0.67 |
| J | 1.230, 1.183, 1.171, 1.195, 1.189, 1.244, 1.182, 1.280, 1.231, 1.204 | 1, 3, 1, 1, 3, 3, 2, 1, 1, 1 | 0.67, 0.67, 0.67, 0.67, 0.33, 1.33, 1.00, 0.67, 1.00, 0.67 |

(i) 1.077 against 1.211, difference -0.134: PASS (the tip lower, as in LANDING 7's sitting). (ii) 1.9 against 1.7, difference 0.2, twice the standard error 1.054: within. (iii) 0.800 against 0.767, difference 0.033, twice the standard error 0.228 (paired 0.033 against 0.252): WITHIN. Drops at frames 189 to 233: the tip 2 (run 9), J none.

NEITHER (a) NOR (b) IS OVER THE LINE ON ANY READING. In this container the start of a pass draws 0.77 to 0.90 drops a pass on every build (LANDING 6's regime: 0.33 to 1.00), against 1.60 and 1.93 in LANDING 7's container; the cluster at frames 189 to 233 does not form on the tip here (2 drops in ten runs). LANDING 7's sitting (F(c) above) stays in the record beside these.

(c) 5abdfd2a6 (4192) BESIDE ea155aa2a (4191) DIRECTLY, TWENTY runs a side, turn about, 03:15 to 03:30 UTC (LANDING 7's row, repeated in this container). Frames: tip 1,002, base 984; page: tip 10,882, base 10,694. The container slowed a little through the sitting on both sides alike (raster about 1.08 and 1.23 at its start, 1.15 and 1.30 at its end).

| Runs 1 to 20 | Raster ms a frame | Dropped after the 4th (of 990 / 972) | First four: drops a pass |
|---|---|---|---|
| 5abdfd2a6 | 1.082, 1.059, 1.090, 1.114, 1.066, 1.105, 1.112, 1.137, 1.131, 1.144, 1.170, 1.164, 1.119, 1.108, 1.232, 1.171, 1.336, 1.238, 1.153, 1.115 | 2, 4, 1, 4, 2, 1, 8, 4, 3, 3, 3, 5, 2, 1, 9, 3, 14, 5, 7, 8 | 1.00, 0.67, 0.67, 1.33, 0.67, 1.00, 1.00, 1.00, 1.33, 0.67, 1.00, 1.33, 1.00, 1.67, 1.00, 1.33, 1.67, 1.00, 1.00, 1.00 |
| ea155aa2a | 1.228, 1.248, 1.233, 1.199, 1.165, 1.260, 1.240, 1.263, 1.258, 1.278, 1.334, 1.306, 1.293, 1.285, 1.327, 1.338, 1.342, 1.323, 1.312, 1.267 | 1, 3, 4, 2, 3, 1, 1, 4, 2, 3, 5, 4, 3, 2, 6, 4, 7, 2, 3, 4 | 1.00, 1.00, 1.00, 1.00, 1.00, 1.00, 0.33, 1.00, 1.33, 1.33, 1.00, 1.00, 0.33, 1.67, 1.33, 1.33, 1.00, 1.00, 1.00, 1.00 |

(i) 1.142 against 1.275, difference -0.133: PASS. (ii) 4.45 against 3.20, difference 1.25, twice the standard error 1.642: WITHIN by the rule; by the paired differences 1.25 against 1.222: OVER BY A HAIR (said, not ruled: the rule is the first). The drops at frames 189 to 233: the tip 27 in twenty runs (0, 0, 0, 1, 0, 0, 6, 1, 0, 3, 1, 0, 0, 0, 1, 0, 7, 1, 3, 3), the base 2 (runs 11 and 20): LANDING 7's cluster forms again on the tip, small in this regime. (iii) 1.067 against 1.033, difference 0.033, twice the standard error 0.190 (paired 0.033 against 0.160): WITHIN.

THE POOL ON READING (iii), the paired differences of 5abdfd2a6 against ea155aa2a: this sitting's twenty (0, -0.33, -0.33, 0.33, -0.33, 0, 0.67, 0, 0, -0.67, 0, 0.33, 0.67, 0, -0.33, 0, 0.67, 0, 0, 0): mean 0.033, twice the standard error 0.160; LANDING 7's ten (0, 0, 1.00, 0.67, 0.33, 0, -0.33, 0.33, 0.67, 0.67): mean 0.334, twice the standard error 0.263; the thirty pooled: mean 0.134, twice the standard error 0.145: WITHIN. (The pool joins two containers of different regimes; it is said with that, and the twenty here stand alone within.)

THE ROW'S WORD ON READING (iii): NOT REPRODUCED. A build beside itself, the join beside the base, the tip beside the join, and the tip beside the base at twenty runs are each within the line in this container; LANDING 7's sitting stands in the record, its difference not seen again here, and the thirty pooled within.

### UNIT 3, THE CLUSTER AT FRAMES 189 TO 233 (a measure only; reading (ii) is within the line by the rule)

THE TOOL: `tools/clusterTrace.mjs` (added by this seat): scrollPasses.mjs's stepping unchanged (CPU four times slower, 30 px a frame, video refused), one run of three passes a build; the sections whose box meets the screen at those frames; a devtools trace with a mark at frame 189 and at frame 234 of each pass, the renderer main thread's time inside the marks by event name and by handler; and the frame of each refused video request. Taken twice a build (between 03:32 and 03:38 UTC); the figures below are the second take, the first agreeing on the sections.

THE SCROLL: frames 189 to 233 are scroll 5,670 to 6,990 px, the screen's foot to 7,890 px.

| | 5abdfd2a6 (tip) | ea155aa2a (base) |
|---|---|---|
| The section on the screen | THE REALM CARTOGRAPHER (`section#realm`, `sf-landing-scene-cream`), top 6,062, 1,263 tall; its heading `#sf-realm-title` 117 px tall (the heading's two sentences each on its own line, step 7) | the same section, top 5,972, 1,249 tall; its heading 78 px tall (one line) |
| The film's leg behind it (the frame its file is asked for, passes 1, 2, 3) | leg 6, city to metropolis, asked ONCE at frame 187 of each pass, no request after it in the pass | leg 6 asked at frames 184, 184, 185 AND AGAIN at frame 255 of each pass (the base's double fetch, ruling 1's cause) |
| Main-thread ms in the window, three passes | scroll events 125.2, React 65.5, the tool's step 37.0, LandingBelowFold handler `m` 23.8, index `I` 18.4; Paint 138.7, Layerize 131.5, Commit 69.5 | scroll events 107.1, React 58.2 + 28.9, the tool's step 41.7, LandingBelowFold `m` 17.1, index `I` 16.4; Paint 125.2, Layerize 118.7, Commit 62.0 |
| Window ms a pass; drops in it | 749, 768, 749; 0, 1, 0 | 751, 749, 751; 0, 0, 0 |

WHAT THIS SHOWS, NOT A CAUSE: the window is the Realm section on both builds, 90 px lower on the tip (the hero and sections above it grew by the lane's steps); the tip draws there what the lane changed in the Realm (its heading on two lines, the derived line and the micro line at 14 px, the second paragraph cut). THE WINDOW OPENS TWO FRAMES AFTER THE FILM TURNS TO ITS LAST LEG (frame 187 on the tip): on the tip that leg's element is the cure's (ruling 1: the leg window's own element, `keepNextLeg`, an opacity change of 0.12 s), on the base the old pair. In one traced run the window's main-thread time is near equal (the tip some 10 per cent more in scroll handlers, paint and layerize), and the drops in it are rare in this regime (27 in twenty runs of the tip, 2 of the base, unit 2(c)). Naming it would take the film's cure away (the tip with `JourneyFilm.jsx` and `WelcomeJourneyBackdrop.jsx` at J's text, beside the tip, twenty runs, reading (ii) and the 189 to 233 count) and, apart, the Realm's changes; the chair rules on whether that unit is owed, reading (ii) being within the line by the rule.

### THE ROW'S WORD: NOT REPRODUCED

Reading (iii), the start of a pass on the landing at 1440: NOT REPRODUCED in this container, with the figures above (units 1, 2(a), 2(b), 2(c) each within; the thirty paired differences pooled with LANDING 7's ten: mean 0.134, twice the standard error 0.145, within). LANDING 7's sitting stays in the record beside these. It is no lane's finding; nothing moves to another lane. Reading (ii): within by the rule in every sitting; by the paired differences of 2(c) 1.25 against 1.222, over by a hair; its cluster at frames 189 to 233 is the tip's in both containers (unit 3).

### RESUME PLAN (a successor starts here)

Built and pushed: this seat changed no product file; STATE units 1, 2, 3 and three tools (`sitting.sh`, `readSitting.py`, `clusterTrace.mjs`). OPEN, in order: (1) THE CHAIR'S WORD on the row (NOT REPRODUCED) and on whether unit 3's taking away (the film's cure, then the Realm's changes) is owed for reading (ii). (2) The lane's close when the ground allows: merge the join (`lane/fourth-join-2026-12-06`, its tip at this seat cdd43784b; the lane holds 36da4bddd) by COMMON-REBUILD point 11, the recipe's step 9 on the merge (keep every lane's entries in the shared lists, run the generator and its check again); the gates of START's GATES (T-2) by name through `sh scripts/gate-tail.sh` to files; the proof tool and the scroll proof again on the merge (ten runs turn about, the three readings, a sitting of a build beside itself first if the container's regime is new); then `SITE-PAGE LANDING BUILT <sha>`. Scratch (never committed, gone with this container): worktrees `/home/user/w-base`, `/home/user/w-J`, `/home/user/w-tip`; builds `/home/user/builds`; sittings `/home/user/proof` (u1, u2a, u2b, u2c .jsonl; u3b-*.json).

SITE-PAGE LANDING 8 STOP <waits for the ground> NOT REPRODUCED
