/** @vitest-environment jsdom */
/**
 * tests/store/personRenameAiCopyHomes.test.js — POINT 124d, K12-S13 (the thirteenth chair's ruling of 20:07 UTC on 2026-11-30):
 * READER 124d's items on 83a2faaa2, each by its own case, through the REAL store with a narrated save whose AI copy is the born
 * record (the copy the narrative server writes: `deepClone(settlement)` with prose refined in place).
 *   probe 21 (S5): a goal keyed BY ID to the renamed person follows in the copy as in the record; after the bracket drop and a
 *            free name it never stays under the bare base, which is then the namesake's name;
 *   probe 22 (S4): another entity whose NAME equals the person's old name (an institution, a service) is NOT renamed in the copy
 *            (the record keeps it, the line keeps it); a guard walks every list home that carries a `name`;
 *   K12-S9:  the copy's card always takes the name; the copy is never returned whole; it is returned as it was where nothing moved;
 *   the id tokens (`⟦entity:<id>|Name⟧`, the narrative server's links): the person's token moves BY ID, another entity's never.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
import { useStore } from '../../src/store/index.js';
import { refusedThenAsTheLine, renameAsTheLineWhereRefused } from '../helpers/refusedRenameLegacyRoad.js'; // CUT-3 (K12-S22 (2)): a set-up act the guard now refuses, asserted refused, then the line's road
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { REFINEMENT_PASSES } from '../../supabase/functions/generate-narrative/prompts.ts';

const NEW = 'Odalric Venn';
/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.town2 = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
  born.thorp5200 = generateSettlementPipeline(birthConfig({ settType: 'thorp' }), null, { seed: 'dp-thorp-5200', customContent: {} }); // RE-AIMED 2026-12-14 by NAME FORMS BUILD 7 (N-57 point 4 (a) (3)): dp-thorp-109 under the name forms holds the shape no more
  born.hamlet139 = generateSettlementPipeline(birthConfig({ settType: 'hamlet' }), null, { seed: 'dp-hamlet-139', customContent: {} });
}, 120_000);

/** @param {any} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
/** @param {unknown} v @param {string} [p] @param {Array<[string, string]>} [out] @returns {Array<[string, string]>} */
const leaves = (v, p = '', out = []) => { if (typeof v === 'string') out.push([p, v]); else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, `${p}[${i}]`, out)); else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) leaves(x, `${p}.${k}`, out); return out; };
const S = () => useStore.getState();
let SAVE = 'save-k12-s13-homes'; let seq = 0;
/** @param {any} rec the record @param {any} [ai] the AI copy (default: the record's clone) */
function open(rec, ai = clone(rec)) {
  seq += 1; SAVE = `save-k12-s13-homes-${seq}`;
  const entry = { id: SAVE, name: rec.name, tier: rec.tier, settlement: clone(rec), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z', aiData: { narrativeMode: 'narrated', aiSettlement: ai, aiDailyLife: null } };
  useStore.setState((s) => { s.savedSettlements = [entry]; });
  S().hydrateFromSave(entry);
}
const settle = async () => { await S().applyCosmeticRename?.({ saveId: SAVE, oldName: '\u0001zz', newName: '\u0001yy', kind: 'person' }); await new Promise((r) => setTimeout(r, 5)); };
const record = () => clone(S().settlement);
const aiData = () => S().savedSettlements.find((/** @type {any} */ e) => e.id === SAVE)?.aiData;
const copy = () => clone(aiData()?.aiSettlement ?? null);
/** @param {any} rec @param {string} name */ const idx = (rec, name) => (rec.npcs || []).findIndex((/** @type {any} */ n) => n.name === name);
/**
 * THE GUARD (K12-S12's row, kept by K12-S13): every list home of the copy whose entries carry a `name`, except the renamed
 * person's own card: the leaves that moved from what they were before the acts.
 * @param {any} before @param {any} after @param {string} selfId
 */
const otherNamesMoved = (before, after, selfId) => {
  const self = (before.npcs || []).findIndex((/** @type {any} */ n) => n.id === selfId);
  const a = new Map(leaves(after));
  const homes = leaves(before).filter(([q]) => /\[\d+\]\.name$/.test(q) && q !== `.npcs[${self}].name`);
  return { homes: new Set(homes.map(([q]) => q.replace(/\[\d+\]/g, '[]'))).size, moved: homes.filter(([q, t]) => a.get(q) !== t).map(([q, t]) => `${q}: "${t}" -> "${a.get(q)}"`) };
};

describe('probe 21: a goal keyed BY ID to the renamed person follows in the copy, as in the record', () => {
  it('C dp-hamlet-139, "Fang Sun (the dairy farmer)": the bracket dropped (beside "Fang Sun (the stable keeper)"), then a free name: every goal keyed to her reads the new name in the copy as in the record; none stays under "Fang Sun"', async () => {
    const DAIRY = 'Fang Sun (the dairy farmer)';
    open(born.hamlet139); const pre = record(); const who = pre.npcs.find((/** @type {any} */ n) => n.name === DAIRY);
    expect(who && pre.npcs.some((/** @type {any} */ n) => n.name === 'Fang Sun (the stable keeper)'), 'the premise: the namesake').toBe(true);
    const keyed = pre.npcs.flatMap((/** @type {any} */ n, /** @type {number} */ j) => ['short', 'long'].filter((w) => n.goal?.intent?.[w]?.target?.kind === 'npc' && n.goal.intent[w].target.id === who.id && String(n.goal[w]).includes('Fang Sun')).map((w) => [j, w]));
    expect(keyed.length, 'the premise: goals keyed by id to her, under the bare base').toBeGreaterThan(0);
    await refusedThenAsTheLine(useStore, idx(pre, DAIRY), 'Fang Sun'); await settle();
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Fang Sun'), NEW); await settle();
    const rec = record(); const cp = copy();
    const texts = (/** @type {any} */ r) => keyed.map(([j, w]) => r.npcs[j].goal[w]);
    expect(texts(rec).every((t) => t.includes(NEW)), 'the record: they follow').toBe(true);
    expect(texts(cp), 'the copy: as the record, goal for goal').toEqual(texts(rec));
    expect(texts(cp).filter((t) => /\bFang Sun\b/.test(t)), 'the copy: none under the bare base (the stable keeper\'s name)').toEqual([]);
  });
});

describe('probe 22: another entity of the person\'s very name is not renamed in the copy', () => {
  it('C dp-thorp-5200: an institution named "Megingoz Clemens" beside the man; the man renamed to a free name: the copy keeps the institution\'s name, as the record does; the copy equals the record', async () => {
    const rec = clone(born.thorp5200); rec.institutions = [...(rec.institutions || []), { name: 'Megingoz Clemens', category: 'Civic' }]; const k = rec.institutions.length - 1;
    open(rec); const who = record().npcs.find((/** @type {any} */ n) => n.name === 'Megingoz Clemens'); const before = copy();
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), NEW); await settle();
    expect(record().institutions[k].name, 'the record keeps it').toBe('Megingoz Clemens');
    expect(copy().institutions[k].name, 'the copy keeps it').toBe('Megingoz Clemens');
    expect(copy().npcs.find((/** @type {any} */ n) => n.id === who.id).name, 'the copy\'s card takes the name').toBe(NEW);
    const g = otherNamesMoved(before, copy(), who.id);
    expect(g.homes, 'the guard walks the list homes that carry a name (anti-vacuity)').toBeGreaterThan(5);
    expect(g.moved, 'other entities\' names moved in the copy').toEqual([]);
    expect(copy(), 'the copy equals the record').toEqual(record());
  });
  it('C dp-thorp-5200: a SERVICE alone named "Megingoz Clemens" (no house of that name, so the no-id rule is not null): the man renamed to a free name, the copy keeps the service\'s name, as the record does', async () => {
    const rec = clone(born.thorp5200); rec.availableServices.equipment = [...rec.availableServices.equipment, { name: 'Megingoz Clemens', desc: 'Weaving to order.', institution: 'Shepherd collective' }];
    const k = rec.availableServices.equipment.length - 1;
    open(rec); const who = record().npcs.find((/** @type {any} */ n) => n.name === 'Megingoz Clemens'); const before = copy();
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), NEW); await settle();
    expect(record().availableServices.equipment[k].name, 'the record keeps it').toBe('Megingoz Clemens');
    expect(copy().availableServices.equipment[k].name, 'the copy keeps it').toBe('Megingoz Clemens');
    expect(otherNamesMoved(before, copy(), who.id).moved, 'other entities\' names moved in the copy').toEqual([]);
    expect(copy(), 'the copy equals the record').toEqual(record());
  });
  it('C dp-town-2: the factor renamed "Weekly market" (an institution\'s and a service\'s exact name), then a free name: the copy keeps both names, as the record does; every list home with a name: 0 moved', async () => {
    const FACTOR = 'Masao Deng (the warehouse factor)';
    open(born.town2); const pre = record(); const who = pre.npcs.find((/** @type {any} */ n) => n.name === FACTOR); const before = copy();
    const at = (/** @type {any} */ r) => leaves(r).filter(([q, t]) => t === 'Weekly market' && /\[\d+\]\.name$/.test(q) && !q.startsWith('.npcs[')).map(([q]) => q);
    const homes = at(before);
    expect(homes.some((q) => q.startsWith('.institutions[')) && homes.some((q) => q.startsWith('.availableServices.')), 'the premise: an institution and a service named "Weekly market"').toBe(true);
    await refusedThenAsTheLine(useStore, idx(pre, FACTOR), 'Weekly market'); await settle();
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Weekly market'), NEW); await settle();
    expect(at(record()), 'the record keeps them').toEqual(homes);
    expect(at(copy()), 'the copy keeps them').toEqual(homes);
    expect(copy().npcs.find((/** @type {any} */ n) => n.id === who.id).name, 'the copy\'s card takes the name').toBe(NEW);
    const g = otherNamesMoved(before, copy(), who.id);
    expect(g.homes, 'the guard walks the list homes that carry a name (anti-vacuity: 19 at birth)').toBeGreaterThanOrEqual(19);
    expect(g.moved, 'other entities\' names moved in the copy').toEqual([]);
    expect(copy(), 'the copy equals the record').toEqual(record());
  });
});

describe('K12-S9 kept: the copy\'s card always takes the name; the copy is never returned whole; as it was where nothing moved', () => {
  it('C dp-town-2: the drop, the put-back and a free name each move the copy\'s card, as the record\'s', async () => {
    const FACTOR = 'Masao Deng (the warehouse factor)';
    open(born.town2); const who = record().npcs.find((/** @type {any} */ n) => n.name === FACTOR);
    for (const next of ['Masao Deng', FACTOR, 'Masao Deng', NEW]) {
      const blob = aiData(); const cur = record().npcs.find((/** @type {any} */ n) => n.id === who.id).name;
      await renameAsTheLineWhereRefused(useStore, idx(record(), cur), next); await settle();
      expect(copy().npcs.find((/** @type {any} */ n) => n.id === who.id).name, `the copy's card after "${cur}" -> "${next}"`).toBe(next);
      expect(aiData(), 'a new blob was written').not.toBe(blob);
    }
  });
  it('a rename that moves nothing in the copy (the copy holds no such person) returns the very blob', async () => {
    const { applyPersonRenameToAiData } = await import('../../src/lib/narrativeMutations.js');
    const { personAiCopyPass } = await import('../../src/domain/factionRename.js');
    const ai = { narrativeMode: 'narrated', aiSettlement: { name: 'Bramblewatch', thesis: 'A quiet town.', npcs: [{ id: 'm', name: 'Mira Solt' }] }, aiDailyLife: { morning: 'Mira Solt opens the shop.' } };
    const rec = { name: 'Bramblewatch', npcs: [{ id: 'm', name: 'Mira Solt' }, { id: 'x', name: NEW }] };
    expect(applyPersonRenameToAiData(ai, 'Gregor Weber', NEW, personAiCopyPass(rec, ai.aiSettlement, 'Gregor Weber', NEW)), 'the same blob').toBe(ai);
  });
});

describe('the copy\'s own prose takes the record\'s no-id rule (one pass; null where the record\'s is null)', () => {
  it('C dp-thorp-5200: the copy\'s thesis and daily life name "Megingoz Clemens"; a free name moves them whole; a new name that holds the old one ("Old Megingoz Clemens", K12-S1) is written once; the rest of the copy equals the record', async () => {
    const rec = born.thorp5200;
    const own = (/** @type {string} */ n) => ({ thesis: `${n} keeps the mill; ${n}'s ledger is short.` });
    const daily = (/** @type {string} */ n) => ({ morning: `${n} opens the mill at dawn.` });
    for (const next of [NEW, 'Old Megingoz Clemens']) {
      open(rec, { ...clone(rec), ...own('Megingoz Clemens') });
      useStore.setState((s) => { const e = s.savedSettlements.find((/** @type {any} */ x) => x.id === SAVE); e.aiData.aiDailyLife = daily('Megingoz Clemens'); });
      await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), next); await settle();
      const { thesis, ...rest } = copy();
      expect(thesis, `the copy's own prose under "${next}", written once`).toBe(own(next).thesis);
      expect(aiData().aiDailyLife, 'the daily life').toEqual(daily(next));
      expect(rest, 'the rest of the copy equals the record').toEqual(record());
    }
  });
  it('C dp-thorp-5200: the copy\'s own prose that says the generator\'s own sentence with its later mention ("...; Clemens needs ...", K12-S3) takes it as the record does: the same words after the rename', async () => {
    const rec = born.thorp5200;
    const at = leaves(rec).find(([q, t]) => /^\.relationships\[\d+\]\.(description|tension)$/.test(q) && t.includes('Megingoz Clemens') && /; Clemens\b/.test(t));
    expect(at, 'the premise: an edge sentence with the later mention').toBeTruthy();
    const [path, said] = /** @type {[string, string]} */ (at);
    open(rec, { ...clone(rec), thesis: said });
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), NEW); await settle();
    const now = new Map(leaves(record())).get(path);
    expect(now, 'the record\'s sentence: its later mention follows').toMatch(/; Venn\b/);
    expect(copy().thesis, 'the copy\'s own prose: the record\'s words').toBe(now);
  });
  it('C dp-thorp-5200: a goal KEYED BY ID to him that says the generator\'s sentence with its later mention (READER 124d\'s N9b: no born goal does) follows with its later mention, in the record and the copy alike', async () => {
    const rec = clone(born.thorp5200); const who = rec.npcs.find((/** @type {any} */ n) => n.name === 'Megingoz Clemens');
    const said = leaves(rec).map(([, t]) => t).find((t) => t.includes('Megingoz Clemens') && /; Clemens\b/.test(t));
    const j = rec.npcs.findIndex((/** @type {any} */ n) => n.goal?.intent?.long?.target?.id === who.id);
    expect(!!said && j >= 0, 'the premise: the sentence, and a goal keyed to him').toBe(true);
    rec.npcs[j].goal.long = said;
    open(rec);
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), NEW); await settle();
    expect(record().npcs[j].goal.long, 'the record: the later mention follows').toBe(String(said).split('Megingoz Clemens').join(NEW).replace(/; Clemens\b/, '; Venn'));
    expect(copy(), 'the copy equals the record').toEqual(record());
  });
  it('C dp-thorp-5200: a goal the DM EDITED (its ledger in the copy, as the record\'s): the DM\'s words stay as typed in the copy, field and ledger; the engine\'s original follows; the copy equals the record', async () => {
    const { applyUserEdit } = await import('../../src/domain/userEdits.js');
    const rec = clone(born.thorp5200); const j = rec.npcs.findIndex((/** @type {any} */ n) => /Megingoz Clemens/.test(String(n.goal?.long)));
    expect(j, 'the premise: a goal names him').toBeGreaterThanOrEqual(0);
    const typed = 'Megingoz Clemens owes me, says the DM.';
    applyUserEdit(rec.npcs[j], 'goal.long', typed, { editedAt: '2026-12-01T00:00:00.000Z' });
    open(rec);
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), NEW); await settle();
    const c = copy();
    expect(c.npcs[j].goal.long, 'the field: the DM\'s words').toBe(typed);
    expect(c.npcs[j]._userEdits['goal.long'].value, 'the ledger value: the DM\'s words').toBe(typed);
    expect(c.npcs[j]._userEdits['goal.long'].originalValue, 'the engine\'s original follows').toContain(NEW);
    expect(c, 'the copy equals the record').toEqual(record());
  });
  it('C dp-town-2: after the factor\'s bracket is dropped to the brewer\'s base (the no-id rule null), the copy\'s own prose stays as it stood, as the record\'s no-id homes do', async () => {
    const FACTOR = 'Masao Deng (the warehouse factor)';
    const thesis = `${FACTOR} counts the barrels.`;
    open(born.town2, { ...clone(born.town2), thesis });
    await refusedThenAsTheLine(useStore, idx(record(), FACTOR), 'Masao Deng'); await settle();
    const { thesis: t, ...rest } = copy();
    expect(t, 'as it stood: under "Masao Deng" it would name the brewer').toBe(thesis);
    expect(rest, 'the rest of the copy equals the record').toEqual(record());
  });
});

describe('K12-S14: the copy\'s NAME REFERENCES (the server\'s `connectionsMap[].from / .to / .via`, `frictionPoints[].who`) follow the person', () => {
  /** the record's clone with the two passes applied by the server's own `apply`, over the answers their instructions ask for @param {any} rec @param {Array<{ from: string, to: string, via?: string }>} edges @param {string[]} who */
  const narrated = (rec, edges, who) => {
    const c = clone(rec);
    REFINEMENT_PASSES.connectionsMap.apply(c, { items: edges.map((e) => ({ via: '', nature: 'owes money to', ...e })) });
    REFINEMENT_PASSES.frictionPoints.apply(c, { items: who.map((w) => ({ who: w, what: `${w} still owes the ferrymen for the spring crossing.` })) });
    return c;
  };
  it('C dp-thorp-5200: "Megingoz Clemens" renamed to a free name: his exact-name references follow; a power\'s stays; a "who" naming him BESIDE another party follows by the record\'s keyed rule (K12-S17, the fifth reader\'s stopper; it re-pins this branch\'s own K12-S15 pin); the rest of the copy equals the record', async () => {
    const rec = born.thorp5200; const power = rec.powerStructure.factions[0].faction;
    open(rec, narrated(rec, [{ from: 'Megingoz Clemens', to: power }, { from: power, to: 'Megingoz Clemens', via: 'Megingoz Clemens' }], ['Megingoz Clemens', 'Megingoz Clemens and Karl Müller']));
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), NEW); await settle();
    const { connectionsMap, frictionPoints, ...rest } = copy();
    expect(connectionsMap.map((/** @type {any} */ e) => [e.from, e.to, e.via]), 'the connections').toEqual([[NEW, power, ''], [power, NEW, NEW]]);
    expect(frictionPoints.map((/** @type {any} */ f) => f.who), 'the friction points\' parties: the whole name and the two-party text follow').toEqual([NEW, `${NEW} and Karl Müller`]);
    expect(frictionPoints[0].what, 'the grievance: the record\'s no-id rule').toBe(`${NEW} still owes the ferrymen for the spring crossing.`);
    expect(rest, 'the rest of the copy equals the record').toEqual(record());
  });
  it('C dp-town-2: the factor\'s bracket dropped, put back, dropped again, then a free name: his references follow each act (the old name his alone each time); the brewer\'s never move', async () => {
    const FACTOR = 'Masao Deng (the warehouse factor)'; const BREWER = 'Masao Deng (the brewer)'; const rec = born.town2;
    open(rec, narrated(rec, [{ from: FACTOR, to: BREWER }], [FACTOR, BREWER]));
    for (const next of ['Masao Deng', FACTOR, 'Masao Deng', NEW]) {
      const cur = record().npcs.find((/** @type {any} */ n) => n.id === rec.npcs.find((/** @type {any} */ x) => x.name === FACTOR).id).name;
      await renameAsTheLineWhereRefused(useStore, idx(record(), cur), next); await settle();
      const c = copy();
      expect([c.connectionsMap[0].from, c.connectionsMap[0].to, c.frictionPoints[0].who, c.frictionPoints[1].who], `after "${cur}" -> "${next}"`).toEqual([next, BREWER, next, BREWER]);
    }
  });
  it('C dp-hamlet-118 shape: "Itzel Hau (the alewife) and Jade Ahau" beside the namesake "Itzel Hau (the innkeeper)": the drop, the put-back, the drop again, then a free name: the two-party who follows each act; the namesake\'s never moves; no bracket is doubled; back byte for byte', async () => {
    const rec = born.hamlet139; const P = 'Fang Sun (the dairy farmer)'; const Q = 'Fang Sun (the stable keeper)';
    const other = rec.npcs.find((/** @type {any} */ n) => n.name !== P && n.name !== Q).name;
    const c0 = narrated(rec, [], [`${P} and ${other}`, `${Q} and ${other}`]);
    open(rec, c0);
    const id = rec.npcs.find((/** @type {any} */ n) => n.name === P).id;
    for (const next of ['Fang Sun', P, 'Fang Sun', NEW]) {
      const cur = record().npcs.find((/** @type {any} */ n) => n.id === id).name;
      await renameAsTheLineWhereRefused(useStore, idx(record(), cur), next); await settle();
      expect(copy().frictionPoints.map((/** @type {any} */ f) => f.who), `after "${cur}" -> "${next}"`).toEqual([`${next} and ${other}`, `${Q} and ${other}`]);
    }
    await renameAsTheLineWhereRefused(useStore, idx(record(), NEW), P); await settle();
    expect(copy().frictionPoints, 'back byte for byte').toEqual(c0.frictionPoints);
  });
  it('C dp-thorp-5200: the old name ALSO an institution\'s exact name: an exact-name reference cannot say whom it means and is left as it stood (counted, the ids point); the institution\'s name kept', async () => {
    const rec = clone(born.thorp5200); rec.institutions = [...(rec.institutions || []), { name: 'Megingoz Clemens', category: 'Civic' }];
    open(rec, narrated(rec, [{ from: 'Megingoz Clemens', to: rec.powerStructure.factions[0].faction }], ['Megingoz Clemens', 'Megingoz Clemens and Karl Müller']));
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), NEW); await settle();
    const c = copy();
    expect([c.connectionsMap[0].from, c.frictionPoints[0].who, c.frictionPoints[1].who], 'left as it stood, the two-party who too (K12-S17)').toEqual(['Megingoz Clemens', 'Megingoz Clemens', 'Megingoz Clemens and Karl Müller']);
    expect(c.institutions.at(-1).name, 'the institution keeps its name').toBe('Megingoz Clemens');
    expect(c.npcs.find((/** @type {any} */ n) => n.name === NEW), 'the card follows').toBeTruthy();
  });
});

describe('K12-S14: where ANOTHER entity held the person\'s exact old name, the copy\'s name reference is left as it stood (each kind)', () => {
  /** a holder of "Megingoz Clemens" planted in the record: the copy's reference is left as it stood, the card follows @param {(rec: any) => void} plant */
  const leftFor = async (plant) => {
    const rec = clone(born.thorp5200); plant(rec);
    const c0 = clone(rec);
    REFINEMENT_PASSES.connectionsMap.apply(c0, { items: [{ from: 'Megingoz Clemens', to: 'Karl Müller', via: '', nature: 'owes money to' }] });
    REFINEMENT_PASSES.frictionPoints.apply(c0, { items: [{ who: 'Megingoz Clemens and Karl Müller', what: 'An old debt.' }] });
    open(rec, c0);
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), NEW); await settle();
    const c = copy();
    expect([c.connectionsMap[0].from, c.frictionPoints[0].who], 'left as it stood, the two-party who too (K12-S17)').toEqual(['Megingoz Clemens', 'Megingoz Clemens and Karl Müller']);
    expect(c.npcs[idx(rec, 'Megingoz Clemens')].name, 'the card follows').toBe(NEW);
  };
  it('C dp-thorp-5200: a service also named "Megingoz Clemens": the reference is left as it stood; the card follows', async () => {
    await leftFor((rec) => { rec.availableServices.equipment = [...rec.availableServices.equipment, { name: 'Megingoz Clemens', desc: 'Weaving.', institution: 'Shepherd collective' }]; });
  });
  it('C dp-thorp-5200: a power (its label) also named "Megingoz Clemens": the reference is left as it stood; the card follows', async () => {
    await leftFor((rec) => { rec.powerStructure.factions = [...rec.powerStructure.factions, { faction: 'Megingoz Clemens', power: 1 }]; });
  });
  it('C dp-thorp-5200: a quarter also named "Megingoz Clemens": the reference is left as it stood; the card follows', async () => {
    await leftFor((rec) => { rec.spatialLayout = { ...(rec.spatialLayout || {}), quarters: [...(rec.spatialLayout?.quarters || []), { name: 'Megingoz Clemens' }] }; });
  });
  it('C dp-thorp-5200: the town also named "Megingoz Clemens": the reference is left as it stood; the card follows', async () => {
    await leftFor((rec) => { rec.name = 'Megingoz Clemens'; });
  });
  it('C dp-thorp-5200: ANOTHER PERSON of the exact name (two "Megingoz Clemens"): K12-S33 (8): ONE is renamed apart by its id (the old L2 renamed both); the twin still bears the old name, so the reference by name alone is left as it stood, naming it', async () => {
    const rec = clone(born.thorp5200); rec.npcs = [...rec.npcs, { ...clone(rec.npcs.find((/** @type {any} */ n) => n.name === 'Megingoz Clemens')), id: 'npc_second_gregor' }];
    const c0 = clone(rec);
    REFINEMENT_PASSES.connectionsMap.apply(c0, { items: [{ from: 'Megingoz Clemens', to: 'Karl Müller', via: '', nature: 'owes money to' }] });
    open(rec, c0);
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), NEW); await settle();
    expect(record().npcs.filter((/** @type {any} */ n) => n.name === NEW).length, 'the card renamed apart').toBe(1);
    expect(record().npcs.filter((/** @type {any} */ n) => n.name === 'Megingoz Clemens').length, 'the twin keeps its name').toBe(1);
    expect(copy().connectionsMap[0].from, 'the reference by name alone stays: it names the twin still').toBe('Megingoz Clemens');
  });
});

describe('K12-S15: the reader\'s holes R9, R15, R19 and the shields read BY ID (F2)', () => {
  it('R9: a person only the DAILY LIFE names: the daily life moves, so a new blob is returned (the "nothing moved" test asks both narratives)', async () => {
    const { applyPersonRenameToAiData } = await import('../../src/lib/narrativeMutations.js');
    const { personAiCopyPass } = await import('../../src/domain/factionRename.js');
    const rec = { name: 'Bramblewatch', npcs: [{ id: 'g', name: 'Gregor Weber' }] };
    const ai = { narrativeMode: 'narrated', aiSettlement: { name: 'Bramblewatch', thesis: 'A quiet town.' }, aiDailyLife: { morning: 'Gregor Weber opens the mill.' } };
    const after = applyPersonRenameToAiData(ai, 'Gregor Weber', NEW, personAiCopyPass(rec, ai.aiSettlement, 'Gregor Weber', NEW));
    expect(after, 'a new blob').not.toBe(ai);
    expect(after.aiDailyLife.morning).toBe(`${NEW} opens the mill.`);
  });
  it('R15: C dp-thorp-5200, "Megingoz Clemens" renamed INTO a house\'s exact name (K12-S4: no sentence moves): the record before the rename is read where the copy holds the person, never where it holds the house, so the copy equals the record, and his reference follows (the old name was his alone)', async () => {
    const rec = born.thorp5200; const house = rec.institutions.map((/** @type {any} */ x) => x.name).find((/** @type {any} */ n) => typeof n === 'string' && n);
    const c0 = clone(rec); REFINEMENT_PASSES.connectionsMap.apply(c0, { items: [{ from: 'Megingoz Clemens', to: 'Karl Müller', via: '', nature: 'owes money to' }] });
    open(rec, c0);
    await refusedThenAsTheLine(useStore, idx(record(), 'Megingoz Clemens'), house); await settle();
    expect(record().npcs.some((/** @type {any} */ n) => n.name === house), 'the premise: the card took the house\'s name').toBe(true);
    const { connectionsMap, ...rest } = copy();
    expect(connectionsMap[0].from, 'his reference follows: "Megingoz Clemens" was his alone before the rename').toBe(house);
    expect(rest, 'the rest of the copy equals the record').toEqual(record());
  });
  it('R15 (the contract): `personNamesBefore` reads back ONLY where the copy holds the old name at that id; another person who already held the new name (the copy says so) stays under it; an entry with no id is read as the record holds it', async () => {
    const { personNamesBefore } = await import('../../src/domain/personRename.js');
    const recordAfter = { name: 'Bramblewatch', npcs: [{ id: 'g', name: 'Florentin Schneider' }, { id: 'f', name: 'Florentin Schneider' }], institutions: [{ name: 'Florentin Schneider' }] };
    const copyBefore = { name: 'Bramblewatch', npcs: [{ id: 'f', name: 'Florentin Schneider' }, { id: 'g', name: 'Gregor Weber' }], institutions: [{ name: 'Gregor Weber' }] };
    expect(personNamesBefore(recordAfter, copyBefore, 'Gregor Weber', 'Florentin Schneider')).toEqual({ name: 'Bramblewatch', npcs: [{ id: 'g', name: 'Gregor Weber' }, { id: 'f', name: 'Florentin Schneider' }], institutions: [{ name: 'Florentin Schneider' }] });
  });
  /** the leaves of a record, a card's leaves under its id (a card lost after narration must not shift the later cards' places) @param {any} rec */
  const byId = (rec) => new Map(leaves(rec).map(([q, t]) => { const m = /^\.npcs\[(\d+)\]/.exec(q); return [m ? q.replace(/^\.npcs\[\d+\]/, `.npcs{${rec.npcs[Number(m[1])]?.id}}`) : q, t]; }));
  /** the leaves both hold that disagree @param {any} rec @param {any} cp */
  const disagree = (rec, cp) => { const r = byId(rec); const c = byId(cp); return [...r].filter(([q, t]) => c.has(q) && c.get(q) !== t).map(([q, t]) => `${q}: record "${t}" | copy "${c.get(q)}"`); };
  /** C dp-town-2 with cards lost from the record after narration (the copy keeps them); the factor's drop, then a free name @param {(rec: any, brewer: number) => number[]} lose */
  const lostCards = async (lose) => {
    const FACTOR = 'Masao Deng (the warehouse factor)'; const BREWER = 'Masao Deng (the brewer)';
    const rec = clone(born.town2); const brewer = rec.npcs.findIndex((/** @type {any} */ n) => n.name === BREWER);
    expect(brewer > 0 && ![FACTOR, BREWER].includes(rec.npcs[0].name) && rec.npcs.findIndex((/** @type {any} */ n) => n.name === FACTOR) > 0, 'the premise: the first card is neither, and stands before the factor').toBe(true);
    const gone = lose(rec, brewer); rec.npcs = rec.npcs.filter((/** @type {any} */ _n, /** @type {number} */ j) => !gone.includes(j));
    open(rec, clone(born.town2));
    expect(disagree(record(), copy()), 'the premise: they agree where both hold a leaf').toEqual([]);
    await renameAsTheLineWhereRefused(useStore, idx(record(), FACTOR), 'Masao Deng'); await settle(); // R19: the brewer lost, no namesake remains, so the drop is not refused
    expect(disagree(record(), copy()), 'after the drop').toEqual([]);
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Masao Deng'), NEW); await settle();
    expect(disagree(record(), copy()), 'after a free name').toEqual([]);
  };
  it('F2: C dp-town-2, a copy narrated before the record LOST its first card (which stands before the factor): the factor\'s drop, then a free name: every leaf the copy and the record both hold agrees (the shields read by id, not by place)', async () => {
    await lostCards(() => [0]);
  });
  it('R19: C dp-town-2, a copy narrated before the record LOST the brewer (the factor\'s namesake): every leaf both hold agrees (the copy\'s cascade takes the record\'s shields, never the copy\'s own)', async () => {
    await lostCards((_rec, brewer) => [brewer]);
  });
});

describe('the id tokens (`⟦entity:<id>|Name⟧`): the person\'s moves BY ID, another entity\'s never', () => {
  it('C dp-town-2, the copy\'s thesis links the factor and the brewer: the drop, a free name, then the put-back move the factor\'s token by id; the brewer\'s token and the pronoun token stay; the plain prose follows the record\'s no-id rule', async () => {
    const FACTOR = 'Masao Deng (the warehouse factor)'; const BREWER = 'Masao Deng (the brewer)';
    const rec = born.town2; const f = rec.npcs.find((/** @type {any} */ n) => n.name === FACTOR); const b = rec.npcs.find((/** @type {any} */ n) => n.name === BREWER);
    const thesis = (/** @type {string} */ shown) => `⟦entity:${f.id}|${shown}⟧ owes ⟦entity:${b.id}|${BREWER}⟧; ⟦pronoun:${f.id}|he⟧ pays late.`;
    const ai = { ...clone(rec), thesis: thesis(FACTOR) };
    open(rec, ai);
    await refusedThenAsTheLine(useStore, idx(record(), FACTOR), 'Masao Deng'); await settle();
    expect(copy().thesis, 'the drop: the factor\'s token by id; the brewer\'s as it stood').toBe(thesis('Masao Deng'));
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Masao Deng'), NEW); await settle();
    expect(copy().thesis, 'a free name: the factor\'s token by id').toBe(thesis(NEW));
    await renameAsTheLineWhereRefused(useStore, idx(record(), NEW), FACTOR); await settle();
    expect(copy().thesis, 'the put-back: byte for byte').toBe(thesis(FACTOR));
    const { thesis: _t, ...rest } = copy();
    expect(rest, 'the rest of the copy equals the record').toEqual(record());
  });
  it('a token of ANOTHER entity whose shown text is the person\'s old name never moves (its id says it is not the person)', async () => {
    const rec = born.thorp5200; const who = rec.npcs.find((/** @type {any} */ n) => n.name === 'Megingoz Clemens');
    const other = rec.npcs.find((/** @type {any} */ n) => n.id !== who.id);
    const ai = { ...clone(rec), thesis: `⟦entity:${other.id}|Megingoz Clemens⟧ and ⟦entity:${who.id}|Megingoz Clemens⟧ met.` };
    open(rec, ai);
    await renameAsTheLineWhereRefused(useStore, idx(record(), 'Megingoz Clemens'), NEW); await settle();
    expect(copy().thesis).toBe(`⟦entity:${other.id}|Megingoz Clemens⟧ and ⟦entity:${who.id}|${NEW}⟧ met.`);
  });
});
