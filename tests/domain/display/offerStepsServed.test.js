/**
 * offerStepsServed.test.js: the prices of the entries no row stores, on a reader's record (`src/domain/display/offerStepsServed.js`).
 *
 * THIS FILE REDS WHEN a reader's record of any road holds a step of an institution whose services it doesn't serve; when it loses one it
 * should hold; or when the goods' steps or the maker's own record change on the way.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { withOfferStepsAsServed } from '../../../src/domain/display/offerStepsServed.js';
import { publicVeiledRecordOf, toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../../src/domain/display/galleryVeil.js';
import { cardPartAddress } from '../../../src/domain/editKit/partFields.js';
import { saveEntryWithoutSeed } from '../../../src/lib/exportSeedStrip.js';
import { scrubImportedConfig, scrubImportedEditState, scrubImportedSeeds, scrubImportedTreasury } from '../../../src/lib/importScrub.js';
import { buildWorldExport } from '../../../src/lib/worldExport.js';
import { pricedTown } from '../../helpers/pricedTown.js';
import { forgedTown } from '../../helpers/forgedForPrices.js';

const KEPT = { name: 'Spell scrolls', institution: 'Scroll scribe', step: 'half' };
const GONE = { name: 'Spellcasting', institution: 'A house nobody lists', step: 'triple' };
let town;
beforeAll(async () => { town = pricedTown(await forgedTown(), { wares: { bread: 'double' }, services: [{ name: 'Fresh bread', step: 'double' }], offers: [KEPT, GONE] }); }, 60_000);

describe('the steps a reader is served', () => {
  test('a step stands beside a service of the same institution, and leaves without one', () => {
    const served = withOfferStepsAsServed(town);
    expect(served.economicState.offerSteps).toEqual([KEPT]);
    expect(served.economicState.priceSteps).toEqual(town.economicState.priceSteps);
    expect(town.economicState.offerSteps).toEqual([KEPT, GONE]); // the record handed in stands
    expect(withOfferStepsAsServed(served)).toBe(served);
  });

  test('a criminal entry\'s step stands only beside a criminal service of its institution', () => {
    const step = { name: 'Thief hire', institution: 'The house', step: 'double' };
    const record = (category) => ({ availableServices: { [category]: [{ name: 'Anything', institution: 'The house' }] }, economicState: { offerSteps: [step] } });
    expect([record('criminal'), record('legal')].map((r) => withOfferStepsAsServed(r).economicState.offerSteps.length)).toEqual([1, 0]);
  });

  test('a record with no steps, and no record, come back as they are', () => {
    const plain = { economicState: { prosperity: 'Modest' } };
    expect([withOfferStepsAsServed(plain), withOfferStepsAsServed(null)]).toEqual([plain, null]);
    expect(withOfferStepsAsServed({ economicState: { offerSteps: 'x' } }).economicState.offerSteps).toEqual([]);
  });

  const ROADS = {
    'the shared copy': (t) => toPublicSafe(t),
    'the maker\'s own veil': (t) => projectShareVeil(toPublicSafe(t), {}),
    'the readers\' record': (t) => publicVeiledRecordOf(t),
  };
  for (const [road, read] of Object.entries(ROADS)) {
    test(`${road}: the law, the rows' prices and the goods' steps are served, the steps of the entries as above`, () => {
      const out = read(town);
      expect(out.config._fortuneLawVersion).toBe(3);
      expect(Object.values(out.availableServices).flat().find((r) => r.name === 'Fresh bread').price).toBe('double');
      expect(out.economicState.priceSteps).toEqual([{ ware: 'bread', step: 'double' }]);
      expect(out.economicState.offerSteps).toEqual([KEPT]);
    });
  }

  test('an institution whose card or whose services the maker hides takes its steps along', () => {
    const house = town.institutions.find((i) => i.name === KEPT.institution);
    const card = cardPartAddress('institution', house);
    for (const address of [card, card.replace('card:', 'field:') + ':services']) {
      const out = projectShareVeil(toPublicSafe(town), writeShareVeil({}, [{ address, hidden: true }]));
      expect(Object.values(out.availableServices).flat().filter((r) => r.institution === KEPT.institution), address).toEqual([]);
      expect(out.economicState.offerSteps, address).toEqual([]);
      expect(out.economicState.priceSteps, address).toEqual(town.economicState.priceSteps);
    }
  });

  test('the maker\'s own files keep every step, there and back; a file made for players is cut as their page is', () => {
    const file = saveEntryWithoutSeed({ id: 's1', settlement: town }).settlement;
    const back = scrubImportedSeeds(scrubImportedEditState(scrubImportedTreasury({ ...file, config: scrubImportedConfig(file.config) })));
    for (const kept of [file, back]) {
      expect(kept.economicState.offerSteps).toEqual([KEPT, GONE]);
      expect(kept.economicState.priceSteps).toEqual(town.economicState.priceSteps);
      expect(Object.values(kept.availableServices).flat().find((r) => r.name === 'Fresh bread').price).toBe('double');
      expect(kept.config._fortuneLawVersion).toBe(3);
    }
    const [maker, players] = ['dm', 'player'].map((variant) => buildWorldExport({ name: 'Realm', settlements: [{ id: 's1', settlement: town }] }, { variant }).settlements[0].dossier);
    expect([maker, players].map((d) => d.economicState.offerSteps)).toEqual([[KEPT, GONE], [KEPT]]);
  });
});
