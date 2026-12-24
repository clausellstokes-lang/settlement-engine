/**
 * TOWN HOUSE 2: THE WORKING'S HOLDS (the chair's word of 00:39 UTC on 2026-12-19). A town worked over its own roster
 * holds the crises its record holds, none more and none fewer.
 */
import { describe, it, expect } from 'vitest';
import { workTown, WORKED_PARTS } from '../../../src/domain/townEdit/houseWorking.js';
import { sameJson } from '../../../src/kernel/sameJson.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { TOWN_SPECS } from './townEditTowns.js';

const forge = (spec) => generateSettlementPipeline(spec.config, null, { seed: spec.seed, customContent: {} });
const crisisTypes = (s) => (Array.isArray(s.stress) ? s.stress : s.stress ? [s.stress] : []).map((e) => e.type);

describe('the working holds the crises as the record holds them', () => {
  it('city/coastal/port (amend-m2-8), whose drawn siege the forge dropped, comes back equal in every worked part', () => {
    const s = forge(TOWN_SPECS.find((t) => t.seed === 'amend-m2-8'));
    const own = workTown(s, s.institutions);
    expect(WORKED_PARTS.filter((k) => !sameJson(own[k], s[k]))).toEqual([]);
  });

  it('a constructed town whose record holds no crisis: after the confirm pass the working holds none either', () => {
    const spec = TOWN_SPECS.find((t) => t.seed === 'amend-m2-6');
    const forged = forge(spec);
    expect(crisisTypes(forged).length).toBeGreaterThan(0);
    const s = { ...forged, stress: null, config: { ...forged.config, stressTypes: [], stressType: null } };
    delete s.stressors;
    const own = workTown(s, s.institutions);
    expect([own.config.stressTypes, own.config.stressType ?? null, crisisTypes(own)]).toEqual([[], null, []]);
  });
});
