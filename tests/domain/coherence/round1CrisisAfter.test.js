/**
 * round1CrisisAfter.test.js: THE CURES OF A CRISIS'S LINES HOLD AFTER A CHANGE TOO (R1 CRISIS, 2026-12-25; the chair's round 2). Settlements of every
 * size, under every crisis and under none, each changed once through the one door; then the faults of the first reading are asked of its pages
 * (tests/helpers/round1CrisisFaults.js), one a class.
 */
import { beforeAll, expect, test } from 'vitest';
import { birthOf, CRISES, FAULTS, pageOf, SIZES } from '../../helpers/round1CrisisFaults.js';
import { CHANGES, changed, ready, withoutItsForce } from '../../helpers/round2Changes.js';

const KINDS = Object.keys(CHANGES);
/** Places left with a hired company alone under an occupation, or with a charter hall alone under a siege. @type {Array<[string, string, string]>} */
const ALONE = [['metropolis', 'r2-alone-metropolis-18', 'occupied'], ['metropolis', 'r2-alone-metropolis-54', 'occupied'], ['metropolis', 'r2-alone-metropolis-68', 'occupied'], ['city', 'r2-alone-city-89', 'occupied'],
  ['village', 'r2-alone-village-79', 'under_siege'], ['city', 'r2-alone-city-71', 'under_siege']];
/** @type {any[]} */ const pages = [];
beforeAll(async () => {
  await ready();
  const under = [...CRISES, null, null, null];
  for (let i = 0; i < 78; i += 1) {
    const kind = KINDS[Math.floor(i / 6) % KINDS.length];
    const next = changed(birthOf(SIZES[i % 6], `r2-after-${i}`, under[i % under.length]), kind);
    if (next) pages.push({ told: `r2-after-${i}, ${kind}`, kind, ...pageOf(JSON.parse(JSON.stringify(next))) });
  }
  for (const [size, seed, crisis] of ALONE) {
    const next = withoutItsForce(birthOf(size, seed, crisis), crisis === 'under_siege' ? ['garrison', 'watch', 'militia', 'mercenary'] : undefined);
    pages.push({ told: `${seed}, without its force`, kind: 'without its force', ...pageOf(JSON.parse(JSON.stringify(next))) });
  }
  // the company stands alone first, and the occupation is laid on the place after
  const hired = changed(withoutItsForce(birthOf('metropolis', 'r2-alone-metropolis-18')), 'an occupation laid');
  pages.push({ told: 'an occupation laid on a hired company', kind: 'without its force', ...pageOf(JSON.parse(JSON.stringify(hired))) });
}, 180000);

test('changes of every kind were made', () => {
  expect(pages.length).toBeGreaterThanOrEqual(60);
  expect([...new Set(pages.map((p) => p.kind))].sort()).toEqual([...KINDS, 'without its force'].sort());
});
test('every sentence of a company or a hall left alone and idle is met', () => {
  const said = pages.filter((p) => p.kind === 'without its force').map((p) => p.guard).join('\n');
  for (const line of ['the occupiers allow the hired company no work.', 'mercenary companies, but the occupiers allow them no work.', 'the siege has stopped the bounty work of', ' Offenders are tried at the court',
    ' Offenders go before the court;', ' Everyone who comes by road comes through the gates.', ' Smugglers have ways in beneath the walls.']) expect(said).toContain(line);
});
test.each(FAULTS)('%s', (_name, crises, fault) => {
  const told = pages.filter((p) => !crises || crises.some((c) => p.crises.has(c)));
  expect(told.flatMap((p) => { const line = fault(p); return line ? [`${p.told}: ${String(line).slice(0, 200)}`] : []; })).toEqual([]);
});
