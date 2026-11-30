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

const json = (v) => JSON.parse(JSON.stringify(v));
const GUILD = "Thieves' Guild Revenue";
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
      // no figure is recomputed: every row left keeps its born percentage
      expect(page.economicState.incomeSources).toEqual(born.economicState.incomeSources.filter(r => r.source !== GUILD));
    }
  });

  it('opened again by the DM, the row returns exactly as born (both directions)', () => {
    const page = readerPage(liveRow(born, openedHouses(born)));
    expect(page.economicState.incomeSources).toEqual(born.economicState.incomeSources);
    expect(readerPage(snapshotRow(born, openedHouses(born))).economicState.incomeSources).toEqual(born.economicState.incomeSources);
  });

  it("the DM's own views keep it: full: true and the DM share's payload", () => {
    expect(crimRow(toPublicSafe(born, { full: true }))?.source).toBe(GUILD);
    expect(crimRow(galleryPayloadFor(born, { shareDm: true }))?.source).toBe(GUILD);
    // "Reveal DM-private content" does not open a house the veil hides: that reader's page still
    // hides the guild whole, so LL-12 acts there as LL-7 does; opened, the row is back.
    expect(crimRow(readerPage({ ...liveRow(born), gallery_share_dm: true }))).toBeNull();
    expect(crimRow(readerPage({ ...liveRow(born, openedHouses(born)), gallery_share_dm: true }))?.source).toBe(GUILD);
  });
});

describe('LL-12, every branch of the rule (synthetic towns at the resting veil)', () => {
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
  const atRest = (s) => { const pub = toPublicSafe(s); return applyVeil(pub, resolveVeil(defaultVeilFor(pub), [])); };
  const served = (s) => sources(atRest(s));
  const GUILD_HOUSE = [["Thieves' guild chapter", 'criminal']];

  it('a guild hidden whole, no power of the name: the guild row goes and only it', () => {
    const s = town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD } });
    expect(served(s)).toEqual(['Market Taxes']);
    const out = atRest(s);
    expect(out.economicState.incomeSources[0]).toEqual(s.economicState.incomeSources[0]); // no percentage recomputed
  });

  it('opened: the same town serves the row as unveiled (both directions)', () => {
    const s = town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD } });
    const pub = toPublicSafe(s);
    const open = defaultVeilFor(pub).filter(d => d.address.startsWith('card:institution:')).map(d => ({ address: d.address, hidden: false }));
    expect(applyVeil(pub, resolveVeil(defaultVeilFor(pub), open)).economicState.incomeSources).toEqual(pub.economicState.incomeSources);
  });

  it('LL-11 (2) stands: a visible power carrying the name keeps the row', () => {
    expect(served(town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD }, factions: ["Thieves' Guild"] })))
      .toEqual(['Market Taxes', GUILD]);
    expect(served(town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD }, roster: ["Thieves' Guild"] })))
      .toEqual(['Market Taxes', GUILD]);
    // a power whose name only shares a word does not carry the name
    expect(served(town({ houses: GUILD_HOUSE, crim: ["Thieves' Guild Chapter"], row: { source: GUILD }, factions: ['Merchant Guilds'] })))
      .toEqual(['Market Taxes']);
  });

  it('a shown house of the same name still labels it (one hidden, one shown)', () => {
    expect(served(town({ houses: [["Thieves' guild chapter", 'criminal'], ["Thieves' guild chapter", 'trade']], crim: ["Thieves' Guild Chapter"], row: { source: GUILD } })))
      .toEqual(['Market Taxes', GUILD]);
  });

  it('Criminal Syndicate Revenue: both labelling houses hidden, it goes; the MIXED case (the market shown) stays', () => {
    const SYN = 'Criminal Syndicate Revenue';
    const both = town({ houses: [["Thieves' guild chapter", 'criminal'], ['Black market bazaar', 'criminal']], crim: ["Thieves' Guild Chapter", 'Black Market Bazaar'], row: { source: SYN } });
    expect(served(both)).toEqual(['Market Taxes']);
    const mixed = town({ houses: [["Thieves' guild chapter", 'criminal'], ['Black market bazaar', 'trade']], crim: ["Thieves' Guild Chapter", 'Black Market Bazaar'], row: { source: SYN } });
    expect(served(mixed)).toEqual(['Market Taxes', SYN]);
  });

  it('Smuggling Network Revenue: a hidden front labels it and goes; a shown smuggler still labels it', () => {
    const SMG = 'Smuggling Network Revenue';
    expect(served(town({ houses: [['Front businesses', 'criminal']], crim: ['Front Businesses'], row: { source: SMG } }))).toEqual(['Market Taxes']);
    expect(served(town({ houses: [['Front businesses', 'criminal'], ['Smuggling operation', 'trade']], crim: ['Front Businesses', 'Smuggling Operation'], row: { source: SMG } })))
      .toEqual(['Market Taxes', SMG]);
  });

  it('a row no house labels stays (the generic shadow-economy row, its only criminal house hidden)', () => {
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

  it('nothing hidden: no income row moves (the safety profile\'s lists leave by their own grouping, as before)', () => {
    const s = town({ houses: [["Thieves' guild chapter", 'trade']], crim: ["Thieves' Guild Chapter"], row: { source: GUILD } });
    expect(atRest(s).economicState.incomeSources).toEqual(toPublicSafe(s).economicState.incomeSources);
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
    expect(criminalIncomeLabel(f(['Front Businesses']), 30)).toBe('Smuggling Network Revenue');
    expect(criminalIncomeLabel(f(['Gambling Den']), 20)).toBe('Shadow Economy (untaxed)');
    expect(criminalIncomeLabel(f(['Gambling Den']), 19)).toBe('Black Market Revenue');
    expect(criminalIncomeDesc(f(['Smuggling Network']), 12)).toBe('An estimated 12% of economic activity flows through unofficial channels: smuggling margins, contraband networks, and protection rackets. This income stays in the settlement but flows to criminal actors, not the public treasury.');
    expect(criminalIncomeLabelFlags('Black Market Revenue')).toEqual([]);
    expect(criminalIncomeRowUnlabelled({ source: GUILD, isCriminal: true }, ["Thieves' Guild Chapter"], [], 15)).toBe(true);
    expect(criminalIncomeRowUnlabelled({ source: GUILD, isCriminal: true }, ["Thieves' Guild Chapter"], ["Thieves' Guild Chapter"], 15)).toBe(false);
  });
});
