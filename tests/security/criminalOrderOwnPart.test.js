/**
 * CRIME 4, STEP (iv) c, R5 (the chair's ruling, a held matter; the powers' line governs): NO FIGURE A READER'S PAGE IS
 * SERVED MOVES WITH A LAWFUL HOUSE'S SHARE TO THE CRIMINAL POWER. The order score and the safety word a reader is served
 * are reckoned from the criminal houses' own part of the capture alone (`CRIME_READER_FROM_OWN_PART`); the lawful
 * houses' backed part reaches the maker's eyes only.
 *
 * The same town is made twice: as born, and with its largest lawful houses each giving the whole of their backing to
 * the criminal power. Anchored: the maker's figure moves (the backed part, and the points the whole capture buys). The
 * reader's page at rest serves the same order score, safety word, powers and income shares both times, and the order
 * score it is served is order after crime by the own part's reading.
 */
import { describe, expect, it, vi } from 'vitest';

const sw = vi.hoisted(() => ({ houses: /** @type {string[]} */ ([]) }));
vi.mock('../../src/domain/dossier/powerSupport.js', async (orig) => {
  const real = /** @type {any} */ (await orig());
  const { criminalPowersOf } = await import('../../src/domain/people/allegiance.js');
  return {
    ...real,
    houseBacksOf: (/** @type {any} */ t) => {
      const m = real.houseBacksOf(t);
      if (!sw.houses.length) return m;
      const crim = criminalPowersOf(t).filter((p) => p.isGoverning !== true)[0];
      if (!crim) return m;
      const name = String(crim.faction ?? crim.name);
      const out = new Map(m);
      for (const h of sw.houses) out.set(h, [{ faction: name, basis: 'probe', why: 'probe', share: 1, weight: (m.get(h) || [])[0]?.weight ?? 1 }]);
      return out;
    },
  };
});

const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
const { criminalCaptureOf } = await import('../../src/generators/economy/criminalCapture.js');
const { criminalBrakesOf } = await import('../../src/generators/economy/criminalPower.js');
const { criminalPowersOf } = await import('../../src/domain/people/allegiance.js');
const { toPublicSafe } = await import('../../src/domain/display/publicSafe.js');
const { projectShareVeil, writeShareVeil, readShareMode } = await import('../../src/domain/display/galleryVeil.js');
const { CRIMINAL_POWER_TUNING: T } = await import('../../src/data/criminalPowerTuning.js');

const json = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
/** The reader's page: src/lib/gallery.js :: sanitizeDossier's expression (as tests/security/ledgerLeakCriminalIncome.test.js). @param {any} data */
const readerPage = (data) => {
  const o = writeShareVeil({}, []);
  const share = readShareMode(o);
  const source = share.mode === 'snapshot' && share.snapshot ? share.snapshot : data;
  return projectShareVeil(toPublicSafe(source, { full: false, memberOverrides: o }), o);
};
const SEED = 'probe-city-0';
const make = () => json(generateSettlementPipeline({ settType: 'city' }, null, { seed: SEED, customContent: {} }));
/** what a reader is served of order, safety, the powers and the shares @param {any} page */
const served = (page) => ({
  order: page.defenseProfile?.scores?.internal,
  safety: page.economicState?.safetyProfile?.safetyLabel,
  powers: (page.powerStructure?.factions || []).map((/** @type {any} */ f) => [f.faction ?? f.name, f.power]),
  shares: (page.economicState?.incomeSources || []).map((/** @type {any} */ r) => [r.source, r.percentage]),
});

sw.houses = [];
const born = make();
const bornAll = criminalBrakesOf(born);
const lawful = criminalCaptureOf(born).houses.filter((h) => !h.criminal).sort((a, b) => b.income - a.income).slice(0, 3).map((h) => h.name);
sw.houses = lawful;
const backed = make();
const backedCapture = criminalCaptureOf(backed);
const backedAll = criminalBrakesOf(backed);
sw.houses = [];
// THE CHAIR'S NAMED CHANGE (READER 2's follow-up (ii) on step (v)): one town whose crisis carries a crime row of defence's
// crisis table, so the case below bites on a crisis factor laid on crime.
const CRISIS_SEED = 'c24-city-0';
const crisisTown = json(generateSettlementPipeline({ settType: 'city', stressTypes: ['under_siege'] }, null, { seed: CRISIS_SEED, customContent: {} }));

describe('R5: a reader\'s order score and safety word do not move with a lawful house\'s share to the criminal power', () => {
  it('anchored: the town has a criminal power off the seat, and the maker\'s figure moves with the backing', () => {
    expect(criminalPowersOf(born).some((p) => p.isGoverning !== true)).toBe(true);
    expect(lawful.length).toBe(3);
    expect(criminalCaptureOf(born).backed).toBe(0);
    expect(backedCapture.backed).toBeGreaterThan(0);
    expect(backedAll.bought).toBeGreaterThan(bornAll.bought);
  });

  it('the reader\'s page at rest serves the same order score, safety word, powers and income shares', () => {
    const a = served(readerPage(born));
    const b = served(readerPage(backed));
    expect(a.order).toEqual(expect.any(Number));
    expect(a.safety).toEqual(expect.any(String));
    expect(b).toEqual(a);
  });

  it('the order score a reader is served is order after crime by the criminal houses\' own part', () => {
    expect((crisisTown.stress ? [crisisTown.stress].flat() : []).map((/** @type {any} */ x) => x?.type), 'anchored: the crisis town is under a siege').toContain('under_siege');
    expect(criminalBrakesOf(crisisTown, { part: 'own' }).crime, 'anchored: the crisis town reads crime').toBeGreaterThan(0);
    for (const town of [born, backed, crisisTown]) {
      const own = criminalBrakesOf(town, { part: 'own' });
      // RE-AIMED (CRIME 5, the chair's named order in SEAT-CRIME-5 (a), step (v)): crimeIn loses the crisis factor.
      const crime = own.crime;
      const want = Math.round(Math.round(Math.min(100, Math.max(0, own.orderBefore * (1 - (T.orderCut * crime) / 100))) * 100) / 100);
      expect(readerPage(town).defenseProfile.scores.internal).toBe(want);
    }
  });
});
