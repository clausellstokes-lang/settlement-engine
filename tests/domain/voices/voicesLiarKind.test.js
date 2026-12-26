/** @vitest-environment node */
/**
 * tests/domain/voices/voicesLiarKind.test.js — THE LIAR's CRIMINAL HOUSE, BY ITS CATALOGUE ID (S-G1; the chair's ruling on
 * V-7 (4) (b), 22:34 UTC 2026-11-28). The kind of the criminal house a liar is tied to (smuggling, blackmarket, theft, secrets,
 * killing, extortion, tunnels) is read from an exact table in the voices' own vocabulary (`houseFamily.js ::
 * criminalKindOf`), by the house's CATALOGUE ID through the live roster, the exact catalogue NAME only where the house is off
 * the roster or holds no id. A DM's own criminal house, or a catalogue house the table gives no kind, gives none.
 *
 *   • THE TABLE ANSWERS EVERY CATALOGUE HOUSE EXACTLY AS THE REGEXES DID: the regexes that read the house's name before the
 *     ruling are kept HERE as the oracle, and every house of the Criminal catalogue is held to them, by its id and by its name;
 *   • A RENAMED CATALOGUE HOUSE KEEPS ITS KIND: the DM renames the criminal house a liar is tied to, and the lie is unchanged.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CRIMINAL_KINDS, criminalKindOf } from '../../../src/domain/voices/houseFamily.js';
import { INSTITUTION_FAMILIES, catalogIdForName } from '../../../src/data/institutionalCatalog.js';
import { OWNER_AUDIENCE, voicePlanOf } from '../../../src/domain/voices/voicePlan.js';
import { LIAR_LINES } from '../../../src/data/voices/liarLines.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** THE ORACLE: `voicePlan.js :: liarOf`'s name regexes before the ruling (at 86bbe25c8), verbatim. @param {string} h */
const oracle = (h) => (/rookery/i.test(h) ? 'secrets' /* 2026-12-25: a loft of unsigned messages, as its own page describes it, was theft */ : /smuggl/i.test(h) ? 'smuggling' : /black market|bazaar/i.test(h) ? 'blackmarket' : /thie|fence/i.test(h) ? 'theft'
  : /whisper/i.test(h) ? 'secrets' : /assassin|killer/i.test(h) ? 'killing' : /gang|criminal factions/i.test(h) ? 'extortion'
    : /underground/i.test(h) ? 'tunnels' : null);

/** Every house of the Criminal catalogue, every tier's name. */
const CRIMINAL = [...new Set(INSTITUTION_FAMILIES.filter((f) => f.shelf === 'Criminal')
  .flatMap((f) => Object.values(f.at).map((row) => String((row && row.name) || f.shared.name))))];

describe('the table answers every Criminal catalogue house as the regexes did', () => {
  it('the catalogue holds the twenty-two houses the ruling reads', () => {
    expect(CRIMINAL.length).toBe(22);
    for (const n of CRIMINAL) expect(catalogIdForName(n), n).toBeTruthy();
  });
  it('every house, by its catalogue id, and by its name alone', () => {
    const failures = collectSeedFailures(CRIMINAL, (n) => {
      expect(criminalKindOf(catalogIdForName(n), 'a name the DM gave it'), `${n} by id`).toBe(oracle(n));
      expect(criminalKindOf(null, n), `${n} by name`).toBe(oracle(n));
    });
    expectNoSeedFailures(failures, 'every Criminal catalogue house answers as the regexes did');
  });
  it('the table names catalogue houses alone, and only those the regexes gave a kind', () => {
    const ids = new Set(CRIMINAL.map((n) => catalogIdForName(n)));
    for (const id of Object.keys(CRIMINAL_KINDS)) expect(ids.has(id), id).toBe(true);
    expect(Object.keys(CRIMINAL_KINDS).length).toBe(CRIMINAL.filter((n) => oracle(n)).length);
  });
  it('a DM\'s own criminal house, or no house, gives no kind', () => {
    expect(criminalKindOf(null, 'The Copper Lantern')).toBe(null);
    expect(criminalKindOf(null, '')).toBe(null);
    expect(criminalKindOf('a_dm_house', 'Smuggling operation (the DM\'s)')).toBe(null);
  });
});

/** C's towns whose liar speaks by the criminal house's kind (the builder's probe of 180 C towns at 86bbe25c8). */
const TOWNS = /** @type {const} */ ([['dp-city-20', 'city', 'LIE.killing.'], ['dp-city-75', 'city', 'LIE.smuggling.']]);
/** @type {Map<string, Record<string, any>>} */ const born = new Map();
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  // dp-city-75 stands under the seat law before the grid's: no dp-city of 0 to 199 born today has a smuggler for its liar
  for (const [seed, settType] of TOWNS) born.set(seed, pipe.generateSettlementPipeline({ ...dens.birthConfig({ settType }), ...(seed === 'dp-city-75' ? { _seatLawVersion: 2 } : {}) }, null, { seed, customContent: {} }));
}, 300_000);

const liarQuote = (/** @type {Record<string, any>} */ s) => [...voicePlanOf(structuredClone(s), { audience: OWNER_AUDIENCE }).quotes.values()].find((q) => q.liar) || null;

describe('a catalogue criminal house the DM renames keeps its kind', () => {
  it('on each town, the liar\'s line is unchanged when the criminal house is renamed', () => {
    const failures = collectSeedFailures(TOWNS, ([seed, , prefix]) => {
      const s = structuredClone(/** @type {Record<string, any>} */ (born.get(seed)));
      const before = liarQuote(s);
      expect(before?.lineId.startsWith(prefix), `${seed}: the liar speaks by the house's kind before the rename`).toBe(true);
      const liar = s.npcs.find((/** @type {any} */ n) => String(n.id) === before?.speaker.id);
      const old = String(liar.allegiance.house);
      const inst = s.institutions.find((/** @type {any} */ i) => i.name === old);
      expect(inst?.catalogId, `${seed}: the criminal house holds its catalogue id`).toBeTruthy();
      // the DM's rename: the house and every tie that names it
      const renamed = 'The Copper Lantern';
      inst.name = renamed;
      for (const n of s.npcs) if (n.allegiance && n.allegiance.house === old) n.allegiance.house = renamed;
      const after = liarQuote(s);
      // the KIND holds: the liar still speaks a line of the same kind's group. The exact line holds too, unless the line
      // declares `house: <group>`: that need is answered by `facts/causeHouses.js`, which reads the house by its catalogue
      // NAME, so a renamed house no longer answers it and the door takes the group's next line (dp-city-75: LIE.smuggling.1
      // needs `house: smuggling`; named to the chair, 2026-11-28)
      expect(after?.lineId.startsWith(prefix), `${seed}: the lie after the rename (${after?.lineId})`).toBe(true);
      const line = Object.values(LIAR_LINES).flat().find((l) => l.id === before?.lineId);
      const needsHouse = [...(line?.needs || []), ...Object.values(line?.versions || {}).flatMap((v) => v.needs || [])].some((n) => String(n).startsWith('house:'));
      if (!needsHouse) expect(after?.lineId, `${seed}: the same line`).toBe(before?.lineId);
    });
    expectNoSeedFailures(failures, 'every town keeps its liar\'s kind through a rename');
  });
});
