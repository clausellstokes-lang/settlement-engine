/**
 * THE GUARANTEE (N-20 point 9 (b)): WHAT HOLDS FOR A NAME OF TODAY'S SHAPE HOLDS FOR EVERY NEW FORM, in every reader of a
 * whole name. Proved red first on the forms to come (NAME FORMS BUILD 2, unit 4d-i), BEFORE any culture's rows are offered:
 *   - the roster's framer masks a name where it stands as a name, never inside another word (one name alone: "Otto" in
 *     "Ottoman");
 *   - the held-word rule takes a name's own words and never a particle of the table of forms ("von" in "Vonbrand");
 *   - the tie line that says a person is called "by surname" is said only of a person who bears a second part.
 * Today's names read as today: each arm holds a two-part name to its old result.
 */
import { describe, expect, it } from 'vitest';
import { rosterFramer } from '../../../src/generators/npc/rosterFrame.js';
import { holdsAName } from '../../../src/domain/traditions/traditionDescription.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../../src/data/npcData.js';

describe('NAME FORMS: the guarantee, in the readers the forms reach', () => {
  it('the framer masks a name as a name, never inside another word', () => {
    const frame = rosterFramer(['Hans Müller', 'Otto']);
    expect(frame('Otto met the Ottoman envoy at Hans Müller\'s door.')).toBe('@ met the Ottoman envoy at @\'s door.');
    expect(frame('Bottom of the well, said Otto.')).toBe('Bottom of the well, said @.');
    // today's shape, as today
    expect(rosterFramer(['Grete Weber', 'Hans Müller'])('Grete Weber owes Hans Müller.')).toBe('@ owes @.');
  });

  it('the held-word rule never holds a particle of the table of forms', () => {
    expect(holdsAName('The Vonbrand Fire', ['Konrad von Falkenburg'])).toBe(false);
    expect(holdsAName('The Zug Rising', ['Adelheid zu Hohenstein'])).toBe(false);
    expect(holdsAName('The Falkenburg Fire', ['Konrad von Falkenburg'])).toBe(true);
    expect(holdsAName('The Konradin Plague', ['Konrad von Falkenburg'])).toBe(true);
    // today's shape, as today
    expect(holdsAName('The Wolfsbane Massacre', ['Hans Wolf'])).toBe(true);
    expect(holdsAName('The Long Winter', ['Hans Wolf'])).toBe(false);
  });

  it('"by surname" is said only of a person who bears a second part', () => {
    const desc = STRESS_ECONOMIC_EFFECTS.family_complication.desc;
    const at = desc.lines.findIndex((l) => /by surname/.test(String(l.line)));
    expect(at).toBeGreaterThanOrEqual(0);
    const one = desc({ name: 'Otto' }, { name: 'Grete Weber' }, at);
    expect(one).not.toMatch(/by surname/);
    expect(one).toMatch(/Otto/);
    const king = desc({ name: 'Konrad III' }, { name: 'Grete Weber' }, at);
    expect(king).not.toMatch(/by surname/);
    // today's shape, as today
    expect(desc({ name: 'Hans Müller' }, { name: 'Grete Weber' }, at)).toBe('Hans Müller married into Grete Weber\'s family. Grete Weber opposed the match and still calls Hans Müller by surname.');
  });
});
