/** @vitest-environment jsdom */
/**
 * doorsCuresTeasers.test.jsx: THE TEASERS CARRY ONE MARK (the doors lane, DOORS 26 unit 1;
 * the chair's ruling E-51 point 5 (a), rows 10 and U4 of the lane's table).
 *
 * Guaranteed: WHILE THE REALM IS CLOSED, THE RUMORS TEASER AND THE WAR TEASER EACH SAY "UNDER
 * DEVELOPMENT" ONCE, BY THE MARK, AND NEITHER SAYS "AVAILABLE AT LAUNCH". The mark ends the
 * teaser's paragraph, in the line, after its last sentence (on every view of Rumors the mark
 * stands alone: N-110 point 5 (b)); the pill is not drawn, and the paragraph keeps no
 * gap for it. With the Realm opened by the one helper (tests/helpers/openDoors.js): today's
 * teaser, the pill and all, and no mark.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

const H = vi.hoisted(() => ({ open: null }));

vi.mock('../../src/lib/underDevelopment.js', async (importOriginal) => {
  const actual = await importOriginal();
  const { openDoors } = await import('../helpers/openDoors.js');
  return { ...actual, doorClosed: (name) => openDoors(actual, H.open || []).doorClosed(name) };
});

import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import WarTab from '../../src/components/new/tabs/WarTab.jsx';

const TOWN = { id: 'quiet', name: 'Stillwater' };
const WAR = "From here you raise Stillwater's troops, send them out, call them home, and read what they report back.";
const PILL = 'Available at launch';
const MARK = 'Under development';

const count = (text, words) => text.split(words).length - 1;

/** The teaser card, its one paragraph, and what the card says. */
function teaser(testId) {
  const card = screen.getByTestId(testId);
  const paragraphs = card.querySelectorAll('p');
  expect(paragraphs).toHaveLength(1);
  return { card, p: paragraphs[0], text: card.textContent };
}

const FACES = [
  // N-110 point 5 (b): the Rumors tab's sentence about the realm's news goes on every face and the mark stands alone
  { name: 'Rumors, the owner view', id: 'rumors-teaser', el: () => <RumorsTab settlement={TOWN} saveId="quiet" />, words: '', last: '', closedGone: true },
  { name: 'Rumors, the player view', id: 'rumors-teaser', el: () => <RumorsTab settlement={TOWN} saveId="quiet" playerView />, words: '', last: '', closedGone: true },
  { name: 'Rumors, a public dossier', id: 'rumors-teaser', el: () => <RumorsTab settlement={TOWN} saveId="quiet" publicDossier />, words: '', last: '', closedGone: true },
  { name: 'War, the owner view', id: 'war-teaser', el: () => <WarTab settlement={TOWN} saveId="quiet" />, words: WAR, last: WAR, closedWords: '' },
  { name: 'War, the player view', id: 'war-teaser', el: () => <WarTab settlement={TOWN} saveId="quiet" playerView />, words: WAR, last: WAR, closedWords: '' },
];

beforeEach(() => { H.open = null; });
afterEach(cleanup);

describe('the teasers while the Realm is closed: one mark, no pill', () => {
  for (const face of FACES) {
    test(face.name, () => {
      render(face.el());
      // RE-AIMED (the owner's words of 2026-12-21, "Remove under development from rumors tab"; LIFT 2, unit U): on the Rumours tab no teaser and no mark while the Realm is closed. Was: the teaser held the mark once.
      if (face.closedGone) {
        expect(screen.queryByTestId(face.id)).toBe(null);
        expect(document.body.querySelectorAll('[data-under-development-mark]')).toHaveLength(0);
        expect(count(document.body.textContent, MARK)).toBe(0);
        return;
      }
      const { p, text } = teaser(face.id);
      // While closed the War teaser's mark stands alone (N-110 point 5 (b)); the Rumors teaser's words stand.
      const words = face.closedWords ?? face.words;
      // The teaser's own words stand (the anchor of the negative below), or the mark alone.
      expect(text).toContain(words ? face.last : MARK);
      expect(p.textContent).toBe(`${words}${MARK}`);
      // The mark ends the paragraph, in the line, once; the card says it once.
      const marks = p.querySelectorAll('[data-under-development-mark]');
      expect(marks).toHaveLength(1);
      expect(p.lastElementChild).toBe(marks[0]);
      expect(marks[0].textContent).toBe(MARK);
      expect(marks[0].style.display).not.toBe('block');
      expect(count(text, MARK)).toBe(1);
      // No pill, and no gap kept for it: the paragraph is the card's first child.
      expect(count(text, PILL)).toBe(0);
      expect(text.startsWith((words || MARK).slice(0, 20))).toBe(true);
      expect(p.parentElement.firstElementChild).toBe(p);
      expect(p.style.marginTop).toBe('0px');
    });
  }
});

describe('the teasers with the Realm opened by the one helper: today\'s teaser, the pill and all', () => {
  for (const face of FACES) {
    test(face.name, () => {
      H.open = ['realm'];
      render(face.el());
      const { p, text } = teaser(face.id);
      expect(text).toBe(`${PILL}${face.words}`);
      expect(p.textContent).toBe(face.words);
      expect(count(text, PILL)).toBe(1);
      expect(p.querySelectorAll('[data-under-development-mark]')).toHaveLength(0);
      expect(count(text, MARK)).toBe(0);
      expect(p.style.margin).toBe('8px 0px 0px');
    });
  }
});
