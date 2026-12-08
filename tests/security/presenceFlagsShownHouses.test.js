/**
 * tests/security/presenceFlagsShownHouses.test.js — IN THE PLAYERS' RECORD, NO PRESENCE FLAG READS TRUE UNLESS A HOUSE THE
 * RECORD SHOWS SETS IT (FEED-CURE 6, the sixteenth chair's ruling H).
 *
 * The economy stores the roster's presence flags twice (`economicState.compound.inst` and
 * `economicState.safetyProfile.compound.inst`), made at birth by their one maker
 * (`src/domain/facts/institutionFlags.js :: getInstitutionNames`). The veil
 * (`src/domain/display/veilWithheld.js :: withholdHiddenHousesInEconomy`, its `clearFlagsNoShownHouseSets`) answers a flag
 * stored true over the houses the record shows, when a house is hidden whole. It can only clear a flag.
 *
 *   (i)   a record that hides no house keeps both homes byte for byte;
 *   (ii)  a record that hides a house holds no flag true that the maker over its shown houses does not set, and a flag a
 *         shown house also sets stays true (a fixture: a criminal house hidden, a house of the same kind shown);
 *   (iii) the maker's answer over the shown houses is the same read from the players' record or from the owner's;
 *   (iv)  on births that hide every criminal house, the players' defence desk prints no line chosen by a criminal presence
 *         flag, anchored by the owner's desk of the same town printing one;
 *   (v)   the owner's record is not touched (handed in deep-frozen), on EVERY birth of the corpus, the count read asserted
 *         (the seventeenth chair's T-15 point 4: a loop over the births that hide a house, with no count, passed a fault
 *         that empties that set, as a write of the players' roster onto the owner's record does);
 *   (vi)  the players' brief carries the same guarantee.
 * Every loop collects its cases and asserts once.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { CARD_KINDS, defaultVeilFor, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { playerSafeBrief } from '../../src/domain/briefs/composers.js';
import { getInstitutionNames } from '../../src/domain/facts/institutionFlags.js';
import { criminalFixturePoolKey } from '../../src/domain/display/stateProse/defenseStateProse.js';
import { defenseDeskRead } from '../../src/components/new/defenseDeskRead.js';
import { criminalStructureOf } from '../../src/components/new/deskHostArgs.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';
import { identifiedCustomContentReferencePack } from '../fixtures/customContentReferencePack.js';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CORPUS = Array.from({ length: 25 }, (_, i) => ({ seed: `presence-flags-${i}`, tier: TIERS[i % TIERS.length], priorityCriminal: 60 + (i * 7) % 41 }));
const idOf = CARD_KINDS.institution.idOf;

/** @param {any} r */
const homesOf = (r) => [r?.economicState?.compound?.inst, r?.economicState?.safetyProfile?.compound?.inst];
/** The maker's boolean answer, `names` aside. @param {any[]} houses */
const answerOf = (houses) => Object.fromEntries(Object.entries(getInstitutionNames(houses)).filter(([, v]) => typeof v === 'boolean'));
/** Every key a home holds true that the answer does not set. @param {any} r @param {Record<string, boolean>} answer */
const unsetTrue = (r, answer) => homesOf(r).flatMap((h, i) => Object.entries(h || {})
  .filter(([k, v]) => v === true && typeof answer[k] === 'boolean' && !answer[k]).map(([k]) => `home${i}.${k}`));
/** @param {any} v */
const deepFreeze = (v) => { if (v && typeof v === 'object' && !Object.isFrozen(v)) { Object.freeze(v); for (const x of Object.values(v)) deepFreeze(x); } return v; };
/** The owner opens every house card: a players' record that hides no house. @param {any} s */
const allShown = (s) => {
  const pub = toPublicSafe(s);
  const open = defaultVeilFor(pub).filter((d) => d.address.startsWith('card:institution:')).map((d) => ({ address: d.address, hidden: false }));
  return { pub, page: projectShareVeil(pub, writeShareVeil({}, open)) };
};

/** Every sentence the desk's criminal FIXTURE pools hold (the lines a criminal presence flag chooses), as patterns. */
const FIXTURE_LINES = (() => {
  /** @type {RegExp[]} */
  const out = [];
  /** @param {unknown} v */
  const walk = (v) => {
    if (!v || typeof v !== 'object') return;
    for (const [k, child] of Object.entries(v)) {
      if (k.startsWith('FIXTURE:') && Array.isArray(child)) {
        for (const row of child) {
          if (typeof row?.text !== 'string') continue;
          const parts = row.text.split(/\{[^}]+\}/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
          out.push(new RegExp(parts.join('[\\s\\S]*?')));
        }
      } else walk(child);
    }
  };
  walk(DOSSIER_STATE_PROSE_DEFENSE);
  return out;
})();
/** @param {any} desk */
const fixtureLinesIn = (desk) => { const t = JSON.stringify(desk?.criminal ?? {}); return FIXTURE_LINES.filter((re) => re.test(t)).length; };

/** @type {Array<{ seed: string, s: any, page: any }>} */
let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = CORPUS.map(({ seed, tier, priorityCriminal }) => {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal }), null, { seed });
    return { seed, s, page: playersRecordAtRest(s) };
  });
}, 300_000);

const hidesAHouse = () => TOWNS.filter((t) => (t.s.institutions || []).length > (t.page.institutions || []).length);

describe('the presence flags in the players\' record answer the houses the record shows', () => {
  test('(i) a record that hides no house keeps both homes byte for byte, on every birth', () => {
    const moved = [];
    for (const { seed, s } of TOWNS) { // seed-loop: collected
      const { pub, page } = allShown(s);
      if ((page.institutions || []).length !== (pub.institutions || []).length) moved.push(`${seed}: a house stayed hidden`);
      for (const [i, h] of homesOf(page).entries()) {
        if (!h) moved.push(`${seed}: home${i} absent`);
        else if (JSON.stringify(h) !== JSON.stringify(homesOf(pub)[i])) moved.push(`${seed}: home${i} moved`);
      }
    }
    expect(moved).toEqual([]);
  });

  test('(ii) a record that hides a house holds no flag true that the shown houses do not set; the case is not vacuous', () => {
    const towns = hidesAHouse();
    expect(towns.length).toBeGreaterThan(0);
    const wrong = [];
    let anchored = 0;
    for (const { seed, s, page } of towns) { // seed-loop: collected
      const shown = answerOf(page.institutions || []);
      for (const k of unsetTrue(page, shown)) wrong.push(`${seed}: ${k}`);
      if (unsetTrue(s, shown).length) anchored += 1; // the owner's record holds such a flag true
    }
    expect(wrong).toEqual([]);
    expect(anchored).toBeGreaterThan(0);
  });

  test('(ii) a flag a shown house also sets stays true; a flag no shown house sets clears; nothing else moves', () => {
    const town = {
      name: 'X', tier: 'city',
      institutions: [
        { name: 'Smuggling network', category: 'criminal', catalogId: 'inst.smuggling_network' },
        { name: 'Street gang', category: 'criminal' },
        { name: 'Street gang', category: 'trade' },
        { name: 'Merchant guild', category: 'economy' },
      ],
      economicState: {
        compound: { inst: { hasCriminalInst: true, hasGangInfra: true, hasSmuggling: true, hasMerchantGuild: false,
          hasNotOwned: true, names: ['smuggling network', 'street gang', 'street gang', 'merchant guild'], count: 4 } },
        safetyProfile: { compound: { inst: { hasCriminalInst: true, hasGangInfra: true, hasSmuggling: true, hasMerchantGuild: false } } },
      },
    };
    const page = playersRecordAtRest(town);
    expect(page.institutions.map((h) => `${h.name}/${h.category}`)).toEqual(['Street gang/trade', 'Merchant guild/economy']);
    const [a, b] = homesOf(page);
    expect(a).toEqual({ hasCriminalInst: true, hasGangInfra: true, hasSmuggling: false, hasMerchantGuild: false,
      hasNotOwned: true, names: ['merchant guild'], count: 4 }); // `names` as LL-7 leaves it: a string naming a hidden house leaves
    expect(b).toEqual({ hasCriminalInst: true, hasGangInfra: true, hasSmuggling: false, hasMerchantGuild: false });
    // anchored: the owner's record holds the cleared flag true
    expect(town.economicState.compound.inst.hasSmuggling).toBe(true);
  });

  test('(iii) the maker over the shown houses answers the same from the players\' record and the owner\'s, a custom-content town included', async () => {
    const cc = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town', priorityCriminal: 90, priorityEconomy: 70 }), null,
      { seed: 'presence-flags-custom', customContent: identifiedCustomContentReferencePack() });
    const ccPage = playersRecordAtRest(cc);
    expect((cc.institutions || []).some((h) => h.name === 'Aurora Provisioners')).toBe(true);
    expect((ccPage.institutions || []).some((h) => h.name === 'Aurora Provisioners')).toBe(true);
    const differ = [];
    for (const { seed, s, page } of [...TOWNS, { seed: 'presence-flags-custom', s: cc, page: ccPage }]) { // seed-loop: collected
      const ids = new Set((page.institutions || []).map(idOf));
      const owners = (s.institutions || []).filter((h) => ids.has(idOf(h)));
      if (owners.length !== (page.institutions || []).length) differ.push(`${seed}: the shown houses do not join by id`);
      const fromPage = answerOf(page.institutions || []);
      const fromOwner = answerOf(owners);
      for (const k of Object.keys(fromOwner)) if (fromPage[k] !== fromOwner[k]) differ.push(`${seed}: ${k}`);
    }
    expect(differ).toEqual([]);
  });

  test('(iv) on births that hide every criminal house, the players\' defence desk prints no line a criminal flag chooses', () => {
    expect(FIXTURE_LINES.length).toBeGreaterThan(0);
    const towns = TOWNS.filter(({ s, page }) => criminalFixturePoolKey(homesOf(s)[0]) !== null
      && criminalFixturePoolKey(answerOf(page.institutions || [])) === null);
    expect(towns.length).toBeGreaterThan(0);
    const printed = [];
    let anchors = 0;
    for (const { seed, s, page } of towns) { // seed-loop: collected
      for (const [i, h] of homesOf(page).entries()) if (criminalFixturePoolKey(h) !== null) printed.push(`${seed}: home${i} chooses ${criminalFixturePoolKey(h)}`);
      const players = defenseDeskRead(page, { playerView: true, tier: page.tier, crimStructure: criminalStructureOf(page)?.key ?? null });
      if (fixtureLinesIn(players)) printed.push(`${seed}: the players' desk prints a fixture line`);
      const owner = defenseDeskRead(s, { tier: s.tier, crimStructure: criminalStructureOf(s)?.key ?? null });
      if (fixtureLinesIn(owner)) anchors += 1;
    }
    expect(printed).toEqual([]);
    expect(anchors).toBeGreaterThan(0); // anchored: the owner's desk of such a town prints one
  });

  test('(v) the owner\'s record is not touched: handed in deep-frozen, the players\' record is the same', () => {
    const wrong = [];
    let read = 0;
    for (const { seed, s, page } of TOWNS) { // seed-loop: collected
      read += 1;
      const frozen = deepFreeze(structuredClone(s));
      const before = JSON.stringify(frozen);
      let again;
      try { again = playersRecordAtRest(frozen); } catch (e) { wrong.push(`${seed}: ${String(e)}`); continue; }
      if (JSON.stringify(frozen) !== before) wrong.push(`${seed}: the owner's record moved`);
      if (JSON.stringify(again) !== JSON.stringify(page)) wrong.push(`${seed}: a different players' record`);
    }
    expect(wrong).toEqual([]);
    expect(read).toBe(CORPUS.length); // anchored: every birth of the corpus was read, not only those that hide a house
  });

  test('(vi) the players\' brief carries the same guarantee', () => {
    const wrong = [];
    let anchored = 0;
    for (const { seed, s } of hidesAHouse()) { // seed-loop: collected
      const brief = playerSafeBrief({ settlement: s });
      const pub = brief.sections.find((x) => x.id === 'settlement')?.items?.[0]?.public;
      if (!pub) { wrong.push(`${seed}: no settlement section`); continue; }
      const shown = answerOf(pub.institutions || []);
      for (const k of unsetTrue(pub, shown)) wrong.push(`${seed}: ${k}`);
      if (unsetTrue(s, shown).length) anchored += 1;
    }
    expect(wrong).toEqual([]);
    expect(anchored).toBeGreaterThan(0);
  });
});
