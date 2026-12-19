/**
 * TOWN HOUSE 5: A TOWN FORGED AS THE APP FORGES IT IS EDITABLE (the town chair's word of 06:09 UTC on 2026-12-19). The
 * app's forge stamps `customContentProvenance` on every town (the vanilla environment, no materialized definition);
 * houseWorking.js :: holdsCustomContent read ANY provenance as custom content, so every town forged in the app was
 * refused `custom_content_held`. A provenance that names no materialized custom definition is not custom content; the
 * other reads stand, so a town that truly holds custom content is still refused by every kind that asks.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { holdsCustomContent } from '../../../src/domain/townEdit/houseWorking.js';
import { faceOfInstitution } from '../../../src/data/institutionalCatalog.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { eligibleCustomContent } from '../../../src/domain/customContentSchema.js';
import { customContentReferencePack, identifiedCustomContentReferencePack } from '../../fixtures/customContentReferencePack.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';
import { forgeTowns, frozenSave } from './townEditTowns.js';
import { forgeAppTowns } from './houseAppTowns.js';

let towns = [];
let appTowns = [];
const without = (s) => { const c = structuredClone(s); delete c.customContentProvenance; return c; };

beforeAll(async () => { towns = forgeTowns(); appTowns = await forgeAppTowns(); }, 900_000);

describe('a town forged as the app forges it', () => {
  it('the fourteen towns forged the app\'s way: the vanilla stamp, no definition, read as no custom content, and the same town as the bare pipeline\'s but for the stamp', () => {
    for (const [i, t] of appTowns.entries()) {
      const p = t.settlement.customContentProvenance;
      expect(p?.environment?.environmentId, t.label).toBe('system:vanilla');
      expect(p.materializedDefinitions, t.label).toEqual([]);
      expect(holdsCustomContent(t.settlement), t.label).toBe(false);
      expect(without(t.settlement), t.label).toEqual(without(towns[i].settlement));
    }
  });

  it('takes add-institution, remove-institution, add-export, add-crisis and add-person through the door, R1', () => {
    for (const label of ['town/riverside/road', 'village/hills/river']) {
      const s = appTowns.find((t) => t.label === label).settlement;
      const house = s.institutions.find((i) => typeof faceOfInstitution(i) === 'string' && faceOfInstitution(i) !== 'seat');
      const changes = [
        { kind: 'add-institution', name: s.institutions.some((i) => i.name === 'Pawnbroker') ? 'Opera house' : 'Pawnbroker' },
        { kind: 'remove-institution', name: s.institutions[s.institutions.length - 1].name },
        { kind: 'add-export', label: (s.economicState.primaryExports || []).some((l) => /furs/i.test(l)) ? 'Dressed stone' : 'Furs and pelts' },
        { kind: 'add-crisis', type: 'under_siege' },
        { kind: 'add-person', role: faceOfInstitution(house), institution: house.name },
      ];
      for (const c of changes) {
        const save = frozenSave(s);
        const r = applyTownChange(save, c);
        expect(r.ok, `${label} ${c.kind}: ${r.code}`).toBe(true);
        expect(unlistedDifferences(save.settlement, r.town.settlement, r.delta), `${label} ${c.kind}`).toEqual([]);
      }
    }
  }, 900_000);

  it('a town that holds custom content is still refused custom_content_held by every kind that asks', () => {
    const config = { settType: 'town', tradeRouteAccess: 'crossroads', terrainOverride: 'plains' };
    const plainPack = generateSettlementPipeline(config, null, { seed: 'reference-pack-town', customContent: eligibleCustomContent(customContentReferencePack(), { tier: 'town' }) });
    const identified = generateSettlementPipeline(config, null, {
      seed: 'reference-pack-town', customContent: eligibleCustomContent(identifiedCustomContentReferencePack(), { tier: 'town' }),
      contentProvenance: { scope: 'standalone', environment: null, bindingHash: null },
    });
    expect(identified.customContentProvenance?.materializedDefinitions?.length).toBeGreaterThan(0);
    for (const s of [plainPack, identified]) {
      expect(holdsCustomContent(s)).toBe(true);
      const save = frozenSave(s);
      for (const c of [
        { kind: 'add-institution', name: 'Pawnbroker' },
        { kind: 'remove-institution', name: s.institutions[0].name },
        { kind: 'add-export', label: 'Furs and pelts' },
        { kind: 'add-crisis', type: 'under_siege' },
      ]) expect(applyTownChange(save, c), c.kind).toEqual({ ok: false, code: 'custom_content_held' });
    }
  }, 600_000);

  it('a provenance alone that names a materialized definition is read as custom content', () => {
    const stamp = { customContentProvenance: { environment: { environmentId: 'system:vanilla' }, materializedDefinitions: [{ definitionId: 'x', category: 'institutions', surfaces: ['institutions'] }] } };
    expect(holdsCustomContent(stamp)).toBe(true);
    expect(holdsCustomContent({ customContentProvenance: { environment: { environmentId: 'system:vanilla' }, materializedDefinitions: [] } })).toBe(false);
  });
});
