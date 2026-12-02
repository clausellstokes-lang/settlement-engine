/** @vitest-environment jsdom */
/**
 * tests/store/personRenameGrid.test.js — POINT 124d, K12-S25 (3) (the fourteenth chair's ruling of 05:4x UTC on 2026-12-02),
 * KEPT AS A TEST by K12-S28: THE GRID. Every form a narration can write a person in (13 forms over two people: a plain name; a
 * bracketed name beside a namesake) x every position class a sentence can put it in (14: the sentence's start; after ". ", "! ",
 * "? ", ": ", "; ", ", "; after an opening quote, a straight quote, "(", "["; after a dash, a hyphen dash; mid-clause), planted one
 * cell per leaf in the record's own prose (a filler card's `secret.what`, a home with no id) and in the AI copy's own prose
 * (`identityMarkers[]`). Through the REAL store (`renameNPC`, the copy by the one registered writer): a fresh name, then back.
 * Each cell, on both sides: the full name, its possessives and its titled forms MOVE; a given name, a surname or a namesake's
 * shared base alone is KEPT (the rename never rewrites a word alone: K12-S28 (2) rests on it); after the put-back, every cell is
 * as planted, and the record is back byte for byte. Measured 182 of 182 on both sides, tip = line, at 412d798ac
 * (`results/cut3/` in the chair's record); held here at the guard's own tip.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false } }));
import { useStore } from '../../src/store/index.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { secondMentions } from '../../src/data/people/personMention.js';

/** @type {any} */ let born;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
}, 120_000);
/** @param {any} v */ const clone = (v) => JSON.parse(JSON.stringify(v));
const S = () => useStore.getState();
let SAVE = ''; let seq = 0;
/** @param {any} rec @param {any} ai */
function open(rec, ai) {
  seq += 1; SAVE = `grid-${seq}`;
  const e = { id: SAVE, name: rec.name, tier: rec.tier, settlement: clone(rec), campaignState: { phase: 'draft', eventLog: [], systemState: {}, editedAt: null }, timestamp: '2020-01-01T00:00:00.000Z', aiData: { narrativeMode: 'narrated', aiSettlement: clone(ai), aiDailyLife: null } };
  useStore.setState((s) => { s.savedSettlements = [e]; }); S().hydrateFromSave(e);
}
/** the save's ordered copy pass, drained (a no-op rename queued behind the real ones) */
const settle = async () => { await S().applyCosmeticRename?.({ saveId: SAVE, oldName: '\u0001zz', newName: '\u0001yy', kind: 'person' }); await new Promise((r) => setTimeout(r, 5)); };
const copy = () => S().savedSettlements.find((/** @type {any} */ e) => e.id === SAVE)?.aiData?.aiSettlement;

/** @type {Array<[string, (f: string) => string]>} */
const POSITIONS = [
  ['start', (f) => `${f} keeps the ledger.`],
  ['after ". "', (f) => `The rain held. ${f} keeps the ledger.`],
  ['after "! "', (f) => `Look! ${f} keeps the ledger.`],
  ['after "? "', (f) => `Who knows? ${f} keeps the ledger.`],
  ['after ": "', (f) => `One name matters: ${f} keeps the ledger.`],
  ['after "; "', (f) => `It rained; ${f} keeps the ledger.`],
  ['after ", "', (f) => `At dawn, ${f} keeps the ledger.`],
  ['after an opening quote', (f) => `The clerk said, “${f} keeps the ledger.”`],
  ['after a straight quote', (f) => `The clerk said, "${f} keeps the ledger."`],
  ['after "("', (f) => `A note (${f} keeps the ledger) was found.`],
  ['after "["', (f) => `A note [${f} keeps the ledger] was found.`],
  ['after a dash', (f) => `The clerk — ${f} — keeps the ledger.`],
  ['after a hyphen dash', (f) => `The clerk - ${f} - keeps the ledger.`],
  ['mid-clause after a word', (f) => `The clerk saw ${f} keep the ledger.`],
];
const CASES = [
  { P: 'Li Yang', to: 'Odalric Venn', forms: { full: ['Li Yang', 'moved'], first: ['Li', 'kept'], surname: ['Yang', 'kept'], possessive: ["Li Yang's", 'moved'], title: ['Elder Li Yang', 'moved'], 'title possessive': ["Elder Li Yang's", 'moved'] } },
  { P: 'Masao Deng (the warehouse factor)', to: 'Odalric Venn (the warehouse factor)', forms: { 'full, bracket': ['Masao Deng (the warehouse factor)', 'moved'], 'full, no bracket (the namesake brewer\'s base too)': ['Masao Deng', 'kept'], first: ['Masao', 'kept'], surname: ['Deng', 'kept'], 'possessive, bracket stripped': ["Masao Deng the warehouse factor's", 'moved'], 'possessive, bracket kept': ["Masao Deng (the warehouse factor)'s", 'moved'], title: ['Factor Masao Deng (the warehouse factor)', 'moved'] } },
];

describe('THE GRID (K12-S25 (3)): 13 forms x 14 position classes, record and AI copy, a rename and back', () => {
  for (const c of CASES) {
    it(`C dp-town-2: "${c.P}" to "${c.to}" and back: each form moves or stays as its class says, in every position, on both sides; back byte for byte`, async () => {
      const rec = clone(born);
      /** @type {Array<{ k: number, form: string, want: string, position: string, text: string }>} */ const cells = [];
      const pid = rec.npcs.find((/** @type {any} */ n) => n.name === c.P).id;
      for (const [form, [word, want]] of Object.entries(c.forms)) for (const [position, make] of POSITIONS) {
        const k = cells.length; const text = make(word);
        rec.npcs.push({ id: `grid_${k}`, name: `Quillon Vashtar ${String.fromCharCode(65 + (k % 26))}${String.fromCharCode(65 + Math.floor(k / 26))}x`, role: 'clerk', secret: { what: text, stakes: '' } });
        cells.push({ k, form, want, position, text });
      }
      const ai = clone(rec); ai.identityMarkers = cells.map((x) => x.text);
      open(rec, ai);
      const at = () => S().settlement.npcs.findIndex((/** @type {any} */ n) => n.id === pid);
      expect(await S().renameNPC(at(), c.to), 'the rename: a name new to the town').toBe(true); await settle();
      const r1 = clone(S().settlement); const c1 = clone(copy());
      expect(await S().renameNPC(at(), c.P), 'the put-back').toBe(true); await settle();
      const r2 = clone(S().settlement); const c2 = clone(copy());
      /** @param {any} r @param {number} k */ const card = (r, k) => r.npcs.find((/** @type {any} */ n) => n.id === `grid_${k}`)?.secret?.what;
      for (const x of cells) {
        const where = `${x.form} / ${x.position}: ${JSON.stringify(x.text)}`;
        expect(card(r1, x.k) === x.text ? 'kept' : 'moved', `record ${where}`).toBe(x.want);
        expect(c1.identityMarkers[x.k] === x.text ? 'kept' : 'moved', `copy ${where}`).toBe(x.want);
        expect(card(r2, x.k), `record back ${where}`).toBe(x.text);
        expect(c2.identityMarkers[x.k], `copy back ${where}`).toBe(x.text);
      }
      expect(JSON.stringify(r2), 'the record back byte for byte').toBe(JSON.stringify(rec));
      expect(cells.length).toBe(Object.keys(c.forms).length * POSITIONS.length);
    });
  }
  it('the grid\'s size: 13 forms x 14 positions = 182 cells a side', () => {
    expect(CASES.reduce((n, c) => n + Object.keys(c.forms).length, 0) * POSITIONS.length).toBe(182);
  });
});

/**
 * K12-S30 (the fourteenth chair's ruling of 06:41 UTC on 2026-12-02, on READER 124d's written-form grid): THE GRID EXTENDED by the
 * form the 13 did not hold and by one row for every OTHER arm of the cascade, each through a free name and back, record and copy:
 *   - the bracketed person's FULL-NAME POSSESSIVE ("Masao Deng (the warehouse factor)'s") and its sibling, the stripped one, through
 *     a FREE name: both births become "Odalric Venn's" on the forward, so the back cannot tell them apart without a memory, and the
 *     put-back writes the generator's own form. THE NAMED LIMIT, pinned by name below;
 *   - the arms (`factionRename.js :: applyNpcRenameToSettlement`, `personAiCopyPass`): the sentence rule's full name and titled form;
 *     the possessive step; the later mention (`withLaterMentions`, the generator's own composition, `secondMentions`); an id token
 *     (`⟦entity:<id>|Name⟧`) and a pronoun token; the bare base in a goal KEYED to him (`personBareNameRewrite`); an EDGE keyed by
 *     its own ids (K12-S6); the copy's exact name references (`connectionsMap[].from`, a two-party `frictionPoints[].who`).
 */
describe('THE GRID EXTENDED (K12-S30): the bracket-kept possessive through a free name, and one row for every other arm', () => {
  const FACTOR = 'Masao Deng (the warehouse factor)';
  const LIMIT = 'A narrative that wrote a bracketed person\'s possessive with the bracket (\'Itzel Hau (the alewife)\'s\') comes back, after a rename and its put-back, in the generator\'s own form (\'Itzel Hau the alewife\'s\').';
  /** @param {any} rec @param {string} P @param {Record<string, [string, string]>} forms @param {string} to */
  async function walk(rec, P, forms, to) {
    /** @type {Array<{ k: number, form: string, want: string, position: string, text: string }>} */ const cells = [];
    const pid = rec.npcs.find((/** @type {any} */ n) => n.name === P).id;
    for (const [form, [word, want]] of Object.entries(forms)) for (const [position, make] of POSITIONS) {
      const k = cells.length; const text = make(word.replace('ID', pid));
      rec.npcs.push({ id: `grid_${k}`, name: `Quillon Vashtar ${String.fromCharCode(65 + (k % 26))}${String.fromCharCode(65 + Math.floor(k / 26))}x`, role: 'clerk', secret: { what: text, stakes: '' } });
      cells.push({ k, form, want, position, text });
    }
    const base = P.replace(/ \(.+\)$/, '');
    rec.npcs.push({ id: 'grid_goal', name: 'Quillon Vashtar Goal', role: 'clerk', goal: { short: `Clear the debt to ${base} before winter.`, long: '', intent: { short: { target: { kind: 'npc', id: pid } } } } });
    rec.relationships = [...(rec.relationships || []), { from: pid, to: 'grid_goal', type: 'debt', description: `${P} owes the clerk a debt.`, tension: `${P}'s debt is due.` }];
    const ai = clone(rec); ai.identityMarkers = cells.map((x) => x.text);
    ai.connectionsMap = [{ from: P, to: 'Quillon Vashtar Goal', via: '', nature: 'owes' }]; ai.frictionPoints = [{ who: `${P} and Quillon Vashtar Goal`, what: `${P} owes a debt.` }];
    open(rec, ai);
    const at = () => S().settlement.npcs.findIndex((/** @type {any} */ n) => n.id === pid);
    expect(await S().renameNPC(at(), to)).toBe(true); await settle();
    const r1 = clone(S().settlement); const c1 = clone(copy());
    expect(await S().renameNPC(at(), P)).toBe(true); await settle();
    const r2 = clone(S().settlement); const c2 = clone(copy());
    /** @param {any} r @param {number} k */ const card = (r, k) => r.npcs.find((/** @type {any} */ n) => n.id === `grid_${k}`)?.secret?.what;
    // the keyed homes and the copy's references: moved on the forward, back on the put-back
    const goal = (/** @type {any} */ r) => r.npcs.find((/** @type {any} */ n) => n.id === 'grid_goal').goal.short;
    expect([goal(r1), goal(r2)], 'a goal keyed to him: his bare base').toEqual([`Clear the debt to ${to} before winter.`, `Clear the debt to ${base} before winter.`]);
    expect([r1.relationships.at(-1).description, r2.relationships.at(-1).description], 'an edge keyed by its own ids').toEqual([`${to} owes the clerk a debt.`, `${P} owes the clerk a debt.`]);
    expect([c1.connectionsMap[0].from, c2.connectionsMap[0].from], 'the copy\'s exact reference').toEqual([to, P]);
    expect([c1.frictionPoints[0].who, c2.frictionPoints[0].who], 'a two-party reference').toEqual([`${to} and Quillon Vashtar Goal`, `${P} and Quillon Vashtar Goal`]);
    return { rec, ai, cells, r1, c1, r2, c2, card };
  }
  it(`THE NAMED LIMIT (K12-S30 (3)), pinned by name: ${LIMIT}`, async () => {
    const forms = { 'full, bracket': [FACTOR, 'moved'], 'possessive, bracket stripped': ["Masao Deng the warehouse factor's", 'moved'], 'possessive, bracket kept': [`${FACTOR}'s`, 'moved'], title: [`Factor ${FACTOR}`, 'moved'] };
    const { rec, ai, cells, r1, c1, r2, c2, card } = await walk(clone(born), FACTOR, /** @type {any} */ (forms), 'Odalric Venn');
    for (const x of cells) {
      const where = `${x.form} / ${x.position}`;
      expect(card(r1, x.k), `record forward ${where}`).not.toBe(x.text);
      expect(c1.identityMarkers[x.k], `copy forward ${where}`).not.toBe(x.text);
      // both births of the possessive are ONE text on the forward ("Odalric Venn's"): no memory, so the back is the generator's form
      const back = x.form === 'possessive, bracket kept' ? x.text.replace(`${FACTOR}'s`, "Masao Deng the warehouse factor's") : x.text;
      expect(card(r2, x.k), `record back ${where}`).toBe(back);
      expect(c2.identityMarkers[x.k], `copy back ${where}`).toBe(back);
    }
    const strip = (/** @type {string} */ t) => t.split(`${FACTOR}'s`).join("Masao Deng the warehouse factor's");
    expect(JSON.stringify(r2), 'the record back byte for byte but for the limit\'s cells').toBe(strip(JSON.stringify(rec)));
    expect(JSON.stringify(c2), 'the copy back byte for byte but for the limit\'s cells').toBe(strip(JSON.stringify(ai)));
  });
  it('the later mention (the generator\'s own composition), an id token and a pronoun token; the keyed goal, the keyed edge, the copy\'s references: each through a free name and back, byte for byte', async () => {
    const later = secondMentions('Li Yang keeps the ledger, and Li Yang counts the coin.', born.npcs.map((/** @type {any} */ n) => ({ name: n.name, gender: n.gender, role: n.role })));
    expect(later, 'the premise: the generator shortens the later mention').not.toBe('Li Yang keeps the ledger, and Li Yang counts the coin.');
    const forms = { 'later mention': [later, 'moved'], 'id token': ['⟦entity:ID|Li Yang⟧', 'moved'], 'pronoun token': ['⟦pronoun:ID|he⟧', 'kept'] };
    const { rec, ai, cells, r1, c1, r2, c2, card } = await walk(clone(born), 'Li Yang', /** @type {any} */ (forms), 'Odalric Venn');
    for (const x of cells) {
      const where = `${x.form} / ${x.position}: ${JSON.stringify(x.text)}`;
      expect(card(r1, x.k) === x.text ? 'kept' : 'moved', `record ${where}`).toBe(x.want);
      expect(c1.identityMarkers[x.k] === x.text ? 'kept' : 'moved', `copy ${where}`).toBe(x.want);
    }
    expect(JSON.stringify(r2), 'the record back byte for byte').toBe(JSON.stringify(rec));
    expect(JSON.stringify(c2), 'the copy back byte for byte').toBe(JSON.stringify(ai));
  });
});
