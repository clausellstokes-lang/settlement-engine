/**
 * tests/design/organicSamples.test.js — THE PHASE-2 SAMPLE SET (the taste-veto
 * artifact) + its drift guard.
 *
 * Each of the five re-composed screens (registry.jsx) is SSR-rendered to a
 * self-contained HTML fixture in docs/samples/organic-craft/ with the organic CSS,
 * the font faces, and the org token vars inlined — a page the manager opens and
 * resizes for the preview legibility review, and the owner vetoes. The render is a
 * pure function of the fixtures + the CSS on disk, so a fresh build must byte-match
 * the committed files: a DELIBERATE composition/CSS change reds this and is re-minted
 * WITH a stated cause via:
 *
 *   UPDATE_ORGANIC_SAMPLES=1 npx vitest run tests/design/organicSamples.test.js
 *
 * (react-dom/server needs no DOM — this runs in the default node env.)
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

import { SAMPLES } from '../../src/components/organic/samples/registry.jsx';
import { organicCssRootBlock } from '../../src/design/organic/index.js';

const UPDATE = process.env.UPDATE_ORGANIC_SAMPLES === '1';
// The look samples (2026-12-05), each town at desk and phone width in one resizable page.
const LOOK_IDS = [
  'look-overview-city', 'look-overview-thorp',
  'look-institutions-city-a', 'look-institutions-city-b', 'look-institutions-city-c',
  'look-institutions-thorp-a', 'look-institutions-thorp-b', 'look-institutions-thorp-c',
  'look-economics-city', 'look-economics-thorp', 'look-economics-players-city', 'look-economics-players-thorp',
  'look-history-city', 'look-history-thorp', 'look-people-city', 'look-people-thorp', 'look-notes-city', 'look-notes-thorp',
  'look-f1-overview-city', 'look-f1-overview-thorp', 'look-f1-economics-city', 'look-f1-economics-thorp',
  'look-f1-history-city', 'look-f1-history-thorp',
  'look-f2-economics-city', 'look-f2-economics-thorp', 'look-f2-economics-players-city', 'look-f2-economics-players-thorp',
  'look-f3-economics-city', 'look-f3-economics-thorp', 'look-f3-economics-players-city', 'look-f3-overview-city', 'look-f3-overview-thorp',
  'look-f3-people-city', 'look-f3-people-thorp', 'look-f3-institutions-city', 'look-f3-institutions-thorp',
  // LOOK HOUSES 1 (lane/dossier-look-houses-2026-12-11): the proving Institutions roll, both audiences
  'look-houses-institutions-city', 'look-houses-institutions-thorp', 'look-houses-institutions-players-city', 'look-houses-institutions-players-thorp',
  // LOOK HOUSES 5 (lane/dossier-look-houses-2026-12-11, unit 2 (c)): the proving Services bill, both audiences
  'look-houses-services-city', 'look-houses-services-thorp', 'look-houses-services-players-city', 'look-houses-services-players-thorp',
  // LOOK HOUSES 9 (lane/dossier-look-houses-2026-12-11, unit P3): the proving Power register, both audiences
  'look-houses-power-city', 'look-houses-power-thorp', 'look-houses-power-players-city', 'look-houses-power-players-thorp',
  // LOOK PEOPLE 3 (lane/dossier-look-people-2026-12-12): the proving People roll, both audiences
  'look-people-roll-city', 'look-people-roll-thorp', 'look-people-roll-players-city', 'look-people-roll-players-thorp',
  // LOOK FRAME 2 (lane/dossier-look-frame-2026-12-11), B1: the owner's rail
  'look-frame-rail-under-city', 'look-frame-rail-ribbon-city', 'look-frame-rail-under-thorp', 'look-frame-rail-ribbon-thorp',
  'look-frame-rail-draft-city', 'look-frame-rail-narrated-city',
  // LOOK FRAME 7, unit M3: the owner's rail in edit mode, and a first narration running (the live part mounted)
  'look-frame-rail-edit-city', 'look-frame-rail-running-city',
  // LOOK FRAME 2, B2: the bar's read-only form
  'look-frame-bar-gallery-city', 'look-frame-bar-gallery-titled-city', 'look-frame-bar-gallery-thorp',
  'look-frame-bar-players-city', 'look-frame-bar-players-shut-city', 'look-frame-bar-players-thorp',
];
const DIR = resolve(process.cwd(), 'docs', 'samples', 'organic-craft');
// THE SHEET AS ONE (CURES REDS 2, unit 6): the kit's rules left organic.css for organicKit.css, whole and in their order,
// cut out before the motion grammar; the fixtures inline the sheet as one, so it is read back as one, byte for byte.
const ORGANIC_CSS = (() => {
  // BOOT 2, STOP 2: the lazily drawn motion rules left organic.css for organicMotion.css, whole and in their order, in three
  // runs around press and warm-dim; they are set back in their places, so the sheet is read back as it stood, byte for byte.
  const own = readFileSync(resolve(process.cwd(), 'src', 'styles', 'organic.css'), 'utf-8');
  const moved = (() => { const m = readFileSync(resolve(process.cwd(), 'src', 'styles', 'organicMotion.css'), 'utf-8'); return m.slice(m.indexOf('/* \u2500\u2500 THE MOTION GRAMMAR')); })();
  const [p, w, r] = ['/* 5 \u00b7 press', '/* 10 \u00b7 warm-dim', '/* Reduced motion'].map((s) => own.indexOf(s));
  const [i6, i11] = ['\n/* 6 \u00b7 slip-in', '\n/* 11 \u00b7 draft-settle'].map((s) => moved.indexOf(s));
  const app = own.slice(0, p) + moved.slice(0, i6) + own.slice(p, w) + moved.slice(i6, i11) + own.slice(w, r) + moved.slice(i11) + own.slice(r);
  const kit = readFileSync(resolve(process.cwd(), 'src', 'styles', 'organicKit.css'), 'utf-8');
  const cut = app.indexOf('/* ── THE MOTION GRAMMAR');
  return app.slice(0, cut) + kit.slice(kit.indexOf('/* ── The surface: role vars')) + app.slice(cut);
})();
const SAMPLES_CSS = readFileSync(resolve(process.cwd(), 'src', 'components', 'organic', 'samples', 'samples.css'), 'utf-8');

// Self-hosted faces the samples use (referenced at /fonts — resolves when the dir
// is served by the app/dev server; falls back to the metric-matched Georgia /
// system-ui stacks when a fixture is opened directly, so there is no FOUT reflow).
const FONT_FACES = [
  ['Lora', 'Lora-Regular.woff2', 400, 'normal'],
  ['Lora', 'Lora-Bold.woff2', 700, 'normal'],
  ['Lora', 'Lora-Italic.woff2', 400, 'italic'],
  ['Lora', 'Lora-BoldItalic.woff2', 700, 'italic'],
  ['Nunito', 'Nunito-Regular.woff2', 400, 'normal'],
  ['Nunito', 'Nunito-Bold.woff2', 700, 'normal'],
  ['Nunito', 'Nunito-ExtraBold.woff2', 800, 'normal'],
].map(([fam, file, w, style]) =>
  `@font-face{font-family:'${fam}';src:url('/fonts/${file}') format('woff2');font-weight:${w};font-style:${style};font-display:swap;}`,
).join('\n');

const PAGE_CSS = [
  '.oc-sample-page{margin:0;min-height:100vh;background:#f7f0e4;padding:clamp(1rem,3vw,2.5rem) 0;-webkit-font-smoothing:antialiased;}',
  '.oc-sample-page--field{background:var(--oc-field-ground);}',
  '.oc-sample-frame{max-width:72rem;margin:0 auto;}',
].join('\n');

// A look sample (registry entry with a `stylesheet`) inlines that sheet after the two; the five approved screens carry none,
// so their documents are the same bytes they always were.
function buildDoc(sample) {
  const body = renderToStaticMarkup(sample.render());
  const own = sample.stylesheet ? [sample.stylesheet].flat().map((f) => `\n${readFileSync(resolve(process.cwd(), f), 'utf-8')}`).join('') : '';
  const style = `${FONT_FACES}\n${organicCssRootBlock()}\n${PAGE_CSS}\n${ORGANIC_CSS}\n${SAMPLES_CSS}${own}`;
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${sample.title} · Organic Craft sample</title>`,
    `<style>\n${style}\n</style>`,
    '</head>',
    `<body class="oc-sample-page${sample.field ? ' oc-sample-page--field' : ''}" data-posture="${sample.posture}">`,
    `<main class="oc-sample-frame">${body}</main>`,
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

function buildIndex() {
  const rows = SAMPLES.map((s) =>
    `    <li><a href="./${s.id}.html">${escapeHtml(s.title)}</a> <span class="reg">${s.register} register${s.field ? ' · field mode (dim)' : ''}</span>${s.note ? renderToStaticMarkup(s.note()) : ''}</li>`,
  ).join('\n');
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>THE ORGANIC CRAFT WAVE — sample set</title>',
    "<style>body{font-family:Georgia,serif;background:#fbf5e6;color:#2c2210;max-width:44rem;margin:0 auto;padding:2rem 1.2rem;line-height:1.6;}h1{font-size:1.8rem;margin:0 0 .2em;}.eyebrow{text-transform:uppercase;letter-spacing:.12em;font-size:.72rem;color:#6b5340;font-family:system-ui,sans-serif;}ul{list-style:none;padding:0;}li{padding:.6em 0;border-top:1px solid #e8d9b0;}a{color:#8b2e2e;font-size:1.15rem;text-decoration:underline;}.reg{display:block;font-size:.8rem;color:#6b5340;font-family:system-ui,sans-serif;}.note{font-size:.9rem;color:#6b5340;}.lk-note{font-family:system-ui,sans-serif;font-size:.85rem;line-height:1.45;color:#4b5563;margin:.4em 0 0;}.lk-note p{margin:0 0 .35em;}.lk-note__title{font-weight:700;color:#1f2937;}.lk-note a{font-size:inherit;}</style>",
    '</head>',
    '<body>',
    '  <div class="eyebrow">Phase 2 · the taste-veto artifact</div>',
    '  <h1>THE ORGANIC CRAFT WAVE — sample set</h1>',
    '  <p class="note">Five surfaces re-composed under the Organic Craft law. Open each and resize the window to read it at desk and field widths; the field sample is art-directed for the dim mobile companion. Fonts resolve when served with the app (the /fonts path); opened directly they fall back to the metric-matched system stacks.</p>',
    '  <ul>',
    rows,
    '  </ul>',
    '</body>',
    '</html>',
    '',
  ].join('\n');
}

function escapeHtml(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

if (UPDATE) {
  mkdirSync(DIR, { recursive: true });
  for (const s of SAMPLES) writeFileSync(resolve(DIR, `${s.id}.html`), buildDoc(s));
  writeFileSync(resolve(DIR, 'index.html'), buildIndex());
}

describe('organic craft — the phase-2 sample set', () => {
  it('enumerates the five taste-veto screens (incl. the field-mode dossier), then the look samples', () => {
    expect(SAMPLES.slice(0, 5).map((s) => s.id)).toEqual([
      'dossier-desk', 'library-desk', 'compendium-desk', 'pricing-desk', 'dossier-field',
    ]);
    expect(SAMPLES.slice(0, 5).every((s) => !s.stylesheet)).toBe(true);
    expect(SAMPLES.slice(5).map((s) => s.id)).toEqual(LOOK_IDS);
    expect(SAMPLES.slice(5).every((s) => s.stylesheet[0] === 'src/styles/organicDevices.css' && s.stylesheet[1] === 'src/components/organic/samples/look/look.css')).toBe(true);
    expect(SAMPLES.some((s) => s.field)).toBe(true); // FIELD MODE present
    expect(new Set(SAMPLES.map((s) => s.register))).toEqual(new Set(['artifact', 'instrument', 'reference']));
  });

  it('each committed fixture is byte-identical to a fresh SSR render (drift guard)', () => {
    for (const s of SAMPLES) {
      const file = resolve(DIR, `${s.id}.html`);
      expect(existsSync(file), `${s.id}.html missing — run: UPDATE_ORGANIC_SAMPLES=1 npx vitest run tests/design/organicSamples.test.js`).toBe(true);
      expect(readFileSync(file, 'utf-8'), `${s.id}.html is stale — regen with UPDATE_ORGANIC_SAMPLES=1`).toBe(buildDoc(s));
    }
    const idx = resolve(DIR, 'index.html');
    expect(existsSync(idx)).toBe(true);
    expect(readFileSync(idx, 'utf-8')).toBe(buildIndex());
  });

  // ORDER 1, "NO NOTE ON THE PAGE" (the owner, 2026-12-06: "remove the S cards at the top of the dossiers"). A look page
  // carries no note above its dossier (the first note on a page, if any, comes after the page: the forms' captions below
  // it); the note's words are not lost, they are the sample's entry in the index beside its link, the same markup.
  it("no look page carries a note above the dossier; each look sample's note is its entry in the index", () => {
    const idx = buildIndex();
    for (const s of SAMPLES.slice(5)) {
      const doc = readFileSync(resolve(DIR, `${s.id}.html`), 'utf-8');
      const body = doc.slice(doc.indexOf('<main class="oc-sample-frame">'));
      const firstPage = body.search(/class="(?:oc-surface lk-page|lk-frame)[" ]/);
      const firstNote = body.indexOf('<aside class="lk-note"');
      expect(firstPage, `${s.id}: no dossier page found`).toBeGreaterThan(-1);
      expect(firstNote === -1 || firstNote > firstPage, `${s.id}: a note stands above the dossier`).toBe(true);
      expect(typeof s.note, `${s.id}: no note for the index`).toBe('function');
      const note = renderToStaticMarkup(s.note());
      expect(note.startsWith('<aside class="lk-note" data-look-note=""><p class="lk-note__title">'), `${s.id}: the note is not a titled note`).toBe(true);
      expect(body.includes(note), `${s.id}: the note is still on the page`).toBe(false);
      const li = idx.split('\n').find((l) => l.startsWith(`    <li><a href="./${s.id}.html">`)) || ''; // its own entry (a note may link to another)
      expect(li.endsWith(`${note}</li>`), `${s.id}: the index entry does not carry its note`).toBe(true);
    }
    expect(SAMPLES.slice(0, 5).every((s) => !s.note)).toBe(true); // the five approved screens carry no note and gain none
  });

  // THE FIRST-VISIT CARDS LEAVE THE LOOK (the sixteenth chair, 2026-12-06, under the owner's deferral: the three
  // first-visit teaching cards are removed from the product by another lane). No look page draws them, their dismiss verb
  // or a slot for them, and the look's sheet styles neither.
  it('no look page carries the first-visit teaching cards, their dismiss verb or a slot for them', () => {
    const CARDS = ['Why this town hangs together', 'Why this is a session', 'Where hooks come from', 'Got it ×'];
    const look = readFileSync(resolve(process.cwd(), 'src/components/organic/samples/look/look.css'), 'utf-8');
    const frame = readFileSync(resolve(process.cwd(), 'src/components/organic/samples/look/LookOverview.jsx'), 'utf-8');
    const carried = [];
    for (const s of SAMPLES.slice(5)) {
      const doc = readFileSync(resolve(DIR, `${s.id}.html`), 'utf-8');
      for (const w of [...CARDS, 'lk-callouts', 'lk-dismiss']) if (doc.includes(w)) carried.push(`${s.id}: ${w}`);
    }
    for (const w of ['lk-callouts', 'lk-dismiss']) if (look.includes(w)) carried.push(`look.css: ${w}`);
    for (const w of [...CARDS, 'callouts', 'CALLOUTS', 'first-visit']) if (frame.includes(w)) carried.push(`LookOverview.jsx: ${w}`);
    expect(carried).toEqual([]);
    expect(SAMPLES.slice(5).length).toBeGreaterThan(30); // the walk read every look page
  });

  it('each fixture is a self-contained doc: inlined fonts, org vars, and both stylesheets', () => {
    const doc = buildDoc(SAMPLES[0]);
    expect(doc.startsWith('<!doctype html>')).toBe(true);
    expect(doc).toContain('@font-face');
    expect(doc).toContain('--oc-ink-body');      // the org token vars are inlined
    expect(doc).toContain('.oc-register');        // organic.css inlined
    expect(doc).toContain('.oc-tier');            // samples.css inlined
    // No third-party font/asset ORIGIN on the critical path (the SVG xmlns URI is a
    // namespace identifier, not a fetch — it is fine).
    expect(doc).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com/i);
    expect(doc).not.toMatch(/(?:src|href)\s*=\s*["']https?:/i);
    expect(doc).toContain("url('/fonts/");        // self-hosted faces only
  });

  it('the field-mode fixture carries the dim surface + posture', () => {
    const doc = buildDoc(SAMPLES.find((s) => s.field));
    expect(doc).toContain('oc-sample-page--field');
    expect(doc).toContain('data-posture="field"');
    expect(doc).toContain('oc-field');            // the surface swaps to the field ramp
  });
});
