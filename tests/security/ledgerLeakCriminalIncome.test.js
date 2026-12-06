/**
 * tests/security/ledgerLeakCriminalIncome.test.js — THE LEDGER LEAK, unit 6d (the chair's ruling
 * LL-12, client-only as LL-7 and LL-11 are): THE CRIMINAL INCOME ROW whose label the generator
 * derives from roster houses.
 *
 * The generator labels the criminal income row from the roster's criminal houses (a guild gives
 * "Thieves' Guild Revenue"; a guild and a market "Criminal Syndicate Revenue"; smuggling or fronts
 * "Smuggling Network Revenue"). The default veil hides those houses whole, and LL-7 removes their
 * names from the economy, but the ROW kept the label they gave it: the reader found r2-8279
 * (metropolis Eldfoss), "Thieves' guild (powerful)" and "Whisper market" hidden whole, no power of
 * the name, and the reader's Economics tab printing "Thieves' Guild Revenue" under Income Sources.
 *
 * LL-12: such a row is withheld for an audience when no SHOWN house raises a flag that gives it its
 * label (by provenance: the generator's own rule, domain/criminalIncome.js, one spelling) and no
 * visible power carries the name (LL-11 (2) stands). A row no house labels stays; a label two
 * flags give stays while a shown house raises either (the mixed case). Both directions.
 *
 * 6i (LL-12 completed, the thirteenth chair, 2026-11-30): two holes, both ruled in.
 *   (a) THE MIXED CASE. The row is served only when the label the ONE labelling function gives for
 *       the SHOWN houses EQUALS the row's label (`criminalIncomeLabel(flags(shown)) !== source`
 *       withholds): r2-11, "Underground city" opened alone, "Assassins' guild" hidden whole, no
 *       longer prints "Criminal Syndicate Revenue … guild-organised fencing".
 *   (b) THE BLOCK. Every criminal income row (`isCriminal`, any label, the generic ones too) quotes
 *       the black-market capture share in its sentence, the figure the default grouping
 *       `block:power.criminalUnderside` hides; so every such row belongs to that block and leaves
 *       with it (the block's own remover, the one spelling). At rest a shared page shows NO criminal
 *       income row. The block opened, (a) and 6d's house rule decide the house-labelled rows and the
 *       generic row is served. The branch arms below therefore judge (a) and 6d with the block OPEN.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import {
  galleryPayloadFor, projectShareVeil, applyVeil, resolveVeil, defaultVeilFor, writeShareVeil, readShareMode,
} from '../../src/domain/display/galleryVeil.js';
import {
  criminalIncomeFlags, criminalIncomeLabel, criminalIncomeDesc, criminalIncomeLabelFlags, criminalIncomeRowUnlabelled,
} from '../../src/domain/criminalIncome.js';
import { INCOME_ROW_KEYS_READ } from '../../src/domain/display/printedFigures.js';

const json = (v) => JSON.parse(JSON.stringify(v));
const GUILD = "Thieves' Guild Revenue";
/**
 * A born row as a players' page carries it: no figure but its printed share (FIGURES, the AMEND of 2026-12-06, unit 2), and
 * only the keys a players' reader reads, each as born (FIGURES unit 6e: `INCOME_ROW_KEYS_READ`); every other key leaves.
 */
const asPrinted = (row) => Object.fromEntries(Object.entries(row).filter(([k]) => Object.hasOwn(INCOME_ROW_KEYS_READ, k)));
/** The keys the rows carry that no players' reader reads: each must be absent from a players' page. */
const keysLeft = (rows) => rows.flatMap((r) => Object.keys(r).filter((k) => !Object.hasOwn(INCOME_ROW_KEYS_READ, k)));
/** A row without its figure (FIGURES: a players' page prints each row's share of the rows it prints). */
const figureless = (row) => ({ ...asPrinted(row), percentage: undefined });
/** The shares the players' page prints on the found towns, as measured on the figures lane (they sum to 100). */
const SHARES_8279 = [24, 16, 13, 10, 7, 6, 5, 5, 5, 5, 4];
const SHARES_R2_11 = [23, 13, 9, 8, 7, 6, 6, 5, 5, 5, 5, 5, 3];
const crimRow = (doc) => (doc?.economicState?.incomeSources || []).find(r => r && r.isCriminal) || null;
const sources = (doc) => (doc?.economicState?.incomeSources || []).map(r => r.source);

// The reader's page: src/lib/gallery.js :: sanitizeDossier's expression (that module needs the network client).
function readerPage(row) {
  const o = row.gallery_member_overrides;
  const share = readShareMode(o);
  const source = share.mode === 'snapshot' && share.snapshot ? share.snapshot : row.data;
  return projectShareVeil(toPublicSafe(source, { full: row.gallery_share_dm === true, memberOverrides: o }), o);
}
const liveRow = (data, deltas = []) => ({ data, gallery_share_dm: false, gallery_member_overrides: writeShareVeil({}, deltas) });
const snapshotRow = (data, deltas = []) => ({
  data, gallery_share_dm: false,
  gallery_member_overrides: writeShareVeil({}, deltas, { mode: 'snapshot', at: '2026-11-30T00:00:00.000Z', snapshot: galleryPayloadFor(data, {}) }),
});
const openedHouses = (data) => defaultVeilFor(galleryPayloadFor(data, {}))
  .filter(d => d.address.startsWith('card:institution:')).map(d => ({ address: d.address, hidden: false }));
/** 6i: the capture reading opened by the DM (the default grouping that hides the capture share). */
const BLOCK = 'block:power.criminalUnderside';
const BLOCK_OPEN = { address: BLOCK, hidden: false };

describe('LL-12 on the found town: r2-8279 (metropolis Eldfoss), the reader\'s own birth', () => {
  // scripts/deep-profile-generations.mjs :: configForIndex(8279), seed r2-8279 (the reader's plan i = 11 + 53k, k = 156).
  const born = json(generateSettlementPipeline(
    { settType: 'metropolis', culture: 'norse', monsterThreat: 'plagued', _randomizePriorities: true, terrainOverride: 'hills', tradeRouteAccess: 'mountain_pass' },
    null, { seed: 'r2-8279', customContent: {} },
  ));

  it('the town is the found shape: the row is born, its guild hidden whole at rest, no power of the name', () => {
    const row = crimRow(born);
    expect(row?.source).toBe(GUILD);
    const page = readerPage(liveRow(born));
    const shown = new Set((page.institutions || []).map(h => h.name));
    const hidden = (born.institutions || []).map(h => h.name).filter(n => !shown.has(n));
    expect(hidden).toEqual(expect.arrayContaining(["Thieves' guild (powerful)", 'Whisper market']));
    expect((page.powerStructure?.factions || []).map(f => f.name).filter(n => /thieves/i.test(n))).toEqual([]);
  });

  it('at rest the reader\'s page serves no row the hidden guild labels (live, the frozen copy, a fresh share)', () => {
    const others = sources(born).filter(s => s !== GUILD);
    for (const page of [readerPage(liveRow(born)), readerPage(snapshotRow(born)), projectShareVeil(galleryPayloadFor(born, {}), writeShareVeil({}, []))]) {
      expect(sources(page)).toEqual(others);
      expect(JSON.stringify(born)).toContain(GUILD);
      // anchored: the line above shows the label in the born town this page is projected from
      expect(JSON.stringify(page)).not.toContain(GUILD);
      // every row left is a born row; its figure is its share of the rows the page prints (FIGURES, the fifteenth chair's ARM P)
      expect(page.economicState.incomeSources.map(figureless)).toEqual(born.economicState.incomeSources.filter(r => r.source !== GUILD).map(figureless));
      expect(keysLeft(page.economicState.incomeSources)).toEqual([]);
      expect(page.economicState.incomeSources.map(r => r.percentage)).toEqual(SHARES_8279);
    }
  });

  it('opened again by the DM (the houses AND the capture reading), the row returns exactly as born (both directions)', () => {
    const page = readerPage(liveRow(born, [...openedHouses(born), BLOCK_OPEN]));
    expect(page.economicState.incomeSources).toEqual(born.economicState.incomeSources.map(asPrinted));
    expect(readerPage(snapshotRow(born, [...openedHouses(born), BLOCK_OPEN])).economicState.incomeSources).toEqual(born.economicState.incomeSources.map(asPrinted));
    expect(keysLeft(born.economicState.incomeSources).length).toBeGreaterThan(0);
    // anchored: the line above shows the born rows carry keys no players' reader reads; each is absent from the page
    expect(keysLeft(page.economicState.incomeSources)).toEqual([]);
    expect(keysLeft(readerPage(snapshotRow(born, [...openedHouses(born), BLOCK_OPEN])).economicState.incomeSources)).toEqual([]);
    // 6i (b): the houses opened and the capture reading left closed, the row stays withheld (it quotes the hidden share)
    expect(crimRow(born)?.source).toBe(GUILD);
    // anchored: the line above shows the row born in this town
    expect(crimRow(readerPage(liveRow(born, openedHouses(born))))).toBeNull();
  });

  it("the DM's own views keep it: full: true and the DM share's payload", () => {
    expect(crimRow(toPublicSafe(born, { full: true }))?.source).toBe(GUILD);
    expect(crimRow(galleryPayloadFor(born, { shareDm: true }))?.source).toBe(GUILD);
    // "Reveal DM-private content" does not open a house the veil hides: that reader's page still
    // hides the guild whole, so LL-12 acts there as LL-7 does; opened, the row is back.
    expect(crimRow(readerPage({ ...liveRow(born), gallery_share_dm: true }))).toBeNull();
    expect(crimRow(readerPage({ ...liveRow(born, [...openedHouses(born), BLOCK_OPEN]), gallery_share_dm: true }))?.source).toBe(GUILD);
  });
});

describe('LL-12, every branch of the house rule (synthetic towns; the capture reading OPENED, 6i)', () => {
  // a power's name stands at `powerStructure.factions[].faction` (as born) and at the served
  // roster's `factions[].name`; `roster` puts powers on the second road only.
  const town = ({ houses, crim, row, factions = [], roster = [], bmc = 15 }) => ({
    name: 'X', tier: 'city',
    institutions: houses.map(([name, category]) => ({ name, category })),
    powerStructure: { factions: factions.map(faction => ({ faction })) },
    ...(roster.length ? { factions: roster.map(name => ({ name })) } : {}),
    economicState: {
      incomeSources: [{ source: 'Market Taxes', percentage: 80, desc: 'Stalls.' }, { ...row, percentage: 20, isCriminal: row.isCriminal ?? true }],
      safetyProfile: { blackMarketCapture: bmc, criminalInstitutions: crim },
    },
  });
  /** the default veil with the DM's deltas; `served` opens the capture reading (6i (b)), so the house rule alone acts */
  const veiled = (s, deltas = []) => { const pub = toPublicSafe(s); return applyVeil(pub, resolveVeil(defaultVeilFor(pub), deltas)); };
  const served = (s) => sources(veiled(s, [BLOCK_OPEN]));
  const GUILD_HOUSE = [["Thieves' guild chapter", 'criminal']];

  it('a guild hidden whole, no power of the name: the guild row goes and only it', () => {
    const s = town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD } });
    expect(served(s)).toEqual(['Market Taxes']);
    const out = veiled(s, [BLOCK_OPEN]);
    expect(out.economicState.incomeSources[0]).toEqual(s.economicState.incomeSources[0]); // no percentage recomputed
  });

  it('opened: the same town serves the row as unveiled (both directions)', () => {
    const s = town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD } });
    const pub = toPublicSafe(s);
    const open = defaultVeilFor(pub).filter(d => d.address.startsWith('card:institution:')).map(d => ({ address: d.address, hidden: false }));
    expect(applyVeil(pub, resolveVeil(defaultVeilFor(pub), [...open, BLOCK_OPEN])).economicState.incomeSources).toEqual(pub.economicState.incomeSources);
  });

  it('LL-11 (2) stands: a visible power carrying the name keeps the row', () => {
    expect(served(town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD }, factions: ["Thieves' Guild"] })))
      .toEqual(['Market Taxes', GUILD]);
    // THE CLOSE (2026-12-02): on the working line the retired roster `factions[]` is not served (PEOPLE-LAND M-2), so a
    // power standing ONLY there is shown to no reader and carries no name: the row goes.
    expect(served(town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD }, roster: ["Thieves' Guild"] })))
      .toEqual(['Market Taxes']);
    // a power whose name only shares a word does not carry the name
    expect(served(town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD }, factions: ['Merchant Guilds'] })))
      .toEqual(['Market Taxes']);
  });

  it('a shown house of the same name still labels it (one hidden, one shown)', () => {
    expect(served(town({ houses: [["Thieves' guild chapter", 'criminal'], ["Thieves' guild chapter", 'trade']], crim: ["Thieves' Guild Chapter"], row: { source: GUILD } })))
      .toEqual(['Market Taxes', GUILD]);
  });

  it('Criminal Syndicate Revenue: both labelling houses hidden, it goes; 6i (a) THE MIXED CASE goes too; both shown, it stays', () => {
    const SYN = 'Criminal Syndicate Revenue';
    const both = town({ houses: [["Thieves' guild chapter", 'criminal'], ['Black market bazaar', 'criminal']], crim: ["Thieves' Guild Chapter", 'Black Market Bazaar'], row: { source: SYN } });
    expect(served(both)).toEqual(['Market Taxes']);
    // the market shown, the guild hidden whole: the shown houses give "Black Market Revenue", not the row's label
    const marketShown = town({ houses: [["Thieves' guild chapter", 'criminal'], ['Black market bazaar', 'trade']], crim: ["Thieves' Guild Chapter", 'Black Market Bazaar'], row: { source: SYN } });
    expect(served(marketShown)).toEqual(['Market Taxes']);
    // the guild shown, the market hidden whole: the shown houses give "Thieves' Guild Revenue", not the row's label
    const guildShown = town({ houses: [["Thieves' guild chapter", 'trade'], ['Black market bazaar', 'criminal']], crim: ["Thieves' Guild Chapter", 'Black Market Bazaar'], row: { source: SYN } });
    expect(served(guildShown)).toEqual(['Market Taxes']);
    // both opened by the DM: the shown houses give the row's very label, and it is served
    const houses = defaultVeilFor(toPublicSafe(both)).filter(d => d.address.startsWith('card:institution:')).map(d => ({ address: d.address, hidden: false }));
    expect(houses).toHaveLength(2);
    expect(sources(veiled(both, [...houses, BLOCK_OPEN]))).toEqual(['Market Taxes', SYN]);
    // one opened alone (either one): the other flag's every house still hidden, the row goes
    for (const one of houses) expect(sources(veiled(both, [one, BLOCK_OPEN]))).toEqual(['Market Taxes']);
  });

  it('Smuggling Network Revenue: a hidden smuggler labels it and goes; a shown smuggler still labels it (a front labels nothing: the line\'s TAIL-DEFECON-2)', () => {
    const SMG = 'Smuggling Network Revenue';
    // THE CLOSE (2026-12-02): the working line's rule (TAIL-DEFECON-2, B05884): a front business is not a smuggling
    // house, so master's "hidden front" arm is re-cast on a hidden smuggling ring; the front's own case is pinned below.
    expect(served(town({ houses: [['Smuggling ring', 'criminal']], crim: ['Smuggling Ring'], row: { source: SMG } }))).toEqual(['Market Taxes']);
    expect(served(town({ houses: [['Smuggling ring', 'criminal'], ['Smuggling operation', 'trade']], crim: ['Smuggling Ring', 'Smuggling Operation'], row: { source: SMG } })))
      .toEqual(['Market Taxes', SMG]);
    // a hidden front gives no smuggling label, so by provenance it does not withhold such a row
    expect(served(town({ houses: [['Front businesses', 'criminal']], crim: ['Front Businesses'], row: { source: SMG } }))).toEqual(['Market Taxes', SMG]);
  });

  it('a row no house labels stays (the generic shadow-economy row, its only criminal house hidden; the capture reading open)', () => {
    const SH = 'Shadow Economy (untaxed)';
    expect(served(town({ houses: [['Underground city', 'criminal']], crim: ['Underground City'], row: { source: SH }, bmc: 25 }))).toEqual(['Market Taxes', SH]);
  });

  it('by provenance only: a row the houses did not label, or not the criminal row, stays', () => {
    // the list gives a market, not a guild: the rule over ALL the houses does not give this label
    expect(served(town({ houses: [['Underground city', 'criminal']], crim: ['Underground City'], row: { source: GUILD } }))).toEqual(['Market Taxes', GUILD]);
    // the label, but not the criminal row
    expect(served(town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD, isCriminal: false } }))).toEqual(['Market Taxes', GUILD]);
    // no criminal house list served: nothing to judge by
    const bare = town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD } });
    delete bare.economicState.safetyProfile.criminalInstitutions;
    expect(served(bare)).toEqual(['Market Taxes', GUILD]);
  });

  it('nothing hidden and the capture reading open: no income row moves (the safety profile\'s lists leave by their own grouping, as before)', () => {
    const s = town({ houses: [["Thieves' guild chapter", 'trade']], crim: ["Thieves' Guild Chapter"], row: { source: GUILD } });
    expect(veiled(s, [BLOCK_OPEN]).economicState.incomeSources).toEqual(toPublicSafe(s).economicState.incomeSources);
  });
});

describe('6i (a) on the found town: r2-11 (metropolis), the DM opens "Underground city" alone', () => {
  // scripts/deep-profile-generations.mjs :: configForIndex(11), seed r2-11 (the reader's plan, k = 0).
  const born = json(generateSettlementPipeline(
    { settType: 'metropolis', culture: 'steppe', monsterThreat: 'frontier', _randomizePriorities: true, terrainOverride: 'mountain', tradeRouteAccess: 'river' },
    null, { seed: 'r2-11', customContent: {} },
  ));
  const SYN = 'Criminal Syndicate Revenue';
  const open = (...ids) => ids.map(id => ({ address: `card:institution:${id}`, hidden: false }));

  it('the town is the found shape: the Syndicate row, its guild and its markets hidden whole at rest', () => {
    expect(crimRow(born)?.source).toBe(SYN);
    expect(crimRow(born).desc).toMatch(/Guild-run fencing/); // the working line's sentence (TAIL-DEFECON-2), carried at THE CLOSE
    const cards = defaultVeilFor(galleryPayloadFor(born, {})).map(d => d.address);
    expect(cards).toEqual(expect.arrayContaining(open('underground-city', 'assassins-guild', 'black-market-bazaar').map(d => d.address)));
  });

  it('"Underground city" opened alone (the capture reading open): the row that tells of the hidden guild is withheld', () => {
    for (const page of [readerPage(liveRow(born, [...open('underground-city'), BLOCK_OPEN])), readerPage(snapshotRow(born, [...open('underground-city'), BLOCK_OPEN]))]) {
      expect((page.institutions || []).map(h => h.name)).toContain('Underground city');
      // anchored: the line above shows the market the DM opened is on the page
      expect(sources(page)).not.toContain(SYN);
      expect(JSON.stringify(page)).not.toContain('guild-organised fencing'); // anchored: the born row above holds it
      // every row left is a born row; its figure is its share of the rows the page prints (FIGURES, the fifteenth chair's ARM P)
      expect(page.economicState.incomeSources.map(figureless)).toEqual(born.economicState.incomeSources.filter(r => !r.isCriminal).map(figureless));
      expect(keysLeft(page.economicState.incomeSources)).toEqual([]);
      expect(page.economicState.incomeSources.map(r => r.percentage)).toEqual(SHARES_R2_11);
    }
  });

  it('the guild opened beside the market: the shown houses give the row\'s label, and it is served exactly as born', () => {
    const page = readerPage(liveRow(born, [...open('underground-city', 'assassins-guild'), BLOCK_OPEN]));
    expect(page.economicState.incomeSources).toEqual(born.economicState.incomeSources.map(asPrinted));
    expect(keysLeft(born.economicState.incomeSources).length).toBeGreaterThan(0);
    // anchored: the line above shows the born rows carry keys no players' reader reads; each is absent from the page
    expect(keysLeft(page.economicState.incomeSources)).toEqual([]);
    // every house and the capture reading opened: as born
    expect(readerPage(liveRow(born, [...openedHouses(born), BLOCK_OPEN])).economicState.incomeSources).toEqual(born.economicState.incomeSources.map(asPrinted));
    expect(keysLeft(readerPage(liveRow(born, [...openedHouses(born), BLOCK_OPEN])).economicState.incomeSources)).toEqual([]);
  });
});

describe('6i (b): every criminal income row belongs to the capture reading (block:power.criminalUnderside)', () => {
  const town = ({ houses = [], crim = [], source, factions = [], bmc = 15 }) => ({
    name: 'Y', tier: 'city',
    institutions: houses.map(([name, category]) => ({ name, category })),
    powerStructure: { factions: factions.map(faction => ({ faction })), criminalCaptureState: 'contested' },
    economicState: {
      incomeSources: [
        { source: 'Market Taxes', percentage: 70, desc: 'Stalls.' },
        { source, percentage: 12, desc: `An estimated ${bmc}% of economic activity flows through unofficial channels: untaxed trade, fencing, and criminal margins.`, isCriminal: true },
        { source: 'Tolls', percentage: 18, desc: 'The bridge.' },
      ],
      safetyProfile: { blackMarketCapture: bmc, criminalInstitutions: crim },
    },
  });
  const veiled = (s, deltas = []) => { const pub = toPublicSafe(s); return applyVeil(pub, resolveVeil(defaultVeilFor(pub), deltas)); };
  const QUOTE = /% of economic activity flows through unofficial channels/;
  const CASES = [
    ['Black Market Revenue (generic, no house)', town({ source: 'Black Market Revenue' })],
    ['Shadow Economy (untaxed) (generic, its only house hidden)', town({ houses: [['Underground city', 'criminal']], crim: ['Underground City'], source: 'Shadow Economy (untaxed)', bmc: 25 })],
    ["Thieves' Guild Revenue beside a VISIBLE power of the name (LL-11 (2))", town({ houses: [["Thieves' guild chapter", 'criminal']], crim: ["Thieves' Guild Chapter"], source: GUILD, factions: ["Thieves' Guild"] })],
    ['Smuggling Network Revenue, its smuggler SHOWN', town({ houses: [['Smuggling operation', 'trade']], crim: ['Smuggling Operation'], source: 'Smuggling Network Revenue' })],
    ['Criminal Syndicate Revenue, both houses shown', town({ houses: [["Thieves' guild chapter", 'trade'], ['Black market bazaar', 'trade']], crim: ["Thieves' Guild Chapter", 'Black Market Bazaar'], source: 'Criminal Syndicate Revenue' })],
  ];

  // The reader's mutants J2 and J4 (6n's order): an imported record can be HAND-BUILT, so the
  // removal at rest must not lean on a safetyProfile or a powerStructure being there.
  it('at rest the row goes on a hand-built record with NO safetyProfile (J2) and on one with NO powerStructure (J4)', () => {
    const noSafety = town({ source: 'Black Market Revenue' });
    delete noSafety.economicState.safetyProfile;
    // a generic row: only the block removes it (a house-labelled row would also go by 6d's house rule)
    const noPower = town({ source: 'Black Market Revenue' });
    delete noPower.powerStructure;
    for (const [name, s] of [['no safetyProfile', noSafety], ['no powerStructure', noPower]]) {
      const born = s.economicState.incomeSources;
      expect(born.filter(r => r.isCriminal), name).toHaveLength(1);
      expect(veiled(s).economicState.incomeSources, name).toEqual(born.filter(r => !r.isCriminal));
      // the reader's page: the same rows, each printing its share of the rows the page prints (FIGURES, ARM P): 70 and 18 of 88
      expect(readerPage(liveRow(s)).economicState.incomeSources.map(figureless), name).toEqual(born.filter(r => !r.isCriminal).map(figureless));
      expect(readerPage(liveRow(s)).economicState.incomeSources.map(r => r.percentage), name).toEqual([80, 20]);
    }
  });

  it('at rest the row goes, whatever its label (each case in turn)', () => {
    for (const [name, s] of CASES) {
      const born = s.economicState.incomeSources;
      expect(born.filter(r => r.isCriminal), name).toHaveLength(1);
      const page = veiled(s);
      // anchored: the line above shows the row in the town this page is projected from
      expect(page.economicState.incomeSources.filter(r => r.isCriminal), name).toEqual([]);
      // the rows left are the born ones, untouched (no percentage recomputed), and the section keeps rows
      expect(page.economicState.incomeSources, name).toEqual(born.filter(r => !r.isCriminal));
      // the figure the block hides is printed nowhere on the page (the row's sentence quoted it)
      expect(JSON.stringify(s), name).toMatch(QUOTE);
      // anchored: the line above shows the sentence quoting the share in the town
      expect(JSON.stringify(page), name).not.toMatch(QUOTE);
      expect(page.economicState.safetyProfile.blackMarketCapture, name).toBeUndefined();
    }
  });

  it('the capture reading opened, each row returns as 6d and (a) rule it (each case in turn)', () => {
    for (const [name, s] of CASES) {
      expect(veiled(s, [BLOCK_OPEN]).economicState.incomeSources, name).toEqual(s.economicState.incomeSources);
    }
  });

  it('ONE spelling: on every veil the row is on the page exactly when the capture share is', () => {
    const [, s] = CASES[0];
    const pub = toPublicSafe(s);
    const veils = [[], [BLOCK_OPEN], [{ address: BLOCK, hidden: true }], [BLOCK_OPEN, { address: 'block:defense.criminalStructure', hidden: false }], [{ address: 'block:defense.criminalStructure', hidden: false }]];
    for (const deltas of veils) {
      const page = applyVeil(pub, resolveVeil(defaultVeilFor(pub), deltas));
      const rowOn = page.economicState.incomeSources.some(r => r.isCriminal);
      expect(rowOn).toBe(page.economicState.safetyProfile.blackMarketCapture !== undefined);
      expect(rowOn).toBe(!resolveVeil(defaultVeilFor(pub), deltas).has(BLOCK));
    }
  });

  it('a share exported before the veil (no mark) serves the row as before; the DM\'s own views keep it', () => {
    const [, s] = CASES[2];
    const pub = toPublicSafe(s);
    expect(projectShareVeil(pub, {}).economicState.incomeSources).toEqual(s.economicState.incomeSources);
    expect(toPublicSafe(s, { full: true }).economicState.incomeSources).toEqual(s.economicState.incomeSources);
    expect(galleryPayloadFor(s, { shareDm: true }).economicState.incomeSources).toEqual(s.economicState.incomeSources);
    // the DM share's reader page at rest: the capture reading is closed there too
    expect(readerPage({ data: s, gallery_share_dm: true, gallery_member_overrides: writeShareVeil({}, []) }).economicState.incomeSources.filter(r => r.isCriminal)).toEqual([]);
  });

  it('the born record is not touched by the projection', () => {
    const [, s] = CASES[1];
    const before = JSON.stringify(s);
    veiled(s);
    expect(JSON.stringify(s)).toBe(before);
  });
});

describe('LL-12: ONE spelling of the label rule', () => {
  it('the generator calls the domain rule and spells no label of its own', () => {
    const src = readFileSync(new URL('../../src/generators/economy/economicState.js', import.meta.url), 'utf8');
    expect(src).toMatch(/from '\.\.\/\.\.\/domain\/criminalIncome\.js'/);
    const rule = readFileSync(new URL('../../src/domain/criminalIncome.js', import.meta.url), 'utf8');
    for (const label of ['Criminal Syndicate Revenue', GUILD, 'Smuggling Network Revenue', 'Black Market Revenue']) {
      expect(rule).toContain(label);
      // anchored: the line above shows the label spelled in the domain rule the generator imports
      expect(src.replace(/\/\/.*$/gm, '')).not.toContain(label);
    }
  });

  it('the rule, as born: labels, the sentence, and the flags each label needs', () => {
    const f = (list) => criminalIncomeFlags(list);
    expect(criminalIncomeLabel(f(["Thieves' Guild (Powerful)", 'Black Market']), 30)).toBe('Criminal Syndicate Revenue');
    expect(criminalIncomeLabel(f(["Assassins' Guild"]), 30)).toBe(GUILD);
    expect(criminalIncomeLabel(f(["Thieves' Den"]), 30)).toBe(GUILD); // "thieves" alone raises the guild flag (no catalogue label has it today)
    expect(criminalIncomeLabel(f(['Smuggling Network']), 30)).toBe('Smuggling Network Revenue');
    expect(criminalIncomeLabel(f(['Front Businesses']), 30)).toBe('Shadow Economy (untaxed)'); // THE CLOSE: the line's TAIL-DEFECON-2 (a front is not a smuggling house)
    expect(criminalIncomeLabel(f(['Gambling Den']), 20)).toBe('Shadow Economy (untaxed)');
    expect(criminalIncomeLabel(f(['Gambling Den']), 19)).toBe('Black Market Revenue');
    // THE CLOSE (2026-12-02): the working line's sentence (TAIL-DEFECON-2: no criminal house, no "criminals who run them")
    expect(criminalIncomeDesc(f(['Smuggling Network']), 12)).toBe('Smuggling, contraband and protection rackets bring money in here, but it goes to the criminals who run them and the treasury sees none of it.');
    expect(criminalIncomeDesc(f([]), 12, false)).toBe('Untaxed trade, fencing and theft bring money in here, but none of it reaches the treasury.');
    expect(criminalIncomeLabelFlags('Black Market Revenue')).toEqual([]);
    // the provenance table (LL-12): the flags each house label is given by
    expect(criminalIncomeLabelFlags('Criminal Syndicate Revenue')).toEqual(['hasGuild', 'hasMarket']);
    expect(criminalIncomeLabelFlags(GUILD)).toEqual(['hasGuild']);
    expect(criminalIncomeLabelFlags('Smuggling Network Revenue')).toEqual(['hasSmuggling']);
    expect(criminalIncomeRowUnlabelled({ source: GUILD, isCriminal: true }, ["Thieves' Guild Chapter"], [], 15)).toBe(true);
    expect(criminalIncomeRowUnlabelled({ source: GUILD, isCriminal: true }, ["Thieves' Guild Chapter"], ["Thieves' Guild Chapter"], 15)).toBe(false);
    // 6i (a): the label the SHOWN houses give must be the row's: the market alone shown does not label a Syndicate row
    const both = ["Thieves' Guild Chapter", 'Black Market Bazaar'];
    expect(criminalIncomeRowUnlabelled({ source: 'Criminal Syndicate Revenue', isCriminal: true }, both, ['Black Market Bazaar'], 15)).toBe(true);
    expect(criminalIncomeRowUnlabelled({ source: 'Criminal Syndicate Revenue', isCriminal: true }, both, ["Thieves' Guild Chapter"], 15)).toBe(true);
    expect(criminalIncomeRowUnlabelled({ source: 'Criminal Syndicate Revenue', isCriminal: true }, both, both, 15)).toBe(false);
  });
});
