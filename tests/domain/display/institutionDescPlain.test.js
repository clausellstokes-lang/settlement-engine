/**
 * tests/domain/display/institutionDescPlain.test.js: the institutions' lines in plain words (second pass, rows 1300, 1307 to 1314).
 * Each key is a whole line a table of the catalogue holds, so no row of the table is dead; the printed line reaches a settlement's
 * page in its own size noun and holds none of the words it was written to be rid of.
 */
import { describe, it, expect } from 'vitest';
import { DESC_PLAIN, DESC_EVERY_CULTURE, descForEveryCulture } from '../../../src/domain/display/institutionDescPlain.js';
import { DESC_CHURCH_TWIN_SETS } from '../../../src/domain/display/institutionDescChurchTwins.js';
import { descPrintedBritish, descTableLines } from '../../../src/domain/display/institutionDescBritish.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';

describe('the lines in plain words', () => {
  it('every key is a line the tables hold, once, and its printed line is another', () => {
    const held = new Set([...descTableLines(), ...Object.values(DESC_CHURCH_TWIN_SETS).flat().map((l) => l.text),
      // round 1 of 2026-12-25: a stored line as a culture's words or a land's row have just said it (houseNameLinesByCulture.js, institutionDescNeeds.js)
      'A sale of local goods every fifth day. A charter from crown or lord is required.', 'Levies duties on goods that come and go by water or by road. Run by royal or municipal officials.']);
    const rows = [...DESC_PLAIN, ...DESC_EVERY_CULTURE];
    expect(rows).toHaveLength(213); // ROUND 1 of 2026-12-25: the lines that said more than this house (place.md 2, 12, 19), and round 2's of land and water; ROUND 2, defence: two more, the gangs that quarrel among themselves; COMPENDIUM TRUE (2026-12-25): six more, the open pit and the druids as the forge has them; SLIPS (2026-12-25): the workhouse
    // a line the catalogue has since replaced with its plain form: no table holds it, older saves store it
    const retired = ['Religious community. May operate hospital/school.'];
    expect(rows.filter(([stored]) => !held.has(stored)).map(([stored]) => stored)).toEqual(retired);
    expect(new Set(rows.map(([stored]) => stored)).size).toBe(rows.length);
    expect(rows.filter(([stored, printed]) => stored === printed)).toEqual([]);
  });
  it('a settlement prints the plain line for the stored one, in its own size noun, and keeps what it stores', () => {
    const stored = 'Organized shoemakers producing boots, shoes, and sandals for the urban population. Strictly regulated quality.';
    const inst = { name: "Cobbler's guild", desc: stored };
    const at = (tier) => institutionDescShown(inst, { tier, institutions: [inst], config: {} }, { audience: 'owner' });
    expect(at('town')).toBe('The town’s shoemakers, who make boots, shoes, and sandals to a standard the guild enforces.');
    expect(at('city')).toBe('The city’s shoemakers, who make boots, shoes, and sandals to a standard the guild enforces.');
    expect(inst.desc).toBe(stored);
  });
  it('a saved settlement that stores the monastery’s old line prints the plain one', () => {
    const inst = { name: 'Monastery or friary', desc: 'Religious community. May operate hospital/school.' };
    expect(institutionDescShown(inst, { tier: 'town', institutions: [inst], config: {} }, { audience: 'owner' }))
      .toBe('A religious community, with its own house and lands.');
  });
  it('a line that names one size is said for the settlement, on its page or in the Compendium', () => {
    expect(descPrintedBritish('Wells and springs throughout village.')).toBe('Wells and springs throughout the settlement.');
    expect(descForEveryCulture('Shared pasture for the hamlet\'s livestock.')).toBe('Shared pasture for the settlement’s livestock.');
  });
  it('the Chandler makes no rope of tallow, in any of its three lines (row 1300)', () => {
    const rope = DESC_PLAIN.filter(([stored]) => /rope/.test(stored));
    expect(rope).toHaveLength(3);
    for (const [stored, printed] of rope) {
      expect(descPrintedBritish(stored)).toBe(printed);
      expect(printed).toMatch(/hemp rope/);
    }
  });
});
