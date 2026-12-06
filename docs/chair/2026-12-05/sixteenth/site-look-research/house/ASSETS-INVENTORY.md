# ASSETS-INVENTORY: fonts, colour, icons, pictures, words (our own site)

Second pass, 2026-12-06. Source read-only from `/home/user/wt/third-join` (paths relative to its `src/` unless they start with
`public/` or `dist/`). Build output: `/home/user/wt/site-look/house/dist` (the `vite build --mode e2e` the first inspector made).
Rendered numbers: `anatomy.jsonl` (104 captures) and `scripts/pics2.jsonl`. Asset table: `scripts/assets-scan.json` (made by
`scripts/assets-scan.py`; Pillow reads pixel sizes; "referenced" = the file's stem found by grep in `src/` or `index.html`, so a
template-built path such as `leg-${n}` shows as unreferenced). CONFIRMED = measured or read; PLAUSIBLE = inferred.

## (a) Fonts

| family as named in CSS | actual file | weights / styles | woff2 size | where loaded | role |
|---|---|---|---|---|---|
| Nunito | public/fonts/Nunito-*.woff2 | 400, 400 italic, 700, 800 | 42 124 · 44 904 · 41 548 · 42 860 B | `src/index.css:46-73` @font-face; Regular preloaded in `index.html:43` | body and UI (`design/tokens.js:453` sans) |
| Lora | public/fonts/Lora-*.woff2 | 400, 400 italic, 700, 700 italic | 45 824 · 49 340 · 46 036 · 49 100 B | `index.css:78-105`; Bold preloaded `index.html:44` | serif |
| "Crimson Text" | **the same Lora files** (`index.css:106-133`, "alias → Lora files") | 400, 400i, 700, 700i | (shared) | `index.css` | what every component asks for (`tokens.js` fontFamily.serif `"Crimson Text", Georgia, serif`) |
| JetBrains Mono | none shipped | — | — | named in `tokens.js` fontFamily.mono only | falls back to Fira Code / Consolas / system monospace (CONFIRMED: anatomy reports "system or fallback") |
| IM Fell English | none shipped (`public/fonts` has no file) | 400-700 | — | injected only if flag `imFellDisplayFace` is on (`lib/imFellFace.js:30-37`, `lib/flags.js:54`) | display face, OFF |
| Georgia, Arial, system-ui | system | — | — | fallbacks; Arial leaks onto unstyled `<button>`s (row 04: 6.5% of text, row 16: 9%) | unintended |

Total self-hosted woff2: 8 files, 361 KB (2 families). The same 8 faces also ship as TTF (125-136 KB each, ~1 MB) for PDF export only
(`index.css:18`). First load fetched 214-311 KB of font per route (MEASURES.md). CONFIRMED.

**Which pages use which** (share of visible characters, 1440, anatomy `a.type.families`; "Crimson Text" = Lora):
- Lora leads only on the landing (61%), Founders' Hall (57%) and as headings elsewhere; Nunito carries **72-99% of text on every
  other page**: Create Basic 82%, Advanced 86%, Library 82%, Realm 99%, Compendium section/entry 95-98%, pricing 93%, sign-in family
  89-94%, account 92-98%, About 93%, Guide 94%, Terms/Privacy 96%, Covenant 89%. CONFIRMED.
- Body size (most-used text run): landing Lora 17px/1.65; dossier frame Lora 15/1.6; tools Nunito 11-12px; forms Nunito 13/1.5;
  legal and About Nunito 13/1.7. The law asks for one text serif at 16px or more. CONFIRMED (measure) / the law reading is LAW-NOTES.md.
- Mono appears only in the loader (row 07, 62% of its text) and in dossier tags ("derived · npcs").
- Distinct font sizes a page: 3-17, median 7; the landing uses 17 sizes, the dossier frame 13. The token table `tokens.js` FS has
  **30 named sizes** (7 to 58 px, including half-steps 7.5 … 14.5). CONFIRMED.

## (b) Colour

**Named tokens.** Three layers, all CONFIRMED in source:
1. `design/tokens.js` lightColors (24 values): parchment-50 #FBF5E6 (page), -100 #F4EAD0, -200 #E8D9B0; ink-900 #1B1408 (primary
   text), -800 #2C2210, -600 #4A3B22 (body copy); gold-500 #C9A24C (primary CTA, brand, badges), -400 #D9B566 (hover), -700 #8C6F32,
   -800 #6A511F (gold text), -100 #F3E7C6; muted-500 #9C8068; slate-500 #5A6E82 / -700 #435463 / -100 #E4E9EE ("AI affordance");
   launch-500 #6B4FB8 / -700 #4A3A8C / -100 #EFEAF8 / -800 #2B2158 / -900 #1C1540 / sheen #3C3365 ("Available at launch" and paid);
   red-600 #A23434 / -100 #F4DEDE; green-600 #4A7A3A / -700 #3F6831; amber-500 #D08020 / -700 #8A5212 / -100 #FDF4EC;
   ring-blue #5B8FD6, ring-mauve #C86FB0 (Founders' Hall role rings only).
2. Legacy aliases `tokens.js:665-709` re-exported by `components/theme.js`: GOLD, GOLD_B, GOLD_BG rgba(201,162,76,.12), INK,
   INK_DEEP, MUTED, BODY, SECOND, BORDER #C8B89A, BORDER2 #F0E5C8, CARD #FFFBF5, PARCH, CARD_ALT #FAF6EF, CARD_HDR #FAF4E8, SLATE,
   RED, GREEN, AMBER, BLUE, GOLD_DEEP; plus `theme.js:70` AMBER_DEEP and the map-only GOLD_TXT, GOLD_SOFT, BORDER_STRONG #A6863C.
3. CSS custom properties `styles/organicVars.css` (26 colour vars): --oc-ink-deepest … --oc-ink-hairline, the dark "field"
   set (--oc-field-ground #211B12 …), --oc-rubric #8B2E2E (oxblood), --oc-entry #6A511F, button fills.
4. A `swatch` registry (`tokens.js:208`, **210 raw hex entries** keyed by their own hex, e.g. `'#7A4A1A' // category: Crafts`).
   It names colours without giving them a role, so it is a token file in form only.

Where used (rendered, 1440): page ground #F7F0E4 on every page (plates #FFFBF5); gold #C9A24C is the fill of the primary button
on landing, Create ("Generate Draft"), sign-up ("Create account"), reset ("Continue"); #A0762A/#8C6F32 gold text and borders on
every page; red #A23434 / #8B1A1A appear on landing, Realm, account, error pages; launch purple on every "Upgrade · Available at
launch" pill and the pricing credit packs; slate only on the Surveyor panel.

**Outside the tokens.** Scanning `src/**/*.js,jsx,css` (comments skipped, tokens.js and organicVars.css excluded): **572 distinct
hex values, 2 376 uses, in 269 files; 387 of them are not defined anywhere in the token files**; plus 45 distinct `rgb()/rgba()`
literals. Heaviest offenders: components/new/tabs/EconomicsTab.jsx (101 literals), design/townMapStyles.js (100),
new/SummaryTab.jsx (79), new/tabConstants.js (77), new/tabs/ResourcesTab.jsx (66): mostly the dossier, which is out of study.
On the studied pages: ConfigurationPanel.jsx alone hard-codes #9c8068, #1a5a28, #c05000, #f0faf2, #fff7f0, #c8b89a, #88c880,
#e08040, #c8b8a0, #c8a84a, #8a6020, #d0c0a8, #e8dcc8, #fffbf5 (lines 110-112, 193-251, 293). CONFIRMED.
Rendered: 5-28 distinct text colours a page (landing 19-20, dossier frame 24-28, sign-in family 6-8). CONFIRMED.

**Colours that carry meaning, and where one colour means two things** (CONFIRMED in source, seen on 06 and 18):
- Gold = "the primary action" (CTA fill) AND "Allow" for a nearby resource (ConfigurationPanel.jsx:226) AND the Economy priority
  slider (#A0762A, PrioritySliders.jsx:34) AND the selected archetype chip.
- Oxblood/red = danger and refusal (red-600) AND the Military slider (#8B1A1A, PrioritySliders.jsx:35) AND the "Under Siege" stress
  (#8b1a1a, data/stressTypes.js:26) AND the landing road (decoration).
- Green = success (green-600) AND the Religion slider (#1A5A28) AND "Abundant" resource (#1a5a28, ConfigurationPanel.jsx:110).
- Purple = paid / "Available at launch" (launch-*) AND the Magic slider (#5A2A8A) AND "Use my custom content" (swatch.magic,
  ConfigurationPanel.jsx:300) AND the custom-content Compendium tile.
- Browser default blue #0000EE appears as underlined links on Terms, Privacy and the footer capture (rows 39, 40, 47): an unstyled
  link, a colour the system never chose. CONFIRMED (anatomy `a.colour.links`).

## (c) Icons

| source | count | size | style | where |
|---|---|---|---|---|
| lucide-react (the only icon library in package.json) | **124 distinct icon names** imported in 108 files (most: X ×41 imports, Sparkles 14, AlertTriangle 12, Check 11) | `size` 10-18, mostly 12 (87) and 13 (74) | line, stroke | 45 of the files are in `components/map/`; gated OFF everywhere except the Realm map by `primitives/IconsContext.js` ("text-only nav, tabs, cards, buttons, badges") |
| Unicode glyphs used as icons | 48 distinct pictographic/arrow/shape characters in code, e.g. ✓ ✕ ✗ ▾ ▸ ▼ ▲ ↻ ↺ → ⇒ ○ ● ◆ ✦ ✎ ⚠ ★ ⚔ ⚓ ⚖ ☀ ☽ 🔒 | text size | text | chips (✓ Random), disclosures (▸ ▾), Regenerate (↻), Magic "○ No" , warnings |
| Own drawings | brand/seal.png (256², wax seal), brand/plaque.png (logo plaque 782×126), brand/arrow/arrow-strip.webp + arrow-filler.webp (painted quill-and-arrow nav, tiled ~31 times across the header), 104 heraldic SVG charges in map/charges (Realm/dossier shields), town glyphs and emblem paths drawn in code (design/organic/ornament) | | painted (brand) / flat line (charges) | nav, footer mark, Realm, dossier |
| Emoji | one 🔒 in source; none rendered on studied pages (anatomy `emojiInChrome` = 0) | | | |

Rendered icons a page (anatomy `a.icons.total`): 1-2 on almost every page, 3-7 on Library/account menu, 5 on the dossier frame,
**20 on the Realm**. CONFIRMED. The same idea, two icons (all lucide, in source): X / XCircle; Check / CheckCircle2 / CircleCheckBig;
AlertTriangle / AlertCircle / AlertOctagon / ShieldAlert; Clock / Clock3 / Hourglass; Link / Link2; Edit3 / Pencil / PenTool;
RefreshCw / RotateCcw / Undo2 / ↻ / ↺; Map / MapPin / MapPinned; Loader / Loader2; Plus / PlusCircle; Settings / Settings2 / Cog;
Help: HelpCircle on the map, "?" text and the word "Help" side by side on the Realm toolbar. CONFIRMED in source.

## (d) Pictures and graphics

290 image/video files in `dist/` (147.8 MB): 111 SVG, 88 PNG, 46 JPG, 37 WebP, 7 MP4, 1 ICO. CONFIRMED.

| folder | n | bytes | kind | used where |
|---|---|---|---|---|
| backgrounds/*.jpg/.webp | 50 | 14.0 MB | **painted art**, 1672×933/941 mostly; each in jpg + webp; 6 `.orig.jpg` copies (2.3 MB) with no reference | one full-bleed backdrop per route (`config/pageBackgrounds.js:36-52`: create, settlements, world-map, compendium, about, gallery, pricing, account; sign-in pages reuse create) |
| backgrounds/compendium | 12 | 0.47 MB | painted tiles 800×320 webp | Compendium hub tiles |
| backgrounds/landing | 5 | 1.1 MB | painted 1400 px | founding-world cards, gallery cards, sample library |
| evolution | 6 | 0.8 MB | painted 800×446, thorp → metropolis | tier pictures (library, event composer) |
| media/journey-legs/bg | 6 mp4 + 7 jpg | 43.6 MB | painted animation, 1280×720 stills | landing journey behind the hero (`loadingJourney/journeyManifest.js:34-56`, built by template) |
| videos/realm-journey.mp4 | 1 | 20.2 MB | painted animation | generation loader (`loadingJourney/ProgressJourneyOverlay.jsx`) |
| landing-maps/*.svg, realm-cnocby | 8 | 0.6 MB | **diagrams/maps** drawn by the engine | landing Realm specimen |
| landing-maps/k0…k4-exhibit | 33 | **62.8 MB** | engine renders (plates, wards, cathedral tones) 720-1100 px PNG | **no reference in src** (PLAUSIBLE: shipped by `public/` but unused) |
| map/charges | 104 | 0.27 MB | heraldic **ornament** SVG | shields in Realm/dossier |
| map/heightmaps, map/images | 45 | 1.5 MB | terrain heightmaps, map icons | Realm |
| brand, textures | 6 | 0.15 MB | seal, plaque, arrow (painted ornament); paper grain 256² | header, footer, plates |
| og-*.png, favicons | 7 | 0.2 MB | share cards 1200×630, icons | meta |

**Ten heaviest:** realm-journey.mp4 20.2 MB; journey legs 3, 4, 5, 6, 1, 2 (7.5, 7.3, 7.0, 6.9, 6.4, 6.1 MB); then three
k4-exhibit PNGs (ward-mill, ward-cathedral, block-glyph, 2.0 MB each, 1100×640, unreferenced). The heaviest still in use is
backgrounds/settlement-progression.jpg (571 KB, 1600×900, the Guide). CONFIRMED.

**Share of each page that is pictures** (1440): every page sits on a painted backdrop set as a CSS background over 100% of the
ground, washed and scrimmed so the parchment plates sit on it. Content pictures (`<img>`, outside header, not the backdrop):
landing 0.6% below a 100%-picture first screen (video); Create first screen 6%; Create forms 0%; Library anon 15%, signed in 0%;
Compendium hub ≈40% (12 tiles drawn as CSS backgrounds, estimated from capture 12); Compendium section/entry 0%; Gallery 0% with
local data, 14% with stubbed listings; pricing, sign-in, account, About, legal 0%; Guide 7.5%; dossier frame 7%. CONFIRMED
(`scripts/pics2.jsonl`; the compendium figure is PLAUSIBLE).

Painted artwork: backgrounds, compendium tiles, evolution, landing cards, journey video, the arrow/quill/seal. Diagrams and
ornaments: engine maps (landing specimen, Realm, dossier), heraldic charges, rules, hairlines, the double rule under the Create
headline, the size gauge. No photographs, no product screenshots, no charts on studied pages (charts only in Admin).

## (e) Words

**Verbs for making a settlement** (file:line; CONFIRMED in source, "seen" = rendered in a capture):
- Forge: "Forge a town →" `copy/en.js:83` (seen 03); "Forge your first settlement" `copy/landing.js:44`, `:275`, `founders/FirstHundredPage.jsx:128` (seen 01, 37); "Forge this exact town" `copy/landing.js:125`, `howto/ForgeExactDemo.jsx:77` (seen 01, 34); "Forge a settlement" `howto/RoadmapPage.jsx:100` (seen 18, 35); "Forge a Draft" `copy/en.js:196-197`; "Forge a follow-up" `copy/en.js:147`; "Forge your own" `copy/en.js:1059` (seen 17); "Forge a {tier}" `copy/en.js:1326`; eyebrow "FORGE A SETTLEMENT" (seen 05).
- Generate: "Generate Draft" `GenerateWizard.jsx:488` (seen 05, 06); "Generate a town" `HomeHero.jsx:490` (seen 04); "Basic Generate" / "Advanced Generate" `copy/en.js:196-197` (seen 04); "Generate your first settlement" `copy/en.js:865`; "Generate a settlement" (Realm, seen 11).
- Create: "Create a settlement" `copy/en.js:161`, `generate/WizardEmptyState.jsx:60` (seen 05); "Create the settlement" `surveyor/ConstructionPanel.jsx:291`; "Create a campaign" (Realm).
- Begin: "Begin a settlement" `copy/en.js:68`.
- Build: "Build an instant world" `store/operationRegistry.js:129`; "Build a realm" (seen 11).
- Regenerate / Roll: "Regenerate draft" `generate/WizardOutputToolbar.jsx:103`, title "Roll a fresh draft from the same configuration." `:100`; nav note "Pick a size. Roll a settlement" (seen 28).
- Fork: "Fork one of these curated settlements into your own draft" (Founding Worlds, seen 03), `settlements/SampleDashboard.jsx:24`.
- Draft: "Draft it" `surveyor/CustomContentPanel.jsx:313`; "Draft world" `map/WorldPulsePanel.jsx:260`.
- Simulate (as the method, not a button): "This one simulates." `copy/en.js:80-81` (seen 03).
**Eight verbs** (Forge, Generate, Create, Begin, Build, Roll/Regenerate, Fork, Draft) for one act; Forge and Generate share a single
screen (04: "Generate a town" above "Basic Generate" under a page that elsewhere says "Forge").

**Names for our own things, and double names** (CONFIRMED rendered unless marked):
- The output: settlement · town · dossier · draft · "Settlement bundle" (pricing) · "export bundle" · PDF.
- Tiers: Wanderer (pricing card) = "Free" (plan table column, seen 18) = free account; Cartographer = "premium" (label on the
  Place in Region card, seen 06) = "Subscribe"; Surveyor ("AI · EARLY ACCESS"); Founder Charter / chair / "The Founders' Hall".
- Size: Population (select) = Settlement Tier ("?" help) = Tier (closeout chip, gallery filter) = Settlement size (gauge aria);
  "Thorpe" in the UI, `thorp` token, "Thorp" earlier (`config/tierFacts.js:36-41`).
- Pages: Library (nav, h1) = "Settlements (1)" (section) = route `/settlements`; Realm (nav) = World Map (`HowToUse.jsx:320`) = `/map`;
  Guide (footer) = "The Keeper's Handbook" (h1, seen 35) = "Practical Guide" (`HowToUse.jsx:382`); About = "What this Is";
  Compendium = "Rules and data reference" (eyebrow); custom content = "My Custom Content" = "Content Studio" (`surveyor/CustomContentPanel.jsx:58`) = "Homebrew content" (`:298`).
- Features: Narrative Layer = Narrative Refinement Layer (`HowToUse.jsx:229`) = "Narrative AI Prompt" (an export, a different thing
  with a near name); "The covenant" heads a section on About (34) AND on the Founders' Hall (36), and `/covenant` is a third
  ("Portability Covenant").
- Threat: Regional Threat = Monster Threat ("?" help) = Heartland/Frontier/Embattled.

**Labels on primary buttons** (the gold or first CTA of each page, rendered): Forge your first settlement (landing) · Forge a town →
(Create anon) · Generate a town (Create signed in) · Generate Draft (Basic, Advanced) · New settlement (Library) · Start free /
Subscribe (pricing) · Sign in · Create account · Continue · Set new password · Go to Sign In / Go to sign in · Save profile ·
Send feedback · Request a chair · Forge your own (Gallery) · Email support (checkout failure).

**Helper lines** (verbatim):
1. "Leave blank to generate automatically" — `components/ConfigurationPanel.jsx:293`
2. "Grounded is the default. Grim explicitly permits generated slavery, trafficking, and torture themes." — `ConfigurationPanel.jsx:411`
3. "Roughly 10 to 20 seconds. Watch the pipeline as it runs." — `copy/en.js:158`

**Empty states** (verbatim):
1. "No public settlements here yet. Share one to found this collection." — `components/gallery/GalleryHubPage.jsx:155`
2. "No settlements in this campaign yet. Use the arrow button to move settlements here." — `components/settlements/CampaignFolder.jsx:352`
3. "Your shelves stand empty, and that is only the first morning of your survey. Every realm here began exactly where yours does now." — `copy/en.js:935`

**Errors and refusals** (verbatim):
1. "We could not find an account for that email address. Check the spelling, or create a new account." — `copy/en.js:274`
2. "There is no page at {path}, so this is the Create page instead. The address may be mistyped, or the link that sent you here may have gone stale." — `copy/en.js:552` (seen 44)
3. "We couldn’t verify this dossier" — `components/SingleDossierSuccessPage.jsx:240` (seen 20); and the generic "Something went wrong. Try again." — `copy/en.js:385`
