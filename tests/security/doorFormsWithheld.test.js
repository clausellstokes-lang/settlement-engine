/**
 * doorFormsWithheld.test.js - THE DOOR'S GUARANTEE: every form the door prints for a house stands where a withheld house's
 * forms are listed; red first. (SOUTH ASIAN BUILD 2; the chair's N-11 point 6.)
 *
 * By execution: one town that holds the Druid Circle, the house withheld, in each of the five cultures that are not
 * European and in a blend; a line that names the house as the door prints it in that town; the players' record at rest
 * and the realm feed made for players name it by no form. The control: the same town with the house shown keeps the line.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { DIALS } from '../components/pageCensusWalk.shared.mjs';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { playersFeedAtRest } from '../../src/domain/display/playersFeedAtRest.js';
import { houseNameShownIn } from '../../src/domain/display/churchLinesElsewhere.js';
import { isHideableTie } from '../../src/domain/display/galleryVeil.js';
import { everyRow } from '../helpers/everyRow.js';

const CASES = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'mixed'];
const FORMS = ['druid circle', 'grove circle'];
/** @param {string} form */
const lineNaming = (form) => `The elders meet at the ${form} at dusk.`;

describe("THE DOOR'S GUARANTEE", () => {
  /** @type {any} */ let born;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    born = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'village', culture: 'south_asian', terrainOverride: 'hills' }), null, { seed: 'sa1r-village-hills', customContent: {} });
  }, 300000);

  /** The town in a culture, the house withheld (or shown), a tie's line naming it as the door prints it there.
   * @param {string} culture @param {boolean} withheld */
  const townIn = (culture, withheld) => {
    const t = JSON.parse(JSON.stringify(born));
    t.config = { ...t.config, culture };
    const circle = t.institutions.find((/** @type {any} */ h) => h.name === 'Druid Circle');
    if (withheld) circle.priorityCategory = 'criminal';
    const printed = houseNameShownIn(circle, t);
    // The line rides a tie the page serves by default: a tie of debt or of leverage starts hidden (the veil's unit 2).
    t.relationships.find((/** @type {any} */ r) => !isHideableTie(r)).description = lineNaming(printed);
    return { t, printed };
  };

  test('the fixture: the town holds the house, and the door prints its culture\'s form in each case', () => {
    for (const c of CASES) expect(townIn(c, true).printed).toBe('Grove circle');
  });

  test('%s: the players\' record at rest names the withheld house by no form', () => everyRow(CASES, (culture) => {
    const text = JSON.stringify(playersRecordAtRest(townIn(culture, true).t)).toLowerCase();
    expect(FORMS.filter((f) => text.includes(f))).toEqual([]);
  }));

  test('%s: the realm feed made for players drops a line naming it as the door prints it', () => everyRow(CASES, (culture) => {
    const { t, printed } = townIn(culture, true);
    const kept = playersFeedAtRest([{ headline: 'Dusk', summary: lineNaming(printed) }, { headline: 'Market', summary: 'A quiet market day.' }], [{ id: 'm1', settlement: t }]);
    expect(kept.map((e) => e.summary)).toEqual(['A quiet market day.']);
  }));

  test('the control: the house shown, the line stands on the record and in the feed', () => {
    const { t, printed } = townIn('south_asian', false);
    expect(JSON.stringify(playersRecordAtRest(t))).toContain(lineNaming(printed));
    expect(playersFeedAtRest([{ headline: 'Dusk', summary: lineNaming(printed) }], [{ id: 'm1', settlement: t }])).toHaveLength(1);
  });
});
