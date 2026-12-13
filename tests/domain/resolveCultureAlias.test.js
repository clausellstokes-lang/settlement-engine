/**
 * tests/domain/resolveCultureAlias.test.js - THE LEGACY ALIAS HAS ONE RESOLUTION (SOUTH ASIAN BUILD 5; the chair's N-19
 * point 6 (c) and N-31 point 2 (c); CULTURES MEASURE 4's M4-1, its first half).
 *
 * A record that still carries the legacy token `mediterranean` (a town saved before the birth's own mapping) is read as
 * the Latin-inspired by every reader of `resolveSettlementCulture`: the gate, the leaf and the door. The resolution is the
 * alias table alone, inside that one function: a record with no culture stays no culture, and an unknown token stands as
 * it is (never `resolveCultureProfileKey`'s whole rule, which reads no culture as Germanic and an unknown token as the
 * blend). The birth's resolver (`data/cultureProfiles.js :: resolveCultureProfileKey`) holds its own table of the same
 * pair; this test holds the two in agreement (one table for both is a named optional follow-up, not built).
 */
import { describe, expect, it } from 'vitest';
import { resolveSettlementCulture } from '../../src/domain/resolveCulture.js';
import { resolveCultureProfileKey } from '../../src/data/cultureProfiles.js';
import { churchWordsHeld, druidWordsHeld } from '../../src/domain/display/churchWordCultures.js';
import { churchLineShown, houseNameShownIn, titleShownIn } from '../../src/domain/display/churchLinesElsewhere.js';

const TOKEN = 'mediterranean';
const byConfig = (culture) => ({ config: { culture } });
const byIdentity = (key) => ({ culturalIdentity: { key } });

describe('the legacy alias: one resolution, the alias table alone', () => {
  it('a record carrying the token reads as the Latin-inspired, by its config or by its identity alone', () => {
    expect(resolveSettlementCulture(byConfig(TOKEN))).toBe('latin');
    expect(resolveSettlementCulture(byIdentity(TOKEN))).toBe('latin');
    expect(resolveSettlementCulture({ config: { culture: TOKEN }, culturalIdentity: { key: TOKEN } })).toBe('latin');
  });

  it('the alias table alone: no culture stays none, the sentinel stays none, an unknown token and every canonical key stand', () => {
    expect(resolveSettlementCulture(null)).toBe(null);
    expect(resolveSettlementCulture({})).toBe(null);
    expect(resolveSettlementCulture(byConfig('random_culture'))).toBe(null);
    expect(resolveSettlementCulture(byConfig('atlantean'))).toBe('atlantean');
    for (const key of ['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek', 'arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'mixed']) {
      expect(resolveSettlementCulture(byConfig(key))).toBe(key);
    }
  });

  it('the two tables agree: the birth resolves the token as the page does', () => {
    expect(resolveCultureProfileKey(TOKEN)).toBe(resolveSettlementCulture(byConfig(TOKEN)));
  });

  it('the gate, the leaf, the title and the door read a record carrying the token as they read a Latin-inspired record', () => {
    const token = byConfig(TOKEN); const latin = byConfig('latin');
    expect(churchWordsHeld(token)).toBe(churchWordsHeld(latin));
    expect(druidWordsHeld(token)).toBe(druidWordsHeld(latin));
    for (const line of ['Tithes are collected.', 'Every parish served. Religious observance accessible to all.', 'church sway']) {
      expect(churchLineShown(line, token)).toBe(churchLineShown(line, latin));
    }
    expect(titleShownIn('the abbot', token, 'male')).toBe(titleShownIn('the abbot', latin, 'male'));
    expect(houseNameShownIn('Druid Circle', token)).toBe(houseNameShownIn('Druid Circle', latin));
  });
});
