/**
 * THE GUARD OF THE SERVER'S TABLE OF HELD LINES (EDIT TABS 9, the agreement row of a finding sent by message, cured under the line
 * rule's guarantee). WHAT IS GUARANTEED: every form the server's table holds at this unit stays in it. A line written before a change
 * can stand in a share already saved, so a form is never taken out when its line is reworded: the new wording's forms are added
 * beside it. Each form is held here by a hash alone.
 */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { TEXTS, SIZES, cutOf, cutTexts, cutPresentTexts, CUT_BY_PREFIX, CUT_GATE } from './heldLineForms.js';
import { HELD_KIND_CUT_FORMER_LINES } from '../../src/domain/display/veilHeldHouseFormerLines.js';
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

// (EDIT TABS 10) the third agreement row of a finding sent by message, cured under the line rule's guarantee: the server's kinds cut.
// WHAT IS GUARANTEED: no text the cut holds at this unit ever leaves it; every present and former text of its lines is in it and
// passes its gate; and every present text it holds is what its source writes today, so a rewording turns this case red.
const HELD_CUT = [
  '319912d0cdddc54faa59855e', '34a3053e339c6d6cc100c488', '3bb45ed0db27937fe8a6353d', '49fd959a14fee055d87a3aef',
  '52283e5a0b197a41cf6146bd', '6349c4810633f46d67a0c8da', '63632c317667c6e4fcd520af', '65d66a0dd95518d5eff2a383',
  '77e72bc7b7c491574222a514', '854c59b425c22d8ef8ec401f', '9a6b4421af7c9c1e315181b1', 'a10af26664898edee8e2558d',
  'c2ef3b6ea132710456abc8cc', 'e98d31e1b411094568701590', 'ed8bea85e48181ed8cfc98c3', 'f64f97fa7ae40d8121875252',
  'f9576f906a35fed6ee69ea06', 'fd034c2536cb25190ed1ec8e',
];
const holds = (cut, role, t) => (CUT_BY_PREFIX.includes(role) ? cut.texts[role].some((p) => t.startsWith(p)) : cut.texts[role].includes(t));
const REWORDED = 'a reworded line: move its old text to HELD_KIND_CUT_FORMER_LINES in src/domain/display/veilHeldHouseFormerLines.js (add, never replace), write the new one into the kinds cut in docs/chair/2026-12-17/twenty-second/edit-mode/head225.sql, then run gen225.py';

describe('the server\'s kinds cut keeps every text it holds, holds every present and former text, and is tied to its sources', () => {
  it('every text the cut holds at this unit is still in it', () => {
    const now = new Set(Object.values(cutOf().texts).flat().map(hash));
    expect(now.size, 'positive control: the cut is read').toBeGreaterThanOrEqual(HELD_CUT.length);
    expect(HELD_CUT.filter((h) => !now.has(h)), 'a changed line keeps its old texts: add, never replace').toEqual([]);
  });

  it('every present and former text is in the cut', () => {
    const cut = cutOf();
    const all = cutTexts();
    expect(all.flatMap(([, vs]) => vs).length, 'positive control: the texts are read').toBeGreaterThan(14);
    expect(all.flatMap(([role, vs]) => vs.filter((v) => !holds(cut, role, v.text)).map((v) => `${role} [${v.at}]`)), REWORDED).toEqual([]);
  });

  it('every present text the cut holds is what its source writes today', () => {
    const cut = cutOf();
    const present = cutPresentTexts();
    const former = (role, t) => (HELD_KIND_CUT_FORMER_LINES[role] || []).some((f) => (CUT_BY_PREFIX.includes(role) ? f.startsWith(t) : f === t));
    const stale = Object.entries(cut.texts).flatMap(([role, ts]) => ts.filter((t) => !former(role, t)
      && !present[role].some((p) => (CUT_BY_PREFIX.includes(role) ? p.startsWith(t) : p === t))).map((t) => `${role}: ${hash(t)}`));
    expect(Object.values(cut.texts).flat().length, 'positive control: the cut is read').toBeGreaterThan(14);
    expect(stale, REWORDED).toEqual([]);
  });

  it('every present and former text holds one of its gate\'s markers as the record stores it', () => {
    const { marks } = cutOf();
    const lacking = cutTexts().flatMap(([role, vs]) => vs.filter((v) => {
      const stored = JSON.stringify(v.text);
      return !marks[CUT_GATE[role]].some((m) => (CUT_GATE[role] === 'smuggling' ? stored.toLowerCase().includes(m.toLowerCase()) : stored.includes(m)));
    }).map((v) => `${role} [${v.at}]`));
    expect(Object.values(marks).flat().length, 'positive control: the markers are read').toBeGreaterThan(4);
    expect(lacking, 'a text the gate would not walk: run gen225.py, which derives a marker for every former text').toEqual([]);
  });
});
