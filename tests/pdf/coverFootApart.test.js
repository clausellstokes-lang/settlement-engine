/** @vitest-environment node */
/**
 * coverFootApart.test.js: THE FOOT OF THE PRINT'S COVER (MEND 2 (N)). "SETTLEMENTFORGE" and "CAMPAIGN" ran over one another and
 * "PRINTED" ran into its date, for the row was wider than the page and its words were squeezed. Read from the renderer's own
 * layout: each word of the row has the width its letters need, and a clear space stands before the next, with a long date and a
 * short one, inside the page's margins.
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
function texts(node, left = 0, /** @type {any[]} */ out = []) {
  const at = left + (node.box?.left || 0);
  if (node.type === 'TEXT') {
    const lines = node.lines || [];
    const wide = Math.max(0, ...lines.map((/** @type {any} */ l) => (l.runs || []).reduce((/** @type {number} */ n, /** @type {any} */ r) => n + (r.xAdvance || 0), 0)));
    out.push({ words: lines.map((/** @type {any} */ l) => l.string).join(' ').trim(), from: at, to: at + wide, lines: lines.length });
  }
  for (const child of node.children || []) texts(child, at, out);
  return out;
}

async function foot(/** @type {string} */ now) {
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  const { normalizeSettlement } = await import('../../src/domain/normalizeSettlement.js');
  const { buildViewModel } = await import('../../src/pdf/lib/viewModel.js');
  const { Cover } = await import('../../src/pdf/sections/Cover.jsx');
  const settlement = normalizeSettlement(generateSettlementPipeline({ settType: 'village', culture: 'germanic' }, null, { seed: 'r8b-seam', customContent: {} }));
  /** @type {any} */ let layout = null;
  await renderToBuffer(React.createElement(/** @type {any} */ (Document), { onRender: (/** @type {any} */ r) => { layout = r._INTERNAL__LAYOUT__DATA_; } },
    React.createElement(Cover, { settlement, vm: buildViewModel({ settlement }), now })));
  const page = layout.children[0];
  const all = texts(page);
  return { page, row: ['SettlementForge', 'Campaign', `Printed ${now}`].map((w) => all.find((t) => t.words === w) || { words: `missing: ${w}` }) };
}

describe('the foot of the cover', () => {
  for (const now of ['September 30, 2026', 'May 1, 2026']) {
    test(`its words stand apart, printed ${now}`, async () => {
      const { page, row } = await foot(now);
      expect(row.map((t) => t.words)).toEqual(['SettlementForge', 'Campaign', `Printed ${now}`]);
      for (const t of row) { expect(t.lines, `${t.words}: on one line`).toBe(1); expect(t.to - t.from, `${t.words}: measured`).toBeGreaterThan(20); }
      for (let i = 1; i < row.length; i += 1) expect(row[i].from - row[i - 1].to, `clear space between "${row[i - 1].words}" and "${row[i].words}"`).toBeGreaterThanOrEqual(5.5);
      expect(row[2].to, 'inside the page\'s right margin').toBeLessThanOrEqual(page.box.width - page.box.paddingRight + 1);
    }, 60_000);
  }
});
