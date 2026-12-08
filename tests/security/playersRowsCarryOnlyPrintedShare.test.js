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
 * FIGURES unit 6 adds: the governing modifier's identifier rides only where a players' page of that record prints its word
 * (6b, the chair's CHOICE A; births whose ruler carries each printable family's identifier join the sample), and a row carries
 * only the keys a players' reader of the record reads, pinned here by name apart from the module's own lists (6e): every
 * other key leaves, a key a row gains tomorrow leaves too, and the owner's opted-in full share keeps the hidden mark.
 * The keys a DM's edit writes are held by records the DM has edited (the draft's add, a share given, a rename of an added and
 * of a born power): a key a players' reader reads stays (the renamed power's kind; the added power's stored id, which the link
 * index resolves to its card), and the rest leave as every unread key does.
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
import { governingModifierWordsOf, modifierFamilyOf } from '../../src/domain/display/governingModifierWords.js';
import { governingFactionOf } from '../../src/domain/rulingPower.js';
import { INCOME_ROW_KEYS_READ, POWER_ROW_KEYS_READ } from '../../src/domain/display/printedFigures.js';
import { isVeiledPower } from '../../src/domain/people/cardVeil.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { applyFactionRenameToSettlement } from '../../src/domain/factionRename.js';
import { renormalizeFactionPower } from '../../src/generators/power/renormalizeFactionPower.js';
import { powerKindOf } from '../../src/domain/facts/powerKind.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';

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
/**
 * Births whose ruler is written an identifier of each family a players' page can print (arcane, force, faith, commerce): the
 * writer draws one where the ruling category's dial stands above 65 (`generators/power/rulingStructure.js`).
 */
const FAMILY_DIALS = ['priorityMagic', 'priorityMilitary', 'priorityReligion', 'priorityEconomy'];
CORPUS.push(...TIERS.flatMap((tier) => FAMILY_DIALS.map((dial) => ({ seed: `figures-rows-${tier}-${dial}`, tier, extra: { [dial]: 90 } }))));

/**
 * THE KEYS A PLAYERS' ROW MAY CARRY (FIGURES unit 6e), each a key a players' reader of the record reads: pinned here by name,
 * apart from the module's own lists, so a key added to a list without a ruling reds this file.
 */
const INCOME_KEYS = ['source', 'desc', 'percentage', 'isCriminal'];
const POWER_KEYS = ['faction', 'name', 'category', 'desc', 'power', 'powerLabel', 'isGoverning', 'legitimacyCrisis', 'crisisNote', 'modifiers', 'modifier', 'contestsNiche', 'hidden', 'kind', 'id'];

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

/**
 * CONSTRUCTED FAULT ROWS (FIGURES unit 7b, form (a), the chair's ruling 4): a real record with one figure added under a key
 * a players' row keeps (a power's kind), in each shape the number rule walks, so the rule switched off inside a kept key reds
 * the arm. Built in this fixture alone, never in product data. The key names carry no token the sanitizer strips.
 */
const FAULT_SHAPES = Object.freeze({
  'an object\'s own value': (kind) => ({ ...kind, figuresFaultOwn: 7 }),
  'inside a nested object': (kind) => ({ ...kind, figuresFaultNested: { figure: 7 } }),
  'inside a list that is not a face\'s positions': (kind) => ({ ...kind, figuresFaultList: [7] }),
});
/** The first power a players' page prints, on a copy. @param {any} s @returns {{ t: any, f: any }} */
function printedPowerOf(s) {
  const t = structuredClone(s);
  const f = powersOf(t).find((x) => x && typeof x === 'object' && x.hidden !== true && !isVeiledPower(x) && x.isGoverning !== true);
  return { t, f };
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
    // the constructed fault rows (unit 7b): each shape on a real record, the faulted row printed on the roads it reaches
    let faults = 0;
    for (const [shape, add] of Object.entries(FAULT_SHAPES)) for (const { seed, s } of TOWNS.filter((x) => printedPowerOf(x.s).f).slice(0, 2)) {
      const { t, f } = printedPowerOf(s);
      f.kind = add(f.kind ?? {});
      RETURNED.length = 0;
      runRoads(`${seed}-fault`, t);
      if (RETURNED.some((rec) => powersOf(rec).some((r) => r?.faction === f.faction && r.kind))) faults += 1;
      RETURNED.forEach((rec, k) => {
        for (const r of powersOf(rec)) { if (!r || typeof r !== 'object') continue; const fig = figuresBesides(r, 'power'); if (fig.length) bad.push(`${seed} (fault, ${shape}) #${k} power "${r.faction}": ${fig.join(', ')}`); }
      });
    }
    expect(records).toBeGreaterThan(TOWNS.length * 6);
    expect(incomeRows).toBeGreaterThan(500);
    expect(powerRows).toBeGreaterThan(500);
    expect(withheldIncome, 'towns whose players\' page withholds an income row (the arm bites on them)').toBeGreaterThan(0);
    expect(faults, 'fault rows, each shape on two records, whose faulted row a players\' record prints').toBe(Object.keys(FAULT_SHAPES).length * 2);
    expect(bad.slice(0, 20)).toEqual([]);
  }, 1800000);

  test('the exemption\'s edge: on the owner\'s opted-in full share the face\'s list of positions survives whole, and a list that is not a face\'s positions is still emptied', () => {
    const bad = [];
    let witnesses = 0;
    for (const { seed, s } of TOWNS.filter((x) => printedPowerOf(x.s).f).slice(0, 6)) {
      const { t, f } = printedPowerOf(s);
      f.kind = { ...(f.kind ?? {}), dmFace: [0, 2], figuresFaultList: [7] };
      RETURNED.length = 0;
      atRestDossier({ id: seed, public_slug: seed, name: t.name, tier: t.tier, data: t, gallery_share_dm: true });
      const rows = RETURNED.flatMap((rec) => powersOf(rec).filter((r) => r?.faction === f.faction));
      if (!rows.length) continue;
      witnesses += 1;
      for (const r of rows) {
        if (JSON.stringify(r.kind?.dmFace) !== JSON.stringify([0, 2])) bad.push(`${seed} "${f.faction}": the face's positions are ${JSON.stringify(r.kind?.dmFace)}`);
        if (JSON.stringify(r.kind?.figuresFaultList) !== '[]') bad.push(`${seed} "${f.faction}": the other list is ${JSON.stringify(r.kind?.figuresFaultList)}`);
      }
    }
    expect(witnesses, 'full shares that print the power given the face and the other list').toBeGreaterThan(2);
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

  test('the governing modifier\'s identifier rides a players\' record only where a players\' page of that record prints its word (unit 6b, the rest)', () => {
    const bad = [];
    let ownerFamily = 0;
    let unprintable = 0;
    for (const { seed, s } of TOWNS) {
      RETURNED.length = 0;
      runRoads(seed, s);
      const ownerRuler = governingFactionOf(s);
      const family = modifierFamilyOf(ownerRuler?.modifier);
      if (family && family !== 'crime') ownerFamily += 1;
      RETURNED.forEach((rec, k) => {
        const ruler = governingFactionOf(rec);
        const words = governingModifierWordsOf(rec);
        for (const f of powersOf(rec)) {
          if (!f || typeof f !== 'object' || f.modifier == null) continue;
          const prints = words !== '' && !isVeiledPower(ruler) && !isVeiledPower(f) && modifierFamilyOf(f.modifier) !== 'crime'
            && (f === ruler || f.isGoverning === true);
          if (!prints) bad.push(`${seed} #${k} "${f.faction}" ${f.modifier}`);
        }
        // anchored: the owner's identifier, set back on this record's ruler, prints no word here
        if (family && family !== 'crime' && ruler && ruler.faction === ownerRuler.faction) {
          const t = structuredClone(rec);
          governingFactionOf(t).modifier = ownerRuler.modifier;
          if (governingModifierWordsOf(t) === '') unprintable += 1;
        }
      });
    }
    expect(ownerFamily, 'owner records whose ruler carries an identifier of a family a page can print').toBeGreaterThan(0);
    expect(unprintable, 'players\' records whose page cannot print the owner\'s identifier (the arm bites on them)').toBeGreaterThan(0);
    expect(bad.slice(0, 20)).toEqual([]);
  }, 1800000);

  test('an income row and a power row carry only the keys a players\' reader of the record reads, each listed with its reader (unit 6e)', () => {
    const income = new Set(INCOME_KEYS);
    const power = new Set(POWER_KEYS);
    const bad = [];
    let ownerUnread = 0;
    let fullShareHidden = 0;
    const check = (seed, k, rec) => {
      for (const r of incomeOf(rec)) for (const key of Object.keys(r || {})) if (!income.has(key)) bad.push(`${seed} #${k} income "${r?.source}": ${key}`);
      for (const r of powersOf(rec)) for (const key of Object.keys(r && typeof r === 'object' ? r : {})) if (!power.has(key)) bad.push(`${seed} #${k} power "${r.faction}": ${key}`);
    };
    for (const { seed, s } of TOWNS) {
      RETURNED.length = 0;
      runRoads(seed, s);
      RETURNED.forEach((rec, k) => check(seed, k, rec));
      if (incomeOf(s).some((r) => Object.keys(r || {}).some((key) => !income.has(key)))
        || powersOf(s).some((r) => Object.keys(r && typeof r === 'object' ? r : {}).some((key) => !power.has(key)))) ownerUnread += 1;
      // the owner's opted-in full share keeps what its page reads, the hidden mark included
      RETURNED.length = 0;
      atRestDossier({ id: seed, public_slug: seed, name: s.name, tier: s.tier, data: s, gallery_share_dm: true });
      if (RETURNED.some((rec) => powersOf(rec).some((f) => f?.hidden === true))) fullShareHidden += 1;
    }
    // a key a row gains tomorrow leaves, until it is listed with its reader
    let witnesses = 0;
    for (const { seed, s } of TOWNS.slice(0, 6)) {
      const t = structuredClone(s);
      for (const r of incomeOf(t)) r.ledgerWordTomorrow = 'planted';
      for (const r of powersOf(t)) if (r && typeof r === 'object') r.ledgerWordTomorrow = { said: 'planted' };
      RETURNED.length = 0;
      runRoads(`${seed}-tomorrow`, t);
      RETURNED.forEach((rec, k) => check(`${seed}-tomorrow`, k, rec));
      witnesses += 1;
    }
    expect(ownerUnread, 'owner records whose rows carry a key no players\' reader reads (the arm bites on them)').toBeGreaterThan(0);
    expect(fullShareHidden, 'opted-in full shares whose rows keep the hidden mark their page reads').toBeGreaterThan(0);
    expect(witnesses).toBe(6);
    // records a campaign has run first (the world's pulse writes words onto a power row), then every record
    expect(bad.filter((b) => b.includes('-camp-')).slice(0, 20)).toEqual([]);
    expect(bad.slice(0, 20)).toEqual([]);
    // the module's lists are these keys, each with its reader written beside it
    expect(Object.keys(INCOME_ROW_KEYS_READ ?? {}).sort()).toEqual([...INCOME_KEYS].sort());
    expect(Object.keys(POWER_ROW_KEYS_READ ?? {}).sort()).toEqual([...POWER_KEYS].sort());
    for (const reader of [...Object.values(INCOME_ROW_KEYS_READ), ...Object.values(POWER_ROW_KEYS_READ)]) expect(typeof reader === 'string' && reader.length > 0).toBe(true);
  }, 1800000);

  test('a key a DM\'s edit writes and a players\' reader reads stays: a renamed power keeps its kind, a power the DM added resolves to its card by its stored id (unit 6e, the DM\'s edits)', () => {
    const bad = [];
    let kinds = 0;
    let resolved = 0;
    // the kind as it travels: every key but the owner-only verdicts (`dm…`, which the public roads strip)
    const travelling = (kind) => (kind ? Object.fromEntries(Object.entries(kind).filter(([key]) => !key.startsWith('dm'))) : null);
    for (const { seed, s } of TOWNS.filter((t) => !t.seed.includes('-camp-')).filter((_, i) => i % 6 === 3)) {
      // the DM adds a power in the draft, gives it a share, and renames it; and renames a power the birth made
      const added = applyEvent({ settlement: structuredClone(s), systemState: deriveSystemState(s), now: '2026-06-01T00:00:00.000Z',
        event: { id: `evt-${seed}-add`, type: 'ADD_FACTION', targetId: 'faction.Added_Power', payload: {}, description: '' } }).nextSettlement;
      const row = powersOf(added).find((f) => f?.faction === 'Added Power');
      if (!row || typeof row.id !== 'string') { bad.push(`${seed}: the add wrote no id`); continue; }
      row.power = 10;
      added.powerStructure.factions = renormalizeFactionPower(powersOf(added));
      applyFactionRenameToSettlement(added, 'Added Power', 'The Renamed Power', { storeKind: true });
      const born = powersOf(added).find((f) => f && !f.isGoverning && f.faction !== 'The Renamed Power');
      if (born) applyFactionRenameToSettlement(added, born.faction, 'The Renamed Birth', { storeKind: true });
      const storedId = powersOf(added).find((f) => f?.faction === 'The Renamed Power').id;
      const ownerKind = powerKindOf(powersOf(added).find((f) => f?.faction === 'The Renamed Birth'));
      RETURNED.length = 0;
      runRoads(`${seed}-dm`, added);
      RETURNED.forEach((rec, k) => {
        const birthRow = powersOf(rec).find((f) => f?.faction === 'The Renamed Birth');
        if (birthRow && ownerKind) {
          kinds += 1;
          if (JSON.stringify(travelling(powerKindOf(birthRow))) !== JSON.stringify(travelling(ownerKind))) bad.push(`${seed} #${k}: the renamed power's kind`);
        }
        if (powersOf(rec).some((f) => f?.faction === 'The Renamed Power')) {
          resolved += 1;
          if (buildDossierEntityIndex(rec).resolve(storedId)?.label !== 'The Renamed Power') bad.push(`${seed} #${k}: the added power's stored id`);
        }
      });
    }
    expect(kinds, 'players\' records that print a power the DM renamed').toBeGreaterThan(0);
    expect(resolved, 'players\' records that print a power the DM added').toBeGreaterThan(0);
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
