/**
 * institutionDisplayName.test.js — the institution LABEL SEAM's own behaviour
 * (ODQ §934.13, the parish-church re-ruling).
 *
 * The seam is the whole of what §934.13 authorised: the catalogue KEY stays the
 * identifier every matcher, every golden and every saved world already spell, and
 * ONE read-time mapping renders the setting-neutral label. So the properties worth
 * pinning here are the ones that make that ruling true rather than merely intended:
 *
 *   1. THE FAMILY MAPS — all five keys, including the thorp/hamlet SERVICE.
 *   2. EVERYTHING ELSE PASSES THROUGH — an ordinary institution, and above all a
 *      USER'S CUSTOM institution, is never reworded by a seam installed globally.
 *   3. SAVED WORLDS ARE COVERED BY CONSTRUCTION — a settlement persisted before
 *      this car still carries 'Parish church' in its institution objects, and
 *      renders the new label with no migration and no version bump.
 *   4. THE FAMILY ENUMERATION CANNOT FALL BEHIND THE CATALOGUE — re-derived from
 *      `institutionalCatalog` here, so a NEW scale variant reds this file instead
 *      of shipping the old word.
 *
 * ⛔ The catalogue is imported by the TEST, never by the seam: `vite.config` routes
 * `src/data/*` into the eager first-paint chunk, and the seam is called from every
 * tab. See the module's docblock.
 */

import { describe, test, expect } from 'vitest';
import {
  institutionDisplayName,
  INSTITUTION_DISPLAY_NAMES,
} from '../../src/domain/display/institutionDisplayName.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';
import { SERVICE_DEPENDENCE } from '../../src/data/crisisDependence.js';

/** Every distinct institution/service KEY the estate can hand the seam. */
function everyCatalogueKey() {
  const keys = new Set();
  for (const byCategory of Object.values(institutionalCatalog || {})) {
    for (const byName of Object.values(byCategory || {})) {
      for (const name of Object.keys(byName || {})) keys.add(name);
    }
  }
  for (const name of Object.keys(INSTITUTION_SERVICES || {})) keys.add(name);
  // SPELLING 3, group (D) (the chair's ruling of 01:49 UTC on 2026-12-20): the seam also prints four SERVICES' names; a
  // service name a record can hold is a key of the crisis table every service row reads (`SERVICE_DEPENDENCE`)
  for (const name of Object.keys(SERVICE_DEPENDENCE || {})) keys.add(name);
  return keys;
}

/**
 * THE RULE, AND WHY IT WIDENED. The first cut matched /parish/ AND /church/ so that
 * 'Parish burial grounds' stayed OUT by rule rather than by omission — a burial ground
 * is not a house of worship, and naming it was not the lane's call. The chair ruled it
 * ('Burial grounds'), so the predicate is now the whole word: NO CATALOGUE KEY
 * CONTAINING 'parish' MAY REACH A READER. That is a stronger pin than the one it
 * replaces, and it is the one a new variant of ANY shape now trips.
 */
const isParishKey = (key) => /parish/i.test(key);

describe('institutionDisplayName — the parish-church family', () => {
  test('every mapped key renders its setting-neutral label', () => {
    expect(institutionDisplayName('Parish church')).toBe('House of worship');
    expect(institutionDisplayName('Parish churches (2-5)')).toBe('Houses of worship (2-5)');
    expect(institutionDisplayName('Parish churches (10-30)')).toBe('Houses of worship (10-30)');
    expect(institutionDisplayName('Parish churches (50-100+)')).toBe('Houses of worship (50-100+)');
    expect(institutionDisplayName('Access to parish church')).toBe('Access to a house of worship');
  });

  test('no mapped label still says "parish" or "church"', () => {
    for (const label of Object.values(INSTITUTION_DISPLAY_NAMES)) {
      expect(label).not.toMatch(/parish|church/i); // anchored: the map is asserted non-empty right below, and its keys are pinned to the catalogue, so an emptied map cannot make this loop vacuous
    }
    expect(Object.keys(INSTITUTION_DISPLAY_NAMES).length).toBeGreaterThan(0);
  });

  test('the scale variants keep their count band, so the roster still reads honestly', () => {
    // The band is the FACT ('2-5' churches is not the same settlement as '50-100+');
    // only the setting-specific word is replaced.
    expect(institutionDisplayName('Parish churches (2-5)')).toContain('(2-5)');
    expect(institutionDisplayName('Parish churches (10-30)')).toContain('(10-30)');
    expect(institutionDisplayName('Parish churches (50-100+)')).toContain('(50-100+)');
  });
});

describe('institutionDisplayName — pass-through', () => {
  test('an unmapped institution is returned unchanged', () => {
    expect(institutionDisplayName('Blacksmith')).toBe('Blacksmith');
    expect(institutionDisplayName('Wayside shrine')).toBe('Wayside shrine');
  });

  test("a USER'S custom institution is never reworded", () => {
    // The seam is installed at sites that render arbitrary institutions, the user's
    // own content among them. Rewording a name a DM authored would be a defect of a
    // different and worse kind than the one this car cures.
    const custom = { name: 'The Parish of Unending Bells', source: 'custom' };
    expect(institutionDisplayName(custom)).toBe('The Parish of Unending Bells');
  });

  test('"Parish burial grounds" reads "Burial grounds" — the chair\'s ruling', () => {
    // Reported by the first cut as an adjacent finding and ruled since. The sibling
    // rungs are NOT touched: only the one carrying the setting-specific word moves.
    expect(institutionDisplayName('Parish burial grounds')).toBe('Burial grounds');
    expect(institutionDisplayName('Burial ground')).toBe('Burial ground');
    expect(institutionDisplayName('Burial grounds and charnel house'))
      .toBe('Burial grounds and charnel house');
    expect(institutionDisplayName('Graveyard')).toBe('Graveyard');
    expect(institutionDisplayName('Cemetery network')).toBe('Outer cemeteries'); // second pass, row 1305
  });

  test('nothing in, nothing out — no "undefined" ever reaches a page', () => {
    expect(institutionDisplayName(null)).toBe('');
    expect(institutionDisplayName(undefined)).toBe('');
    expect(institutionDisplayName('')).toBe('');
    expect(institutionDisplayName({})).toBe('');
    expect(institutionDisplayName(42)).toBe('');
  });
});

describe('institutionDisplayName — the shapes the estate actually hands it', () => {
  test('an institution object resolves by .name alone; a label-only object is not an institution', () => {
    expect(institutionDisplayName({ name: 'Parish church', category: 'Religious' }))
      .toBe('House of worship');
    // No writer in the estate produces `label` on an institution (the observed-shape ratchet
    // convicted the fallback), and both PDF callers hand the seam the institution itself — so
    // a label-only object renders nothing rather than being read through a dead key.
    expect(institutionDisplayName({ label: 'Parish church' })).toBe('');
  });

  test('case drift is tolerated, as it is in identityForInstitution', () => {
    expect(institutionDisplayName('parish church')).toBe('House of worship');
    expect(institutionDisplayName('PARISH CHURCH')).toBe('House of worship');
  });

  test('A SAVED WORLD carries the old spelling and renders the new label', () => {
    // The persisted shape, verbatim: `assembleInstitutions` stores the catalogue KEY
    // as `name`, so every world generated before this car has 'Parish church' inside
    // it forever. The seam maps at READ time — no migration, no backfill, no bump.
    const savedWorld = {
      name: 'Aldwick',
      tier: 'village',
      institutions: [
        { name: 'Parish church', category: 'Religious', source: 'generated', status: 'healthy' },
        { name: 'Blacksmith', category: 'Crafts', source: 'generated', status: 'healthy' },
      ],
    };
    const rendered = savedWorld.institutions.map(institutionDisplayName);
    expect(rendered).toEqual(['House of worship', 'Blacksmith']);
    // The PERSISTED object is untouched: the seam reads, it does not migrate.
    expect(savedWorld.institutions[0].name).toBe('Parish church');
  });
});

describe('institutionDisplayName — the enumeration is pinned to the catalogue', () => {
  test('every parish key in the catalogue is mapped', () => {
    const family = [...everyCatalogueKey()].filter(isParishKey).sort();
    const mapped = Object.keys(INSTITUTION_DISPLAY_NAMES).filter(isParishKey).sort();
    // A NEW scale variant added to the catalogue lands here as an unmapped key and
    // reds THIS file, instead of shipping 'Parish churches (100-200)' to a reader.
    expect(family).toEqual(mapped);
  });

  test('the seam\'s other keys are the urban band\'s count relabels and the two enforced conditions, every one a live catalogue key', () => {
    // THE URBAN BAND (2026-09-30, ODQ §934.86): five trades carry ONE identity key from town
    // to metropolis, and the key's count was only ever true of a town; two parentheticals
    // were CONDITIONS the registry now enforces (minPopulation, requiresAny). The map may
    // hold nothing else beside the parish family — and nothing the catalogue does not hold.
    const keys = new Set(everyCatalogueKey());
    const others = Object.keys(INSTITUTION_DISPLAY_NAMES).filter((k) => !isParishKey(k)).sort();
    // SW-8 RENAME-POWERS (2026-11-09, the owner's map row A12): the retired word's one institution
    // name joins the seam, "Multiple criminal factions" → "Rival gangs"; the key stays the identifier.
    // CULTURE-TRUE 127 (the thirteenth chair's 127-2, rows B3, B4, D3): four more keys join the seam, each a house whose
    // name is one faith's or one nation's word (the great cathedral, the friary, the two reeves); the keys stay.
    // SPELLING 2, group (A) (the owner's word of 2026-12-19, "British spelling everywhere"; the chair's ruling of 01:49 UTC on
    // 2026-12-20): eight more keys join the seam, each printed in its British spelling; the keys stay.
    // SPELLING 3, group (D) (the same ruling): four SERVICES' names join the seam, each printed British; the keys stay.
    // Second pass, row 335 (the owner's word of 2026-12-22): thirteen more SERVICES' names, each printed British; the keys stay.
    // Second pass, rows 1305 and 1315: five houses more (the sixth, "International trade center", stands below) and twenty-six services.
    const SECOND_PASS = [
      'Cemetery network', 'Hospital network', 'Aqueduct or water system', 'Advanced water infrastructure', 'Barge and river transport company',
      'Instant messaging', 'Secure communications', 'Rapid response', 'Information hub', 'Information network', 'Educational network', 'Merchant networking',
      'Investment brokering', 'Political lobbying', 'Technical consulting', 'Weather and wind consulting', 'Hazardous material disposal',
      'Wastewater removal', 'Fire suppression', 'Recruitment screening', 'High-end retail', 'Emergency dispatch', 'Emergency extraction', 'Urban grove access', 'Aerial deterrence',
      'Theft coordination', 'Customs bypass', 'Long-term incarceration', 'Full gambling services', 'Full accommodation', 'Full spell services',
    ];
    expect(others.filter((k) => SECOND_PASS.includes(k))).toEqual([...SECOND_PASS].sort());
    expect(others.filter((k) => !SECOND_PASS.includes(k))).toEqual([
      // rows 533, 535 and 393: nine houses more, a slash read as "and" and a capital on the first word alone
      // the wording pass of 2026-12-25 (2c4ef51c3): seven services more, each printed in plain words
      'Citywide religious infrastructure', 'Diverse programming', 'Low-level enforcement', 'Network coordination', 'Price discovery', 'Quest coordination', 'Trade facilitation',
      'Apprenticeship programs', 'Bakers (5-15)', 'Blacksmiths (3-10)', 'Butchers (3-8)', 'Carpenters (5-15)',
      'Cathedral (10,000+ only)', 'Colosseum/arena', 'Docks/port facilities', 'Dream Parlor', 'Dream parlors (high magic)', 'Druid Circle', 'Elder Grove Council', 'Full religious coverage',
      // the audit of the joined site, 2026-12-25: one service of the gangs' house more, by the word of 2026-11-09 (the retired word is "gang" here)
      'Faction information',
      'Gates (if walled)', 'Gray market goods', 'Great cathedral', 'International trade center',
      "Lord's reeve", 'Mills (2-5)', 'Monastery or friary',
      'Multiple criminal factions', 'Multiple theaters', 'Palace/government complex', 'Small prison/stocks', 'Theater', 'Theaters', "Travelers' inn", 'Traveling hedge wizard', 'Traveling performers',
      'Undead labor', 'Village reeve', "Warden's Lodge", 'Weavers/Textile workers',
      'Cordage (specialty)', 'Emergency defense', 'Heavy labor', 'Labor hire', 'Labor placement', 'Laborer hire', 'Organised games', 'Perimeter defense', 'Price stabilisation', 'Seasonal specialties', 'Skilled labor matching', 'Specialty markets', 'Specialty repairs',
    ].sort());
    expect(institutionDisplayName('Multiple criminal factions')).toBe('Rival gangs');
    for (const key of others) expect({ key, inCatalogue: keys.has(key) }).toEqual({ key, inCatalogue: true });
    // …and no relabel keeps a count, so a city reader never sees a town's number.
    for (const key of others) {
      expect({ key, label: INSTITUTION_DISPLAY_NAMES[key], printsACount: /\(\d/.test(INSTITUTION_DISPLAY_NAMES[key]) })
        .toEqual({ key, label: INSTITUTION_DISPLAY_NAMES[key], printsACount: false });
    }
    expect(institutionDisplayName('Mills (2-5)')).toBe('Mills');
  });

  test('the family is exactly the six keys the census found', () => {
    const family = [...everyCatalogueKey()].filter(isParishKey);
    expect(family).toHaveLength(6);
  });

  test('"Burial grounds" cannot meet "Burial ground" in one settlement', () => {
    // The two labels are one letter apart, so the arm that makes the mapping safe is
    // the LADDER: the catalogue gives each tier exactly one burial rung, and these two
    // sit on different tiers. Re-derived from the catalogue, not asserted here — a
    // future catalogue that put both in one tier reds this and the label is re-thought.
    const tiersHolding = (name) => Object.entries(institutionalCatalog)
      .filter(([, byCategory]) => Object.values(byCategory || {})
        .some((byName) => byName && Object.prototype.hasOwnProperty.call(byName, name)))
      .map(([tier]) => tier);
    const singular = tiersHolding('Burial ground');
    const parish = tiersHolding('Parish burial grounds');
    expect(singular.length).toBeGreaterThan(0);
    expect(parish.length).toBeGreaterThan(0);
    expect(singular.filter((t) => parish.includes(t))).toEqual([]);
  });

  test('every mapped key is a REAL catalogue key — no orphan mappings', () => {
    const keys = everyCatalogueKey();
    for (const key of Object.keys(INSTITUTION_DISPLAY_NAMES)) {
      expect(keys.has(key)).toBe(true);
    }
  });

  test('no display label collides with an existing catalogue name', () => {
    // 'Burial grounds' (plural) must not BE another entry; 'Burial ground' is a
    // different string and is proved un-meetable by the ladder arm above.
    const keys = everyCatalogueKey();
    // A label that IS another institution's name would make two different institutions print the same word on one
    // roster. The two below are SERVICES the catalogue holds in both spellings (row 335): one service, one name.
    expect(Object.values(INSTITUTION_DISPLAY_NAMES).filter((label) => keys.has(label)).sort()).toEqual(['Heavy labour', 'Labour hire']);
  });
});
