/**
 * Row 1800: a drafted setting wears the Forge page's own words. That page exports most of
 * them nowhere, so each word is read back here from the file that prints it.
 */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SETTLEMENT_CONFIG_FIELDS, REALM_CONFIG_FIELDS, REALM_FIELDS_WIRE } from '../../src/domain/construct/configVocabulary.js';
import { SETTING_NAME, VALUE_NAME, settingName, settingValue } from '../../src/lib/intent/settingNames.js';

const forge = ['src/components/ConfigurationPanel.jsx', 'src/components/generate/FormNameField.jsx', 'src/components/generate/PrioritySliders.jsx', 'src/components/instant/InstantWorldEntry.jsx']
  .map((path) => readFileSync(path, 'utf8')).join('\n');

describe('the names of drafted settings', () => {
  it('every setting the wall admits has a name, printed by the Forge page', () => {
    expect(Object.keys(SETTING_NAME)).toEqual([...Object.keys(SETTLEMENT_CONFIG_FIELDS), ...Object.keys(REALM_CONFIG_FIELDS)]);
    for (const name of Object.values(SETTING_NAME)) {
      expect([`>${name}<`, `'${name}'`, `"${name}"`].some((said) => forge.includes(said)), name).toBe(true);
    }
  });

  it('every worded value is the choice the Forge page prints for it', () => {
    // the choices stand as [stored value, printed word] since the drop-down lists left (the owner, 2026-12-21: "not dropdowns")
    for (const [key, words] of Object.entries(VALUE_NAME)) {
      for (const [value, word] of Object.entries(words)) {
        expect(forge, key).toContain(`['${value}','${word}']`);
      }
    }
  });

  it('prints no stored value: enums, yes and no, random, the realm knobs', () => {
    expect(settingValue('settType', 'thorp')).toBe('Thorpe');
    expect(settingValue('settType', 'random')).toBe('Random');
    expect(settingValue('culture', 'random_culture')).toBe('Random');
    expect(settingValue('magicExists', true)).toBe('Yes');
    expect(settingValue('customName', 'random Ford')).toBe('random Ford');
    expect(settingValue('mapKind', '')).toBe('Random island');
    expect(settingName('guardTowers')).toBe('Guard towers');
    for (const fields of [SETTLEMENT_CONFIG_FIELDS, REALM_FIELDS_WIRE]) {
      for (const [key, spec] of Object.entries(fields)) {
        for (const value of spec.values || []) expect(settingValue(key, value), `${key} ${value}`).toMatch(/^[A-Z][^_]*$/);
      }
    }
  });
});
