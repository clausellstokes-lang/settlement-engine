/**
 * ADD A PERSON through the one door (TOWN PEOPLE 1, unit P1): src/domain/townEdit/addPerson.js.
 * T1 (R1) and T8 on the fourteen towns (every size): nothing changes that the delta does not list.
 * T2: the input is never changed and the same change gives the same town. T5: a new person's id is never one the town
 * has used. T6: no hide and no maker's word is written. T7: the change cannot set how a person looks, talks or fidgets.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

vi.mock('../../../src/lib/civility.js', async (load) => {
  const real = await load();
  return { ...real, checkCivility: (t) => (String(t).includes('REFUSED-WORD') ? { blocked: true, version: 'test' } : real.checkCivility(t)) };
});

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { addablePersonRoles, TYPED_NAME_MAX } = await import('../../../src/domain/townEdit/addPerson.js');
const { isPoolName } = await import('../../../src/domain/townEdit/typedWords.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { applyDrawnAdd } = await import('./drawnAdd.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { MANNERISMS, SPEECH_PATTERNS } = await import('../../../src/data/npcData.js');
const { settleTitleLines, titleLinesFor } = await import('../../../src/generators/people/poolMap.js');
const { birthFactsOf } = await import('../../../src/domain/facts/factsOf.js');
const { resolveGenerationContentProfile } = await import('../../../src/domain/generationContentProfile.js');
const { resolveGenerationWorldLaw } = await import('../../../src/generators/generationContext.js');
const { RUNG_KEYS, rungBandsForTier } = await import('../../../src/domain/density/densityRungs.js');
const { heldCardLine } = await import('../../../src/data/people/personMention.js');

let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

/** Is every presentation line the title admits in this town held? (each row settled alone: kept as is, it is admitted) */
function titleLinesSpent(s, title, held) {
  const lines = titleLinesFor(title);
  if (!lines) return false;
  const worldLaw = resolveGenerationWorldLaw(null, s.config || {});
  const town = { facts: birthFactsOf({ institutions: s.institutions, config: s.config || {}, tier: s.tier }, worldLaw), boundaries: resolveGenerationContentProfile(s.config || {}).boundaries, held: new Set() };
  const admitted = lines.presentations.filter((row) => settleTitleLines({ presentation: { ...row } }, title, town).presentation.impression === row.impression);
  return admitted.every((row) => held.has(row.behaviour));
}
const faced = (s) => s.institutions.find((i) => s.npcs.some((n) => n.institution?.kind === 'house' && n.institution.key === i.name));

describe('town editor: add a person', () => {
  test('T1, T8: on every town, adding a person with an institution and one with none changes only what the delta lists', () => {
    for (const town of towns) {
      const s = town.settlement;
      const house = faced(s);
      const face = s.npcs.find((n) => n.institution?.key === house.name).institution.title;
      for (const change of [
        { kind: 'add-person', role: face, institution: house.name },
        { kind: 'add-person', role: 'the fishmonger', institution: null, name: 'Hilde Brook' },
      ]) {
        const result = applyDrawnAdd(frozenSave(s), change); // MOVED (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, (PB)): the door's add is blank; the drawn birth (an institution's face) holds this case, drawnAdd.js
        expect(result.ok, `${town.label}: ${result.code}`).toBe(true);
        expect(unlistedDifferences(s, result.town.settlement, result.delta), town.label).toEqual([]);
        const added = result.delta.filter((l) => l.op === 'add' && l.thing.kind === 'person');
        expect(added).toHaveLength(1);
        const card = result.town.settlement.npcs.find((n) => n.id === added[0].thing.id);
        expect(card.goal?.short, town.label).toBeTruthy();
        expect(card.plotHooks).toHaveLength(1);
        // its one tie, with it as the source
        expect(result.town.settlement.relationships.filter((t) => t.from === card.id)).toHaveLength(1);
        // none of its lines is one another person of the town already holds
        const others = s.npcs;
        // a tell or speech repeats only where the town already holds every line of its pool (as the forge does)
        // (TOWN PEOPLE 3) read in the HELD form (personMention.js :: heldCardLine): a printed line is bound to its person
        // ("himself"), the pool's is not, so a printed comparison misses a repeat and counts a spent pool as unspent
        const tells = new Set(others.map((n) => heldCardLine(n.personality?.tell)));
        const speech = new Set(others.map((n) => heldCardLine(n.personality?.speech)));
        if (MANNERISMS.some((l) => !tells.has(heldCardLine(l)))) expect(tells.has(heldCardLine(card.personality.tell)), town.label).toBe(false);
        if (SPEECH_PATTERNS.some((l) => !speech.has(heldCardLine(l)))) expect(speech.has(heldCardLine(card.personality.speech)), town.label).toBe(false);
        expectAbsentWithAnchor(others.map((n) => n.plotHooks?.[0]), card.plotHooks[0], others.find((n) => n.plotHooks?.[0])?.plotHooks[0], town.label);
        if (card.secret) expectAbsentWithAnchor(others.map((n) => n.secret?.what), card.secret.what, others.find((n) => n.secret?.what)?.secret.what, town.label);
        expectAbsentWithAnchor(others.map((n) => n.goal?.short), card.goal.short, others.find((n) => n.goal?.short)?.goal.short, town.label);
        expectAbsentWithAnchor(others.map((n) => n.name), card.name, others[0].name, town.label);
        // 5c (the chair, 21:36 UTC): the "How they deal" line too, through the title's settle step
        // (a repeat only where every line the title's declarations admit in this town is already held, as the forge repeats)
        const held = new Set(others.map((n) => n.presentation?.behaviour));
        if (card.presentation?.behaviour && !titleLinesSpent(s, card.title, held)) expectAbsentWithAnchor([...held], card.presentation.behaviour, [...held][0], town.label);
      }
    }
  });

  test('T2: a deep-frozen town is never changed, and the same change gives the same town twice', () => {
    const s = towns[4].settlement;
    const save = frozenSave(s);
    const before = JSON.stringify(save);
    const change = { kind: 'add-person', role: 'the fishmonger', institution: null };
    const one = applyTownChange(save, change);
    const two = applyTownChange(save, change);
    expect(JSON.stringify(save)).toBe(before);
    expect(JSON.stringify(two)).toBe(JSON.stringify(one));
  });

  test('T5: an added person takes a new id from the counter, never one the town has used, even after a removal', () => {
    const s = towns[2].settlement;
    const first = applyTownChange(frozenSave(s), { kind: 'add-person', role: 'the fishmonger', institution: null });
    const id1 = first.delta[0].thing.id;
    expect(id1).toBe('npc_added_1');
    expectAbsentWithAnchor(s.npcs.map((n) => n.id), id1, s.npcs[0].id);
    // the person taken out again by hand: the counter is kept, so the next one never takes that id
    const without = structuredClone(first.town.settlement);
    without.npcs = without.npcs.filter((n) => n.id !== id1);
    without.relationships = without.relationships.filter((t) => t.from !== id1 && t.to !== id1);
    const second = applyTownChange(frozenSave(without), { kind: 'add-person', role: 'the fishmonger', institution: null });
    expect(second.delta[0].thing.id).toBe('npc_added_2');
    // an id already on the roster is stepped over
    const squat = structuredClone(s);
    squat.npcs.push({ ...squat.npcs[0], id: 'npc_added_1', name: 'Squatter' });
    expect(applyTownChange(frozenSave(squat), { kind: 'add-person', role: 'the fishmonger', institution: null }).delta[0].thing.id).toBe('npc_added_2');
  });

  test('T6: the maker\'s hides and words are not written: the parts that hold them are the same after', () => {
    const s = structuredClone(towns[3].settlement);
    s._userEdits = { npc: { 0: { secret: { value: 'maker words' } } } };
    const result = applyTownChange(frozenSave(s), { kind: 'add-person', role: 'the fishmonger', institution: null });
    expect(result.town.settlement._userEdits).toEqual(s._userEdits);
    expect(result.town.settlement.userCanon).toEqual(s.userCanon);
    expect(result.delta.map((l) => l.thing.kind)).toContain('person');
    expect(result.delta.map((l) => l.thing.name).filter(Boolean)).not.toContain('_userEdits'); // anchored: the same delta lines are found to add a person on the line above
  });

  test('T7: a change that carries looks, a tell or speech sets none of them; the simulator draws its own', () => {
    const s = towns[5].settlement;
    const plain = applyDrawnAdd(frozenSave(s), { kind: 'add-person', role: 'the fishmonger', institution: null }); // MOVED (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, (PB)): the door's add is blank; the drawn birth (an institution's face) holds this case, drawnAdd.js
    const pushed = applyDrawnAdd(frozenSave(s), {
      kind: 'add-person', role: 'the fishmonger', institution: null,
      physical: { age: 'MAKER AGE' }, personality: { tell: 'MAKER TELL', speech: 'MAKER SPEECH' }, tell: 'MAKER TELL', speech: 'MAKER SPEECH',
    });
    expectAbsentWithAnchor(JSON.stringify(pushed.town.settlement), 'MAKER', '"npcs"');
    expect(pushed.town.settlement.npcs.at(-1)).toEqual(plain.town.settlement.npcs.at(-1));
  });

  // (PB), the twenty-third chair's ruling of 17:05 UTC on 2026-12-19 (passed at 17:25 UTC): A PERSON THE MAKER ADDS BY HAND STARTS
  // WITH ONLY WHAT THE MAKER GIVES. The door's add draws no trait of its own; the newcomer carries its name, its role and title,
  // the role's category, its institution, and the memberships and rank the institution gives, and no other key.
  test('(PB) blank: on every town, with an institution and with none, the newcomer carries only what the maker gave and what the institution gives; nothing unlisted changes', () => {
    const BLANK_KEYS = ['category', 'id', 'importance', 'institution', 'memberships', 'name', 'role', 'title'];
    for (const town of towns) {
      const s = town.settlement;
      const house = faced(s);
      const face = s.npcs.find((n) => n.institution?.key === house.name).institution.title;
      for (const change of [
        { kind: 'add-person', role: face, institution: house.name },
        { kind: 'add-person', role: 'the fishmonger', institution: null, name: 'Hilde Brook' },
        { kind: 'add-person', role: 'the fishmonger', institution: null, physical: { age: 'MAKER AGE' }, personality: { tell: 'MAKER TELL' }, tell: 'MAKER TELL', speech: 'MAKER SPEECH' },
      ]) {
        const result = applyTownChange(frozenSave(s), change);
        expect(result.ok, `${town.label}: ${result.code}`).toBe(true);
        expect(unlistedDifferences(s, result.town.settlement, result.delta), town.label).toEqual([]);
        expectAbsentWithAnchor(JSON.stringify(result.town.settlement), 'MAKER', '"npcs"', town.label);
        const added = result.delta.filter((l) => l.op === 'add');
        expect(added, town.label).toEqual([{ op: 'add', thing: { kind: 'person', id: added[0].thing.id }, cause: 'added' }]);
        const card = result.town.settlement.npcs.find((n) => n.id === added[0].thing.id);
        expect(Object.keys(card).sort(), town.label).toEqual(BLANK_KEYS);
        expect(card.role).toBe(change.role);
        expect(card.title).toBe(change.role);
        expect(card.institution?.key ?? null).toBe(change.institution);
        expect(result.town.settlement.relationships).toEqual(s.relationships);
        if (change.name) expect(card.name).toBe(change.name);
        expectAbsentWithAnchor(s.npcs.map((n) => n.name), card.name, s.npcs[0].name, town.label);
      }
    }
  });

  test('(PB) blank: a name not typed is one of the town\'s names, none another person carries; the same change gives the same name', () => {
    const s = towns[6].settlement;
    const change = { kind: 'add-person', role: 'the fishmonger', institution: null };
    const one = applyTownChange(frozenSave(s), change);
    const two = applyTownChange(frozenSave(s), change);
    const name = one.town.settlement.npcs.at(-1).name;
    // RE-AIMED (NAMES 3, unit (c)): the town's names are those the rules of a name's making give (typedWords.js :: isPoolName),
    // no longer a given name with a family name alone; the pin was the old pool's shape, /^\S+ \S+$/
    // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the twenty-fifth chair, 23:04 UTC): the rule asked, no list built
    expect(isPoolName(s, {}, name)).toBe(true);
    expect(two.town.settlement.npcs.at(-1).name).toBe(name);
    expectAbsentWithAnchor(s.npcs.map((n) => n.name), name, s.npcs[0].name);
  });

  test('refusals: an unknown role or institution, a name the guard refuses, a typed name the town carries', () => {
    const s = towns[6].settlement;
    const save = frozenSave(s);
    expect(applyTownChange(save, { kind: 'add-person', role: 'the emperor of nowhere', institution: null }).code).toBe('unknown_role');
    expect(applyTownChange(save, { kind: 'add-person', role: 'the fishmonger', institution: 'No Such House' }).code).toBe('unknown_institution');
    expect(applyTownChange(save, { kind: 'add-person', role: 'the fishmonger', institution: null, name: 'Ada REFUSED-WORD' }).code).toBe('name_refused');
    expect(applyTownChange(save, { kind: 'add-person', role: 'the fishmonger', institution: null, name: s.npcs[0].name }).code).toBe('name_taken');
    expect(applyTownChange(frozenSave(s, { phase: 'canon' }), { kind: 'add-person', role: 'the fishmonger', institution: null }).code).toBe('canon_locked');
    expect(addablePersonRoles()).toContain('the fishmonger');
  });

  test('A4: a typed name is trimmed and its spaces folded, 1 to TYPED_NAME_MAX characters; a line break or control character is refused; empty is no name', () => {
    const s = towns[6].settlement;
    const save = frozenSave(s);
    const add = (name) => applyTownChange(save, { kind: 'add-person', role: 'the fishmonger', institution: null, name });
    const folded = add('   Hilde    Brook  ');
    expect(folded.town.settlement.npcs.at(-1).name).toBe('Hilde Brook');
    expect(add('x'.repeat(TYPED_NAME_MAX)).ok).toBe(true);
    expect(add('x'.repeat(TYPED_NAME_MAX + 1))).toEqual({ ok: false, code: 'name_too_long', detail: TYPED_NAME_MAX });
    expect(add('Hilde\nBrook').code).toBe('bad_name');
    expect(add('Hilde\u0007Brook').code).toBe('bad_name');
    const drawn = applyTownChange(save, { kind: 'add-person', role: 'the fishmonger', institution: null });
    expect(add('    ').town.settlement.npcs.at(-1)).toEqual(drawn.town.settlement.npcs.at(-1));
    expect(TYPED_NAME_MAX).toBe(60);
  });

  test('A4 held as worded: a character that does not show (the format class) is refused, alone or inside a name', () => {
    const s = towns[6].settlement;
    const save = frozenSave(s);
    const add = (name) => applyTownChange(save, { kind: 'add-person', role: 'the fishmonger', institution: null, name });
    for (const name of ['Hil\u200Bde Brook', 'Hilde\u200EBrook', '\u2066Hilde\u2069', '\u200B\u200C\u200D', '\uFEFFHilde', '\u00ADHilde']) {
      expect(add(name), JSON.stringify(name)).toEqual({ ok: false, code: 'bad_name' });
    }
    expect(add('Hilde Brook').ok).toBe(true);
  });

  test('A3: the newcomer takes the rank after the last where the forge ranks every member of the power (three at most), and the importance band of its best rank', () => {
    let ranked = 0;
    let unranked = 0;
    for (const town of towns) {
      const s = town.settlement;
      const faced = s.institutions.filter((i) => s.npcs.some((n) => n.institution?.kind === 'house' && n.institution.key === i.name)).slice(0, 6);
      for (const house of faced) {
        const role = s.npcs.find((n) => n.institution?.key === house.name).institution.title;
        const result = applyTownChange(frozenSave(s), { kind: 'add-person', role, institution: house.name });
        expect(result.ok, `${town.label} ${house.name}: ${result.code}`).toBe(true);
        expect(unlistedDifferences(s, result.town.settlement, result.delta), town.label).toEqual([]);
        const card = result.town.settlement.npcs.find((n) => n.id === result.delta[0].thing.id);
        for (const m of card.memberships) {
          const ranks = s.npcs.flatMap((p) => (p.memberships || []).filter((x) => x.power === m.power).map((x) => x.rank));
          const every = ranks.every((r) => Number.isInteger(r)) && ranks.length < 3;
          const expected = every ? (ranks.length ? Math.max(...ranks) + 1 : 1) : null;
          expect(m.rank, `${town.label} ${house.name} in ${m.power}`).toBe(expected);
          if (expected === null) unranked += 1; else ranked += 1;
        }
        const best = card.memberships.reduce((acc, m) => (Number.isInteger(m.rank) && (acc === null || m.rank < acc) ? m.rank : acc), null);
        expect(card.importance).toBe(best === null ? 'minor' : rungBandsForTier(s.tier)[RUNG_KEYS[best - 1]]);
      }
      const loose = applyTownChange(frozenSave(s), { kind: 'add-person', role: 'the fishmonger', institution: null });
      expect(loose.town.settlement.npcs.find((n) => n.id === loose.delta[0].thing.id).importance).toBe('minor');
    }
    expect(ranked, 'some newcomer is ranked').toBeGreaterThan(0);
    expect(unranked, 'some newcomer is not').toBeGreaterThan(0);
  }, 120_000);
});
