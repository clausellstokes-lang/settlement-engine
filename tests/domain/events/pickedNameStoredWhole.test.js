/**
 * pickedNameStoredWhole.test.js: A NAME PICKED FOR AN EVENT IS STORED WHOLE (row F,
 * the nineteenth chair's N-115 point 3 (d); JOIN CURES 6).
 *
 * The composer sends the picked name itself as the event's target
 * (`buildEvent.js`: the picked target, trimmed). `labelFromTarget` once cut every
 * target at its LAST dot, so a house, a power or a person whose name holds a dot
 * ("St. Mary's Chapel") was stored as what followed the dot (" Mary's Chapel").
 * The label now cuts a KNOWN KIND'S PREFIX alone (`institution.granary`), never a
 * name at its dot, and '_' is still written as a space, as before.
 */

import { describe, it, expect } from 'vitest';
import { mutateSettlement } from '../../../src/domain/events/mutate.js';
import { labelFromTarget } from '../../../src/domain/events/mutateHelpers.js';

const town = () => ({
  name: 'Oakmere',
  institutions: [{ id: 'institution.granary', name: 'Granary', category: 'economy', status: 'active' }],
  npcs: [],
  powerStructure: { factions: [] },
  activeConditions: [],
});

describe('a name picked for an event is stored whole', () => {
  it('a house: ADD_INSTITUTION stores "St. Mary\'s Chapel" with its dot and all before it', () => {
    const after = mutateSettlement({
      settlement: town(),
      event: { id: 'e-house', type: 'ADD_INSTITUTION', targetId: "St. Mary's Chapel" },
    });
    const names = after.institutions.map((i) => i.name);
    expect(names).toEqual(['Granary', "St. Mary's Chapel"]);
  });

  it('a power: ADD_FACTION stores "The Order of St. Brannoc" whole', () => {
    const after = mutateSettlement({
      settlement: town(),
      event: { id: 'e-power', type: 'ADD_FACTION', targetId: 'The Order of St. Brannoc' },
    });
    const names = after.powerStructure.factions.map((f) => f.name);
    expect(names).toEqual(['The Order of St. Brannoc']);
    expect(after.powerStructure.factions[0].faction).toBe('The Order of St. Brannoc');
  });

  it('a person: ADD_NPC stores "Dr. Aldous Venn" whole', () => {
    const after = mutateSettlement({
      settlement: town(),
      event: { id: 'e-person', type: 'ADD_NPC', targetId: 'Dr. Aldous Venn' },
    });
    const names = after.npcs.map((n) => n.name);
    expect(names).toEqual(['Dr. Aldous Venn']);
  });

  it('the label cuts a known kind\'s prefix alone, and still writes "_" as a space', () => {
    expect(labelFromTarget('institution.shrine_of_dawn')).toBe('shrine of dawn');
    expect(labelFromTarget('faction.The_Garrison')).toBe('The Garrison');
    expect(labelFromTarget('inst.granary')).toBe('granary');
    expect(labelFromTarget('npc.b')).toBe('b');
    expect(labelFromTarget("institution.St._Mary's_Chapel")).toBe("St. Mary's Chapel");
    expect(labelFromTarget("St. Mary's Chapel")).toBe("St. Mary's Chapel");
    expect(labelFromTarget('Rising_Merchants')).toBe('Rising Merchants');
    expect(labelFromTarget('')).toBe('');
    expect(labelFromTarget(undefined)).toBe('');
  });
});
