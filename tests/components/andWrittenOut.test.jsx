/** @vitest-environment jsdom */
/**
 * andWrittenOut.test.jsx: "AND" IS A WORD, NEVER THE SHORT SIGN "&", WHEREVER A READER SEES IT (docs/BRAND_AND_STYLE.md, 16 and 18).
 *
 * The catalogue stores some names with the sign ("Grain & Bread", "Court Fees & Fines", "Bowyer & fletcher"). They are keys and stay as they
 * are; the step that prints them writes "and". Held here: every page of a settlement's dossier as the page census walks it, its PDF, its
 * Foundry journal, and every table that prints a stored name.
 *
 * AND_CENSUS=1 walks the page census's twelve births as well as the three sample settlements (about two minutes).
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { censusGrid, configOf, storeFor, walkDossier } from './pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../src/components/OutputContainer.jsx';
import { SAMPLE_SETTLEMENTS, sampleConfigOf } from '../../src/data/sampleSettlements.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';
import { SUPPLY_CHAIN_NEEDS } from '../../src/data/supplyChainData.js';
import { SERVICE_TYPES } from '../../src/domain/customCategories.js';
import { categoryPrinted } from '../../src/components/compendium/customContentPrinted.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { PRINTED_NAMES, printedName } from '../../src/domain/display/printedNames.js';
import { incomeDisplayName } from '../../src/domain/display/incomeDisplayName.js';
import { institutionHouseLabel } from '../../src/domain/display/institutionDisplayName.js';
import { VARIABLE_LABEL } from '../../src/domain/causalState.js';

const signed = (lines) => [...new Set(lines.filter((l) => typeof l === 'string' && /&/.test(l)))].map((l) => l.slice(0, 160));

/** The words of a print, one string for each text of it. */
function printed(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { node.forEach((n) => printed(n, out)); return out; }
  if (typeof node.type === 'function') return printed(node.type(node.props), out);
  if (typeof node.type?.type === 'function') return printed(node.type.type(node.props), out);
  return printed(node.props?.children, out);
}
/** Every string a journal holds under a key a reader sees, one a line (its flags name the module). */
const strings = (v, out = []) => { if (typeof v === 'string') out.push(...v.split('\n')); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'flags') strings(x, out); return out; };

window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })), { SF_CONTROLLED: true });
afterEach(cleanup);

const births = [
  ...SAMPLE_SETTLEMENTS.map((sample) => [sample.name, () => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...sampleConfigOf(sample) }), null, { seed: sample.seed, customContent: {} })]), // the samples are no longer forked for each visitor (SAMPLE WORDS, part I)
  ...(process.env.AND_CENSUS ? censusGrid().map((row) => [row.seed, () => generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} })]) : []),
];

describe('"and" is written out', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 300_000);

  for (const [name, birth] of births) {
    test(`${name}: on every page of the dossier, in the print and in the journal`, async () => {
      const town = /** @type {any} */ (birth());
      mocks.store = storeFor(town, vi.fn);
      const { container } = render(<OutputContainer settlement={town} />);
      const views = await walkDossier(container, { fireEvent, waitFor, expect });
      expect(Object.keys(views).length, 'anchor: every page is walked').toBeGreaterThan(15);
      const print = printed({ type: SettlementPDF, props: { settlement: printRecordOf(normalizeSettlement(town), { audience: 'owner' }), phase: 'canon', variant: 'canon_dossier', faithUnlocked: true } });
      const journal = strings(buildJournalPages(buildViewModel({ settlement: town })));
      expect([print.join('').length > 5000, journal.join('').length > 2000], 'anchor: the print and the journal are read').toEqual([true, true]);
      const found = { ...views, print, journal };
      const at = Object.entries(found).flatMap(([page, lines]) => signed(lines).map((l) => `${page}: ${l}`));
      expect(at, at.join('\n')).toEqual([]);
    }, 300_000);
  }

  test('every table that prints a stored name', () => {
    const chains = Object.values(SUPPLY_CHAIN_NEEDS).flatMap((need) => [need.label, ...need.chains.map((c) => c.label)]);
    expect(chains.filter((label) => /&/.test(label)).length, 'control: the stored names have the sign').toBeGreaterThan(20);
    expect(signed(chains.map((label) => String(printedName(label))))).toEqual([]);
    expect(signed(Object.values(PRINTED_NAMES))).toEqual([]);
    expect(signed(Object.keys(INSTITUTION_SERVICES).map(institutionHouseLabel))).toEqual([]);
    expect(signed(SERVICE_TYPES.map((t) => String(categoryPrinted('services', t.label))))).toEqual([]);
    expect(signed(['Church Tithes & Rents', 'Court Fees & Fines', 'Iron & Metalwork', 'Fish & Preserved Produce'].map(incomeDisplayName))).toEqual([]);
    expect(signed(Object.values(VARIABLE_LABEL))).toEqual([]);
  });
});
