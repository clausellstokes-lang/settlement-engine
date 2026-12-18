/**
 * A small hand-made town for EDIT TABS 1's cases (three ties between its people and one conflict of its powers, for the
 * Relationships tab, two powers for the Power tab, and an arrival scene, an origin and two
 * tensions (one a bare sentence) for the Overview): four people of the town's roster (one with no id, one with no constraint, one
 * with no title), each with a secret, and the look, voice and tell the page never prints (X-48), with marked words so a case can see them.
 */
export const LOOK_WORDS = Object.freeze(['Broad-shouldered', 'mud-hemmed coat', 'clipped and dry', 'taps a ring', 'measures every word']);

export function editTabsTown() {
  const person = (id, name, power, rank, extra = {}) => ({
    ...(id ? { id } : {}), name, role: 'merchant', category: 'economy', influence: 'moderate',
    memberships: [{ power, rank }],
    personality: { dominant: 'Patient', flaw: 'Proud', tell: 'taps a ring', speech: 'clipped and dry' },
    physical: { age: 'middle-aged', build: 'Broad-shouldered', feature: 'a scar', clothes: 'mud-hemmed coat' },
    presentation: { impression: 'measures every word' },
    secret: { what: `${name} keeps a second ledger.`, stakes: 'ruin' },
    activeConstraint: `${name} cannot leave the market for long.`,
    ...extra,
  });
  return {
    name: 'Quillmere', tier: 'village', population: 400,
    npcs: [
      person('npc_alda', 'Alda Reeve', 'Council', 1, { title: 'Reeve of the Ford' }),
      person('npc_bran', 'Bran Smith', 'Council', 2, { title: 'Master Smith' }),
      person('npc_cora', 'Cora Vane', 'Guild', 1, { activeConstraint: null }),
      person(null, 'Dunn Hollow', 'Guild', 2, { title: 'Ferryman' }),
    ],
    relationships: [
      { id: 'tie_alda_bran', from: 'npc_alda', to: 'npc_bran', type: 'rival', typeName: 'Rivals', npc1Name: 'Alda Reeve', npc2Name: 'Bran Smith',
        description: 'Alda and Bran both want the ford toll.', tension: 'Bran has started keeping his own count of carts.', strength: 'bitter' },
      { id: 'tie_bran_cora', from: 'npc_bran', to: 'npc_cora', type: 'debtor_creditor', typeName: 'Debtor and Creditor', npc1Name: 'Bran Smith',
        npc2Name: 'Cora Vane', description: 'Bran owes Cora for a winter of iron.', strength: 'strained' },
      { id: 'tie_cora_alda', from: 'npc_cora', to: 'npc_alda', type: 'respect', typeName: 'Respect', npc1Name: 'Cora Vane', npc2Name: 'Alda Reeve' },
    ],
    arrivalScene: 'The ford road drops between two tollhouses and the river smell comes up to meet it.',
    settlementReason: ['A ford on the salt road.', 'The drovers stopped here and stayed.'],
    history: {
      currentTensions: [
        { id: 'tension.ford-rights', type: 'economic', description: 'The ferrymen and the toll-keeper both claim the ford.', severity: 'moderate' },
        'An old grudge between the drover families.',
      ],
    },
    powerStructure: {
      stability: 'Stable',
      factions: [
        { faction: 'Council', power: 60, powerLabel: 'Dominant', isGoverning: true, category: 'government',
          desc: 'The Council sits in the toll house and keeps the ford.' },
        { faction: 'Guild', power: 40, powerLabel: 'Strong', category: 'economy', desc: 'The Guild holds the market stalls.' },
      ],
      conflicts: [],
    },
    conflicts: [
      { parties: ['Council', 'Guild'], issue: 'Who sets the ford toll', stakes: 'Custom', intensity: 'moderate',
        desc: 'The Council and the Guild are in moderate conflict over who sets the ford toll.' },
    ],
  };
}
