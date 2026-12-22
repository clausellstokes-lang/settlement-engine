# Create: the tables that span both pages (SITE-PAGE CREATE M1): (i), (iv), (vi), and the build order

> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.

Base `abf124ea21`. Lines cited at the base.

## (i) THE SAMPLE'S CHANGES AGAINST THE BASE (rulings/create.md and SECOND-PASS.md, rows for Basic and the first screen)

| # | Change | At the base |
|---|---|---|
| 1 | Basic on the wash at 62, outline `create` | NOT BUILT: `WASH_NAMES` is `['terms','privacy']` (src/config/pageBackgrounds.js:181); `resolveViewBackground` refuses the wash to the flow (`!today.isFlow`, :263). THE GROUND LANE'S, not a builder's |
| 2 | One sheet in place of the stacked cards | NOT BUILT: mode band ChangeModeBar.jsx:28-35; intro plate GenerateWizard.jsx:416; Character card CharacterPresetCard.jsx (PARCHMENT); Foundations band LayeredConfigurationPanel.jsx:166 + card ConfigurationPanel.jsx:291; the shadowed line GenerateWizard.jsx:491 |
| 3 | The mode switch as two chips | NOT BUILT: Segmented in a band (ChangeModeBar.jsx:46) |
| 4 | The chosen chip marked by ink, not a tick | NOT BUILT: "✓ <name>" and variant gold (CharacterPresetCard.jsx:180, 201, 208). The tick is a glyph the product prints: the word side is a question (Q3) |
| 5 | One verb: "Forge a settlement" (Basic's head) | BUILT: printed by `t('generate.introTitle')`, GenerateWizard.jsx:420 |
| 6 | "Forge a draft" | BUILT: GenerateWizard.jsx:489 |
| 7 | "Forge a town" (signed in) | BUILT (HomeHero; printed at the base) |
| 8 | "Basic" / "Advanced" for "Basic Generate" / "Advanced Generate" | BUILT (ModeSelector; printed "Basic", "Advanced") |
| 9 | "Size" for the field | BUILT: ConfigurationPanel.jsx:312 |
| 10 | "Size" as the "?" mark's spoken name | NOT BUILT: "Help: Settlement size" (HelpPopover.jsx:79 from the topic's title). A word, not layout |
| 11 | "Thorpe" | BUILT (SIZE_LABEL; printed "Thorpe (5–30)") |
| 12 | Random written one way | BUILT for Age ("Random", ConfigurationPanel.jsx:455) and the name's placeholder; Terrain's "Auto (from route)" is KEPT by RULED-10 X3 (not to build) |
| 13 | "Leave blank for a random name" | BUILT: ConfigurationPanel.jsx:294 |
| 14 | No seed field, no row of ideas | HOLDS: none at the base; nothing to build |
| 15 | Working text 14 px, labels capitals 14 (12 on a phone) | NOT BUILT: 11 px most text, 10 and 12 beside it (table (a)) |
| 16 | The "?" glyph in gold-800 #6A511F on the paper (4.35 to 6.87) | NOT BUILT: GOLD_DEEP (HelpPopover.jsx:81). For the owner's veto. HelpPopover is the Compendium's too: Create's ink goes in Create's own sheet rule (`.sg .cr-q`), the component untouched |
| 17 | One gold action on Basic | NOT BUILT: the pressed chip is variant `gold` beside the gold "Forge a draft" (2 gold faces) |
| 18 | First screen: one gold action; the three "Visit <name>" in the plain face | NOT BUILT: `variant="primary"` FoundingWorlds.jsx:97 (4 gold). THE SAME COMPONENT IS THE LANDING'S COMMONS FALLBACK (LandingBelowFold.jsx:329): a change in the component moves the landing (see (iv)) |
| 19 | First screen: the arrow after "Forge a town" goes | NOT BUILT: the visitor's button prints "Forge a town →" (HomeHero) |
| 20 | First screen: the trailing "Sign in" goes | NOT BUILT: "...Sign in to push further. Sign in ." (a button, HomeHero) |
| 21 | First screen at 390: the gauge's six stations on one row, figures 10 to 12 px (P17) | NOT BUILT (first-in.css; HomeHero's gauge, `role=group` "Settlement size") |
| 22 | The sample's unruled cuts (Basic's first deck sentence, "Grounded is the default.", the Character subtitle, the Foundations helper, the "○") | NOT BUILT and NOT TO BUILD until the chair rules (GONE rows of (f)) |
| 23 | "Start somewhere already alive." and "no two the same" cut | BUILT (neither prints; RULED-1 L10) |

## (iv) THE FOUNDING WORLDS

MOUNTS. (1) Create's first screen: `GenerateWizard.jsx:375`, `<FoundingWorlds onNavigate={onNavigate} />`, a static import
into Create's own lazy chunk, below WizardEmptyState, for visitor and signed in. (2) The landing below the fold:
`home/LandingBelowFold.jsx:69` `lazy(() => import(...))`, mounted at :329 inside `<Suspense fallback={<FoundingWorldsReserve />}>`
ONLY when the gallery fetch settles with fewer than COMMONS_MIN_REAL rows (the commons fallback); passes `onNavigate`.
Nothing else mounts it (the empty gallery does not, today).

WHAT ITS HEADER SAYS ABOUT LOADING. The image height is FIXED (120 px, `SAMPLE_PLATE_IMAGE_H`) "deliberately": the
landing RESERVES the strip's footprint (`FoundingWorldsReserve`, LandingBelowFold.jsx:262) while the lazy chunk is in
flight, and a height that followed the image would make the reserve unknowable and bring back the layout jump. The
landing's own comment (:59-68) gives why it is lazy: the component lives on Create's lazy chunk and once paid a byte
hazard (MG-3f L8); a static edge would charge the landing's first paint for useStore, the anon counter, the samples and
the migration leaf. And (:291-299) the chunk is warmed only on the path that will show it.

THE WORDS IT PRINTS. "Founding Worlds"; "Fork one of these curated settlements into your own draft, all deterministic
from their seed."; per card the name, "<tier> · <terrain>", the teaser, the tags, "Visit <name>" ("Visiting…" in
flight); the picture's alt "A <tier> of the kind <name> is"; a refusal's notice above the cards.

PROPOSAL: how one component serves a page in the grammar and a page not yet in it.
- A. A second form in the one file (`form="sheet"`, default today's path byte for byte). Cost: every branch doubled in
  one file of hard-won wiring; the default's byte identity rests on discipline; the reserve's 120 px coupling stays in
  both forms.
- B. THE CARDS SPLIT FROM THE WIRING (recommended). `useSampleFork()` (the fork: forkIdentity, the sampleFork intent,
  the refusal surface, the busy id) in its own leaf; today's `FoundingWorlds` becomes that hook plus today's markup,
  DOM byte for byte (the landing's reserve and its tests stand); a page in the grammar composes the same hook with
  `sg` devices of its own. Cost: one new module and a re-pin of nothing; the landing's lazy edge must still pull nothing
  new (a chunk check). The three guarantees (no silent refusal, a seed salted by who forks, no cap spent) stay single.
- C. Leave it whole and restyle per mount by a wrapper class. Cost: CSS reaching into a shared component's inline styles
  (`!important`), the kill list and the plate test fight it. Not recommended.
WHY B: ruling 1 (the "Visit" buttons in the plain face) is the first change that must land on one mount and not the
other: Create's first screen keeps its painting, but a change of the button's variant inside the component moves the
landing's commons fallback by pixels, which the guarantee forbids. Under B, Create's first screen and the landing keep
today's component; the "Visit" face is a property of the composition. WHAT WOULD CHANGE IT: if the chair rules that the
landing's fallback takes the plain "Visit" face too, A or even a one-line variant change would do.

THE THREE PLACES THE SAME SAMPLE TOWNS SHOW (for the ruling on the plan's cut):
| Where | Component | A press |
|---|---|---|
| The landing | `home/LandingBelowFold.jsx` GalleryCards: when the gallery is thin, the commons fallback IS `FoundingWorlds` (lazy). Also the landing's fixture of Cnocby (`home/landingFixture.js`, MiniDossierCard) with "Forge this exact town" (`home/LandingArtifacts.jsx:172`) | "Visit <name>": as on Create (below). "Forge this exact town": sets mode Basic and the fixture's config, forges the fixture's seed, navigates to Create's dossier; a refusal never navigates |
| Create's first screen | `generate/FoundingWorlds.jsx` | "Visit <name>": the sample's config with a seed salted by who forks, intent sampleFork (no cap spent; the size gate still applies), navigates to `generate` on success; a refusal prints above the cards and does not navigate |
| The Library's shelf (empty, signed out or no saves) | `SettlementsPanel.jsx:844` SampleDashboard, `settlements/SampleCard.jsx` ("Visit <name>", :91) | the same fork (`SettlementsPanel.jsx:153`), then: signed in and able to save, the result is SAVED to the Library and made the active save; a size refusal opens the purchase dialog; then navigates to `generate` |

## (vi) THE PARTS BASIC SHARES WITH ADVANCED (so the two builders do not meet unknowingly)

SHARED, ONE FILE FOR BOTH: `src/components/GenerateWizard.jsx` (the pre-generate branch :388-501: the column, the mode
bar, the loaded banners, the intro plate and its deck (the mode picks the subtitle), the forge button, the line under
it, the refusal and error); `generate/ChangeModeBar.jsx`; `generate/LayeredConfigurationPanel.jsx` (the Foundations
band; the Advanced bands); `generate/CharacterPresetCard.jsx` (the `advanced` prop adds the sliders and Random/Custom);
`ConfigurationPanel.jsx` (the Foundations grid; `showFineTune` adds Advanced's fold); `generate/WizardLoadedBanners.jsx`;
`generate/ClerkNote.jsx`; primitives `Button`, `Segmented`, `PageHeader`, `RefusalNotice`; `compendium/HelpPopover.jsx`
(the "?"). ADVANCED ALONE: `WizardCloseout.jsx`, `PrioritySliders.jsx`, `ResetConstraintsButton.jsx`,
`PlaceInRegionCard.jsx`, `InstitutionalGrid.jsx`, `ServicesTogglePanel.jsx`, `TradeDynamicsPanel.jsx`,
`primitives/DesktopOnlyGate.jsx`, `primitives/Disclosure.jsx` (Advanced's folds). Basic has no file of its own: every
Basic file is Advanced's too.

## THE PROPOSAL IN BUILD ORDER (one unit a push; the guards first)

| Unit | What | Guard (red first or shown to bind by a plant) | Files | READ (and READ LESS) |
|---|---|---|---|---|
| 0 | GUARDS, no product change | (1) the Basic census: renders the form free and paid, asserts part0/basic.md (ii)'s 37 controls, order and choices (and 43 unfolded); binds: plant a reordered choice. (2) the behaviour arms of (v) 1, 3, 4 (2 is held). (3) the first screen's control count (6 visitor, 12 signed in) | new tests only | read basic.md (ii), (v); first.md (ii). NOT the sample, NOT the roadmap |
| 1 | THE GROUND (not a builder's) | the ground lane's | pageBackgrounds.js, App.jsx | wait for its join |
| 2 | THE SHARED FRAME (one builder for both forms): the column becomes `.sg` / `sg-sheet` (1040), the mode chips, the head as `sg-head` + `sg-deck`, the button in `sg-actions`, the line under it as `cr-after`, the error and refusal as `sg-notice`; the page's own sheet `src/styles/createForms.css` from extra.css's shared rules | the grammar's arms (root, no corner/fill/shadow of its own) on both modes; `createHeadersOnPlates` re-pinned FOR THE OWNER'S SIGNING | GenerateWizard.jsx (:388-501 only), ChangeModeBar.jsx, the new stylesheet | read basic.md (b), (iii), common (vi); extra.css's `.cr-modes`, `.cr-chip`, `.cr-after`, `.cr-section`. NOT Advanced's fragment beyond its head |
| 3 | BASIC'S BODY: the Character section, the Foundations section, the field grid (`cr-grid`, `sg-field`), the "?" ink (`.sg .cr-q` gold-800, for the veto), one gold action (the pressed chip in ink) | census guard green; text equal (proof tool); the plate test's Foundations rows | CharacterPresetCard.jsx (basic path), LayeredConfigurationPanel.jsx (the Foundations band), ConfigurationPanel.jsx (the grid only; the door site held: customContent table + doorSites walker) | read basic.md (b), (f), (g), (h); basic.html; extra.css `.cr-grid`, `.sg-field`, `.cr-q`, `.cr-group`. NOT the Advanced bands (M2's builder) |
| 4 | ADVANCED'S BODY | M2's | | |
| 5 | THE FIRST SCREEN: the "Visit" buttons' plain face by the split of (iv) B; the 390 gauge on one row (first-in.css) | first-screen count guard; the landing equal to the pixel (proof tool, home) | FoundingWorlds.jsx split + a new hook leaf; HomeHero.jsx (the gauge's 390 rule only) | read (iv), first.md, first-in.css. NOT the landing's files beyond LandingBelowFold.jsx:55-70, 255-335 |
| W | WORDS (a words seat, not a builder): the arrow, the trailing "Sign in", the "?" spoken names, the tick | copy pins | HomeHero.jsx, HelpPopover topics, CharacterPresetCard.jsx | |

The ground's own mechanism (the view's pages `first`, `basic`, `advanced`, `settlement`) is the ground lane's and comes
before unit 2; the wait and the made settlement are not rebuilt.
