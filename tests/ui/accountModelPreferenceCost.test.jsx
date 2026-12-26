/** @vitest-environment jsdom */
/**
 * accountModelPreferenceCost.test.jsx (NEW WORDS 13, row 955): each choice of AI model says what an enhancement costs on it, and the figure is
 * the server's own. The choice stood on the Account until 2026-12-26 and stands on the page "Enhancement" since (enhance/CareChoices.jsx).
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import CareChoices from '../../src/components/enhance/CareChoices.jsx';
import { ENHANCE_CHOICES } from '../../src/config/enhanceChoices.js';

afterEach(cleanup);

const PRICES = /** @type {Record<string, number>} */ ({ quick: 6, fine: 12, finest: 22 });
const draw = (/** @type {any} */ extra = {}) => render(<CareChoices chosen="fine" onChoose={() => {}} working={false} disabled={false}
  costOf={(key) => ({ credits: PRICES[key], free: false })} {...extra} />);
const rows = () => [...document.querySelectorAll('.enh-choice')].map((r) => r.textContent);

test('every choice carries its own figure and what writes it', () => {
  draw();
  expect(rows()).toEqual(ENHANCE_CHOICES.map((c) => `${c.name}${c.by}${PRICES[c.key]} credits`));
  expect(screen.getAllByRole('radio').map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false']);
});

test('the free one says so in its price\'s place, and a price not here yet says that it is worked out', () => {
  draw({ costOf: (/** @type {string} */ key) => ({ credits: PRICES[key], free: key === 'quick' }) });
  expect(rows()[0]).toContain('Free, your first');
  cleanup();
  draw({ working: true, costOf: () => ({ credits: null, free: false }) });
  expect(rows().every((r) => r?.endsWith('Working it out'))).toBe(true);
});

test('a press on the row and the arrows choose, and neither does while an enhancement runs', () => {
  const choose = vi.fn();
  draw({ onChoose: choose });
  fireEvent.click(/** @type {Element} */ (document.querySelectorAll('.enh-choice')[2]));
  fireEvent.keyDown(screen.getAllByRole('radio')[1], { key: 'ArrowUp' });
  expect(choose.mock.calls).toEqual([['finest'], ['quick']]);
  cleanup();
  draw({ onChoose: choose, disabled: true });
  fireEvent.click(/** @type {Element} */ (document.querySelectorAll('.enh-choice')[2]));
  fireEvent.keyDown(screen.getAllByRole('radio')[1], { key: 'ArrowUp' });
  expect(choose).toHaveBeenCalledTimes(2);
});
