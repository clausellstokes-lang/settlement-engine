/**
 * tests/security/playersMakersAtRest.test.js — A MAKER OF A PLAYERS' THING OUTSIDE A PAGE TAKES THE PLAYERS' RECORD AT REST.
 *
 * The makers: the town map's audience projection (`townMap/audienceProjection.js :: projectSettlementForTownMapAudience`)
 * and the town scene's (`townScene/sceneProjection.js :: projectSettlementForScene`), wired or not. For a players' or a
 * public audience each hands on the record the players' page at rest prints (`lib/gallery.js :: atRestDossier`, read by
 * its own door), the map edits it admits beside it; the DM's audience is the owner's record, untouched. The records: births
 * of this file's own, and one of them with a hidden power planted. Every loop collects its cases and asserts once.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { hiddenPowerNamesOf } from '../../src/domain/display/publicSafe.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { projectSettlementForTownMapAudience } from '../../src/domain/townMap/audienceProjection.js';
import { projectSettlementForScene } from '../../src/domain/townScene/sceneProjection.js';
import { namesIn } from '../fixtures/hiddenNameForms.js';

const BIRTHS = Object.freeze([
  { seed: 'feedcure3-birth-2', tier: 'city' },
  { seed: 'feedcure3-birth-7', tier: 'metropolis' },
  { seed: 'feedcure3-birth-9', tier: 'town' },
]);
const PLANTED = 'The Ninefold Veil';

/** The record as a save stores it: its public stamp written (lib/saves.js :: publicProseForRow). */
const saved = (s) => withPublicProse(s, composePublicProse(s));
/** The players' page at rest, by its own door. */
const pageAtRest = (sv) => atRestDossier({ name: sv.name, tier: sv.tier, data: sv }).settlement;
/** A maker's settlement, the map edits it admits set aside (they ride beside the record, by the maker's own wall). */
const recordOf = (out) => { const { mapEdits: _edits, ...rest } = out; return rest; };
const MAKERS = Object.freeze({
  'the town map': (sv, audience) => recordOf(projectSettlementForTownMapAudience(sv, audience)),
  'the town scene': (sv, audience) => recordOf(projectSettlementForScene(sv, null, audience).settlement),
});
const isRec = (v) => v != null && typeof v === 'object' && !Array.isArray(v);

/** @type {Array<{ label: string, sv: any, page: any }>} */
let RECORDS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const born = BIRTHS.map(({ seed, tier }) => ({
    label: seed,
    sv: saved(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal: 80, selectedStresses: ['infiltrated'], selectedStressesRandom: false }), null, { seed })),
  }));
  const planted = structuredClone(born[0].sv);
  planted.powerStructure.factions.push({ faction: PLANTED, hidden: true, power: 15, desc: `${PLANTED} buys the harbour's silence.`, category: 'criminal' });
  RECORDS = [...born, { label: `${BIRTHS[0].seed} with ${PLANTED} hidden`, sv: planted }].map((r) => ({ ...r, page: pageAtRest(r.sv) }));
}, 600000);

describe('a maker of a players\' thing outside a page takes the players\' record at rest', () => {
  test('the records are not vacuous: a hidden power, born figures the page moves, a row the page withholds', () => {
    const hidden = RECORDS.filter((r) => hiddenPowerNamesOf(r.sv).length > 0).map((r) => r.label);
    const figures = RECORDS.filter((r) => JSON.stringify(r.sv.powerStructure.factions.map((f) => f.power))
      !== JSON.stringify(r.page.powerStructure.factions.map((f) => f.power))).map((r) => r.label);
    const rows = RECORDS.filter((r) => (r.sv.economicState?.incomeSources || []).length > (r.page.economicState?.incomeSources || []).length).map((r) => r.label);
    expect(hidden.length).toBeGreaterThanOrEqual(2);
    expect(figures.length).toBeGreaterThanOrEqual(2);
    expect(rows.length).toBeGreaterThanOrEqual(1);
  });

  test('for a players\' or a public audience each maker hands on the record the players\' page at rest prints, byte for byte', () => {
    const moved = [];
    for (const r of RECORDS) for (const [maker, make] of Object.entries(MAKERS)) for (const audience of ['player', 'public']) {
      if (JSON.stringify(make(r.sv, audience)) !== JSON.stringify(r.page)) moved.push(`${maker} (${audience}): ${r.label}`);
    }
    expect(moved).toEqual([]);
  });

  test('absolute: no hidden power in any form, no born figure the page moves, no income row the page does not print', () => {
    const found = [];
    for (const r of RECORDS) {
      const hidden = hiddenPowerNamesOf(r.sv);
      const printed = new Map(r.page.powerStructure.factions.map((f) => [f.faction, f.power]));
      const rows = new Set((r.page.economicState?.incomeSources || []).map((x) => JSON.stringify(x)));
      for (const [maker, make] of Object.entries(MAKERS)) for (const audience of ['player', 'public']) {
        const out = make(r.sv, audience);
        for (const name of namesIn(JSON.stringify(out), hidden)) found.push(`${maker} (${audience}) ${r.label}: names a hidden power (${name.length} letters)`);
        for (const f of (out.powerStructure?.factions || []).filter(isRec)) if (printed.get(f.faction) !== f.power) found.push(`${maker} (${audience}) ${r.label}: a figure the page does not print`);
        for (const x of (out.economicState?.incomeSources || [])) if (!rows.has(JSON.stringify(x))) found.push(`${maker} (${audience}) ${r.label}: an income row the page does not print`);
      }
    }
    expect(found).toEqual([]);
  });

  test('the DM\'s audience is the owner\'s record, untouched', () => {
    const moved = [];
    for (const r of RECORDS) {
      const before = JSON.stringify(r.sv);
      const map = projectSettlementForTownMapAudience(r.sv, 'dm');
      const scene = projectSettlementForScene(r.sv, null, 'dm');
      if (map !== r.sv) moved.push(`the town map: ${r.label}`);
      if (JSON.stringify(recordOf(scene.settlement)) !== JSON.stringify(recordOf(r.sv))) moved.push(`the town scene: ${r.label}`);
      if (JSON.stringify(r.sv) !== before) moved.push(`the record itself: ${r.label}`);
    }
    expect(moved).toEqual([]);
  });
});
