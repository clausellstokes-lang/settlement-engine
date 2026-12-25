/** @vitest-environment jsdom */
/**
 * pdfCureCraftWorkshopLine.test.jsx — PDF-CURE AR-14e (the fifteenth chair's ruling (D), 2026-12-05; VETOABLE by the owner).
 *
 * THE WORKSHOP SENTENCE IS SAID ONLY OF A CRAFT CHAIN. The Economics chapter's "Why the craft is here" line (DS-GEN-18,
 * the STALLED pool) printed "A visitor at Novoichi may find a workshop ready to work and waiting on goods that no trade
 * in the place makes." where the stalled chain it reads is the town watch's garrison chain (Defense & Security): 16 of
 * 600 births over a non-craft chain (garrison 7, fortification 4, caravan_trade 3, furs_north 2). The cure sits on the
 * sentence (`craftWorkshopLine.js`): the chain is chosen as before and the pool drawn as before, and only the workshop
 * line is out of the pool for a non-craft chain, so those births take the pool's next line by their own hash and every
 * other birth is byte-equal (measured over the 600: 16 moved, nothing else).
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { EconomicsTrade } from '../../src/pdf/sections/EconomicsTrade.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { generalDeskLines } from '../../src/components/new/generalDeskRead.js';
import { craftInstitutionFill } from '../../src/domain/display/stateProse/generalStateProse.js';
import { CRAFT_NEED_LABELS, WORKSHOP_LINE, craftReasonCorpus } from '../../src/domain/display/stateProse/craftWorkshopLine.js';
import { supplyOfChain } from '../../src/domain/display/supplyShown.js';
import { variantByVid } from '../helpers/drawnProse.js';
import { drawVariant } from '../../src/domain/display/stateProse/stateProseKernel.js';
import { DOSSIER_STATE_PROSE_GENERAL } from '../../src/data/dossierStateProse/general.generated.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), null, { seed, customContent: {} });
/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};

const STALLED = DOSSIER_STATE_PROSE_GENERAL['DS-GEN-18'].pools.STALLED;
const WORKSHOP_VID = WORKSHOP_LINE.vid;
/** A STALLED member by its vid, filled for one town (the anchor computed from the corpus, never a literal). @param {number} vid @param {string} settlement */
const stalledLine = (vid, settlement) => variantByVid({ leaf: 'general', blockId: 'DS-GEN-18', poolKey: 'STALLED', vid, slots: { settlement } });
/** The chain the STALLED reading is about, picked as the desk picks it. @param {any} rec */
const stalledChainOf = (rec) => {
  // ROUND 1, wealth (2026-12-25): the desk counts a chain only where its own card says that it is short of something or has stopped
  const rows = (rec.economicState?.activeChains || []).filter((c) => Array.isArray(c?.upstreamMissing) && c.upstreamMissing.length > 0 && ['short', 'stopped'].includes(String(supplyOfChain(rec, c)?.state)));
  return rows.find((c) => craftInstitutionFill(c.processingInstitutions)) || rows[0] || null;
};
/** The line on both faces: the owner's Economics tab and the PDF's Economics chapter; `planted` gives the town's stalled chain another family.
 * @param {string} seed @param {string} size @param {string} [planted] */
function read(seed, size, planted) {
  let town = birth(seed, size);
  const stalled = planted ? stalledChainOf(town) : null;
  if (stalled) town = { ...town, economicState: { ...town.economicState, activeChains: town.economicState.activeChains.map((c) => (c === stalled ? { ...c, needLabel: planted } : c)) } };
  const rec = printRecordOf(normalizeSettlement(town), { audience: 'owner' });
  const stateProse = buildPrintProse(rec, { worldState: null, faithUnlocked: false });
  const pdf = leaves(EconomicsTrade({ settlement: rec, narrativeMode: false, vm: buildViewModel({ settlement: rec }), stateProse })).join('\n').replace(/\u2019/g, "'"); // the print's curly mark (row 1462) read as the pool's
  return { name: town.name, chain: stalledChainOf(rec), tab: generalDeskLines(town, { tier: town.tier }).economics.craftReasonLine, pdf };
}

// RE-KEYED 2026-12-25 (ROUND 1, wealth): were mx99sgwy000dw6uq0d5pm5gk and pdfcure-town-23, whose garrison chains are held up by nothing, so the desk names no
// stalled chain there. pdfcure-town-6 is the one of the first 520 whose garrison chain is short and drew the workshop sentence from the whole pool; the
// second is planted: pdfcure-town-34, whose craft chain draws it, with its chain given the garrison's family. Each takes the pool's next line
const NON_CRAFT = /** @type {Array<[string, string, number, string?]>} */ ([
  ['pdfcure-town-6', 'town', 6],
  ['pdfcure-town-34', 'town', 7, 'Defense & Security'],
]);
// a craft chain of each family, the sentence kept byte for byte
const CRAFT = /** @type {Array<[string, string, string]>} */ ([
  // RE-KEYED 2026-12-25 (ROUND 1, wealth): was pdfcure-town-74, whose chain is held up by nothing; the lowest of the family that is
  ['pdfcure-town-34', 'town', 'Manufacturing & Crafts'],
  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): pdfcure-town-80's stalled chain is of the other family now; the lowest is pdfcure-town-119
  ['pdfcure-town-119', 'town', 'Raw Materials & Fuel'],
]);

describe('AR-14e: the workshop sentence is said only of a craft chain', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('a stalled garrison chain no longer gets the workshop sentence: the pool\'s next line, on the tab and in the PDF', () => {
    const failures = collectSeedFailures(NON_CRAFT, ([seed, size, vid, planted]) => {
      const { name, chain, tab, pdf } = read(seed, size, planted);
      expect(chain?.needLabel, name).toBe('Defense & Security');
      const workshop = stalledLine(WORKSHOP_VID, name);
      const line = stalledLine(vid, name);
      expectAbsentWithAnchor(String(tab), workshop, line, `${name}: the owner's Economics tab`);
      expectAbsentWithAnchor(pdf, workshop, line, `${name}: the PDF's Economics chapter`);
    });
    expectNoSeedFailures(failures, 'a non-craft chain takes the pool\'s next line');
  }, 60000);

  test('a stalled craft chain of either family keeps the workshop sentence', () => {
    const failures = collectSeedFailures(CRAFT, ([seed, size, family]) => {
      const { name, chain, tab, pdf } = read(seed, size);
      expect(chain?.needLabel, name).toBe(family);
      const line = stalledLine(WORKSHOP_VID, name);
      expect(tab, name).toBe(line);
      expect(pdf, name).toContain(line);
    });
    expectNoSeedFailures(failures, 'a craft chain keeps the sentence');
  }, 60000);

  test('the corpus is cut only for a non-craft chain, and only by the workshop line', () => {
    const C = DOSSIER_STATE_PROSE_GENERAL;
    expect(STALLED.filter((v) => v.vid === WORKSHOP_VID)).toHaveLength(1);
    for (const needLabel of CRAFT_NEED_LABELS) expect(craftReasonCorpus(C, { needLabel })).toBe(C);
    expect(craftReasonCorpus(C, null)).toBe(C);
    const cut = craftReasonCorpus(C, { needLabel: 'Defense & Security' })['DS-GEN-18'].pools.STALLED;
    expect(cut.map((v) => v.vid)).toEqual(STALLED.map((v) => v.vid).filter((vid) => vid !== WORKSHOP_VID));
  });

  test('taking the line out moves only the draws that drew it (the kernel\'s rendezvous draw)', () => {
    const cut = STALLED.filter((v) => v.vid !== WORKSHOP_VID);
    const seeds = Array.from({ length: 400 }, (_, i) => `ar14e-${i}`);
    let workshopDraws = 0;
    const failures = collectSeedFailures(seeds, (seed) => {
      const full = drawVariant(STALLED, 'DS-GEN-18', 'STALLED', seed);
      const after = drawVariant(cut, 'DS-GEN-18', 'STALLED', seed);
      expect(after?.vid, seed).not.toBe(WORKSHOP_VID);
      if (full?.vid === WORKSHOP_VID) workshopDraws += 1;
      else expect(after, seed).toBe(full);
    });
    expectNoSeedFailures(failures, 'every other draw is unchanged');
    expect(workshopDraws).toBeGreaterThan(0);
  });
});
