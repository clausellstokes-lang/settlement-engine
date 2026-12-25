/**
 * RUNG-2 LANDING phase D, R-D2: the soak battery's A-06 reader reads the case its phrase list
 * missed — DS-DEF-4's denial ("No criminal infrastructure has been identified at …", its two
 * sister variants, or the tab's static no-organised-crime line) printed on the Defense tab under
 * the block's own "Active crime patterns" (soak1k-1801: religious fraud, informant networks). The
 * network-phrase arm reads as before. The survival-crime pattern's own text ("No criminal
 * infrastructure: …") is a pattern, not the denial, and is not read as one.
 */
import { describe, expect, it } from 'vitest';
import { crimeAbsentAndOrganised } from '../../scripts/audit/soak-review/checks.mjs';
import { variantByVid } from '../helpers/drawnProse.js';

/** DS-DEF-4's denial pool, computed (proseDrawnAnchors: never a literal state-prose anchor). */
const denialOf = (vid, settlement) => variantByVid({
  leaf: 'defense', blockId: 'DS-DEF-4', poolKey: 'structure null (nothing organized recognized)', vid, slots: { settlement },
});

const SOAK1K_1801 = [
  'Criminal Architecture & Public Order ▲',
  'Suspicious — religious upheaval',
  'Active crime patterns',
  'religious fraud',
  'False conversion declarations sold or arranged for a fee. Forged certification of compliance.',
  'informant networks',
  'Enforcement authorities paying for information about non-compliant households.',
  'Tarkhanbulag\'s books record no gang, guild or racket: what wrongdoing the hamlet has, people do on their own account.',
  'Armed Forces & Fortifications ▲',
].join('\n');

/** The same page in the words of today (the pass over every sentence, 2026-12-25); the text above is the soak's own page and stays. */
const SOAK1K_1801_NOW = SOAK1K_1801
  .replace('False conversion declarations sold or arranged for a fee. Forged certification of compliance.', 'False declarations of conversion are sold, and so are forged certificates. Some priests take money to record conversions that never took place.')
  .replace('Enforcement authorities paying for information about non-compliant households.', 'Those in charge pay for word of households that break the new rules. Neighbours report each other, often to settle a score.');

describe('A-06 reads the denial beside the block\'s own crime patterns', () => {
  it('the same page in the words of today is a finding too', () => {
    expect(SOAK1K_1801_NOW).not.toContain('False conversion declarations'); // anchored: the new line is asserted on the next one
    expect(SOAK1K_1801_NOW).toContain('False declarations of conversion are sold');
    expect(crimeAbsentAndOrganised(SOAK1K_1801_NOW, SOAK1K_1801_NOW)).toMatch(/crime patterns/);
  });

  it('soak1k-1801\'s planted Defense text is a finding', () => {
    expect(crimeAbsentAndOrganised(SOAK1K_1801, SOAK1K_1801)).toMatch(/crime patterns/);
  });

  it('each sister variant and the static line beside listed patterns is a finding', () => {
    for (const denial of [
      denialOf(2, 'Tarkhanbulag'),
      denialOf(3, 'Tarkhanbulag'),
      'No organized criminal infrastructure detected. Crime exists at a petty, individual level.',
    ]) {
      const defense = `Active crime patterns\nreligious fraud\nFalse declarations.\n${denial}`;
      expect(crimeAbsentAndOrganised(defense, defense)).not.toBeNull();
    }
  });

  it('the denial with no patterns listed, and a survival pattern without the denial, are not findings', () => {
    const denialOnly = `Criminal Architecture & Public Order ▲\n${denialOf(1, 'Ford')}`;
    expect(crimeAbsentAndOrganised(denialOnly, denialOnly)).toBeNull();
    const survival = 'Active crime patterns\nSurvival crime\nTheft driven by economic desperation rather than organization. No criminal infrastructure: the desperate steal alone.';
    expect(crimeAbsentAndOrganised(survival, survival)).toBeNull();
  });

  it('the network-phrase arm reads as before', () => {
    const screen = `${denialOf(1, 'Ford').split('. ')[0]}.\nRevenue funds the criminal network.`;
    expect(crimeAbsentAndOrganised(screen, '')).toMatch(/organised network/);
    expect(crimeAbsentAndOrganised('Revenue funds the criminal network.', '')).toBeNull();
  });
});
