import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { test, expect } from 'vitest';
import { ROOT, corpusPools, readJson } from './factLayers.shared.mjs';
import { ruleOneReds, handReds, readHandLines, houseReadings, handHouseReadings } from './samenessHideable.walker.test.js';
import { createHash } from 'node:crypto';
const sha = (t) => createHash('sha256').update(String(t)).digest('hex').slice(0, 12);
test('PROBE', async () => {
  const pools = await corpusPools();
  const text = {};
  for (const p of pools) for (const v of p.variants) text[`${p.id}|${v.vid}`] = v.text;
  const rows = readJson('tests/lint/samenessHideable.handPools.json').rows;
  const hand = [];
  for (const { pool } of rows) {
    if (pool.startsWith('src/data/tensionSideMeanings.js')) continue;
    const [rel, symbol] = pool.split(' :: ');
    if (!existsSync(join(ROOT, rel))) continue;
    const value = (await import(join(ROOT, rel)))[symbol];
    if (value !== undefined) hand.push({ ref: pool, value });
  }
  const lines = readHandLines(hand);
  const byKey = {}; for (const l of lines) byKey[`${l.pool}|${l.sha}`] = l.text;
  writeFileSync(process.env.PROBE_OUT, JSON.stringify({ rows: ruleOneReds(pools), hand: handReds(hand), text, byKey, houses: houseReadings(pools), handHouses: handHouseReadings(hand) }));
  expect(1).toBe(1);
}, 60000);
