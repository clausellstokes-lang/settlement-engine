// @vitest-environment node
/**
 * faithGroundMagicGate.test.js — FAITH-CURE AR-8b (the fifteenth chair's ruling on ACCEPT B, 2026-12-04): in DS-FTH-4 (the
 * Faith tab's temple ground, `faith.templeGround`), a line that STATES magic is worked (a charm worked, a spell worked, a
 * neighbour who works it, rites that use spellcraft) is not drawn in a town configured without magic. It declares the
 * vocabulary's `magic` atom on the line (the pool's own eligibility, `stateProseKernel.js :: eligibleVariants`); a line of
 * SUSPICION only ("anyone suspected of working magic against the faith…") stays, as ruled: a witch-hunt needs no working magic.
 *
 * The town is the acceptance read's own: seed accb-1204-w3-4 "Becanha" (a city, culture mesoamerican, magic off, the
 * store's random sliders), its heresy flag set to each band in turn; 400 draw seeds a band.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { warFaithStateProse } from '../../src/domain/display/stateProse/warFaithStateProse.js';
import { faithPanelModel } from '../../src/components/settlement/faithPanelModel.js';
import { DOSSIER_STATE_PROSE_WAR_FAITH } from '../../src/data/dossierStateProse/warFaith.generated.js';

/** The lines that state magic is worked, by their own words (the chair's classing of 2026-12-04, AR-8b). */
const WORKED = /charm worked|spell worked|seen working a spell|know a charm|a neighbour who works it|anyone who does it|use spellcraft|the mages' work/;
const BANDS = /** @type {const} */ ([['hunted', 0.8], ['preached', 0.3]]);

/** @type {Record<string, any>} */ const TOWN = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const birth = (/** @type {object} */ extra) => generateSettlementPipeline(birthConfig({ settType: 'city', culture: 'mesoamerican', _randomizePriorities: true, ...extra }), null, { seed: 'accb-1204-w3-4', customContent: {} });
  TOWN.off = birth({ magicExists: false });
  TOWN.on = birth({});
});

/** 400 draws of the heresy lens at one band. @param {any} town @param {number} band @returns {string[]} */
function draws(town, band) {
  const t = structuredClone(town);
  const sp = t.economicState.safetyProfile;
  sp.flags = { ...sp.flags, heresySuppression: true, heresyIntensity: band };
  const faith = faithPanelModel(t);
  return Array.from({ length: 400 }, (_, i) => JSON.stringify(warFaithStateProse(t, { faith, hasPatron: false, faithFlags: sp.flags }, { seed: `ar8b-${i}`, audience: 'dm' }).templeHeresy ?? null));
}

describe('AR-8b: DS-FTH-4 states no worked magic in a town configured without magic', () => {
  test('the fixture: Becanha is born magic off, and its twin with magic on', () => {
    expect(TOWN.off.name).toBe('Matlalapan'); // RE-AIMED 2026-12-21 by NAMES WIRE 3 (the owner's order to quadruple the pools): the same town's new name; was Becanha
    expect(TOWN.off.config.magicExists).toBe(false);
    expect(TOWN.on.config.magicExists).not.toBe(false);
  });
  for (const [band, intensity] of BANDS) {
    test(`${band}: magic off, 400 draws, no line states magic worked, and the band still speaks`, () => {
      const ls = draws(TOWN.off, intensity);
      expect(ls.filter((l) => WORKED.test(l)), 'a line stating magic worked, in a town without magic').toEqual([]);
      expect(ls.filter((l) => l !== 'null').length, 'anti-vacuity: the band is not mute under magic off').toBe(400);
    });
    test(`${band}: magic on, the worked lines are still drawn (the gate is magic, not the band)`, () => {
      expect(draws(TOWN.on, intensity).filter((l) => WORKED.test(l)).length).toBeGreaterThan(0);
    });
  }
  test('every DS-FTH-4 line the classing calls worked declares the magic atom; no other line does', () => {
    const pools = DOSSIER_STATE_PROSE_WAR_FAITH['DS-FTH-4'].pools;
    const rows = Object.entries(pools).flatMap(([k, vs]) => vs.map((v) => ({ id: `${k} v${v.vid}`, worked: WORKED.test(v.text), magic: (v.marks || []).includes('magic') })));
    expect(rows.filter((r) => r.worked).length, 'anti-vacuity: the classing finds its eight lines').toBe(8);
    expect(rows.filter((r) => r.worked !== r.magic).map((r) => r.id)).toEqual([]);
  });
});
