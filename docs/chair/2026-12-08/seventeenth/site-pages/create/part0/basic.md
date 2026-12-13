# Create, BASIC: part 0 (SITE-PAGE CREATE M1, measure seat)

Base `abf124ea217920e1b17139817cf032f743b6d2c7` (the join, holding the draft cure 6d19681de0: HOLDS). Built by the proof
tool (`rebuild-guard/tools/proofPages.mjs build`), taken by its `take` (create-basic, create-advanced and the first
screens), and read by `../tools/census.mjs` on the same build (e2e mode, mock-auth seam, the proof tool's still page).
All figures CONFIRMED by execution on 2026-12-08 about 21:10 UTC unless marked "by reading".

## (a) THE PAGE TODAY

| Measure | 1440 | 390 | Sample's second pass (MEASURES.md) |
|---|---|---|---|
| Printed words (proof tool, page part) | 251 | 251 | 243 / 242 |
| Headings | one, `h2` "Forge a settlement" (no h1 on the form: PageHeader `as="h2"`, GenerateWizard.jsx:417) | the same | `h1` "Forge a settlement", `h2` Character, `h2` 1 · Foundations |
| Screens (page height / viewport) | 1.85 (1668 px) | 2.70 (2282 px) | 2.6 / 3.9 |
| Body text size (by characters) | 11 px most (528 ch), then 10 px (212), 12 px (201), 15 px (145); 6 sizes | the same, 11 px | working text 14 px |
| Families (characters) | Nunito 895, Crimson Text 227 | the same | |
| Text colours | 7 | 7 | 9 (Basic and Advanced) |
| Line length, blocks of 3+ lines | none at 1440 | 4 blocks: median 18, largest 42 characters a line | |
| Left stripes | 0 | 0 | |
| Gradients | 0 | 0 | |
| Rounded corners (non-field elements) | 30 | 30 | |
| Shadows | 2 (the line under the button, `sf-readable-strip`, and one more) | 2 | |
| Filled boxes 120 x 24 or larger | 7 | 7 | |
| Roadmap 4.B2 "Take out" 1, the ways Random is written | 3 in Basic: "Random" (6 selects), "Auto (from route)" (Terrain), "✓ Random" is Advanced's chip, not Basic's | | |
| Take out 2, names for the size | 1 printed ("Size"); the "?" mark's spoken name is "Help: Settlement size" | | "Size" for both |
| Take out 3, Title Case labels | 0 printed (labels are set in capitals); in source "Trade Route", "Regional Threat", "Magic in the World?", "Settlement Name (optional)" | | |

The census tool's signs are its own walker (any border radius, any box shadow, any filled box), not the V2 count;
the sample's "Signs 16 to 10" is the V2 count and is not comparable with these rows.

## (b) THE MAP (top to bottom, beside the grammar's device)

| What the visitor sees | Today's element | Device |
|---|---|---|
| "Create · [Basic][Advanced]" bar | ChangeModeBar.jsx:28 (CARD_HDR band, Segmented) | `cr-modes` chips over the head (sample); the crumb "Create": A QUESTION (g1) |
| "Forge a settlement" + the lead | GenerateWizard.jsx:416 intro plate, PageHeader | `sg-head` with `h1` and `sg-deck` (the heading's level: a question, (g3)) |
| "Character", its subtitle, the help line, 7 group names, 17 chips | CharacterPresetCard.jsx (card PARCHMENT) | `cr-section` h2 + `sg-help-line` + `sg-label cr-group` + `cr-chips` (sample's own rules, extra.css) |
| "Foundations" band and its helper | LayeredConfigurationPanel.jsx:166 | `cr-section` h2 under a rule |
| The name field and its counter | ConfigurationPanel.jsx:292-296 | `sg-field` `cr-wide`, label + `cr-sub` |
| Eight selects, seven "?" marks, three help lines | ConfigurationPanel.jsx:310-510 (3-column grid) | `cr-grid` of `sg-field`, `sg-field-label` with `cr-q`, `sg-help-line` |
| Conditional fields (custom population, custom years, the four theme boxes, the isolation notes, the realm note) | ConfigurationPanel.jsx:337-505 | not drawn by the sample: `sg-field` for each input; the notes as `sg-notice` (composed, (h)) |
| "Forge a draft" | GenerateWizard.jsx:482 (Button primary fullWidth) | `sg-actions` + the gold `sg-btn--main` (Button.jsx, no corner) |
| "Roughly 10 to 20 seconds. ..." | GenerateWizard.jsx:491 (`sf-readable-strip`, a shadowed plate) | `cr-after` |
| An error / a refusal (not on screen by default) | GenerateWizard.jsx:464-477 | `sg-notice` (composed) |

No row is A RULE OF THE PAGE'S OWN beyond the sample's `extra.css` (`cr-*`, all under `.sg`).

## (c) IDS AND ANCHORS

Basic has no address of its own: it is the view `generate` (`/create`) with the store's `wizardMode` = 'basic'. No `#`
link targets anything in it; no `scrollIntoView` or `getElementById` in its files. Ids it prints: `useCustomContent`
(door closed: not printed), `content-boundary-<key>` (4, only under "Custom boundaries"); test ids
`create-intro-plate`, `layered-configuration-panel`, `pre-gen-options`, `pre-gen-locked-notice`, `foundations-band`;
`data-section-id="config"`. Links INTO Create: 31 call sites in 15 files navigate to the view `generate` (a search for
`onNavigate('generate')`, `navigate('generate')`, `href="/create"`). TWO land on Basic's mode: the landing's "Forge this
exact town" (`home/LandingArtifacts.jsx:172`) and the Guide's demo (`howto/ForgeExactDemo.jsx:43`) set `wizardMode` to
the fixture's 'basic' and forge; "Back" from that dossier shows the Basic form (for a visitor too: (h) row 3).

## (d) THE PINS (files a builder of Basic would change; tests that read them, by a search of tests/ and e2e/)

| File | Test files naming it | Moves? |
|---|---|---|
| `src/components/GenerateWizard.jsx` | 34 (SITE-DEFECTS D's list: 29 + the draft-cure test + the presumedThings register) | the plate tests move: `tests/components/createHeadersOnPlates.test.jsx` HOLDS the intro plate, the Foundations band and Founding Worlds' plate ON A PLATE (CARD, BORDER): a layout onto the wash must re-pin it: FOR THE OWNER'S SIGNING |
| `src/components/generate/LayeredConfigurationPanel.jsx` | 7 (incl. `tests/components/layeredConfigurationPanel.test.jsx`) | the band test ids |
| `src/components/ConfigurationPanel.jsx` | 36 by name (overlaps the above); door table `tests/helpers/doorSites/customContent.js` names it | the door's site must hold |
| `src/components/generate/CharacterPresetCard.jsx` | 8 | the "✓" tick, if the chip loses it |
| `src/components/generate/ChangeModeBar.jsx` | 3 | |
| `tests/design/deepCraftKillList.test.js` | reads the generate folder | rgba ceiling 157 at the base (WORDS-BUILD A), may only fall |

The full lists: `../tools/pins.sh` prints them (one `grep -rl` a file).

## (e) WHO ELSE RENDERS IT

ConfigurationPanel, CharacterPresetCard, LayeredConfigurationPanel, ChangeModeBar: Create alone (Basic and Advanced:
see (vi)). Shared primitives in Basic: `primitives/Button.jsx`, `Segmented.jsx`, `PageHeader.jsx`, `Disclosure.jsx`
(Advanced), `RefusalNotice.jsx`, `generate/ClerkNote.jsx`, `compendium/HelpPopover.jsx` (the "?", also the Compendium's).
None may be changed under another page; a builder keeps Create's version apart.

## (f) THE WORDS: `basic-f-words.md` beside this file (made by `../tools/words.mjs` with `../tools/marks-basic.json`)

97 SAME, 3 RULED (the chip's tick: rulings/create.md accepted; "1 · Foundations": RULED-1 C3 gives "Foundations", the
product's; "Random (from route)": RULED-10 X3 keeps "Auto (from route)", the product's), 3 GONE (the sample's cuts that
no ruling names: they STAY: "Pick a character and set the foundations, then generate.", "Grounded is the default.", the
"○" before "No. Historical mode"), and on the product's side 2 more GONE that STAY ("Pick a settlement archetype to
shape it in one tap"; "size, route, culture: the essentials") and the crumb "Create ·" (RULED-10 A7/A16: stays).
SAMPLE-NEW: NONE ("Leave blank for a random name" is already the product's, RULED-10 X5).

## (g) THE CONTROLS (census (ii) below; free and paid alike; doors closed)

Every control of the census has a place in the fragment except:
- g1 A QUESTION: the crumb "Create" (aria "Create, change mode", returns to the first screen; ChangeModeBar.jsx:38). The
  fragment draws only the two mode chips. RULED-10 A16 keeps its spoken name, so it stays; where it stands is the chair's.
- g2 the seven "?" marks: in the fragment (`cr-q`). Their spoken names today: "Help: Settlement size", "Help: Trade
  Route", "Help: Terrain", "Help: Culture", "Help: settlement-age" (a raw topic id), "Help: Monster Threat", "Help:
  Magic Level"; the fragment says "Help: <label>". Words, not layout: listed, not the builder's.
- g3 conditional controls the fragment does not draw (custom population, custom years, 4 theme boxes, the door-held
  "Use my custom content" box): composed in `sg-field`, none dropped.
- The "?" popover's open state (HelpPopover's dialog): unchanged component, it floats over the page.

## (h) THE STATES

| # | State | Today | In the grammar |
|---|---|---|---|
| 1 | Free and paid accounts | identical (census: 37 controls, same order and choices) | the fragment |
| 2 | 390 | identical controls; the 3-column grid collapses | the fragment at 390 |
| 3 | A visitor on the form (by "Forge this exact town", then Back; by reading LayeredConfigurationPanel.jsx:131-148, UNVERIFIED by execution) | the locked notice (RefusalNotice PRE_GEN_LOCKED) over a disabled fieldset; Size is one fixed "Town (300–2,500)" box | `sg-notice` over the fields; the fixed size as an `sg-field` read-only value: COMPOSED |
| 4 | Busy | "Forging…", button disabled and busy | the same button |
| 5 | An error | ClerkNote role=alert, rubric `generate.notes.errorRubric`, above the button | `sg-notice` |
| 6 | A refusal | RefusalNotice with a "Sign in" button, above the button; wins over the error | `sg-notice` with its action |
| 7 | Loaded from a save / an imported neighbour | WizardLoadedBanners above the head | `sg-notice` (composed) |
| 8 | Size Custom…, Age Custom years, themes Custom boundaries | 6 more controls (43) | `sg-field`s, composed |
| 9 | Isolated route at town size or larger (and no magic) | a ClerkNote and a warning line in the grid | `sg-notice` / `sg-help-line`, composed |
| 10 | The custom content door OPEN with content (paid) | the "Use my custom content" box (by reading ConfigurationPanel.jsx:301) | not reachable this release |

No state lacks a device.

## (ii) THE CENSUS OF BASIC'S CONTROLS (the guard's expectation: same fields, order and choices before and after)

Free = paid, 1440 = 390, every door closed. 37 controls:
1 crumb "Create" (aria "Create, change mode"); 2-3 Basic (pressed) / Advanced; 4-20 seventeen chips, "✓ Balanced" pressed,
then Merchant Republic, Trade Crossroads, Mining Colony, Military Fortress, Frontier Outpost, Besieged Holdout,
Embattled: Creature Threat, Theocracy, Holy Sanctuary, Crusader Chapter, Mage City, Arcane Academy, Monster Hunters'
Lodge, Lawless Frontier, Criminal Haven, Safe Province Capital; 21 text "Settlement Name (optional)", empty, max 25,
placeholder "Leave blank for a random name"; then each field as "?" mark then select:
22-23 Size: Random / Thorpe (5–30) / Hamlet (20–100) / Village (75–400) / Town (300–2,500) / City (2,000–15,000) /
Metropolis (15,000+) / Custom…, starts Random;
24-25 Trade route: Random / Road / River / Port / Crossroads / Isolated / Mountain Pass, starts Random;
26-27 Terrain: Auto (from route) / Plains / Farmland / Forest / Woodland / Rolling Hills / River Valley / Coastal /
Mountain / Desert / Arid, starts Auto (from route);
28-29 Cultural tradition: Random / Mixed / 11 "-inspired" traditions (Germanic, Latin, Celtic, Arabic, Norse, Slavic,
East-Asian, Mesoamerican, South-Asian, Steppe, Greek), starts Random;
30 Generated themes (no "?"): Heroic / Grounded / Grim / Custom boundaries, starts Grounded;
31-32 Age: Random / Newly founded / Custom years, starts Random;
33-34 Regional threat: Random / Safe Heartland / Active Frontier / Embattled Region, starts Random;
35-36 Magic in the world?: Yes. Magic exists / ○ No. Historical mode, starts Yes;
37 "Forge a draft".
Unfolded (43): after Size, "Custom Population" number, 1500; after Generated themes, four boxes (Human trafficking off,
Slavery and forced labour off, Torture off, Hard-drug trade and use ON); after Age, "Custom years" number, 0.
The raw record: `../tools/census.mjs` writes it (JSON), re-runnable on any tree.

## (iii) THE FORM'S COLUMN TODAY

| | 1440 | 390 |
|---|---|---|
| The painted wrapper (App.jsx:621-633) | `parchment-bg page-bg is-flow` (the mode's scene, the flow's lighter scrim; no wash) | the same |
| main (App.jsx:750-765) | padding 82 / 24 / 16 / 24 (top = the arrow's hang + 16) | 49.8 / 12 / 100 / 12 |
| The column (GenerateWizard.jsx:392) | max 1200 (PAGE_MAX), centred at x 120; padding 20 0; flex gap 20 | 366 wide |
| Cards stacked in it | the mode bar band (CARD_HDR, 58 h); the intro plate (CARD, 112 h); the Character card (PARCHMENT, 578 h); the Foundations band (CARD_HDR) joined to the ConfigurationPanel card (CARD, 401 h); the line under the button (a 0.92 plate with a shadow) | heights 70, 157, 759, 39 + 579 |

WHAT MUST MOVE INTO THE SHEET when the wrapper takes the wash and main loses its padding: main's 24 px sides (12 at 390),
its top (the arrow's hang + 16, or + 12) and its foot (16; 100 or the bottom bar's height at 390, which the phone's last
control needs: App.jsx:753-762) become `.sg`'s room; the column's 1200 max becomes the working sheet's 1040; its 20 px
padding and gap become the sheet's rhythm; each card's border, fill and padding go (the five boxes above). Note: App.jsx
is not the builder's; `siteWash.css` owns the room under the wash (App.jsx:764).

## (v) BEHAVIOUR A LAYOUT CHANGE MUST NOT MOVE (arms a builder can write)

1. ON THE FORM there is no settlement, so a press on Basic, Advanced or the crumb risks no draft: Basic/Advanced call
   `setWizardMode(id)` (ChangeModeBar.jsx:49, only when the id differs), the crumb `setWizardMode(null)`; the form's values
   live in the store's `config` and survive the switch (arm: set a field, switch, switch back, the value holds).
2. WITH A DRAFT ON SCREEN ("Or start a new settlement", GenerateWizard.jsx:659): a press on a mode goes through
   `requestExit(mode)`: signed in and unsaved, the dialog "Leave this draft?" opens and nothing changes until
   "Discard and start new"; Cancel changes nothing; saved or a visitor: at once. (Held by
   `tests/ui/createModeAsksBeforeDiscard.test.jsx`, four arms.)
3. THE FORGE BUTTON: ready, "Forge a draft", enabled, `handleGenerate`; busy, "Forging…", disabled and `busy`; refused,
   the RefusalNotice ABOVE the button (with "Sign in" when `onSignIn` is given) and the button ready again; an error, the
   ClerkNote role=alert ABOVE the button, suppressed while a refusal is recorded (GenerateWizard.jsx:464-490).
4. A visitor's fieldset is disabled and the locked notice prints above it (LayeredConfigurationPanel.jsx:131-148).
