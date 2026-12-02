/**
 * exportSeedRedactionBoundary.test.js — the export's value pass touches a seed only where it
 * sits AS A SEED, never a DM's own words (point 129, ruling 129-S16 (1)).
 *
 * Before this ruling the files' value pass (U2b) replaced a seed's value inside EVERY string. A
 * realm made before the cut could carry a seed a DM TYPED as an ordinary word ("merchants"), so
 * every sentence holding that word left the file as "redacted-<n>" and came back that way on
 * import; a realm named after its typed seed ("Ravenmoor") imported as "redacted-<n> (imported)".
 * The pass now rewrites a seed only inside the composite forms that carry one: a realm's
 * provisional ids (`iw::<seed>::<n>`), their graph spelling (`iw_<seed>_<n>`), the pulse stream
 * (`world-pulse:iw::<seed>::<n>`), and the member and map seed forms (`<seed>::iw<n>`,
 * `<seed>::map`). The seed keys themselves are dropped by the key strip as before. A typed word a
 * DM wrote into his own text stays his text.
 */
import { describe, expect, it } from 'vitest';
import { filesWithoutSeeds } from '../../src/lib/exportSeedStrip.js';
import { ensureNormalizeLoaded, prepareSettlementEntry } from '../../src/lib/accountImport.js';

const WORD = 'merchants';
const NAMED = 'Ravenmoor';

const realmWithTypedSeed = (seed, name) => ({
  id: 'realm-1', name, settlementIds: ['m-0', 'm-1'],
  instantWorld: { seed, realmSize: 'small' },
  mapState: { seed: `${seed}::map`, placements: {} },
  worldState: { rngSeed: `world-pulse:iw::${seed}::0` },
  regionalGraph: { edges: [{ id: `edge.iw_${seed}_0.iw_${seed}_1`, from: `iw_${seed}_0`, to: `iw_${seed}_1` }] },
});

const member = (seed, i) => ({
  id: `m-${i}`, name: `Hollin ${i}`, tier: 'town', seed: `${seed}::iw${i}`,
  settlement: {
    name: `Hollin ${i}`, tier: 'town', _seed: `${seed}::iw${i}`,
    lore: `Beds for ${WORD} on the road. The ${NAMED} toll is paid in salt.`,
    neighbourNetwork: [{ id: `iw::${seed}::${1 - i}`, name: `Hollin ${1 - i}`, relationshipTo: `iw::${seed}::${1 - i}` }],
  },
});

function filesFor(seed, name) {
  return filesWithoutSeeds({ saves: [member(seed, 0), member(seed, 1)], campaigns: [realmWithTypedSeed(seed, name)] });
}

describe('a typed-word seed: the DM\'s text is his (129-S16)', () => {
  it('the word survives in his prose, through the file and the import', async () => {
    await ensureNormalizeLoaded();
    const { saves } = filesFor(WORD, 'The Salt March');
    expect(saves[0].settlement.lore).toBe(`Beds for ${WORD} on the road. The ${NAMED} toll is paid in salt.`);
    const imported = prepareSettlementEntry(saves[0], { importedAt: null });
    expect(imported.ok, 'anchor: the town imports').toBe(true);
    expect(imported.entry.settlement.lore).toBe(`Beds for ${WORD} on the road. The ${NAMED} toll is paid in salt.`);
  });

  it('the seed is still gone from every place it sits as a seed', () => {
    const { saves, campaigns } = filesFor(WORD, 'The Salt March');
    const realm = campaigns[0];
    expect(JSON.stringify(realm).includes(WORD), JSON.stringify(realm)).toBe(false);
    expect(saves[0].settlement.neighbourNetwork[0].id.includes(WORD)).toBe(false);
    expect(saves[0].settlement.neighbourNetwork[0].relationshipTo.includes(WORD)).toBe(false);
    expect(saves[0].seed, 'the column').toBeUndefined();
    expect(saves[0].settlement._seed, 'the root seed').toBeUndefined();
  });
});

describe('a realm named after its own typed seed keeps its name (129-S16)', () => {
  it('the file carries the name, and the town prose that mentions it', () => {
    const { saves, campaigns } = filesFor(NAMED, NAMED);
    expect(campaigns[0].name).toBe(NAMED);
    expect(saves[0].settlement.lore).toBe(`Beds for ${WORD} on the road. The ${NAMED} toll is paid in salt.`);
    expect(JSON.stringify(campaigns[0].regionalGraph).includes(NAMED), 'anchor: the composite ids are still redacted').toBe(false);
  });
});
