// PROBE (JOIN-REDS CHECK): W2's sample re-measured, printing ONLY the fields that differ from the manifest.
// Copied into a scratch worktree's tests/domain/ and run by name; never committed there.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { it } from 'vitest';
import { calibrationKeyOf, calibrationRows, calibrationSampleKeys, measureCalibrationRow } from '../fixtures/cartographyCalibrationCorpus.js';

it('W2 drift, field by field', () => {
  const manifest = JSON.parse(readFileSync(resolve('tests/fixtures/cartography-calibration-corpus.json'), 'utf-8'));
  const rows = calibrationRows();
  const recorded = Object.entries(manifest).map(([key, v]) => ({ key, tier: v.tier, institutions: v.institutions }));
  const keys = process.env.PROBE_KEYS ? process.env.PROBE_KEYS.split(',') : null;
  const sample = calibrationSampleKeys(recorded).filter((k) => !keys || keys.includes(k));
  const byKey = new Map(rows.map((row) => [calibrationKeyOf(row), row]));
  const F = ['institutions', 'districts', 'sceneBuildings', 'dark', 'outcome', 'reported', 'cartoBuildings', 'cartoRowBytes', 'cartoInstitutionRefs'];
  const out = [];
  for (const key of sample) {
    const m = measureCalibrationRow(byKey.get(key));
    const f = manifest[key];
    const d = F.filter((k) => JSON.stringify(m[k]) !== JSON.stringify(f[k])).map((k) => `${k} ${JSON.stringify(f[k])}->${JSON.stringify(m[k])}`);
    if (d.length) out.push(`${key}: ${d.join('; ')}`);
  }
  writeFileSync(process.env.PROBE_OUT || '/dev/stdout', `PROBE sample=${sample.length} drifted=${out.length}\n${out.join('\n')}\n`);
}, 600_000);
