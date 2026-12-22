/** @vitest-environment node */
/**
 * tests/pdf/printOneSpelling.test.js: THE PRINTED SETTLEMENT HOLDS ONE SPELLING (the chair's ruling of 14:31 UTC on 2026-12-22). The whole
 * dossier is made by its own entry point and every word it draws is read, over places of every size, in calm and in crisis: none is of
 * the other spelling (`tests/lint/oneSpelling.table.json`, and an ending in -ise where the site writes -ize). What the maker typed is
 * printed as typed.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
vi.unmock('../../src/domain/display/townPrinted.js');
vi.mock('../../src/lib/analytics.js', async (o) => ({ ...(await o()), track: () => {} }));
vi.mock('../../src/lib/researchCapture.js', async (o) => ({ ...(await o()), captureFingerprint: () => {} }));
/** @type {{ el: any }} */ const CAUGHT = { el: null };
vi.mock('@react-pdf/renderer', async (o) => ({ ...(await o()), pdf: (/** @type {any} */ el) => { CAUGHT.el = el; return { toBlob: async () => new Blob(['%PDF']) }; } }));

import { townPrinted } from '../../src/domain/display/townPrinted.js';
import { generateSettlementPDF } from '../../src/utils/generateSettlementPDF.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildFoundryModuleFiles } from '../../src/foundry/moduleBuilder.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const { forms } = JSON.parse(readFileSync(new URL('../lint/oneSpelling.table.json', import.meta.url), 'utf8'));
/** The words in -ise that the site writes with a z. */
const ISE = /^(?:\w*(?:organ|recogn|real|special|author|legitim|apolog|standard|stabil|milit?ar|central|formal|monopol|item|scandal|categor|privat|rational|normal|final|minim|maxim|emphas|critic|sympath|jeopard|general|neutral|mobil|colon|modern|local|penal|patron|scrutin|summar|symbol|util|visual|vandal|terror|victim|ideal|brutal|civil|character))is(?:e|es|ed|ing|er|ers|ation|ations)$/i;
const other = (/** @type {string} */ word) => Object.hasOwn(forms, word.toLowerCase()) || ISE.test(word);

/** Every line the document draws, a line's own pieces together. @param {any} node @param {string[]} acc @returns {string[]} */
const lines = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) lines(n, acc); return acc; }
  if (typeof node !== 'object') return acc;
  if (typeof node.type === 'function') return lines(node.type(node.props), acc);
  if (node.type === 'TEXT') { acc.push(lines(node.props?.children, []).join('')); return acc; }
  return lines(node.props?.children, acc);
};
/** @param {any} s */
async function printed(s) {
  CAUGHT.el = null;
  await generateSettlementPDF(s, { phase: 'canon', eventLog: [], faithUnlocked: true });
  return lines(CAUGHT.el);
}
const forge = (/** @type {string} */ settType, /** @type {string} */ seed, /** @type {string[]} */ crisis = []) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType,
  ...(crisis.length ? { selectedStresses: crisis, selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} });
const PLACES = /** @type {Array<[string, string[]]>} */ (['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].flatMap((size) => [[size, []], [size, ['occupied']], [size, ['famine']], [size, ['under_siege']]]));

beforeAll(async () => {
  await loadGenerationLawPayloads();
  globalThis.document = /** @type {any} */ ({ createElement: () => ({ click() {} }), body: { appendChild() {}, removeChild() {} } });
  URL.createObjectURL = () => 'blob:one';
  URL.revokeObjectURL = () => {};
}, 120_000);

describe('the printed settlement', () => {
  it('holds none of the other spelling, over places of every size, in calm and in crisis', async () => {
    /** @type {string[]} */ const met = [];
    let read = 0;
    for (const [i, [size, crisis]] of PLACES.entries()) {
      for (const line of await printed(forge(size, `one-spelling-${i}`, crisis))) {
        read += 1;
        for (const word of line.match(/[A-Za-z]+/g) || []) if (other(word)) met.push(`${size}: ${word} | ${line.slice(Math.max(0, line.indexOf(word) - 50), line.indexOf(word) + 40)}`);
      }
    }
    expect(read).toBeGreaterThan(5000);
    expect([...new Set(met)]).toEqual([]);
  }, 300_000);

  it('prints what the maker typed as they typed it', async () => {
    const s = forge('town', 'one-spelling-typed');
    s.institutions.push({ name: "Hob's harbor", category: 'Economy', source: 'custom', isCustom: true, desc: 'My color of honor, a harbor I organised myself' });
    s.config.customName = "Rook's Harbor"; s.name = "Rook's Harbor";
    const all = await printed(s);
    for (const words of ["Rook's Harbor", 'My color of honor, a harbor I organised myself']) expect(all.some((line) => line.includes(words)), words).toBe(true);
  }, 60_000);

  it('the Foundry module takes the same last step, and keeps what the maker typed', () => {
    /** @param {any} s @returns {string[]} */
    const journal = (s) => buildFoundryModuleFiles({ settlement: s, vm: buildViewModel({ settlement: s, phase: 'canon' }) }).pages.flatMap((p) => p.markdown.split('\n'));
    /** @type {string[]} */ const left = [];
    for (const [i, [size, crisis]] of PLACES.entries()) left.push(...journal(forge(size, `one-spelling-${i}`, crisis)).filter((line) => townPrinted(line) !== line));
    expect(left).toEqual([]);
    const s = forge('town', 'one-spelling-typed');
    s.institutions.push({ name: 'Color Harbor', category: 'Economy', source: 'custom', isCustom: true });
    expect(journal(s).some((line) => line.includes('Color Harbor'))).toBe(true);
  }, 120_000);
});
