/** @vitest-environment jsdom */
/**
 * tests/store/personRenameAiCopy.test.js — POINT 124d, K12-S9 (the thirteenth chair's ruling of 18:07 UTC on 2026-11-30, on
 * READER 124d's stopper on 8f3883ada). Through the REAL store (`renameNPC`, which hands the narrated save's AI copy to
 * `applyCosmeticRename`), on born towns whose saved row carries a narrative copy (`aiData.aiSettlement`).
 *
 * THE AI COPY NEVER STAYS BEHIND BECAUSE ONE RULE IS NULL. K12-S7 makes the sentence rule null where the NEW name is another
 * entity's printed form (a bracket dropped to a base a namesake holds; a man renamed to another man's surname alone), and K12-S4
 * where another entity holds it in full. The copy's helper returned the copy WHOLE there, so the copy's card kept the old name.
 *   (a) a card's NAME is a key, not a sentence: it moves by equality, as the record's does, after every act;
 *   (b) each leaf takes the record's per-leaf rule: it moves whole and returns whole, or it is left as it stood, never pointing at
 *       a namesake;
 *   (c) the line's own fault there (a second rename writing "Odalric Venn the brewer's", K12-S2's class) does not come back.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const SAVE = 'save-k12-s9';
const NEW = 'Odalric Venn';
/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.town2 = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
  born.thorp109 = generateSettlementPipeline(birthConfig({ settType: 'thorp' }), null, { seed: 'dp-thorp-109', customContent: {} });
}, 120_000);

/** @param {any} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** @param {unknown} v @returns {string[]} */
const strings = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const S = () => useStore.getState();
/** a narrated save: the AI copy is the record as narrated (its shape), opened as the active save @param {any} rec */
function open(rec) {
  const aiData = { aiSettlement: clone(rec), aiDailyLife: null, narrativeMode: 'narrated', narrativeGeneratedAt: '2020-01-01T00:00:00.000Z' };
  const entry = { id: SAVE, name: rec.name, tier: rec.tier, settlement: clone(rec), aiData, campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z' };
  useStore.setState((s) => { s.savedSettlements = [entry]; });
  S().hydrateFromSave(entry);
}
/** wait for the save's AI-copy tail (the renames reach the copy in order, each after its lazy modules) */
const settle = async () => { await S().applyCosmeticRename?.({ saveId: SAVE, oldName: '\u0001zz', newName: '\u0001yy', kind: 'person' }); await new Promise((r) => setTimeout(r, 5)); };
const copy = () => clone(S().savedSettlements.find((/** @type {any} */ e) => e.id === SAVE)?.aiData?.aiSettlement);
const record = () => clone(S().settlement);
/** @param {any} rec @param {string} name */ const idx = (rec, name) => (rec.npcs || []).findIndex((/** @type {any} */ n) => n.name === name);
/** @param {any} rec @param {string} id */ const cardName = (rec, id) => rec.npcs.find((/** @type {any} */ n) => n.id === id)?.name;
const KEYS = new Set(['npc1Name', 'npc2Name', 'npc1', 'npc2', 'holderName']);
/** the copy's sentence leaves: every string but a name KEY (a list entry's `name`, an edge's npc1Name / npc2Name, npc1 / npc2, holderName) @param {unknown} v @param {boolean} [entry] @returns {string[]} */
const sentences = (v, entry = false) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap((x) => sentences(x, true))
  : v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => (typeof x === 'string' && (KEYS.has(k) || (k === 'name' && entry)) ? [] : sentences(x, false))) : []);

describe('K12-S9: the AI copy follows every act of a person\'s rename (the card a key; each leaf whole or as it stood)', () => {
  const FACTOR = 'Masao Deng (the warehouse factor)'; const BREWER = 'Masao Deng (the brewer)';
  it('C dp-town-2: the factor\'s bracket DROPPED, then a FREE name: the copy\'s card equals the record\'s after each act; its sentences as they stood; never "Odalric Venn the brewer\'s"', async () => {
    open(born.town2); const pre = record(); const factor = pre.npcs.find((/** @type {any} */ n) => n.name === FACTOR);
    expect(factor && pre.npcs.some((/** @type {any} */ n) => n.name === BREWER), 'the premise: the factor beside the brewer').toBe(true);
    const copy0 = copy(); expect(cardName(copy0, factor.id), 'the premise: the copy carries the card').toBe(FACTOR);
    await S().renameNPC(idx(pre, FACTOR), 'Masao Deng'); await settle();
    expect(cardName(copy(), factor.id), 'after the drop: the copy\'s card is the record\'s').toBe(cardName(record(), factor.id));
    expect(cardName(copy(), factor.id)).toBe('Masao Deng');
    expect(sentences(copy()), 'after the drop: no sentence of the copy moved (no id there; the new name is the brewer\'s base)').toEqual(sentences(copy0));
    await S().renameNPC(idx(record(), 'Masao Deng'), NEW); await settle();
    expect(cardName(copy(), factor.id), 'after a free name: the copy\'s card is the record\'s').toBe(NEW);
    expect(cardName(copy(), factor.id)).toBe(cardName(record(), factor.id));
    expect(strings(copy()).filter((t) => t.includes(`${NEW} the brewer's`)), 'the line\'s S2 fault').toEqual([]);
    expect(cardName(copy(), pre.npcs.find((/** @type {any} */ n) => n.name === BREWER).id), 'the brewer\'s card').toBe(BREWER);
  });
  it('K12-S11: C dp-town-2, the drop then a free name: the copy\'s EDGE that holds the factor and not the brewer (by its own name keys) follows, as the record\'s does by ids; an edge holding both stays as it stood', async () => {
    open(born.town2); const pre = record(); const factor = pre.npcs.find((/** @type {any} */ n) => n.name === FACTOR); const brewer = pre.npcs.find((/** @type {any} */ n) => n.name === BREWER);
    /** the copy's edges by their name keys: [description, tension] of those holding `a` and (not) `b` @param {any} rec @param {string} a @param {string} b @param {boolean} withB */
    const edges = (rec, a, b, withB) => (rec.relationships || []).filter((/** @type {any} */ e) => [e.npc1Name, e.npc2Name].includes(a) && [e.npc1Name, e.npc2Name].includes(b) === withB).map((/** @type {any} */ e) => [e.description, e.tension]);
    const mine0 = edges(copy(), FACTOR, BREWER, false); const both0 = edges(copy(), FACTOR, BREWER, true);
    expect(mine0.flat().filter((t) => String(t).includes(FACTOR)).length, 'the premise: the factor\'s edges name him in full').toBeGreaterThan(0);
    await S().renameNPC(idx(pre, FACTOR), 'Masao Deng'); await settle();
    await S().renameNPC(idx(record(), 'Masao Deng'), NEW); await settle();
    const mine = edges(copy(), NEW, BREWER, false).flat().map(String);
    expect(mine.filter((t) => t.includes(FACTOR) || t.includes('Masao Deng the warehouse factor\'s')), 'the copy\'s own edges under the old bracketed name').toEqual([]);
    expect(mine.some((t) => t.includes(NEW)), 'they say the new name').toBe(true);
    const recMine = (record().relationships || []).filter((/** @type {any} */ e) => [e.from, e.to].includes(factor.id) && ![e.from, e.to].includes(brewer.id)).map((/** @type {any} */ e) => [e.description, e.tension]);
    expect(edges(copy(), NEW, BREWER, false), 'as the record\'s, sentence for sentence').toEqual(recMine);
    expect(edges(copy(), NEW, BREWER, true), 'an edge holding both: as it stood').toEqual(both0);
  });
  it('C dp-thorp-109: "Gregor Weber" renamed "Schneider" (another man\'s surname alone): the copy\'s card follows, as the record\'s does; then back, byte for byte', async () => {
    open(born.thorp109); const pre = record(); const who = pre.npcs.find((/** @type {any} */ n) => n.name === 'Gregor Weber');
    expect(who && pre.npcs.some((/** @type {any} */ n) => n.name !== 'Gregor Weber' && / Schneider$/.test(n.name)), 'the premise: another man\'s surname is Schneider').toBe(true);
    const copy0 = copy();
    await S().renameNPC(idx(pre, 'Gregor Weber'), 'Schneider'); await settle();
    expect(cardName(record(), who.id), 'the record\'s card').toBe('Schneider');
    expect(cardName(copy(), who.id), 'the copy\'s card').toBe('Schneider');
    expect(sentences(copy()), 'no sentence of the copy written under the other man\'s surname').toEqual(sentences(copy0));
    await S().renameNPC(idx(record(), 'Schneider'), 'Gregor Weber'); await settle();
    expect(copy(), 'back, byte for byte').toEqual(copy0);
  });
});
