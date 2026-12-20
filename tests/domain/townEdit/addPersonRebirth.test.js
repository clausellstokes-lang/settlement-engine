/**
 * ADD A PERSON, CHOICE 14's TWO BOUNDS (the chair's word of 23:58 UTC on 2026-12-18, point (2)): a newcomer whose
 * "How they deal" line another person prints is born again, up to eight tries, and
 *   (a) a re-birth never draws again what the maker gave: the typed name, the role, the institution;
 *   (b) where every try repeats a line, the add stands as built and is never refused, and its `left` lists the
 *       newcomer under `dealing_repeated`, with the newcomer's address.
 * The simulator's one birth (`generateSingleNPC`) is wrapped here to count the births and, where a case asks, to
 * hand every birth a line another person of the town already prints; the settle step that follows a birth is
 * passed by while a line is forced, so the forced line is the one the add sees.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

const births = { count: 0, /** @type {string|null} */ force: null, forceFirstOnly: false };

vi.mock('../../../src/generators/npcGenerator.js', async (load) => {
  const real = /** @type {any} */ (await load());
  return {
    ...real,
    generateSingleNPC: (/** @type {any[]} */ ...args) => {
      births.count += 1;
      const card = real.generateSingleNPC(...args);
      if (births.force && (!births.forceFirstOnly || births.count === 1)) card.presentation = { ...(card.presentation || {}), behaviour: births.force };
      return card;
    },
  };
});
vi.mock('../../../src/generators/people/poolMap.js', async (load) => {
  const real = /** @type {any} */ (await load());
  return {
    ...real,
    settleTitleLines: (/** @type {any[]} */ ...args) => {
      if (births.force && (!births.forceFirstOnly || births.count === 1)) return args[0];
      return real.settleTitleLines(...args);
    },
  };
});

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { titleForHolder } = await import('../../../src/data/holderTitleForms.js');
const { heldCardLine } = await import('../../../src/data/people/personMention.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { TOWN_SPECS, frozenSave } = await import('./townEditTowns.js');
const { applyDrawnAdd } = await import('./drawnAdd.js');
const { generateSettlementPipeline } = await import('../../../src/generators/generateSettlementPipeline.js');

/** @type {any} */
let s;
/** @type {any} */
let house;
/** @type {string} */
let face;
/** @type {string} */
let heldLine;
beforeAll(() => {
  const spec = TOWN_SPECS[2];
  s = generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {} });
  house = s.institutions.find((/** @type {any} */ i) => s.npcs.some((/** @type {any} */ n) => n.institution?.kind === 'house' && n.institution.key === i.name));
  face = s.npcs.find((/** @type {any} */ n) => n.institution?.key === house.name).institution.title;
  heldLine = s.npcs.map((/** @type {any} */ n) => n.presentation?.behaviour).find((/** @type {any} */ b) => typeof b === 'string' && b);
}, 60_000);

const added = (/** @type {any} */ result) => result.town.settlement.npcs.find((/** @type {any} */ n) => n.id === result.delta[0].thing.id);

describe('town editor: add a person, choice 14 bounded', () => {
  test('(a) a re-birth keeps the typed name, the role and the institution the maker gave', () => {
    births.force = heldLine; births.forceFirstOnly = true; births.count = 0;
    const change = { kind: 'add-person', role: face, institution: house.name, name: 'Hilde Brook' };
    const result = applyDrawnAdd(frozenSave(s), change); // MOVED (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, (PB)): the door's add is blank; the drawn birth (an institution's face) holds this case, drawnAdd.js
    births.force = null; births.forceFirstOnly = false;
    expect(result.ok, result.code).toBe(true);
    expect(births.count, 'the first birth clashed, so a second was drawn').toBeGreaterThanOrEqual(2);
    const card = added(result);
    expect(heldCardLine(card.presentation.behaviour)).not.toBe(heldCardLine(heldLine));
    expect(card.name).toBe('Hilde Brook');
    expect([face, titleForHolder(face, card.gender)]).toContain(card.role);
    expect(card.institution).toMatchObject({ kind: 'house', key: house.name });
    expect(result.left).toEqual([]);
  });

  test('(b) where every try repeats a line, the add stands and `left` lists the newcomer by address', () => {
    births.force = heldLine; births.forceFirstOnly = false; births.count = 0;
    const result = applyDrawnAdd(frozenSave(s), { kind: 'add-person', role: face, institution: house.name }); // MOVED (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, (PB)): the door's add is blank; the drawn birth (an institution's face) holds this case, drawnAdd.js
    const tries = births.count;
    births.force = null;
    expect(result.ok, result.code).toBe(true);
    expect(tries).toBe(8);
    const card = added(result);
    expect(heldCardLine(card.presentation.behaviour)).toBe(heldCardLine(heldLine));
    expect(result.left).toEqual([{ thing: { kind: 'person', id: card.id }, cause: 'dealing_repeated' }]);
    expect(unlistedDifferences(s, result.town.settlement, result.delta)).toEqual([]);
  });

  test('with no clash, no re-birth and nothing in `left`', () => {
    births.count = 0;
    const result = applyTownChange(frozenSave(s), { kind: 'add-person', role: 'the fishmonger', institution: null, name: 'Hilde Brook' });
    expect(result.ok, result.code).toBe(true);
    expect(result.left).toEqual([]);
  });
});
