> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

BASE ea155aa2ad (lane/site-page-gallery-2026-12-08). Read from source; no product file changed.

# SITE-PAGE GALLERY, PART 0: SOURCE TABLES (c) (d) (e) (f-input) (g) (h)

The page is the Settlements list at `/gallery` (view `gallery`, no slug, no hub): `GalleryPage.jsx:168-234`
(GalleryHeader + Segmented + `GalleryList`). Maps and Campaigns tabs are behind closed doors
(`src/lib/underDevelopment.js:38-47`, `DOOR.SHARE_MAPS`, `DOOR.SHARE_CAMPAIGN`) and print "Under development"
(`GalleryPage.jsx:198-205`). Line numbers are this base's.

---

## (c) ANCHORS

### c1. Ids, classes, landmarks and headings on the list page

| What | Value | Where | Note |
|---|---|---|---|
| id | `gallery-search` (search input; its `<label htmlFor>` has no text) | `GalleryTopbar.jsx:37,39` | GalleryMaps/GalleryCampaigns mount the same topbar, so the same id. Only one tab is mounted at a time |
| id | `gallery-search-off` (the "Search is off…" line, only while `mine`) | `GalleryTopbar.jsx:42,104` | input `aria-describedby` |
| id | React `useId()` per tick box (`:r…:`) | `GallerySidebar.jsx:46,48,58` | unstable, generated |
| id | React `useId()` BottomSheet title (phone only) | `primitives/BottomSheet.jsx:54,138` | |
| class (CSS hook) | `gallery-main-layout` (grid: areas "side top" / "side main"; one column below 860 px) | `GalleryList.jsx:89`; CSS `galleryUtils.js:46-102` | also `GalleryMaps.jsx:196`, `GalleryCampaigns` |
| class | `gallery-topbar` (grid 1fr + 170-230 px select) | `GalleryTopbar.jsx:31`; `galleryUtils.js:56,65-67` | |
| class | `gallery-sidebar-panel` (sticky, top `--sf-arrow-clear`+16 px; static below 860) | `GalleryFilterShell.jsx:104`; `galleryUtils.js:60-63,85-87` | desk only (>=640) |
| class | `sf-gallery-card`, `sf-gallery-card--curated`, `oc-m-inkdarken` | `GalleryCard.jsx:58`; hover `galleryUtils.js:100-101` | |
| class | `sf-readable-strip` (count strip), `sf-rich` (card description) | `GalleryTopbar.jsx:84`, `GalleryCard.jsx:176` | |
| class | `gallery-detail-hero`, `gallery-detail-body` (in the shared CSS, used by the public frame only) | `galleryUtils.js:69-75` | NOT the list |
| landmark | `<main>` inside the list, nested in App's `<main id="main-content">` | `GalleryList.jsx:108`; `App.jsx:750` | two `main`s |
| landmark | `<aside>` filter panel (desk) | `GalleryFilterShell.jsx:104` | phone: `role="dialog"` sheet |
| group | `role="group" aria-label="Gallery view"` (the tabs) | `GalleryPage.jsx:175-184`; `Segmented.jsx:36-37` | e2e `pageProof.js:304-305` selects by it |
| heading | h1 "Gallery" (PageHeader default `as='h1'`) | `GalleryPage.jsx:39`; `PageHeader.jsx:29,47` | no id passed |
| heading | h2 "Filters" (desk) / BottomSheet h2 "Filters" (phone) | `GalleryFilterShell.jsx:113-115,84` | |
| heading | h3 per facet group (uppercase by CSS) | `GalleryFilterShell.jsx:18-30` | |
| heading | h3 card name | `GalleryCard.jsx:155-165` | |
| live region | count strip `role="status" aria-live="polite" tabIndex=-1` (focus target after Retry) | `GalleryTopbar.jsx:84` | second status: "Loading more…" `GalleryList.jsx` at the base, line 217 |
| hash anchors | none (no `#…` target on the page) | | |
| data-* | none on the list | | |

### c2. Every way INTO `/gallery`, `/gallery?…` (and the slug/hub addresses that share the view)

| From | Code | Resolves to | Where |
|---|---|---|---|
| Desktop painted header, "Gallery" plate | `NAV.map` → `onNavClick(id)` → `handleNavClick` → `setView('gallery')` (= `navigate`) | `/gallery` | `nav/ArrowHeader.jsx:207-217`; `App.jsx:145,573-579,641`; `routes.js:96` (nav order 60) |
| Tablet/phone bottom bar, "Gallery" | `barNav(isMobile)` → `handleNavClick(id)` | `/gallery` | `App.jsx:595,681`; `routes.js:291-293` |
| Hub page "Browse the full gallery" | `navigate('gallery')` | `/gallery` | `gallery/GalleryHubPage.jsx:115` |
| Hub page "Back to gallery" | `navigate('gallery')` | `/gallery` | `GalleryHubPage.jsx:124-125` |
| Public frame "Back to gallery" (×2) and campaign player back | `backToList` → `navigate('gallery')` | `/gallery` | `useGalleryPageState.js:401-412`; `GalleryDetail.jsx:123,179`; `GalleryPage.jsx:131` |
| Browser Back from `/gallery/<slug>` | route-sync effect closes the dossier | `/gallery` (list state kept in memory) | `useGalleryPageState.js:273-282` |
| Legacy `/?view=gallery[&slug=…]` | `resolveLocation` legacy branch, then canonical upgrade (slug kept as query) | `/gallery` or `/gallery?slug=…` | `routes.js:348-361`; `App.jsx:458-467` |
| Copied share link of a card / frame | `shareGalleryDossier` → `galleryUrlFor` | `<origin>/gallery?slug=<slug>` | `galleryUtils.js:146-150,171-193`; `GalleryCard.jsx:39-42` |
| "Share to Gallery" panel link | literal | `/gallery?slug=<slug>` | `ShareToGallery.jsx:55` |
| Map share editor link | literal | `/gallery?slug=<slug>` | `gallery/MapShareEditor.jsx:44` |
| `/gallery?slug=X` arriving | read from `window.location.search`, `openDossier(slug,{replace:true})` (address stays `/gallery?slug=X`) | the dossier, not the list | `useGalleryPageState.js:260-271` |
| Card click / name click (list, hub) | `openDossier` → `navigate('gallery',{params:{slug}})` | `/gallery/<slug>` | `useGalleryPageState.js:219`; `routes.js:309-310` |
| Landing "Open" on a gallery tile | `onNavigate('gallery',{params:{slug}})` | `/gallery/<slug>` | `home/LandingBelowFold.jsx:365` |
| Admin moderation "open" | `navigate('gallery',{params:{slug}})` | `/gallery/<slug>` | `gallery/GalleryModerationPanel.jsx:283` |
| Campaign world member | `navigate('gallery',{params:{slug}})` | `/gallery/<slug>` | `gallery/CampaignWorldView.jsx:208` (door closed) |
| Facet hubs (manifest) | `path` literals; sibling hub `navigate('gallery',{params:{hub}})` | `/gallery/terrain/<t>`, `/gallery/tier/<t>`, `/gallery/at-war`, `/gallery/most-alive` | `lib/galleryHubs.js:41-62,82`; `GalleryHubPage.jsx:192-193`; `routes.js:187-188,313-317` |
| About guide "Navigation" rows | text only (label + `gallery.pageSubtitle`), no link | none | `HowToUse.jsx:382,454` |
| Footer ribbon | no gallery link (LINKS has none) | none | `footer/LegalRibbonRow.jsx:72-85` |
| SEO / analytics | meta description for view `gallery`; entry classification | n/a | `lib/seo.js:91`; `main.jsx:71` |

No link anywhere writes a filter, sort, search or tab into a `/gallery?…` address. The only query the page reads is `slug`.

---

## (d) PINS

### d1. Tests and registers that name the files

| File | What it holds about the page | Figure / exactness |
|---|---|---|
| `tests/components/galleryPage.test.jsx` | renders `GalleryPage`: card text, `getByText('Filters')`, "4 votes", card click → `navigate('gallery',{params:{slug}})`; h1 "Gallery", button /forge your own/, group "Gallery view" + 3 tab buttons; alert = `en.gallery.loadError`; dismiss button `name 'Dismiss the gallery invitation'` text `×`; vote/report | 6 tests |
| `tests/components/galleryListErrorSurface.test.jsx` | renders `GalleryPage`; alert text = loadError; `emptyBody` shown only when truly empty; "Load more" by name; chip button `name 'Town'`; `getByRole('status')` (ONE status while erroring) text `''`; "1 public settlement"; Retry by `en.gallery.retry`, no native `disabled`, `aria-disabled="false"`, focus lands on the status strip | 10 tests |
| `tests/components/galleryPageErrorBoundary.test.jsx` | list and detail throws degrade to the boundary | 2 |
| `tests/design/galleryFocusOrder.test.jsx` | `#gallery-search` is focus stop 0; filter stops found by `aside` or `[aria-label*="ilter"]`; SOURCE ORDER: `className="gallery-main-layout"` then `<GalleryTopbar` then `<Gallery(Maps)?Sidebar` in GalleryList/GalleryMaps/GalleryCampaigns | 4; manifest kind mutation, sweep #160 |
| `tests/design/galleryFilterNames.census.test.jsx` | Terrain chips = Create's `<option value="x">Label</option>` lines in `ConfigurationPanel.jsx` (regex); Culture chips = `CULTURE_PROFILES[v].label`; reads chips as `role=button` under an `h3` whose text starts with the group name, inside its `section` | 2; sweep #161 |
| `tests/design/galleryCountWords.test.jsx` | card span "1 vote" (not "1 votes"); vote button `/Upvote/` text "1 vote"; card text "2,392 pop." not "2.4k"; frame head same | 3; sweep #164 |
| `tests/components/galleryFilterParity.test.jsx` | `.gallery-sidebar-panel` exists with `1px solid` border, no `svg`, heading "Filters" (Settlements and Maps sidebars) | 4 |
| `tests/ui/gallerySidebarRestore.test.jsx` | desk chips `aria-pressed` true on a selected tier; phone: "Size" absent until the `/Filters/i` button opens the sheet | 2 |
| `tests/components/gallery/galleryCardMemo.test.jsx` | card sanitises description once per string | 2 |
| `tests/hooks/useGalleryPageState.test.jsx` | search debounce one fetch; empty search immediate; dossier fetched once | 7 |
| `tests/components/underDevelopmentDoors.test.jsx` | renders GalleryPage; tab buttons `Maps`/`Campaigns`/`Settlements` by name; door words; no fetch | D-tests |
| `tests/components/gallery/galleryCampaignsTab.test.jsx` | `getByText('Settlements'/'Maps'/'Campaigns')` on GalleryPage | 2+ |
| `tests/components/doorMounts.walker.test.js` | GalleryPage.jsx must contain `doorClosed(DOOR.SHARE_MAPS)`, `doorClosed(DOOR.SHARE_CAMPAIGN)`, `<UnderDevelopment door={DOOR.SHARE_MAPS}`, `…SHARE_CAMPAIGN}` (`:32-33`); `<GalleryMaps`/`<GalleryCampaigns`/`<CampaignPlayerView` render sites must sit in a file asking their door (`:36-45`); hook must call `fetchUnlistedCampaign(` and ask SHARE_CAMPAIGN (`:105`) | 7 known closed sites |
| `tests/components/doorSites.walker.test.js` | `GalleryPage.jsx` and `useGalleryPageState.js` are DOOR_MOUNTS (exempt by name, `:32-38`); no list-page file appears in any `tests/helpers/doorSites/*.js` table | see d2 |
| `tests/lint/uiA11yContract.walker.test.js` | sweeps ALL `src/components/**/*.{js,jsx}`: every `zIndex: <n>` literal resolves to `scripts/.ui-a11y-contract.json` layers or <= local ceil; no `<button>/<Button>/<IconButton>` with `onMouseDown` and no `onClick`; focus-trap selector only in `useDialogFocusTrap.js`; three allowlists born empty. Nothing gallery-specific (the only gallery word is a comment, `:24`, about GalleryDescriptionEditor). The list files hold no zIndex literal and no onMouseDown | 14 tests; RUN: see d2 |
| `tests/ui/safetyReaderBytes.test.jsx` | hashes (sha256 of `innerHTML`) `OverviewTab` and `DefenseTab` for 3 readers (`gallery`=`publicDossier+playerView`, `revealShare`, `playerShare`), plus `buildViewModel`, PDF Cover/Overview/DefenseSecurity text, Foundry `buildJournalPages`; 300 towns × 11 surfaces vs `tests/ui/safetyReaderBytes.base.json` (`:72-96,105-110`). It hashes NO list-page file; "gallery" there is the public frame's reader | 300 keys |
| `tests/design/siteGrammarSheet.test.js` | reads only `src/styles/siteGrammar.css` (every selector `.sg…`, >40 rules, no radius/shadow/colour literal/`!important`, font >=14 px desk, >=12 px in `max-width<=600` media, `--sg-sheet-work` 1040px, `--sg-sheet-read` 666px, `--sg-read` 552 px) and `src/styles/siteWash.css` (`.page-wash…`, `--wash-veil: 0.62`, frame widths = the two sheets); `dist/index.html` sheet carries no `.sg-sheet`/`.page-wash` | 12 tests (3 run only if `siteWash.css` exists, 2 only on a built `dist`). NOT named in `scripts/mutation-coverage-manifest.json` (grep: no key), which is why the manifest totality is red on the base (lane STATE) |
| `tests/copy/tierWord.census.test.js:148-155` | register TOKEN_CASED row "the gallery facet chips": GallerySidebar + GalleryCard + GalleryDetail case the tier token with `textTransform:'capitalize'`; a register that GROWS reds | 1 row, shrink-only |
| `tests/lint/economyReadModelCoverage.walker.test.js:190-193` | GallerySidebar.jsx and galleryUtils.js classified (prosperity is a facet, not a live read) | rationale rows |
| `tests/lint/loadingNarrationRatchet.test.js:71,167-175` | `BARE_LOADING_PIN = 29`, EXACT, regex `/['"\`>]Loading\b/` over src/components code (comments blanked). Two of the 29 are here: `GalleryList.jsx` at the base, line 229 `'Loading...'`, `GalleryTopbar.jsx:98` `` `Loading ${nounPlural}...` ``. ("Loading more settlements..." at `GalleryList.jsx` at the base, line 218, is JSX text after whitespace: not counted.) | 29 exact both ways |
| `tests/lint/lucideTotality.test.js:206,218,378-388` | `GalleryPage.jsx` is in FROZEN_DIRECT_IMPORTERS (it imports `Sparkles`, `GalleryPage.jsx:9,44`); shrink-only + honesty: if the import leaves, the row must be deleted in the same change | 127 rows (2026-08-03), shrink-only |
| `tests/components/aboutSplit.test.jsx:301-313` | GalleryPage.jsx must `import PageHeader from '…primitives/PageHeader.jsx'` and render `<PageHeader` | pattern |
| `tests/store/campaignRuntimeRouteGate.test.js:122` | AppViews must contain `campaignLazy(() => import('./components/GalleryPage.jsx'))` | string |
| `tests/lint/guidanceOrigin.walker.test.js:89` | whisper host `GalleryList` → `src/components/gallery/GalleryList.jsx` (registry `gallery_empty_invitation`, `guidanceRegistry.js:324-331`, `component: 'GalleryList'`) | named host |
| `tests/components/primitives/editorHalo.test.jsx:71-75` | copies GalleryFilterShell's exact BottomSheet props (`title="Filters" triggerLabel="Filters" count fullWidthTrigger`) | prop set |
| `tests/components/gallery/facetAlignment.test.js:107-226` | TIER/TERRAIN/MAGIC/CULTURE/PROSPERITY_OPTIONS = engine vocabularies | 9 tests |
| `tests/lib/galleryHubs.test.js:16,21` | hubs from TERRAIN_OPTIONS + TIER_OPTIONS + 2 booleans | 15 hubs exact |
| `tests/domain/prosperityLabel.test.js:10`, `tests/domain/display/engagementNarrative.test.js:16` | import PROSPERITY_OPTIONS / TERRAIN_OPTIONS from galleryUtils | values |
| `tests/components/galleryFeaturedVisible.test.js` | `featuredSectionVisible` | 2 |
| `tests/build/generationWorkerLazy.test.js:150-170` | prose: galleryUtils.js 4,987 → 4,990 B in the gallery lazy chunk; asserts galleryUtils is NOT in the worker bundle | worker ceiling |
| `tests/components/phoneChromeFloor.census.test.js:505` | `'/gallery': { roots: 1, files: 151, floored: 669, ruled: 4, bare: 0 }` (route closure). Floored sites in the list files: GalleryList 1, GallerySidebar 1, GalleryFilterShell 2, GalleryTopbar 2, GalleryCard 9 (8 chrome + 1 prose), GalleryPage 0 | RUN: red on base, `/gallery floored 669 -> 670` (with /create, /settlements, /realm, /map, /terms, /privacy, /refunds; known, lane STATE) |
| `tests/components/mobileTapFloor.test.jsx:212-245` | Segmented with `ariaLabel="Gallery view"` ≥44 px on phone | primitive |
| `tests/copy/copy.test.js:188-193` | `gallery.pageTitle`='Gallery', `pageSubtitle` contains 'Settlements other DMs have shared', `forgeYourOwn`='Forge your own', `untitled`, `backToList` | strings |
| `tests/lib/routes.test.js:125-156,265,322`; `tests/build/prerenderRoutes.test.js:169-171,258-261`; `tests/store/appNavSsot.test.js:56`; `e2e/arrow-header.spec.js:229,240` | `/gallery` route, nav order, bare `/gallery` never prerendered (dynamic meta seam) | |
| `tests/config/pageBackgrounds.test.js:57`; `tests/config/viewGrounds.test.js:34` | `SCRIM_PROFILES.gallery === 'busy'`; view gallery resolves to `['gallery', false, true, true, 'busy']`, `ground 'today'` unless listed in VIEW_GROUNDS | exact row |
| `tests/build/washOutlines.test.js:49-60` | files in `src/styles/wash/` = WASH_NAMES (terms, privacy); `fnv` seeds 72041/57608 | adding `gallery` to WASH_NAMES needs the generator run |
| `scripts/generate-wash-outlines.mjs:38` | `PHONE_POS.gallery = '64% 0%'` already chosen | |
| `tests/build/pageBackgroundsAssets.test.js`, `tests/lint/boundBookReport.test.js`, `tests/lint/negativeAssertionAnchor.walker.test.js:330` (`pageBackgrounds.test.js: 1` anchored negative), `tests/property/dossierProseManifest.test.js:308`, `tests/ui/landingRealmTwins.test.js`, `e2e/visual-polish.spec.js:156`, `scripts/optimize-backgrounds.mjs`, `scripts/capture-landing-realm.mjs` | read pageBackgrounds.js (assets, probe) | none gallery-specific |
| `scripts/.raw-button-baseline.json:17` + `tests/lint/rawButtonBaseline.test.js` | GalleryCard.jsx is one of 28 files with a raw `<button>` (its image button, `GalleryCard.jsx:71`); file list must match EXACTLY; total raw `<button` <= `BUTTON_BUDGET = 35` | exact list, budget |
| `scripts/.observed-shape-readers-baseline.json` | content hashes of all 7 files + pageBackgrounds.js in `manifests.{execution,scan,source}Tree` (frozen at 4bd68950, already stale: GalleryList size 10301 there, 10296 now); no identity/inventory rows | provenance only |
| `scripts/mutation-sweep.sh:177-178` | GalleryList.jsx, galleryUtils.js in MUTATED_FILES (sweep refuses on uncommitted changes) | |
| `scripts/mutation-sweep.sh:2134` (#160) | perl anchor: `(        <GalleryTopbar\n.*?\/>\n)(        <GallerySidebar\n.*?\/>\n)` in GalleryList.jsx (8-space indent, adjacent) | exact text |
| `scripts/mutation-sweep.sh:2141` (#161) | anchor `  hills: 'Rolling Hills',` in galleryUtils.js | exact text |
| `scripts/mutation-sweep.sh:2162` (#164) | anchor `` return `${formatCount(value)} pop.`; `` in galleryUtils.js | exact text |
| `scripts/mutation-coverage-manifest.json` | invariants: galleryFocusOrder, galleryFilterNames.census, galleryCountWords, galleryHubBackLink = `kind: mutation` with sweep labels (P11, P12, P24, P34); galleryFilterParity, doorSites.walker, uiA11yContract.walker (`ref self-proving-meta`) = rationale; `uncoveredBaseline` 186; every test file must have a key (enumerated ≥686) | a new test file needs a row |
| `tests/lint/presumedThings.walker.test.js` (+ registers) | sweeps every JSX text/literal in src/components for "names a thing"; no row for the list files today | new words are swept |
| `e2e/support/pageProof.js:63-78,304-305` | configured-build stub answers `list_gallery_dossiers` with 6 tiles (Dunham, Cnocby, Mossgate, Black Crag, Harrowmere, Ashford); tab actions by group "Gallery view" | |
| `docs/chair/2026-12-08/seventeenth/rebuild-guard/part2-draft/page-words.table.json:157-197` (draft, not in e2e at this base) | words ceilings: `gallery-empty` 127, `gallery` 205, `gallery-maps` 28, `gallery-campaigns` 28, hubs 151/153/150 | stored figures |

### d2. Runs (by name, `sh scripts/gate-tail.sh npx vitest run <file>`)

| File | Result |
|---|---|
| `tests/lint/uiA11yContract.walker.test.js` | PASS (with doorSites: 2 files, 18 tests, gate exit 0) |
| `tests/components/doorSites.walker.test.js` | PASS. Sites: 47 rows in 4 tables (`customContent.js` 11, `guide.js` 15, `selling.js` 10, `works.js` 11); 0 name a gallery file. GalleryPage.jsx + useGalleryPageState.js are 2 of the 5 DOOR_MOUNTS |
| `tests/components/phoneChromeFloor.census.test.js` | FAIL on base (1 of 9): `/gallery floored 669 -> 670` among 13 drifts, not this lane's |

---

## (e) WHO ELSE RENDERS / IMPORTS

| Module | Importers other than the list page | Consequence |
|---|---|---|
| `GalleryPage.jsx` | `AppViews.jsx:76,210` (the only one) | also renders hubs, the public frame, party link, campaign player (`:97-166`) |
| `GalleryList.jsx` | `GalleryPage.jsx:16` only | |
| `GallerySidebar.jsx` | `GalleryList.jsx:25` only | |
| `GalleryFilterShell.jsx` (+ `SidebarSection`) | `GallerySidebar.jsx:17`; `GalleryMapsSidebar.jsx:19` (used by `GalleryMaps.jsx:24`, `GalleryCampaigns.jsx:34`, both behind doors) | shell change moves the Maps/Campaigns filter panels |
| `GalleryTopbar.jsx` | `GalleryList.jsx:26`; `GalleryMaps.jsx:25,197`; `GalleryCampaigns.jsx:35,216` | |
| `GalleryCard.jsx` | `GalleryList.jsx:24`; `GalleryHubPage.jsx:27,160` (the hubs, not this page) | a card change moves the hubs |
| `galleryUtils.js` | `GalleryList` (activeFilterCount, GALLERY_RESPONSIVE_CSS); `GallerySidebar` (vocabularies, human); `GalleryCard` (format*, populationLabel, voteCountLabel, share); `GalleryHubPage`, `GalleryMaps`, `GalleryCampaigns` (GALLERY_RESPONSIVE_CSS); `GalleryDetail` (formatDate, formatNumber, GALLERY_RESPONSIVE_CSS, human, populationLabel, shareGalleryDossier); `VoteButton` (voteCountLabel); `GalleryImage` (fallbackInitial); `GalleryReportDialog`, `GalleryComments` (REPORT_REASON_OPTIONS, formatDate); `GalleryModerationPanel` (formatDate, human); `GalleryMoreByCreator`, `GalleryMapsSidebar` (human); `src/lib/galleryHubs.js:28` (TERRAIN_OPTIONS, TIER_OPTIONS) | GALLERY_RESPONSIVE_CSS also styles the public frame (`gallery-detail-*`) |
| `useGalleryPageState.js` | `GalleryPage.jsx:18`; tests only | |
| `src/lib/gallery.js` | 18 src importers (ShareToGallery, AccountShareTakeDown, Moderation, Topbar (`GALLERY_SORT_OPTIONS`), CampaignWorldView, MapShareEditor, HubPage, Maps, Comments, Campaigns, LandingBelowFold, the hook, usePartyLiveSwitch, useGalleryShareControls, three store modules) | |
| `src/domain/worldFactOptions.js` | `galleryUtils.js:3`; `generators/steps/resolveConfig.js:29`; `domain/edit/pools.js:45` | |
| `src/lib/routes.js` | app-wide | |
| `src/config/pageBackgrounds.js` | `App.jsx` (resolveViewBackground), scripts above | |
| primitives `PageHeader` / `Segmented` / `BottomSheet` / `Button` / `IconButton` | 14 / 11 / many / all | |
| copy keys | `gallery.pageSubtitle`: GalleryPage + `HowToUse.jsx:382`; `gallery.forgeYourOwn`: GalleryPage, GalleryList, GalleryDetail, PublicDossierView; `gallery.untitled`: Card, Detail, MoreByCreator, PartyLinkView; `gallery.clearFilters`: List, Maps, Campaigns; `gallery.emptyBody`: List + guidance registry; `gallery.eyebrow`, `pageTitle`, `emptyFilteredBody`, `retry`: list only; `gallery.emptyTitle`: printed by nothing | |

---

## (g) CONTROLS AND BEHAVIOUR

### g1. Controls, top to bottom

| # | Control (element) | Signed | Does | Where |
|---|---|---|---|---|
| 1 | "Forge your own" (secondary Button, Sparkles icon suppressed icons-off) | both | `onNavigate('generate')` → `/create` | `GalleryPage.jsx:42-48` |
| 2 | Tabs Settlements / Maps / Campaigns (`button aria-pressed`) | both | local `useState('settlements')`; Maps/Campaigns show the door | `GalleryPage.jsx:55,175-205` |
| 3 | Search (`input type=search`, aria-label/placeholder "Search settlements") | both | `setSearch` → 250 ms debounce (empty = immediate) → server | `GalleryTopbar.jsx:38-61`; hook `:110-115` |
| 4 | Sort (`select`, aria-label "Sort settlements") | both | `setSort` → server `sort_key` | `GalleryTopbar.jsx:63-79` |
| 5 | Phone only: "Filters" + count Badge (BottomSheet trigger) | both | opens dialog sheet holding Clear + groups | `GalleryFilterShell.jsx:79-100` |
| 6 | "Clear" (ghost; desk sm; phone aria-label "Clear all N active filters"); shown only when count > 0 | both | `clearFilters()` → EMPTY_GALLERY_FILTERS (search and sort NOT cleared) | `GalleryFilterShell.jsx:86-95,116-125`; hook `:427-429` |
| 7 | "Yours": tick boxes "My settlements only", "My unlisted only" | signed in only | `toggleBoolFilter('mine'|'unlistedMine')` | `GallerySidebar.jsx:72-79` |
| 8 | Chip groups Size, Terrain, Magic, Culture, Prosperity (Button sm, gold when on, `aria-pressed`) | both; hidden while mine or unlistedMine | `toggleArrayFilter(key,value)` | `GallerySidebar.jsx:21-42,80-95` |
| 9 | "Surface" tick boxes ×6 | both; hidden while mine or unlistedMine | `toggleBoolFilter(key,checked)` | `GallerySidebar.jsx:96-105` |
| 10 | Card: picture (raw `<button>`, aria-label "Open <name>") | both | `openDossier(slug)` → `/gallery/<slug>` | `GalleryCard.jsx:71-139` |
| 11 | Card: name (ghost Button wrapping h3) | both | same | `GalleryCard.jsx:141-166` |
| 12 | Card: vote (VoteButton, text "N votes", aria-label "Upvote (N votes)"/"Remove upvote (…)", `aria-pressed`) | both | signed out: action error "Sign in to vote on public settlements."; signed in: `toggle_gallery_vote` RPC, patches the tile | `GalleryCard.jsx:212`; `VoteButton.jsx:5-31`; hook `:431-452`. Card never passes `isSignedIn`, so the signed-out "Sign in to vote" label never shows |
| 13 | Card: "Share" (ghost sm, title "Share this dossier") | both | Web Share, else clipboard `<origin>/gallery?slug=`; success shows "Copied" 1.6 s (also after a native share); failure says nothing | `GalleryCard.jsx:39-42,219-226` |
| 14 | Empty: "×" (IconButton glyph, label "Dismiss the gallery invitation") | both | `markGuidanceDismissed('gallery_empty_invitation')` (localStorage `sf:guidance:…`) | `GalleryList.jsx:178-182`; `lib/guidance.js:17` |
| 15 | Empty: "Forge your own" (primary) | both | → `/create` | `GalleryList.jsx:195-201` |
| 16 | Filtered-nothing: "Clear filters" (secondary) | both | `clearFilters(); setSearch('')` | `GalleryList.jsx:186-193` |
| 17 | Error: "Try again" (secondary sm, `aria-disabled` while loading) | both | `retryList()`: failed NEXT page → `loadMore`; else re-run the query; focus → count strip | `GalleryList.jsx:130-143`; hook `:396-399` |
| 18 | "Load more" (gold; "Loading..." + busy + disabled while loading) | both, when `hasMore` | `loadMore` (next 24) | `GalleryList.jsx` at the base, lines 221 to 232; hook `:351-388` |

### g2. Every filter, search and sort: what it matches

Public feed = RPC `list_gallery_dossiers(page_number, page_size=24, sort_key, search_query, filters jsonb, exclude_curated=false)`
(`lib/gallery.js:990-1011`; hook `:155`); SQL `supabase/migrations/147_gallery_tile_chain_aliveness_title_reactions.sql:199-360`
(latest definition). Client builds `filters` with `normalizeGalleryFilters` (`lib/gallery.js:1013-1030`, array keys
`:52`). All matching is SERVER side; no client-side filtering.

| Control | Param / column | Within the group | Across |
|---|---|---|---|
| Size | `filters.tier` → `r.tier in (…)` (`147:270-272`) | OR | AND with every other group |
| Terrain | `filters.terrain` → `r.terrain in (…)` (`:275-277`) | OR | AND |
| Magic | `filters.magicLevel` → `r.magic_level in (…)` (`:280-282`) | OR | AND |
| Culture | `filters.culture` → `r.culture in (…)` (`:285-287`) | OR | AND |
| Prosperity | `filters.prosperity` → `r.prosperity in (…)` (`:290-292`) | OR | AND |
| Importable | `filters.importable` → `r.importable = true` (`:313-314`) | n/a | AND |
| Has patron deity | `filters.hasDeity` → `coalesce(r.primary_deity,'') <> ''` (`:295-296`) | n/a | AND |
| Has image | `filters.hasImage` → `gallery_image_url <> ''` (`:317-318`) | n/a | AND |
| Has comments | `filters.hasComments` → `r.comment_count > 0` (`:321-322`) | n/a | AND |
| Curated only | `filters.curatedOnly` → `r.is_curated = true` (`:325-326`) | n/a | AND |
| Featured only | NOT a filter param: swaps the feed to RPC `list_featured_dossiers()` (no params), one shot, no paging; IGNORES every other filter, search and sort (`hook:148-153`; `lib/gallery.js:397-414`) | | overrides |
| My settlements only | swaps to RPC `list_my_gallery_dossiers()` (owner = `auth.uid()`), one shot; ignores filters, search, sort; search box disabled (`hook:154`; `lib/gallery.js:333-341`; `GalleryList.jsx:97`) | | overrides |
| My unlisted only | swaps to RPC `list_my_unlisted_dossiers()`, one shot, minimal tiles `{id, slug: unlisted_slug, name, tier, publishedAt, unlisted:true}`; ignores filters, search, sort; search box NOT disabled (silently ignored) (`hook:152`; `lib/galleryUnlisted.js:70-81`) | | wins over mine and featured |
| Search | `search_query`: `name ILIKE '%q%' OR gallery_description ILIKE '%q%' OR any gallery_tags ILIKE '%q%'` (`147:260-268`); raw, untrimmed; `%`/`_` act as wildcards | | AND with filters |
| Sort | `sort_key` ORDER BY (`147:344-358`), then `relevance_score desc, published_at desc`; relevance = curated 40 + votes×6 (≤120) + comments×4 (≤80) + √views (≤60) + image 8 + freshness (≤30) + aliveness/10 (≤10) (`:245-257`) | | |
| (no control) `atWar`, `populationMin/Max` | `atWar` forwarded (hubs only); population accepted by SQL, never sent | | |

Precedence in `loadList` (`hook:146-155`): unlistedMine > featuredOnly > mine > public. Facet values set before
"mine"/"unlisted" are kept in state (hidden, still counted in the badge, re-applied when the toggle goes off).
`activeFilterCount` counts every true boolean and every array value, `mine`/`unlistedMine`/`featuredOnly` included
(`galleryUtils.js:138-143`).

Sort values (`lib/gallery.js:30-42`, printed label): `relevant` Most relevant (default, `hook:82`) · `most_alive` Most
alive · `top_voted` Top voted · `most_viewed` Most viewed · `most_commented` Most discussed · `newest` Newest ·
`recently_updated` Recently updated · `population_desc` Population: high to low · `population_asc` Population: low to
high · `name_asc` A-Z.

### g3. Address bar, reload, Clear

| | Behaviour |
|---|---|
| Written to the address | NOTHING. No filter, search, sort or tab is written; `/gallery` stays bare. Opening a card pushes `/gallery/<slug>`; back pushes `/gallery` (`hook:219,411`) |
| Reload / fresh visit / shared link | Restores nothing: tab Settlements, sort Most relevant, empty search, EMPTY_GALLERY_FILTERS, page 0 (`GalleryPage.jsx:55`; `hook:82-88`). Only `?slug=` is read. The dismissed invitation persists (localStorage) |
| In-app round trip list → card → Back | `GalleryPage` is not keyed (`AppViews.jsx:210`), so the hook keeps filters, search, sort, loaded pages and tab in memory; `navigate` scrolls to top (`useRoute.js:69`) |
| Leaving to another view | unmounts: all lost |
| Clear (panel) | filters → EMPTY (incl. mine/unlisted/featured); keeps search and sort |
| Clear filters (empty panel) | filters → EMPTY AND search '' ; keeps sort |

### g4. Value lists, printed labels, and Create's words

Chip label = `labels?.[v] || human(TIER_LABELS[v] || v)`; with no `labels`, CSS `textTransform: capitalize`
(`GallerySidebar.jsx:34-36`), so the DOM text of Magic is lowercase.

| Group | Value → printed | Label source | Create's spelling | SAME? |
|---|---|---|---|---|
| Size | thorp Thorpe · hamlet Hamlet · village Village · town Town · city City · metropolis Metropolis | `TIER_LABELS`, `components/new/design.js:26-29`; values `galleryUtils.js:10` | `SIZE_LABEL`, `config/tierFacts.js:39-41`, printed as "Thorpe (min–max)" plus "Random", "Custom…", disabled " · sign in" (`ConfigurationPanel.jsx:328-338`; anon sees one fixed "Town (…)" box `:324-326`) | SAME words, different module (two copies); Create adds the population range |
| Terrain | plains Plains / Farmland · hills Rolling Hills · forest Forest / Woodland · riverside River Valley · coastal Coastal · mountain Mountain · desert Desert / Arid | `TERRAIN_LABELS` `galleryUtils.js:19-27`; ORDER from `TERRAINS` (`data/worldFactOptions.js:37-43`) | `<option>` lines `ConfigurationPanel.jsx:369-376`: Auto (from route), Plains / Farmland, Forest / Woodland, Rolling Hills, River Valley, Coastal, Mountain, Desert / Arid | SAME words; ORDER DIFFERS (gallery: Plains, Rolling Hills, Forest…; Create: Plains, Forest, Rolling Hills…); Create adds Auto |
| Culture | germanic Germanic-inspired · latin Latin-inspired · celtic Celtic-inspired · arabic Arabic-inspired · norse Norse-inspired · slavic Slavic-inspired · east_asian East-Asian-inspired · mesoamerican Mesoamerican-inspired · south_asian South-Asian-inspired · steppe Steppe-inspired · greek Greek-inspired | `CULTURE_PROFILES[k].label` via `CULTURE_LABELS` `galleryUtils.js:28-30`; order `data/worldFactOptions.js:46-49` | `CULTURAL_TRADITION_OPTIONS` = same profiles' labels (`ConfigurationPanel.jsx:32-37,383-388`) plus "Random", "Mixed" | SAME words and order. Difference: Create's "Mixed" is a storable value (`resolveConfig.js:165-173`) with no chip |
| Magic | none None · low Low · medium Medium · high High (CSS caps) | `MAGIC_OPTIONS` `galleryUtils.js:32` | no such control: Create has "Magic in the World?" Yes. Magic exists / ○ No. Historical mode (`ConfigurationPanel.jsx:484-494`) and a slider | no counterpart (census excludes it) |
| Prosperity | Struggling · Poor · Moderate · Comfortable · Prosperous · Wealthy (verbatim) | `PROSPERITY_OPTIONS` `galleryUtils.js:36` | not set on Create | no counterpart |
| Surface | Importable · Has patron deity · Has image · Has comments · Curated only · Featured only | literals `GallerySidebar.jsx:98-103` | n/a | |
| Yours | My settlements only · My unlisted only | literals `GallerySidebar.jsx:75-76` | n/a | |
| Group heads | Yours · Size · Terrain · Magic · Culture · Prosperity · Surface (CSS uppercase) | literals `GallerySidebar.jsx:73-96`; `GalleryFilterShell.jsx:27` | n/a | |

ON THE CARD the same values print differently: terrain is `human(item.terrain)` + CSS capitalize, so "Riverside",
"Plains", "Hills", "Forest", "Desert" (`GalleryCard.jsx:46,167`): NOT Create's word and NOT the chip's. Magic prints as
a tag "Low Magic" (`:50`). Tier prints `TIER_LABELS` (same as the chip).

Votes: `voteCountLabel(n)` = `` `${max(0,n)} ${n===1?'vote':'votes'}` `` ("0 votes", "1 vote", "1200 votes"; no
grouping) (`galleryUtils.js:129-132`). Printed TWICE per card: gold badge over the picture (`GalleryCard.jsx:101`)
and the vote button's text (`VoteButton.jsx:29`). Views/comments: `formatNumber` (1.2k / 3.4m) + " views" / " comments"
with no singular ("1 views") (`GalleryCard.jsx:214,217`; `galleryUtils.js:115-120`).

---

## (h) STATES

| State | Condition | Element(s) and exact words | Where |
|---|---|---|---|
| Header (always) | | eyebrow "From the community"; h1 "Gallery"; subtitle "Settlements other DMs have shared. Click a tile to read its dossier."; button "Forge your own" | `en.js:1045-1048`; `GalleryPage.jsx:35-52` |
| Signed out | `!auth.user` | no "Yours" group; vote → action error (below) | `GallerySidebar.jsx:72` |
| Signed in | `auth.user` | "Yours" group with two tick boxes | same |
| Loading first page | `listLoading && items.length===0 && !listError` | count strip "Loading settlements..."; six blank aria-hidden boxes (min-height 280) | `GalleryTopbar.jsx:98`; `GalleryList.jsx:152-161` |
| Loading more | `listLoading && items.length>0` | cards stay; `<p role=status aria-live=polite>` "Loading more settlements..."; Load more reads "Loading..." (busy, disabled); count strip "Loading settlements..." | `GalleryList.jsx` at the base, lines 216 to 232 |
| (same line on a query change) | a filter/search/sort change while cards are shown: `loadList` keeps the old cards until it settles | the same "Loading more settlements..." line shows though nothing more is loading | `hook:135-145` |
| Listed | items | grid `repeat(auto-fill, minmax(min(100%,270px),1fr))` of cards; count "N public settlements" / "1 public settlement" | `GalleryList.jsx:205-215`; `GalleryTopbar.jsx:98` |
| Empty, invitation shown | not filtered, no items, `invited` | PARCH box: italic serif "Be the first to publish one. A shared dossier gets its own page that anyone can find." + "×" (Dismiss the gallery invitation) + primary "Forge your own"; count "0 public settlements" | `GalleryList.jsx:162-203`; `en.js:1051` |
| Empty, invitation dismissed | same, dismissed | the box holds only "Forge your own" | `GalleryList.jsx:168` |
| (never printed) | | `gallery.emptyTitle` "No public dossiers yet." | `en.js:1050` |
| Filtered nothing | any active filter (incl. mine/unlisted/featured) or non-blank search, no items | "No settlements match your filters." + secondary "Clear filters" | `GalleryList.jsx:72,168-193`; `en.js:1052-1053` |
| List error | `listError` | `<div role=alert>` "The gallery could not be loaded. Try again in a moment." + beside it "Try again"; count strip empty; query failure clears cards, page failure keeps them | `GalleryList.jsx:118-145`; `GalleryTopbar.jsx:98`; hook `:165-183,374-385`; `en.js:1054-1056` |
| Action error | `actionError` (list: votes only) | `role=alert aria-live=assertive` red-stripe line: "Sign in to vote on public settlements." or the raw backend `err.message`, else "Vote could not be saved." | `GalleryList.jsx:30-44,86`; hook `:431-452` |
| Action notice | `actionNotice` (set by report/import/live on the frame; none from the list itself; cleared on backToList) | `role=status aria-live=polite` green-stripe line | `GalleryList.jsx:87`; hook `:491,515,325,409-410` |
| My settlements only | `filters.mine` | search disabled (opacity 0.6) + "Search is off in your settlements"; facet groups hidden; count "N public settlements" (the word "public" stays); no Load more | `GalleryTopbar.jsx:42-58,103-114`; `GallerySidebar.jsx:80` |
| My unlisted only | `filters.unlistedMine` | facet groups hidden; cards carry "Unlisted" badge, "0 votes", no population, "0 views", "0 comments"; count "N public settlements" | `GalleryCard.jsx:120-136` |
| Featured only | `filters.featuredOnly` | minimal tiles (no votes, description, terrain); facets still shown but ignored | `lib/gallery.js:397-414` |
| More pages | `hasMore` (= total > (page+1)×24) | gold "Load more" | `GalleryList.jsx` at the base, lines 221 to 232; `lib/gallery.js:1006-1010` |
| Render throw | boundary | "The gallery could not be shown." + "The rest of the realm stands. Try again, or turn elsewhere." + danger "Try again" | `GalleryPage.jsx:190-195`; `en.js:1165`; `FeatureErrorBoundary.jsx:104-127` |
| Tab Maps / Campaigns | door closed | "Under development" (the door) | `GalleryPage.jsx:198-205` |

---

## (f-input) THE CARD, top to bottom (`GalleryCard.jsx`)

| # | Line | Source field | Words / form | Link or button |
|---|---|---|---|---|
| 1 | Picture | `item.imageUrl` else the tier's stock painting; no tier → the name's initial on a gradient | alt = `imageAlt`/name, or stock "A painting of a typical {tier}, not of {name} itself." | inside a raw `<button>` "Open <name>" (`:71-139`; `GalleryImage.jsx:19-50`) |
| 2 | Badges over the picture | `netVotes`; `curated`; `unlisted` | "N votes" (gold); "Curated"; "Unlisted" | part of the picture button (`:87-136`) |
| 3 | Name (h3, serif) | `item.name` | name, else "Untitled settlement" | ghost Button → open (`:141-166`) |
| 4 | Meta row (CSS capitalize) | `tier`, `population`, `terrain`; `aliveness` | "Town / 2,392 pop. / Riverside" then "Living world 72" (only when stamped) | text (`:43-47,167-173`; `AlivenessBadge.jsx` at the base, lines 66 to 92) |
| 5 | Description (2-line clamp) | `item.description` (sanitised HTML) | rich text | text (`:174-190`) |
| 6 | Tags (≤5, CSS capitalize) | `governmentType`, `"<magic> magic"`, `stability`, `primaryResource`, `tags[]` | e.g. "Council", "Low Magic", "Stable", "Timber" | text (`:48-54,191-207`) |
| 7 | Reactions (top 3, >0) | `item.reactions` | label then its count, e.g. "Worth exploring" 3 (`data/galleryReactionVocab.js:22-27`) | text, `aria-label="Reader reactions"` (`:210`; `GalleryReactionChips.jsx:63-92`) |
| 8 | Foot row | `netVotes`/`voted`; `viewCount`; `commentCount`; slug; `updatedAt||publishedAt` | vote button "N votes"; "N views"; "N comments"; "Share"/"Copied"; date "Dec 8, 2026" (right) | vote Button, Share Button; rest text (`:211-230`) |

The whole card is not one link: two controls open it (picture, name); none is an `<a href>`.
