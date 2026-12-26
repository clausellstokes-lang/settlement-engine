/** @vitest-environment jsdom */
/**
 * pdfCureServicesVenture.test.jsx — PDF-CURE AR-14 (the fifteenth chair's ruling, 2026-12-04; ACCEPT A STOP-10):
 * THE PDF SELLS NOTHING ITS OWN PAGE SAYS IS ABANDONED. The owner's Services tab marks every row of the failed venture's
 * house with the venture's mark (`crisisStoppedRow.js :: rowShortOf`, which gives `supplyStory.js :: ventureMarkText`'s
 * words); the PDF's 05 Services chapter printed those rows as plain buyable pills and counted them in its "N buyable"
 * figure (Novoichi, mx99sgwy000dw6uq0d5pm5gk: "34 buyable across 8 categories", "Fired brick" and "Roof tiles" unmarked,
 * beside its own 06 Institutions chapter's "Fired brick: Abandoned: a failed venture.").
 *
 * The ruling: the pill carries the page's mark, in the page's words; a service whose mark says it cannot be bought
 * ("Abandoned") is not counted in the buyable figure, and a category left with nothing buyable leaves the category count;
 * a mark that does not say so ("Failing": the venture still trades) is carried and the service stays counted.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { Services } from '../../src/pdf/sections/Services.jsx';
import { servicesShownOf } from '../../src/domain/display/townOffers.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { pricesSaidOf } from '../../src/domain/display/priceShown.js';
import { rowVentureMark } from '../../src/domain/display/supplyShown.js';
import { ventureMarkText } from '../../src/domain/facts/supplyStory.js';
import { institutionHouseLabel } from '../../src/domain/display/institutionDisplayName.js';
import { humanize } from '../../src/pdf/lib/format.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

/** The Create page's untouched hero at a size, with the generate lane's riders (ACCEPT A's plan rows). */
const CREATE = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...CREATE, settType: size }), null, { seed, customContent: {} });

/** @param {any} node @param {string[]} acc @returns {string[]} */
const leaves = (node, acc = []) => {
  if (node == null || typeof node === 'boolean') return acc;
  if (typeof node === 'string' || typeof node === 'number') { acc.push(String(node)); return acc; }
  if (Array.isArray(node)) { for (const n of node) leaves(n, acc); return acc; }
  if (typeof node.type === 'function') return leaves(node.type(node.props), acc);
  return leaves(node.props?.children, acc);
};

const ORDER = ['lodging', 'food', 'equipment', 'magic', 'healing', 'information', 'transport', 'legal', 'employment', 'entertainment', 'criminal'];
/** The page's rows, category by category, as the chapter lists them, each with the page's venture mark (or null). */
function pageRows(town) {
  // BH (the buy/hire seat, merged at its last sha): the chapter lists the derived rows itself (`townOffers.js ::
  // servicesShownOf`, the owner's document: audience 'owner'), so the page's rows are those, the stored rows first
  const shown = /** @type {Record<string, unknown[]>} */ (servicesShownOf(town, { audience: 'owner' }) || {});
  const out = [];
  for (const key of ORDER) {
    const list = Array.isArray(shown?.[key]) ? shown[key].filter(Boolean) : [];
    for (const svc of list) {
      out.push({ key, svc, mark: typeof svc === 'object' ? rowVentureMark(town, 'service', svc) : null });
    }
  }
  return out;
}
const ABANDONED = ventureMarkText(/** @type {any} */ ({ venture: 'abandoned' }));
const FAILING = ventureMarkText(/** @type {any} */ ({ venture: 'failing' }));
const label = (svc) => humanize(institutionHouseLabel(svc));
/** How the print sets a mark beside a service (2026-12-26): in smaller letters after the name, no brackets; `join`: what stands between two leaves of the text read. */
const MARKED = (name, mark, join = '\n') => `${name}${join}  ${mark}`;

/** The chapter's text and the figures the page's rows say it should print. @param {any} town */
function read(town) {
  const vm = buildViewModel({ settlement: town });
  const text = leaves(Services({ settlement: town, narrativeMode: false, vm, stateProse: null })).join('\n');
  const rows = pageRows(town);
  const buyable = rows.filter((r) => r.mark !== ABANDONED);
  const cats = new Set(buyable.map((r) => r.key));
  // Row 1467: the chapter's own figure ("N buyable across M categories") is gone; the counts in brackets add up to it.
  const counts = [...text.matchAll(/^.+ \((\d+)\)$/gm)].map((m) => Number(m[1]));
  expectAbsentWithAnchor(text, 'buyable across', 'Goods and crafts (', 'the figure at the right of the chapter\'s name');
  return { text, rows, buyable: buyable.length, cats: cats.size, counted: counts.reduce((n, k) => n + k, 0), kinds: counts.filter((n) => n > 0).length };
}

describe('AR-14: the PDF\'s Services chapter follows the page\'s venture marks', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): Novoichi's Brickmaker sells no roof tiles now, so one row alone is marked there; this case asks for
  // rows, and pdfcure-town-13 (Unguwar-ruwa, an abandoned Cobbler's guild) is the lowest pdfcure-town with more than one. Novoichi keeps the cases below.
  // RE-KEYED 2026-12-24 (GOODS 2: every service is rolled on its own key, orders 103, 109 to 118): was pdfcure-town-13; its guild sells one row alone now;
  // pdfcure-town-516 (Emeelburgas, an abandoned Cobbler's guild) is the lowest of the family with more than one
  test('Emeelburgas (pdfcure-town-516): the abandoned rows carry the page\'s mark and leave the buyable figure', () => {
    const town = birth('pdfcure-town-516', 'town');
    const { text, rows, buyable, cats, counted, kinds } = read(town);
    const marked = rows.filter((r) => r.mark);
    expect(marked.map((r) => [label(r.svc), r.mark])).toEqual([['Shoe repair', ABANDONED], ['Standard boots', ABANDONED]]);
    // the page's rows, the buy/hire seat's derived rows among them (Novoichi's were 39 and 37)
    expect(rows.length).toBe(53);
    for (const r of marked) expect(text).toContain(MARKED(label(r.svc), r.mark));
    expect([counted, kinds], 'the abandoned rows are not counted').toEqual([buyable, cats]);
    expect(buyable).toBe(51);
  });

  // RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): pdfcure-town-29 holds no failing venture now; pdfcure-town-45 is the lowest pdfcure-town that does (here and in AR-14c below)
  test('a failing venture still trades: its rows carry the page\'s mark and stay counted', () => {
    const town = birth('pdfcure-town-45', 'town');
    const { text, rows, buyable, cats, counted, kinds } = read(town);
    const marked = rows.filter((r) => r.mark);
    const priceOf = pricesSaidOf(town);
    expect(marked.length).toBeGreaterThan(0);
    for (const r of marked) {
      expect(r.mark).toBe(FAILING);
      const price = priceOf?.(r.svc)?.words; // the price follows the mark in the same brackets
      expect(text).toContain(MARKED(label(r.svc), price ? `${r.mark.replace(/\.$/, '')}, ${price}` : r.mark));
    }
    expect(buyable).toBe(rows.length);
    expect([counted, kinds]).toEqual([rows.length, cats]);
  });

  test('a category left with nothing buyable leaves the category count (its card and marked pills still print)', () => {
    const born = birth('mx99sgwy000dw6uq0d5pm5gk', 'town');
    const abandoned = pageRows(born).filter((r) => r.mark === ABANDONED);
    const key = abandoned[0].key;
    // The same town, its category holding only the abandoned rows.
    const town = { ...born, availableServices: { ...born.availableServices, [key]: abandoned.filter((r) => r.key === key).map((r) => r.svc) } };
    const { text, rows, buyable, cats, counted, kinds } = read(town);
    const allCats = new Set(rows.map((r) => r.key)).size;
    expect(cats).toBe(allCats - 1);
    expect([counted, kinds]).toEqual([buyable, cats]);
    for (const r of abandoned.filter((x) => x.key === key)) expect(text).toContain(MARKED(label(r.svc), ABANDONED));
  });
});

/** Each category card's own text, joined as it reads, by the card's category key. @param {any} node */
function cardTexts(node, out = new Map()) {
  if (node == null || typeof node !== 'object') return out;
  if (Array.isArray(node)) { for (const n of node) cardTexts(n, out); return out; }
  if (typeof node.type === 'function' && node.type.name === 'CategoryCard') { out.set(node.props.cat.key, leaves(node).join('')); return out; }
  if (typeof node.type === 'function') return cardTexts(node.type(node.props), out);
  return cardTexts(node.props?.children, out);
}
/** The count in brackets (row 1527) each card should print: the page's rows of the category less the abandoned. @param {any} town */
function expectCardCounts(town) {
  const vm = buildViewModel({ settlement: town });
  const cards = cardTexts(Services({ settlement: town, narrativeMode: false, vm, stateProse: null }));
  const rows = pageRows(town);
  expect(cards.size).toBe(new Set(rows.map((r) => r.key)).size);
  for (const [key, text] of cards) {
    const n = rows.filter((r) => r.key === key && r.mark !== ABANDONED).length;
    expect(text, key).toMatch(new RegExp(`^[^(]+ \\(${n}\\)`));
  }
  return { cards, rows };
}

describe('AR-14c (the chair\'s ruling, 2026-12-04): each kind\'s count in brackets follows the same rule', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('Novoichi: the card holding the abandoned rows counts them out; every other card unchanged', () => {
    const town = birth('mx99sgwy000dw6uq0d5pm5gk', 'town');
    const { rows } = expectCardCounts(town);
    expect(rows.some((r) => r.mark === ABANDONED)).toBe(true);
  });

  test('a failing venture\'s rows stay counted on their card', () => {
    const town = birth('pdfcure-town-45', 'town');
    const { rows } = expectCardCounts(town);
    expect(rows.some((r) => r.mark === FAILING)).toBe(true);
  });

  test('a card left with nothing buyable prints "(0)" and keeps its marked rows', () => {
    const born = birth('mx99sgwy000dw6uq0d5pm5gk', 'town');
    const abandoned = pageRows(born).filter((r) => r.mark === ABANDONED);
    const key = abandoned[0].key;
    const town = { ...born, availableServices: { ...born.availableServices, [key]: abandoned.filter((r) => r.key === key).map((r) => r.svc) } };
    const { cards } = expectCardCounts(town);
    expect(cards.get(key)).toMatch(/^[^(]+ \(0\)/);
    for (const r of abandoned.filter((x) => x.key === key)) expect(cards.get(key)).toContain(MARKED(label(r.svc), ABANDONED, ''));
  });
});
