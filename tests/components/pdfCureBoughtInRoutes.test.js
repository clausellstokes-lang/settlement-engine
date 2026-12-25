/**
 * pdfCureBoughtInRoutes.test.js — PDF-CURE MS-1 ROUTES 4 (the fifteenth chair's ruling, 2026-12-05; VETOABLE by the owner).
 *
 * DS-GEN-18'S BOUGHT-IN LINE NAMES WHAT THE PAGE'S IMPORT LIST HOLDS. The line ("{settlement} brings in {good} from
 * outside.", and its siege form "... bought its {good} from outside, and since the siege nothing has come in ...") keyed on
 * and named the record's first raw import. It now reads the imports the page prints (`tradeListDisplay.js ::
 * tradeListsAsPrinted(...).arriving`: the page's list, before a siege's cut, which is what the siege form speaks of), on the
 * owner's page from the owner's record and on the players' page from the SERVED record (`importsFrom`, D-13's rule).
 * Where the page's list is empty the line does not print, or (an entrepôt) reads whole and names no good. Measured over
 * 1,200 births (600 at the defaults, 600 at the criminal dial; the owner's page and the party link at rest): 0 moved.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generalDeskLines } from '../../src/components/new/generalDeskRead.js';
import { PUBLIC_PROSE_SITES, composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { withPublicProse, publicProseOf } from '../../src/domain/display/publicProse.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { tradeListsAsPrinted, tradeMarkOf } from '../../src/domain/display/tradeListDisplay.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { variantByVid } from '../helpers/drawnProse.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), null, { seed, customContent: {} });
/** The owner's page's line. @param {any} s @param {object} [opts] */
const lineOf = (s, opts = {}) => /** @type {any} */ (generalDeskLines(s, { tier: s.tier, ...opts })).economics?.craftReasonLine ?? null;
/** The BOUGHT-IN variant by its stable id, filled. @param {number} vid @param {Record<string, string>} slots */
const bought = (vid, slots) => variantByVid({ leaf: 'general', blockId: 'DS-GEN-18', poolKey: 'BOUGHT-IN', vid, slots });
/** The page's import list, by item, lower-cased. @param {any} s */
const listed = (s) => tradeListsAsPrinted(s).arriving.map((x) => tradeMarkOf(x).label.trim().toLowerCase());
/** @param {any} t @param {Record<string, unknown>} patch */
const withEco = (t, patch) => ({ ...t, economicState: { ...t.economicState, ...patch } });

describe('ROUTES 4: DS-GEN-18\'s bought-in line names what the page\'s import list holds', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('Ringworth: the line names the list\'s first; an empty list prints no line, or (an entrepôt) one that names no good', () => {
    const t = birth('pdfcure-hamlet-0', 'hamlet');
    expect(listed(t)[0], 'the page\'s first import (non-vacuity)').toBe('incense and votive candles');
    expect(lineOf(t)).toBe(bought(4, { settlement: t.name, good: 'incense and votive candles' }));
    expect(lineOf(withEco(t, { primaryImports: [] }))).toBeNull();
    // an entrepôt is a place through which a ware passes (the one question, 2026-12-25): the stored mark alone makes none
    expect(lineOf(withEco(t, { primaryImports: [], isEntrepot: true }))).toBeNull();
    const furs = { needKey: 'trade_entrepot', chainId: 'furs_north', label: 'Furs', status: 'entrepot', entrepot: true, resource: null, processingInstitutions: ['Annual fair'], outputs: ['Furs and pelts'] };
    const passes = { ...t, config: { ...t.config, tradeRouteAccess: 'crossroads' }, institutions: [...t.institutions, { name: 'Annual fair' }] };
    const entrepot = lineOf(withEco(passes, { primaryImports: [], activeChains: [...t.economicState.activeChains, furs] }));
    expect(entrepot).toBe(bought(2, { settlement: t.name })); // at a crossroads the draw is another line of the pool that names no good
    expectAbsentWithAnchor(String(entrepot), 'incense', t.name, 'the entrepôt\'s line over an empty list');
  }, 60000);

  test('a siege: the line speaks of what the page\'s list held before the cut (Umaagam: its grain)', () => {
    const t = birth('pdfcure-thorp-59', 'thorp');
    const lists = tradeListsAsPrinted(t);
    expect(lists.tradeStopped, 'a siege cuts its trade (non-vacuity)').toBe(true);
    expect(lists.imports, 'the Imports column prints none').toEqual([]);
    expect(lineOf(t)).toBe(bought(7, { settlement: t.name, good: 'grain' }));
    expect(listed(t)).toContain('grain');
  }, 60000);

  test('the players\' page: the line reads the SERVED record\'s list (the site hands it in)', () => {
    const t = birth('pdfcure-hamlet-0', 'hamlet');
    const site = /** @type {any} */ (Object.fromEntries(PUBLIC_PROSE_SITES))['general:economics'];
    // a served record whose list leads with another import than the owner's: the site's line follows the served list
    const served = withEco(t, { primaryImports: ['Salt', ...(t.economicState.primaryImports || [])] });
    expect(listed(served)[0], 'the served list leads with salt (non-vacuity)').toBe('salt');
    expect(site(t, false, { veiledRecord: null, servedRecord: served })?.craftReasonLine).toBe(bought(4, { settlement: t.name, good: 'salt' }));
    expect(site(t, false, { veiledRecord: null, servedRecord: t })?.craftReasonLine).toBe(bought(4, { settlement: t.name, good: 'incense and votive candles' }));
  }, 60000);

  test('a siege and a hidden importer (Khānkot, built): the players\' line names nothing the served column withholds', () => {
    // a real birth at the criminal dial with a siege applied; an import that names a house the resting veil hides is put first
    const t0 = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {},
      priorityCriminal: 90, selectedStresses: ['under_siege'], selectedStressesRandom: false, settType: 'town' }), null, { seed: 'rc-r4s-21', customContent: {} });
    const shownHouses = new Set((projectShareVeil(toPublicSafe(t0), writeShareVeil({}, [])).institutions || []).map((/** @type {any} */ x) => x?.name));
    const hiddenHouse = (t0.institutions || []).map((/** @type {any} */ x) => x?.name).find((n) => !shownHouses.has(n));
    expect(hiddenHouse, 'a house the resting veil hides (non-vacuity)').toBeTruthy();
    const label = `${hiddenHouse} salt`;
    const t = withEco(t0, { primaryImports: [label, ...(t0.economicState.primaryImports || [])] });
    const served = projectShareVeil(toPublicSafe(t), writeShareVeil({}, []));
    expect(tradeListsAsPrinted(t).tradeStopped, 'besieged (non-vacuity)').toBe(true);
    expect(tradeListsAsPrinted(t).arriving[0], 'the owner\'s list leads with it').toBe(label);
    expectAbsentWithAnchor(listed(served), label.toLowerCase(), 'grain', 'the served column withholds it');
    const page = projectShareVeil(toPublicSafe(withPublicProse(t, composePublicProse(t))), writeShareVeil({}, []));
    const party = /** @type {any} */ (publicProseOf(page, 'general:economics'))?.craftReasonLine;
    expect(party).toBe(bought(7, { settlement: t.name, good: 'grain' }));
    expectAbsentWithAnchor(String(party).toLowerCase(), String(hiddenHouse).toLowerCase(), 'grain', 'the players\' siege line');
    expect(String(lineOf(t)).toLowerCase(), 'the owner\'s page names the owner\'s own first').toContain(String(hiddenHouse).toLowerCase());
  }, 60000);

  test('THE STANDING ARM: over a corpus, no bought-in line names an import the page\'s list leaves out', () => {
    const towns = /** @type {Array<[string, string]>} */ (['thorp', 'hamlet', 'village', 'town', 'city'].flatMap((size) => [0, 3, 17, 41].map((i) => [`pdfcure-${size}-${i}`, size])));
    let named = 0;
    const failures = collectSeedFailures(towns, ([seed, size]) => {
      const t = birth(seed, size);
      const line = String(lineOf(t) ?? '').toLowerCase();
      const onList = new Set(listed(t));
      const leftOut = (t.economicState?.primaryImports || []).map((x) => tradeMarkOf(String(x)).label.trim().toLowerCase()).filter((x) => x && !onList.has(x));
      expect(leftOut.filter((x) => line.includes(x)), seed).toEqual([]);
      if ([...onList].some((x) => line.includes(x))) named += 1;
    });
    expectNoSeedFailures(failures, 'the line names the page\'s list');
    expect(named, 'some line names an import (non-vacuity)').toBeGreaterThan(2);
  }, 240000);
});
