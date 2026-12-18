/**
 * A small hand-made town for EDIT TABS 1's cases: four people of the town's roster (one with no id, one with no constraint, one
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
  };
}
