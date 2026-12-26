/**
 * round2PersonsChanged.test.js: THE SAME AFTER A CHANGE (round 2 of 2026-12-25, docs/chair/2026-12-25/round-2/persons.md; the births stand in
 * round2Persons.test.js). More than sixty settlements, each changed through the one door as its maker would change it: a crisis laid or taken
 * away, another ruler, another government, the first person gone, a mill, a watch, a market or a tavern out, another size, another land, an
 * import off, a flaw or a temperament set.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { personAttributeOptions } from '../../../src/domain/townEdit/personAttribute.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { personOf } from '../../../src/components/new/tabs/peopleView.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { slipsOfPersons, wantsOfPersons } from '../../helpers/round2Persons.js';
import { bornAsTheButtonDoes } from '../../helpers/round2PersonsBirths.js';

const other = (/** @type {any[]} */ rows) => rows.filter((r) => !r.on).at(-1)?.id;
const house = (/** @type {RegExp} */ re) => (/** @type {any} */ s) => { const name = s.institutions.map((/** @type {any} */ i) => i.name).find((/** @type {string} */ n) => re.test(n)); return name && { kind: 'remove-institution', name }; };
/** @type {Record<string, (s: any) => any>} each a change as the change pages offer it, or nothing where the settlement has nothing to change */
const CHANGES = {
  'a famine laid': () => ({ kind: 'add-crisis', type: 'famine' }),
  'a war laid': () => ({ kind: 'add-crisis', type: 'wartime' }),
  'a split laid': () => ({ kind: 'add-crisis', type: 'politically_fractured' }),
  'the crisis taken away': (s) => { const type = [s.stress].flat().filter(Boolean)[0]?.type; return type && { kind: 'remove-crisis', type }; },
  'another ruler': (s) => { const power = other(rulerChoicesOf(s)); return power && { kind: 'choose-ruler', power }; },
  'another government': (s) => { const name = other(governmentChoicesOf(s)); return name && { kind: 'choose-government', name }; },
  'the first person gone': (s) => ({ kind: 'remove-person', id: s.npcs[0].id }),
  'the mill out': house(/\bmill/i),
  'the watch out': house(/watch|garrison|barracks|militia/i),
  'the market out': house(/market/i),
  'the tavern out': house(/tavern|\binn|brew/i),
  'another size': (s) => ({ kind: 'change-place', ...(s.tier === 'village' ? { size: 'town', population: 2200 } : { size: 'village', population: 380 }) }),
  'another land': () => ({ kind: 'change-place', terrain: 'riverside', route: 'river', resources: 'land' }),
  'an import off': (s) => { const first = (s.economicState?.primaryImports || [])[0]; const label = typeof first === 'string' ? first : first?.label || first?.name; return label && { kind: 'remove-import', label }; },
};
const BIRTHS = Object.freeze([['thorp', null], ['hamlet', null], ['village', null], ['town', null], ['city', null], ['town', 'politically_fractured'], ['city', 'wartime'], ['village', 'famine'], ['town', null]]);
/** @type {Array<{ change: string, record: any, born: any }>} */ const changed = [];
/** @type {Array<{ class: number, slip: string, of: string, change: string }>} */ const slips = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  BIRTHS.forEach(([size, crisis], i) => {
    const born = bornAsTheButtonDoes(`round-2-persons-changed-${i}`, String(size), crisis);
    for (const [change, ask] of Object.entries(CHANGES)) {
      const asked = ask(born);
      const made = asked ? applyTownChange({ id: 'save-1', settlement: born }, asked) : null;
      if (made?.ok) changed.push({ change, record: made.town.settlement, born });
    }
  });
  for (const { change, record } of changed) slips.push(...slipsOfPersons(record).map((x) => ({ ...x, change })));
}, 240000);

describe('after a change', () => {
  test('more than sixty changed settlements, and every change among them', () => {
    expect(changed.length).toBeGreaterThanOrEqual(60);
    expect(new Set(changed.map((c) => c.change))).toEqual(new Set(Object.keys(CHANGES)));
  });
  test('no two lines that cannot both be true, of any class of the list', () => {
    expect(slips.map(({ class: n, change, slip, of }) => `class ${n}: ${change}: ${slip}: ${of}`)).toEqual([]);
  });
  // set to the chair's word under class 9 (the reading of 2026-12-26, point 4): a want that stood before stays, and no change deals one
  test('class 9: no change gives one who is first in one power the hope to be heard in another', () => {
    const wantsOf = (/** @type {any} */ s) => s.npcs.flatMap((/** @type {any} */ c) => [c.goal?.short, c.goal?.long]);
    expect(changed.flatMap(({ change, record, born }) => { const before = new Set(wantsOf(printRecordOf(born, { audience: 'owner' }))); return wantsOfPersons(printRecordOf(record, { audience: 'owner' })).filter((want) => !before.has(want)).map((want) => `${change}: ${want}`); })).toEqual([]);
  });
  test('class 13: the editor offers no way of dealing that the page would refuse', () => {
    let offered = 0;
    for (const born of new Set(changed.map((c) => c.born))) {
      for (const card of born.npcs.slice(0, 12)) {
        const listed = /** @type {any} */ (personAttributeOptions(born, card.id, 'presentation'));
        for (const row of (listed.rows ?? []).slice(0, 4)) {
          const { impression, behaviour } = row;
          const page = printRecordOf({ ...born, npcs: born.npcs.map((/** @type {any} */ c) => (c.id === card.id ? { ...c, presentation: { ...c.presentation, ...row } } : c)) }, { audience: 'owner' });
          const said = page.npcs.find((/** @type {any} */ c) => c.id === card.id).presentation;
          offered += 1;
          expect(said.behaviour, `${card.personality.flaw}, ${card.personality.dominant}: ${impression}`).toBe(behaviour);
        }
      }
    }
    expect(offered).toBeGreaterThan(150);
  });
  test('class 7: a post is said once on the line of a card', () => {
    const twice = changed.flatMap(({ change, record }) => {
      const s = printRecordOf(record, { audience: 'owner' });
      return s.npcs.filter((/** @type {any} */ npc) => { const c = personOf(npc, { page: s, town: s, reader: false, placeNames: null, canAuthorNpc: false, editMode: false }); return !c.cardDoor && !!c.nativeRole && c.nativeRole.toLowerCase() === String(c.titled || npc.title).toLowerCase(); }).map((/** @type {any} */ npc) => `${change}: ${npc.title}`);
    });
    expect(twice).toEqual([]);
  });
  test('class 13: a trait that is set anew is held against the way of dealing, and what a maker typed stands', () => {
    const born = changed[0].record;
    const person = { ...born.npcs[0], institution: undefined, title: 'the carpenter', personality: { dominant: 'dependable', flaw: 'stubborn' }, presentation: { impression: 'x', disposition: 'transactional', behaviour: 'Takes the deal, then does as little as the deal allows.' } };
    const shown = (/** @type {any} */ card) => printRecordOf({ ...born, npcs: [card, ...born.npcs.slice(1)] }, { audience: 'owner' }).npcs[0].presentation.behaviour;
    expect(shown(person)).not.toBe(person.presentation.behaviour);
    expect(shown({ ...person, personality: { dominant: 'clever', flaw: 'lazy' } })).toBe(person.presentation.behaviour);
    const typed = { ...person, presentation: { ...person.presentation, behaviour: 'Usually misses the date, and sings.' } };
    expect(shown(typed)).toBe('Usually misses the date, and sings.');
  });
});
