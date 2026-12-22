/** @vitest-environment jsdom */
/**
 * tests/components/rumorsTabLifted.test.jsx: A READER'S RUMOURS TAB PRINTS THE LIFTED RUMOURS (LIFT 1; N-145).
 *
 * On a reader's face (the shared page and the player view) the tab prints the rumours the maker lifted, read off the
 * stamp's one site of the record it is handed: under the head "Rumours in <name>", one entry a rumour, its telling and
 * where it is heard, and nothing of its kind or truth. A record whose stamp lifts none prints no such section.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import RumorsTab from '../../src/components/new/tabs/RumorsTab.jsx';
import { PUBLIC_PROSE_VERSION, PUBLIC_PROSE_LAW } from '../../src/domain/display/publicProse.js';

afterEach(cleanup);
const ROWS = [
  { telling: 'The miller owes the smith, and has owed for a long while.', heard: 'Heard at the mill, from a carter.' },
  { telling: 'Keep the two brewers at different tables.', heard: 'Heard in the market, from a stallholder.' },
];
const stamped = (/** @type {any} */ blocks) => ({ id: 'r-1', name: 'Ashby', tier: 'town', publicProse: { v: PUBLIC_PROSE_VERSION, law: PUBLIC_PROSE_LAW, blocks } });

describe('a reader\'s Rumours tab', () => {
  for (const face of [{ publicDossier: true }, { playerView: true }]) {
    test(`${JSON.stringify(face)}: prints the lifted rumours off the stamp, its telling and where it is heard alone`, () => {
      render(<RumorsTab settlement={stamped({ 'town:rumors': ROWS })} saveId="r-1" {...face} />);
      const section = screen.getByTestId('town-rumors');
      expect(section.querySelector('h2.lk-sechead__text')?.textContent).toBe('Rumours in Ashby');
      const cards = screen.getAllByTestId('town-rumor');
      expect(cards.map((c) => [c.querySelector('.lk-entry__name')?.textContent, c.querySelector('.lk-entry__desc p')?.textContent])).toEqual(ROWS.map((r) => [r.telling, r.heard]));
      expect(section.querySelector('details')).toBe(null);
    });
    test(`${JSON.stringify(face)}: a stamp that lifts none prints no such section`, () => {
      render(<RumorsTab settlement={stamped({})} saveId="r-1" {...face} />);
      expect(screen.queryByTestId('town-rumors')).toBe(null);
    });
  }
});
