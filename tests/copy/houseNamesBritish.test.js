/**
 * houseNamesBritish.test.js: SPELLING 2, group (A) of the chair's ruling of 01:49 UTC on 2026-12-20 (the owner's word of
 * 2026-12-19, "British spelling everywhere"). Eight house names a saved town stores and the forge matches on are PRINTED
 * British through the existing seam (`src/domain/display/institutionDisplayName.js` :: INSTITUTION_DISPLAY_NAMES); the
 * stored name, the catalogue's key and every matcher stay letter for letter.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { institutionDisplayName, institutionHouseLabel } from '../../src/domain/display/institutionDisplayName.js';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';

/** stored (the catalogue's key) -> printed (the seam's label; the house label strips the catalogue's bracket) */
export const HOUSES = Object.freeze({
  Theaters: ['Theatres', 'Theatres'],
  'Multiple theaters': ['Multiple theatres', 'Multiple theatres'],
  "Travelers' inn": ["Travellers' inn", "Travellers' inn"],
  'Traveling hedge wizard': ['Travelling hedge wizard', 'Travelling hedge wizard'],
  'Traveling performers': ['Travelling performers', 'Travelling performers'],
  'Dream parlors (high magic)': ['Dream parlours (high magic)', 'Dream parlours'],
  'International trade center': ["Foreign merchants' exchange", "Foreign merchants' exchange"], // second pass, row 1305
  'Undead labor': ['Undead labour', 'Undead labour'],
});

describe('(A) eight house names print British; the stored name stays', () => {
  test('the seam prints each name British, as itself and as the house label, and by its lower-case spelling', () => {
    for (const [stored, [label, house]] of Object.entries(HOUSES)) {
      expect(institutionDisplayName(stored), stored).toBe(label);
      expect(institutionDisplayName({ name: stored }), stored).toBe(label);
      expect(institutionHouseLabel(stored), stored).toBe(house);
      expect(institutionDisplayName(stored.toLowerCase()), stored).toBe(label);
    }
  });

  test('the catalogue and the service tables still key each house by its stored spelling', () => {
    const catalogue = readFileSync('src/data/institutionalCatalog.js', 'utf8');
    for (const stored of Object.keys(HOUSES)) expect(catalogue.includes(`'${stored}'`) || catalogue.includes(`"${stored}"`), stored).toBe(true);
    const keyed = Object.keys(HOUSES).filter((stored) => Object.prototype.hasOwnProperty.call(INSTITUTION_SERVICES, stored));
    expect(keyed.length).toBeGreaterThan(3);
    for (const stored of keyed) expect(Object.keys(INSTITUTION_SERVICES[stored]).length, stored).toBeGreaterThan(0);
  });
});
