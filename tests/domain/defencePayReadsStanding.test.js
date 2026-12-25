/**
 * defencePayReadsStanding.test.js — COHERENCE-UPKEEP-6, the chair's ruling 1(b) on REVIEW-UPKEEP-2 (H1, H2):
 * ONE LABEL SPEAKS FOR PAY. Every sentence about paying for defence reads the standing label (the label
 * with no crisis in force) through its one home, `keep.js :: standingLabelOf` / `keepOfRecord`: the
 * PDF's money line (`threatAssessment.js`, the Economic Survival row) and the guard assessment's purse
 * lines (`safetyProfile.js :: keptGuardLine`, called at `economicState.js`). The PDF's money line reads
 * its row's own score, which is paid at the standing label (the cure of 0c0e8f99f; see the test).
 */
import { describe, expect, test } from 'vitest';
import { buildThreatAssessment } from '../../src/domain/display/threatAssessment.js';
import { standingLabelOf, keepOfRecord, keepOf } from '../../src/domain/facts/keep.js';

const roster = [{ name: 'Town walls', category: 'Defense' }, { name: 'Garrison', category: 'Defense' }, { name: 'Town watch', category: 'Defense' }];
/** A record as the generator stores it; only the fields the row reads. */
const record = (economic, economicState) => ({
  institutions: roster, config: { monsterThreat: 'heartland' },
  defenseProfile: { scores: { military: 70, monster: 50, internal: 50, economic, disaster: 50 } },
  economicState: { safetyProfile: {}, ...economicState },
});
const moneyLine = (r) => buildThreatAssessment(r).find((row) => row.label === 'Economic Survival').assess;

describe('one label speaks for pay (ruling 1(b))', () => {
  test('the one home answers the standing label, and the printed one where a record has none', () => {
    expect(standingLabelOf({ prosperity: 'Struggling', prosperityStanding: 'Prosperous' })).toBe('Prosperous');
    expect(standingLabelOf({ prosperity: 'Poor' })).toBe('Poor');
    expect(keepOfRecord({ prosperity: 'Struggling', prosperityStanding: 'Prosperous' })).toEqual(keepOf('Prosperous'));
  });

  // Re-keyed at COHERENCE-UPKEEP-6's cure of 0c0e8f99f (the thirty-town read of ruling 1(c)): keyed to the
  // standing label, the money line disagreed with its own row's badge and with the screen's row. It reads its
  // row's OWN score, which is itself paid at the standing label (keepOfRecord): one label speaks through it.
  // RULING 1(b) AMENDED by the fifteenth chair (CLOSE 2, AR-7b, 2026-12-04 22:22 UTC; the pin's last form at 0c0e8f99f):
  // "the money line never speaks for a different number than its row's badge; in a town the desk reads as well off, the
  // line's lead is withheld and the badge is unchanged." The well-off shape ({ prosperity: 'Wealthy' }: the defense desk's
  // reader, `prosperity: ≥ prosperous` through factsOf) leaves this arm for the one below; every other shape keeps it.
  // AR-7c (2026-12-05): the reader widened by one tier (`prosperity: ≥ comfortable`); the shapes here stay below it.
  test('the money line speaks for the same number as its row\'s badge, in every record shape not read as well off', () => {
    const rowOf = (r) => buildThreatAssessment(r).find((row) => row.label === 'Economic Survival');
    for (const [economic, words] of [[90, 'Money enough to ride out a long crisis'], [50, 'Money enough for a short crisis'], [30, 'The defenders are already paid late'], [10, 'There is no money']]) {
      for (const es of [{ prosperity: 'Struggling', prosperityStanding: 'Prosperous' }, { prosperity: 'Poor', prosperityStanding: 'Poor' }]) {
        const row = rowOf(record(economic, es));
        expect(row.assess.startsWith(words), `${economic} ${JSON.stringify(es)}`).toBe(true);
        expect(row.color, 'anchored: one number, one colour').toBe(rowOf(record(economic, { prosperity: 'Moderate' })).color);
      }
    }
  });

  // AR-7c (the fifteenth chair's ruling, 2026-12-05): well off is Comfortable or better; the Comfortable shape joins the arm.
  test('in a town read as well off the lead that denies the money is withheld, the badge unchanged, force or none (AR-7b)', () => {
    const rowOf = (r) => buildThreatAssessment(r).find((row) => row.label === 'Economic Survival');
    const noForce = (economic, es) => ({ ...record(economic, es), institutions: [{ name: 'Town walls', category: 'Defense' }] });
    for (const es of [{ prosperity: 'Wealthy' }, { prosperity: 'Prosperous' }, { prosperity: 'Comfortable' }]) {
      const nothing = es.prosperity === 'Comfortable' ? 'Nothing is laid by for a long crisis.' : 'What is laid by would not last a long crisis.';
      for (const [economic, force, want] of [
        [30, record, nothing], // SLIPS (2026-12-25): the desk's row says that nothing is laid by (a rich town: a little), so no line empties reserves
        [10, record, nothing],
        [30, noForce, nothing],
        [10, noForce, nothing],
        [90, record, 'Money enough to ride out a long crisis'],
        [50, record, 'Money enough for a short crisis'],
      ]) {
        const row = rowOf(force(economic, es));
        expect(row.assess.startsWith(want), `${economic} ${force === record ? 'force' : 'no force'} ${JSON.stringify(es)}: ${row.assess}`).toBe(true);
        expect(row.color, 'the badge unchanged: one number, one colour').toBe(rowOf(record(economic, { prosperity: 'Moderate' })).color);
      }
    }
  });
});
