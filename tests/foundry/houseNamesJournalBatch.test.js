/**
 * houseNamesJournalBatch.test.js - NAMES BUILD 5, unit 2 (CN-4), batch `src/foundry/journalPages.js`: A HOUSE THE FOUNDRY
 * JOURNAL NAMES READS THE DOOR, handed the record the journal is built for and nothing else (the chair's N-8 point 4 (a);
 * N-16 point 4 (a)): the crisis page's cast and levers, a notable NPC's house, the institutions page's rows, the defence
 * page's armed forces, and its criminal operations, which printed each house's STORED name raw (found beyond the seam in
 * this batch, as the Defense tab's own were by NAMES BUILD 2's batch (c)). The two stored sentences the journal reads
 * through `houseLabelsInText` (the power page's tensions, the viability page's issues) are unit 4's and not read here.
 * The crisis page's cast is planted with one house (below), since the born city's cast names people alone.
 *
 * THE DOOR'S TABLE IS PLANTED here (a module mock, never the shipped table): every stored name holds a cell "ZZ <stored
 * name>" in the five and the blend. One city under siege is born once and read as six cultures. A town of the six and a
 * record that names no culture print no "zz" at all.
 *
 * REDS WHEN: in a town of the five or a blend one of those lines names its house by the seam's label or the stored name
 * and not the door's; or a town of the six, or a record that names no culture, prints a door cell there.
 */
import { describe, expect, test, vi } from 'vitest';
import { everyRow } from '../helpers/everyRow.js';

const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
vi.mock('../../src/data/houseNamesByCulture.js', () => {
  /** @param {string} key */
  const rowOf = (key) => Object.fromEntries([...FIVE, 'plain'].map((c) => [c, `ZZ ${key}`]));
  const table = new Proxy({}, {
    get: (_, key) => (typeof key === 'string' ? rowOf(key) : undefined),
    getOwnPropertyDescriptor: (_, key) => (typeof key === 'string' ? { value: rowOf(key), enumerable: false, configurable: true, writable: false } : undefined),
    has: (_, key) => typeof key === 'string',
    ownKeys: () => [],
  });
  return { HOUSE_NAMES_BY_CULTURE: table };
});

// THE CAST IS PLANTED with one house: this city's cast names people alone, so the crisis page as composed gains one
// institution row (`kind: 'institution'`, the reason "planted") on its first section; nothing else of the page moves.
vi.mock('../../src/domain/crisis/crisisPage.js', async (importOriginal) => {
  const real = /** @type {Record<string, any>} */ (await importOriginal());
  return {
    ...real,
    composeCrisisPage: (/** @type {any} */ s) => real.composeCrisisPage(s).map((/** @type {any} */ sec, /** @type {number} */ i) => (i === 0
      ? { ...sec, cast: [...sec.cast, { roleLabel: 'holds', kind: 'institution', name: 'Garrison', reason: 'planted' }] } : sec)),
  };
});

const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
const { buildViewModel } = await import('../../src/pdf/lib/viewModel.js');
const { buildJournalPages } = await import('../../src/foundry/journalPages.js');

const BORN = generateSettlementPipeline({ settType: 'city', terrain: 'plains', tradeRouteAccess: 'road', selectedStresses: ['under_siege'], selectedStressesRandom: false }, null, { seed: 'names-journal-city', customContent: {} });
const CASES = /** @type {const} */ ([['south_asian', true], ['steppe', true], ['mixed', true], ['germanic', false], ['celtic', false], [null, false]]);
const DOOR = /\bzz\b/i;

/** The born city as a town of one culture (or none). @param {string | null} culture */
const town = (culture) => {
  const config = { ...(BORN.config || {}) };
  if (culture) config.culture = culture; else delete config.culture;
  return { ...BORN, config };
};

/** The journal's pages for the city read as one culture, by page name. @param {string | null} culture */
const pagesOf = (culture) => {
  const t = town(culture);
  return new Map(buildJournalPages(buildViewModel({ settlement: t }), { settlement: t }).map((p) => [p.name, String(p.markdown)]));
};

/** The bullet lines under one `## <heading>` (or `### <heading>`) of a page. @param {string} md @param {string} heading */
const linesUnder = (md, heading) => {
  const lines = md.split('\n');
  const at = lines.findIndex((l) => new RegExp(`^#{2,3} ${heading}$`).test(l));
  if (at < 0) return [];
  const out = [];
  for (const l of lines.slice(at + 1)) { if (/^#/.test(l)) break; if (/^- /.test(l)) out.push(l); }
  return out;
};

/** Every site of the batch, as the lines it prints. @param {Map<string, string>} pages @returns {Record<string, string[]>} */
const sitesOf = (pages) => {
  const crisis = pages.get('Crisis') || '';
  const defence = pages.get('Defence') || '';
  const institutions = (pages.get('Institutions') || '').split('\n').filter((l) => /^- \*\*/.test(l));
  const npcHouses = [...pages].flatMap(([, md]) => md.split('\n').filter((l) => l.startsWith('- **House:**')));
  return {
    'the crisis page\'s levers': linesUnder(crisis, 'What it turns on'),
    'a notable NPC\'s house': npcHouses,
    'the institutions page\'s rows': institutions,
    'the defence page\'s armed forces': linesUnder(defence, 'Armed forces & fortifications'),
    'the defence page\'s criminal operations': linesUnder(defence, 'Criminal institutions'),
  };
};

describe('unit 2, batch src/foundry/journalPages.js: a house the journal names reads the door', () => {
  test('the probe can see: the born city prints every site of the batch', () => {
    for (const [site, lines] of Object.entries(sitesOf(pagesOf('germanic')))) expect(lines.length, site).toBeGreaterThan(0);
  });

  test('every site names its house through the door (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    for (const [site, lines] of Object.entries(sitesOf(pagesOf(culture)))) {
      expect(lines.filter((l) => DOOR.test(l)).length, site).toBe(door ? lines.length : 0);
    }
  }));

  test('the crisis page\'s cast names an institution through the door (culture %s, door %s)', () => everyRow(CASES, (culture, door) => {
    const planted = (pagesOf(culture).get('Crisis') || '').split('\n').filter((l) => /· planted$/.test(l));
    expect(planted.length).toBe(1);
    expect(DOOR.test(planted[0])).toBe(door);
  }));
});
