/**
 * PDF design system — palette, type scale, spacing, page geometry.
 *
 * The palette shares the app's HUE with the on-screen UI (design/tokens.js is the
 * canonical source), but the accent inks are deliberately PRINT-TUNED: darker and
 * more saturated than their screen tokens so they hold ink density on white stock
 * (the lighter screen gold/green/violet wash out in print). This is NOT a pixel
 * mirror of the screen — the screen↔PDF parity contract (domain/display/parityContract.js
 * PARITY_EXEMPT) already declares tone COLOR per-surface (web RGB scale vs this print
 * palette); only the DATA/labels are pinned to match. Each print-tuned accent below
 * names its screen-token lineage, and tests/pdf/printPaletteContract.test.js enforces
 * that the print variant stays at-or-darker than its token so a re-skin can't silently
 * lighten the printed product past legibility.
 *
 * All measurements in PDF points (pt). 1mm = 2.83465pt; @react-pdf accepts
 * either a number (pt) or a string with unit (e.g. "16mm"). For consistency
 * we use numbers everywhere and pre-convert mm where it's natural to think
 * in mm (page margins).
 */
import { Font, StyleSheet } from '@react-pdf/renderer';
import { color, swatch as tones } from '../design/tokens.js';

// ── Color palette ────────────────────────────────────────────────────────────
// Neutrals that legitimately equal the screen tokens reference them directly (so a
// re-skin of those flows straight through). The chromatic accents are print-tuned
// darker variants of their named screen token — see the header + the contract test.
export const PAPER = '#F5EBD3'; // what a sheet of vellum shows until its leaf is drawn, or where the leaf could not be fetched
export const PLAIN = tones.white; // plain paper: a white sheet
const SECOND = '#2C2210'; const FAINT = '#6B5340';
export const palette = {
  ink:     '#1B1408',  // heads and names
  second:  SECOND,  // running text
  muted:   '#5C4630',  // the smaller lines
  faint:   FAINT,
  gold:    '#8B2E2E',  // the red of the site's labels
  goldBg:  PAPER,
  card:    PAPER,
  border:  '#B09C70',  // hairlines
  dots:    '#8F7B54',  // the dotted lines left for notes
  initial: '#6B4E12',  // the tall first letter of a page's opening
  good: SECOND, goodBg: PAPER, warn: FAINT, warnBg: PAPER, bad: '#8B2E2E', badBg: PAPER, cool: SECOND, coolBg: PAPER,
  ai: color['slate-700'], aiTint: color['slate-100'], aiRule: color['slate-500'],
};

// Faction / category colors — match the tab components
export const factionColors = {
  government:    '#6B5340',
  military:      '#6B5340',
  economy:       '#6B5340',
  religious:     '#6B5340',
  magic:         '#6B5340',
  criminal:      '#6B5340',
  infrastructure:'#6B5340',
  crafts:        '#6B5340',
  defense:       '#6B5340',
  entertainment: '#6B5340',
  adventuring:   '#6B5340',
  other:         '#6B5340',
};

// ── Relationship colors — DELETED, NOT MOVED (§67.2) ────────────────────────
// ⛔ THIS TABLE DID NOT CARRY A STALE TINT. IT CARRIED A SEMANTIC ERROR, and the
// paid PDF chapter rendered it:
//   allied        '#1a5a28'  is canonical TRADE_PARTNER's hue — the react-PDF
//                            chapter painted an ALLIANCE IN THE TRADE COLOUR
//   trade_partner '#a0762a'  a hue in no canonical table at all
//   rival / cold_war / hostile  all '#8b1a1a' — three distinct relationship types
//                            rendered indistinguishably
//   patron / client          both '#2a3a7a' — two more collapsed onto one
//   vassal, neutral          absent entirely
// Meanwhile the jsPDF exporter beside it (utils/generateCampaignPDF.js) painted
// the canonical set, so ONE PRODUCT SHIPPED TWO PDF SYSTEMS THAT DISAGREED WITH
// EACH OTHER about what an alliance looks like. Every surface now reads
// domain/display/relationshipColors.js, which is a bijection with the
// engine's own relationship vocabulary.

// ── Font registration ────────────────────────────────────────────────────────
// Lora (open SIL) for serif body, Nunito for sans labels/nav. Both shipped as
// static assets under public/fonts/ so the PDF render never depends on an
// external CDN. (Earlier builds pulled from fonts.gstatic.com — Google rotated
// the v32 URLs and PDF export broke silently for everyone.)
Font.register({
  family: 'Lora',
  // ?v=2 cache-busts the browser's pre-strip copy. The Lora files were re-cut to
  // drop the broken fi/fl/ff ligature glyphs, but the URL is unchanged — so
  // without a version bump the browser keeps handing react-pdf the old
  // (ligating) font and the tofu after "f" persists. Bump this whenever the
  // Lora binaries change again.
  fonts: [
    { src: '/fonts/Lora-Regular.ttf?v=2',    fontWeight: 400 },
    { src: '/fonts/Lora-Bold.ttf?v=2',       fontWeight: 700 },
    { src: '/fonts/Lora-Italic.ttf?v=2',     fontWeight: 400, fontStyle: 'italic' },
    { src: '/fonts/Lora-BoldItalic.ttf?v=2', fontWeight: 700, fontStyle: 'italic' },
  ],
});

Font.register({
  family: 'Nunito',
  // ?v=2 cache-busts the pre-strip copy, same as Lora above. Nunito *also*
  // shipped with the `liga` GSUB feature and broken fi/fl/ff glyphs, so every
  // Nunito label/header/tag/caption in the PDF formed the tofu-after-"f"
  // artifact — even after Lora was stripped. These files were re-cut to drop
  // the ligature features (glyphs preserved 1:1). Bump on any Nunito re-cut.
  fonts: [
    { src: '/fonts/Nunito-Regular.ttf?v=2',   fontWeight: 400 },
    { src: '/fonts/Nunito-Bold.ttf?v=2',      fontWeight: 700 },
    { src: '/fonts/Nunito-ExtraBold.ttf?v=2', fontWeight: 800 },
    { src: '/fonts/Nunito-Italic.ttf?v=2',    fontWeight: 400, fontStyle: 'italic' },
  ],
});

// Disable hyphenation — looks bad in narrative prose and breaks names like
// "Becanahau" mid-line.
// Spaces come to this rule as a "word" too: each is told alone, for the renderer takes two spaces in a row for the middle of a
// word, and would end the line there with a hyphen.
Font.registerHyphenationCallback((word) => (word.trim() ? [word] : word.split('')));

// ── Type scale ───────────────────────────────────────────────────────────────
// THE SITE'S FIVE SIZES, on paper: a chapter's name, a section, the reading size, the smaller lines, the label.
// Beside them the few an entry needs (entry, lead, register), the line under the cover's name, the tall first letter and the largest name.
// Nothing is printed smaller than `label`.
export const SIZE = { cover: 46, initial: 34, name: 22, section: 14.5, line: 13, entry: 11, lead: 10.5, body: 10, register: 9.4, small: 8.8, label: 8 };
export const type = {
  cover_title: { fontFamily: 'Lora', fontSize: SIZE.cover, fontWeight: 700, lineHeight: 1.05, color: palette.ink },
  cover_meta:  { fontFamily: 'Nunito', fontSize: SIZE.small, color: palette.muted },
  page_head:   { fontFamily: 'Lora', fontSize: SIZE.name, fontWeight: 700, color: palette.ink, lineHeight: 1.15 },
  section:     { fontFamily: 'Lora', fontSize: SIZE.section, fontWeight: 700, color: palette.ink, lineHeight: 1.2 },
  sub:         { fontFamily: 'Lora', fontSize: SIZE.section, fontWeight: 700, color: palette.ink, lineHeight: 1.2 },
  sub_alt:     { fontFamily: 'Nunito', fontSize: SIZE.label, fontWeight: 700, color: palette.gold, textTransform: 'uppercase', letterSpacing: 0.75 },
  body:        { fontFamily: 'Lora', fontSize: SIZE.body, color: palette.second, lineHeight: 1.5 },
  body_em:     { fontFamily: 'Lora', fontSize: SIZE.body, color: palette.ink, fontWeight: 700, lineHeight: 1.5 },
  prose:       { fontFamily: 'Lora', fontSize: SIZE.body, color: palette.second, lineHeight: 1.5 },
  italic:      { fontFamily: 'Lora', fontSize: SIZE.body, color: palette.second, fontStyle: 'italic', lineHeight: 1.5 },
  small:       { fontFamily: 'Lora', fontSize: SIZE.small, color: palette.second, lineHeight: 1.42 },
  label:       { fontFamily: 'Nunito', fontSize: SIZE.label, fontWeight: 700, color: palette.gold, textTransform: 'uppercase', letterSpacing: 0.75 },
  label_em:    { fontFamily: 'Nunito', fontSize: SIZE.label, fontWeight: 700, color: palette.gold, textTransform: 'uppercase', letterSpacing: 0.75 },
  label_plain: { fontFamily: 'Nunito', fontSize: SIZE.label, color: palette.faint, fontWeight: 700, textTransform: 'none', letterSpacing: 0 },
  caption:     { fontFamily: 'Lora', fontSize: SIZE.small, color: palette.muted, lineHeight: 1.42 },
  pill:        { fontFamily: 'Nunito', fontSize: SIZE.label, fontWeight: 700, letterSpacing: 0.2 },
  numeric_xl:  { fontFamily: 'Lora', fontSize: SIZE.name, fontWeight: 700, color: palette.ink, lineHeight: 1 },
  numeric:     { fontFamily: 'Lora', fontSize: SIZE.section, fontWeight: 700, color: palette.ink },
};

// ── Raw point-size tokens ──────────────────────────────────────────────────────
// The `type` scale above bundles size + family + weight + color for whole text
// roles. But the dense chapter layouts frequently override just the size on top
// of a spread role (e.g. `{ ...type.italic, fontSize: pt['10.5'] }`). These
// point-valued constants give every such raw inline size a token to route
// through — keyed by the exact size so the migration off raw literals is
// byte-identical (zero visual change). With these in place the no-raw-fontsize
// lint rule can go to error across the PDF subsystem too. Values are PDF points.
export const pt = {
  '6.5': 8, '7': 8, '7.5': 8.8, '8': 8.8, '8.5': 8.8, '9': 8.8, '9.5': 10, '10': 10, '10.5': 10, '11': 10, '12': 10, '13': 14.5, '14': 14.5, '16': 14.5,
  '22': 22, '50': 46,
};

// ── Spacing scale ────────────────────────────────────────────────────────────
export const space = {
  xxs: 2,
  xs:  4,
  sm:  6,
  md:  10,
  lg:  16,
  xl:  24,
  xxl: 36,
  section: 28,
};

// ── Page geometry ────────────────────────────────────────────────────────────
// Both portrait. A sheet's words, its head and its foot stand inside the same margins.
export const page = {
  A4:     { size: 'A4',     width: 595.28, height: 841.89, marginTop: 58, marginBottom: 46, marginH: 54 },
  letter: { size: 'LETTER', width: 612,    height: 792,    marginTop: 51, marginBottom: 46, marginH: 48 },
};
/** The geometry of a sheet by its name in the export ('A4' or 'LETTER'). @param {string} [size] */
export const pageOf = (size) => (size === 'LETTER' ? page.letter : page.A4);
/** How wide the words of a page may run on that sheet, in points. @param {string} [size] */
export const bodyWidth = (size) => { const p = pageOf(size); return p.width - 2 * p.marginH; };
/** What a sheet shows where no picture lies: the vellum's own tone, or white. @param {string} [paper] 'vellum' or 'plain' */
export const groundOf = (paper) => (paper === 'plain' ? PLAIN : PAPER);

// ── Shared StyleSheets ───────────────────────────────────────────────────────
export const sheet = StyleSheet.create({
  page: {
    backgroundColor: palette.card,
    paddingTop: page.A4.marginTop,
    paddingBottom: page.A4.marginBottom,
    paddingLeft: page.A4.marginH,
    paddingRight: page.A4.marginH,
    fontFamily: 'Lora',
    fontSize: 10,
    color: palette.second,
  },
  // Cover page — full bleed, no header/footer
  coverPage: {
    backgroundColor: palette.card,
    padding: 0,
  },
  row:        { flexDirection: 'row' },
  col:        { flexDirection: 'column' },
  fill:       { flex: 1 },
  rule:       { height: 0.6, backgroundColor: palette.border, marginVertical: space.md },
  ruleAccent: { height: 1, backgroundColor: palette.gold, marginVertical: space.sm },
});

/** The style of a page's sheet, by its size and its paper. @param {string} [size] @param {string} [paper] */
export const sheetStyle = (size, paper) => {
  const p = pageOf(size);
  return { ...sheet.page, backgroundColor: groundOf(paper), paddingTop: p.marginTop, paddingBottom: p.marginBottom, paddingLeft: p.marginH, paddingRight: p.marginH };
};

// ── Convenience helpers ──────────────────────────────────────────────────────
export const tone = (k) => ({ color: palette[k] || palette.second });

// The ground behind a toned entry is the bare page for every tone (row 1472: no tint, no box).
export const toneBg = {
  good: palette.card, warn: palette.card, bad: palette.card, cool: palette.card,
  ai: palette.card, gold: palette.card, muted: palette.card,
};

// ── Exact-value migration swatchbook (colour burn-down) ──────────────────────
// A handful of raw inline hex colours in the PDF sections had no palette token.
// Routed through this map at their exact value (zero rendered change) so the
// no-raw-color rule can go to error. value === the hex it replaces. Consolidate
// onto `palette` in a later reviewed pass.
export const swatch = Object.freeze({
  '#E7D7B8': '#e7d7b8',
  '#F0E8D8': '#f0e8d8',
  '#F5F0FF': '#f5f0ff',
  '#F8F4FD': '#f8f4fd',
  '#FAF3E8': '#faf3e8',
  '#FBF5E6': '#fbf5e6',
});
