/**
 * institutionDescShown.test.js — SURVEY S-A, print site 1 (the chair's ruling S-A-1): a house's description drawn at birth
 * and stored is re-answered on the FINAL record where it prints (the Institutions tab, the PDF's services slice), by the
 * door's own rule; no birth moves. Named towns of `docs/chair/2026-11-27/eleventh/survey/final/MEASURE.md` (B):
 *   V:dp-metropolis-2  (RE-KEYED 2026-12-23 (RUN 19; 3f08e515fe, the past): was dp-metropolis-4, which stores the harbour line itself now; the lowest V metropolis
 *                      that stores the "by road" line beside its docks)
 *                      the customs house drawn "by road" before `cascadePass` added the docks;
 *   V:dp-hamlet-12     the charcoal burner drawn for a place with no forest, the terrain written after (forest);
 *   C:dp-city-98       (RE-KEYED 2026-12-23 (RUN 19; 3d53e4737e, what stands where): was C:dp-town-36, under no siege now; no C town of four hundred stores the twin, and the
 *                      lowest C city that does is this one)
 *                      a CONTROL: the toll bridge's siege twin, already stored at the close (`readHouseDescsLate`), unchanged.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import TOWNS from '../../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../../src/components/new/publicProseCompose.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { institutionDescription } from '../../../src/components/new/tabs/InstitutionsTab.jsx';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { printRecordOf } from '../../../src/domain/display/printRecord.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** @param {string} seed */
const bornTown = (seed) => {
  // two are no rows of the fixture, but every place of one size in a plan is born of one config: a V metropolis of
  // dp-metropolis-4's, a C city of dp-city-1's
  const likeOf = /** @type {Record<string, string>} */ ({ 'dp-metropolis-2': 'dp-metropolis-4', 'dp-city-98': 'dp-city-1' });
  const row = { ...TOWNS.find((t) => t.seed === (likeOf[seed] ?? seed)), seed };
  const town = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  return withPublicProse(town, composePublicProse(town));
};
/** @param {any} town @param {string} name */
const houseOf = (town, name) => town.institutions.find((i) => i.name === name);
/** @param {any} town @param {string} name */
const pdfDescOf = (town, name) => buildViewModel({ settlement: printRecordOf(town, { audience: 'owner' }) }).services.detailed.find((i) => i.name === name || i.name?.includes(name))?.description;

describe('S-A site 1: a stored house description re-answered on the final record', () => {
  /** @type {Record<string, any>} */ const t = {};
  /** @type {Record<string, string>} */ const before = {};
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const seed of ['dp-metropolis-2', 'dp-hamlet-12', 'dp-city-98']) { t[seed] = bornTown(seed); before[seed] = JSON.stringify(t[seed]); }
  }, 120000);

  it('NOT VACUOUS: each named town stores the line the final record refuses', () => {
    const m = t['dp-metropolis-2'];
    expect(factsOf(m).hasInstitution('docks')).toBe(true);
    expect(houseOf(m, 'Customs house').desc).toMatch(/by road,|by the main roads|main roads\./);
    expect(houseOf(m, 'Customs house').desc).not.toMatch(/harbour|port/); // anchored: the line above proves the description is the stored "by road" line
    expect(factsOf(t['dp-hamlet-12']).terrain).toBe('forest');
    expect(houseOf(t['dp-hamlet-12'], 'Charcoal burner').desc).toMatch(/whenever wood can be had/);
    expect(houseOf(t['dp-city-98'], 'Toll bridge').desc).toMatch(/though no one has crossed since the roads were cut\.$/); // the control: right as stored
  });

  it('THE OWNER\'s PAGE (the Institutions tab) prints the line the final record admits', () => {
    expect(institutionDescription(houseOf(t['dp-metropolis-2'], 'Customs house'), t['dp-metropolis-2'], { audience: 'owner' })).toBe('Levies charged on all trade in and out by water or by road, collected by sworn officials.'); // round 2: goods come and go "by water or by road", which a river port says too. 2026-12-25: the line says no longer that nobody knows whose officials they are (a slip about the place)
    expect(institutionDescription(houseOf(t['dp-hamlet-12'], 'Charcoal burner'), t['dp-hamlet-12'], { audience: 'owner' })).toMatch(/^Kiln crews in the surrounding woodland supply charcoal/);
    expect(institutionDescription(houseOf(t['dp-city-98'], 'Toll bridge'), t['dp-city-98'], { audience: 'owner' })).toBe(houseOf(t['dp-city-98'], 'Toll bridge').desc.trim()); // the control: unchanged
  });

  it('THE PDF, handed the record gated on the caller\'s thread (S-A-2), prints the same line as the tab', () => {
    const failures = collectSeedFailures([['dp-metropolis-2', 'Customs house'], ['dp-hamlet-12', 'Charcoal burner'], ['dp-city-98', 'Toll bridge']], ([seed, name]) => {
      expect(pdfDescOf(t[seed], name), `${seed} ${name}`).toBe(institutionDescription(houseOf(t[seed], name), t[seed], { audience: 'owner' }));
    });
    expectNoSeedFailures(failures, 'the PDF prints the tab\'s line for every planted house');
  });

  it('THE SHARED PAGE (S-E-2): a set that reads the roster is re-answered on the FLOOR (the docks stand in it); a terrain set is re-answered', () => {
    const customs = houseOf(t['dp-metropolis-2'], 'Customs house');
    expect(institutionDescShown(customs, t['dp-metropolis-2'], { audience: 'reader' })).toBe(institutionDescShown(customs, t['dp-metropolis-2'], { audience: 'owner' }));
    expect(institutionDescShown(customs, t['dp-metropolis-2'], { audience: 'reader' })).not.toBe(customs.desc.trim()); // anchored: the owner's re-answer (line above) differs from the stored line (the S-A owner arm)
    expect(institutionDescShown(houseOf(t['dp-hamlet-12'], 'Charcoal burner'), t['dp-hamlet-12'], { audience: 'reader' })).toMatch(/^Kiln crews in the surrounding woodland/);
    expect(institutionDescShown(houseOf(t['dp-city-98'], 'Toll bridge'), t['dp-city-98'], { audience: 'reader' })).toBe(houseOf(t['dp-city-98'], 'Toll bridge').desc.trim());
  });

  it('a DM\'s edited description (the DM\'s own words, which no table holds) prints as written', () => {
    expect(institutionDescShown({ name: 'Customs house', desc: 'Our own words.', _userEdits: { desc: { originalValue: 'x' } } }, t['dp-metropolis-2'], { audience: 'owner' })).toBe('Our own words.');
    expect(institutionDescShown({ name: 'Customs house', desc: 'Our own words.' }, t['dp-metropolis-2'], { audience: 'owner' })).toBe('Our own words.');
  });

  it('S-A-3: A DM\'s WORDS ARE NEVER RE-ANSWERED: a table line the DM typed verbatim, for a house the final record refuses, prints as the DM wrote it', () => {
    const m = t['dp-metropolis-2'];
    const typed = 'Levies charged on all trade in and out by road, collected by officials of crown or town.'; // the docks-less twin, verbatim
    const edited = { ...m, institutions: m.institutions.map((i) => (i.name === 'Customs house' ? { ...i, desc: typed, _userEdits: { desc: { originalValue: i.desc, editedAt: '2026-11-28T00:00:00Z' } } } : i)) };
    const house = houseOf(edited, 'Customs house');
    // CONTROL: the typed line on the UNEDITED record (no house of that identity edited) is re-answered by the final record.
    // S-A-5: the same unmarked object against the EDITED record is a copy of the edited house, and prints as typed.
    expect(institutionDescShown({ ...house, _userEdits: undefined }, m, { audience: 'owner' })).not.toBe(typed);
    expect(institutionDescShown({ ...house, _userEdits: undefined }, edited, { audience: 'owner' })).toBe(typed);
    expect(institutionDescShown(house, edited, { audience: 'owner' })).toBe(typed);
    expect(institutionDescription(house, edited, { audience: 'owner' })).toBe(typed);
  });

  it('NO BIRTH MOVES: the records are untouched by the print', () => {
    expectNoSeedFailures(collectSeedFailures(Object.keys(t), (seed) => { expect(JSON.stringify(t[seed]), seed).toBe(before[seed]); }), 'no record moves under the print');
  });
});
