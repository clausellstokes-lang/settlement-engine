/**
 * A HOUSE THE STAPLE WITHHOLDS TAKES ITS DRAWS AS BEFORE AND IS WITHDRAWN AFTER EVERY DRAW (STAPLE BUILD 6; the
 * nineteenth chair's ruling of 08:43 UTC on 2026-12-13, its points 1 to 4, on N-19 point 4 (c) and (d)). U3's mill row,
 * withdrawn from a place that lives on a substitute, comes under the rule:
 * - THE ROSTER differs from the tree that withdraws nothing by the withdrawn row alone: the cascade reads the row as it
 *   was drawn, so it rolls no second chance on it and no later draw moves;
 * - THE FOOD RECORD and THE PROSPERITY STANDING differ in nothing: the food writer and the standing read the withdrawn
 *   row as the draw gave it (a town is not poorer for a house its staple does not need).
 * The figures below are each birth's in the tree that withdraws nothing (the tip `f30228c5e3` with U3's withdrawal
 * switched off in a scratch tree, never committed; `N19-CUT3-MEASURE.md` (d) 3). Red at `d68da6bf4`.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { FORTUNE_LAW_CONFIG_KEY, SIZE_RELATIVE_FORTUNE_LAW_VERSION } from '../../src/domain/fortune/fortuneLaw.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { censusPlan, configOf } from '../components/pageCensusWalk.shared.mjs';

const plan = new Map(censusPlan('r2').map((row) => [row.seed, row]));
/** BORN UNDER THE LAW BEFORE THE ACCOUNT OF GOODS (2026-12-24): each seed here was picked for a prosperity that law gives it, and what is asked holds under either. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), [FORTUNE_LAW_CONFIG_KEY]: SIZE_RELATIVE_FORTUNE_LAW_VERSION });
const birth = (seed) => generateSettlementPipeline(configOf(plan.get(seed), DEFAULT_CONFIG, birthConfig), null, { seed, customContent: {} });

beforeAll(async () => { await loadGenerationLawPayloads(); });

// [birth, the withdrawn row, the roster of the tree that withdraws nothing less that row, its figures]
// MEASURED AGAIN 2026-12-23 (RUN 16; the forge's figures set for the opening): the rosters of r2r-village-10, 13 and 14, each in a
// scratch tree of f86e58faee that withdraws nothing; no figure moved
const CASES = [
  ["r2r-thorp-0", "Access to external mill", ["Access to parish church","Burial ground","Dwellings (1-8)","Fishing community","Informal elder consensus","Subsistence farming","Water source","Woodcutter's camp"], { storageMonths: 2, resilienceScore: 61, band: "secure", standing: "Prosperous", prosperity: "Prosperous" }],
  ["r2r-village-10", "Mill", ["Ale house","Blacksmith","Cobbler","Common grazing land","Dwellings (15-100)","Farmland","Fence (word of mouth)","Fisher's landing","Graveyard","Midwife","Multiple water sources","Parish church","Priest (resident)","River ferry","Travelers' inn"], { storageMonths: 2.1, resilienceScore: 51, band: "secure", standing: "Comfortable", prosperity: "Comfortable" }],
  ["r2r-village-13", "Mill", ["Adventurers' charter hall","Ale house","Apothecary","Blacksmith","Carpenter","Cobbler","Common grazing land","Dwellings (15-100)","Farmland","Fisher's landing","Fishmonger","Graveyard","Hunter's lodge","Mine","Multiple water sources","Pack animal trader","Parish church","Priest (resident)","River boatyard","River ferry","Tailor","Thatcher","Travelers' inn","Wayside shrine"], { storageMonths: 2.1, resilienceScore: 51, band: "secure", standing: "Prosperous", prosperity: "Prosperous" }],
  ["r2r-village-14", "Mill", ["Ale house","Blacksmith","Carpenter","Citizen militia","Cobbler","Common grazing land","Cooper","Dairy farmer","Dwellings (15-100)","Farmland","Fisher's landing","Graveyard","Multiple water sources","Palisade or earthworks","Parish church","Peat cutter","Priest (resident)","River boatyard","River ferry","Sawmill","Tannery","Travelers' inn","Village musician","Weekly market"], { storageMonths: 2.1, resilienceScore: 51, band: "secure", standing: "Comfortable", prosperity: "Comfortable" }],
];

describe('U3 under the rule: the withdrawn mill moves the roster by itself alone, and the food record and the standing not at all', () => {
  it.each(CASES)('%s', (seed, withdrawn, roster, want) => {
    const s = birth(seed);
    const fs = s.economicState.foodSecurity;
    expect(s.institutions.map((i) => i.name).sort()).toEqual(roster);
    expect(s.institutions.some((i) => i.name === withdrawn)).toBe(false);
    expect({ storageMonths: fs.storageMonths, resilienceScore: fs.resilienceScore, band: fs.foodRecord.band, standing: s.economicState.prosperityStanding, prosperity: s.economicState.prosperity }).toEqual(want);
  }, 60_000);
});
