/**
 * @vitest-environment node
 *
 * headingsKeepTheirRow.test.jsx: IN THE PRINTED DOSSIER NO HEADING IS THE LAST LINE OF A PAGE (row 1471).
 *
 * The rule stood since 2026-12 as `minPresenceAhead`, and seventeen printed books still held over thirty headings alone at a page's foot
 * ("Economy (10)", "Others with influence", "Kinds of crime"). Two causes: react-pdf moves a piece for its presence only where another
 * piece stands before it among its siblings (`@react-pdf/layout :: shouldBreak`), and such a heading is mostly the first of its own group;
 * and the room asked for was less than the first row of cards needs. `src/pdf/primitives/Heading.jsx :: GroupHead` is the one door now.
 *
 * The walk reads react-pdf's own laid-out tree, as cardGridFoot.test.jsx does, and judges by the WORDS on the page, so a heading that
 * goes round the door is caught as well. The first page that holds nothing but the chapter's own band is no fault: nothing ends there.
 */
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import React from 'react';
import { describe, test, expect } from 'vitest';
import { Font, Document, renderToBuffer } from '@react-pdf/renderer';

const FONT_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../public/fonts');
Font.register({
  family: 'Lora',
  fonts: [
    { src: join(FONT_DIR, 'Lora-Regular.ttf'), fontWeight: 400 },
    { src: join(FONT_DIR, 'Lora-Bold.ttf'), fontWeight: 700 },
    { src: join(FONT_DIR, 'Lora-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
    { src: join(FONT_DIR, 'Lora-BoldItalic.ttf'), fontWeight: 700, fontStyle: 'italic' },
  ],
});
Font.register({
  family: 'Nunito',
  fonts: [
    { src: join(FONT_DIR, 'Nunito-Regular.ttf'), fontWeight: 400 },
    { src: join(FONT_DIR, 'Nunito-Bold.ttf'), fontWeight: 700 },
    { src: join(FONT_DIR, 'Nunito-ExtraBold.ttf'), fontWeight: 800 },
    { src: join(FONT_DIR, 'Nunito-Italic.ttf'), fontWeight: 400, fontStyle: 'italic' },
  ],
});

/** The words that open a group in the chapters read here; a group that counts its rows ends "(n)". */
const OPENS_A_GROUP = /^(?:.+ \(\d+\)|The most influential|Others with influence|Everyone else|Relationships|Kinds of crime|Supporting capabilities|Food security|Past events|Current tensions|The powers|Rule and succession|Who runs this settlement|The hall and the criminals)$/;

const CHAPTERS = ['Institutions', 'NotableNPCs', 'PowerStructure', 'DefenseSecurity', 'EconomicsTrade', 'HistoryFounding', 'PlotHooks'];
const TOWNS = [['village', 'pdffoot-village-4'], ['town', 'pdffoot-town-2'], ['town', 'house-look-1'], ['city', 'pdffoot-city-1'], ['city', 'pdfrow-2']]; // the fifth since 2026-12-26: "Religious (4)" stood alone at the foot of its page 8

const lineText = (n) => (n.lines || []).map((l) => l.string).join(' ').trim();

/** Every page but the last whose lowest printed line opens a group; `heads` counts the headings the walk saw. */
function headsAlone(layout) {
  const out = [];
  let heads = 0;
  const pages = layout?.children || [];
  pages.forEach((page, i) => {
    const texts = [];
    const walk = (node, top) => {
      if (!node || node.props?.fixed) return;
      const y = top + (node.box?.top || 0);
      if (node.type === 'TEXT' && node.lines && lineText(node)) texts.push({ words: lineText(node), bottom: y + (node.box?.height || 0) });
      (node.children || []).forEach((c) => walk(c, y));
    };
    (page.children || []).forEach((c) => walk(c, 0));
    heads += texts.filter((t) => OPENS_A_GROUP.test(t.words)).length;
    if (i === pages.length - 1 || !texts.length) return;
    const last = texts.reduce((a, b) => (b.bottom > a.bottom ? b : a));
    if (OPENS_A_GROUP.test(last.words)) out.push(`page ${i + 1} ends with "${last.words}"`);
  });
  return { out, heads };
}

async function townOf(settType, seed) {
  const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  const { normalizeSettlement } = await import('../../src/domain/normalizeSettlement.js');
  const { printRecordOf } = await import('../../src/domain/display/printRecord.js');
  const { printedQuotesOf } = await import('../../src/domain/voices/voicePlan.js');
  const { buildViewModel } = await import('../../src/pdf/lib/viewModel.js');
  const { buildPrintProse } = await import('../../src/domain/display/stateProse/printProse.js');
  const { governanceStressTypesOf } = await import('../../src/domain/display/governanceAccount.js');
  const { resolvePrimaryStress } = await import('../../src/generators/stressPriority.js');
  const settlement = printRecordOf(
    normalizeSettlement(generateSettlementPipeline({ ...DEFAULT_CONFIG, settType }, null, { seed, customContent: {} })),
    { audience: 'owner' },
  );
  return {
    settlement,
    vm: buildViewModel({ settlement, phase: 'draft', dmView: true }),
    voices: printedQuotesOf(settlement, { customTraditions: null }),
    stateProse: buildPrintProse(settlement, { worldState: null, faithUnlocked: false }),
    primaryStress: resolvePrimaryStress(governanceStressTypesOf(settlement)),
  };
}

async function layOut(Chapter, town) {
  let layout = null;
  await renderToBuffer(React.createElement(
    Document,
    { onRender: (p) => { layout = p._INTERNAL__LAYOUT__DATA_; } },
    React.createElement(Chapter, { ...town, narrativeMode: town.vm.narrativeMode }),
  ));
  return layout;
}

describe('no heading is the last line of a printed page', () => {
  test('seven chapters of five settlements', async () => {
    const faults = [];
    let heads = 0;
    for (const [settType, seed] of TOWNS) {
      const town = await townOf(settType, seed);
      for (const name of CHAPTERS) {
        const mod = await import(`../../src/pdf/sections/${name}.jsx`);
        const seen = headsAlone(await layOut(mod[name], town));
        heads += seen.heads;
        faults.push(...seen.out.map((f) => `${seed}, ${name}: ${f}`));
      }
    }
    // The walk saw the headings it judges: chapters that stopped printing them cannot pass by having none to read.
    expect(heads).toBeGreaterThan(60);
    expect(faults).toEqual([]);
  }, 300_000);
});
