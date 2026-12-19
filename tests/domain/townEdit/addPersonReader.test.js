/**
 * ADD A PERSON, A1's SECURITY CASE (TOWN PEOPLE 4): A READER'S PAGE SHOWS OF THE NEWCOMER NO FIELD IT DOES NOT SHOW OF
 * A BORN FACE. Over adds on the fourteen towns (into a veiled house where the town has one, into a public house, and
 * with none), the town is projected for a reader (src/domain/display/publicSafe.js :: toPublicSafe, read and not
 * changed) and each newcomer's projection is held to the born people's of the same veil class: no field a born card of
 * its class does not show; its house's veil the born face's; no membership of a veiled power; none of its private
 * lines anywhere in its projection; its tie no key a born tie does not carry, and no veiled title upon it.
 */
import { beforeAll, describe, expect, test } from 'vitest';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { toPublicSafe, hiddenPowerNamesOf } = await import('../../../src/domain/display/publicSafe.js');
const { cardInstitutionVeilOf } = await import('../../../src/domain/people/cardPowers.js');

/** Every path of a value's keys, list items as `[]`. @param {unknown} v @param {string} at @param {Set<string>} out */
function paths(v, at = '', out = new Set()) {
  if (Array.isArray(v)) { for (const x of v) paths(x, `${at}[]`, out); return out; }
  if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (x === undefined) continue; out.add(`${at}.${k}`); paths(x, `${at}.${k}`, out); }
  return out;
}

/** The maker's own words for the private lines ((PT)): attribute, part, words. */
const TYPED_PRIVATE = Object.freeze([
  ['secret', null, 'Keeps a second ledger of every debt the council forgave'],
  ['goal', 'short', 'See the old mill turning again before the first frost'],
  ['goal', 'long', 'Leave a name on the bridge stones that outlasts the town'],
  ['hook', null, 'Needs a courier who can carry a sealed letter past the toll bridge'],
]);

/** @type {any[]} */
let towns;
beforeAll(() => { towns = forgeTowns(); }, 120_000);

describe('town editor: a reader sees of a newcomer no field it does not see of a born face', () => {
  test('veiled house, public house and none, on the fourteen towns', () => {
    const seen = { veiled: 0, public: 0, none: 0 };
    for (const town of towns) {
      const born = town.settlement.npcs;
      const faced = town.settlement.institutions.filter((/** @type {any} */ i) => born.some((/** @type {any} */ n) => n.institution?.kind === 'house' && n.institution.key === i.name));
      const faceOf = (/** @type {any} */ house) => born.find((/** @type {any} */ n) => n.institution?.key === house.name);
      const picks = [faced.find((/** @type {any} */ h) => cardInstitutionVeilOf(faceOf(h)) === 'veiled'), faced.find((/** @type {any} */ h) => cardInstitutionVeilOf(faceOf(h)) === 'public')].filter(Boolean);
      let s = town.settlement;
      const added = [];
      for (let round = 0; round < 3; round += 1) {
        for (const house of [...picks, null]) {
          const change = house ? { kind: 'add-person', role: faceOf(house).institution.title, institution: house.name } : { kind: 'add-person', role: 'the fishmonger', institution: null };
          const result = applyTownChange(frozenSave(s), change);
          expect(result.ok, `${town.label}: ${result.code}`).toBe(true);
          added.push({ id: result.delta[0].thing.id, house });
          s = result.town.settlement;
          // (PB) AND (PT), the twenty-third chair's rulings of 17:05 UTC on 2026-12-19: the add is blank, so the guard holds the
          // maker's own words in place of the drawn ones: a typed secret, goal and hook on the newcomer, each held back from a
          // reader exactly as a drawn one at the same place
          const id = result.delta[0].thing.id;
          for (const [attribute, part, words] of TYPED_PRIVATE) {
            const typed = applyTownChange(frozenSave(s), { kind: 'set-person-attribute', id, attribute, ...(part ? { part } : {}), typed: `${words} (${id}, round ${round})` });
            expect(typed.ok, `${town.label}: ${typed.code}`).toBe(true);
            s = typed.town.settlement;
          }
          const typedCard = s.npcs.find((/** @type {any} */ n) => n.id === id);
          expect(typedCard.secret.what, 'the typed secret stands at the drawn one\'s place').toMatch(/^Keeps a second ledger/);
        }
      }
      const pub = toPublicSafe(s);
      const pubById = new Map(pub.npcs.map((/** @type {any} */ n) => [n.id, n]));
      const bornIds = new Set(born.map((/** @type {any} */ n) => n.id));
      /** @type {Record<string, Set<string>>} */
      const bornPaths = { veiled: new Set(), public: new Set(), none: new Set() };
      for (const n of s.npcs.filter((/** @type {any} */ c) => bornIds.has(c.id))) if (pubById.has(n.id)) paths(pubById.get(n.id), '', bornPaths[cardInstitutionVeilOf(n)]);
      const allBorn = new Set(Object.values(bornPaths).flatMap((x) => [...x]));
      const bornTieKeys = new Set((pub.relationships || []).filter((/** @type {any} */ r) => bornIds.has(r.from) && bornIds.has(r.to)).flatMap((/** @type {any} */ r) => [...paths(r)]));
      const veiledPowers = new Set(s.powerStructure.factions.filter((/** @type {any} */ f) => f.hidden === true).map((/** @type {any} */ f) => f.faction));
      const hiddenNames = [...hiddenPowerNamesOf(s)];
      for (const { id, house } of added) {
        const card = s.npcs.find((/** @type {any} */ n) => n.id === id);
        const view = pubById.get(id);
        const cls = cardInstitutionVeilOf(card);
        seen[/** @type {'veiled'|'public'|'none'} */ (cls)] += 1;
        const label = `${town.label} ${id} (${cls})`;
        expect(view, label).toBeTruthy();
        if (house) expect(cls, `${label}: its house's veil is the born face's`).toBe(cardInstitutionVeilOf(faceOf(house)));
        const allowed = cls !== 'none' && bornPaths[cls].size ? bornPaths[cls] : allBorn; // a born card with no house is a power's minted office holder, which carries fewer lines: a newcomer with none is held to every born card
        expect([...paths(view)].filter((p) => !allowed.has(p)), `${label}: fields no born card of its class shows`).toEqual([]);
        for (const m of view.memberships || []) expect(veiledPowers.has(m.power) || m.veiled !== false, `${label}: a membership of a veiled power`).toBe(false);
        const json = JSON.stringify(view);
        const privateLines = [card.secret?.what, card.secret?.stakes, card.goal?.short, card.goal?.long, ...(card.plotHooks || []), card.allegiance?.handler].filter((x) => typeof x === 'string' && x.trim().length > 12);
        for (const line of privateLines) expect(json.includes(line), `${label}: a private line in its projection`).toBe(false);
        for (const name of hiddenNames) expect(json.includes(name), `${label}: a hidden power's name`).toBe(false);
        for (const tie of (pub.relationships || []).filter((/** @type {any} */ r) => r.from === id || r.to === id)) {
          expect([...paths(tie)].filter((p) => !bornTieKeys.has(p)), `${label}: its tie's keys`).toEqual([]);
          if (cls === 'veiled') for (const key of ['npc1Role', 'npc2Role']) expect(card.title && tie[key] === card.title && ((key === 'npc1Role') === (tie.from === id)), `${label}: a veiled title on its tie`).toBe(false);
        }
      }
    }
    expect(seen.veiled, 'some newcomer of a veiled house').toBeGreaterThan(0);
    expect(seen.public, 'some newcomer of a public house').toBeGreaterThan(0);
    expect(seen.none, 'some newcomer with none').toBeGreaterThan(0);
  }, 300_000);
});
