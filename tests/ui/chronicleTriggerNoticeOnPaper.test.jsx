/** @vitest-environment jsdom */

/**
 * tests/ui/chronicleTriggerNoticeOnPaper.test.jsx: CARDS 3, STEP 3 (d), THE NOTICES. In a chronicle entry's full read
 * (`ChroniclePanel.jsx`'s entry pop-up) the line that says what triggered the entry is written on the paper in the
 * notice's form (the chair's ruling of 06:56 UTC): one line in the second ink under the kit's hairline; no ground, no
 * box, no side bar. Its words keep their place (the old border's width joins the padding; the old 3 px bar stood in
 * place of the left border). Its words stay letter for letter.
 */

import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ChroniclePanel from '../../src/components/ChroniclePanel.jsx';
import { SECOND } from '../../src/components/theme.js';
import { dayOf } from '../helpers/dayColour.js';

afterEach(() => cleanup());

describe('the chronicle entry\'s trigger line is written on the paper', () => {
  test('no ground, no box, no side bar; the kit\'s hairline above; the second ink; its words', () => {
    const entry = {
      id: 'c1', reason: 'progression', mode: 'full', createdAt: '2026-07-19T12:00:00.000Z',
      thesis: 'A thesis.', triggeredBy: 'A season advanced', aiSettlement: { thesis: 'A thesis.' }, aiDailyLife: {},
    };
    render(<ChroniclePanel entries={[entry]} />);
    fireEvent.click(screen.getByRole('button', { name: /Narrative Chronicles/ }));
    fireEvent.click(screen.getByRole('button', { name: /Read full/ }));
    const dialog = screen.getByRole('dialog');
    const lead = [...dialog.querySelectorAll('strong')].find((el) => el.textContent === 'Triggered by:');
    expect(lead, 'its words stay').toBeTruthy();
    const line = lead.parentElement;
    expect(line.textContent).toBe('Triggered by: A season advanced');
    const s = line.style;
    expect(s.background || s.backgroundColor || '', 'no ground').toBe('');
    expect(s.borderLeft || '', 'no side bar').toBe('');
    expect(s.border || '', 'no box').toBe('');
    expect(s.borderTop, 'the kit\'s hairline above').toMatch(/^1px solid/);
    expect(s.paddingLeft, 'the words keep their place (10 px and the old 3 px bar)').toBe('13px');
    const toRgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(dayOf(hex).slice(i, i + 2), 16)).join(', ')})`;
    expect(s.color, 'the second ink').toBe(toRgb(SECOND));
  });
});
