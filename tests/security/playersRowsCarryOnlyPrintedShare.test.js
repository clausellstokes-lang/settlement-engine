/**
 * tests/security/playersRowsCarryOnlyPrintedShare.test.js — A PLAYERS' INCOME ROW AND POWER ROW CARRY NO FIGURE BUT THE SHARE
 * THE PAGE PRINTS (FIGURES, the sixteenth chair's AMEND of 2026-12-06, unit 2).
 *
 * The players' projection ends in `domain/display/printedFigures.js :: withPrintedFigures` (both returns of
 * `galleryVeil.js :: projectShareVeil`, and `publicSafe.js :: publicVeiledRecordOf`). Every record that function returns is
 * captured here, on every road that calls it (the party link at rest, stamped and unstamped, the stamp's own composer and its
 * desks, an unmarked share, each single reveal, the owner's opted-in full share, the veiled record), over births of all six
 * sizes at three criminal dials, some infiltrated, and over the members of campaigns run twelve months at a high criminal dial
 * (the world's pulse writes figures onto a power row). On each: an income row carries no number, at any depth, but its printed
 * `percentage`, and a power row no number but its printed `power`, by rule: a number a row gains tomorrow leaves too. The
 * owner's record keeps every figure it was born with.
 * Every loop collects its cases and asserts once.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

const RETURNED = vi.hoisted(() => /** @type {unknown[]} */ ([]));
vi.mock('../../src/domain/display/printedFigures.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, withPrintedFigures: (/** @type {unknown} */ record) => { const out = real.withPrintedFigures(record); RETURNED.push(out); return out; } };
});

import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { advanceCampaignWorld } from '../../src/domain/worldPulse/index.js';
import { ensureRegionalGraph } from '../../src/domain/region/index.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { corpusKinds } from '../helpers/figuresCorpusKinds.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { publicVeiledRecordOf, toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { defaultVeilFor, projectShareVeil, toggleVeilDelta, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { modifierFamilyOf } from '../../src/domain/display/governingModifierWords.js';
import { isVeiledPower } from '../../src/domain/people/cardVeil.js';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CRIMINAL_DIALS = [10, 50, 90];
/**
 * Every birth of the sample: six sizes, three criminal dials, each with and without the infiltrated stress. The stress is
 * selected by `selectedStresses` with `selectedStressesRandom: false` (the generator's forced pool); it is what makes a hidden
 * power, which the players' page does not print.
 */
const CORPUS = TIERS.flatMap((tier) => CRIMINAL_DIALS.flatMap((crim) => [false, true].map((infiltrated) => ({
  seed: `figures-rows-${tier}-${crim}${infiltrated ? '-inf' : ''}`, tier,
  extra: { priorityCriminal: crim, ...(infiltrated ? { selectedStresses: ['infiltrated'], selectedStressesRandom: false } : {}) },
}))));

/** The campaigns: three members each, the criminal dial high, advanced month by month (the pulse writes onto the rows). */
const CAMPAIGNS = ['village', 'town', 'city', 'metropolis', 'town', 'city', 'metropolis', 'hamlet'].map((tier, c) => ({ c, tier }));
const MEMBERS = ['a', 'b', 'c'];
const MONTHS = 12;
/** @param {{ c: number, tier: string }} campaign @returns {Array<{ seed: string, s: any }>} */
function advancedMembers({ c, tier }) {
  let saves = MEMBERS.map((id, k) => {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal: 92 }), null, { seed: `figures-rows-camp-${c}-${k}`, customContent: {} });
    return { id, name: s.name, phase: 'canon', settlement: s, campaignState: { phase: 'canon', eventLog: [], locks: {} } };
  });
  let campaign = {
    id: `figures-rows-camp-${c}`, name: 'Figures Rows Region', settlementIds: MEMBERS,
    worldState: { rngSeed: `figures-rows-camp-${c}`, tick: 0, stressors: [] },
    regionalGraph: ensureRegionalGraph({ channels: [
      { type: 'trade_route', from: 'a', to: 'b', status: 'confirmed' }, { type: 'trade_route', from: 'b', to: 'c', status: 'confirmed' },
    ] }),
    wizardNews: { currentTick: 0, entries: [] },
  };
  for (let m = 0; m < MONTHS; m += 1) {
    const result = advanceCampaignWorld({ campaign, saves, interval: 'one_month', now: `2026-06-01T00:00:${String(m).padStart(2, '0')}.000Z` });
    campaign = { ...campaign, worldState: result.worldState, regionalGraph: result.regionalGraph, wizardNews: result.wizardNews };
    saves = saves.map((sv) => {
      const u = result.settlementUpdates.find((x) => String(x.saveId) === String(sv.id));
      return u ? { ...sv, settlement: u.settlement } : sv;
    });
  }
  return saves.map((sv) => ({ seed: `figures-rows-camp-${c}-${sv.id}`, s: sv.settlement }));
}

const incomeOf = (rec) => (Array.isArray(rec?.economicState?.incomeSources) ? rec.economicState.incomeSources : []);
const powersOf = (rec) => (Array.isArray(rec?.powerStructure?.factions) ? rec.powerStructure.factions : []);
/** Every number a row carries, anywhere inside it, by path, except at the one key the page prints. */
function figuresBesides(row, printedKey) {
  const out = [];
  const walk = (v, path) => {
    if (typeof v === 'number') { if (path !== printedKey) out.push(path); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, `${path}[${i}]`)); return; }
    if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k);
  };
  walk(row, '');
  return out;
}

/** Every road that hands a players' record through the re-take, for one town. */
function runRoads(seed, s) {
  const row = (data, dm = false) => ({ id: seed, public_slug: seed, name: s.name, tier: s.tier, data, gallery_share_dm: dm });
  const stamped = withPublicProse(structuredClone(s), composePublicProse(s)); // the stamp's composer and its desks
  atRestDossier(row(stamped));
  atRestDossier(row(s));
  atRestDossier(row(s, true)); // the owner's opted-in full share
  const pub = toPublicSafe(s);
  projectShareVeil(pub, null); // a share with no veil mark
  for (const d of defaultVeilFor(pub)) projectShareVeil(pub, writeShareVeil({}, toggleVeilDelta([], d.address, defaultVeilFor(pub))));
  publicVeiledRecordOf(s);
}

/** @type {Array<{ seed: string, s: any, ownerJson: string }>} */
let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = CORPUS.map(({ seed, tier, extra }) => {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...extra }), null, { seed, customContent: {} });
    return { seed, s, ownerJson: JSON.stringify(s) };
  }).concat(CAMPAIGNS.flatMap(advancedMembers).map(({ seed, s }) => ({ seed, s, ownerJson: JSON.stringify(s) })));
}, 600000);

describe('a players\' income row and power row carry no figure but the share the page prints', () => {
  test('the corpus holds every kind it guards: records that hide a power, records a campaign has run, rosters with a fractional figure', () => {
    const kinds = corpusKinds(TOWNS);
    expect(kinds.hiddenPower, 'records that hide a power').toBeGreaterThan(0);
    expect(kinds.campaignRun, 'records a campaign has run').toBeGreaterThan(0);
    expect(kinds.fractional, 'rosters with a fractional figure').toBeGreaterThan(0);
  }, 600000);

  test('every players\' record the re-take returns, on every road: no income or power row carries a figure but its printed share', () => {
    const bad = [];
    let records = 0;
    let incomeRows = 0;
    let powerRows = 0;
    let withheldIncome = 0;
    for (const { seed, s } of TOWNS) {
      RETURNED.length = 0;
      runRoads(seed, s);
      records += RETURNED.length;
      if (RETURNED.some((r) => incomeOf(r).length > 0 && incomeOf(r).length < incomeOf(s).length)) withheldIncome += 1;
      RETURNED.forEach((rec, k) => {
        for (const r of incomeOf(rec)) { incomeRows += 1; const f = figuresBesides(r, 'percentage'); if (f.length) bad.push(`${seed} #${k} income "${r?.source}": ${f.join(', ')}`); }
        for (const r of powersOf(rec)) { if (!r || typeof r !== 'object') continue; powerRows += 1; const f = figuresBesides(r, 'power'); if (f.length) bad.push(`${seed} #${k} power "${r.faction}": ${f.join(', ')}`); }
      });
    }
    expect(records).toBeGreaterThan(TOWNS.length * 6);
    expect(incomeRows).toBeGreaterThan(500);
    expect(powerRows).toBeGreaterThan(500);
    expect(withheldIncome, 'towns whose players\' page withholds an income row (the arm bites on them)').toBeGreaterThan(0);
    expect(bad.slice(0, 20)).toEqual([]);
  }, 1800000);

  test('the governing modifier\'s identifier rides no players\' record whose page cannot print its word: none of the crime family (its word is decided by the hall\'s hold, the owner\'s alone), none on a veiled power', () => {
    const bad = [];
    let ownerCrime = 0;
    let ownerVeiled = 0;
    for (const { seed, s } of TOWNS) {
      RETURNED.length = 0;
      runRoads(seed, s);
      if (powersOf(s).some((f) => f && modifierFamilyOf(f.modifier) === 'crime')) ownerCrime += 1;
      if (powersOf(s).some((f) => f && f.modifier != null && isVeiledPower(f) && f.hidden !== true)) ownerVeiled += 1;
      RETURNED.forEach((rec, k) => {
        for (const f of powersOf(rec)) {
          if (!f || typeof f !== 'object' || f.modifier == null) continue;
          if (modifierFamilyOf(f.modifier) === 'crime' || isVeiledPower(f)) bad.push(`${seed} #${k} "${f.faction}"`);
        }
      });
    }
    // a constructed witness: a veiled power the players' page prints, given an identifier of another family
    let witnesses = 0;
    for (const { seed, s } of TOWNS) {
      const t = structuredClone(s);
      const f = powersOf(t).find((x) => x && typeof x === 'object' && x.hidden !== true && isVeiledPower(x));
      if (!f) continue;
      f.modifier = 'merchant-led';
      RETURNED.length = 0;
      runRoads(`${seed}-witness`, t);
      if (!RETURNED.some((rec) => powersOf(rec).some((x) => x?.faction === f.faction))) continue;
      witnesses += 1;
      RETURNED.forEach((rec, k) => { for (const x of powersOf(rec)) if (x?.faction === f.faction && x.modifier != null) bad.push(`${seed} (witness) #${k} "${x.faction}"`); });
      if (witnesses >= 3) break;
    }
    // anchored: the owner's records carry such identifiers, so the arm has something to keep off the players' record
    expect(ownerCrime, 'owner records whose roster carries a crime-family identifier').toBeGreaterThan(0);
    expect(ownerVeiled, 'owner records whose veiled power carries an identifier').toBeGreaterThan(0);
    expect(witnesses, 'veiled powers the page prints, given an identifier of another family').toBeGreaterThan(0);
    expect(bad.slice(0, 20)).toEqual([]);
  }, 1800000);

  test('the owner\'s record keeps every figure it was born with, on every road', () => {
    const changed = [];
    let ownerIncomeFigures = 0;
    let ownerPowerFigures = 0;
    for (const { seed, s, ownerJson } of TOWNS) {
      runRoads(seed, s);
      if (JSON.stringify(s) !== ownerJson) changed.push(seed);
      ownerIncomeFigures += incomeOf(s).filter((r) => figuresBesides(r, 'percentage').length > 0).length;
      ownerPowerFigures += powersOf(s).filter((r) => r && typeof r === 'object' && figuresBesides(r, 'power').length > 0).length;
    }
    expect(changed).toEqual([]);
    // anchored: the owner's rows do carry figures besides the printed share, so the arm above has something to remove
    expect(ownerIncomeFigures).toBeGreaterThan(0);
    expect(ownerPowerFigures).toBeGreaterThan(0);
  }, 1800000);
});
