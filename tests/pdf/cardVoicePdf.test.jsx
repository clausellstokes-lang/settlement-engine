/** @vitest-environment jsdom */
/**
 * tests/pdf/cardVoicePdf.test.jsx — THE PRINT TWIN: ONE QUOTE, EVERY SURFACE (S-G1; VOICES-CARDS' F, "PDF (5)"; the
 * chair's rulings E28 points 5 and 11).
 *
 * Over two born towns of C, each PDF chapter that prints a card kind is walked as the PDF's own tests walk a chapter (every
 * function component executed): every card the PDF prints carries the SAME quote the screen's plan gives it (the line and
 * the speaker), the slot sits on the card itself, and the liar's line is never printed.
 *
 * THE TONIGHT SHEET HOLDS NO QUOTE, IN PRINT AS ON SCREEN (ruling 5; the chair's G1-7 of 2026-11-28): the PDF's crisis
 * block lives only in chapter 02, the one Tonight sheet, so the print has no crisis card that may speak. The crisis
 * card's quote lives on the screen's Summary/Crisis card alone, so it is by design that the print has fewer quotes.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import CardVoicePdf, { printedQuoteOf } from '../../src/pdf/primitives/CardVoice.jsx';
import { Institutions } from '../../src/pdf/sections/Institutions.jsx';
import { PowerStructure } from '../../src/pdf/sections/PowerStructure.jsx';
import { HistoryFounding } from '../../src/pdf/sections/HistoryFounding.jsx';
import { CrisisSections } from '../../src/pdf/sections/CrisisSections.jsx';
import { NotableNPCs } from '../../src/pdf/sections/NotableNPCs.jsx';
import { TonightAtTheTable } from '../../src/pdf/sections/TonightAtTheTable.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { printedQuotesOf, quoteFor, voicePlanOf } from '../../src/domain/voices/voicePlan.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** Every element under a react(-pdf) tree, function components executed. @param {any} node @param {(n: any) => boolean} pred @param {any[]} acc */
const find = (node, pred, acc = []) => {
  if (node == null || typeof node !== 'object') return acc;
  if (Array.isArray(node)) { for (const n of node) find(n, pred, acc); return acc; }
  if (pred(node)) acc.push(node);
  if (typeof node.type === 'function') return find(node.type(node.props), pred, acc);
  return find(node.props?.children, pred, acc);
};

/** @type {Map<string, any>} */ const towns = new Map();
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [seed, settType] of [['dp-city-59', 'city'], ['dp-village-5', 'village']]) {
    towns.set(seed, generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} }));
  }
}, 120_000);

const CHAPTERS = /** @type {const} */ ([
  ['Institutions', (/** @type {any} */ s, /** @type {any} */ vm, /** @type {any} */ v) => <Institutions settlement={s} narrativeMode={false} vm={vm} voices={v} />],
  ['PowerStructure', (/** @type {any} */ s, /** @type {any} */ vm, /** @type {any} */ v) => <PowerStructure settlement={s} narrativeMode={false} vm={vm} voices={v} />],
  ['HistoryFounding', (/** @type {any} */ s, /** @type {any} */ vm, /** @type {any} */ v) => <HistoryFounding settlement={s} narrativeMode={false} vm={vm} voices={v} />],
  ['CrisisSections', (/** @type {any} */ s) => <CrisisSections settlement={s} />],
  ['NotableNPCs', (/** @type {any} */ s, /** @type {any} */ vm, /** @type {any} */ v) => <NotableNPCs settlement={s} narrativeMode={false} vm={vm} voices={v} />],
]);

describe('the print twin carries the screen\'s quote, card for card', () => {
  it('prints on every card it holds the quote the plan gives that card, never the liar\'s, and prints some', () => {
    let printed = 0; let slots = 0;
    const slotFailures = collectSeedFailures([...towns.keys()], (seed) => {
      const s = towns.get(seed);
      const vm = buildViewModel({ settlement: s, dmView: true });
      const plan = voicePlanOf(s, { audience: 'owner' });
      const voices = printedQuotesOf(s); // built on the caller's thread, as generateSettlementPDF builds it (G1-5)
      for (const [name, el] of CHAPTERS) {
        for (const node of find(el(s, vm, voices), (n) => n.type === CardVoicePdf)) {
          slots += 1;
          const { quotes, kind, id } = node.props;
          expect(quotes, `${seed} ${name}: the slot is handed the caller's quotes`).toBe(voices);
          const want = quoteFor(plan, kind, id);
          const got = printedQuoteOf(quotes, kind, id);
          if (want && !want.liar) {
            printed += 1;
            expect(got, `${seed} ${name} ${kind}:${id}`).toEqual({ text: want.text, name: want.speaker.name, role: want.speaker.role, ...(want.kind === 'person' && want.speaker.id === want.id ? { own: true } : {}) }); // ONE NAME
          } else {
            expect(got, `${seed} ${name} ${kind}:${id}`).toBeNull();
          }
        }
      }
      for (const q of plan.quotes.values()) if (q.liar) expect(printedQuoteOf(voices, q.kind, q.id)).toBeNull();
    });
    expectNoSeedFailures(slotFailures, "every slot of every chapter of every town prints the plan's quote");
    expect(slots).toBeGreaterThan(20);
    expect(printed).toBeGreaterThan(3);
  }, 120_000);
});

/** Every string under a react(-pdf) tree, function components executed. @param {any} n @param {string[]} acc */
const textsOf = (n, acc = []) => {
  if (n == null || typeof n === 'boolean') return acc;
  if (typeof n === 'string' || typeof n === 'number') { acc.push(String(n)); return acc; }
  if (Array.isArray(n)) { for (const x of n) textsOf(x, acc); return acc; }
  if (typeof n.type === 'function') return textsOf(n.type(n.props), acc);
  return textsOf(n.props?.children, acc);
};

describe('the Tonight sheet holds no quote in print (ruling 5, G1-7)', () => {
  it('a town in crisis whose screen crisis card speaks (dp-village-2): chapter 02 holds no slot and no quote text', () => {
    const s = generateSettlementPipeline(birthConfig({ settType: 'village' }), null, { seed: 'dp-village-2', customContent: {} });
    const said = [...voicePlanOf(s, { audience: 'owner' }).quotes.values()].find((q) => q.kind === 'crisis');
    expect(said, 'the screen\'s crisis card speaks (the plant)').toBeTruthy();
    const el = <TonightAtTheTable settlement={s} narrativeMode={false} vm={buildViewModel({ settlement: s, dmView: true })} />;
    expect(find(el, (n) => n.type === CardVoicePdf)).toEqual([]);
    const page = textsOf(el).join('');
    expect(page.length, 'chapter 02 printed').toBeGreaterThan(0);
    expect(page.includes(`“${said.text}”`)).toBe(false);
    // R3-8 re-pointed (the signature has no dash now, so "” — " would match nothing): no quote of the page's plan prints in
    // chapter 02. Anchored: chapter 02 printed (above), and the screen's crisis card speaks (the plant)
    for (const q of voicePlanOf(s, { audience: 'owner' }).quotes.values()) expect(page.includes(`“${q.text}”`), q.lineId).toBe(false);
  }, 120_000);
});

describe('the quotes handed to the worker (G1-5: the PDF worker carries no lines)', () => {
  it('PARITY: the map holds the screen plan\'s every quote but the liar\'s, as text and signature, and nothing else', () => {
    const parityFailures = collectSeedFailures([...towns.keys()], (seed) => {
      const s = towns.get(seed);
      const plan = voicePlanOf(s, { audience: 'owner' });
      const want = Object.fromEntries([...plan.quotes.values()].filter((q) => !q.liar).map((q) => [`${q.kind}:${q.id}`, { text: q.text, name: q.speaker.name, role: q.speaker.role, ...(q.kind === 'person' && q.speaker.id === q.id ? { own: true } : {}) }]));
      const got = printedQuotesOf(s);
      expect(got, seed).toEqual(want);
      expect(JSON.stringify(got), `${seed}: no DM note`).not.toMatch(/inTruth|liar/); // anchored: got equals the screen's quotes (above)
      expect(structuredClone(got), `${seed}: plain data, as a worker message`).toEqual(got);
    });
    expectNoSeedFailures(parityFailures, 'PARITY on every town');
    expect([...towns.values()].some((s) => [...voicePlanOf(s, { audience: 'owner' }).quotes.values()].some((q) => q.liar)), 'a liar stands in the towns').toBe(true);
    expect(printedQuotesOf(null)).toEqual({});
  });

  it('a document built without the map prints no quote', () => {
    const s = towns.get('dp-village-5');
    const vm = buildViewModel({ settlement: s, dmView: true });
    for (const [, el] of CHAPTERS) for (const node of find(el(s, vm, null), (n) => n.type === CardVoicePdf)) expect(printedQuoteOf(node.props.quotes, node.props.kind, node.props.id)).toBeNull();
  });
});

describe('one plan on every surface: the PDF plans with the screen\'s custom traditions (V-4 (F))', () => {
  const CUSTOM = [{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }];
  /** The screen's quotes, as the map holds them. @param {any} plan */
  const asMap = (plan) => Object.fromEntries([...plan.quotes.values()].filter((q) => !q.liar).map((q) => [`${q.kind}:${q.id}`, { text: q.text, name: q.speaker.name, role: q.speaker.role, ...(q.kind === 'person' && q.speaker.id === q.id ? { own: true } : {}) }]));
  // V-4 (F)'s premise RE-POINTED at the join with the line (READER VOICES 3 FINAL (2), the chair's 00:10 UTC 2026-11-30): the
  // line's K1b founds each town's rites keyed on its id, so dp-city-59's added rite is no longer drawn (the plan is the same with
  // and without it); on C dp-city-4 the DM's rite still moves the plan because its OWN card draws a quote
  it('the map handed to the worker is the screen plan WITH the DM\'s custom traditions (dp-city-4, whose plan they move; dp-hamlet-74, dp-thorp-48)', () => {
    const town = generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'dp-city-4', customContent: {} });
    const withCustom = voicePlanOf(structuredClone(town), { audience: 'owner', customTraditions: CUSTOM });
    expect(asMap(withCustom), 'the custom tradition moves dp-city-4').not.toEqual(asMap(voicePlanOf(town, { audience: 'owner' })));
    const lantern = withCustom.cards.find((c) => c.kind === 'tradition' && c.label === 'Lantern Night');
    expect(withCustom.quotes.has(`tradition:${lantern?.id}`), 'why: the DM\'s rite\'s own card speaks').toBe(true);
    const customFailures = collectSeedFailures([['dp-city-4', 'city'], ['dp-hamlet-74', 'hamlet'], ['dp-thorp-48', 'thorp']], ([seed, settType]) => {
      const s = generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} });
      expect(printedQuotesOf(s, { customTraditions: CUSTOM }), seed).toEqual(asMap(voicePlanOf(structuredClone(s), { audience: 'owner', customTraditions: CUSTOM })));
    });
    expectNoSeedFailures(customFailures, 'the map is the screen plan with the custom traditions, every town');
  }, 120_000);
});

