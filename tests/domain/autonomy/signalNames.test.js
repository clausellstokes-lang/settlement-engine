/** Row 1808: every registered signal has a plain printed name, once in the list. */
import { readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { signalRegistryEntries, signalName, signalOptionName, signalValueName } from '../../../src/domain/autonomy/index.js';

describe('the names of signals', () => {
  test('no name prints the key, and no two entries of the list read alike', () => {
    const entries = signalRegistryEntries();
    const names = entries.map(signalOptionName);
    expect(new Set(names).size).toBe(entries.length);
    for (const entry of entries) {
      expect(signalOptionName(entry)).toMatch(/^[A-Z][^._]*$/);
      // The fallback for an entry registered later begins with its id's first word; no seed entry wears it.
      expect(signalName(entry.id)).not.toMatch(/^(Causal|Pressure|Settlement|Pair|World) /); // anchored: the name is matched as a plain name just above
      for (const value of entry.values || []) expect(signalValueName(value)).toMatch(/^[A-Z][^_]*$/);
    }
  });

  test('a settlement variable wears the name the settlement page prints', () => {
    const page = readFileSync('src/components/new/tabs/SubstrateTab.jsx', 'utf8');
    const bands = signalRegistryEntries().filter((e) => e.read.kind === 'causalBand');
    expect(bands).toHaveLength(16);
    for (const entry of bands) expect(page).toContain(`${entry.read.key}: '${signalName(entry.id)}'`);
  });
});
