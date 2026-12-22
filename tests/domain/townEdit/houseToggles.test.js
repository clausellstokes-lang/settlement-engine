/**
 * TOWN HOUSE 3, unit T: THE TOGGLES (the town chair's ruling on the measure of TC-1 point 7). An institution's add and
 * removal are written also where the forge reads a maker's forced institution, so that they stand through Regenerate
 * (the forge run again from the record's request) and through the tick after canon (`editSlice.js :: storedConfigFor`,
 * then the re-derivation lane `settlementRederiveAction.js :: regenerateWithLayer`, as the tick calls them).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { storedConfigFor } from '../../../src/store/editSlice.js';
import { regenerateWithLayer } from '../../../src/store/settlementRederiveAction.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';
import { expectAbsentWithAnchor, expectPresentThenAbsent } from '../../helpers/anchoredNegatives.js';

let towns = [];
const town = (label) => towns.find((t) => t.label === label).settlement;
const names = (s) => s.institutions.map((i) => i.name);
const settings = (s) => [s.config, s._config];
/** What the page's Regenerate runs: the forge from the record's request, on the record's seed. */
const regenerate = (s) => generateSettlementPipeline(s._config, null, { seed: s._seed, customContent: {} });
/** What the tick runs: the stored settings as it reads them, then the re-derivation lane, local. */
async function tick(row) {
  const config = storedConfigFor({ savedSettlements: [row] }, String(row.id), row.settlement);
  const out = await regenerateWithLayer(row.settlement, config, { roots: {}, worldFacts: {}, minted: {}, phantoms: {} }, {}, { remote: false });
  return out.record;
}
const change = (s, c) => {
  const save = frozenSave(s);
  const r = applyTownChange(save, c);
  expect(r.ok, c.name).toBe(true);
  expect(unlistedDifferences(save.settlement, r.town.settlement, r.delta), c.name).toEqual([]);
  return r;
};

beforeAll(() => { towns = forgeTowns(); }, 600_000);

describe('the toggles (unit T)', () => {
  it('an added institution stands after Regenerate and after the tick; the toggle is listed, and the forge\'s face left', async () => {
    const s = town('village/hills/river');
    expectAbsentWithAnchor(names(regenerate(s)), 'Pawnbroker', 'Brewer');
    const r = change(s, { kind: 'add-institution', name: 'Pawnbroker' });
    for (const home of ['config', '_config']) {
      expect(r.delta).toContainEqual({ op: 'change', thing: { kind: 'part', name: home }, field: '_institutionToggles', cause: 'maker_toggle' });
    }
    expect(r.left).toContainEqual({ thing: { kind: 'institution', name: 'Pawnbroker' }, cause: 'forge_face_at_regenerate' });
    expect(names(regenerate(r.town.settlement))).toContain('Pawnbroker');
    expect(names(await tick(r.town))).toContain('Pawnbroker');
  });

  it('a removed institution does not return after Regenerate or after the tick', async () => {
    const s = town('village/hills/river');
    expect(names(regenerate(s))).toContain('Brewer');
    const r = change(s, { kind: 'remove-institution', name: 'Brewer' });
    expectPresentThenAbsent(names(regenerate(s)), names(regenerate(r.town.settlement)), 'Brewer');
    expectPresentThenAbsent(names(s), names(await tick(r.town)), 'Brewer');
  });

  it('an add then its removal, and a removal then its add back, leave the settings letter for letter', () => {
    const s = town('village/hills/river');
    const added = change(s, { kind: 'add-institution', name: 'Pawnbroker' }).town.settlement;
    const back = change(added, { kind: 'remove-institution', name: 'Pawnbroker' }).town.settlement;
    expect(settings(back)).toEqual(settings(s));
    const removed = change(s, { kind: 'remove-institution', name: 'Brewer' }).town.settlement;
    expect(removed.config._institutionToggles).toEqual({ 'village::Crafts::Brewer': { allow: false } });
    const again = change(removed, { kind: 'add-institution', name: 'Brewer' }).town.settlement;
    expect(settings(again)).toEqual(settings(s));
  });

  it('a kept-apart add stands after Regenerate; where it shares the larger form\'s exclusive group, the larger is lost, and left says so', () => {
    const s = town('hamlet/forest/isolated');
    const r = change(s, { kind: 'add-institution', name: "Lord's reeve", keepApart: true });
    const again = names(regenerate(r.town.settlement));
    expect(again).toContain("Lord's reeve");
    expect(again).not.toContain("Lord's steward"); // anchored: the same list is found to hold "Lord's reeve" on the line above
    expect(r.left).toContainEqual({ thing: { kind: 'institution', name: "Lord's steward" }, cause: 'larger_form_lost_at_regenerate', where: "Lord's reeve" });
  });
});
