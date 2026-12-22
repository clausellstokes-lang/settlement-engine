/** @vitest-environment jsdom */
/**
 * serviceNamesBritish.test.jsx: SPELLING 3, GROUP (D) of the chair's ruling on the count (01:49 UTC on 2026-12-20). FOUR
 * SERVICES' NAMES PRINT BRITISH through the one seam of printed names that the service rows already print through
 * (`src/domain/display/institutionDisplayName.js`, INSTITUTION_DISPLAY_NAMES, extended): "Theater" to "Theatre", "Dream
 * Parlor" to "Dream Parlour", "Gray market goods" to "Grey market goods", "Apprenticeship programs" to "Apprenticeship
 * programmes". A saved town's service name, the service tables' keys and every lookup stay as stored.
 *   ARM 1. THE SEAM: each of the four prints British; no house of the catalogue bears any of the four names, so a
 *          generator that reads the seam with a house's key stores nothing new.
 *   ARM 2. THE KEYS: the service tables still key the four by the stored name.
 *   ARM 3. A BORN TOWN that holds "Apprenticeship programs": the Services tab and the PDF print "Apprenticeship
 *          programmes" and never the stored name, nor does the Foundry journal (which lists the services' kinds); the
 *          record is equal before and after.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/lib/analytics.js', async (o) => ({ ...(await o()), track: () => {} }));
vi.mock('../../src/lib/researchCapture.js', async (o) => ({ ...(await o()), captureFingerprint: () => {} }));
/** @type {{ el: any }} */ const CAUGHT = { el: null };
vi.mock('@react-pdf/renderer', async (o) => ({
  ...(await o()),
  pdf: (/** @type {any} */ el) => { CAUGHT.el = el; return { toBlob: async () => new Blob(['%PDF']) }; },
}));

import TOWNS from '../fixtures/surveyFinalTowns.json';
import { institutionDisplayName } from '../../src/domain/display/institutionDisplayName.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';
import { INSTITUTION_DEFAULT_CATEGORY, SERVICE_CATEGORY_MAP } from '../../src/generators/services/serviceCategoryTables.js';
import { SERVICE_DEPENDENCE } from '../../src/data/crisisDependence.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPDF } from '../../src/utils/generateSettlementPDF.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

window.matchMedia = window.matchMedia || ((q) => ({ media: q, matches: false, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
afterEach(cleanup);

const FOUR = Object.freeze([
  ['Theater', 'Theatre'], ['Dream Parlor', 'Dream Parlour'], ['Gray market goods', 'Grey market goods'],
  ['Apprenticeship programs', 'Apprenticeship programmes'],
]);

/** Every string a react(-pdf) subtree prints, function components executed. @param {any} node @param {string[]} acc @returns {string[]} */
const texts = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) texts(n, acc); return acc; }
  if (typeof node !== 'object') return acc;
  if (typeof node.type === 'function') return texts(node.type(node.props), acc);
  return texts(node.props?.children, acc);
};

/** @type {any} */ let town; let before = '';
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const row = TOWNS.find((t) => t.seed === 'dp-metropolis-4');
  town = normalizeSettlement(generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} }));
  before = JSON.stringify(town);
  URL.createObjectURL = () => 'blob:d';
  URL.revokeObjectURL = () => {};
}, 180_000);

describe('SPELLING 3 (D): four services\' names print British through the one seam; the stored names stay', () => {
  test('ARM 1: the seam prints each British; no house bears any of the four names', () => {
    for (const [stored, british] of FOUR) expect(institutionDisplayName(stored), stored).toBe(british);
    const houses = new Set();
    for (const tier of Object.values(institutionalCatalog)) for (const cat of Object.values(tier || {})) for (const name of Object.keys(cat || {})) houses.add(name);
    for (const [stored] of FOUR) expect(houses.has(stored), stored).toBe(false);
  });

  test('ARM 2: the service tables key the four by the stored name', () => {
    expect(Object.keys(INSTITUTION_SERVICES)).toContain('Dream Parlor');
    expect(INSTITUTION_DEFAULT_CATEGORY['Dream Parlor']).toBe('entertainment');
    expect(SERVICE_CATEGORY_MAP['Apprenticeship programs']).toBe('employment');
    expect(Object.keys(SERVICE_DEPENDENCE)).toEqual(expect.arrayContaining(['Apprenticeship programs', 'Gray market goods']));
  });

  test('ARM 3: a born town: the Services tab and the PDF print "Apprenticeship programmes"; nothing prints the stored name; the record unmoved', async () => {
    const stored = Object.values(town.availableServices || {}).flat().map((s) => (typeof s === 'string' ? s : s?.name));
    expect(stored).toContain('Apprenticeship programs'); // the stored name
    const { ServicesTab } = await import('../../src/components/new/tabs/ServicesTab.jsx');
    const tab = render(<ServicesTab services={town.availableServices} settlement={town} narrativeNote={null} />).container.textContent || '';
    expect(tab).toContain('Apprenticeship programmes');
    expect(tab).not.toContain('Apprenticeship programs'); // anchored: the same tab text is found to hold the British name on the line above
    CAUGHT.el = null;
    await generateSettlementPDF(town, { phase: 'canon', variant: 'canon_dossier', eventLog: [], faithUnlocked: true });
    const pdf = texts(CAUGHT.el).join('\n');
    expect(pdf).toContain('Apprenticeship programmes');
    expect(pdf).not.toContain('Apprenticeship programs'); // anchored: the same printed text is found to hold the British name on the line above
    const journal = buildJournalPages(buildViewModel({ settlement: town }), { settlement: town }).map((p) => p.markdown || '').join('\n');
    expectAbsentWithAnchor(journal, 'Apprenticeship programs', town.name); // the journal lists the services' kinds, not their names
    expect(JSON.stringify(town)).toBe(before);
  }, 180_000);
});
