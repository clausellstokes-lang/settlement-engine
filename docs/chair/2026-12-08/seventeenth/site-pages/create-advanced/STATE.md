# SITE-PAGE CREATE M2 (Advanced): STATE

Base: `abf124ea217920e1b17139817cf032f743b6d2c7` (the join `lane/fourth-join-2026-12-06`; `git merge-base --is-ancestor 6d19681de0 HEAD` HOLDS). Branch `lane/site-page-create-advanced-2026-12-08`. Written 2026-12-08T21:18Z. A MEASURE seat: no product file and no test changed.

## DECIDED FOR THIS FAMILY (the seating prompt, recorded)
- Basic and Advanced go onto the wash at 62 percent, each form on one sheet in place of three stacked cards. The first screen keeps its full painting.
- The ground's mechanism is the ground lane's: the view `generate` gets pages `first`, `basic`, `advanced`, `settlement`; Create's lane lists `basic` and `advanced`, outline name `create`; the painting under a form stays the mode's scene.
- Sliders in one ink. The closing chips become a field list. One gold action on the screen. The services search stands first over the service rows, with a label. The upgrade is offered where the gated feature sits; a selling control's words, lock and order of states are not layout. The "?" stays exactly as Create draws it. The size's label is "Size". "Random" one way. No seed field, no row of ideas.
- A person's draft is never put at risk; the ask before an unsaved draft is discarded stays.

## TOOLS (in `tools/`)
- `census.mjs`: table (ii). Reaches Advanced as a person does (signed in: the "Advanced" card on `/create`), walks the form column in DOM order (headings, folds, controls: label, kind, choices, value, disabled), folds closed and then every fold opened; the page's screens. Output `part0/census/census-<who>-<width>.json`. Mock accounts (`settlement_mock_auth`), served base build on 4181, requests off localhost 0.
- `words.mjs`: table (f), the fragment's text runs beside the census's printed lines; output `part0/f-words.md`.

## (f) THE WORDS (`part0/f-words.md`, by script; marks below hand-set from the rulings, by search)
149 fragment strings: 121 SAME, 17 CASE (a class sets case, no word changes), 11 marked:
| Fragment | Mark | Source |
|---|---|---|
| "1 · Foundations", "2 · Institutions, services & trade" | RULED C3 (RULED-1:113): "Foundations", "Institutions, services and trade" | built at base (LayeredConfigurationPanel.jsx:167, :194) |
| "Random (from route)" | RULED X3 (RULED-10:52, KEPT "Auto (from route)") | built (ConfigurationPanel's terrain select) |
| "Ready to forge" | RULED C4 (RULED-1:114): "Your settings" | built (WizardCloseout prints YOUR SETTINGS) |
| "Pick an archetype to shape the five priorities, choose Random..." (desk line) | THE PRODUCT'S: no ruling; the product prints "Pick a settlement archetype to shape it in one tap" | words are not taken from a fragment |
| "Hard constraints are best set on desktop." and its body | THE PRODUCT'S (the fragment adds a full stop to the title; the product's DesktopOnlyGate title holds) | LayeredConfigurationPanel.jsx:214-215 |
| "Assign this settlement...", "Upgrade", "Available at launch" | BEHIND A CLOSED DOOR: the free teaser is withheld while `realm` or `custom-content` is closed (PlaceInRegionCard.jsx:66); the words are the product's | door table `tests/helpers/doorSites/customContent.js:15` |
| **"Search services"** (the search's visible label) | **SAMPLE-NEW**: the product's search has only its placeholder and aria-label "Search services…" (ServicesTogglePanel.jsx:171, ControlsStrip.jsx:45-46) | for the chair |
| **"Institution", "Allowed", "Services"** (the ruled table's column heads) | **SAMPLE-NEW** (the script marked them SAME on a substring; checked by hand: the product prints no column heads, each group row prints "N allowed" / "N forced" inline, ServicesTogglePanel.jsx:200-232) | for the chair |
GONE (the product prints them with every fold closed at 1440; the fragment does not; no ruling names them, so each STAYS in the nearest device until ruled):
- **"Create"**, the crumb before the mode switch (a control: aria-label "Create, change mode", returns to the Create landing; ChangeModeBar.jsx). Also a (g) question.
- **"size, route, culture: the essentials"** (Foundations' subtitle, LayeredConfigurationPanel.jsx:170).
- **"force or forbid specifics"** (the constraints' subtitle, :196).
- **The premium "Place in Region" form**: "CAMPAIGN / REGION", "Unassigned (keep it standalone)", "No campaigns yet. Create one in the Library, then return here." The fragment draws only the free teaser; premium and staff see the picker (PlaceInRegionCard.jsx:86-143). A state (h) to compose by the same devices (a field in the field grid).
- Paired, not gone: "Pick a settlement archetype..." (row above), "SETTLEMENT NAME (OPTIONAL)" (case), "Auto (from route)" and "YOUR SETTINGS" (ruled), "▸" (the fold's glyph, drawn by CSS in the sample).

## (i) THE SAMPLE'S CHANGES AGAINST THE BASE (rulings/create.md and SECOND-PASS.md, for Advanced)
| Change | At base | Where |
|---|---|---|
| One sheet on the wash in place of stacked cards | NOT BUILT | the column GenerateWizard.jsx:392 (PAGE_MAX, padding SP.xl 0); intro plate :416 (CARD, BORDER); bands LayeredConfigurationPanel.jsx:166, :192 (CARD_HDR); Disclosure cards; PlaceInRegionCard.jsx:51 (3 px GOLD left stripe, CARD) |
| Mode switch as two chips | NOT BUILT | ChangeModeBar.jsx (Segmented in a CARD_HDR bar, with the "Create" crumb) |
| Chosen chip marked by ink, no tick | NOT BUILT (the tick is printed: "✓ Random") | CharacterPresetCard.jsx:180, :208, :226. A printed glyph: ruled (accepted), listed for the owner's veto |
| One verb: "Forge a settlement", "Forge a draft" | BUILT | GenerateWizard.jsx:489; the h2 from `generate.introTitle` |
| "Size" for the field and the closing list | BUILT (the field prints SIZE) | ConfigurationPanel |
| "Size" in the "?" mark's spoken name | NOT BUILT: aria-label "Help: Settlement size" | ConfigurationPanel's HelpPopover for the size field (a ruled word: a words commit) |
| "Thorpe"; "Random" one way | BUILT | the size select; terrain "Auto (from route)" kept by RULED-10 X3 |
| Sliders in one ink | NOT BUILT: FIVE hues, PrioritySliders.jsx:34-38 (#A0762A, #8B1A1A, #5A2A8A, #1A5A28, #4A1A4A via `swatch`), drawn at :72 (`accentColor`) | |
| Closing chips as a field list | NOT BUILT | WizardCloseout.jsx (the GOLD_BG chips; gone from the file since SITE-PAGE CREATE V row 3, `993b63854`) |
| Services search first, with a label | HALF: the search exists and stands first in its strip; NO visible label (placeholder only) | ControlsStrip.jsx:42-48; label words SAMPLE-NEW |
| Service rows as a ruled table | NOT BUILT (rows are ghost buttons with inline counts; no column heads) | ServicesTogglePanel.jsx:190-232; heads SAMPLE-NEW |
| One gold action on the screen | NOT BUILT when a grid is open: the chosen filter pill is `variant="gold"` | ControlsStrip.jsx:75 (shared by the three grids) |
| "?" glyph gold-800 on paper, drawing unchanged | NOT BUILT: GOLD_DEEP | compendium/HelpPopover.jsx:81 (SHARED with the Compendium: keep apart for Create, never change under the other) |
| "Leave blank for a random name" | BUILT (placeholder prints it) | ConfigurationPanel |
| No seed field, no row of ideas | BUILT (none in the census) | |
| The phone notice as a notice | NOT BUILT (DesktopOnlyGate card) | LayeredConfigurationPanel.jsx:211-218 |
| Folds drawn as ruled folds (summary + hint) | NOT BUILT (Disclosure primitive, shared) | primitives/Disclosure.jsx: use it as is or cease to use it |

## (ii) THE CENSUS (`part0/census/*.json`; the guard's expectation)
Order with every fold closed, free at 1440 (52 items): mode bar (Create crumb; Basic; Advanced pressed) / h2 "Forge a settlement" / Character: Random (pressed) and 16 archetypes in 6 groups, then Custom (18 chips) / 5 ranges Economy, Military, Magic, Religion, Criminal (5 to 95, 50, "Medium, setting 50") / Foundations: name (text, empty), Size (Random; Random, Thorpe (5–30), Hamlet (20–100), Village (75–400), Town (300–2,500), City (2,000–15,000), Metropolis (15,000+), Custom…), Trade route (Random; Random, Road, River, Port, Crossroads, Isolated, Mountain Pass), Terrain (Auto (from route); + 7), Cultural tradition (Random; Random, Mixed, 11 traditions), Generated themes (Grounded; Heroic, Grounded, Grim, Custom boundaries), Age (Random; Random, Newly founded, Custom years), Regional threat (Random; Random, Safe Heartland, Active Frontier, Embattled Region), Magic in the world (Yes. Magic exists; + "No. Historical mode"); 7 "?" marks / fold Fine-tune / Institutions, services and trade: Clear all (disabled while nothing is set), folds Institutions, Available services, Trade dynamics / (premium and staff: Campaign / region select, 53 items) / Forge a draft.
Every fold open (free 1440, 392 items): Fine-tune 36 buttons; Institutions a search, 19 buttons; Available services a search, 8 buttons (Force all, Reset, Exclude all, Expand all, Collapse all, All / Forced / Excluded) and **265 service groups** (one toggle each, sorted by key, ServicesTogglePanel.jsx:189), each opening its services; Trade a search, 11 buttons. FOUR selects carry no programmatic label (Size, Trade route, Terrain, Age: `label` empty in the census; their names are printed beside them only): a finding, not this lane's to cure unless the builder's sheet re-wires labels.
At 390 (free and premium alike, 40 items): no sliders, no Custom, no Random chip; Balanced is pressed; no Fine-tune, no constraints, no Place in Region; the desktop notice. Anon: NOT REACHED by the tool (a visitor gets no mode card on `/create` and the account menu has no sign-out); from source, a visitor sees every control above drawn and DISABLED under one `fieldset`, with the refusal notice above (LayeredConfigurationPanel.jsx:132-147, held by tests/ui/anonPreGenLocked.test.jsx). How a visitor reaches Advanced at all is a QUESTION.
Screens at base: 1440 folds closed 2.62 (free) / 2.79 (premium); every fold and every service group open 56.8 / 57.0. 390: 3.16 closed. The sample's figures: 4.6 at 1440 (3.9 with the services fold closed), 4.6 at 390.

## (iii) THE SERVICES SEARCH
Today: ServicesTogglePanel.jsx renders ControlsStrip (search input, placeholder and aria-label "Search services…", a clear "×"; sticky at the strip's top) over 265 groups from `INSTITUTION_SERVICES` (data/tradeGoodsData) for the institutions of the current catalogue (`selectCurrentCatalog`, `selectTierForGrid`). The filter is already in the browser (`useState`, :62; matched on group key, service name and description, :138-144), stores nothing, calls nothing; a service's force or exclude lives in the store's toggles and is untouched by a search. Empty result: "No services match \"<search>\"" (:187); no services at the size: EmptyState "No services at this size." The strip counts "N forced · M excluded".
PROPOSAL: keep that filter as it is; give the input a visible `<label>` (words SAMPLE-NEW, the chair's), keep the aria-label equal to the label, and set the strip first under the fold's hint as the sample does. Add a live region (`role=status`) that says how many groups match and how many services are on, so a switched-on row filtered out is still counted (the words for it are SAMPLE-NEW: none written here). Keyboard: Tab reaches the input first, Escape clears (a new behaviour: the chair's word). No new dependency.

## (iv) THE COLUMN (from the source and the census)
GenerateWizard.jsx:392: `maxWidth: PAGE_MAX`, centred, column flex, gap SP.xl, padding SP.xl top and bottom; the census measures the column 1200 wide at left 120 (1440) and 366 at left 12 (390). Cards that move into the sheet: the mode bar (ChangeModeBar), the intro plate (:416), the Foundations and constraints bands, every Disclosure's card, PlaceInRegionCard, WizardCloseout, the forge button and its subline. When main loses its padding the sheet (1040 working) carries it.

## (v) SELLING CONTROLS AND LOCKS
Place in Region: premium and staff see the campaign picker (deity picker withheld while `custom-content` is closed, :88). Free: nothing while `realm` or `custom-content` is closed (:66, both closed at base); with both open, the teaser and "Upgrade", disabled with "Available at launch" while purchases are closed (`VITE_PURCHASES_OPEN`, :40, :75-78), opening the purchase modal when open. Door tables: `tests/helpers/doorSites/customContent.js:14` (ConfigurationPanel, "Use my custom content", withheld) and :15 (PlaceInRegionCard). Visitor: the whole form locked (above). Door-open and purchases-open builds: NOT YET MEASURED (resume plan).

## (vi) BEHAVIOUR A LAYOUT CHANGE MUST NOT MOVE (arms a builder writes)
1. Same choices, same request: the panel's own law (LayeredConfigurationPanel.jsx:11-13, `generatorGoldenMaster`). Arm: set a fixed config through the store, press Forge, capture the argument the store's `generate` receives (or the config at the call), base beside tip, equal.
2. A mode press before forging (ChangeModeBar, `setWizardMode`): the configuration stays in the store; no draft exists to lose. A mode press under the dossier (ModeSelector `onModeChange={requestExit}`, GenerateWizard.jsx:658-661): signed in with an unsaved draft opens "Leave this draft?" (:669-679); a visitor or a saved draft goes straight on (:268-276). Arm: both paths.
3. The forge button: "Forge a draft"; while generating disabled, busy, "Forging…" (:482-490); a refusal raised here shows RefusalNotice with Sign in (:464-472), else an error note. Arm: the three states.

## (vii) THE SHARED PARTS (Basic and Advanced both render)
GenerateWizard.jsx, ChangeModeBar.jsx, LayeredConfigurationPanel.jsx, CharacterPresetCard.jsx, ConfigurationPanel.jsx (with compendium/HelpPopover.jsx, primitives/Disclosure.jsx, generate/ClerkNote.jsx), primitives/RefusalNotice.jsx, primitives/Button.jsx, PageHeader.jsx. Advanced only: PrioritySliders.jsx (inside CharacterPresetCard), InstitutionalGrid.jsx, ServicesTogglePanel.jsx, TradeDynamicsPanel.jsx, ControlsStrip.jsx (the three grids), ResetConstraintsButton.jsx, PlaceInRegionCard.jsx, WizardCloseout.jsx, primitives/DesktopOnlyGate.jsx. The two builders meet in GenerateWizard, LayeredConfigurationPanel, CharacterPresetCard and ConfigurationPanel: one owner each, or Basic first and Advanced after.

## PROPOSAL IN BUILD ORDER (one unit a push)
1. GUARDS, red first: the census guard (same fields, order, choices, values before and after, from `part0/census`, at 1440 free/premium and 390), the request arm (vi.1), the draft arms (vi.2), the forge arms (vi.3). Files: one test file. READ: this STATE, census.mjs. NOT: the grids' internals.
2. THE SHEET (shared with Basic: after Basic's unit, or by Basic's builder): GenerateWizard's column and intro plate, ChangeModeBar as chips, the bands as headings. READ: recipe, GRAMMAR.md, the sample's extra.css A-D. NOT: the grids.
3. CHARACTER: ink chips (the tick, a ruled glyph, listed for the veto), sliders in one ink. Files: CharacterPresetCard.jsx, PrioritySliders.jsx, a create stylesheet under `.sg`.
4. FOUNDATIONS AND FINE-TUNE: the field grid, the "?" at gold-800 kept apart from the Compendium's HelpPopover, "Help: Size" (a words commit). Files: ConfigurationPanel.jsx (door table row: run its tests and the walker).
5. THE CONSTRAINTS (where the form divides): folds, ControlsStrip's label and one-gold pills, the services as a ruled table (heads wait on the chair). Files: ControlsStrip, ServicesTogglePanel, InstitutionalGrid, TradeDynamicsPanel. READ: (iii).
6. PLACE IN REGION AND THE CLOSE: the stripe goes, the field list, the phone notice. Files: PlaceInRegionCard (door table row), WizardCloseout, LayeredConfigurationPanel:211-218.

## REDS ON THE JOIN THAT ARE NOT THIS LANE'S (said once)
moduleScopeCwdRatchet (30 against 29), washOutlines' negative-assertion walker, phoneChromeFloor, the sovereignty census's count, the doc counts.

## RESUME PLAN (STOP at table (a))
Done: (f), (i), (ii) at 1440 free/premium/staff and 390 free/premium, (iii), (iv) from source, (v) from source, (vi), (vii), the build order. Not done: (a) the recipe's measures (scrollCost, printMeasure, words, type, contrast) at both widths; (b) the map row by row against the grammar's devices; (c) ids and anchors (`data-section-id` config/institutions/services/trade; `place-campaign`, `place-deity`); (d) the pins (createHeadersOnPlates, layeredConfigurationPanel, generateWizardFocus, anonPreGenLocked, the door tables); (e) who else renders each component; (g) the controls table in full; (h) the states beyond those above; a second build with every door open and `VITE_PURCHASES_OPEN=true` in a scratch worktree to measure (v). To resume: `npm ci && npm run build`, serve `dist` on 4181, `node tools/census.mjs --who free --width 1440 --out part0/census`.

SITE-PAGE CREATE M2 STOP (a)
