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
import { refusedThenAsTheLine, renameAsTheLineWhereRefused } from '../helpers/refusedRenameLegacyRoad.js'; // CUT-3 (K12-S22 (2)): a set-up act the guard now refuses, asserted refused, then the line's road
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyPersonRenameToAiData } from '../../src/lib/narrativeMutations.js';
import { personAiCopyPass } from '../../src/domain/factionRename.js';

const SAVE = 'save-k12-s9';
const NEW = 'Odalric Venn';
/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.town2 = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
  born.thorp5200 = generateSettlementPipeline(birthConfig({ settType: 'thorp' }), null, { seed: 'dp-thorp-5200', customContent: {} }); // RE-AIMED 2026-12-14 by NAME FORMS BUILD 7 (N-57 point 4 (a) (3)): dp-thorp-109 under the name forms holds the shape no more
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
    await refusedThenAsTheLine(useStore, idx(pre, FACTOR), 'Masao Deng'); await settle();
    expect(cardName(copy(), factor.id), 'after the drop: the copy\'s card is the record\'s').toBe(cardName(record(), factor.id));
    expect(cardName(copy(), factor.id)).toBe('Masao Deng');
    // K12-S11 narrows K12-S9's "no sentence moved": the copy's OWN edges (their name keys hold the factor and not the brewer) follow,
    // as the record's do by ids; every other sentence of the copy is as it stood.
    const notOwn = (/** @type {any} */ rec, /** @type {string} */ who) => ({ ...rec, relationships: (rec.relationships || []).filter((/** @type {any} */ e) => !([e.npc1Name, e.npc2Name].includes(who) && ![e.npc1Name, e.npc2Name].includes(BREWER))) });
    expect(sentences(notOwn(copy(), 'Masao Deng')), 'after the drop: no sentence of the copy outside his own edges moved (no key there; the new name is the brewer\'s base)').toEqual(sentences(notOwn(copy0, FACTOR)));
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Masao Deng'), NEW); await settle();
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
    await refusedThenAsTheLine(useStore, idx(pre, FACTOR), 'Masao Deng'); await settle();
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Masao Deng'), NEW); await settle();
    const mine = edges(copy(), NEW, BREWER, false).flat().map(String);
    expect(mine.filter((t) => t.includes(FACTOR) || t.includes('Masao Deng the warehouse factor\'s')), 'the copy\'s own edges under the old bracketed name').toEqual([]);
    expect(mine.some((t) => t.includes(NEW)), 'they say the new name').toBe(true);
    const recMine = (record().relationships || []).filter((/** @type {any} */ e) => [e.from, e.to].includes(factor.id) && ![e.from, e.to].includes(brewer.id)).map((/** @type {any} */ e) => [e.description, e.tension]);
    expect(edges(copy(), NEW, BREWER, false), 'as the record\'s, sentence for sentence').toEqual(recMine);
    expect(edges(copy(), NEW, BREWER, true), 'an edge holding both: as it stood').toEqual(both0);
  });
  it('C dp-thorp-5200: "Megingoz Clemens" renamed "Müller" (another man\'s surname alone): the copy\'s card follows, as the record\'s does; then back, byte for byte', async () => {
    open(born.thorp5200); const pre = record(); const who = pre.npcs.find((/** @type {any} */ n) => n.name === 'Megingoz Clemens');
    expect(who && pre.npcs.some((/** @type {any} */ n) => n.name !== 'Megingoz Clemens' && / Müller$/.test(n.name)), 'the premise: another man\'s surname is Müller').toBe(true);
    const copy0 = copy();
    await refusedThenAsTheLine(useStore, idx(pre, 'Megingoz Clemens'), 'Müller'); await settle();
    expect(cardName(record(), who.id), 'the record\'s card').toBe('Müller');
    expect(cardName(copy(), who.id), 'the copy\'s card').toBe('Müller');
    // K12-S13 (the copy a second target of the record's rule set) narrows K12-S9's "no sentence moved": a goal KEYED BY ID to him
    // follows, in the copy as in the record (the id says whom it means); every other sentence stays as it stood, and the copy
    // equals the record leaf for leaf.
    const keyedToHim = (/** @type {any} */ rec) => rec.npcs.flatMap((/** @type {any} */ n) => ['short', 'long'].filter((w) => n.goal?.intent?.[w]?.target?.id === who.id).map((w) => n.goal[w]));
    const notKeyed = (/** @type {any} */ rec) => ({ ...rec, npcs: rec.npcs.map((/** @type {any} */ n) => ({ ...n, goal: n.goal && { ...n.goal, short: n.goal.intent?.short?.target?.id === who.id ? '' : n.goal.short, long: n.goal.intent?.long?.target?.id === who.id ? '' : n.goal.long } })) });
    expect(sentences(notKeyed(copy())), 'no other sentence of the copy written under the other man\'s surname').toEqual(sentences(notKeyed(copy0)));
    expect(keyedToHim(copy()), 'the goals keyed by id to him, as the record\'s').toEqual(keyedToHim(record()));
    expect(copy(), 'the copy equals the record').toEqual(record());
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Müller'), 'Megingoz Clemens'); await settle();
    expect(copy(), 'back, byte for byte').toEqual(copy0);
  });
});

describe('K12-S11, by K12-S13: the copy\'s edge says whom it means by its OWN ids, as the record\'s (a fixture for each arm)', () => {
  it('the drop ("Masao Deng (the warehouse factor)" to "Masao Deng", beside the brewer): his own edge moves; an edge that also holds the brewer, the brewer\'s own edge, an edge holding neither and the prominent tie stay as they stood; the put-back is byte for byte', () => {
    const FACTOR = 'Masao Deng (the warehouse factor)'; const BREWER = 'Masao Deng (the brewer)';
    const rec = { name: 'Bramblewatch', npcs: [{ id: 'f', name: FACTOR }, { id: 'b', name: BREWER }, { id: 'm', name: 'Mira Solt' }, { id: 'a', name: 'Ana Ford' }] };
    const ai = { aiSettlement: {
      ...rec,
      relationships: [
        { from: 'f', to: 'm', npc1Name: FACTOR, npc2Name: 'Mira Solt', description: `${FACTOR} owes Mira Solt.` },
        { from: 'f', to: 'b', npc1Name: FACTOR, npc2Name: BREWER, description: `${FACTOR} taught ${BREWER} everything.` },
        { from: 'b', to: 'm', npc1Name: BREWER, npc2Name: 'Mira Solt', description: `${BREWER} keeps Mira Solt's books.` },
        { from: 'm', to: 'a', npc1Name: 'Mira Solt', npc2Name: 'Ana Ford', description: `Mira Solt and Ana Ford heard ${FACTOR} sing.` },
      ],
      prominentRelationship: { npc1: FACTOR, npc2: 'Mira Solt', phrasing: `${FACTOR} and Mira Solt` },
    }, aiDailyLife: null };
    const dropped = { ...rec, npcs: [{ id: 'f', name: 'Masao Deng' }, ...rec.npcs.slice(1)] };
    const after = applyPersonRenameToAiData(ai, FACTOR, 'Masao Deng', personAiCopyPass(dropped, ai.aiSettlement, FACTOR, 'Masao Deng'));
    const r = after.aiSettlement;
    expect(r.npcs[0].name, 'his card').toBe('Masao Deng');
    expect(r.relationships[0].description, 'his own edge: its ids say whom it means').toBe('Masao Deng owes Mira Solt.');
    expect(r.relationships[1].description, 'an edge holding both: as it stood').toBe(ai.aiSettlement.relationships[1].description);
    expect(r.relationships[2].description, 'the brewer\'s own edge').toBe(ai.aiSettlement.relationships[2].description);
    expect(r.relationships[3].description, 'an edge holding neither: its ids do not say whom the name means').toBe(ai.aiSettlement.relationships[3].description);
    expect(r.prominentRelationship.phrasing, 'the prominent tie: no id: as it stood').toBe(ai.aiSettlement.prominentRelationship.phrasing);
    expect(r.prominentRelationship.npc1, 'the prominent tie\'s key, by equality').toBe('Masao Deng');
    const again = applyPersonRenameToAiData(after, 'Masao Deng', FACTOR, personAiCopyPass(rec, after.aiSettlement, 'Masao Deng', FACTOR));
    expect(JSON.stringify(again.aiSettlement), 'the put-back').toBe(JSON.stringify(ai.aiSettlement));
  });
});
