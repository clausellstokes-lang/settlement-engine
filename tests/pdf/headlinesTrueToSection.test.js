/**
 * tests/pdf/headlinesTrueToSection.test.js — A CHAPTER'S HEAD STATES ONLY WHAT ITS OWN SECTION'S READER BEARS OUT (the
 * fifteenth chair's acceptance read, units AR-11, AR-12, AR-19, AR-20, AR-23; 2026-12-04). Where the body's reader is in
 * hand where the head is built, the head reads it; where it is not, the clause is withheld (absence contradicts nothing).
 *
 * @enforced-by npx vitest run tests/pdf/headlinesTrueToSection.test.js
 */
import { describe, expect, it } from 'vitest';
import { overviewHeadline } from '../../src/pdf/lib/headlines.js';

// ── AR-11: "no crisis on its hands this season" ─────────────────────────────────────────────────────────────────────
// The Overview head is built from the overview slice and the identity alone (Overview.jsx :: overviewHeadline(o, id)).
// Neither carries the Plot Hooks chapter's list (vm.hooks) nor Tonight's "What is urgent" line (composeTonightSheet over the
// record's pressure sentence; o.pressureSentence is the AI edition's only), so the calm clause cannot be read against
// either: it is WITHHELD in every town. The crisis lead (a stress in force) is untouched.
describe('AR-11: the calm clause is withheld (hooks and Tonight are not in the head\'s hand)', () => {
  it('Kashikund (ACCEPT A w2-hamlet-2): the label and the place, no claim of calm', () => {
    const h = overviewHeadline({ prosperity: 'Poor', stress: [] }, { name: 'Kashikund', tier: 'Hamlet', population: 93 });
    expect(h).toBe('Poor. Kashikund, a hamlet of 93.');
  });
  it('no town of any shape prints the calm clause; the viability tail stays', () => {
    for (const [o, id] of /** @type {Array<[any, any]>} */ ([
      [{ prosperity: 'Comfortable', stress: [] }, { name: 'Amarpeth', tier: 'Town', population: 1059 }],
      [{ prosperity: null, stress: [] }, { name: 'Lundey', tier: 'Hamlet', population: 78 }],
      [{ prosperity: 'Poor', stress: [] }, { tier: 'Village', population: 300 }],
      [{ prosperity: 'Poor', stress: [], viability: false }, { name: 'Humen', tier: 'Village', population: 300 }],
      [{ prosperity: 'Poor', stress: [] }, {}],
    ])) {
      const h = String(overviewHeadline(o, id));
      expect(h).not.toMatch(/crisis/i); // anchored: the exact forms are asserted below and above
    }
    expect(overviewHeadline({ prosperity: 'Comfortable', stress: [] }, { name: 'Amarpeth', tier: 'Town', population: 1059 })).toBe('Comfortable. Amarpeth, a town of 1,059.');
    expect(overviewHeadline({ prosperity: null, stress: [] }, { name: 'Lundey', tier: 'Hamlet', population: 78 })).toBe('Lundey, a hamlet of 78.');
    expect(overviewHeadline({ prosperity: 'Poor', stress: [] }, { tier: 'Village', population: 300 })).toBe('Poor. A village of 300.');
    expect(overviewHeadline({ prosperity: 'Poor', stress: [], viability: false }, { name: 'Humen', tier: 'Village', population: 300 }))
      .toBe('Poor. Humen, a village of 300. It may not survive as it stands.');
    expect(overviewHeadline({ prosperity: 'Poor', stress: [] }, {})).toBe('Poor.');
  });
  it('a crisis in force keeps its lead (the trouble as a thing seen)', () => {
    const h = overviewHeadline({ prosperity: 'Poor', stress: [{ label: 'Famine' }] }, { name: 'Kashikund', tier: 'Hamlet', population: 93 });
    expect(h).toMatch(/^Poor\. .*Kashikund, a hamlet of 93,.*famine.*\.$/);
  });
});

// ── AR-12: the economics head's claim about the top export ──────────────────────────────────────────────────────────
// No variant states a share of sales, income or living from the top export alone. The head names it in the cover's own
// words ("Top export: X"; the head's form "its top export is X"), with no quantity: the share the section prints is of
// INCOME SOURCES, a list the export is not keyed into, so no quantity word is read here.
import { economicsHeadline, ECONOMICS_HEADLINES } from '../../src/pdf/lib/headlines.js';

describe('AR-12: the top export named as the cover names it, no share', () => {
  it('Quirigtlan (ACCEPT A w2-hamlet-3): "its top export is healing waters", never "income rests on"', () => {
    const h = economicsHeadline({ prosperity: 'Prosperous', exportsShown: ['Healing waters (bottled)'], tradeStopped: false,
      incomeSources: [{ name: 'Harvest', percentage: 89 }, { name: 'Iron & Metalwork', percentage: 11 }], foodBalance: { surplus: 5 } });
    expect(h).toBe('Prosperous. Its top export is healing waters; it grows more food than it eats.');
  });
  it('every row of the table, on every good, states no share of sales, income or living', () => {
    for (const good of ['milled flour', 'hardwood beams', 'raw wool', 'sacred wood', 'salted fish', 'iron ore']) {
      for (const row of ECONOMICS_HEADLINES) {
        const said = row.say({ topExport: good });
        expect(said).toBe(`Its top export is ${good}`);
      }
      for (const prosperity of ['Poor', 'Moderate', 'Comfortable', 'Prosperous', 'Wealthy', 'Struggling']) {
        const h = String(economicsHeadline({ prosperity, exportsShown: [good] }));
        expect(h).toBe(`${prosperity}. Its top export is ${good}.`);
        expect(h).not.toMatch(/most of|mostly|rests on|living from|income/i); // anchored: h is asserted byte-equal one line above
      }
    }
  });
});
