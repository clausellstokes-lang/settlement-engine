/**
 * THE GUARD OF THE SERVER'S TABLE OF HELD LINES (EDIT TABS 9, the agreement row of a finding sent by message, cured under the line
 * rule's guarantee). WHAT IS GUARANTEED: every form the server's table holds at this unit stays in it. A line written before a change
 * can stand in a share already saved, so a form is never taken out when its line is reworded: the new wording's forms are added
 * beside it. Each form is held here by a hash alone.
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { TEXTS, SIZES } from './heldLineForms.js';
import { speakTierNoun } from '../../src/domain/display/stateProse/stateProseKernel.js';

const HELD = [
  '0eb17e7ff33ca69ab36d06e2', '1984a94feb057d8d1439fb6e', '253bd1a15401f32d4ed9732b', '2f5c9ff7093f80cb43714b1b',
  '30093b8d2696ca60857f3895', '32d0bba054a37d7424d4735c', '4019252af3803fbf70c7fa8f', '4c4fd277f6276435b66976e1',
  '62086e5f09fd7c4c23a7495f', '6321b573e1cfe294a3162cc9', '66732dacae1a73fec4678d15', '6cdfa633aba25af86a7d7772',
  '6dc75bb2b34273a72f123097', '71f24709ff0522953499d186', '85ddebe614febdeaa51d4523', '886c9fba48413da397718a2d',
  '88f81c1519aff6c4a7f1342c', '8a8dc1d1bbcd2e2fd88d9d4e', '8c92fea9a70a90f714cdfa07', '8ccbf2c10305449bdeda1fef',
  '97107ee4efec7c8760d9c247', '97f802a93ed4846527036759', '9ebd8314fcd6244608580f0e', 'a56ef40658950ccd8a4edb65',
  'ab9167869ab89a7204f7d2a3', 'aecf1de625d14404a226c700', 'b02c7c7121e8ce124a507006', 'b5b623d32582260a67e5b335',
  'bcd94b58be34c16ac989e1b2', 'c12de08778005aba01e47321', 'c7199fb9e22c5b6dc2c70800', 'c978268cb5951b446021e90f',
  'f9d94ec1f5a797f13368e3dc',
  // (EDIT TABS 9, the second agreement row of a finding sent by message, cured under the line rule's guarantee) the former texts' forms
  '23bfe5338f272c0ed2fa4607', '2d8851c2dd202f79a7a3cd8b', '2f74adecdaf69152e2404157', '341cbced0a27cdbed09b595f',
  '4682021f0080ece3aa608c4e', '6ec04f2bcc09614584788663', '70e6d846d958634a62a22cd4', 'e243879fb71f4a2fc94754ac',
  'ef95e199beba1e4e0042edee', 'faa816316e3c0c150ef4e2eb', 'fb15d7c9a22ac506f9373873',
];

/** The forms of the table, as the migration writes them. */
function tableForms() {
  const sql = readFileSync(new URL('../../supabase/migrations/225_edit_mode_shared_copy.sql', import.meta.url), 'utf8');
  const at = sql.indexOf('(c1) (EDIT MODE 17)');
  const from = sql.indexOf('from (values ', at);
  const to = sql.indexOf(') as f(pattern, line)', from);
  expect(at > 0 && from > at && to > from, 'the table is found').toBe(true);
  const body = sql.slice(from + 'from (values '.length, to + 1);
  const forms = new Set();
  for (const m of body.matchAll(/\(\s*'((?:[^']|'')*)'\s*,\s*'((?:[^']|'')*)'\s*\)/g)) forms.add(m[2].replace(/''/g, "'"));
  return forms;
}
const hash = (t) => createHash('sha256').update(t).digest('hex').slice(0, 24);

describe('the server\'s table of held lines keeps every form it holds', () => {
  it('every form held at this unit is still in the table', () => {
    const now = new Set([...tableForms()].map(hash));
    expect(now.size, 'positive control: the table is read').toBeGreaterThanOrEqual(HELD.length);
    const gone = HELD.filter((h) => !now.has(h));
    expect(gone, 'a changed line keeps its old forms: add, never replace').toEqual([]);
  });

  it('every form of every present and former text is in the table', () => {
    const now = tableForms();
    const missing = TEXTS.flatMap(([kind, vs]) => vs.flatMap((v) => SIZES.map((size) => speakTierNoun(v.text, size))
      .filter((f) => !now.has(f)).map(() => `${kind} [${v.at}]`)));
    expect(TEXTS.flatMap(([, vs]) => vs).length, 'positive control: the texts are read').toBeGreaterThan(8);
    expect([...new Set(missing)], 'a reworded line: move its old text to src/domain/display/veilHeldHouseFormerLines.js (add, never replace), then run gen225.py').toEqual([]);
  });
});
