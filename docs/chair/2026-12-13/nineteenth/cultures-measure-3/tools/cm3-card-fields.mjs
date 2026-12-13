#!/usr/bin/env node
/**
 * cm3-card-fields.mjs (CULTURES MEASURE 5, on CULTURES MEASURE 3's lane; a measure, it changes nothing under src or tests).
 *
 *   node docs/chair/2026-12-13/nineteenth/cultures-measure-3/tools/cm3-card-fields.mjs <renderDir> <culture> <field>
 *
 * Births each rendered town of the culture again (the render's own plan rows, as `cm3-naming.mjs` births them) and tallies,
 * for one field of the culture block (`defensePattern`, `sacredLife`, ...): which of the profile's options the town STORES,
 * whether the culture card (`pdf/lib/cultureOnPage.js :: cultureOnPage`) PRINTS it, whether the town holds the militia and
 * the garrison facts (`factsOf(...).defence`), and whether the town is a small place (thorp, hamlet, village: the card
 * prints no raw row there, its ruling (ii)). Read only; writes nothing.
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { generateSettlementPipeline } from '../../../../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../../src/store/configSlice.js';
import { DIALS } from '../../../../../../tests/components/pageCensusWalk.shared.mjs';
import { CULTURE_PROFILES } from '../../../../../../src/data/cultureProfiles.js';
import { cultureOnPage } from '../../../../../../src/pdf/lib/cultureOnPage.js';
import { factsOf } from '../../../../../../src/domain/facts/factsOf.js';

const [dir, culture, field] = process.argv.slice(2);
await loadGenerationLawPayloads();
const plan = [0, 1, 2, 3].flatMap((i) => { try { return JSON.parse(readFileSync(join(resolve(dir), `plan.${i}.json`), 'utf8')); } catch { return []; } });
const rows = plan.filter((r) => { try { return JSON.parse(readFileSync(join(resolve(dir), 'rows', `${r.seed}.json`), 'utf8')).culture === culture; } catch { return false; } });
const opts = (CULTURE_PROFILES[culture][field] || []).map((d) => (typeof d === 'string' ? d : d.text));
const tally = {};
for (const row of rows) {
  const cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: row.size, ...(row.crisis ? { selectedStresses: [row.crisis], selectedStressesRandom: false } : {}), ...(row.over || {}) });
  const town = generateSettlementPipeline(cfg, null, { seed: row.seed, customContent: {} });
  const stored = String((town.culturalIdentity || town.culture || {})[field] ?? '');
  const which = opts.findIndex((o) => stored.includes(o.replace(/\.$/, '')));
  const printed = stored.length > 0 && JSON.stringify(cultureOnPage(town).rows).includes(stored.slice(0, 40));
  const F = factsOf(town);
  const small = ['thorp', 'hamlet', 'village'].includes(String(town.tier).toLowerCase());
  const k = `option ${which < 0 ? 'none' : which + 1} | printed ${printed} | militia ${!!F?.defence?.militia} | garrison ${!!F?.defence?.garrison} | ${small ? 'small place' : 'town and up'}`;
  tally[k] = (tally[k] || 0) + 1;
}
console.log(`cm3-card-fields: ${culture} ${field}, ${rows.length} towns\n`);
for (const [k, n] of Object.entries(tally).sort()) console.log(`${n}\t${k}`);
