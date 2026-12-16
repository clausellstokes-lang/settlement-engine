# STRICT D: STATE (the Gallery; lane `lane/strict-d-2026-12-16`)

Seat: STRICT D 1, seated 2026-12-16 by the twenty-first chair (session_019yED1Q88q87QZZumdG6rAK). Base:
`a22f00d47ab828099adefa4de806af634cf121b8` (THE SIXTH MERGE, the tip of `lane/fifth-join-2026-12-13`). Start file
`docs/chair/2026-12-14/twentieth/prompts/STRICT-D-GALLERY.txt` with `START-STRICT-PASS.txt` beside it (record at
`d2d384f9a4337d19fa14142e51c72a5f2b869d6d`); the start file's sha256 matched (`e0dffe40...5e0c`).

## Done
1. THE ONE MERGE of the seating's (ii): `lane/gallery-visitor-2026-12-15` at
   `50c57f8832880c5b7ba2a8733e0086b1550b7d6f` merged at `d59c7dbec79d620fbbd740fb8892c93f362d57c0`. ONE MEETING:
   `src/copy/landing.js`, the comment above `commons.votes` (the like words); that lane's lines taken, its unit (44).
   No other file met. Pushed at `1c0f4ab727c67c69328ce37b54933cd525dd9bdb`.
2. TABLE.md (this folder): every line of the surface, measured on the running page (the configured dev server and a
   stand-in backend, at 1,440 and 390, in every state Part 1 names); 109 rows: 47 kept, 39 rewritten, 3 gone, 8 held,
   10 another's, 2 unreached. The letters (Part 2): nothing under the floor; one small-capitals label at 12 px at 390,
   at the floor. The second pen read it (Part 5): 18 marks, each answered.

3. THE BUILD: every REWRITTEN and GONE row of TABLE.md built (33 and 3), in `src/components/gallery/GalleryList.jsx`,
   `GalleryListCard.jsx`, `GallerySidebar.jsx`, `GalleryTopbar.jsx` (`GalleryFindFields`, `countWords`,
   `searchOffWords`), `GalleryHubPage.jsx`, `galleryUtils.js` (`MAGIC_LABELS`, new), `src/lib/galleryHubs.js`
   (titles, a `link` field), `src/lib/gallery.js` (two sort words), and this surface's keys in `src/copy/en.js`
   (`errors.galleryCollection`, `errors.galleryView`, `errors.galleryLoadFail`, `gallery.emptyFilteredBody`,
   `gallery.loadError`, and `gallery.showAll`, new). No held row built. No size and no ink changed; the two printed
   labels (D12, D15) take the grammar's own `.sg-field-label`. Pictures after the build beside this file:
   `list-1440.jpg`, `list-390.jpg`, `hub-town-1440.jpg` (stand-in backend; the footer across the middle of a full-page
   shot is the fixed footer, not the page).
   AT BUILD, D35 to D41 (the terrain ticks in sentence case) were KEPT: `tests/design/galleryFilterNames.census.test.jsx`
   guards the ticks equal to Create's words; the table says so and sends it to the chair. D77 likewise (the
   settlement page's "pop.").

4. THE CHAIR'S RULINGS OF 08:59 UTC (by message; TABLE.md Part 4b) BUILT: "Only unlisted" (D31); the count with no
   "public" (D58: `countWords` and both strips' default qualifier now none; the maps' and campaigns' strips pass
   "shared" as before); "No settlements yet." (D63); the collections' lines (D93 to D95) in `src/lib/galleryHubs.js`;
   "No settlements here yet." (D99); "Sign in to like." (`errors.signInToVote` and the same literal in
   `src/hooks/useGalleryPageState.js`, D71 and D100); "Back to the Gallery" (`gallery.backToList`, D89); the stock alt
   without "itself" (D74). WAITING: the terrain words over Create and the Gallery (D35 to D41), on the seventh merge's
   sha from the chair.

5. THE CHAIR'S MESSAGE OF 09:25 UTC: d78d1303 and b830323c ACCEPTED for the eighth merge. THE SEVENTH MERGE
   (`lane/fifth-join-2026-12-13` at `828f1782537257e76503406fe31445884ffd9e7e`) merged in at
   `929a06a7a1250fb803808531d09f1a33181dd757`: no conflict, git's own merge. THEN, at
   `fdb50553a67617cabad388ab88816341fee29952`, D35 to D41 with D91 and D105 in one commit: Create's terrain options
   (`src/components/ConfigurationPanel.jsx`, as the seventh merge left them) and the Gallery's `TERRAIN_LABELS` in
   sentence case ("Plains / farmland", "Forest / woodland", "Rolling hills", "River valley", "Desert / arid"); option
   values unchanged. RED FIRST: the Gallery's side alone reds the census, 1 of 2; both sides green it. By name after:
   Create's two censuses, the section search, the Gallery's pins, the hubs, the walker: 205 green, 4 skipped.
   "Unlisted" words (D31 and any other) are no longer this seat's: another builder carries the owner's new Public /
   Private link model; they stand as built.

## CHOICES MADE, FOR STRIKING
- D58: the default qualifier of `countWords` and of the strips' `countQualifier` is now none, so no strip says
  "public" unless a caller passes it; the strip's own look test still passes "public" itself and is unchanged.
- D71: the hook's literal moved with the key it equals (the like's sign-in line), the one ruling covering both pages;
  its two siblings (react, report: the visitor's page) are not touched.
- D94: the terrain's word lowered from the collection's own `terrainWord` (the tick's word before " / ").

## Pins moved with their strings (old beside new; for the one signing, N-96 (c))
- `tests/components/doorsCuresGalleryFilters.test.jsx`: button 'Clear all' to 'Clear filters'; fold 'Surface' to 'Show
  only'; ticks ['Importable', 'Has image', 'Has comments', 'Curated only', 'Featured only'] to ['Importable', 'With an
  image', 'With comments', 'Curated', 'Featured'] (and with 'Has patron deity' to 'With a patron deity').
- `tests/components/gallery/galleryHubPage.test.jsx`: heading 'Forest Settlements' to 'Forest settlements'; nav
  /more gallery collections/i to /^more collections$/i; link 'Settlements at War' to 'Settlements at war'; the no
  " Settlements" link check to sentence case; 'That gallery collection does not exist.' to 'This collection does not
  exist.'; 'Browse the full gallery' to 'Go to the Gallery'.
- `tests/design/galleryHubForm.test.jsx`: h1 'Forest Settlements' to 'Forest settlements'; nav as above; the
  not-found line and its button as above.
- `tests/copy/smallestSizeOneWord.test.jsx`: a size's title `${word} Settlements` to its plural (Thorpes ...
  Metropolises), with the size's word now pinned on its link; the Thorpe anchor read from the link.
- `tests/design/galleryCardVote.test.jsx`: 'Like (14 likes)' to 'Like Dunham (14 likes)'; 'Remove like (1 like)' to
  'Remove like from Dunham (1 like)'.
- `tests/design/galleryCardCountWord.test.jsx`: 'Like (1 like)' to /^Like .+ \(1 like\)$/; the share button found by
  'Share', was 'Copy link'.
- `tests/design/galleryListingForm.test.jsx`: the share button found by 'Share', was 'Copy link'.
- `tests/design/galleryListGuards.test.jsx`: filter 'Has image' to 'With an image' (two places); combobox 'Sort
  settlements' to 'Sort settlements by'; the clear's spoken names {desk 'Clear all', phone 'Clear all 1 active
  filters'} to 'Clear filters' at both.
- `tests/components/galleryPage.test.jsx`: button 'Like (4 likes)' to /^Like .+ \(4 likes\)$/ (the case then reaches
  its base red, with the base's own message).
- `e2e/gallery-card-foot.spec.js`: button 'Copy link' to /^Share /; the foot's last words 'Copy link' to 'Share'.
- `e2e/link-sign-census.spec.js`: the Gallery's wait for 'Copy link' to 'Share' (exact).

- Upon the rulings: `tests/components/galleryPage.test.jsx` 'Back to gallery' to 'Back to the Gallery' (two; the cases
  reach their base red with the moved word); the empty line's comment. `tests/copy/copy.test.js` backToList to 'Back to
  the Gallery'. `tests/components/gallery/galleryHubPage.test.jsx` 'Sign in to like public settlements.' to 'Sign in to
  like.'. `tests/components/galleryListErrorSurface.test.jsx` '1 public settlement' to '1 settlement', and the two
  absences ('0 public settlements', '1 public settlement') to '0 settlements', '1 settlement'.
  `tests/design/galleryListGuards.test.jsx` '2 public settlements' to '2 settlements' (two). `tests/copy/smallestSizeOneWord.test.jsx`
  the size's line to `D&D settlements of ${word} size, shared by their DMs.`. `tests/design/galleryHubForm.test.jsx`
  the empty line to 'No settlements here yet.'. `tests/ui/galleryVisitorGuarantee.test.jsx` the absent /back to
  gallery/i to /back to (the )?gallery/i (so the absence still reads the word printed today).
  `tests/components/galleryPageErrorBoundary.test.jsx` 'The gallery could not' to 'The Gallery could not' (D10).
  `e2e/phone-horizontal-overflow.spec.js` the hub's back link 'Back to gallery' to 'Back to the Gallery' (not run here:
  a wide browser file).

- Upon the terrain words: `tests/components/createBasicCensus.expected.json` (10 strings) and
  `tests/components/createAdvancedCensus.expected.json` (20 strings): "Plains / Farmland", "Forest / Woodland",
  "Rolling Hills", "River Valley", "Desert / Arid" to "Plains / farmland", "Forest / woodland", "Rolling hills", "River
  valley", "Desert / arid", nothing else. `tests/design/galleryListGuards.test.jsx` the filter 'River Valley' and the
  quiet line 'Town · River Valley · 141 pop.' to 'River valley'; `tests/design/galleryListingForm.test.jsx` the quiet
  line likewise. The census itself moved no pin (it reads Create's file).

## SIGNED BY THE SEAT (N-96)
- The choice under (b): D35 to D41 kept at build by their guard rather than the guard re-aimed (the cheaper and the
  only one the rules allow).

## Runs
- By name: the 29 files of the Gallery's pins, the copy, the hubs, the build's routes, the walker and the waits'
  ratchet: 272 green, 5 skipped, 4 red, each red on the base with the same message (below). The app-voice walker
  green. eslint clean on every changed file (one warning, `onNavigate` unused in `GalleryList.jsx`, on the base).
- Browser, by a scratch config on the container's browser: `e2e/gallery-listing-form.spec.js` and
  `e2e/gallery-fold-head.spec.js` green; `e2e/gallery-card-foot.spec.js` red in its four cases at "a control of the
  foot breaks over two lines" (the like's "0"), red the same on the base.

## TO FIX AFTERWARDS (not this seat's)
- `tests/lint/errorCopyBaseline.test.js` (2 cases: `SingleDossierSuccessPage.jsx`) and `tests/lint/proseNumerics.test.js`
  (2 cases: 169 rows against 168), red the same on the pre-build tip `eb59700b`.
- `npm run check:tail` (once, 08:50 UTC): exit 1 at `validate:packets`, on files this lane never touched (`DA-A4`
  symbols missing from `src/components/settlement/VersionsTab.jsx`, `DOM-3` from `src/copy/pricingPage.js`, `EM-D0c`
  from `src/components/primitives/BottomSheet.jsx`); the gate stops there, so its later steps were not reached.
- `tests/components/galleryPage.test.jsx`: "renders filterable cards and opens a gallery detail page" and "reports a
  settlement from the detail view when signed in" (no "Back to gallery" on the visitor's page as built).
- `tests/design/galleryCountWords.test.jsx`: "the public frame gives the population in the dossier's one form".
- `tests/lint/loadingNarrationRatchet.test.js`: "silent fallback={null} boundaries across src/ stay at exactly 36".
- `e2e/gallery-card-foot.spec.js`: its four cases, the like's figure measured as two lines.

## Optional follow-ups (named, not built)
- `GalleryCard.jsx` and `VoteButton.jsx` are mounted by no page (D109).
- A collection page's failed read offers no act (D98).

## RESUME PLAN (for a successor on another account)
1. Check out `lane/strict-d-2026-12-16`; its remote tip must be the sha the chair last read from this seat.
2. Read COMMON-TWENTIETH.md, COMMON-TWENTY-FIRST.md, the seating message in the twenty-first chair's `seats/`, the
   start file and START-STRICT-PASS.txt, and X-7 onward of CHAIR-HANDOFF-TWENTY-FIRST.md.
3. ALL RULED WORK IS BUILT AND PUSHED; THE SEAT HOLDS for the chair's next word (tip: this file's last commit on the
   lane). Nothing of this surface waits but what the chair sends; "unlisted" lines are another builder's.
