# DOORS 1 — PART 2, THE CENSUS (measured, nothing changed; the chair rules each row)

Measured by a helper seat of this lane, code read on the lane's tree, nothing run. Lines are as of d7cff3c6d4 plus this lane's
own edits. Proposed cures: **W** = withheld while closed · **B** = the same two words "Under development" beside it · **L** = left.
Rows 21 and 22 are withheld from this file under rule 13 and given in the lane's final message.

| # | file :: where | door | today | cure |
|---|---|---|---|---|
| 1 | src/App.jsx :: handleNavClick; copy `moments.map_clicked` | D1 | a free member clicking Realm is pitched "World Map unlocks with Cartographer…" | W, BUILT here |
| 2 | settlement/NextActionRail.jsx; settlementDetail/useNextActionRailHandlers.js; copy (next action) | D1 | every canon town not yet in the Realm gets the gold primary step "Send it to the Realm" | W (the next branch "Apply your first event" becomes primary) |
| 3 | NextActionRail.jsx | D1 | secondary step "Open the Realm" | W |
| 4 | edit/DecreeRegistryPage.jsx | D1 | "Send it to the Realm / Place this canon settlement in the Realm…" | B |
| 5 | howto/LivingWorldTab.jsx | D1 | Guide button "See the Realm" | W |
| 6 | LivingWorldTab.jsx; copy (value ladder) | D1 | "Advance time and the region runs for years…" + "See what the Realm unlocks" | button W; B on the text |
| 7 | CommandPalette.jsx | D1 | eight "Toggle … on the map" commands go to `map` (its "Realm" page entry mirrors the nav tab) | W (the page entry stays) |
| 8 | generate/nextSteps.js (PostGenCoach) | D1 | "Place it on your world map. Drag it from your library onto the map…" | W |
| 9 | generate/PlaceInRegionCard.jsx | D1+D2 | free teaser "Assign … to a campaign and a patron deity at birth, then advance the region…" + Upgrade | B |
| 10 | PlaceInRegionCard.jsx | D1 | "No campaigns yet. Create one in the Realm, then return here." (campaigns are made in the Library) | B |
| 11 | PlaceInRegionCard.jsx | D2 | "Patron deity at birth" picker; "Author a deity in the Compendium…" | B |
| 12 | ConfigurationPanel.jsx | D2 | the switch "Use my custom content" | W; NOTE: a missing value reads as ON, so hiding the switch alone leaves custom content on; withholding it needs the value read as off while closed (the chair's call; see DRAW.md) |
| 13 | settlement/eventComposer/EventComposerDeityField.jsx | D2 | "No deities authored yet. [Author a deity]…" (goes to the custom page) | button W; B on the sentence |
| 14 | EventComposerDeityField.jsx | D2 | "Upgrade to premium to author and assign deities." | W |
| 15 | settlement/DeityAssignmentPanel.jsx; copy/deityAuthoring.js | D2 | "Assign a patron god… Upgrade to premium to author and assign deities." | W |
| 16 | DeityAssignmentPanel.jsx; deityAuthoring.js | D2 | "No deities authored yet. Author one in the Compendium under Custom Content…" | B |
| 17 | eventComposer/EventComposerTargetField.jsx | D2 | "Author a new one in your Compendium and it appears here." | B |
| 18 | settlement/FaithSection.jsx | D1 | "Awaken a living pantheon … with a premium campaign." + "Awaken the pantheon →" (fires `pantheon_preview`) | W |
| 19 | settlementDetail/CharterRoadCard.jsx | D1 | "Charter the road to X"; needs the realm map ("…Canonize the realm first", "not been placed on the realm map") | W |
| 20 | ShareToGallery.jsx; HowToUse.jsx | D1 | for a town in a campaign whose clock has not started: "Start the World Clock before sharing the dossier publicly." — the clock's start control is on the Realm, so such a town cannot be listed while D1 is closed | B (whether the gate relaxes is the owner's) |
| 21 | (in the final message) | D2 | — | — |
| 22 | (in the final message) | D1 | — | — |
| 23 | account/AccountPreferencesSection.jsx | D1 | "Auto-save map edits in campaigns…" | B |
| 24 | lib/emailPreferences.js | D1 | email opt-in "Realm activity" | L (an opt-in; claims nothing works) |
| 25 | moment `first_canonize` (PhaseBadge.jsx, useNextActionRailHandlers.js) | D1 | copy says "…the living realm"; the opener shows the credit-pack modal, so the sentence is never shown | L |
| 26 | moments `map_realm_teaser`, `first_advance_attempt`, `war_layer_curiosity` | D1 | fire only inside closed pages | L (the door withholds every caller) |
| 27 | moment `pantheon_preview` | D1 | fires inside the Realm and on the open dossier (row 18) | W through row 18 |
| 28 | moment `regen_burst` (store/settlementRegenAction.js, fifth regenerate on Create) | D1 | "Drift and the chronicle: Cartographer hands you the worldbuilder controls." | W |
| 29 | moments `third_save`, `first_ai_use`, `first_canon_export`, `first_save`, `anon_cap_hit`, `first_pdf_export`, `welcome_credit` | — | sell saves, export, credits | L (`weekly_user`, `founder_eligible` never fired) |
| 30 | settlements/SaveQuotaMeter.jsx | D1+D2 | "Unlock the simulation: advance time, run campaigns, create your own gods." + Upgrade | B |
| 31 | dossier/DossierLadderModal.jsx; copy | D1 | "…plus the living simulation. {price}/mo." | B |
| 32 | settlements/SettlementCard.jsx | — | "Run campaigns. Upgrade" | L (campaign folders work in the Library) |
| 33 | pricing/PricingTierCards.jsx; copy (tier bullets) | D1+D2 | Cartographer: "Advance time and the region runs for years", war layer, living pantheon, "Campaigns + a chronicle…", "Custom content + import settlements from the Gallery" | B beside each such bullet |
| 34 | AnonTierTeaser.jsx (Create, HomeHero) | D1 | the first three Cartographer bullets, to visitors | B |
| 35 | copy (PricingPage audience pitch) | D1 | "advance time and watch the region run", "…let the chronicle write itself"; Founder "For DMs running living regions" | B |
| 36 | copy/pricingPage.js (PricingPage) | D1 | "your realm keeps living (wars resolve, prices move, chronicles write)…" | B |
| 37 | copy/pricingPage.js (PricingBands comparison) | D2, D1 | rows "Custom gods, guilds, and goods", "The living Realm…", "Map chains", each Included | B in those rows |
| 38 | copy/pricingPage.js (Surveyor task menu) | D2, D1 | priced tasks "Compile homebrew content", "Construct a realm from intent" | B |
| 39 | lib/seo.js | D1 | pricing meta description "…or unlock the Realm…" | L (a search snippet) |
| 40 | copy/landing.js → home/LandingBelowFold.jsx, LandingArtifacts.jsx | D1+D2 | Landing "03 · The Realm": "Put it on the world map…", "add your own gods, guilds and goods…", "Then advance time…", the Realm-clock plate, "See Cartographer" | B beside the waypoint and heading (removing it is the owner's) |
| 41 | copy/landing.js (closer tier strip) | D1+D2 | "The living simulation: the Realm, wars…, custom content, and gallery import." | B |
| 42 | HowToUse.jsx | D1 | "…map placement come with Cartographer"; Step 6 "World Map. Drag any saved settlement onto the…map" | B |
| 43 | HowToUse.jsx (Reference › Navigation) | D1 | "The world map, with the region's Pulse, Chronicle and Pantheon…" | B |
| 44 | HowToUse.jsx (Reference "World Map") | D1 | Drag to Place, Click for Detail, overlays | B on the heading |
| 45 | HowToUse.jsx | D2 | "…build your own institutions… under [My Custom Content]" (a link to the custom page) | link W; B on the sentence |
| 46 | HowToUse.jsx (The Living World) | D1 | "The premium layer: how a whole region keeps moving…" | B on the heading |
| 47 | LivingWorldTab.jsx; copy (aboutLiving) | D1 | thesis "Advance time and the whole region becomes a living… simulation", system cards, sample pantheon | B at the section head |
| 48 | howto/AboutManifesto.jsx | D2 | "With Cartographer, rename anyone…, add your own institutions and gods…" | B |
| 49 | AboutManifesto.jsx | D1 | "Once a campaign advances… the war layer ends its own wars" | L (the engine's mechanism; no offer) |
| 50 | compendium/RegistryHubs.jsx | D1 | "the living world then runs the region for years…" | B |
| 51 | compendium/CatalogTabs.jsx (generated text) | D2+D1 | "Deities enter a world only through custom-content authoring… the living pantheon does the rest" | B |
| 52 | OutputContainer.jsx (LifecycleSpine); copy | D1 | stage label "In the Realm" | L (a read-only label) |
| 53 | settlement/PendingIntentions.jsx; EventComposerLinkNeighbourField.jsx | D1 | "…when the world map advances time"; "…surfaces in the realm graph" | L (campaign data only) |
| 54 | settlements/RealmStrip.jsx; CampaignFolder.jsx; World Book | D1 | "…apply on the next Advance"; "Map saved"; a "The Realm Map" chapter | L (saved data, export) |
| 55 | account/AccountIdentitySection.jsx | D3/D4 | "Your name and image appear on your published settlements, maps, and campaigns" | L (privacy, true of what is published) |
| 56 | copy with no reader (firstRun, authBlurb, the replay block, one deityAuthoring line) | D1/D2 | not rendered | L |

56 rows. Notes: on the Gallery side nothing on an open page leads to D3 or D4 beyond the tabs the ruling keeps (a single
settlement's party link in ShareToGallery is not D4). The open pages' real dead ends are rows 2, 3, 19 and 20. Realm parts
mounted on open pages (not the workspace): the dossier's Faith tab lazily mounts `map/PantheonPanel`; the DM screen mounts
`map/ChroniclersLetterPanel`; the dossier reads `map/RealmEntityContext` — listed for the chair, not doored.
