/**
 * mesoamericanHeadPriest.test.js - SOUTH ASIAN BUILD 6, THE MESOAMERICAN-INSPIRED HEAD PRIEST (the chair's N-45 point 4).
 *
 * In the Mesoamerican-inspired overlay of `faceHonorifics.js`, the cells that printed "Head Monk" and "Head Nun" before the
 * abbot, the senior abbot, the abbess and the senior abbess print "Head Priest" and "Head Priestess". No other culture's
 * cell moves.
 *
 * REDS WHEN: a Mesoamerican-inspired abbot's or abbess's card (the house's title, a man or a woman holding it) prints "Head
 * Monk" or "Head Nun"; or any other culture's abbot's honorific moves.
 */
import { describe, expect, test } from 'vitest';
import { honorificOfTitle } from '../../src/data/faceHonorifics.js';
import { cardHonorificOf } from '../../src/domain/people/cardDoor.js';
import { titleForHolder } from '../../src/data/holderTitleForms.js';

const TITLES = ['the abbot', 'the senior abbot'];
/** A card of a house whose title is `title`, held by a holder of `gender` (the title the holder is born with). */
const card = (title, gender) => ({ id: 'npc_x', name: 'A B', gender, title: titleForHolder(title, gender), institution: { kind: 'house', key: 'K', name: 'K', title } });

describe('THE MESOAMERICAN-INSPIRED HEAD PRIEST (N-45 point 4)', () => {
  test('the abbot, the senior abbot, the abbess and the senior abbess print Head Priest and Head Priestess', () => {
    for (const t of TITLES) {
      expect(honorificOfTitle(t, 'male', 'seed', { culture: 'mesoamerican' }), t).toBe('Head Priest');
      expect(honorificOfTitle(t, 'female', 'seed', { culture: 'mesoamerican' }), t).toBe('Head Priestess');
      expect(cardHonorificOf(card(t, 'male'), { config: { culture: 'mesoamerican' }, institutions: [] }), t).toBe('Head Priest');
      expect(cardHonorificOf(card(t, 'female'), { config: { culture: 'mesoamerican' }, institutions: [] }), `${titleForHolder(t, 'female')}`).toBe('Head Priestess');
    }
  });

  test('no other culture\'s cell moves', () => {
    for (const c of ['arabic', 'east_asian', 'south_asian', 'steppe', 'norse', 'latin']) {
      for (const t of TITLES) {
        expect(honorificOfTitle(t, 'male', 'seed', { culture: c }), `${c} ${t}`).toBe('Head Monk');
        expect(honorificOfTitle(t, 'female', 'seed', { culture: c }), `${c} ${t}`).toBe('Head Nun');
      }
    }
    expect(honorificOfTitle('the abbot', 'male', 'seed', { culture: 'germanic' })).toBe('Abbot');
  });
});
