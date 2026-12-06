# CONTROLS-INVENTORY: every dropdown and control in our app

Second pass, 2026-12-06. Source read-only from the worktree the build came from, `/home/user/wt/third-join` (paths below are
relative to its `src/`). Rendered check: `anatomy.jsonl` (104 captures, served by `vite preview` from `house/dist` on :4180 and
`house/dist-configured` on :4181, every non-localhost request aborted), plus three read-only state scripts of mine:
`scripts/deep-open.cjs` (Advanced Create with every disclosure opened), `scripts/gallery-filters.cjs` (Gallery sidebar, Realm
toolbar). Nothing was chosen or submitted. CONFIRMED = in source AND seen rendered; "source only" = state not reached.

Counting rule for "controls shown at once": every visible thing a user can set or press in the page body as it loads at 1440
(nav and footer excluded; disclosures counted closed). "Form fields" = selects, text/number inputs, sliders, checkboxes.

## 1. Create (`/create`): the generator form

Source: `/home/user/wt/third-join/src/components/` (read-only). Rendered: anatomy rows 03-06 and `scripts/deep-open.json`
(the Advanced form with Fine-tune and all three deep disclosures opened by my state script; nothing chosen).

### 1a. First screen (anon, row 03): ONE control
| # | control | kind | file:line | choices in order | default | notes |
|---|---|---|---|---|---|---|
| 1 | Settlement size gauge | stepper (role=group "Settlement size") | HomeHero.jsx:405 | anon: one station, "Town 300–2,500" | Town | the anon gauge shows only the anon size (tierFacts.js:86 `ANON_SIZES=['town']`); a note under it: "Free anonymous generations are capped at town size. Sign in to push further." (copy/en.js:77) |
| 2 | "Forge a town →" | primary button | copy/en.js:83 `Forge a {tier} →` | | | subline copy/en.js:76 "No account needed. Your first dossier stays in this browser." |

Signed-in first screen (row 04): the same gauge with SIX stations in size order: Thorpe 5–30 · Hamlet 20–100 · Village 75–400 ·
Town 300–2,500 · City 2,000–15,000 · Metropolis 15,000+ (default Town), button "Generate a town" (HomeHero.jsx:490
`Generate a ${size}`), then two doors "Basic Generate" / "Advanced Generate" (copy/en.js:196-197; ModeSelector.jsx:23).
No "Random" station. 8 controls on screen (6 stations, 1 button, 2 doors; the nav aside).

### 1b. Mode bar
| control | kind | file:line | choices | default |
|---|---|---|---|---|
| Create · Basic / Advanced | tabs (segmented pill) | generate/ChangeModeBar.jsx:18-19 | Basic, Advanced | the door you came through |

### 1c. Basic, in the order shown (row 05, 1440)
1. Mode pill: Basic | Advanced (tabs).
2. **Character** archetype chips (toggle buttons, one pressed), generate/CharacterPresetCard.jsx:185-209, data generate/characterPresets.js:15-41.
   17 choices in 7 caps-labelled groups, ordered by group (logical), not alphabetical:
   NEUTRAL Balanced · ECONOMIC Merchant Republic, Trade Crossroads, Mining Colony · MILITARY Military Fortress, Frontier Outpost,
   Besieged Holdout, Embattled: Creature Threat · RELIGIOUS Theocracy, Holy Sanctuary, Crusader Chapter · ARCANE Mage City,
   Arcane Academy, Monster Hunters' Lodge · CRIMINAL Lawless Frontier, Criminal Haven · CIVIC Safe Province Capital.
   Default in Basic: **✓ Balanced** (matched by the default 50s). No Random chip in Basic. Help: each chip's `title` = the archetype's
   one-line description (e.g. "Trade hub; guild security"); helper line "Pick an archetype to shape the settlement. The simulator
   rolls the finer priorities for you." ARCANE hides when Magic = No (CharacterPresetCard.jsx:185).
3. **1 · Foundations** band (LayeredConfigurationPanel.jsx:167), then ConfigurationPanel.jsx:
   | # | label as shown | kind | file:line | choices in order | default | order | Any/Random | help |
   |---|---|---|---|---|---|---|---|---|
   | 3 | SETTLEMENT NAME (OPTIONAL) | text, max 25 | ConfigurationPanel.jsx:292-293 | — | blank | — | placeholder "Leave blank to generate automatically" | counter "N characters remaining" once typed |
   | 4 | POPULATION ? | select | :308, :324-335 | Random · Thorpe (5–30) · Hamlet (20–100) · Village (75–400) · Town (300–2,500) · City (2,000–15,000) · Metropolis (15,000+) · Custom… | Random | by size; Random first, Custom last | "Random" | "?" popover (topic tier, aria "Help: Settlement Tier"); sizes an account cannot make carry " · sign in" and are disabled |
   | 4a | CUSTOM POPULATION | number, min 10 | :376 | — | 1500 | — | — | only when Population = Custom… |
   | 5 | TRADE ROUTE ? | select | :338-349 | Random · Road · River · Port · Crossroads · Isolated · Mountain Pass | Random | none seen (not alphabetical, not by size) | "Random" | "?"; an Isolated town+ adds a clerk's note "Isolation support premise" (:355) |
   | 6 | TERRAIN ? | select | :363-373 | Auto (from route) · Plains / Farmland · Forest / Woodland · Rolling Hills · River Valley · Coastal · Mountain · Desert / Arid | Auto (from route) | none seen (rough lowland → upland) | "Auto (from route)" (not "Random") | "?" |
   | 7 | CULTURAL TRADITION ? | select | :378-385 (labels domain/cultureProfiles.js) | Random · Mixed · Germanic- · Latin- · Celtic- · Arabic- · Norse- · Slavic- · East-Asian- · Mesoamerican- · South-Asian- · Steppe- · Greek-inspired (13) | Random | none seen (not alphabetical) | "Random", plus "Mixed" | "?" + grey helper line (:387) "Sets names and a local design grammar for built form, civic life, foodways, exchange, worship, and defense, with modest institution likelihoods." |
   | 8 | GENERATED THEMES | select | :391-409 | Heroic · Grounded · Grim · Custom boundaries | Grounded | by severity (light → dark), custom last | none | no "?"; helper (:411) "Grounded is the default. Grim explicitly permits generated slavery, trafficking, and torture themes." |
   | 8a | Allow the generator to introduce | checkbox group (4) | :414-443, options :25-30 | Human trafficking · Slavery and forced labour · Torture · Hard-drug trade and use | off, off, off, ON | logical | — | only when Custom boundaries |
   | 9 | AGE ? | select | :451-456 | Auto · Newly founded · Custom years | Auto | logical | "Auto" | "?" (aria "Help: settlement-age", the raw topic key) |
   | 9a | Custom years | number 0–5000 | :457-467 | — | 0 | — | — | only when Custom years |
   | 10 | REGIONAL THREAT ? | select | :470-475 | Random · Safe Heartland · Active Frontier · Embattled Region | Random | by severity | "Random" | "?" + helper (:477) "Heartland is quiet. Frontier sees raids and patrols. Embattled means active war or monster pressure." |
   | 11 | MAGIC IN THE WORLD? ? | select | :480-490 | Yes. Magic exists · ○ No. Historical mode | Yes | yes/no | none | "?"; realm note (:493) when the campaign is mundane; an orange warning (:500) for no-magic + isolated + town+ |
   | 11a | Use my custom content | checkbox | :301 | — | ON | — | — | only for an entitled account with custom items |
4. **Generate Draft** (full-width gold bar), GenerateWizard.jsx:488; under it "Roughly 10 to 20 seconds. Watch the pipeline as it runs." (copy/en.js:158).

Basic shows at once: 2 mode tabs + 17 archetype chips + 1 text + 8 selects + 1 button = **29 controls**, of which **9 form fields**
(name + 8 selects) — anatomy row 05 counts 8 selects, 1 text input, 43 buttons in all (nav and footer included).

### 1d. Advanced, in the order shown (row 06 and deep-open.json)
1. Mode pill (2).
2. **Character**: "✓ Random" chip FIRST and pressed by default (CharacterPresetCard.jsx:172-181, title "Roll all five priorities fresh each
   generation"), the same 17 archetypes in 7 groups, then "Custom" (:218-226, title "Tune the sliders yourself from the current values").
   19 chips.
3. **PRIORITIES**: five sliders, generate/PrioritySliders.jsx:33-39, :64-73. Range 5 to 95, no step attribute (step 1), default 50,
   each shows a band word + number at right ("Medium · 50"); bands domain/priorityBands.js: Very Low ≤15, Low ≤35, Medium ≤65,
   High ≤85, Very High. The ends are not named on the slider (no min/max captions). Order: Economy, Military, Magic, Religion,
   Criminal. Each slider has its own accent hue (gold, oxblood, purple, green, plum). Helper "Random rolls these five priorities
   fresh each generation. Drag a slider or pick an archetype to set them yourself." Magic slider hidden when Magic = No.
4. **1 · Foundations**: the same 1 text + 8 selects as Basic (items 3-11 above).
5. **FINE-TUNE: RESOURCES AND STRESS** disclosure, hint "Optional" (ConfigurationPanel.jsx:518). Inside:
   - Nearby Resources (:100-257): "Random ON" toggle button (default on), then All / None when off; **33 resource chips** (rendered for
     Random / Road), grouped by category, A→Z inside each (:147, :182); each chip cycles Off → Allow → Abundant → Depleted with a
     `title` tooltip per state; a four-swatch legend.
   - Settlement Stress (:73-98): "Random ON" toggle (default on); off reveals All / None and one toggle per stress type.
6. **2 · Institutions, services & trade** band, "force or forbid specifics", status "nothing forced or forbidden yet", **Clear all**
   (generate/ResetConstraintsButton.jsx). Three disclosures (LayeredConfigurationPanel.jsx:60-64), each with the same
   ControlsStrip (components/ControlsStrip.jsx:40-80): search box, Force All, Reset, Exclude All, Expand All, Collapse All, and
   three filter pills All (pressed) · Forced (0) · Excluded (0) = 9 controls per section.
   - INSTITUTIONS ("Force or forbid"): 11 category rows A→Z (Adventuring 6, Crafts 55, Criminal 22, Defense 19, Economy 80,
     Entertainment 16, Exotic 7, Government 20, Infrastructure 22, Magic 11, Religious 24 = 282 institutions), placeholder
     "Search institutions…" (InstitutionalGrid.jsx:463).
   - AVAILABLE SERVICES ("Guarantee or forbid"): **264 service rows**, A→Z by institution, each "N allowed M ▼"; placeholder
     "Search services…" (ServicesTogglePanel.jsx:171).
   - TRADE DYNAMICS ("Exports & imports"): Export Goods 57, Import Goods 57; placeholder "Search goods…" (TradeDynamicsPanel.jsx:180).
7. **Place in Region** card (generate/PlaceInRegionCard.jsx): for a free account a "premium" label and "Upgrade · Available at launch";
   for a paid account two selects (:93 campaign: "Unassigned (keep it standalone)" + the account's campaigns; :109 deity:
   "No primary deity (dormant)" + deities). Paid state not opened (no paid capture of this card).
8. **READY TO GENERATE** (generate/WizardCloseout.jsx:192): "Fully procedural" + six read-only chips Tier · Tradition · Themes ·
   Trade route · Threat · Magic (display, not controls).
9. **Generate Draft**.

Advanced shows at once (disclosures closed, as it loads): 2 + 19 chips + 5 sliders + 1 text + 8 selects + 1 Fine-tune + Clear all +
3 disclosures + Upgrade + Generate = **42 controls**, of which **14 form fields** (text, 8 selects, 5 sliders). With every
disclosure open my state script counted **386 visible controls** inside the panel (274 of them in Available Services).
On a phone, Advanced drops Fine-tune, the sliders, the deep constraints and Place in Region behind "Hard constraints are best set
on desktop" (LayeredConfigurationPanel.jsx:211-218).

### 1e. One thing, several names, inside this one form
- Size: gauge "Settlement size" (aria), select label "POPULATION", its "?" says "Help: Settlement Tier", the closeout chip says
  "Tier", options say "Thorpe" (tierFacts.js:39 notes the earlier "Thorp" spelling; the size token is still `thorp`).
- Threat: label "REGIONAL THREAT", help "Monster Threat", choices "Safe Heartland / Active Frontier / Embattled Region", helper
  "Heartland / Frontier / Embattled", archetype "Embattled: Creature Threat".
- Random is spelled four ways: "Random" (selects), "Auto" / "Auto (from route)" (Terrain, Age), "✓ Random" (chip), "Random ON" (toggles).
- The making verb on one screen: "Forge a town →" (anon), "Generate a town" (signed in), "Basic Generate", "Forge a Draft"
  (copy/en.js:196, not shown), "Generate Draft", "Create a settlement" (heading), "FORGE A SETTLEMENT" (eyebrow).

## 2. Library (`/settlements`), rows 09-10
| control | kind | file:line | choices | default | notes |
|---|---|---|---|---|---|
| Search | search | library/LibraryToolbar.jsx:265, :307, :414 | placeholder "Search 1 settlement…" (count-aware) | blank | CONFIRMED |
| Sort: | select | LibraryToolbar.jsx:447 (desktop), :332 (phone) | Recent · Name · Tier … (SORT_OPTIONS :37-45) | Recent | source only: not drawn with one save |
| New settlement | button | | | | CONFIRMED; plus per card Open, More actions, Delete, "Vulnerable?" chip |
Shown at once (free, one save): 1 search + New settlement + Upgrade + 4 card actions = **7**. Anon: New settlement, Sign in, Dismiss the library note, 3 "Visit" buttons = **6**, no field.

## 3. Realm (`/realm`), row 11 (premium, seeded)
Toolbar, in order: View · Terrain · Annotate · Routes · **Active campaign** select (map/WorldMapToolbar.jsx:403: "Choose a campaign to
begin" · "No campaign" · the account's campaigns) · Layers · Fit · Help · ? · More; search "Search settlements"; then Create a
campaign · Build a realm · Generate a settlement · Legend · Reload map · Continue without terrain · Ask the Surveyor. **18 controls**,
2 fields. "Help" and "?" are two help doors side by side. Behind the menus (source only, not opened):
realm advancement interval WorldMapToolbar.jsx:456 Week · Month · Season · Year; island shape :647 "Random island" + shapes;
Annotate (map/AnnotateToolbar.jsx) font :104 Serif · Georgia · Crimson · Sans · Nunito · Fantasy, marker :130 Pin · Star · Skull ·
Flag, sliders Size 8-48 step 1 (:96), Radius 20-160 step 5 (:168), Density 0.1-1 step 0.05 (:177); Layers "Minimum severity" 0-0.8
step 0.1 (map/LayersPanel.jsx:225); Timelapse "Scrub the realm" 0-frames (map/TimelapsePanel.jsx:131); auto-resolve switch
(map/AdvanceAutoResolveToggle.jsx:51). At 390 the Realm is replaced by the phone notice (0 fields).

## 4. Compendium (`/compendium…`), rows 12-15
One search per page: "Search the whole Compendium…" (hub), "Search..." (section, entry), "Search custom content..." (gate).
Hub: 12 tiles (links), no other control = **13**. Section/entry: Back + search = **2**. The three-dot "Search..." vs the ellipsis
character "Search the whole Compendium…" differ (CONFIRMED in placeholders).
Content studio (row 16, paid): Back · Export · Import · Manage revisions · Archived definitions · 6 category tabs (Institutions,
Services, Resources, Trade Goods, Stressors, Supply Chains) + search = **12**. Category select compendium/CustomContentEditor.jsx:151,
primitives/CategorySelect.jsx:73 (source only).

## 5. Gallery (`/gallery`, hubs), rows 17, 51, 55
| # | label as shown | kind | file:line | choices in order | default | order |
|---|---|---|---|---|---|---|
| 1 | Settlements / Maps | tabs | gallery/GalleryTopbar.jsx | 2 | Settlements | — |
| 2 | Search settlements | search | GalleryTopbar.jsx:40 | — | — | — |
| 3 | Sort settlements | select | GalleryTopbar.jsx:63, labels lib/gallery.js:31ff | Most relevant · Most alive · Top voted · Most viewed · Most discussed · Newest · Recently updated · Population: high to low · Population: low to high · A-Z (10) | Most relevant | none seen |
| 4 | TIER | filter chips (multi) | gallery/GallerySidebar.jsx:80 | Thorpe · Hamlet · Village · Town · City · Metropolis | none | by size |
| 5 | TERRAIN | filter chips | :83 | Plains · Hills · Forest · Riverside · Coastal · Mountain · Desert | none | none seen |
| 6 | MAGIC | filter chips | :86 | None · Low · Medium · High | none | by size |
| 7 | CULTURE | filter chips | :89 | Germanic · Latin · Celtic · Arabic · Norse · Slavic · East Asian · Mesoamerican · South Asian · Steppe · Greek | none | none seen (same order as Create) |
| 8 | PROSPERITY | filter chips | :92 | Struggling · Poor · Moderate · Comfortable · Prosperous · Wealthy | none | by size |
| 9 | SURFACE | checkbox group | :96-101 | Importable · Has patron deity · Has image · Has comments · Curated only · Featured only | all off | none seen |
| 10 | My settlements only / My unlisted only | toggles | :73-74 | | off | signed-in only, source only |
No "Any" chip: no chip pressed means any. No "?" anywhere. Shown at once: 2 tabs + search + sort + 34 chips + 6 checkboxes +
"Forge your own" = **45 controls, 41 of them filters** (the most of any public page). Same things, other names than Create:
Terrain "Plains" (Create "Plains / Farmland"), "Hills" ("Rolling Hills"), "Riverside" ("River Valley"); Culture "Germanic"
("Germanic-inspired"); Magic None/Low/Medium/High (Create: Yes/No only); Prosperity is filterable but cannot be set on Create.
Report dialog reason select gallery/GalleryReportDialog.jsx:134 and comment report GalleryComments.jsx:93 (source only).

## 6. Pricing (`/pricing`), row 18
No field. Buttons in order: Start free · Subscribe (Available at launch) · See the task menu · Request a chair · Visit the Founders'
Hall → · Forge a settlement · three credit packs (Available at launch). **≈9 buttons, 0 fields.**

## 7. Sign-in family, rows 21-27
| page | fields in order | primary button | others |
|---|---|---|---|
| Auth modal (21) / Sign in (22) | Email address · Password · ☐ Remember me on this device | Sign in | Forgot password? · Continue with Discord · Email me a sign-in link |
| Register (23) | Email address · Password · Confirm password (+ security questions, auth/SecurityQuestionsFields.jsx, two selects, source only) | Create account | |
| Reset (24) | Email address | Continue | Back to sign in |
| Set new password (27) | New password · Confirm new password | Set new password | |
| Verify (25) / Confirmed (26) | none | "Go to Sign In" / "Go to sign in" (two cases for one action) | |
Shown at once: 1-3 fields, 2-5 buttons.

## 8. Account (`/account?section=…`), rows 28-31
Account menu (avatar dropdown, nav-dropdown, AccountMenu.jsx): free: Account · Messages · Manage subscription & credits (0 credits) ·
Upgrade (Available at launch); paid: the first three; staff: + Developer Admin Panel.
Section tabs (8, a tab set drawn as buttons): Profile · Security · Subscription · Messages · Support · Data · Preferences · AI & keys.
| section | controls |
|---|---|
| Profile (29) | Upload an image · **AI model preference** select (account/AccountProfileSection.jsx:178): Claude Opus 4.8 · Claude Sonnet 4.6 · Claude Haiku 4.5 · OpenAI GPT-5.2 · OpenAI GPT-5 mini · OpenAI GPT-5 nano · OpenAI GPT-4.1 · OpenAI GPT-4.1 mini (8, grouped by vendor by order, no optgroup, shown to a FREE account) · Save profile · Sign Out |
| Data (30) | Download JSON · Choose export file · 4 privacy switches (PrivacySettings.jsx:44, role=switch: Product analytics, …, Anonymous market research) |
| Subscription (31, paid) | Manage subscription · 3 credit packs · auto-reload: ☐ Enable auto-reload (Available at launch) · When balance falls below (credits) · Top up to (credits) · Monthly spending cap ($) · redeem code "SFC-XXXXXXXXXXXX" |
| Preferences | Default PDF style select (account/AccountPreferencesSection.jsx:89) + 2 checkboxes (source only) |
| AI & keys | AI provider select AccountAiKeysSection.jsx:194 "Anthropic (Claude)"; per-task model selects :267 "Default" + models (source only) |
| Support | ticket Category :266 and Priority :273 selects (account/AccountTickets.jsx, source only) |
Shown at once: Profile 8 tabs + 4 = **12**; Data 8 + 6 = **14**; Subscription 8 + 9 = **17**.

## 9. Admin (`/admin`, staff), row 32: the densest page
10 selects shown at once, 6 inputs, 63 buttons. Selects: Broadcast template (Product update · Service notice · Custom service
notice · Custom announcement), Status (All · New · Triage · Assigned · In progress · Waiting on user · Resolved · Closed · Reopened),
period (day · week · month · quarter · year), four breakdown selects (Tier · Population band · Culture · Terrain · Trade route access
· Magic level · Monster threat · Prosperity [+ Wizard mode · Re-roll mode · AI request…]), "Pick a config… (0)", a goal/role
select (Goal · Role archetype · Power seat · Dot rank · Category · Influence · Structural rank), Campaign "Select a campaign".
Search "Search by email, name or id…". Staff only; DC law marks Admin DEFERRED.

## 10. Shell (every page)
- Nav: 6 stations + Sign in / avatar. No dropdowns in the nav (About dropdown DEFERRED by law).
- Footer: 6 items (Pricing · Feedback & support · Terms · Privacy · Guide · Roadmap) drawn as BUTTONS, not links (anatomy finds 0 footer anchors).
- Command palette (row 45, Ctrl/Cmd+K): one input "Jump to a page, a settlement, or a figure…", 9 page results each tagged "PAGE"
  (Create · Library · Realm · Compendium · About · Account · Pricing · Gallery · The Founders' Hall).
- Feedback widget (row 46): Your email address · Your feedback… · Send feedback (3).
- Floating "↓" scroll button on long pages.

## 11. Dossier frame (public dossier, party link; rows 52-53; the dossier itself is out of study)
Tabs (dossier/DossierTabStrip.jsx:78, DossierGroupTabStrip.jsx:53): Summary · Systems · World · Notes (group) and
Overview · Foundations · Plot Hooks (inner) = 7 tabs; "Search this dossier"; votes, share, report, "Forge your own".
The event composer, deity, NPC lifecycle, crisis-role and region selects (≈50 selects, list below) live inside the dossier and
Realm editors: source only.

## 12. Counts: controls shown at once (1440, as the page loads)
| page | controls at once | of which form fields | selects | note |
|---|---|---|---|---|
| Admin (staff) | ~64 (63 buttons incl. ~15 in nav/footer, + 16 fields) | 16 | 10 | most of all; staff only |
| Gallery list / hub | 45 | 41 filters + sort + search | 1 | most of any public page |
| Create, Advanced | 42 | 14 (8 selects, 5 sliders, 1 text) | 8 | 386 with every disclosure opened |
| Create, Basic | 29 | 9 (8 selects, 1 text) | 8 | 17 archetype chips |
| Realm toolbar | 18 | 2 | 1 | menus not opened |
| Account, Subscription | 17 | 6 | 0 | 8 section tabs |
| Account, Data | 14 | 5 | 0 | 4 switches |
| Compendium hub | 13 | 1 | 0 | 12 tiles + search |
| Content studio | 12 | 1 | 0 | |
| Pricing | ~9 | 0 | 0 | |
| Library | 6-7 | 0-1 | 0 | |
| Sign in / modal | 6 | 3 | 0 | |
| Create, first screen (anon) | 2 | 0 | 0 | one gauge station + Forge |
| Create, first screen (signed in) | 9 | 0 | 0 | 6 stations, button, 2 doors |
| Landing, About, Guide, legal, Hall | 1-3 | 0 | 0 | |
Pages with the most: Admin, Gallery, Create Advanced, Create Basic. Median select on Create offers 4 choices (2, 3, 4, 4, 7, 8, 8, 13).
Across the app the source holds **107 `<select>`s** in 54 files, **8 range sliders** (PrioritySliders, Annotate ×3, Layers, Region
chain viewer, Timelapse, Image cropper zoom), **37 checkboxes** in 31 files, **2 switches**, **6 tab sets** and **4 Disclosure** sites.

## Appendix: every native select in the source, file:line, literal choices
Generated by `scripts/controls-src.py` (read-only regex scan; "+ list from data" = the options are mapped from a table and seen
only where rendered above).

| file:line | label in source | literal choices |
|---|---|---|
| ConfigurationPanel.jsx:324 | (no label in source) | Random · ($)$`} · Custom… + list from data |
| ConfigurationPanel.jsx:339 | Trade Route | Random · Road · River · Port · Crossroads · Isolated · Mountain Pass |
| ConfigurationPanel.jsx:364 | Terrain | Auto (from route) · Plains / Farmland · Forest / Woodland · Rolling Hills · River Valley · Coastal · Mountain · Desert / Arid |
| ConfigurationPanel.jsx:379 | Cultural tradition | Random · Mixed + list from data |
| ConfigurationPanel.jsx:392 | Generated themes | Heroic · Grounded · Grim · Custom boundaries |
| ConfigurationPanel.jsx:452 | Age | Auto · Newly founded · Custom years |
| ConfigurationPanel.jsx:471 | Regional Threat | Random · Safe Heartland · Active Frontier · Embattled Region |
| ConfigurationPanel.jsx:481 | Magic in the World | Yes. Magic exists · ○ No. Historical mode |
| surveyor/AutonomyPanel.jsx:53 | Signal |  + list from data |
| surveyor/AutonomyPanel.jsx:58 | Settlement | settlement… + list from data |
| surveyor/AutonomyPanel.jsx:65 | Other settlement | with… + list from data |
| surveyor/AutonomyPanel.jsx:73 | Comparison | ≥ · ≤ |
| surveyor/AutonomyPanel.jsx:82 | Value | becomes… + list from data |
| surveyor/AutonomyPanel.jsx:89 | Is | true · false |
| surveyor/AutonomyPanel.jsx:321 | Combine tests with | any may fire (OR) · all must hold (AND) |
| settlements/CampaignImportPanel.jsx:74 | What kind of event |  + list from data |
| settlements/CampaignImportPanel.jsx:78 | How big the event was |  + list from data |
| settlements/StructuredCampaignReconciliation.jsx:412 | Source campaign | Choose a campaign… · · settlement + list from data |
| settlements/StructuredCampaignReconciliationParts.jsx:112 | Decision for ${proposal.sourceName} | Choose an action… · Create a new settlement and add it · Use () · Skip this settlement · Decide later + list from data |
| admin/AdminBroadcastPanel.jsx:193 | Broadcast template |  + list from data |
| admin/AdminDirectMessageDialog.jsx:121 | Notice template |  + list from data |
| admin/AdminTrendsCharts.jsx:27 | (no label in source) |  + list from data |
| admin/SupportQueuePanel.jsx:178 | Status | All + list from data |
| admin/SupportQueuePanel.jsx:255 | Set status |  + list from data |
| admin/SupportQueuePanel.jsx:285 | Link FAQ | – + list from data |
| edit/PoolField.jsx:106 | (no label in source) |  |
| auth/authUI.jsx:198 | element. */ export function Select( |  |
| settlement/EventComposer.jsx:463 | Event type | Link a neighbour + list from data |
| settlement/EventComposer.jsx:599 | (no label in source) |  + list from data |
| settlement/EventComposer.jsx:615 | (no label in source) | Minor · Notable · Key · Pillar |
| settlement/EventComposer.jsx:648 | (no label in source) | Pick a role + list from data |
| settlement/EventComposer.jsx:664 | (no label in source) | None + list from data |
| settlement/EventComposer.jsx:681 | (no label in source) | Weak · Competent · Popular · Corrupt · Captured by a power |
| settlement/DeityAssignmentPanel.jsx:257 | (no label in source) |  + list from data |
| settlement/DeityAssignmentPanel.jsx:351 | (no label in source) |  + list from data |
| settlement/eventComposer/ComposerNavigator.jsx:149 | Entity kind | What are you acting on? + list from data |
| settlement/eventComposer/ComposerNavigator.jsx:159 | ${KIND_LABELS[entityKind] || entityKind} to a | Pick one + list from data |
| settlement/eventComposer/EventComposerTierField.jsx:49 | (no label in source) | Promote to · Demote to |
| settlement/eventComposer/EventComposerLinkNeighbourField.jsx:59 | (no label in source) | Pick a settlement… + list from data |
| settlement/eventComposer/EventComposerLinkNeighbourField.jsx:70 | (no label in source) |  + list from data |
| settlement/eventComposer/EventComposerRelationshipExtras.jsx:47 | (no label in source) | None + list from data |
| settlement/eventComposer/EventComposerRelationshipExtras.jsx:61 | (no label in source) |  + list from data |
| settlement/eventComposer/EventComposerRelationshipExtras.jsx:81 | (no label in source) | None (use neighbour above) + list from data |
| settlement/eventComposer/EventComposerSecondaryFields.jsx:42 | (no label in source) | Export · Import |
| settlement/eventComposer/EventComposerSecondaryFields.jsx:54 | (no label in source) | Local production · Entrepôt transit |
| settlement/eventComposer/EventComposerSecondaryFields.jsx:72 | (no label in source) | Minor · Moderate · Severe |
| settlement/eventComposer/EventComposerSecondaryFields.jsx:88 | (no label in source) | Token · Measured · Generous |
| settlement/eventComposer/EventComposerSecondaryFields.jsx:105 | (no label in source) |  + list from data |
| settlement/eventComposer/EventComposerCorruptionFields.jsx:42 | (no label in source) | This settlement&rsquo;s underworld · (foreign patron) + list from data |
| settlement/eventComposer/EventComposerCorruptionFields.jsx:59 | (no label in source) |  + list from data |
| settlement/eventComposer/EventComposerCorruptionFields.jsx:78 | (no label in source) | This individual · Individual and their institution |
| settlement/eventComposer/EventComposerDeityField.jsx:149 | (no label in source) | No patron deity (dormant) + list from data |
| settlement/eventComposer/EventComposerDeityField.jsx:172 | (no label in source) | Impose a cult · Remove a cult |
| settlement/eventComposer/EventComposerDeityField.jsx:184 | (no label in source) | Pick a cult… + list from data |
| settlement/eventComposer/EventComposerDeityField.jsx:197 | (no label in source) |  + list from data |
| settlement/eventComposer/EventComposerTargetField.jsx:85 | (no label in source) | Pick a power + list from data |
| settlement/eventComposer/EventComposerTargetField.jsx:113 | Power | Select a power + list from data |
| settlement/eventComposer/EventComposerTargetField.jsx:153 | (no label in source) | Pick a resource · Custom resource… + list from data |
| settlement/eventComposer/EventComposerTargetField.jsx:184 | (no label in source) | Pick an NPC + list from data |
| settlement/eventComposer/EventComposerTargetField.jsx:201 | (no label in source) | Pick the counterpart + list from data |
| settlement/eventComposer/EventComposerTargetField.jsx:231 | (no label in source) | Pick a + list from data |
| library/LibraryToolbar.jsx:332 | (no label in source) |  + list from data |
| library/LibraryToolbar.jsx:447 | (no label in source) |  + list from data |
| compendium/CustomContentEditor.jsx:151 | (no label in source) |  + list from data |
| new/NpcLifecycleControls.jsx:170 | Set ${label.toLowerCase()} for ${npc?.name || | No change + list from data |
| new/NpcLifecycleControls.jsx:194 | Availability for ${npc?.name ||  | Active + list from data |
| new/tabs/CrisisTab.jsx:80 | Who ${CRISIS_ROLE_LABEL[r.role] || r.role} |  + list from data |
| new/tabs/CrisisTab.jsx:89 | Role to add |  + list from data |
| new/tabs/CrisisTab.jsx:92 | Who takes the role |  + list from data |
| account/AccountTickets.jsx:266 | Category |  + list from data |
| account/AccountTickets.jsx:273 | Priority |  + list from data |
| account/AccountAiKeysSection.jsx:194 | AI provider | Anthropic (Claude) |
| account/AccountAiKeysSection.jsx:267 | Model for ${t.label} | Default · · retention: + list from data |
| account/AccountProfileSection.jsx:178 | (no label in source) |  + list from data |
| account/AccountPreferencesSection.jsx:89 | Default PDF style |  + list from data |
| account/AccountSeatTransferPanel.jsx:174 | Buyback payout form | Cash via Stripe (requires onboarding) · Account credits |
| account/AccountSeatTransferPanel.jsx:400 | Your payout form | Cash via Stripe (requires onboarding) · Account credits ($49.50) |
| primitives/CategorySelect.jsx:73 | (no label in source) | – Custom · – Custom + list from data |
| gallery/GalleryTopbar.jsx:63 | Sort ${nounPlural} |  + list from data |
| gallery/GalleryReportDialog.jsx:134 | Reason |  + list from data |
| gallery/GalleryComments.jsx:93 | Reason |  + list from data |
| map/WorldMapToolbar.jsx:403 | Active campaign | Choose a campaign to begin · No campaign + list from data |
| map/WorldMapToolbar.jsx:456 | Realm advancement interval | Week · Month · Season · Year |
| map/WorldMapToolbar.jsx:647 | Island shape for next regeneration | Random island + list from data |
| map/WandererVerbControls.jsx:92 | Settle ${name} at |  + list from data |
| map/RoadScenePanel.jsx:116 | (no label in source) | – + list from data |
| map/AnnotateToolbar.jsx:104 | (no label in source) | Serif · Georgia · Crimson · Sans · Nunito · Fantasy |
| map/AnnotateToolbar.jsx:130 | (no label in source) | Pin · Star · Skull · Flag |
| map/AnnotateToolbar.jsx:154 | Forest style |  + list from data |
| map/RelationshipChronicleSection.jsx:182 | Pick the settlement whose history to read |  + list from data |
| map/TimelapsePanel.jsx:152 | Drill into a settlement | the whole realm + list from data |
| map/SimulationRulesDialog.jsx:110 | (no label in source) |  + list from data |
| map/PerspectiveStandings.jsx:124 | Pick the observing settlement |  + list from data |
| map/RealmVerbComposer.jsx:165 | (no label in source) | Pick a settlement + list from data |
| map/RealmVerbComposer.jsx:193 | (no label in source) |  + list from data |
| map/AssignDeityFromMap.jsx:78 | Settlement to assign a deity | Select a settlement… + list from data |
| generate/PlaceInRegionCard.jsx:93 | (no label in source) | Unassigned (keep it standalone) + list from data |
| generate/PlaceInRegionCard.jsx:109 | (no label in source) | No primary deity (dormant) + list from data |
| tableLedger/TableLedgerPanel.jsx:191 | What happened |  + list from data |
| tableLedger/TableLedgerPanel.jsx:203 | Who or what |  + list from data |
| contentStudio/ContentDraftEntry.jsx:97 | (no label in source) | Not set + list from data |
| region/RegionalCausalChainViewer.jsx:99 | Filter by status |  + list from data |
| region/RegionalCausalChainViewer.jsx:104 | Filter by channel | All channels + list from data |
| region/RegionalCausalChainViewer.jsx:108 | Filter by source | All sources + list from data |
| instant/InstantWorldEntry.jsx:186 | Map kind |  + list from data |
| settlementDetail/CharterRoadCard.jsx:127 | Where should the road run? | Choose a settlement… + list from data |
| settlementDetail/SettlementDetailLinkNeighbourCard.jsx:50 | (no label in source) |  + list from data |
