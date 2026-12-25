/**
 * ADD A PERSON, A1's REST: THE POLITICAL OVERLAY of the forge's cast enrichment (narrativeGenerator.js ::
 * buildPoliticalNarrative: a secret by npcGenerator.js :: generateCrimeLevel, then by a roll a presentation by
 * getStressHistory) for the newcomer alone (TOWN PEOPLE 4). Over chained adds on the fourteen towns: some newcomer
 * carries a secret of the overlay's frame naming another person of the town, some a presentation of the overlay's
 * modes; no newcomer's secret is one another person holds; R1 holds at every add. And the enrichment's two draw-free
 * passes over secrets, run for the newcomer alone (TOWN PEOPLE 4, the town chair's word of 02:06 UTC on 2026-12-19):
 * the merge's secret lines (npcGenerator.js :: mergeNPCLists: a thieves' guild the town lacks, merchants where it holds
 * no market) and the misfit settle (npc/factionLeaderSecret.js :: settleMisfitSecrets): asked again of each newcomer
 * after the add, neither would move its secret.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { expectAbsentWithAnchor } from '../../helpers/anchoredNegatives.js';

const { applyTownChange } = await import('../../../src/domain/townEdit/door.js');
const { unlistedDifferences } = await import('../../helpers/townEditProof.js');
const { forgeTownOf, forgeTowns, frozenSave } = await import('./townEditTowns.js');
const { applyDrawnAdd } = await import('./drawnAdd.js');
const { NPC_PRESENTATION_MODES } = await import('../../../src/data/npcData.js');
const { mergeNPCLists } = await import('../../../src/generators/npcGenerator.js');
const { settleMisfitSecrets, withoutMarketWords } = await import('../../../src/generators/npc/factionLeaderSecret.js');
const { hasMarketInstitution } = await import('../../../src/domain/facts/market.js');
const { onStream } = await import('../../../src/generators/people/representatives.js');
const { createPRNG } = await import('../../../src/kernel/prng.js');

/** The overlay's frame that names another person (generateCrimeLevel's first branch). */
const FRAME = /^(Knows something about (.+?) that |Was (?:present|there) when (.+?) did something |Owes (.+?) a debt |Reads (.+?)'s letters through a go-between)/;
const MODES = new Set(['dangerous_presents_safe', 'compromised_presents_professional', 'significant_presents_ordinary']
  .flatMap((k) => /** @type {Record<string, any[]>} */ (NPC_PRESENTATION_MODES)[k]).map((p) => p.behaviour));

/** @type {any[]} */
let towns;
// ONE TOWN MORE (RUN 21, 2026-12-23): with what stands where set again (3d53e4737e) no repeat is listed on the fourteen;
// amend-m2-74 is the lowest further seed of the family that lists one
// RE-KEYED 2026-12-25: amend-m2-74 -> -100, by the same rule
beforeAll(() => { towns = [...forgeTowns(), forgeTownOf(100)]; }, 120_000);

describe('town editor: the political overlay, for the newcomer alone', () => {
  test('chained adds: some newcomer carries the overlay\'s secret and presentation; nothing the delta does not list changes', () => {
    let framed = 0, presented = 0, listedRepeats = 0;
    for (const town of towns) {
      let s = town.settlement;
      const house = s.institutions.find((/** @type {any} */ i) => s.npcs.some((/** @type {any} */ n) => n.institution?.kind === 'house' && n.institution.key === i.name));
      const face = s.npcs.find((/** @type {any} */ n) => n.institution?.key === house.name).institution.title;
      for (let i = 0; i < 24; i += 1) {
        const change = i % 2 ? { kind: 'add-person', role: 'the fishmonger', institution: null } : { kind: 'add-person', role: face, institution: house.name };
        const result = applyDrawnAdd(frozenSave(s), change); // MOVED (the twenty-third chair's ruling of 17:05 UTC on 2026-12-19, (PB)): the door's add is blank; the drawn birth (an institution's face) holds this case, drawnAdd.js
        expect(result.ok, `${town.label} add ${i}: ${result.code}`).toBe(true);
        expect(unlistedDifferences(s, result.town.settlement, result.delta), `${town.label} add ${i}`).toEqual([]);
        const card = result.town.settlement.npcs.find((/** @type {any} */ n) => n.id === result.delta[0].thing.id);
        const what = String(card.secret?.what ?? '');
        // a repeat stands only where every birth repeated it once the merge rewrote it, and is then listed
        if (!result.left.some((/** @type {any} */ l) => l.cause === 'secret_repeated' && l.thing.id === card.id)) expectAbsentWithAnchor(s.npcs.map((/** @type {any} */ n) => n.secret?.what), what, s.npcs.find((/** @type {any} */ n) => n.secret?.what)?.secret.what, `${town.label} add ${i}`);
        else listedRepeats += 1;
        const m = FRAME.exec(what);
        if (m) {
          framed += 1;
          const named = m[2] ?? m[3] ?? m[4] ?? m[5];
          expect(s.npcs.map((/** @type {any} */ n) => n.name), `${town.label} add ${i}: names a person of the town`).toContain(named);
        }
        if (MODES.has(card.presentation?.behaviour)) presented += 1;
        s = result.town.settlement;
      }
    }
    expect(framed, 'some newcomer carries the overlay\'s secret').toBeGreaterThan(0);
    expect(presented, 'some newcomer carries the overlay\'s presentation').toBeGreaterThan(0);
    expect(listedRepeats, 'secrets repeated and listed, pinned').toBe(1);
  }, 180_000);

  test('chained adds: the merge\'s secret lines and the misfit settle, asked again, move no newcomer\'s secret', () => {
    const moved = [];
    for (const town of towns) {
      let s = town.settlement;
      const house = s.institutions.find((/** @type {any} */ i) => s.npcs.some((/** @type {any} */ n) => n.institution?.kind === 'house' && n.institution.key === i.name));
      const face = s.npcs.find((/** @type {any} */ n) => n.institution?.key === house.name).institution.title;
      for (let i = 0; i < 24; i += 1) {
        const change = i % 2 ? { kind: 'add-person', role: 'the fishmonger', institution: null } : { kind: 'add-person', role: face, institution: house.name };
        const result = applyTownChange(frozenSave(s), change);
        expect(result.ok, `${town.label} add ${i}: ${result.code}`).toBe(true);
        const next = result.town.settlement;
        const id = result.delta[0].thing.id;
        const card = next.npcs.find((/** @type {any} */ n) => n.id === id);
        const merged = onStream(createPRNG('case'), () => mergeNPCLists([{ ...card }], next.powerStructure?.factions || [], next.institutions || [], next.tier, next.config || {}));
        if (JSON.stringify(merged[0].secret) !== JSON.stringify(card.secret)) moved.push(`${town.label} add ${i}: the merge`);
        const copy = { ...card, secret: card.secret ? { ...card.secret } : card.secret };
        const receipt = settleMisfitSecrets([...next.npcs.filter((/** @type {any} */ n) => n.id !== id).map((/** @type {any} */ n) => ({ ...n })), copy], { carry: hasMarketInstitution(next.institutions) ? undefined : withoutMarketWords });
        if (receipt.moved) moved.push(`${town.label} add ${i}: the misfit settle`);
        s = next;
      }
    }
    expect(moved).toEqual([]);
  }, 180_000);
});
