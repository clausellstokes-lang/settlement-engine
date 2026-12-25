/**
 * round1CrisisAfter.test.js: THE CURES OF A CRISIS'S LINES HOLD AFTER A CHANGE TOO (R1 CRISIS, 2026-12-25; the chair's round 2). Settlements of every
 * size, under every crisis and under none, each changed once through the one door; then the faults of the first reading are asked of its pages
 * (tests/helpers/round1CrisisFaults.js), one a class.
 */
import { beforeAll, expect, test } from 'vitest';
import { birthOf, CRISES, FAULTS, pageOf, SIZES } from '../../helpers/round1CrisisFaults.js';
import { CHANGES, changed, ready } from '../../helpers/round2Changes.js';

const KINDS = Object.keys(CHANGES);
/** @type {any[]} */ const pages = [];
beforeAll(async () => {
  await ready();
  const under = [...CRISES, null, null, null];
  for (let i = 0; i < 78; i += 1) {
    const kind = KINDS[Math.floor(i / 6) % KINDS.length];
    const next = changed(birthOf(SIZES[i % 6], `r2-after-${i}`, under[i % under.length]), kind);
    if (next) pages.push({ told: `r2-after-${i}, ${kind}`, kind, ...pageOf(JSON.parse(JSON.stringify(next))) });
  }
}, 180000);

test('changes of every kind were made', () => {
  expect(pages.length).toBeGreaterThanOrEqual(60);
  expect([...new Set(pages.map((p) => p.kind))].sort()).toEqual([...KINDS].sort());
});
test.each(FAULTS)('%s', (_name, crises, fault) => {
  const told = pages.filter((p) => !crises || crises.some((c) => p.crises.has(c)));
  expect(told.flatMap((p) => { const line = fault(p); return line ? [`${p.told}: ${String(line).slice(0, 200)}`] : []; })).toEqual([]);
});
