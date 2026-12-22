/** @vitest-environment jsdom */
/**
 * tests/domain/voices/powerCardKeyStable.test.jsx — POINT 124e U3 (V-8 (5); K8-16): A POWER's QUOTE CARD IS KEYED ON A KEY A
 * RENAME DOES NOT MOVE.
 *
 * `cardIds.js :: powerCardId` read the card's key from the power's NAME (its roster key), so a DM's rename re-dealt that
 * card's quote on the owner's page and in the printed document (every power renamed: C 240 and V 228 of 300 towns moved). The
 * key is now the power's BORN POSITION in `powerStructure.factions`, which 124b proved stable on every road (a rename, the
 * coup, save and reload, the imports); a power the roster does not hold keeps today's key.
 *   (a) every power of six corpus births renamed through the store's own action: no quote moves on the owner's page (its
 *       speaker, its line, its words once the new names are put back) nor in the printed document's plan;
 *   (b) the key itself: the position, never the name; the fallback for a power outside the roster; and THE NAMED LIMIT (the
 *       chair's signature 124e-4): a row REMOVED from the roster shifts every position after it, so those cards re-deal once.
 *       No product road removes a power's row today (a DM's event impairs or restores a power in place; ADD_FACTION appends
 *       and its undo drops that row, the newest of its kind); a stored id is the ids point's;
 *   (c) the printed document's power cards ask the plan by the same key: every power quote the plan deals is printed in
 *       chapter 02 on its card, before and after the renames (the slot's id is the record's, `PowerStructure.jsx`).
 */
import { describe, test, expect, beforeAll } from 'vitest';
import { produce } from 'immer';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { resolveFactionForRename } from '../../../src/domain/factionRename.js';
import { renameFactionImpl } from '../../../src/store/settlementRenameHelpers.js';
import { voicePlanOf, printedQuotesOf, OWNER_AUDIENCE } from '../../../src/domain/voices/voicePlan.js';
import { powerCardId } from '../../../src/domain/voices/cardIds.js';
import { powerNameAfterArticle, powerNameWithArticle, powerSentenceName } from '../../../src/domain/display/powerSentenceName.js';
import CardVoicePdf, { printedQuoteOf } from '../../../src/pdf/primitives/CardVoice.jsx';
import { PowerStructure } from '../../../src/pdf/sections/PowerStructure.jsx';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';

const HEAVY = 600_000;
/** @param {unknown} v @returns {any} */ const clone = (v) => JSON.parse(JSON.stringify(v));
const ADJ = ['Ashen', 'Cobalt', 'Umber', 'Vellum', 'Saffron', 'Pewter', 'Russet', 'Sable', 'Ochre', 'Indigo'];
/** @param {number} i */ const newName = (i) => `The ${ADJ[i % ADJ.length]} Compact`;

/** every power renamed through the store's own action (an immer store, as the slice drives it) @param {any} rec */
async function renameEvery(rec) {
  let state = { settlement: clone(rec), phase: 'draft', savedSettlements: [], activeSaveId: null };
  const get = () => state; const set = (/** @type {any} */ fn) => { state = produce(state, fn); };
  /** @type {Array<[string, string]>} */ const pairs = [];
  for (let i = 0; i < (rec.powerStructure?.factions || []).length; i += 1) {
    const r = resolveFactionForRename(state.settlement, i);
    if (!r) continue;
    await renameFactionImpl(get, set, i, newName(i));
    pairs.push([r.currentName, newName(i)]);
  }
  return { rec: state.settlement, pairs };
}
/** each new name's printed forms put back to the old one's @param {unknown} t @param {Array<[string, string]>} pairs */
// RE-AIMED 2026-12-21 (the chair's ruling): a sentence form goes back to the old name's own sentence form (the simpler name
// "Religion" takes no article, so "the Cobalt Compact" reads back as "Religion", never "the Religion")
const back = (t, pairs) => {
  let s = String(t ?? '');
  for (const [o, n] of pairs) for (const [fo, fn] of [[powerNameWithArticle(o), `the ${powerNameAfterArticle(n)}`], [powerNameWithArticle(o, true), `The ${powerNameAfterArticle(n)}`], [o, n], [powerSentenceName(o), powerSentenceName(n)]]) s = s.split(fn).join(fo);
  return s;
};
/** the owner's page quotes and the printed plan, a power card under its position @param {any} rec */
const quotesOf = (rec) => {
  const roster = (rec.powerStructure?.factions || []).map((/** @type {any} */ f) => String(f.faction ?? f.name ?? ''));
  const vp = voicePlanOf(rec, { audience: OWNER_AUDIENCE });
  const at = new Map(vp.cards.filter((c) => c.kind === 'power').map((c) => [c.id, roster.indexOf(String(c.label ?? ''))]));
  const key = (/** @type {string} */ kind, /** @type {string} */ id) => (kind === 'power' ? `power@${at.get(id)}` : `${kind}:${id}`);
  /** @type {Record<string, string>} */ const page = {};
  for (const q of vp.quotes.values()) page[key(q.kind, q.id)] = `${q.speaker.id}|${q.lineId}|${q.text}|${q.liar ? q.liar.inTruth : ''}`;
  /** @type {Record<string, string>} */ const printed = {};
  for (const [k, v] of Object.entries(printedQuotesOf(rec))) { const c = k.indexOf(':'); printed[key(k.slice(0, c), k.slice(c + 1))] = `${v.name}|${v.text}`; }
  return { page, printed, powers: [...at.keys()].length };
};

const SEEDS = [['C', 'dp-village-3', 'village'], ['C', 'dp-town-6', 'town'], ['C', 'dp-city-9', 'city'], ['V', 'dp-town-12', 'town'], ['V', 'dp-city-15', 'city'], ['V', 'dp-metropolis-3', 'metropolis']];
/** @type {Array<{ seed: string, rec: any }>} */
const births = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const [, seed, settType] of SEEDS) births.push({ seed, rec: generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} }) });
}, HEAVY);

describe('(a) every power renamed through the store: no power card re-deals', () => {
  test('the owner\'s page and the printed plan hold the born quotes, card for card', async () => {
    /** @type {string[]} */ const moved = [];
    let quotes = 0; let powerQuotes = 0;
    for (const { seed, rec } of births) {
      const born = quotesOf(rec);
      const { rec: renamed, pairs } = await renameEvery(rec);
      const after = quotesOf(renamed);
      quotes += Object.keys(born.page).length;
      powerQuotes += Object.keys(born.page).filter((k) => k.startsWith('power@')).length;
      for (const k of new Set([...Object.keys(born.page), ...Object.keys(after.page)])) if (born.page[k] !== back(after.page[k], pairs)) moved.push(`${seed} page ${k}`);
      for (const k of new Set([...Object.keys(born.printed), ...Object.keys(after.printed)])) if (born.printed[k] !== back(after.printed[k], pairs)) moved.push(`${seed} printed ${k}`);
    }
    expect(moved).toEqual([]);
    // anchored: the births carry quotes, power cards among them (a plan that dealt nothing would pass vacuously)
    expect(quotes).toBeGreaterThan(30);
    expect(powerQuotes).toBeGreaterThan(3);
  }, HEAVY);
});

describe('(b) the key', () => {
  test('a power in the roster is keyed by its position, the same before and after its rename', () => {
    const rec = births[0].rec;
    const names = rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
    names.forEach((/** @type {string} */ n, /** @type {number} */ i) => expect(powerCardId(n, rec)).toBe(`power.${i}`));
    const renamed = clone(rec); renamed.powerStructure.factions[0].faction = 'The Quiet Lantern';
    expect(powerCardId('The Quiet Lantern', renamed)).toBe(powerCardId(names[0], rec));
  });
  test('THE NAMED LIMIT: a row removed from the roster shifts the positions after it (their cards re-deal once)', () => {
    const rec = births.find((b) => b.rec.powerStructure.factions.length >= 3)?.rec;
    expect(rec, 'a birth with three powers').toBeTruthy();
    const names = rec.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
    const removed = clone(rec); removed.powerStructure.factions.splice(0, 1);
    expect(powerCardId(names[1], rec)).toBe('power.1');
    expect(powerCardId(names[1], removed)).toBe('power.0');
    expect(powerCardId(names[2], removed)).toBe('power.1');
  });
  test('a power the roster does not hold keeps today\'s key (its roster key, read from its name)', () => {
    expect(powerCardId('Merchant Guilds', null)).toBe('faction.merchant_guilds');
    expect(powerCardId('Merchant Guilds', { powerStructure: { factions: [] } })).toBe('faction.merchant_guilds');
    expect(powerCardId('', births[0].rec)).toBe('');
  });
});

/** Every element under a react(-pdf) tree, function components executed (the PDF tests' own walk). @param {any} node @param {(n: any) => boolean} pred @param {any[]} [acc] @returns {any[]} */
const find = (node, pred, acc = []) => {
  if (node == null || typeof node !== 'object') return acc;
  if (Array.isArray(node)) { for (const n of node) find(n, pred, acc); return acc; }
  if (pred(node)) acc.push(node);
  if (typeof node.type === 'function') return find(node.type(node.props), pred, acc);
  return find(node.props?.children, pred, acc);
};

describe('(c) the printed power cards ask the plan by the record\'s key', () => {
  test('every power quote the plan deals prints on its card in chapter 02, born and renamed', async () => {
    /** @type {string[]} */ const missing = [];
    let dealt = 0;
    for (const { seed, rec } of births) {
      const { rec: renamed } = await renameEvery(rec);
      for (const [when, s] of /** @type {const} */ ([['born', rec], ['renamed', renamed]])) {
        const voices = printedQuotesOf(s);
        const vm = buildViewModel({ settlement: s, dmView: true });
        const slots = find(<PowerStructure settlement={s} narrativeMode={false} vm={vm} voices={voices} />, (n) => n.type === CardVoicePdf);
        const printed = new Set(slots.map((n) => printedQuoteOf(n.props.quotes, n.props.kind, n.props.id)?.text).filter(Boolean));
        for (const [k, q] of Object.entries(voices)) if (k.startsWith('power:')) { dealt += 1; if (!printed.has(q.text)) missing.push(`${seed} ${when} ${k}`); }
      }
    }
    expect(missing).toEqual([]);
    // anchored: power quotes were dealt (a plan that dealt none would pass vacuously)
    expect(dealt).toBeGreaterThan(3);
  }, HEAVY);
});
