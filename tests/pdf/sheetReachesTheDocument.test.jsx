/**
 * @vitest-environment jsdom
 *
 * sheetReachesTheDocument.test.jsx: what the real export hands the document for its look and for the two composed pages.
 * The choice kept on the device reaches it without a word from the caller; what a caller does say stands; a picture that
 * does not come is null and the export goes on; everything can be cloned to the worker.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

const documents = [];
vi.mock('@react-pdf/renderer', async (original) => ({
  ...(await original()),
  pdf: (element) => { documents.push(element.props); return { toBlob: async () => new Blob(['%PDF-']) }; },
}));

const JPEG = Uint8Array.from([0xFF, 0xD8, 0xFF, 0xE0]);
let town;
let exportPDF;
let store;
/** The props of one export. */
const exported = async (options) => { documents.length = 0; await exportPDF(town, options); expect(documents).toHaveLength(1); return documents[0]; };

beforeAll(async () => {
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'sheet-reaches-1', customContent: {} });
  ({ generateSettlementPDF: exportPDF } = await import('../../src/utils/generateSettlementPDF.js'));
  ({ useStore: store } = await import('../../src/store/index.js'));
}, 60_000);
beforeEach(() => {
  globalThis.URL.createObjectURL = () => 'blob:pdf';
  globalThis.URL.revokeObjectURL = () => {};
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, arrayBuffer: async () => JPEG.slice().buffer })));
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-GB');
});
afterEach(() => {
  vi.unstubAllGlobals(); vi.restoreAllMocks();
  store.getState().setPrintSize(null); store.getState().setPrintPaper('vellum');
});

describe('the sheet', () => {
  test('nothing chosen: the region\'s size, on vellum, with every picture', async () => {
    expect((await exported()).art.titles.Notes, 'a draft has no part "Notes"').toBeNull();
    const props = await exported({ phase: 'canon' });
    expect(props).toMatchObject({ sheetSize: 'A4', paper: 'vellum' });
    expect([...Object.values(props.art.leaves), props.art.cover, ...Object.values(props.art.titles)].every((p) => p.startsWith('data:image/jpeg;base64,'))).toBe(true);
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US');
    expect((await exported({ isAnonymous: false })).sheetSize).toBe('LETTER');
  });

  test('the choice kept on the device is printed; no caller names it', async () => {
    store.getState().setPrintSize('LETTER'); store.getState().setPrintPaper('plain');
    expect(await exported()).toMatchObject({ sheetSize: 'LETTER', paper: 'plain', art: null });
    expect(await exported({ sheetSize: 'A4', paper: 'vellum' })).toMatchObject({ sheetSize: 'A4', paper: 'vellum' });
  });

  test('no picture comes: the export goes on without them', async () => {
    vi.resetModules();
    const { printArtFor } = await import('../../src/lib/printArt.js');
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('no line'); }));
    expect(await printArtFor({ paper: 'vellum', tier: 'town' })).toEqual({
      leaves: { hair1: null, hair2: null, flesh1: null, flesh2: null }, cover: null, titles: { Summary: null, Systems: null, World: null, Notes: null },
    });
  });
});

describe('the two composed pages', () => {
  test('the page Magic names a deity only where the export may name one, and an overlord has the name the campaign knows', async () => {
    const whole = town;
    try {
      town = { ...whole, config: { ...whole.config, primaryDeitySnapshot: { name: 'Orthos', rankAxis: 'major', alignmentAxis: 'evil', temperamentAxis: 'warlike' } } };
      expect(JSON.stringify((await exported({ faithUnlocked: true })).magic)).toContain('Orthos');
      expect(JSON.stringify((await exported()).magic)).not.toContain('Orthos'); // anchored: the line above finds it in the same town
      town = { ...whole, traditions: [{ id: 'r::imposed', name: 'The Long Vigil', coreMotif: { element: 'hearth', act: 'vigil' }, mutationLog: [{ year: 4, kind: 'imposition', cause: 'imposed under vassalage to save_9f2' }] }] };
      const said = async (campaign) => JSON.stringify((await exported({ phase: 'canon', campaign })).traditions);
      expect(await said({ nameById: { save_9f2: 'Oakham' } })).toContain('imposed by Oakham');
    } finally { town = whole; }
  });

  test('Magic and Traditions are handed over, and the whole of it can be cloned to the worker', async () => {
    const props = await exported();
    expect(props.magic).toMatchObject({ state: 'magic' });
    expect(props.traditions.length).toBeGreaterThan(0);
    expect(structuredClone(props)).toEqual(props);
  });
});
