/**
 * A RUMOUR WHOSE HOUSE OR PERSON HAS LEFT (SAMPLE CURES S17, 2026-12-23): the Rumours page hands every stored choice back at each Save, so what a
 * stored rumour named and what is gone now is let go, the rumour keeps its words, and the Save goes through. One chosen anew that does not
 * stand is refused.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { townRumorsOf, rumorFactsOf } from '../../../src/domain/rumors/townRumors.js';
import { townRumorWordsOf, rumorFrameOf, namedSlotsOf } from '../../../src/domain/rumors/rumorWords.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';
import { EDIT_RUMOURS, rumourEditsOf } from '../../../src/domain/rumors/rumourEdits.js';

const copy = (/** @type {any} */ x) => JSON.parse(JSON.stringify(x));
/** @type {any} */ let town;
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = copy(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} }));
}, 180_000);

const step = (/** @type {any} */ s, /** @type {any} */ change) => /** @type {any} */ (applyTownChange({ id: 'r1', name: s.name, settlement: copy(s) }, change));
const must = (/** @type {any} */ s, /** @type {any} */ change) => { const done = step(s, change); expect(done.ok, `${change.kind}: ${done.code}`).toBe(true); return copy(done.town.settlement); };
const save = (/** @type {any} */ s, /** @type {any} */ rumours) => step(s, { kind: EDIT_RUMOURS, rumours });
const toldBy = (/** @type {any} */ s, /** @type {string} */ id) => townRumorWordsOf(s).find((w) => w.id === id);
/** Another rumour beside the stored ones, as the page's next Save hands them all. */
const another = (/** @type {any} */ s) => { const r = rumourEditsOf(s); return { ...r, added: [...r.added, { id: 'rumour.own.next', words: 'The bridge will not last the winter.' }] }; };

describe('what a stored rumour named and is gone', () => {
  test('its house: the place is left empty, the words stay, and the next Save goes through', () => {
    const house = town.institutions.at(-1).name;
    const id = 'rumour.own.a1';
    const placed = must(town, { kind: EDIT_RUMOURS, rumours: { edits: {}, added: [{ id, words: 'The well was dug twice.', truth: 'It was.', place: house }] } });
    const without = must(placed, { kind: 'remove-institution', name: house });
    const next = save(without, another(without));
    expect([next.ok, next.code ?? null]).toEqual([true, null]);
    const own = next.town.settlement.dmNotes.rumours.added;
    expect(own.map((/** @type {any} */ a) => a.id)).toEqual([id, 'rumour.own.next']);
    // THE MAKER'S SIGNATURE (2026-12-26): a text the maker typed is named as theirs beside it
    expect(own[0]).toEqual({ id, words: 'The well was dug twice.', truth: 'It was.', place: '', typed: ['words', 'truth'] });
    expect(toldBy(next.town.settlement, id)).toEqual(toldBy(without, id));
  });

  test('its person beside the maker\'s own words: that person\'s place is left empty, the other stays', () => {
    const [first, second] = [...rumorFactsOf(town).people.keys()];
    const id = 'rumour.own.a2';
    const named = must(town, { kind: EDIT_RUMOURS, rumours: { edits: {}, added: [{ id, words: 'Two of them share a debt.', people: { person: first, other: second } }] } });
    const without = must(named, { kind: 'remove-person', id: first });
    const next = save(without, another(without));
    expect([next.ok, next.code ?? null]).toEqual([true, null]);
    expect(next.town.settlement.dmNotes.rumours.added[0]).toEqual({ id, words: 'Two of them share a debt.', people: { person: '', other: second }, typed: ['words'] }); // the same: whoever leaves, the words stay the maker's own
    expect(toldBy(next.town.settlement, id)?.telling).toBe('Two of them share a debt.');
  });

  test('its person in a line of the pool: what the page shows for it stays', () => {
    let asked = 0;
    for (const made of townRumorsOf(town)) {
      const pool = rumorFrameOf(town, made)?.pool || ''; const slots = namedSlotsOf(pool);
      const told = new Set([made.person, made.other, made.target, made.wrong]);
      const chosen = [...rumorFactsOf(town).people.keys()].find((who) => !told.has(who));
      if (!slots.length || !chosen) continue;
      const choice = { line: (RUMOR_LINES[pool].length - 1), people: { [slots[0]]: chosen } };
      const picked = must(town, { kind: EDIT_RUMOURS, rumours: { edits: { [made.id]: choice }, added: [] } });
      const without = must(picked, { kind: 'remove-person', id: chosen });
      if (!townRumorsOf(without).some((r) => r.id === made.id) || !rumourEditsOf(without).edits[made.id]) continue; // the town tells that one no more
      asked += 1;
      const next = save(without, another(without));
      expect([made.id, next.ok, next.code ?? null]).toEqual([made.id, true, null]);
      expect(toldBy(next.town.settlement, made.id)).toEqual(toldBy(without, made.id));
    }
    expect(asked).toBeGreaterThan(0);
  });

  test('chosen anew, what does not stand is refused as before', () => {
    const stored = must(town, { kind: EDIT_RUMOURS, rumours: { edits: {}, added: [{ id: 'rumour.own.a3', words: 'The well was dug twice.', place: town.institutions[0].name }] } });
    const with_ = (/** @type {any} */ more) => save(stored, { edits: {}, added: [{ id: 'rumour.own.a3', words: 'The well was dug twice.', ...more }] }).code;
    expect(with_({ place: 'No Such House' })).toBe('unknown_house');
    expect(with_({ people: { person: 'npc_nobody' } })).toBe('unknown_person');
  });
});
