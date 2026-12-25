/** @vitest-environment jsdom */
/**
 * magicNeverOfTheWorld.test.jsx: THE SITE SAYS HOW MUCH MAGIC A SETTLEMENT HAS, NEVER HOW MUCH THE WIDER WORLD HAS (the owner,
 * 2026-12-25: "it is not for us to decide magic in the world at large just for the settlement").
 *
 * Every sample settlement as it was visited until 2026-12-25 (forged from its card's settings, as a saved one still is), and each again with magic switched off on the form, is
 * read whole: every page of its dossier as the page census walks it, the PDF, the Foundry journal of the site's own export and the one
 * the standalone module makes; and the reason the adding pages give for a house that needs magic. No line speaks of magic and of the world at once. The choice on the form ("Magic in the world") is the
 * game master's own and stays (tests/components/createWorkflowRail.test.jsx, ConfigurationPanel.jsx).
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { storeFor, walkDossier } from './pageCensusWalk.shared.mjs';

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
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { STEP_METADATA } from '../../src/generators/steps/stepMetadata.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { buildWorldExport } from '../../src/lib/worldExport.js';
import { buildJournalDocuments } from '../../foundry-module/scripts/build-journals.js';
import { reasonSentence } from '../../src/copy/townFit.js';

const MAGIC = /\b(?:magic|magical|magically|arcane)\b/i;
const WORLD = /\b(?:world|worlds|realm|lands? at large|at large)\b/i;
/** The sentences of a text that speak of magic and of the wider world at once. */
const ofTheWorld = (text) => String(text).split(/(?<=[.!?])\s+|\n/).filter((s) => MAGIC.test(s) && WORLD.test(s));

/** The words of a print, one string for each text of it. */
function printed(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { if (node.every((n) => n == null || typeof n !== 'object')) out.push(node.filter((n) => n != null && typeof n !== 'boolean').join('')); else node.forEach((n) => printed(n, out)); return out; }
  if (typeof node.type === 'function') return printed(node.type(node.props), out);
  if (typeof node.type?.type === 'function') return printed(node.type.type(node.props), out);
  return printed(node.props?.children, out);
}

/** Every string a journal holds under a key a reader sees, one a line (its flags name the module, not the world). */
const strings = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) if (k !== 'flags') strings(x, out); return out; };

window.matchMedia = Object.assign(vi.fn((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })), { SF_CONTROLLED: true });
afterEach(cleanup);

const forked = (sample, extra = {}) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...sampleConfigOf(sample), ...extra }), null, { seed: `${sample.config.seed}-anon`, customContent: {} });

describe('no page, no print and no journal speaks of the magic of the wider world', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 300_000);

  test('positive control: the reader finds the lines that stood there', () => {
    expect(ofTheWorld('In the world at large: Medium')).toEqual([]); // the caption named no magic: its element is asserted gone below
    expect(ofTheWorld('There is no magic in this world. The mill turns.')).toEqual(['There is no magic in this world.']);
    expect(ofTheWorld('Magic functions in this world')).toHaveLength(1);
  });

  test('the step the forging tells of says what works here', () => {
    const say = (works) => STEP_METADATA.buildGenerationContext.summary({ generationContext: { worldLaw: { magicFunctions: () => works } } });
    expect([say(true), say(false)]).toEqual(['Magic works here', 'There is no magic here']);
  });

  test('the reason why a house that needs magic cannot stand here speaks of the settlement alone', () => {
    const said = reasonSentence({ code: 'magic-absent', forgeRefuses: true }, { townName: 'Eastwick' });
    expect(said).toBe('There is no magic here.');
    expect(ofTheWorld(said)).toEqual([]);
  });

  for (const sample of SAMPLE_SETTLEMENTS) for (const off of [false, true]) {
    test(`${sample.name}${off ? ', magic switched off on the form' : ''}`, async () => {
      const town = forked(sample, off ? { magicExists: false } : {});
      mocks.store = storeFor(town, vi.fn);
      const { container } = render(<OutputContainer settlement={town} />);
      const views = await walkDossier(container, { fireEvent, waitFor, expect });
      expect(Object.keys(views).length, 'anchor: every page is walked').toBeGreaterThan(15);
      expect(Object.values(views).flat().join('\n')).not.toContain('In the world at large'); // anchored: the pages are walked, on the line above
      const record = printRecordOf(normalizeSettlement(town), { audience: 'owner' });
      const print = printed({ type: SettlementPDF, props: { settlement: record, phase: 'canon', variant: 'canon_dossier', faithUnlocked: true } });
      const journal = strings(buildJournalPages(buildViewModel({ settlement: town }))).join('\n');
      const module = ['dm', 'player'].map((variant) => strings(buildJournalDocuments(buildWorldExport({ name: 'Realm', settlements: [{ id: 's1', name: town.name, settlement: town }] }, { variant }))).join('\n'));
      const found = {
        ...Object.fromEntries(Object.entries(views).map(([page, lines]) => [page, ofTheWorld(lines.filter((l) => typeof l === 'string').join('\n'))])),
        print: ofTheWorld(print.join('\n')), journal: ofTheWorld(journal), module: ofTheWorld(module.join('\n')),
      };
      expect([print.join('').length > 5000, journal.length > 2000, module.join('').length > 2000], 'anchor: the print and the journals are read').toEqual([true, true, true]);
      expect(Object.fromEntries(Object.entries(found).filter(([, v]) => v.length))).toEqual({});
    }, 300_000);
  }
});
