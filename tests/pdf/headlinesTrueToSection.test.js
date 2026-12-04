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
