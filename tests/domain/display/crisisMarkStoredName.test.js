/**
 * crisisMarkStoredName.test.js - A SERVICE'S CRISIS MARK IS READ BY ITS STORED NAME, NEVER BY THE NAME THE DOOR PRINTS (the
 * chair's ruling of 09:34 UTC on 2026-12-14, NAMES ROWS BUILD 8; the cremation rungs' shared twin, "Burial" printed "Funeral
 * rites" in the South-Asian-inspired, N-125 point 2 as amended).
 *
 * The services' rows reach a page through the door (`townOffers.js :: servicesShownOf`), their name and line in the town's
 * culture's words; the page reads the row's crisis mark (`crisisStoppedRow.js :: rowStoppedBy`). The mark is the stored row's.
 *
 * REDS WHEN: in a city under siege, the charnel house's "Burial" row (it lives on the gates, `SERVICE_DEPENDENCE_BY_DESC`)
 * is not stopped by the siege where it prints under the door's name, or where it prints under the stored name; or the row
 * does not print the door's name in a town of that culture and the stored name in another and in a blend.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { DIALS } from '../../components/pageCensusWalk.shared.mjs';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { rowStoppedBy } from '../../../src/domain/display/crisisStoppedRow.js';
import { everyRow } from '../../helpers/everyRow.js';

const LINE = 'Interment outside the gates. The bearers and the cart are found by the ground.';

/** The rows a page prints, flattened. @param {unknown} shown @returns {Array<Record<string, unknown>>} */
const rowsOf = (shown) => (Array.isArray(shown) ? shown : Object.values(/** @type {Record<string, unknown[]>} */ (shown || {})).flat())
  .filter((r) => r && typeof r === 'object');

describe('A SERVICE\'S CRISIS MARK IS READ BY ITS STORED NAME (the chair, 09:34 UTC on 2026-12-14)', () => {
  /** @type {any} */ let born;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    born = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'city', culture: 'south_asian', selectedStresses: ['under_siege'], selectedStressesRandom: false }), null, { seed: 'sa1s-under_siege-city', customContent: {} });
  }, 300000);

  test('in a town of %s the row prints "%s" and the siege stops it', () => everyRow([['south_asian', 'Funeral rites'], ['latin', 'Burial'], ['arabic', 'Burial'], ['mixed', 'Burial']], (culture, name) => {
    const t = JSON.parse(JSON.stringify(born));
    t.config = { ...t.config, culture };
    const row = rowsOf(servicesShownOf(t, { audience: 'owner' })).find((r) => r.desc === LINE);
    expect(row, 'the charnel house\'s row is on the page').toBeTruthy();
    expect(row?.name).toBe(name);
    expect(rowStoppedBy(t, 'service', row)).toBe('under_siege');
  }));
});
