/**
 * @vitest-environment jsdom
 *
 * tests/pdf/cardVoicePdfSample.test.jsx — ONE RECORD FOR THE PDF's QUOTES AND THE SCREEN's, OVER THE OWNER's SAMPLE (S-G1; the
 * chair's ruling of 04:44 UTC 2026-11-30, at the join with the line at b340f50a0).
 *
 * Since the survey (S-A-2), `generateSettlementPDF` hands the worker `printRecordOf(normalizeSettlement(s), { audience:
 * 'owner' })`, the re-answered final record, and plans the cards' quotes on it, while the screen's slots plan on the record
 * the dossier holds (`OutputContainer.jsx :: voicesAudience`). The screen decides: the PDF's quotes must be the screen's.
 * `cardVoicePdf.test.jsx`'s PARITY case reads `printedQuotesOf` on the bare record, so a drift between the two records
 * would pass it. THIS case reads the quotes the REAL exporter hands the document (the renderer's `pdf` captured, as
 * `fullPdf.smoke.test.js` does), on the sixty towns of the owner's sample (MEASURE-JOIN.md: thirty of C, thirty of V),
 * against the screen's plan on the record itself, every quote but the liar's (print never carries it).
 *
 * R3-5 (a) (READER VOICES 3; the thirteenth chair's unit): the sixty towns run the exporter WITHOUT the DM's rites, so the
 * live export's forwarding of `customTraditions` into the quote plan was held by no test (its mutant, the plan handed `{}`,
 * survived 280). The second case runs the REAL exporter on C dp-city-4, where the DM's rite's own card speaks, with the
 * rite and without it: the two documents' quotes differ, and each equals the screen's plan on the record with the same
 * inputs.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { foldSeat } from '../../src/domain/openSettlement.js'; // the screen holds a forged settlement folded (GOVERNMENT ONE 3)
import { withHistoryShown } from '../../src/domain/display/historyShown.js';

const renderedElements = [];
vi.mock('@react-pdf/renderer', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    pdf: (element) => {
      renderedElements.push(element);
      return { toBlob: async () => new Blob(['%PDF-'], { type: 'application/pdf' }) };
    },
  };
});

/** The owner's sample of sixty (MEASURE-JOIN.md), by corpus; each seed's tier is in its name. */
const SAMPLE_C = Object.freeze(['dp-city-109', 'dp-city-56', 'dp-hamlet-8', 'dp-city-95', 'dp-city-26', 'dp-city-53', 'dp-town-120',
  'dp-metropolis-13', 'dp-village-99', 'dp-town-65', 'dp-metropolis-148', 'dp-town-134', 'dp-town-119', 'dp-town-136', 'dp-village-133',
  'dp-village-106', 'dp-metropolis-14', 'dp-city-32', 'dp-village-62', 'dp-thorp-119', 'dp-city-96', 'dp-town-41', 'dp-metropolis-84',
  'dp-hamlet-136', 'dp-city-89', 'dp-town-64', 'dp-town-25', 'dp-metropolis-31', 'dp-city-77', 'dp-village-91']);
const SAMPLE_V = Object.freeze(['dp-metropolis-138', 'dp-metropolis-15', 'dp-city-9', 'dp-hamlet-104', 'dp-village-147', 'dp-metropolis-135',
  'dp-city-39', 'dp-city-10', 'dp-hamlet-72', 'dp-city-100', 'dp-city-59', 'dp-town-50', 'dp-village-46', 'dp-town-122', 'dp-metropolis-43',
  'dp-metropolis-139', 'dp-metropolis-63', 'dp-city-14', 'dp-metropolis-87', 'dp-city-68', 'dp-city-58', 'dp-village-131', 'dp-town-20',
  'dp-thorp-34', 'dp-metropolis-113', 'dp-metropolis-93', 'dp-metropolis-17', 'dp-hamlet-112', 'dp-city-117', 'dp-city-108']);
/** V's birth config (rmeasure's `plan-V.json`: every row this, with its tier). */
const V_BIRTH = Object.freeze({ population: 1500, tradeRouteAccess: 'random_trade', culture: 'random_culture', contentProfile: 'grounded', contentBoundaries: null,
  settlementAgeMode: 'auto', settlementAgeYears: 0, monsterThreat: 'random_threat', priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50,
  priorityReligion: 50, priorityCriminal: 50, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [],
  nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customName: '', customInstitutions: [], customResources: [],
  customTradeRoutes: [], powerDynamicsConfig: null, defenseScenarioConfig: null, _randomizePriorities: true });

const origCreate = globalThis.URL.createObjectURL;
const origRevoke = globalThis.URL.revokeObjectURL;
beforeAll(() => {
  // jsdom implements neither; the real exporter calls both around the download anchor
  globalThis.URL.createObjectURL = () => 'blob:pdf';
  globalThis.URL.revokeObjectURL = () => {};
});
afterAll(() => {
  globalThis.URL.createObjectURL = origCreate;
  globalThis.URL.revokeObjectURL = origRevoke;
});

describe('the PDF prints the screen\'s quotes on every town of the owner\'s sample (one record decides)', () => {
  it('the sixty towns: the quotes the real exporter hands the document equal the screen plan\'s, every quote but the liar\'s', async () => {
    const pipe = await import('../../src/generators/generateSettlementPipeline.js');
    const dens = await import('../../src/domain/density/densityCreateBoundary.js');
    const { voicePlanOf } = await import('../../src/domain/voices/voicePlan.js');
    const { generateSettlementPDF } = await import('../../src/utils/generateSettlementPDF.js');
    await dens.loadGenerationLawPayloads();
    const towns = [...SAMPLE_C.map((seed) => [seed, {}]), ...SAMPLE_V.map((seed) => [seed, V_BIRTH])];
    expect(towns.length, 'the owner\'s sample').toBe(60);
    /** @type {string[]} */ const failures = [];
    let quotes = 0;
    // seed-loop: collected — each town runs in its own try (the body awaits, so the sync helper cannot take it); every failure is listed and the whole list asserted after the loop
    for (const [seed, extra] of towns) {
      try {
        const settType = seed.split('-')[1];
        const s = pipe.generateSettlementPipeline(dens.birthConfig({ ...extra, settType }), null, { seed, customContent: {} });
        const screen = Object.fromEntries([...voicePlanOf(withHistoryShown(foldSeat(s)), { audience: 'owner' }).quotes.values()].filter((q) => !q.liar) // RE-AIMED (row 665): the page's voices read the history as it is shown
          .map((q) => [`${q.kind}:${q.id}`, { text: q.text, name: q.speaker.name, role: q.speaker.role }]));
        renderedElements.length = 0;
        await generateSettlementPDF(s);
        expect(renderedElements, `${seed}: one document rendered`).toHaveLength(1);
        expect(renderedElements[0].props.voiceQuotes, seed).toEqual(screen);
        quotes += Object.keys(screen).length;
      } catch (e) {
        failures.push(`${seed}: ${String(e?.message || e).slice(0, 400)}`);
      }
    }
    expect(failures).toEqual([]);
    expect(quotes, 'the sample prints quotes (non-vacuity)').toBeGreaterThan(300);
  }, 600_000);
});

describe('R3-5 (a): the live export plans its quotes with the DM\'s rites, as the screen does', () => {
  const CUSTOM = Object.freeze([{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }]);
  it('C dp-city-4 with one custom rite: the quotes the real exporter hands the document differ from those without it, and each equals the screen plan\'s on the record with the same inputs', async () => {
    const pipe = await import('../../src/generators/generateSettlementPipeline.js');
    const dens = await import('../../src/domain/density/densityCreateBoundary.js');
    const { voicePlanOf } = await import('../../src/domain/voices/voicePlan.js');
    const { generateSettlementPDF } = await import('../../src/utils/generateSettlementPDF.js');
    await dens.loadGenerationLawPayloads();
    const s = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'city' }), null, { seed: 'dp-city-4', customContent: {} });
    /** the screen's quotes as the document's map holds them @param {Record<string, unknown>} opts */
    const screenOf = (opts) => Object.fromEntries([...voicePlanOf(foldSeat(s), { audience: 'owner', ...opts }).quotes.values()].filter((q) => !q.liar)
      .map((q) => [`${q.kind}:${q.id}`, { text: q.text, name: q.speaker.name, role: q.speaker.role }]));
    const screenWith = screenOf({ customTraditions: CUSTOM });
    const screenWithout = screenOf({});
    // THE CASE BITES: the rite moves this town's printed page, because its own card speaks
    expect(screenWith, 'the DM\'s rite moves dp-city-4\'s printed quotes').not.toEqual(screenWithout);
    const lantern = voicePlanOf(s, { audience: 'owner', customTraditions: CUSTOM }).cards.find((c) => c.kind === 'tradition' && c.label === 'Lantern Night');
    expect(Object.keys(screenWith), 'why: the rite\'s own card prints a quote').toContain(`tradition:${lantern?.id}`);
    /** the quotes the real exporter hands the document @param {Record<string, unknown>} [options] */
    const exported = async (options) => {
      renderedElements.length = 0;
      await generateSettlementPDF(s, options);
      expect(renderedElements, 'one document rendered').toHaveLength(1);
      return renderedElements[0].props.voiceQuotes;
    };
    const printedWith = await exported({ customTraditions: CUSTOM });
    const printedWithout = await exported();
    expect(printedWith, 'the export with the rite prints other quotes than the export without it').not.toEqual(printedWithout);
    expect(printedWith, 'with the rite: the screen\'s plan with the rite').toEqual(screenWith);
    expect(printedWithout, 'without: the screen\'s plan without it').toEqual(screenWithout);
  }, 120_000);
});
