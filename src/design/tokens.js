/**
 * design/tokens.js — Single source of truth for every visual value in the app.
 *
 * This is the foundation the rest of the design system stands on. Every
 * colour, font, spacing value, radius, elevation, motion curve is meant to
 * come from here. Two consequences hold today, one is aspirational:
 *
 *   1. WCAG contrast fixes happen by editing token values here, not by
 *      hunting hard-coded hex strings across 80+ components. (Holds today.)
 *   2. Adding a brand variant means a new theme map, not a fork of every
 *      component file. (Holds today, for code that reads tokens.)
 *   3. ASPIRATIONAL — NOT YET TRUE: "dark mode is one map swap." The app
 *      ships ONLY the light theme; there is no dark theme, no toggle, and no
 *      prefers-color-scheme handling. A true one-swap dark mode is also blocked
 *      by two escape hatches that bypass this map: the exact-value `swatch[...]`
 *      hex keys below and inline `rgba()`/gradient literals in components. Those
 *      must be migrated to semantic tokens before a dark theme could "just work."
 *      Do not claim dark-mode support until that work lands.
 *
 * The legacy flat constants in `src/components/theme.js` are now a thin
 * re-export shim pointing here. New code should import from this file or
 * read CSS custom properties (which we emit once at app boot).
 *
 * Token naming follows a tier-suffix convention:
 *   - Backgrounds get the lighter range (50, 100, 200)
 *   - Text + accents get the mid-to-dark range (500, 600, 700, 800, 900)
 *   - Lower number = lighter; higher = darker (matches Tailwind's mental
 *     model and avoids re-teaching every new contributor)
 *
 * Spec references (UI Redesign PDF):
 *   §2.1 Typography  — display/prose/ui/mono tokens
 *   §2.2 Colour      — parchment / ink / gold / muted / violet / red / green / amber
 *   §2.3 Spacing     — 8-pt grid (space-1 .. space-12)
 *   §2.3 Radius      — card / button / input
 *   §2.3 Elevation   — 1 / 2 / 3
 *   §2.4 Motion      — quick / base / page / ambient
 */

// ── Colours ────────────────────────────────────────────────────────────────
// Light theme — the ONLY theme the app ships. A dark theme is NOT implemented;
// adding one would mean defining `darkColors` with the same keys AND first
// migrating the swatch/inline-rgba escape hatches (see header note 3).
const lightColors = Object.freeze({
  // Parchment — page + card surfaces
  'parchment-50':  '#FBF5E6',  // page background, default card surface
  'parchment-100': '#F4EAD0',  // hover surface, subtle fill
  'parchment-200': '#E8D9B0',  // card border, dividers

  // Ink — text + dark gradient surfaces
  'ink-900': '#1B1408',  // header gradient end, primary text
  'ink-800': '#2C2210',  // header gradient start, secondary text
  'ink-600': '#4A3B22',  // tertiary text, BODY COPY (replaces legacy MUTED for body)

  // Gold — primary accent, CTAs, brand
  'gold-500': '#C9A24C',  // primary CTA fill, brand mark, badges, gold borders
  'gold-400': '#D9B566',  // CTA hover
  'gold-700': '#8C6F32',  // active/pressed gold, strong gold borders
  'gold-800': '#6A511F',  // gold TEXT on light / gold-tint surfaces (WCAG AA — gold-500 fails)
  // gold-900: gold TEXT on PAINTED light grounds (the price page's cards and tables, the landing's
  // panels over the film). gold-800's hue (40°) and saturation, darker: the lightest step on that
  // hue that reads 4.5:1 at the 5th percentile of the pixels behind the under-development mark at
  // every light site, measured in Chromium at 1440x900 and 390x844 (2026-12-06; the worst site,
  // the price page's comparison rows, 4.53; the step one lighter, #5C471B, 4.48).
  'gold-900': '#5C461B',
  'gold-100': '#F3E7C6',  // opaque soft-gold fill (tertiary gold button surface)

  // Muted — chrome-only secondary text (NEVER body copy — fails WCAG)
  'muted-500': '#9C8068',

  // Slate — the AI register (THE SLATE CONVERSION, C13 owner ruling 2026-07-18:
  // "slate replaces violet, never removes the distinction"). The single visual
  // marker that means "this surface is AI-authored / gated / opt-in / spends
  // credits". Never used for anything else, never collapses with gold. Ratios
  // mirror the retired violet trio (tests/design/contrast.test.js recomputes):
  // white on slate-500 = 5.27 (AA) · slate-700 on slate-100 = 6.40 (AA) ·
  // slate-500 as text on slate-100 = 4.31 (just under AA — the deliberate
  // negative pin: the fill hue is never text on its own tint).
  'slate-500': '#5A6E82',  // AI affordance — fills, borders, icons
  'slate-700': '#435463',  // AI TEXT on slate-100
  'slate-100': '#E4E9EE',

  // Launch — THE OWNER, 2026-11-01 (ODQ §934.103): the dossier tabs that stand in the
  // strip as "Available at launch" teasers (War, Rumors & News, Faith while no live body
  // exists) wear "a purpleish hue just for distinction" and, the owner's second word the
  // same day, "purple hue with gold lettering". A register of its own, not the AI slate
  // (C13) and not the gold of the simulation's live tabs. The pairs, each measured
  // (tests/design/contrast.test.js recomputes): an IDLE teaser tab is the launch-100 wash
  // with gold-800 letters (6.3:1, AA) under a launch-500 rule; the ACTIVE teaser tab is
  // the launch-700 fill with gold-400 letters (4.7:1, AA) under a gold-500 rule
  // (3.3:1 on the fill, the non-text floor). Gold-500 as TEXT fails on parchment (2.4:1)
  // and on the fill (3.3:1), which is why the lettering is gold-800 at rest and gold-400
  // when lit, never gold-500. launch-500 stays the idle rule and the strip's accent.
  'launch-500': '#6B4FB8',
  'launch-700': '#4A3A8C',
  'launch-100': '#EFEAF8',
  // THE REGAL GROUND (the owner's third word, 2026-11-01: "a regal purple dark with a gloss
  // and shimmering gold lettering just to give the feel that it is in fact till launch").
  // launch-800 is the ground, launch-900 the gloss's deep end, launch-sheen the gloss's
  // highlight: launch-800 under eight parts of white, spelled as a hex so the contrast pins
  // can measure the LIGHTEST ground a gold letter ever sits on (gold-400 on it: 5.8:1).
  'launch-800': '#2B2158',
  'launch-900': '#1C1540',
  'launch-sheen': '#3C3365',

  // Red — destructive actions and hard errors; the only non-destructive use is
  // the named operatorAlert semantic alias, fenced to unread-count chrome.
  'red-600': '#8B2E2E',
  'red-100': '#F4DEDE',

  // Green — confirmation, canon-phase badge
  'green-600': '#4A7A3A',
  'green-700': '#3F6831',  // green TEXT on green-100 tints (green-600 as text is 4.23:1, just under AA)

  // Amber — warnings, drift-detected banners, founder lifetime pill
  'amber-500': '#D08020',  // amber fill / icon / border
  'amber-700': '#8A5212',  // amber TEXT on amber-100 (WCAG AA — amber-500 on amber-100 is 2.85:1)
  'amber-100': '#FDF4EC',

  // THE ROLE RINGS (docs/DESIGN_FOUNDERS_HALL.md §2) — the two staff hues worn
  // as a ring around a Founders' Hall plate when a chair-holder is ALSO staff.
  // Deliberately outside the gold family: a role is what you are to the product,
  // a chair is an honor you hold, and a staff mark must never read as purchasable
  // prestige. Used ONLY through the founderRing* named tokens below; the ring is
  // never the sole carrier of the fact (the plate also names the role in text).
  'ring-blue-400':  '#5B8FD6',  // Developer ring on the Hall's dark ceremonial field
  'ring-mauve-400': '#C86FB0',  // Admin ring — the purplish-pink of the owner's order
});

export const color = lightColors;

/**
 * A COLOUR AS AN ELEMENT READS IT: its name, and behind it the value it has by day. The names are what the dark look sets anew
 * (src/styles/night.css); by day none of them is, so the element is drawn in the very value that stands here.
 * @param {string} name @param {string} day @returns {string}
 */
export const named = (name, day) => `var(--${name}, ${day})`;

/**
 * A COLOUR SEEN THROUGH: `alpha` in the two letters a hex colour ends in ('2e'). A name takes no letters behind it, so there the browser
 * mixes it with nothing, in the same share. @param {string} tone @param {string} alpha @returns {string}
 */
export const seenThrough = (tone, alpha) => (String(tone).startsWith('#') ? `${tone}${alpha}` : `color-mix(in srgb, ${tone} ${+(parseInt(alpha, 16) / 2.55).toFixed(3)}%, transparent)`);

// ── Semantic colour aliases ─────────────────────────────────────────────────
// These map "what is this colour for" to "which raw token". When you
// change brand colours later, you change the raw tokens, not the
// semantic aliases.
export const semantic = Object.freeze({
  // Surfaces
  pageBg:        color['parchment-50'],
  cardBg:        color['parchment-50'],
  cardHover:     color['parchment-100'],
  // THE MATERIALS BRIDGE (Organic Craft, 2026-07-18): the app-wide card border /
  // divider is now the feint-rule material — the organic ink ramp's hairline tone
  // (design/organic/ink.js INK.hairline), the receding subdivision rule of the
  // manuscript grammar. One value swap, zero structural change; every surface
  // reading BORDER/cardBorder renders the new material. parchment-200 itself is
  // unchanged (exact-value swatch references keep their promise). Decorative
  // dividers carry no WCAG floor; interactive boundaries still use BORDER_STRONG.
  cardBorder:    '#C8B89A',

  // Text
  textPrimary:   color['ink-900'],
  textSecondary: color['ink-800'],
  textBody:      color['ink-600'],   // WCAG-passing body copy
  textChrome:    color['muted-500'], // chrome-only (header subtitles etc.)

  // Action
  ctaPrimary:        color['gold-500'],
  ctaPrimaryHover:   color['gold-400'],
  ctaPrimaryActive:  color['gold-700'],
  ctaAi:             color['slate-500'],
  ctaAiBg:           color['slate-100'],
  // THE SLATE PAIR (C13 ruling): the semantic light/dim register for
  // AI-authored surfaces — `slateLight` washes draft-slip surfaces, `slateDim`
  // carries the legible slate text/rule. New AI surfaces read THESE names;
  // the SLATE* flats below carry the same values (renamed from VIOLET* at
  // fold batch 2, 2026-07-19 — see the flats' comment).
  slateLight:        color['slate-100'],
  slateDim:          color['slate-700'],

  // Status
  // Operator-message unread count ONLY. This is an operational chrome alert,
  // not a general emphasis colour and never a reader/manuscript accent.
  operatorAlert:  color['red-600'],
  destructive:    color['red-600'],
  destructiveBg:  color['red-100'],
  success:        color['green-600'],
  successBg:      '#f0faf2',
  info:           '#2a3a7a',
  infoBg:         '#f0f4ff',
  warning:        color['amber-500'],
  warningBg:      color['amber-100'],

  // Status banner hairlines — the danger/success banners across the Account
  // sections were hand-typing '#e8b0b0' / '#b0d8b0' for their 1px borders.
  // Tokenized here so the boundary colour themes and contrast-audits centrally
  // with the fills it pairs with (destructiveBg / successBg).
  destructiveBorder: '#e8b0b0',
  successBorder:     '#b0d8b0',

  // Semantic stat-card tint surfaces (Account Subscription ledger). The
  // tier/credits/saves tiles group by a faint same-hue wash — gold/violet/green
  // for the value, with a deeper step for the conditional upsell footer. Routed
  // through tokens so the tints theme and audit centrally instead of as inline
  // rgba() literals scattered across the section.
  tintGoldSurface:     'rgba(201,162,76,0.12)',
  tintVioletSurface:   'rgba(124,58,237,0.06)',
  tintVioletSurfaceHi: 'rgba(124,58,237,0.10)',
  tintGreenSurface:    'rgba(42,122,42,0.06)',
  tintAmberSurfaceHi:  'rgba(208,128,32,0.10)',
});

// ── Exact-value migration swatchbook (colour burn-down) ──────────────────────
// The burn-down found ~140 distinct raw hex colours inline across the screen
// UI — a long tail of near-duplicate browns, creams, reds, greens, blues and
// purples accumulated over many phases. Consolidating them onto the curated
// palette above is a *visual* change (sub-perceptual for near-dupes, real for
// a few), so it is deferred to a separate, reviewed follow-up pass.
//
// To let `no-raw-color` go to ERROR *now* with zero rendered-pixel change,
// every such colour is routed through this map. value === the exact hex it
// replaces, so the render is byte-identical. The high-frequency, clearly
// semantic tones get readable keys; the rest are keyed by their exact hex.
// A future consolidation pass repoints keys here at curated tokens — call
// sites never change again.
export const swatch = Object.freeze({
  // Forked-color burndown (A+ design-a11y.2) — exact-value hex KEYS for consts
  // the codemod routed through swatch; zero rendered change, consolidation deferred.
  '#1A3A6A': '#1a3a6a',
  '#FFFDF8': '#fffdf8', // About's schematics: the paper inside their discs and boxes (CURES AFTER 7, L43)
  '#1A5A28': '#1a5a28',
  '#1B1408': '#1b1408',
  '#1C1409': '#1c1409',
  '#2A3A7A': '#2a3a7a',
  '#E8E2D6': '#e8e2d6',
  '#2C2210': '#2c2210',
  '#3A3A6A': '#3a3a6a',
  '#3A5A2A': '#3a5a2a',
  '#4A7A3A': '#4a7a3a',
  '#5A2A8A': '#5a2a8a',
  '#6A2A9A': '#6a2a9a',
  '#6B5340': '#6b5340',
  '#7C3AED12': '#7c3aed12',
  '#7C3AED40': '#7c3aed40',
  '#8A2F4A': '#8a2f4a',
  '#8A5A1A': '#8a5a1a',
  '#8B1A1A': '#8b1a1a',
  '#8C6F32': '#8c6f32',
  '#9C8068': '#9c8068',
  '#A23434': '#a23434',
  '#C8D0E8': '#c8d0e8',
  '#C9A24C': '#c9a24c',
  '#D08020': '#d08020',
  '#D4A445': '#d4a445',
  '#D8C8A8': '#d8c8a8',
  '#D9B566': '#d9b566',
  '#E0D0B0': '#e0d0b0',
  '#E0E8F0': '#e0e8f0',
  '#E8D9B0': '#e8d9b0',
  // THE SLATE CONVERSION (C13): the two violet-wash keys repointed to the slate
  // wash; at fold batch 2 (2026-07-19) the retired violet KEY spellings were
  // dropped and the keys renamed to the honest slate hex (value === key, the
  // swatchbook convention) — call sites updated in the same commit.
  '#E4E9EE': '#e4e9ee',
  '#E4E9EE80': '#e4e9ee80',
  '#F4DEDE': '#f4dede',
  '#F5ECD8': '#f5ecd8',
  '#F7EBF0': '#f7ebf0',
  '#FAF6EF': '#faf6ef',
  '#FBBF24': '#fbbf24',
  '#FBEAD0': '#fbead0',
  '#FCF6E7': '#fcf6e7',
  '#FFFBF5': '#fffbf5',
  // Recurring tones — named for readability (exact values; consolidation deferred)
  danger: '#8b2e2e',
  dangerBg: '#fdf4f4',
  success: '#1a5a28',
  successBg: '#f0faf2',
  info: '#2a3a7a',
  infoBg: '#f0f4ff',
  magic: '#5a2a8a',
  ai: '#6a2a9a',
  white: '#ffffff',
  inkMag: '#1b1408',
  inkMag2: '#3d2b1a',
  inkMag3: '#6b5340',
  // OutputContainer JSX migration (A+ components-core.2) — exact values, zero
  // rendered change; consolidation deferred like the rest of the long tail.
  errorBgDeep: '#2d0a0a',
  errorText: '#f0a0a0',
  stressAmber: '#ffd080',
  mutedBrown: '#9c8068',
  '#4A3B22': '#4a3b22',
  '#5A6E82': '#5a6e82', // THE SLATE CONVERSION (C13) — was the retired violet key '#7B4FCF'; renamed to the honest slate hex at fold batch 2 (2026-07-19)
  // Long tail — keyed by exact hex (consolidation deferred)
  '#1A2A5A': '#1a2a5a',
  '#1A3A8B': '#1a3a8b',
  '#1A4A2A': '#1a4a2a',
  '#2A3A6A': '#2a3a6a',
  '#2A5A7A': '#2a5a7a',
  '#2A5A8A': '#2a5a8a',
  '#2A7A2A': '#2a7a2a',
  '#2D1F0E': '#2d1f0e',
  '#3A1A1A': '#3a1a1a',
  '#3A1A5A': '#3a1a5a',
  '#3A1A7A': '#3a1a7a',
  '#3A2A10': '#3a2a10',
  '#3A2F18': '#3a2f18',
  '#3A5A1A': '#3a5a1a',
  '#3A5AB0': '#3a5ab0',
  '#4A1A4A': '#4a1a4a',
  '#4A3020': '#4a3020',
  '#4A3A1A': '#4a3a1a',
  '#4A8A60': '#4a8a60',
  '#5A1A1A': '#5a1a1a',
  '#5A3010': '#5a3010',
  '#5A3A00': '#5a3a00',
  '#5A3A10': '#5a3a10',
  '#5A3A1A': '#5a3a1a',
  '#5A3A2A': '#5a3a2a',
  '#5A3E28': '#5a3e28',
  '#5A4A2A': '#5a4a2a',
  '#5A6A1A': '#5a6a1a',
  '#5A6A9A': '#5a6a9a',
  '#6B4040': '#6b4040',
  '#6B4C2A': '#6b4c2a',
  '#7A0A0A': '#7a0a0a',
  '#7A1A1A': '#7a1a1a',
  '#7A3A00': '#7a3a00',
  '#7A4AAA': '#7a4aaa',
  '#7A4F0F': '#7a4f0f',
  '#7A5010': '#7a5010',
  '#7A5A1A': '#7a5a1a',
  '#7A5A2A': '#7a5a2a',
  '#7A6440': '#7a6440',
  '#7C3AED': '#7c3aed',
  '#8A2A2A': '#8a2a2a',
  '#8A3010': '#8a3010',
  '#8A3434': '#8a3434',
  '#8A5010': '#8a5010',
  '#8A5050': '#8a5050',
  '#8A50B0': '#8a50b0',
  '#8A5A20': '#8a5a20',
  '#8A6020': '#8a6020',
  '#8A8A8A': '#8a8a8a',
  '#8B3000': '#8b3000',
  '#8B3A1A': '#8b3a1a',
  '#991B1B': '#991b1b',
  '#A070C0': '#a070c0',
  '#A0762A': '#a0762a',
  '#A08060': '#a08060',
  '#B8860B': '#b8860b',
  '#BBBBBB': '#bbbbbb',
  '#C04040': '#c04040',
  '#C05000': '#c05000',
  '#C05010': '#c05010',
  '#C0CCE8': '#c0cce8',
  '#C49A3C': '#c49a3c',
  '#C54A4A': '#c54a4a',
  '#C87060': '#c87060', // settlement threat: embattled FILL/border tint (text fails AA — see #A0492F)
  '#A0492F': '#a0492f', // settlement threat: embattled TEXT (5.84:1 on CARD — the AA-passing step of #C87060)
  '#C88A8A': '#c88a8a',
  '#C8A0F0': '#c8a0f0',
  '#C8B098': '#c8b098',
  '#C8ECD4': '#c8ecd4',
  '#D0B880': '#d0b880',
  '#D0C0A8': '#d0c0a8',
  '#D4C4A0': '#d4c4a0',
  '#D8ECD8': '#d8ecd8',
  '#E0C080': '#e0c080',
  '#E0F0E0': '#e0f0e0',
  '#E0F0E4': '#e0f0e4',
  '#E2EEDB': '#e2eedb',
  '#E7D7B8': '#e7d7b8',
  '#E8D8B0': '#e8d8b0',
  '#E8D8C0': '#e8d8c0',
  '#E8DCC8': '#e8dcc8',
  '#E8E0D4': '#e8e0d4',
  '#E8ECFF': '#e8ecff',
  '#E8EEFF': '#e8eeff',
  '#E8F0E8': '#e8f0e8',
  '#E8F5EC': '#e8f5ec',
  '#EDE3CC': '#ede3cc',
  '#EEF0FF': '#eef0ff',
  '#F0D8FF': '#f0d8ff',
  '#F0E0F0': '#f0e0f0',
  '#F0E4C0': '#f0e4c0',
  '#F0E8D8': '#f0e8d8',
  '#F0EAD8': '#f0ead8',
  '#F0EBFF': '#f0ebff',
  '#F0F4E0': '#f0f4e0',
  '#F0F4FD': '#f0f4fd',
  '#F0FAF4': '#f0faf4',
  '#F4E4FF': '#f4e4ff',
  '#F4F6FD': '#f4f6fd',
  '#F4FAF4': '#f4faf4',
  '#F5E8C0': '#f5e8c0',
  '#F5EDE0': '#f5ede0',
  '#F5F0E8': '#f5f0e8',
  '#F7F0E4': '#f7f0e4',
  '#F8F0FC': '#f8f0fc',
  '#F8F0FF': '#f8f0ff',
  '#F8F4EE': '#f8f4ee',
  '#F8F4FD': '#f8f4fd',
  '#F8F4FF': '#f8f4ff',
  '#F8F9FF': '#f8f9ff',
  '#F9F3E8': '#f9f3e8',
  '#FAF6EE': '#faf6ee',
  '#FAF8F4': '#faf8f4',
  '#FDE8E8': '#fde8e8',
  '#FDEBEC': '#fdebec',
  '#FDF0E0': '#fdf0e0',
  '#FDF0E8': '#fdf0e8',
  '#FDF0F0': '#fdf0f0',
  '#FDF4EC': '#fdf4ec',
  '#FDF4F0': '#fdf4f0',
  '#FDF8E8': '#fdf8e8',
  '#FDF8EC': '#fdf8ec',
  '#FDF8EE': '#fdf8ee',
  '#FDF8F0': '#fdf8f0',
  '#FEF9EE': '#fef9ee',
  '#FFCFCF': '#ffcfcf',
  '#FFF0E0': '#fff0e0',
  '#FFF3ED': '#fff3ed',
  '#FFF7EC': '#fff7ec',
  // Referenced via swatch['#…'] in src but previously absent — they resolved to
  // `undefined` and rendered as no color (silent bug caught by
  // tests/lint/swatchResolves.test.js). Exact values; zero intended change.
  '#EEE9DF': '#eee9df', // CampaignFolder
  '#FAF3E8': '#faf3e8', // pdf primitives/sections (Dense, StatTile, PowerStructure, …)
  '#FBF5E6': '#fbf5e6', // pdf Cover
  '#F5F0FF': '#f5f0ff', // pdf Relationships / ViabilityAssessment
  // ConfigurationPanel NearbyResources four-state chips (a11y burndown). The
  // four-state model was carried by inline hex outside the token system; routed
  // here with zero rendered change. The abundant/depleted fg are paired with
  // their bg in tests/design/contrast.test.js (>=4.5:1); the chip BORDERS are UI
  // boundaries (1.4.11, >=3:1 not required for the soft tints but tokenized).
  '#C8B89A': '#c8b89a', // allow chip border
  '#88C880': '#88c880', // abundant chip border
  '#E08040': '#e08040', // depleted chip border
  '#FFF7F0': '#fff7f0', // depleted chip bg
  '#C8B8A0': '#c8b8a0', // incompatible-resource dashed border
  '#C8A84A': '#c8a84a', // random-pool chip border
  '#A0B0E0': '#a0b0e0', // ConfigurationPanel magical-trade-infrastructure info box border
  '#0F766E': '#0f766e', // LiveWarStatus trade-war accent (teal — second channel keyed by tone)
  // THE HOUSE DEVICE (the eager brand mark, components/brand/HouseDevice.jsx).
  // The organic-craft rubric oxblood + the dim-field ink/rubric — canonical
  // definitions live in src/design/organic/{rubrication,ink}.js (lazy); these
  // swatch keys give the EAGER header/loading/error mark token-routed access
  // without pulling the organic layer into the first-paint closure.
  '#8B2E2E': '#8b2e2e', // rubric oxblood — the device seal-point (light)
  '#ECE0C6': '#ece0c6', // dim-field ink — the device strokes on dark grounds
  '#E8A860': '#e8a860', // dim-field rubric — the device seal-point on dark grounds
  // Dossier reading-palette (src/components/new/tabs/tabPalette.js) — the darker
  // status/category colors the dense dossier tabs use (a deliberate print-legibility
  // palette on parchment, distinct from the lighter screen chrome tokens). Most
  // already exist above; these five were the still-absent ones.
  '#8A4010': '#8a4010', // TAB_WEAK — amber-brown "weak" score band
  '#7A4A1A': '#7a4a1a', // category: Crafts
  '#1A4A5A': '#1a4a5a', // category: Infrastructure
  '#7A1A5A': '#7a1a5a', // category: Entertainment
  '#1A5A3A': '#1a5a3a', // category: Adventuring
  '#D8C8A0': '#d8c8a0', // InstitutionsTab service-row rule when the row carries no status
});

// ── Typography ─────────────────────────────────────────────────────────────
// Token names follow the role (display-xl, prose-m, ui-s) rather than
// raw size. Adding a font weight or size variant means adding a token,
// not finding every place we wrote font-size: 14px inline.
export const fontFamily = Object.freeze({
  serif: '"Crimson Text", Georgia, serif',
  sans:  '"Nunito", system-ui, sans-serif',
  // ⛔ A TOKEN NAMES ONLY A FACE THE SITE LOADS (site defects B, P21, measured 2026-12-06:
  // the wait's step list named "JetBrains Mono" and the page had loaded Nunito and Crimson
  // Text alone). No monospace face is shipped, so the token names the generic families.
  mono:  'ui-monospace, monospace',
});

// The DISPLAY face is swappable at runtime via the `--oc-display-face` CSS custom
// property (V-27d IM Fell scaffold): UNSET (the default), var() falls back to the
// Crimson serif — byte-identical to the historical rendering; SET (e.g. to the IM
// Fell display face, src/lib/imFellFace.js) it swaps hero + section titles ONLY,
// leaving prose/body on the serif. Applied as an inline style value, so the browser
// resolves var() per element. Nothing lights it by default — see imFellFace.js.
const displaySerif = 'var(--oc-display-face, "Crimson Text"), Georgia, serif';

export const type = Object.freeze({
  // Display — Crimson serif (runtime-swappable display face), hero + section titles
  'display-xl': { family: displaySerif, size: 40, weight: 600, lineHeight: 1.15 },
  'display-l':  { family: displaySerif, size: 32, weight: 600, lineHeight: 1.2 },
  'display-m':  { family: displaySerif, size: 22, weight: 600, lineHeight: 1.25 },

  // Prose — Crimson serif, used for dossier body
  'prose-l':    { family: fontFamily.serif, size: 18, weight: 400, lineHeight: 1.65, style: 'italic' },
  'prose-m':    { family: fontFamily.serif, size: 16, weight: 400, lineHeight: 1.65 },

  // UI — Nunito sans, used for chrome
  'ui-l':       { family: fontFamily.sans, size: 13, weight: 700, letterSpacing: '0.04em', textTransform: 'uppercase' },
  'ui-m':       { family: fontFamily.sans, size: 14, weight: 600 },
  'ui-s':       { family: fontFamily.sans, size: 12, weight: 600 },

  // Mono — pipeline step IDs in "How this was simulated", JSON views
  'mono':       { family: fontFamily.mono, size: 13, weight: 400, lineHeight: 1.5 },
});

// ── Spacing (8-pt grid) ─────────────────────────────────────────────────────
export const space = Object.freeze({
  'space-1':  4,
  'space-2':  8,
  'space-3':  12,
  'space-4':  16,
  'space-5':  20,
  'space-6':  24,
  'space-7':  32,
  'space-8':  48,
  'space-9':  64,
  'space-10': 96,
  'space-11': 128,
  'space-12': 160,
});

// ── Border radius ──────────────────────────────────────────────────────────
export const radius = Object.freeze({
  card:   8,
  input:  6,
  button: 999,  // pill — matches the parchment-cartouche aesthetic
  sm:     4,
  md:     6,
  lg:     8,
  xl:     12,
});

// ── Elevation (shadow) ─────────────────────────────────────────────────────
export const elevation = Object.freeze({
  '1': '0 1px 3px rgba(27,20,8,0.08)',   // default cards
  '2': '0 4px 12px rgba(27,20,8,0.12)',  // hovered cards, sticky chrome
  '3': '0 12px 32px rgba(27,20,8,0.18)', // modals, popovers
});

// ── Bound Book surface steps ───────────────────────────────────────────────
// The three authored parchment grounds. AE-1 only establishes the vocabulary;
// existing semantic/legacy card aliases are deliberately NOT repointed until
// the elevation sweep can be judged as a visual change.
export const PARCHMENT_STEPS = Object.freeze({
  page:   color['parchment-50'],
  card:   color['parchment-100'],
  nested: color['parchment-200'],
});

// ── Motion ─────────────────────────────────────────────────────────────────
// Primitive values for the already-live twelve-behavior paper-physics grammar.
// `design/organic/motion.js` re-exports these names; keeping their values here
// satisfies the token-home law without changing a class, CSS variable, or pixel.
export const MOTION_PRIMITIVES = Object.freeze({
  duration: Object.freeze({
    press: '120ms',
    ink: '180ms',
    strike: '300ms',
    settle: '420ms',
    lay: '640ms',
  }),
  easing: Object.freeze({
    ink: 'cubic-bezier(0.33, 0, 0.2, 1)',
    settle: 'cubic-bezier(0.22, 1, 0.36, 1)',
    press: 'cubic-bezier(0.4, 0, 0.6, 1)',
  }),
});

// High-level SURFACE orchestration. This closed vocabulary classifies whether a
// composed surface resolves once, follows scroll, or stays still. It does not
// replace the lower-level organic gestures above; AE-4 will map declarations to
// those gestures. Every moving entry names an equal static composition.
export const MOTION = Object.freeze({
  none: Object.freeze({
    owner: 'static', durationMs: 0, easing: 'linear', iterations: 1,
    staticComposition: 'present',
  }),
  settle: Object.freeze({
    owner: 'time', durationMs: 320, easing: 'cubic-bezier(.2,.7,.3,1)', iterations: 1,
    staticComposition: 'settled', translateYPx: 6,
  }),
  reveal: Object.freeze({
    owner: 'time', durationMs: 640, easing: 'cubic-bezier(0.22,1,0.36,1)', iterations: 1,
    staticComposition: 'resolved',
  }),
  scrub: Object.freeze({
    owner: 'scroll', durationMs: null, easing: 'linear', iterations: 1,
    staticComposition: 'poster',
  }),
});

// Deprecated compatibility table. It has no live in-repo consumers, but AE-1 is
// data-only and therefore preserves the public export until a dedicated cleanup.
export const motion = Object.freeze({
  quick:   { duration: 120, easing: 'ease-out' },                       // hover, focus
  base:    { duration: 220, easing: 'cubic-bezier(.2,.7,.3,1)' },       // modal open, tab switch
  page:    { duration: 320, easing: 'cubic-bezier(.2,.7,.3,1)' },       // route change fade
  ambient: { duration: 600, easing: 'ease-in-out' },                    // hero parchment glow
});

// ── Layout (page content widths) ─────────────────────────────────────────────
// Single source of truth for how wide page content runs on desktop. Before
// this, every top-level page hard-coded its own centered max-width (440 / 680 /
// 760 / 860 / 960 / 1100 …), so the site read as arbitrary and felt narrow on
// wide monitors — a ~860px column on a 2000px screen leaves ~570px of painting
// dead on each side.
//
//   page  — the shared cap for content / reference / marketing pages. Wide
//           enough to use a large monitor, capped so it still reads as a
//           framed document on the parchment rather than a full-bleed app.
//   prose — comfortable single-column reading width for long-form text that
//           lives *inside* a `page`-wide container (keeps line length sane
//           even when the surrounding card is wide).
//   form  — genuine single-task forms (sign-in / sign-up / success). These
//           stay narrow on purpose; a 1200px-wide login form is bad UX.
export const layout = Object.freeze({
  page:    1200,
  prose:   820,
  // The Create landing column (HomeHero + the cards stacked under it:
  // WelcomeBackCard, the mode picker). One shared cap so those surfaces share a
  // single column edge instead of nesting four bespoke widths (720/520/560).
  landing: 720,
  form:    460,
});

// ── CSS custom property emission ────────────────────────────────────────────
// Call this once at app boot. Emits all tokens as CSS variables on the
// :root so any stylesheet can read them as `var(--color-gold-500)` etc.
// Components that import from this module get JS access; CSS gets the
// vars. Single source either way.
export function emitCssTokens(target = document.documentElement) {
  if (typeof document === 'undefined' || !target) return;
  const set = (k, v) => target.style.setProperty(k, String(v));

  for (const [k, v] of Object.entries(color))     set(`--color-${k}`, v);
  for (const [k, v] of Object.entries(semantic))  set(`--sem-${k.replace(/([A-Z])/g, '-$1').toLowerCase()}`, v);
  for (const [k, v] of Object.entries(space))     set(`--${k}`, `${v}px`);
  for (const [k, v] of Object.entries(radius))    set(`--radius-${k}`, typeof v === 'number' ? `${v}px` : v);
  for (const [k, v] of Object.entries(elevation)) set(`--elevation-${k}`, v);
  for (const [k, v] of Object.entries(PARCHMENT_STEPS)) set(`--parchment-step-${k}`, v);
  for (const [k, v] of Object.entries(MOTION)) {
    if (v.durationMs !== null) set(`--motion-${k}-duration`, `${v.durationMs}ms`);
    set(`--motion-${k}-easing`, v.easing);
    if ('translateYPx' in v) set(`--motion-${k}-translate-y`, `${v.translateYPx}px`);
  }
}

// ── THE LAUNCH SKIN ──────────────────────────────────────────────────────────
// The owner, 2026-11-01 (ODQ §934.103, X-39): "a regal purple dark with a gloss and shimmering
// gold lettering just to give the feel that it is in fact till launch", worn by everything that
// is "until launch": the dossier's teaser tabs, every launch-locked purchase control (the one
// that carries the Available-at-launch pill, lib/launchGate.js) and the AI pass button.
//
// THE GROUND is a gloss, which is a GRADIENT SHEEN and never a shadow: print has no z-axis
// (design/organic/ink.js) and the deep-craft kill-list counts every boxShadow. THE LETTERS
// are a gold gradient clipped to the glyphs and moved by the house shimmer keyframe
// (index.css :: sf-goldShimmer), which stands still under prefers-reduced-motion. The
// darkest letter stop is gold-400 and the lightest ground stop is launch-sheen, 5.8:1, and
// every pair is pinned in tests/design/contrast.test.js. No rgba, no new literal outside
// this file: the kill-list and the raw-colour budget read src/components, not here.
export const launchSkin = Object.freeze({
  /** The glossed ground. */
  ground: `linear-gradient(180deg, ${color['launch-sheen']} 0%, ${color['launch-800']} 42%, ${color['launch-900']} 100%)`,
  /** The ground's edge. */
  border: color['launch-700'],
  /** The rule under a LIT launch tab: brand gold on the deep ground (6:1, non-text). */
  rule: color['gold-500'],
  /** The letters' flat colour, for an icon or a glyph that cannot take the gradient. */
  ink: color['gold-400'],
  /** The shimmering letters: merge onto the label's own span, never onto an element that holds an icon. */
  shimmer: Object.freeze({
    backgroundImage: `linear-gradient(100deg, ${color['gold-400']} 0%, ${color['gold-100']} 45%, ${color['gold-400']} 62%, ${color['gold-400']} 100%)`,
    backgroundSize: '220% 100%',
    WebkitBackgroundClip: 'text',
    backgroundClip: 'text',
    color: 'transparent',
    animation: 'sf-goldShimmer 3.8s ease-in-out infinite',
  }),
});

// ── Backward-compat shim ───────────────────────────────────────────────────
// These constants mirror the legacy `src/components/theme.js` exports so
// the ~80 components that import from theme keep working unchanged. The
// shim file re-exports from here. Over time, components migrate to read
// tokens directly. Until then, both work.
export const legacy = Object.freeze({
  GOLD:     color['gold-500'],
  GOLD_B:   color['gold-400'],
  GOLD_BG:  'rgba(201,162,76,0.12)',
  INK:      color['ink-900'],
  INK_DEEP: color['ink-800'],
  MUTED:    color['muted-500'],   // unchanged — chrome only (eyebrows, subtitles)
  // BODY — new export. The WCAG-passing body-copy color. Components
  // currently using MUTED for actual prose (description text, helper
  // text, paragraph body) should migrate to this. The 4.5:1 contrast
  // ratio on parchment is what AA mandates and what MUTED fails.
  BODY:     color['ink-600'],
  SECOND:   color['ink-800'],
  // THE MATERIALS BRIDGE: BORDER is the feint-rule hairline (see semantic.cardBorder).
  BORDER:   '#C8B89A',
  BORDER2:  '#F0E5C8',            // a lighter parchment-150
  CARD:     '#FFFBF5',            // slightly warmer than parchment-50 for cards
  PARCH:    color['parchment-50'],
  CARD_ALT: '#FAF6EF',
  CARD_HDR: '#FAF4E8',

  // Flat aliases for palette colours that previously had only dashed keys.
  // Added in the colour burn-down so exact-match call sites can route through
  // a flat name like the rest.
  // THE SLATE CONVERSION (C13, owner ruling 2026-07-18) — COMPLETED at fold
  // batch 2 (2026-07-19): the AI register's flats are named SLATE* to match
  // the slate values they have carried since C13. The deferred identifier
  // rename (VIOLET*→SLATE*) landed as the batch's closing commit — every
  // consumer renamed at once (the all-or-none law), no VIOLET* alias left
  // behind. New AI surfaces read semantic.slateLight/slateDim or ctaAi/ctaAiBg.
  SLATE:    color['slate-500'],
  SLATE_DEEP: color['slate-700'],   // legible AI text on slate-100
  SLATE_BG: color['slate-100'],
  // THE LAUNCH REGISTER is worn through `launchSkin` above (X-39). Its eight flat LAUNCH_*
  // aliases left this eager object on 2026-11-02: no app module read them (ODQ §934.103).
  RED:       color['red-600'],
  RED_BG:    color['red-100'],
  GREEN:     color['green-600'],
  GREEN_DEEP: color['green-700'],   // legible green text on green-100 tints
  GREEN_BG:  semantic.successBg,
  AMBER:     color['amber-500'],
  AMBER_BG:  semantic.warningBg,
  AMBER_DEEP: color['amber-700'],   // legible amber text on amber-100
  BLUE:      semantic.info,
  BLUE_BG:   semantic.infoBg,
  GOLD_DEEP: color['gold-700'],
  GOLD_TXT:  color['gold-800'],      // legible gold text on light / gold-tint surfaces
  GOLD_SOFT: color['gold-100'],      // opaque soft-gold fill (tertiary gold button)
  // BORDER_STRONG — interactive-control border (buttons, inputs) at >=3:1 vs
  // both card (#FFFBF5) and page (#FBF5E6), satisfying WCAG 1.4.11 for UI
  // boundaries. The lighter BORDER (parchment-200) stays for decorative
  // dividers/card edges where the surface itself isn't the only affordance cue.
  BORDER_STRONG: '#A6863C',
  PARCH_100: color['parchment-100'],

  sans:   fontFamily.sans,
  serif_: fontFamily.serif,

  // xxxl/huge expose space-7 (32) and space-8 (48) — the between-SECTION rhythm
  // P5 prescribes. The xs..xxl run (4..24) is the within-cluster scale; xxxl/huge
  // are the decisive perceptual jumps between major chunks (hero -> body), so the
  // grouping reads from spacing alone rather than a borrowed border.
  SP: { xs: space['space-1'], sm: space['space-2'], md: space['space-3'],
        lg: space['space-4'], xl: space['space-5'], xxl: space['space-6'],
        xxxl: space['space-7'], huge: space['space-8'] },
  R:  { sm: radius.sm, md: radius.md, lg: radius.lg, xl: radius.xl },
  // pico/nano/micro extend the scale below xxs for the dense micro-typography
  // (badges, pills, eyebrows) the app legitimately uses. Ordered by SI magnitude
  // (pico < nano < micro < …) so 7 < 8 < 9 reads correctly. These give the
  // ~400 raw sub-10px sizes exact tokens to migrate to (zero visual change).
  //
  // The half-step and gap/display sizes below were added in the visual-budget
  // burn-down so EVERY raw inline fontSize in the screen UI has
  // an exact token to route through — keyed by size so the migration is
  // pixel-identical (zero visual change). The curated t-shirt steps above remain
  // the preferred vocabulary for new code; a future pass can consolidate the
  // dense legacy sizes onto them. Until then these let the no-raw-fontsize rule
  // go to error without changing a single rendered pixel.
  FS: {
    pico: 7, nano: 8, micro: 9, xxs: 10, xs: 11, sm: 12, md: 13, lg: 15, xl: 17, xxl: 20, h1: 24,
    '7.5': 7.5, '8.5': 8.5, '9.5': 9.5, '10.5': 10.5, '11.5': 11.5, '12.5': 12.5, '13.5': 13.5,
    '14': 14, '14.5': 14.5, '16': 16, '18': 18, '22': 22, '26': 26, '28': 28, '32': 32, '36': 36,
    // Display steps for the scrollable landing hero + section headings (spec §6:
    // hero h1 58px, closer h2 44px, section h2 34px). Additive — no existing key
    // changes, so every other surface renders byte-identically.
    '34': 34, '44': 44, '58': 58,
  },
  // ELEV — the 3-tier elevation (box-shadow) scale, exposed to legacy
  // importers. 1 = default cards, 2 = hover/sticky chrome, 3 = modals/popovers.
  // Added so components stop inventing bespoke shadows.
  ELEV: elevation,

  // Layout — shared page content widths (see `layout` above). Added so every
  // top-level page references one cap instead of inventing its own narrow
  // column. PAGE_MAX for content pages, PROSE_MAX for reading columns inside
  // them, FORM_MAX for genuine forms that should stay narrow.
  PAGE_MAX:    layout.page,
  PROSE_MAX:   layout.prose,
  LANDING_MAX: layout.landing,
  FORM_MAX:    layout.form,
});

// ── Realm/map chrome tokens (tree-shakeable standalone exports) ──────────────
// GOLD_TXT / GOLD_SOFT / BORDER_STRONG live OUTSIDE the `legacy` (L) object on
// purpose: they are consumed ONLY by the lazily-loaded Realm/map chrome
// (WorldMapToolbar, RealmStrip, AdvanceAutoResolveToggle), so keeping them as
// individual exports lets Rollup tree-shake them into the map chunk instead of
// welding them into the first-paint `legacy` object (which every eager surface
// pulls in). Values match the gold-800 / gold-100 scale steps + the WCAG-1.4.11
// interactive-control border. tokens.js is the token SOURCE, so a raw hex here
// is the canonical definition, not a fork.
export const GOLD_TXT  = '#6A511F';  // legible gold TEXT on light / gold-tint surfaces (WCAG AA)
// GOLD_TXT_PAINTED — gold TEXT on painted light grounds (gold-900; measured, see the step above).
// The under-development mark's colour on every light ground.
export const GOLD_TXT_PAINTED = '#5C461B';
export const GOLD_SOFT = '#F3E7C6';  // opaque soft-gold fill (tertiary gold button surface)
export const BORDER_STRONG = '#A6863C'; // interactive-control border ≥3:1 vs card + page (WCAG 1.4.11)

// ── Founders' Hall role rings (tree-shakeable standalone exports) ────────────
// Same discipline as the Realm/map chrome above, and for the same reason: these
// are consumed ONLY by the lazily-loaded Hall chunk (components/founders/*), so
// they stay OUT of the eager `legacy` object. Deliberately NOT re-exported through
// components/theme.js — that shim is eager, and welding two ceremonial hues into
// first paint to save an import path would spend the closure budget on a route
// most visitors never open.
//
// The ring is never the sole carrier of the fact: ChairPlate also names the role
// in text, so the hue is reinforcement, not information (WCAG 1.4.1).
export const founderRingDeveloper = '#5B8FD6'; // Developer ring — the Hall's blue
export const founderRingAdmin     = '#C86FB0'; // Admin ring — the purplish-pink of the owner's order
