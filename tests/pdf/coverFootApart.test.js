/** @vitest-environment node */
/**
 * coverFootApart.test.js: THE COVER'S FIELDS AND ITS FOOT STAND APART (MEND 2 (N)). "SETTLEMENTFORGE" and "CAMPAIGN" ran over one another and
 * "PRINTED" ran into its date, for the row was wider than the page and its words were squeezed. Since 2026-12-26 the day of printing and the
 * campaign are ruled fields and the seal closes the sheet under them. Read from the renderer's own layout: every label and its value stand on
 * one line with a clear space between them, inside the margins; and whatever the cover has to say, two crises, sentences, a very long name,
 * on A4 and on US Letter, its last field ends above the seal and its first line begins under the painting.
 */
import React from 'react';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { Document, Font, renderToBuffer } from '@react-pdf/renderer';

const FONTS = join(dirname(fileURLToPath(import.meta.url)), '../../public/fonts');
// The on-disk fonts before the PDF module's own registration, as fullDocByteRender.test.js registers them.
Font.register({ family: 'Lora', fonts: [
  { src: join(FONTS, 'Lora-Regular.ttf'), fontWeight: 400 }, { src: join(FONTS, 'Lora-Bold.ttf'), fontWeight: 700 },
  { src: join(FONTS, 'Lora-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' }, { src: join(FONTS, 'Lora-BoldItalic.ttf'), fontWeight: 700, fontStyle: 'italic' }] });
Font.register({ family: 'Nunito', fonts: [
  { src: join(FONTS, 'Nunito-Regular.ttf'), fontWeight: 400 }, { src: join(FONTS, 'Nunito-Bold.ttf'), fontWeight: 700 },
  { src: join(FONTS, 'Nunito-ExtraBold.ttf'), fontWeight: 800 }, { src: join(FONTS, 'Nunito-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' }] });

/** Every laid-out text: its words, where it begins, and where its letters end. @param {any} node */
function texts(node, left = 0, /** @type {any[]} */ out = [], above = 0) {
  const at = left + (node.box?.left || 0); const top = above + (node.box?.top || 0);
  if (node.type === 'TEXT') {
    const lines = node.lines || [];
    const wide = Math.max(0, ...lines.map((/** @type {any} */ l) => (l.runs || []).reduce((/** @type {number} */ n, /** @type {any} */ r) => n + (r.xAdvance || 0), 0)));
    out.push({ words: lines.map((/** @type {any} */ l) => l.string).join(' ').trim(), from: at, to: at + wide, lines: lines.length, top, foot: top + (node.box?.height || 0), size: node.style?.fontSize });
  }
  for (const child of node.children || []) texts(child, at, out, top);
  return out;
}

/** The cover alone, laid out. @param {any} props @param {any} [more] what the record is given beside its own @param {any} [seen] beside the view model */
async function cover(props, more = {}, seen = {}) {
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  const { normalizeSettlement } = await import('../../src/domain/normalizeSettlement.js');
  const { buildViewModel } = await import('../../src/pdf/lib/viewModel.js');
  const { Cover } = await import('../../src/pdf/sections/Cover.jsx');
  const settlement = { ...normalizeSettlement(generateSettlementPipeline({ settType: 'village', culture: 'germanic' }, null, { seed: 'r8b-seam', customContent: {} })), ...more };
  const vm = buildViewModel({ settlement });
  /** @type {any} */ let layout = null;
  await renderToBuffer(React.createElement(/** @type {any} */ (Document), { onRender: (/** @type {any} */ r) => { layout = r._INTERNAL__LAYOUT__DATA_; } },
    React.createElement(Cover, { settlement, ...props, vm: { ...vm, ...seen, overview: { ...vm.overview, ...seen.overview }, summary: { ...vm.summary, ...seen.summary } } })));
  expect(layout.children, 'the cover is one sheet').toHaveLength(1);
  return { page: layout.children[0], all: texts(layout.children[0]) };
}

const TWO_CRISES = { chips: ['Under siege', 'Plague'].map((label) => ({ label, summary: 'The roads into the place end at the besiegers\' lines, and nothing goes in or out openly without their leave, by day or by night.' })) };
const SENTENCES = { summary: { crisis: { chips: [...TWO_CRISES.chips, { label: 'Famine' }] } }, overview: { prosperityInCrisis: 'Prosperous before the siege; Struggling while it lasts.' },
  safetyQualifier: 'The law here answers to a gang, and the watch looks the other way when it is told to.' };

describe('the cover', () => {
  for (const now of ['September 30, 2026', 'May 1, 2026']) {
    for (const size of ['A4', 'LETTER']) {
      test(`its fields and its foot stand apart, printed ${now}, ${size}`, async () => {
        const { page, all } = await cover({ now, size });
        const right = page.box.width - (size === 'LETTER' ? 48 : 54);
        const one = (/** @type {string} */ w) => { const t = all.find((x) => x.words === w); expect(t, w).toBeTruthy(); expect(t.lines, `${w}: on one line`).toBe(1); expect(t.to - t.from, `${w}: measured`).toBeGreaterThan(8); expect(t.to, `${w}: inside the right margin`).toBeLessThanOrEqual(right + 1); return t; };
        const printed = one('PRINTED:'); const day = one(now); const campaign = one('CAMPAIGN:'); const house = one('SettlementForge');
        expect(day.from - printed.to, 'clear space between the label and the date').toBeGreaterThanOrEqual(5.5);
        expect(campaign.top, 'the campaign stands under the date').toBeGreaterThanOrEqual(day.foot);
        expect(house.top - campaign.foot, 'the seal stands clear of the last field').toBeGreaterThan(12);
      }, 60_000);
    }
  }
  const LONG = 'The Free and Sovereign Harbour of Saint Bartholomew under the Seven Hills';
  for (const [title, more, seen] of /** @type {Array<[string, any, any]>} */ ([
    ['no crisis', {}, {}], ['two crises of three, and both sentences', {}, SENTENCES], ['a very long name', { name: LONG }, {}],
    ['a name of one long word', { name: 'Llanfairpwllgwyngyllgogerychwyrndrobwll' }, {}], ['everything at once', { name: LONG }, SENTENCES],
  ])) {
    test(`${title}: nothing runs into the seal, off the sheet or into the painting, A4 and US Letter`, async () => {
      for (const size of ['A4', 'LETTER']) {
        const { page, all } = await cover({ now: 'September 30, 2026', size, isAnonymous: true, narrativeMode: true }, more, seen);
        const right = page.box.width - (size === 'LETTER' ? 48 : 54);
        const seal = all.find((x) => x.words === 'SettlementForge'); const last = all.find((x) => x.words === 'CAMPAIGN:'); const first = all.find((x) => x.words === 'SETTLEMENT DOSSIER');
        expect(last.foot, `${size}: above the seal`).toBeLessThan(seal.top - 6);
        // the picture stands on the foot of the sheet and its bare paper begins at 0.435 of its height from there; the words begin no higher
        const picture = { ratio: 1870 / 1323 };
        expect(first.top, `${size}: some of the painting is left`).toBeGreaterThan(page.box.height * 0.3);
        expect(first.top, `${size}: and the words stand as low as on a bare cover, or higher`).toBeLessThanOrEqual(page.box.height - (page.box.width * picture.ratio * 0.435) + 1);
        // a line that wraps keeps its last space, which no eye sees: 3 points for it
        for (const t of all) if (t.words) expect(t.to, `${size}: "${t.words.slice(0, 40)}" inside the right margin`).toBeLessThanOrEqual(right + 3);
      }
    }, 60_000);
  }
});
