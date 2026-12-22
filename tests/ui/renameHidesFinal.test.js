/**
 * tests/ui/renameHidesFinal.test.js: A SAVE THAT RENAMES CLOSES NO ADDRESS THAT NO CARD OF THE SAVED TOWN HAS (RENAME 1, label S7).
 * Over several rename steps of one working copy, the check (`townPages/renameHides.js :: renameSaveCheck`) asks closed only the
 * addresses the carried cards have in the town the Save writes; a name a power held only between two steps is closed nowhere.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { CARD_KINDS, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { renameSaveCheck } from '../../src/components/townPages/renameHides.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const TOWN = () => ({
  name: 'Saltford', tier: 'town', thesis: 'Saltford trades in salt and rope.',
  powerStructure: { factions: [
    { faction: 'Town Council', category: 'civic', power: 60, isGoverning: true, desc: 'The council meets weekly.', goals: ['order'] },
    { faction: 'Rope Guild', category: 'economic', power: 40, desc: 'They coil hemp by the quay at dawn.', goals: ['trade'] },
  ] },
  conflicts: [], institutions: [], npcs: [],
});
const at = (name) => `card:faction:${CARD_KINDS.faction.idOf({ faction: name })}`;
function steps(town, chain) {
  const out = [];
  let cur = town;
  for (const renames of chain) {
    const r = applyTownChange({ id: 's', name: cur.name, settlement: cur }, { kind: 'rename-powers', renames });
    if (!r.ok) throw new Error(`the door refused: ${r.code}`);
    out.push({ change: { kind: 'rename-powers', renames }, town: { settlement: r.town.settlement } });
    cur = r.town.settlement;
  }
  return out;
}
beforeAll(async () => { await loadGenerationLawPayloads(); }, 120_000);

describe('a Save that renames closes no address that no card of the saved town has', () => {
  const hides = () => writeShareVeil(null, [{ address: at('Rope Guild'), hidden: true }]);

  it('ANCHOR: one step carries the hide to the new name', () => {
    const check = renameSaveCheck(hides(), TOWN(), steps(TOWN(), [[['Rope Guild', 'Qb Bloc']]]));
    expect(check).toEqual({ refuse: null, close: [at('Qb Bloc')] });
  });

  it('two steps: the hide is closed at the last name alone, never at the name between', () => {
    const check = renameSaveCheck(hides(), TOWN(), steps(TOWN(), [[['Rope Guild', 'Qb Bloc']], [['Qb Bloc', 'Qc Bloc']]]));
    expect(check).toEqual({ refuse: null, close: [at('Qc Bloc')] });
  });

  it('there and back: the name between is closed nowhere', () => {
    const check = renameSaveCheck(hides(), TOWN(), steps(TOWN(), [[['Rope Guild', 'Qb Bloc']], [['Qb Bloc', 'Rope Guild']]]));
    expect(check.refuse).toBe(null);
    expectAbsentWithAnchor(check.close, at('Qb Bloc'), at('Rope Guild'));
  });
});
