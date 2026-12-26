/**
 * tests/security/printedFiguresOnPlayersPage.test.js — EVERY SHARE A PLAYERS' PAGE PRINTS IS A SHARE OF THE ROWS THAT PAGE
 * PRINTS, AND THEY SUM TO 100 (FIGURES, the fifteenth chair's ruling ARM P of 2026-12-05).
 *
 * The players' projection ends in `domain/display/printedFigures.js :: withPrintedFigures` (both returns of
 * `galleryVeil.js :: projectShareVeil`, and `publicSafe.js :: publicVeiledRecordOf`). Held here:
 *   - the helper: one function on every players' record (the stored figures come back where they already are whole numbers
 *     summing to 100, a consequence, never a branch); integer largest remainder; a tie to the earlier printed row; one row 100;
 *   - every players' record of the corpus, stamped and unstamped, at rest and under every single reveal: each family sums to
 *     100, its band words read off its shares by the births' ladder, and the owner's record is untouched;
 *   - the twin: a town and the same town without the rows its page does not print give the same printed figures;
 *   - under any share, a page prints every row it prints at rest, save the service rows (and the exports read off them) a
 *     share hides;
 *   - the stamp's sentences about these families read the rows the page prints;
 *   - nothing on the players' path writes a share or a band word outside the helper; a town and its twin without the rows
 *     its page does not print stamp the same page; the player-view search ranks only rows the page prints;
 *   - a family the page cannot compute is silent: neither its rows nor its share; the old save shape passes as stored.
 * Every loop collects its cases and asserts once.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe, publicVeiledRecordOf } from '../../src/domain/display/publicSafe.js';
import { PUBLIC_PROSE_LAW, publicProseOf, withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { applyVeil, CARD_KINDS, defaultVeilFor, isHideable, isVeiled, projectShareVeil, resolveVeil, toggleVeilDelta, veilChronicle, veilGroupingsOf, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { exportsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { sharesOfPrinted, withPrintedFigures } from '../../src/domain/display/printedFigures.js';
import { isOldPowerShape, keepOneDominant, powerLabelOf } from '../../src/domain/factions/powerBands.js';
import { incomeMixPoolKey } from '../../src/domain/display/stateProse/economyStateProse.js';
import { governingSharePoolKey } from '../../src/domain/display/stateProse/powerStateProse.js';
import { searchDossier } from '../../src/domain/dossier/dossierSearch.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** The pinned corpus: half at the store's dials, half at the criminal dial; and the named case figures-metropolis-30. */
/** The older law: a settlement saved under it may hold a hidden power of the forge's own; the first thirty are of today and hold none. */
const OLDER = { _seatLawVersion: 2 };
const CORPUS = [
  ...Array.from({ length: 30 }, (_, i) => ({ seed: `printed-figures-${i}`, tier: TIERS[i % 6], extra: {} })),
  ...Array.from({ length: 30 }, (_, i) => ({ seed: `printed-figures-crim-${i}`, tier: TIERS[i % 6], extra: { priorityCriminal: 60 + (i * 7) % 41 }, law: OLDER })),
  { seed: 'figures-metropolis-30', tier: 'metropolis', extra: {}, law: OLDER },
];

const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const incomeOf = (rec) => (Array.isArray(rec?.economicState?.incomeSources) ? rec.economicState.incomeSources : []);
const powersOf = (rec) => (Array.isArray(rec?.powerStructure?.factions) ? rec.powerStructure.factions : []);
const row = (seed, s, data) => ({ id: seed, public_slug: seed, name: s.name, tier: s.tier, data, gallery_share_dm: false });

/** Every players' record of a town: stamped and unstamped at rest, and stamped under each single reveal. */
function playersRecordsOf(seed, s) {
  const stamped = withPublicProse(s, composePublicProse(s));
  const out = [['stamped at rest', atRestDossier(row(seed, s, stamped)).settlement], ['unstamped at rest', atRestDossier(row(seed, s, s)).settlement],
    ['unmarked', projectShareVeil(toPublicSafe(s), null)], ['veiled record', publicVeiledRecordOf(s)]];
  const pub = toPublicSafe(s);
  for (const d of defaultVeilFor(pub)) out.push([`reveal ${d.address}`, projectShareVeil(pub, writeShareVeil({}, toggleVeilDelta([], d.address, defaultVeilFor(pub))))]);
  return out;
}

/** @type {Array<{ seed: string, s: any, ownerJson: string }>} */
let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = CORPUS.map(({ seed, tier, extra, law }) => {
    const s = generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...extra }), ...law }, null, { seed, customContent: {} });
    return { seed, s, ownerJson: JSON.stringify(s) };
  });
}, 600000);

describe('the helper: every share a players\' page prints is a share of the rows that page prints, and they sum to 100', () => {
  test('rows that already are whole numbers summing to 100 come back as they are: a consequence of the one function, never a branch', () => {
    expect(sharesOfPrinted([{ p: 60 }, { p: 40 }], 'p')).toEqual([60, 40]);
    const rec = { economicState: { incomeSources: [{ percentage: 70 }, { percentage: 30 }] }, powerStructure: { factions: [{ power: 100, powerLabel: 'Dominant' }] } };
    const out = withPrintedFigures(rec);
    expect(out).toEqual(rec);
    expect(out).not.toBe(rec); // the function ran: no page passes through as stored
  });
  test('the largest remainder in integer arithmetic; a tie goes to the earlier printed row; one row is 100', () => {
    expect(sharesOfPrinted([{ p: 1 }, { p: 1 }, { p: 1 }], 'p')).toEqual([34, 33, 33]);
    expect(sharesOfPrinted([{ p: 10 }, { p: 20 }, { p: 30 }], 'p')).toEqual([17, 33, 50]);
    expect(sharesOfPrinted([{ p: 83 }], 'p')).toEqual([100]);
    expect(sharesOfPrinted([{ p: 45 }, { p: 22 }], 'p')).toEqual([67, 33]);
  });
  test('the helper keeps the order of the shares: a larger stored share never prints smaller', () => {
    const swapped = [];
    for (const rows of [[{ p: 18 }, { p: 17 }, { p: 30 }, { p: 5 }], [{ p: 45 }, { p: 22 }, { p: 9 }, { p: 9 }], [{ p: 1 }, { p: 2 }, { p: 3 }]]) {
      const out = /** @type {number[]} */ (sharesOfPrinted(rows, 'p'));
      rows.forEach((a, i) => rows.forEach((b, j) => { if (a.p > b.p && out[i] < out[j]) swapped.push(`${a.p}>${b.p}`); }));
    }
    expect(swapped).toEqual([]);
  });
  test('a family it cannot read (no rows, a zero total, a figure that is not a finite number of zero or more) is left as it stands', () => {
    expect(sharesOfPrinted([], 'p')).toBeNull();
    expect(sharesOfPrinted([{ p: 0 }, { p: 0 }], 'p')).toBeNull();
    expect(sharesOfPrinted([{ p: Number.NaN }, { p: 3 }], 'p')).toBeNull();
    expect(sharesOfPrinted([{ p: -1 }, { p: 3 }], 'p')).toBeNull();
    // by the AMEND of 2026-12-06 (unit 3), a finite figure that is not whole is read by the same rule
    expect(sharesOfPrinted([{ p: 2.5 }, { p: 3 }], 'p')).toEqual([45, 55]);
  });
  test('the band words are read off the printed shares by the births\' own ladder', () => {
    const out = withPrintedFigures({ powerStructure: { factions: [{ power: 40, powerLabel: 'Dominant' }, { power: 20, powerLabel: 'Significant' }] } });
    expect(out.powerStructure.factions.map((f) => [f.power, f.powerLabel])).toEqual([[67, 'Dominant'], [33, 'Strong']]);
  });
});

describe('the projection\'s end keeps what the veil hid', () => {
  test('every players\' record is veiled as the veil left it: the groupings it hid, and the houses the chronicle withholds', () => {
    const bad = [];
    let hiddenHouses = 0;
    for (const { seed, s } of TOWNS) { // seed-loop: collected
      const pub = toPublicSafe(s);
      const defaults = defaultVeilFor(pub);
      const chronicle = (s.institutions || []).map((h) => ({ narrativeSummary: `Word came from ${h.name} at dawn.` }));
      const shares = [[], ...defaults.slice(0, 3).map((d) => toggleVeilDelta([], d.address, defaults))];
      for (const deltas of shares) {
        const veiled = applyVeil(pub, resolveVeil(defaults, deltas));
        const page = projectShareVeil(pub, writeShareVeil({}, deltas));
        if (JSON.stringify(veilGroupingsOf(page)) !== JSON.stringify(veilGroupingsOf(veiled))) bad.push(`${seed} ${JSON.stringify(deltas)}: groupings`);
        const kept = veilChronicle(page, chronicle).length;
        const keptByVeil = veilChronicle(veiled, chronicle).length;
        hiddenHouses += chronicle.length - keptByVeil;
        if (kept !== keptByVeil) bad.push(`${seed} ${JSON.stringify(deltas)}: chronicle ${kept} vs ${keptByVeil}`);
      }
      const atRest = atRestDossier(row(seed, s, s)).settlement;
      if (!isVeiled(atRest, 'block:defense.criminalStructure')) bad.push(`${seed}: the criminal structure is not veiled at rest`);
    }
    expect(hiddenHouses).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 600000);
});

describe('a family the page cannot compute is silent', () => {
  test('an unreadable family (empty, zero, not finite, below zero) is absent from every players\' record, and the owner\'s record is untouched', () => {
    // A players' page prints a share only when it can compute it from the rows it prints; where it cannot, it prints neither
    // the rows nor the share. Three plants per family, on a born town. (By the AMEND of 2026-12-06, unit 3, a figure that is
    // finite and not whole is read by the same rule: tests/security/fractionalRosterPrints.test.js.)
    const base = TOWNS.find(({ s }) => incomeOf(s).length > 1 && powersOf(s).length > 1);
    expect(base).toBeTruthy();
    /** @type {Array<[string, (s: any) => void, 'income' | 'powers']>} */
    const PLANTS = [
      ['income empty', (s) => { s.economicState.incomeSources = []; }, 'income'],
      ['income zero', (s) => { for (const r of incomeOf(s)) r.percentage = 0; }, 'income'],
      ['income not finite', (s) => { incomeOf(s)[0].percentage = Number.POSITIVE_INFINITY; }, 'income'],
      ['powers empty', (s) => { s.powerStructure.factions = []; }, 'powers'],
      ['powers zero', (s) => { for (const f of powersOf(s)) f.power = 0; }, 'powers'],
      ['powers below zero', (s) => { powersOf(s)[0].power = -1; }, 'powers'],
      ['powers a word', (s) => { powersOf(s)[0].power = 'dominant'; }, 'powers'],
    ];
    const bad = [];
    for (const [plant, write, family] of PLANTS) {
      const s = structuredClone(base.s);
      write(s);
      const ownerJson = JSON.stringify(s);
      const pages = [['unstamped at rest', atRestDossier(row(base.seed, s, s)).settlement], ['unmarked', projectShareVeil(toPublicSafe(s), null)], ['veiled record', publicVeiledRecordOf(s)]];
      for (const [state, page] of pages) {
        const rows = family === 'income' ? incomeOf(page) : powersOf(page);
        if (rows.length) bad.push(`${plant} ${state}: ${rows.length} rows printed`);
        const other = family === 'income' ? powersOf(page) : incomeOf(page);
        const otherKey = family === 'income' ? 'power' : 'percentage';
        if (!other.length || sum(other.map((r) => r[otherKey])) !== 100) bad.push(`${plant} ${state}: the other family moved`);
      }
      if (JSON.stringify(s) !== ownerJson) bad.push(`${plant}: the owner's record moved`);
    }
    expect(bad).toEqual([]);
  });

  test('the old shape (every power a word) is the one predicate\'s; its boundary', () => {
    const fam = (powers) => ({ powerStructure: { factions: powers.map((power, i) => ({ faction: `P${i}`, power })) } });
    const printed = (powers) => powersOf(withPrintedFigures(fam(powers))).map((f) => f.power);
    expect(isOldPowerShape(fam(['dominant', 'rising']).powerStructure.factions)).toBe(true);
    expect(printed(['dominant', 'rising'])).toEqual(['dominant', 'rising']); // the old shape: as stored
    expect(isOldPowerShape(fam(['dominant', 30]).powerStructure.factions)).toBe(false);
    expect(printed(['dominant', 30])).toEqual([]); // one number among words: silent
    expect(isOldPowerShape(fam([60, 40]).powerStructure.factions)).toBe(false);
    expect(printed([60, 40])).toEqual([60, 40]); // all numbers and whole: read
    expect(isOldPowerShape(fam([60.5, 39.5]).powerStructure.factions)).toBe(false);
    expect(printed([60.5, 39.5])).toEqual([61, 39]); // a fraction: read by the same rule, the tie to the earlier row (the AMEND, unit 3)
    expect(isOldPowerShape(fam([60, Number.NaN]).powerStructure.factions)).toBe(false);
    expect(printed([60, Number.NaN])).toEqual([]); // a figure not finite: silent
    expect(isOldPowerShape([])).toBe(false);
  });

  test('OPEN ITEM, not a design: a town saved in the old shape prints its powers on a players\' page as it did before this unit', () => {
    // The old save shape stores a standing word in `power`. Until that shape is migrated, its rows pass as they passed at
    // 6761973cb9: the names and the stored words, no band word added.
    const FIXTURES = [
      ['tests/fixtures/legacy-saves/april-2026-v1.json', 0, [['The Peat Moot', 'dominant'], ["Tanners' Compact", 'rising']]],
      ['tests/fixtures/legacy-saves/april-2026-v1.json', 1, [['Kelderhouse', 'dominant'], ['The Amber Ring', 'significant']]],
      ['tests/fixtures/save-museum/02-v2-draft-2026-06.json', 0, [['The Peat Moot', 'dominant'], ["Tanners' Compact", 'rising']]],
      ['tests/fixtures/save-museum/03-campaign-canon-2026-07.json', 0, [['Kelderhouse', 'dominant'], ['The Amber Ring', 'significant']]],
    ];
    const bad = [];
    for (const [file, i, expected] of FIXTURES) {
      const stored = JSON.parse(readFileSync(join(ROOT, file), 'utf8'))[i].settlement;
      const ownerJson = JSON.stringify(stored);
      const page = atRestDossier({ id: `old-${i}`, public_slug: `old-${i}`, name: stored.name, tier: stored.tier, data: stored, gallery_share_dm: false }).settlement;
      const rows = powersOf(page);
      const got = rows.map((f) => [f.faction ?? f.name, f.power]);
      if (JSON.stringify(got) !== JSON.stringify(expected)) bad.push(`${file}[${i}]: ${JSON.stringify(got)}`);
      if (rows.some((f) => Object.hasOwn(f, 'powerLabel'))) bad.push(`${file}[${i}]: a band word added`);
      if (!isOldPowerShape(powersOf(stored))) bad.push(`${file}[${i}]: not the old shape`);
      if (JSON.stringify(stored) !== ownerJson) bad.push(`${file}[${i}]: the owner's record moved`);
    }
    expect(bad).toEqual([]);
  });
});

describe('every players\' record of the corpus', () => {
  test('each printed family sums to 100, its band words read its shares, and the owner\'s record is untouched', () => {
    const bad = [];
    let records = 0;
    for (const { seed, s, ownerJson } of TOWNS) { // seed-loop: collected
      for (const [state, rec] of playersRecordsOf(seed, s)) {
        records += 1;
        for (const [family, rows, key] of [['income', incomeOf(rec), 'percentage'], ['powers', powersOf(rec), 'power']]) {
          if (rows.length === 0) continue;
          const total = sum(rows.map((r) => r[key]));
          if (total !== 100) bad.push(`${seed} ${state} ${family}: ${total}`);
        }
        const powers = powersOf(rec).map((f) => ({ power: f.power, powerLabel: powerLabelOf(f.power) }));
        keepOneDominant(powers);
        if (powersOf(rec).some((f, i) => f.powerLabel !== powers[i].powerLabel)) bad.push(`${seed} ${state}: a band word its share does not read`);
      }
      if (JSON.stringify(s) !== ownerJson) bad.push(`${seed}: the owner's record moved`);
    }
    expect(records).toBeGreaterThan(TOWNS.length * 4);
    expect(bad).toEqual([]);
  }, 600000);

  test('no players\' record of the corpus carries a family whose rows sum to zero', () => {
    const zero = [];
    for (const { seed, s } of TOWNS) { // seed-loop: collected
      for (const [state, rec] of playersRecordsOf(seed, s).slice(0, 4)) {
        if (incomeOf(rec).length && sum(incomeOf(rec).map((r) => r.percentage)) === 0) zero.push(`${seed} ${state} income`);
        if (powersOf(rec).length && sum(powersOf(rec).map((f) => f.power)) === 0) zero.push(`${seed} ${state} powers`);
      }
    }
    expect(zero).toEqual([]);
  }, 600000);

  test('the corpus is not vacuous: pages whose printed rows are fewer than the owner\'s, in both families', () => {
    const fewer = { income: 0, powers: 0 };
    for (const { seed, s } of TOWNS) {
      const page = atRestDossier(row(seed, s, s)).settlement;
      if (incomeOf(page).length < incomeOf(s).length) fewer.income += 1;
      if (powersOf(page).length < powersOf(s).length) fewer.powers += 1;
    }
    expect(fewer.income).toBeGreaterThanOrEqual(5);
    expect(fewer.powers + fewer.income).toBeGreaterThan(fewer.income - 1);
  });

  test('the twin: the same town without the rows its page does not print gives the same printed figures', () => {
    const differ = [];
    for (const { seed, s } of TOWNS) { // seed-loop: collected
      const page = atRestDossier(row(seed, s, s)).settlement;
      const twin = structuredClone(s);
      const kept = new Set(incomeOf(page).map((r) => r.source));
      twin.economicState.incomeSources = incomeOf(s).filter((r) => kept.has(r.source));
      const keptPowers = new Set(powersOf(page).map((f) => f.faction ?? f.name));
      if (twin.powerStructure) twin.powerStructure.factions = powersOf(s).filter((f) => keptPowers.has(f.faction ?? f.name) || (!!f.isGoverning && powersOf(page).some((p) => p.isGoverning)));
      const twinPage = atRestDossier(row(seed, twin, twin)).settlement;
      const figures = (rec) => JSON.stringify([incomeOf(rec).map((r) => [r.source, r.percentage]), powersOf(rec).map((f) => [f.faction ?? f.name, f.power, f.powerLabel])]);
      if (figures(page) !== figures(twinPage)) differ.push(seed);
    }
    expect(differ).toEqual([]);
  }, 600000);

  test('under any share, a page prints every row it prints at rest, save the service rows (and the exports read off them) a share hides', () => {
    // THE STATEMENT, exactly: under any share (each default reveal alone, all of them, and each admissible hide the owner may
    // add), a players' page prints every income row, power, house and chain it prints at rest. A share that hides services
    // (one house's, `field:institution:<id>:services`, or every house's, `class:institution:services`) removes those service
    // rows, and the exports the page reads off services; nothing else a share does removes a row of these families.
    const lost = [];
    let hides = 0;
    for (const { seed, s } of TOWNS) { // seed-loop: collected
      const pub = toPublicSafe(s);
      const rest = projectShareVeil(pub, writeShareVeil({}, []));
      const keys = (rec) => ({ income: incomeOf(rec).map((r) => r.source), powers: powersOf(rec).map((f) => f.faction ?? f.name), houses: (rec.institutions || []).map((h) => h.name),
        chains: (rec.economicState?.activeChains || []).map((c) => c?.chainId), services: Object.values(rec.availableServices || {}).flat().map((v) => `${v?.name ?? v}@${v?.institution ?? ''}`),
        exports: exportsAsPrinted(rec) });
      const atRest = keys(rest);
      const defaults = defaultVeilFor(pub);
      const byDefault = new Set(defaults.map((d) => d.address));
      let all = [];
      for (const d of defaults) all = toggleVeilDelta(all, d.address, defaults);
      /** @type {Array<[string, Array<{ address: string, hidden: boolean }>]>} */
      const shares = [...defaults.map((d) => [d.address, toggleVeilDelta([], d.address, defaults)]), ['all reveals', all]];
      const addresses = [
        ...(rest.institutions || []).slice(0, 8).flatMap((h) => Object.keys(CARD_KINDS.institution.fields).map((f) => `field:institution:${CARD_KINDS.institution.idOf(h)}:${f}`)),
        ...powersOf(rest).slice(0, 4).flatMap((x) => Object.keys(CARD_KINDS.faction.fields).map((f) => `field:faction:${CARD_KINDS.faction.idOf(x)}:${f}`)),
        ...Object.entries(CARD_KINDS).flatMap(([kind, k]) => Object.keys(k.fields).map((f) => `class:${kind}:${f}`)),
      ].filter((a) => isHideable(a, pub) && !byDefault.has(a));
      for (const a of addresses) shares.push([a, [{ address: a, hidden: true }]]);
      hides += addresses.length;
      for (const [address, deltas] of shares) {
        const under = keys(projectShareVeil(pub, writeShareVeil({}, deltas)));
        const servicesHide = address === 'class:institution:services' ? '' : /^field:institution:(.+):services$/.exec(address)?.[1];
        const hiddenHouse = servicesHide ? (rest.institutions || []).find((h) => CARD_KINDS.institution.idOf(h) === servicesHide)?.name : null;
        for (const family of Object.keys(atRest)) {
          const have = new Set(under[family]);
          for (const k of atRest[family].filter((x) => !have.has(x))) {
            const allowed = (family === 'services' && servicesHide !== undefined && (servicesHide === '' || k.endsWith(`@${hiddenHouse}`)))
              || (family === 'exports' && servicesHide !== undefined);
            if (!allowed) lost.push(`${seed} ${address} ${family}: ${k}`);
          }
        }
      }
    }
    expect(hides).toBeGreaterThan(100);
    expect(lost).toEqual([]);
  }, 600000);

  test('where nothing is withheld and the stored figures are whole numbers summing to 100, the printed figures are the stored ones; the standing word alone is read off the share', () => {
    // RULE A, as ruled: every field equal to the stored one EXCEPT `powerStructure.factions[].powerLabel`, which every players'
    // record reads off its printed share (and, by the AMEND of 2026-12-06, the figure a row was born with besides its share).
    // The powerLabel exception falls on the day births write the word after their last power write.
    const bad = [];
    let whole = 0;
    for (const { seed, s } of TOWNS) { // seed-loop: collected
      const page = atRestDossier(row(seed, s, s)).settlement;
      if (incomeOf(page).length !== incomeOf(s).length || powersOf(page).length !== powersOf(s).length) continue;
      const wholeHundred = (rows, key) => rows.every((r) => Number.isInteger(r[key])) && sum(rows.map((r) => r[key])) === 100;
      if (!wholeHundred(incomeOf(s), 'percentage') || !wholeHundred(powersOf(s), 'power')) continue; // the roster off 100: the next test
      whole += 1;
      const strip = (rows) => rows.map(({ powerLabel, ...rest }) => rest);
      const base = projectShareVeil(toPublicSafe(s), writeShareVeil({}, []));
      // the AMEND of 2026-12-06: a players' row carries no figure but its printed share, so the stored row is read without the
      // one figure it was born with besides it (tests/security/playersRowsCarryOnlyPrintedShare.test.js)
      const asPrinted = (rows) => rows.map(({ weight, ...rest }) => rest);
      if (JSON.stringify(incomeOf(page)) !== JSON.stringify(asPrinted(incomeOf(s).filter((r) => incomeOf(page).some((p) => p.source === r.source))))) bad.push(`${seed}: income`);
      if (JSON.stringify(strip(powersOf(page)).map((f) => f.power)) !== JSON.stringify(strip(powersOf(s)).map((f) => f.power))) bad.push(`${seed}: powers`);
      if (JSON.stringify({ ...base, powerStructure: { ...base.powerStructure, factions: strip(powersOf(base)) } })
        !== JSON.stringify({ ...page, powerStructure: { ...page.powerStructure, factions: strip(powersOf(page)) } })) bad.push(`${seed}: another field moved`);
    }
    expect(whole).toBeGreaterThan(10);
    expect(bad).toEqual([]);
  }, 600000);

  test('a stored roster that does not sum to 100 (built by hand: the corpus holds none) prints whole shares summing to 100 on every players\' page', () => {
    // No town of the corpus stores a family off 100, so one is built by hand: a town that withholds nothing in either family,
    // its largest income row and its largest power each one point lower (each family stored at 99). The one function runs on
    // every players' page alike, so the page that withholds nothing prints the shares of its rows too: a point on one row.
    const found = TOWNS.find(({ seed, s }) => {
      const page = atRestDossier(row(seed, s, s)).settlement;
      return incomeOf(page).length === incomeOf(s).length && incomeOf(s).length > 1
        && powersOf(page).length === powersOf(s).length && powersOf(s).length > 1;
    });
    expect(found).toBeTruthy();
    const s = structuredClone(found.s);
    const lower = (rows, key) => { const at = rows.reduce((m, r, i) => (r[key] > rows[m][key] ? i : m), 0); rows[at][key] -= 1; return at; };
    const incomeAt = lower(incomeOf(s), 'percentage');
    const powerAt = lower(powersOf(s), 'power');
    expect(sum(incomeOf(s).map((r) => r.percentage))).toBe(99);
    expect(sum(powersOf(s).map((f) => f.power))).toBe(99);
    const ownerJson = JSON.stringify(s);
    const bad = [];
    for (const [state, page] of playersRecordsOf(`${found.seed}-99`, s)) {
      for (const [family, rows, key] of [['income', incomeOf(page), 'percentage'], ['powers', powersOf(page), 'power']]) {
        if (!rows.length) continue;
        if (!rows.every((r) => Number.isInteger(r[key]))) bad.push(`${state} ${family}: a share that is not whole`);
        if (sum(rows.map((r) => r[key])) !== 100) bad.push(`${state} ${family}: sums ${sum(rows.map((r) => r[key]))}`);
      }
    }
    const page = atRestDossier(row(`${found.seed}-99`, s, s)).settlement;
    expect(incomeOf(page).map((r) => r.percentage)).toEqual(incomeOf(s).map((r, i) => r.percentage + (i === incomeAt ? 1 : 0)));
    expect(powersOf(page).map((f) => f.power)).toEqual(powersOf(s).map((f, i) => f.power + (i === powerAt ? 1 : 0)));
    expect(JSON.stringify(s)).toBe(ownerJson);
    expect(bad).toEqual([]);
  }, 600000);

  test('one law: the standing word is the same function of the printed share on a page that withholds a power and on one that withholds none', () => {
    const kinds = { withholds: 0, withholdsNoneAndStoredDiffers: 0 };
    const bad = [];
    // RE-AIMED 2026-12-23 (51275a65a2: a birth stores the band of its stored share, so no town of the corpus stores a word that differs from its page's):
    // a page saved before that day may hold another word, so one is laid by hand, the first town that withholds no power with its first power's word changed.
    const whole = TOWNS.find(({ seed, s }) => powersOf(s).length > 1 && powersOf(atRestDossier(row(seed, s, s)).settlement).length === powersOf(s).length);
    const older = structuredClone(whole.s);
    powersOf(older)[0].powerLabel = powersOf(older)[0].powerLabel === 'Suppressed' ? 'Dominant' : 'Suppressed';
    for (const { seed, s } of [...TOWNS, { seed: `${whole.seed}-saved-before`, s: older }]) { // seed-loop: collected
      const page = atRestDossier(row(seed, s, s)).settlement;
      const ladder = powersOf(page).map((f) => ({ power: f.power, powerLabel: powerLabelOf(f.power) }));
      keepOneDominant(ladder);
      if (powersOf(page).some((f, i) => f.powerLabel !== ladder[i].powerLabel)) bad.push(seed);
      if (powersOf(page).length < powersOf(s).length) kinds.withholds += 1;
      else if (powersOf(s).some((f, i) => f.powerLabel !== ladder[i]?.powerLabel)) kinds.withholdsNoneAndStoredDiffers += 1;
    }
    expect(kinds.withholds).toBeGreaterThan(0);
    expect(kinds.withholdsNoneAndStoredDiffers).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 600000);

  test('the named case figures-metropolis-30: its printed band words read its printed shares', () => {
    const { s } = TOWNS.find((t) => t.seed === 'figures-metropolis-30');
    const page = atRestDossier(row('figures-metropolis-30', s, s)).settlement;
    expect(powersOf(page).length).toBeLessThan(powersOf(s).length);
    expect(sum(powersOf(page).map((f) => f.power))).toBe(100);
    expect(powersOf(page).map((f) => f.powerLabel)).toEqual(powersOf(page).map((f) => powerLabelOf(f.power)));
  });
});

describe('the stamp\'s sentences about these families read the rows the page prints', () => {
  test('the income-mix band and the governing-share lens read the players\' records\' own figures', () => {
    const bad = [];
    for (const { seed, s } of TOWNS) { // seed-loop: collected
      const served = projectShareVeil(toPublicSafe(s), writeShareVeil({}, []));
      const veiled = publicVeiledRecordOf(s);
      const page = atRestDossier(row(seed, s, s)).settlement;
      if (incomeMixPoolKey(incomeOf(served)) !== incomeMixPoolKey(incomeOf(page))) bad.push(`${seed}: mix`);
      if (sum(incomeOf(served).map((r) => r.percentage)) !== (incomeOf(served).length ? 100 : 0)) bad.push(`${seed}: served income`);
      if (powersOf(veiled).length && sum(powersOf(veiled).map((f) => f.power)) !== 100) bad.push(`${seed}: veiled powers`);
      if (governingSharePoolKey(powersOf(veiled)) !== governingSharePoolKey(powersOf(page))) bad.push(`${seed}: governing share`);
    }
    expect(bad).toEqual([]);
  }, 600000); // the limit its siblings over the whole corpus hold
});

describe('a stamp of an older law', () => {
  test('reads the rungs about the printed figures as absent, on every players\' page alike; a stamp of this law reads them', () => {
    const bad = [];
    let shown = 0;
    const BOUND = ['incomeMix', 'stabilityLens', 'successionRisk', 'successionHold'];
    for (const { seed, s } of TOWNS.slice(0, 24)) { // seed-loop: collected
      const stamp = composePublicProse(s);
      if (stamp?.law !== PUBLIC_PROSE_LAW) bad.push(`${seed}: the stamp carries no law`);
      const older = { ...stamp }; delete older.law;
      for (const site of ['economy:economics', 'power:desk']) {
        const now = publicProseOf({ publicProse: stamp }, site) || {};
        const then = publicProseOf({ publicProse: older }, site) || {};
        for (const k of BOUND) {
          if (now[k] != null) shown += 1;
          if (Object.hasOwn(then, k)) bad.push(`${seed} ${site}.${k}: an older law's rung read`);
        }
        for (const k of Object.keys(now).filter((k) => !BOUND.includes(k))) if (JSON.stringify(now[k]) !== JSON.stringify(then[k])) bad.push(`${seed} ${site}.${k}: another rung moved`);
      }
    }
    expect(shown).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 600000);

  test('the law is the law\'s constant, the same on every save; a page reads it only as present and current or not, never by its rows', () => {
    const BOUND = ['incomeMix', 'stabilityLens', 'successionRisk', 'successionHold'];
    const withholds = ({ seed, s }) => {
      const page = atRestDossier(row(seed, s, s)).settlement;
      return incomeOf(page).length < incomeOf(s).length || powersOf(page).length < powersOf(s).length;
    };
    const W = TOWNS.find(withholds);
    const N = TOWNS.find((t) => !withholds(t));
    expect(W && N).toBeTruthy();
    const [a, b] = [composePublicProse(W.s), composePublicProse(N.s)];
    expect(typeof a.law).toBe('number');
    expect(a.law).toBe(PUBLIC_PROSE_LAW);
    expect(b.law).toBe(a.law); // two saves, one that withholds rows and one that withholds none: the identical marker
    // Written once, as the constant; read once, as equality with the constant.
    const code = (file) => readFileSync(join(ROOT, file), 'utf8').split('\n').filter((l) => !/^\s*(?:\*|\/\/|\/\*)/.test(l)).join('\n');
    const composer = code('src/components/new/publicProseCompose.js');
    expect(composer.match(/\blaw\s*:/g)).toEqual(['law:']);
    expect(composer).toContain('law: PUBLIC_PROSE_LAW,');
    const reader = code('src/domain/display/publicProse.js');
    expect(reader.match(/\.law\b/g)).toEqual(['.law']);
    expect(reader).toContain('.law === PUBLIC_PROSE_LAW;');
    // On a page that withholds and on one that withholds none alike: an older stamp is silent in the four rungs, this law's speaks.
    let spoke = 0;
    const bad = [];
    for (const { seed, s } of [W, N]) {
      const stamp = composePublicProse(s);
      const older = { ...stamp }; delete older.law;
      const current = atRestDossier(row(seed, s, withPublicProse(s, stamp))).settlement;
      const old = atRestDossier(row(seed, s, withPublicProse(s, older))).settlement;
      for (const site of ['economy:economics', 'power:desk']) {
        const now = publicProseOf(current, site) || {};
        const then = publicProseOf(old, site) || {};
        for (const k of BOUND) {
          if (now[k] != null) spoke += 1;
          if (then[k] != null) bad.push(`${seed} ${site}.${k}`);
        }
      }
    }
    expect(spoke).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  }, 600000);
});

describe('the guards', () => {
  test('nothing on the players\' path writes a share or a band word outside the helper', () => {
    const PATH = ['src/domain/display/galleryVeil.js', 'src/domain/display/veilWithheld.js', 'src/domain/display/publicSafe.js', 'src/lib/gallery.js',
      'src/domain/display/printedFigures.js', 'src/domain/factions/powerBands.js'];
    /** The writes allowed: the helper's own, and the band ladder's one-Dominant pass it calls. */
    const ALLOWED = Object.freeze({
      'src/domain/display/printedFigures.js': [
        'for (const row of rows) row.powerLabel = powerLabelOf(/** @type {number} */ (row.power));',
      ],
      'src/domain/factions/powerBands.js': ["ranked.forEach((f, i) => { if (i > 0 || tie) f.powerLabel = 'Strong'; });"],
    });
    const WRITE = /\.(?:percentage|power|powerLabel)\s*=(?!=)|(?<![\w'":.-])(?:percentage|power|powerLabel)\s*:\s*(?![\s/]*\*)/;
    const found = [];
    for (const file of PATH) {
      const lines = readFileSync(join(ROOT, file), 'utf8').split('\n').map((l) => l.trim()).filter((l) => !l.startsWith('*') && !l.startsWith('//') && !l.startsWith('/*'));
      for (const l of lines) if (WRITE.test(l) && !(ALLOWED[file] || []).includes(l)) found.push(`${file}: ${l.slice(0, 120)}`);
    }
    expect(found).toEqual([]);
  });

  test('the withheld-row twin: a town and its twin without the rows its page does not print stamp the same page', () => {
    // Every stamped sentence, whatever layer it reads (the desks, the facts beneath them), reads the rows the page prints:
    // a town and the same town without its withheld income rows and withheld powers compose the same players' stamp.
    // (A power the births mint hidden is held apart: the guard 'a hidden power has one writer and one category'.)
    const differ = [];
    let twins = 0;
    for (const { seed, s } of TOWNS) { // seed-loop: collected
      const page = atRestDossier(row(seed, s, s)).settlement;
      const kept = new Set(incomeOf(page).map((r) => r.source));
      const keptPowers = new Set(powersOf(page).map((f) => f.faction ?? f.name));
      const withheld = incomeOf(s).filter((r) => !kept.has(r.source)).length + powersOf(s).filter((f) => f?.hidden !== true && !keptPowers.has(f.faction ?? f.name)).length;
      if (!withheld) continue;
      twins += 1;
      const twin = structuredClone(s);
      twin.economicState.incomeSources = incomeOf(s).filter((r) => kept.has(r.source));
      if (twin.powerStructure) twin.powerStructure.factions = powersOf(s).filter((f) => f?.hidden === true || keptPowers.has(f.faction ?? f.name) || (!!f.isGoverning && powersOf(page).some((p) => p.isGoverning)));
      const a = JSON.stringify(composePublicProse(s)?.blocks ?? null);
      const b = JSON.stringify(composePublicProse(twin)?.blocks ?? null);
      if (a !== b) {
        const A = composePublicProse(s)?.blocks || {}; const B = composePublicProse(twin)?.blocks || {};
        const sites = [...new Set([...Object.keys(A), ...Object.keys(B)])].filter((k) => JSON.stringify(A[k]) !== JSON.stringify(B[k]));
        differ.push(`${seed}: ${sites.join(', ')}`);
      }
    }
    expect(twins).toBeGreaterThan(5);
    expect(differ).toEqual([]);
  }, 600000);

  test('the player-view search ranks only rows the page prints (the helper keeps the shares\' order, so its ranking by share stands)', () => {
    const bad = [];
    for (const { seed, s } of TOWNS) { // seed-loop: collected
      const page = atRestDossier(row(seed, s, s)).settlement;
      const printed = new Set([...(page.institutions || []).map((h) => h.name), ...powersOf(page).map((f) => f.faction ?? f.name)]);
      const owners = new Set([...(s.institutions || []).map((h) => h.name), ...powersOf(s).map((f) => f.faction ?? f.name)]);
      for (const q of ['guild', 'house', 'council', 'market']) {
        const res = searchDossier(page, q, { playerView: true, publicDossier: true });
        const hits = (res?.groups || []).flatMap((g) => g.objects.flatMap((o) => o.names)).filter((n) => owners.has(n));
        for (const n of hits) if (!printed.has(n)) bad.push(`${seed} "${q}": ${n}`);
      }
    }
    expect(bad).toEqual([]);
  }, 600000);
  test('a hidden power has one writer and one category (the named limit F5-H, held by message)', () => {
    // Pinned precondition: the one place a power is minted hidden, and the category it is minted in. A second writer, or a
    // second category, turns this red: re-measure F5-H before it ships.
    const ONE_MINT = "pushPoolNamed(factions, 'other', 15, 'An external interest with its own people placed inside the settlement. Its presence is not known to the settlement.', { hidden: true }),";
    /** The other writes of `hidden: true` in src: none of them mints a power (a person's ledger leg, a transit flag, a veil delta, a card's allegiance, the mark on a copy that is served: it mints nothing and writes no stored record). */
    const NOT_A_POWER = Object.freeze({
      'src/domain/worldPulse/npcLedger.js': ['if (r.hidden === true) leg.hidden = true;'],
      'src/domain/worldPulse/npcCirculationTransit.js': ['hidden = true;'],
      'src/domain/worldPulse/namedPersonTransit.js': ['if (a.hidden === true) leg.hidden = true;'],
      'src/domain/display/galleryVeil.js': ['if (ov.revealDm === false) cardDeltas.push({ address: `card:npc:${key}`, hidden: true });'],
      'src/domain/people/allegiance.js': ['return { power: a.power, rank: null, share: a.share, hidden: true };'],
      'src/domain/display/unseenCaptureIds.js': ['return { ...value, powerStructure: { ...ps, factions: ps.factions.map((f) => (marks(f) ? { ...f, hidden: true, ...(carry.length ? { formerNames: carry } : {}) } : f)) } };'],
      'src/components/editKit/editKitState.js': [': [...rest, { address, hidden: true }];'],
      // a hide the stored row holds, kept when an older copy of the page is written: an address, no power
      'src/domain/display/rumorLift.js': ['keep.push({ address, hidden: true });'],
      // the fold of an older roster: the hide a taken-out row holds goes to the row that takes its place, so the fold opens nothing
      'src/domain/seat/foldSeat.js': ['if (council.hidden === true) target.hidden = true;'],
      // 2026-12-26: an empty <i> laid on the page for a moment to read its colours, and taken away again: no power and no record
      'src/lib/edgeSeeds.js': ["const at = wash ? document.body.appendChild(Object.assign(document.createElement('i'), { className: 'page-wash', hidden: true })) : el;"],
      'src/components/townPages/carryHides.js': ["const asCards = writingsOf(late).filter((w) => w.type === 'field' && w.hidden).map((w) => ({ address: `card:${w.kind}:${w.id}`, hidden: true }));"],
    });
    const WRITE = /\bhidden\s*[:=]\s*(?:true|!0)\b/;
    const found = [];
    for (const rel of readdirSync(join(ROOT, 'src'), { recursive: true })) {
      const file = join('src', String(rel));
      if (!/\.(?:js|jsx|mjs)$/.test(file)) continue;
      for (const raw of readFileSync(join(ROOT, file), 'utf8').split('\n')) {
        const l = raw.trim();
        if (l.startsWith('*') || l.startsWith('//') || l.startsWith('/*') || !WRITE.test(l)) continue;
        if (file === 'src/generators/power/stressFactions.js' && l === ONE_MINT) continue;
        if ((NOT_A_POWER[file] || []).includes(l)) continue;
        found.push(`${file}: ${l.slice(0, 140)}`);
      }
    }
    const minter = readFileSync(join(ROOT, 'src/generators/power/stressFactions.js'), 'utf8');
    expect(minter.split('\n').filter((l) => l.trim() === ONE_MINT)).toHaveLength(1);
    const codeNamingHidden = minter.split('\n').map((l) => l.trim()).filter((l) => /\bhidden\b/.test(l) && !l.startsWith('*') && !l.startsWith('//') && !l.startsWith('/*'));
    expect(codeNamingHidden).toEqual([ONE_MINT]); // the minter names `hidden` in code once: no variable carries it to a second mint
    expect(found).toEqual([]);
    // By execution: every hidden power the corpus mints is of that category.
    const other = [];
    for (const { seed, s } of TOWNS) for (const f of powersOf(s)) if (f?.hidden === true && f.category !== 'other') other.push(`${seed}: ${f.category}`); // seed-loop: collected
    expect(other).toEqual([]);
    expect(TOWNS.slice(0, 30).flatMap(({ s }) => powersOf(s)).filter((f) => f?.hidden), 'a settlement of today holds no hidden power').toEqual([]);
  });
});
