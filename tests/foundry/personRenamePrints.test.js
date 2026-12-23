/**
 * tests/foundry/personRenamePrints.test.js — POINT 124d, K12: WHAT A RENAMED PERSON's TOWN PRINTS. READER 124c named the
 * PDF bytes and the Foundry zip NOT CHECKED. Both exports are built from one view model (`pdf/lib/viewModel.js ::
 * buildViewModel`, over the normalized record), so the old name is gone from the view model the PDF draws from and from the
 * very bytes of the Foundry zip (store-only, so its pages are plain UTF-8 inside it). The PDF's own bytes (its text is
 * painted as glyph ids) are read by the lane's measure with `pdftotext`, not here.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { applyNpcRenameToSettlement } from '../../src/domain/factionRename.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildFoundryModuleFiles } from '../../src/foundry/moduleBuilder.js';
import { buildZip } from '../../src/foundry/zip.js';

const NEW = 'Odalric Venn';
/** @type {Record<string, any>} */ const born = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.C = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: 'dp-town-2', customContent: {} });
  born.V = generateSettlementPipeline(birthConfig({ settType: 'city' }), null, { seed: 'dp-city-78', customContent: {} });
}, 120_000);

/** @param {any} s */
const printsOf = (s) => {
  const settlement = normalizeSettlement(s);
  const vm = buildViewModel({ settlement, aiSettlement: null, aiDailyLife: null, narrativeMode: false, systemState: null, eventLog: [], phase: 'draft', campaign: null });
  const zip = new TextDecoder('utf-8', { fatal: false }).decode(buildZip(buildFoundryModuleFiles({ settlement, vm }).files));
  return { vm: JSON.stringify(vm), zip };
};
/**
 * the person most named by the record's sentences, of those whose name stands in nobody else's: a father's name in a child's
 * ("Teja" in "Lāl son of Teja") is the child's own name and stays (81215189b0, R126, gave the city V both) @param {any} s
 */
const mostNamed = (s) => {
  const text = JSON.stringify(s);
  const names = (s.npcs || []).map((/** @type {any} */ n) => String(n.name));
  return names.filter((/** @type {string} */ name) => !names.some((/** @type {string} */ other) => other !== name && other.includes(name))).sort((a, b) => text.split(b).length - text.split(a).length)[0];
};

describe('K12: a renamed person\'s town prints the new name in the PDF\'s view model and the Foundry zip', () => {
  for (const k of ['C', 'V']) {
    it(`${k}: the old name prints nowhere; the new one prints`, () => {
      const who = mostNamed(born[k]);
      const before = printsOf(born[k]);
      // anchored: the born town's zip prints the person in a sentence, not only as a name field
      expect(before.zip.split(who).length - 1, `${k}: the premise: the zip names "${who}" more than once`).toBeGreaterThan(1);
      const rec = JSON.parse(JSON.stringify(born[k]));
      applyNpcRenameToSettlement(rec, who, NEW);
      const after = printsOf(rec);
      expect(after.vm.includes(who), `${k}: the view model the PDF draws`).toBe(false);
      expect(after.zip.includes(who), `${k}: the Foundry zip's bytes`).toBe(false);
      expect(after.zip.split(NEW).length - 1, `${k}: the new name stands where the old one did`).toBeGreaterThanOrEqual(before.zip.split(who).length - 1);
    });
  }
});
