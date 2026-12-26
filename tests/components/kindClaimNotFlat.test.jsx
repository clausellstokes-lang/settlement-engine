/** @vitest-environment jsdom */
/**
 * kindClaimNotFlat.test.jsx — FAITH-CURE D-1 (the fifteenth chair's unit of 2026-12-05, on the owner's word "fix those 10 before
 * the release"; vetoable by the owner): the governing line that says ONE kind governs ("Mages govern, and their magic is their
 * claim to rule.") is withheld where the power's first, second and third seat NOBODY of that kind (each card's own
 * `category`). `powerStrata.js :: powerDescShownOf` reads one table (KIND_CLAIM_LINES) for the Power tab's card
 * (PowerStrata.jsx) and the PDF's and the Foundry journal's power slice (viewModel.js :: powerSlice). A mix keeps its line;
 * the rest of the description stands as written; no word is added.
 *
 * The towns are the measure's (ACCEPT A's Create config, seeds ar28-create-<i>; the kind dials' set, ar13d-kinds-<i>), each
 * still flat after D-4 (b), whose pass seats the kind where the power's own members allow (re-keyed by identity at D-4: its
 * first fixtures, Huajin and Khānoasis, now seat a mage and print their line):
 * - Ripavetum (create 231): Merchant oligarchy, its three the wharfinger, the granary keeper and the fuller; the line was its
 *   whole description.
 * - Tarkhanköl (kinds 177): Merchant oligarchy, its three the wharfinger, the granary keeper and the watch captain.
 * - Katolimani (kinds 65): Arcane Senate, its three the librarian, the master of granaries and the workhouse master; the line
 *   was its whole description.
 * - Kept as a mix: ACCEPT A's Novoichi (the wizard beside the granary keeper and the master butcher).
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { derivePowerStrata, KIND_CLAIM_LINES, powerDescShownOf } from '../../src/domain/dossier/powerStrata.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { FactionRow } from '../../src/components/new/tabs/power/PowerStrata.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { churchWordsHeld } from '../../src/domain/display/churchWordCultures.js';
import { ownLineShown } from '../../src/domain/seat/ownLineHolds.js';

afterEach(cleanup);

// RE-AIMED 2026-12-22 (RUN 2, the law of the seat): the lines that claim one kind are the older law's (a government that is itself a
// power), so the four settlements are born under it. Their names are today's of the same seeds (names by people, with accents):
// Ripavetum is Municipiumella, Tarkhanköl Koykala, Katolimani Kallilakkos, Novoichi Starogorsk.
/** @param {any} config */
const olderLaw = (config) => ({ ...birthConfig(config), _seatLawVersion: 2 });
// RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): the seeds before no longer show the case (create-231 and kinds-177 are ruled by a
// Temple Council; kinds-65 seats a mage). Each is the lowest of its own family, the same dials, that does: ripavetum create-1281, Bunurlár (the line the whole
// description); tarkhankol create-478, Wiesenwarden (the line, then a rest; no kinds seed of 0..799 at its dials shows it, so the create family); katolimani
// kinds-2, Maygebeya.
const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** ACCEPT A's plan row w1-town-1's config (the measure's base), the size set per town. */
const CREATE = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded',
  contentBoundaries: null, settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50,
  priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customName: '', customInstitutions: [], customResources: [], customTradeRoutes: [], powerDynamicsConfig: null,
  defenseScenarioConfig: null, ...RIDERS,
});
const MAGES = 'Mages govern, and their magic is their claim to rule.';
const SENATE = 'A senate of senior mages governs; the stronger the mage, the louder the voice.';
const MERCHANTS = 'Wealthy merchants hold exclusive power; political office is effectively purchased through commercial success.';
const OUTPACED = 'They tolerate the criminals\' cut because fighting it costs more than paying it'; // Wiesenwarden's rest (was Koykala's, on the craft guilds)
/** SOUTH ASIAN BUILD 2, U1b (E-157 point 3, signed): in a town of the five cultures that are not European (one of the four
 * here), the church power's description prints the culture's words, as U1's table prints them in that town
 * (`churchLinesElsewhere.js`); the six keep the line as written. */
const CULTURE_WORDS = Object.freeze([["Church holds substantial temporal power; tithes fund civic works and the clergy's opinion", 'The faith holds substantial temporal power; offerings fund civic works and its opinion']]);
/** @param {any} t @param {unknown} desc */
const asWrittenIn = (t, desc) => churchWordsHeld(t) ? String(desc || '') : CULTURE_WORDS.reduce((s, [stored, shown]) => s.replace(stored, shown), String(desc || ''));

/** @param {any} t */
const gov = (t) => t.powerStructure.factions.find((/** @type {any} */ f) => f.isGoverning);
/** The governing card as the Power tab prints it, opened. @param {any} t */
function card(t) {
  const roster = derivePowerStrata(t).roster;
  const i = roster.findIndex((/** @type {any} */ r) => r.faction?.isGoverning);
  const { container } = render(<FactionRow settlement={t} r={roster[i]} i={i} isExp onToggle={() => {}} onJumpToPower={() => {}} />);
  return container.textContent || '';
}
/** The governing card's description in the PDF's (and the Foundry journal's) power slice. @param {any} t */
const pdfDesc = (t) => String(buildViewModel({ settlement: t }).power.factions.find((/** @type {any} */ f) => f.isGoverning)?.description ?? '');

describe('D-1: a one-kind governing line is withheld where the ruling three seat nobody of that kind', () => {
  /** @type {Record<string, any>} */ const town = {};
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    const born = (/** @type {number} */ i, /** @type {string} */ settType) => generateSettlementPipeline(olderLaw({ ...CREATE, settType }), null, { seed: `ar28-create-${i}`, customContent: {} });
    town.ripavetum = born(1281, 'town');
    town.tarkhankol = born(478, 'town');
    // the kind dials' set: the dials as the measure's sha256 of "kinds-65" set them
    town.katolimani = generateSettlementPipeline(olderLaw({ ...CREATE, settType: 'metropolis', _randomizePriorities: false, priorityMagic: 86, priorityReligion: 6, priorityMilitary: 15, priorityEconomy: 26, priorityCriminal: 34 }), null, { seed: 'ar13d-kinds-121', customContent: {} }); // RE-KEYED 2026-12-25: ar13d-kinds-2 (Maygebeya; a mage sits among its three now) -> -121, Phyllhodos, the lowest of the family without one
    town.novoichi = generateSettlementPipeline(olderLaw({ ...CREATE, settType: 'town', population: 1500 }), null, { seed: 'mx99sgwy000dw6uq0d5pm5gk', customContent: {} });
  }, 180000);

  it('the fixtures: each governing line claims a kind its three do not hold (Novoichi: the wizard among them)', () => {
    expect([town.ripavetum.name, town.tarkhankol.name, town.katolimani.name, town.novoichi.name]).toEqual(['Bunurlár', 'Wiesenwarden', 'Phyllhodos', 'Starogorsk']);
    expect(gov(town.ripavetum).desc).toBe(MERCHANTS);
    expect(gov(town.tarkhankol).desc.startsWith(MERCHANTS)).toBe(true);
    expect(gov(town.katolimani).desc).toBe(SENATE);
    expect(gov(town.novoichi).desc.startsWith(MAGES)).toBe(true);
  });

  it('the owner\'s card: the claim is withheld and the rest stands; a mix keeps its line', () => {
    expectAbsentWithAnchor(card(town.tarkhankol), MERCHANTS, OUTPACED, 'Wiesenwarden: no merchant among the three');
    cleanup();
    expectAbsentWithAnchor(card(town.katolimani), SENATE, 'Arcane Senate', 'Phyllhodos: no mage among the three; the card stands without its line');
    cleanup();
    expectAbsentWithAnchor(card(town.ripavetum), MERCHANTS, 'Merchant oligarchy', 'Bunurlár: no merchant among the three; the card stands without its line');
    cleanup();
    expect(card(town.novoichi)).toContain(MAGES);
  });

  it('the PDF (and the Foundry journal, which reads the same slice): the same', () => {
    expect(pdfDesc(town.tarkhankol)).toBe(gov(town.tarkhankol).desc.slice(MERCHANTS.length).trim());
    expect(pdfDesc(town.katolimani)).toBe('');
    expect(pdfDesc(town.ripavetum)).toBe('');
    expect(pdfDesc(town.novoichi)).toBe(gov(town.novoichi).desc);
  });

  // SET TO THE NEW TRUTH 2026-12-25 (SLIPS POWER, the second round): D-1 withholds nothing of another power; its own line is asked of its people, its institutions and its share
  it('the record keeps its line; every other power\'s description is as written, where it holds of the power', () => {
    for (const t of Object.values(town)) {
      for (const f of t.powerStructure.factions.filter((/** @type {any} */ x) => !x.isGoverning)) expect(powerDescShownOf(t, f, f.desc)).toBe(asWrittenIn(t, ownLineShown(t, f, f.desc)));
    }
    expect(gov(town.tarkhankol).desc.startsWith(MERCHANTS)).toBe(true);
  });

  it('the table: every row is a line the generator writes, whole', async () => {
    const { readFileSync } = await import('node:fs');
    const src = readFileSync('src/generators/power/rulingStructure.js', 'utf8');
    for (const [line, kinds] of Object.entries(KIND_CLAIM_LINES)) {
      expect(src.includes(line), line).toBe(true);
      expect(kinds.length).toBeGreaterThan(0);
    }
  });
});
