/**
 * tests/domain/rumors/rumourEdits.test.js: THE MAKER'S CHOICES ON THE TOWN'S RUMOURS (RUMOURS EDIT 1, unit (1); the owner's words of
 * about 21:07 UTC on 2026-12-21: "add the quill to the rumors page as well so DMs can edit content or choose from the pool and which
 * NPCs are included"). One step through the one door, `edit-rumours`, stores the page's choices under the record's `dmNotes.rumours`
 * (the chair's ruling of 2026-12-21): a rumour's words, its line, the people it names, where it is heard, an added rumour, the maker's
 * truth; laid over the made set at view time; the made set itself unchanged; a rumour whose chosen person has left the town goes
 * back to the one the town made.
 */
import { describe, expect, test, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { townRumorsOf, rumorFactsOf, deadWrongDrawOf } from '../../../src/domain/rumors/townRumors.js';
import { townRumorWordsOf, rumorFrameOf, rumorLiftable, rumourNamesOf } from '../../../src/domain/rumors/rumorWords.js';
import { whisperGroundOf } from '../../../src/domain/rumors/whisper.js';
import { RUMOR_LINES } from '../../../src/data/rumors/rumorLines.js';
import { EDIT_RUMOURS, rumourEditsOf, OWN_RUMOUR_PREFIX } from '../../../src/domain/rumors/rumourEdits.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

/** @type {any} */ let town;
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} });
}, 180_000);

const ROW = (/** @type {any} */ s) => ({ id: 'r1', name: s.name, settlement: s });
const edit = (/** @type {any} */ s, /** @type {any} */ rumours) => applyTownChange(ROW(s), { kind: EDIT_RUMOURS, rumours });
const wordsOf = (/** @type {any} */ s, /** @type {string} */ id) => townRumorWordsOf(s).find((w) => w.id === id);
const nameOf = (/** @type {any} */ s, /** @type {string} */ id) => String(s.npcs.find((n) => n.id === id)?.name || '');
/** Two people the set may name: one who holds a secret, one who holds none. */
const peopleOf = (/** @type {any} */ s) => {
  const ids = [...rumorFactsOf(s).people.keys()];
  const people = rumorFactsOf(s).people;
  return { kept: ids.find((id) => people.get(id)?.secret), clear: ids.find((id) => !people.get(id)?.secret), all: ids };
};

describe('edit-rumours, through the one door', () => {
  test('the maker\'s words on a made rumour: stored under dmNotes.rumours, laid over at view time, the made set unchanged', () => {
    const made = townRumorsOf(town);
    expect(made.length).toBeGreaterThan(2);
    const id = made[0].id;
    const out = /** @type {any} */ (edit(town, { edits: { [id]: { words: 'The miller waters the flour.', truth: 'He does not; his rival says so.' } } }));
    expect(out.ok).toBe(true);
    const next = out.town.settlement;
    // THE MAKER'S SIGNATURE (2026-12-26): a text the maker typed is named as theirs beside it
    expect(next.dmNotes.rumours.edits[id]).toEqual({ words: 'The miller waters the flour.', truth: 'He does not; his rival says so.', typed: ['words', 'truth'] });
    expect(wordsOf(next, id)?.telling).toBe('The miller waters the flour.');
    expect(wordsOf(next, id)?.so).toBe('He does not; his rival says so.');
    expect(JSON.stringify(townRumorsOf(next))).toBe(JSON.stringify(made));
    expect(townRumorWordsOf(next).map((w) => w.id)).toEqual(townRumorWordsOf(town).map((w) => w.id));
    expect(town.dmNotes).toBeUndefined();
  });

  test('the die: another line of the same rumour\'s pool, its names as the town tells them', () => {
    const r = townRumorsOf(town)[0];
    const frame = /** @type {any} */ (rumorFrameOf(town, r));
    const lines = RUMOR_LINES[frame.pool];
    const before = /** @type {any} */ (wordsOf(town, r.id)).telling;
    const at = lines.findIndex((_, i) => {
      const s = /** @type {any} */ (edit(town, { edits: { [r.id]: { line: i } } })).town.settlement;
      return wordsOf(s, r.id)?.telling !== before;
    });
    expect(at).toBeGreaterThanOrEqual(0);
    const s = /** @type {any} */ (edit(town, { edits: { [r.id]: { line: at } } })).town.settlement;
    const told = /** @type {any} */ (wordsOf(s, r.id)).telling;
    const shape = new RegExp(`^${lines[at].text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{[^}]*\}/g, '.+')}$`, 'i');
    expect(told).toMatch(shape);
    expect(/** @type {any} */ (wordsOf(s, r.id)).so).toBe(/** @type {any} */ (wordsOf(town, r.id)).so);
  });

  test('a made rumour deleted (REMOVING 1): told on no page and liftable nowhere, its own edit gone with it, the made set unchanged; only a rumour the town makes', () => {
    const [r, other] = townRumorsOf(town);
    expect(townRumorWordsOf(town).some((w) => w.id === r.id)).toBe(true);
    const s = /** @type {any} */ (edit(town, { edits: { [r.id]: { words: 'Gone.' }, [other.id]: { words: 'Kept.' } }, removed: [r.id] })).town.settlement;
    // THE MAKER'S SIGNATURE (2026-12-26): a text the maker typed is named as theirs beside it
    expect(s.dmNotes.rumours).toEqual({ edits: { [other.id]: { words: 'Kept.', typed: ['words'] } }, added: [], removed: [r.id] });
    expect(townRumorWordsOf(s).map((w) => w.id)).toEqual(townRumorWordsOf(town).map((w) => w.id).filter((id) => id !== r.id));
    expect(rumorLiftable(s, r.id)).toBe(false);
    expect(JSON.stringify(townRumorsOf(s))).toBe(JSON.stringify(townRumorsOf(town)));
    // nobody whispers it; the reader's copy holds nothing of the listing
    expect(s.npcs.length).toBeGreaterThan(0);
    expect(s.npcs.map((n) => whisperGroundOf(s, n)?.rumor)).not.toContain(r.id); // anchored: one entry per townsperson, the roster found non-empty above; no whisper at all is a pass
    expectAbsentWithAnchor(JSON.stringify(toPublicSafe(s)), '"removed"', '"npcs"');
    // a record without the list reads as it did, and a list of nothing is not written
    expect(rumourEditsOf(town)).toEqual({ edits: {}, added: [] });
    expect(/** @type {any} */ (edit(s, { edits: {}, added: [], removed: [] })).town.settlement.dmNotes.rumours).toEqual({ edits: {}, added: [] });
    expect([edit(town, { removed: ['rumor.none'] }).ok, edit(town, { removed: [r.id, r.id] }).ok]).toEqual([false, false]);
  });

  test('where it is heard: one of the houses the town holds, by its name', () => {
    const r = townRumorsOf(town)[0];
    const house = town.institutions.find((/** @type {any} */ i) => i?.name && /inn|tavern|market/i.test(String(i.name))) || town.institutions[0];
    const s = /** @type {any} */ (edit(town, { edits: { [r.id]: { place: house.name } } })).town.settlement;
    expect(/** @type {any} */ (wordsOf(s, r.id)).heard).not.toBe(/** @type {any} */ (wordsOf(town, r.id)).heard);
    expect(/** @type {any} */ (edit(town, { edits: { [r.id]: { place: 'No Such House Here' } } })).code).toBe('unknown_house');
  });

  test('an added rumour from the pool: the people chosen, its truth read from the record for them', async () => {
    // RE-AIMED 2026-12-22 (the grid's law): rr-germanic-town-5 makes no cold-tie rumour now; the family's first town that does
    // RE-AIMED 2026-12-23 (the forge's figures set for the opening): rr-germanic-town-0 makes none now either; the lowest that does is -7
    const { generateSettlementPipeline } = await import('../../../src/generators/generateSettlementPipeline.js');
    const { birthConfig } = await import('../../../src/domain/density/densityCreateBoundary.js');
    const tiedTown = /** @type {any} */ (generateSettlementPipeline(birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-7', customContent: {} }));
    const tied = /** @type {any} */ (townRumorsOf(tiedTown).find((r) => r.matter === 'cold-tie'));
    expect(tied).toBeTruthy();
    const rival = (/** @type {string} */ a, /** @type {string} */ b) => tiedTown.relationships.some((/** @type {any} */ t) => [t.from, t.to].includes(a) && [t.from, t.to].includes(b));
    const loose = peopleOf(tiedTown).all.find((id) => id !== tied.person && !rival(tied.person, id));
    const add = (/** @type {string} */ other) => /** @type {any} */ (edit(tiedTown, { added: [{ id: `${OWN_RUMOUR_PREFIX}1`, pool: 'tell.cold-tie', line: 0, people: { person: tied.person, other } }] })).town.settlement;
    const w1 = /** @type {any} */ (wordsOf(add(tied.other), `${OWN_RUMOUR_PREFIX}1`));
    expect(w1.telling).toContain(nameOf(tiedTown, tied.person).split(' ')[0]);
    // SET TO THE NEW TRUTH 2026-12-25: the pair is one of rivals, and a rumour of bad blood is read beside what their tie says
    expect(tiedTown.relationships.find((/** @type {any} */ t) => t.id === tied.tie).archetypeKey).toBe('peer_rivalry');
    expect(w1.kind).toBe('Half right');
    expect(w1.so).toMatch(/ are rivals\.$/);
    const foes = { ...add(tied.other), relationships: tiedTown.relationships.map((/** @type {any} */ t) => (t.id === tied.tie ? { ...t, type: 'enemy', archetypeKey: 'bitter_history' } : t)) };
    expect([wordsOf(foes, `${OWN_RUMOUR_PREFIX}1`)?.kind, wordsOf(foes, `${OWN_RUMOUR_PREFIX}1`)?.so]).toEqual(['True', expect.stringMatching(/ are at odds\.$/)]);
    const w2 = /** @type {any} */ (wordsOf(add(/** @type {string} */ (loose)), `${OWN_RUMOUR_PREFIX}1`));
    expect(w2.kind).toBe('False');
    expect(w2.so).toMatch(/ are not at odds\.$/);
  });

  test('an added rumour in the maker\'s own words, with the maker\'s truth', () => {
    const s = /** @type {any} */ (edit(town, { added: [{ id: `${OWN_RUMOUR_PREFIX}1`, words: 'A wolf was seen at the ford.', truth: 'A dog, in truth.' }] })).town.settlement;
    const w = /** @type {any} */ (wordsOf(s, `${OWN_RUMOUR_PREFIX}1`));
    expect(w.telling).toBe('A wolf was seen at the ford.');
    expect(w.so).toBe('A dog, in truth.');
    expect(townRumorsOf(s).some((r) => r.id === `${OWN_RUMOUR_PREFIX}1`)).toBe(false);
  });

  test('a rumour whose chosen person has left the town goes back to the one the town made', () => {
    const r = townRumorsOf(town).find((x) => x.person || x.target);
    expect(r).toBeTruthy();
    const { all } = peopleOf(town);
    const slot = /** @type {any} */ (r).target ? 'target' : 'person';
    const pick = all.find((id) => id !== (/** @type {any} */ (r)[slot]) && id !== (/** @type {any} */ (r)).wrong);
    const frame = /** @type {any} */ (rumorFrameOf(town, /** @type {any} */ (r)));
    const lineSlots = new Set(RUMOR_LINES[frame.pool].flatMap((l) => [...l.text.matchAll(/\{([^}]*)\}/g)].map((m) => m[1])));
    const useSlot = lineSlots.has('target') ? 'target' : 'person';
    const s = /** @type {any} */ (edit(town, { edits: { [/** @type {any} */ (r).id]: { people: { [useSlot]: pick } } } })).town.settlement;
    expect(/** @type {any} */ (wordsOf(s, /** @type {any} */ (r).id)).telling).not.toBe(/** @type {any} */ (wordsOf(town, /** @type {any} */ (r).id)).telling);
    const gone = { ...s, npcs: s.npcs.map((/** @type {any} */ n) => (n.id === pick ? { ...n, status: 'dead' } : n)) };
    const made = { ...town, npcs: gone.npcs };
    expect(/** @type {any} */ (wordsOf(gone, /** @type {any} */ (r).id))?.telling).toBe(/** @type {any} */ (wordsOf(made, /** @type {any} */ (r).id))?.telling);
  });

  test('refusals: a rumour, a person, a line or a pool it does not know; words with a line break; nothing written', () => {
    const r = /** @type {any} */ (townRumorsOf(town).find((x) => x.matter === 'debt'));
    expect(/** @type {any} */ (edit(town, { edits: { 'rumor.999.nope': { words: 'x' } } })).code).toBe('unknown_rumour');
    expect(/** @type {any} */ (edit(town, { edits: { [r.id]: { people: { person: 'npc-nobody' } } } })).code).toBe('unknown_person');
    expect(/** @type {any} */ (edit(town, { edits: { [r.id]: { line: 99 } } })).code).toBe('bad_line');
    expect(/** @type {any} */ (edit(town, { added: [{ id: `${OWN_RUMOUR_PREFIX}1`, pool: 'true.crime.theft', line: 0 }] })).code).toBe('bad_pool');
    expect(/** @type {any} */ (edit(town, { edits: { [r.id]: { words: 'one\ntwo' } } })).code).toBe('bad_words');
    expect(/** @type {any} */ (edit(town, 'nothing')).ok).toBe(false);
    expect(town.dmNotes).toBeUndefined();
  });

  // THE PEOPLE BESIDE THE MAKER'S OWN WORDS (the chair's order of 2026-12-21, with F3 of READER 4): they change no word of the telling,
  // they set the card line of the DM's truth, they may be left empty, and they are what the rumour names on the share's page
  // RE-AIMED (the twenty-fifth chair, 2026-12-22, on the owner's words of about 14:20 UTC, "#" in place of every long list of names): the page has no list
  // of people beside the words any more, so words with no people stored beside them say themselves whom the rumour names (was: whom the settlement's own
  // rumour named, whatever the maker had written); people an earlier Save stored beside them stay as they were chosen
  test('the maker\'s own words: whom they name is read from them, in their order, and none may be named; people stored beside them stay as chosen, the telling unchanged', () => {
    const r = /** @type {any} */ (townRumorsOf(town).find((x) => x.matter === 'debt'));
    const [p, q] = peopleOf(town).all.filter((id) => ![r.person, r.other, r.target, r.wrong].includes(id));
    const told = (/** @type {any} */ choice) => /** @type {any} */ (edit(town, { edits: { [r.id]: { words: 'The miller owes the moon.', ...choice } } })).town.settlement;
    const own = told({});
    expect([wordsOf(own, r.id)?.telling, wordsOf(own, r.id)?.card, rumourNamesOf(own, r.id)?.people]).toEqual(['The miller owes the moon.', { tab: '', name: '' }, []]);
    const named = told({ words: `${nameOf(town, q)} owes ${nameOf(town, p)}, and ${nameOf(town, q)} knows it.` });
    expect(rumourNamesOf(named, r.id)?.people).toEqual([q, p]);
    expect(wordsOf(named, r.id)?.card).toEqual({ tab: 'NPCs', name: `${nameOf(town, q)}, ${nameOf(town, p)}` });
    const [given, ...rest] = nameOf(town, p).split(' ');
    expect(rest.length, 'NOT VACUOUS: a name of two words').toBeGreaterThan(0);
    expect(rumourNamesOf(told({ words: `${given} owes the moon.` }), r.id)?.people, 'a name is read whole').toEqual([]);
    const chosen = told({ people: { person: p, other: q } });
    expect(wordsOf(chosen, r.id)?.telling).toBe('The miller owes the moon.');
    expect(rumourNamesOf(chosen, r.id)?.people).toEqual([p, q]);
    expect(wordsOf(chosen, r.id)?.card).toEqual({ tab: 'NPCs', name: `${nameOf(town, p)}, ${nameOf(town, q)}` });
    const none = told({ people: { person: '', other: '' } });
    expect(wordsOf(none, r.id)?.telling).toBe('The miller owes the moon.');
    expect(wordsOf(none, r.id)?.card).toEqual({ tab: '', name: '' });
    expect(rumourNamesOf(none, r.id)?.people).toEqual([]);
    // an added rumour in the maker's own words, the same
    const id = `${OWN_RUMOUR_PREFIX}1`;
    const add = (/** @type {any} */ people) => /** @type {any} */ (edit(town, { added: [{ id, words: 'A wolf at the ford.', ...(people ? { people } : {}) }] })).town.settlement;
    expect([wordsOf(add(null), id)?.card, rumourNamesOf(add(null), id)?.people]).toEqual([{ tab: '', name: '' }, []]);
    expect([wordsOf(add({ person: p }), id)?.card, rumourNamesOf(add({ person: p }), id)?.people]).toEqual([{ tab: 'NPCs', name: nameOf(town, p) }, [p]]);
    // no words, no empty place: a line of the pool names someone in each
    expect(/** @type {any} */ (edit(town, { edits: { [r.id]: { people: { person: '' } } } })).ok).toBe(false);
  });

  test('an added rumour is liftable where it is told and every person chosen may be named, its words the maker\'s or the pool\'s; else not', () => {
    const id = `${OWN_RUMOUR_PREFIX}1`;
    const may = deadWrongDrawOf(town);
    const barred = /** @type {string} */ (peopleOf(town).all.find((x) => !may.includes(x)));
    expect(barred).toBeTruthy();
    const lift = (/** @type {any} */ a) => rumorLiftable(/** @type {any} */ (edit(town, { added: [{ id, ...a }] })).town.settlement, id);
    expect(lift({ words: 'A wolf at the ford.' })).toBe(true);
    expect(lift({ words: 'A wolf at the ford.', people: { person: may[0] } })).toBe(true);
    expect(lift({ words: 'A wolf at the ford.', people: { person: barred } })).toBe(false);
    expect(lift({ pool: 'tell.cold-tie', line: 0, people: { person: may[0], other: may[1] } })).toBe(true);
    expect(lift({ pool: 'tell.cold-tie', line: 0, people: { person: may[0], other: barred } })).toBe(false);
    expect(rumorLiftable(town, id)).toBe(false);
    const seedless = /** @type {any} */ (edit(town, { added: [{ id, words: 'A wolf at the ford.' }] })).town.settlement;
    for (const k of ['_seed', '_regenSeed']) delete seedless[k];
    expect(rumorLiftable({ ...seedless, _config: undefined, config: { ...seedless.config, seed: undefined, _seed: undefined } }, id)).toBe(false);
  });

  test('a stored overlay that is no overlay is read as none', () => {
    expect(rumourEditsOf({ dmNotes: 'a string' })).toEqual({ edits: {}, added: [] });
    expect(rumourEditsOf({ dmNotes: { rumours: { edits: [1], added: 'x' } } })).toEqual({ edits: {}, added: [] });
    const s = { ...town, dmNotes: { rumours: { edits: { [townRumorsOf(town)[0].id]: { line: 'nine' } } } } };
    expect(townRumorWordsOf(s).map((w) => w.telling)).toEqual(townRumorWordsOf(town).map((w) => w.telling));
  });

  test('the overlay rides under dmNotes, which a reader\'s copy drops (the default projection and the client\'s full mode)', () => {
    const r = townRumorsOf(town)[0];
    const s = /** @type {any} */ (edit(town, { edits: { [r.id]: { truth: 'ZQ-MAKERS-TRUTH' } } })).town.settlement;
    expectAbsentWithAnchor(JSON.stringify(toPublicSafe(s)), 'ZQ-MAKERS-TRUTH', '"npcs"');
    expectAbsentWithAnchor(JSON.stringify(toPublicSafe(s, { full: true })), 'ZQ-MAKERS-TRUTH', '"npcs"');
  });
});
