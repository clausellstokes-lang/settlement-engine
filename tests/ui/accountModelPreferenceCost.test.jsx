/** @vitest-environment jsdom */
/**
 * accountModelPreferenceCost.test.jsx (NEW WORDS 13, row 955): each choice of AI model says what an enhancement costs on it, and the figure is
 * the server's own. The choice stood on the Account until 2026-12-26 and stands on the page "Enhancement" since (enhance/ScribeChoices.jsx).
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import ScribeChoices from '../../src/components/enhance/ScribeChoices.jsx';
import { ENHANCE } from '../../src/copy/enhance.js';
import { dollarsAtMost } from '../../src/config/pricingDisplay.js';
import { ENHANCE_CHOICES } from '../../src/config/enhanceChoices.js';

afterEach(cleanup);

const PRICES = /** @type {Record<string, number>} */ ({ quick: 9, fine: 23, finest: 41 });
const draw = (/** @type {any} */ extra = {}) => render(<ScribeChoices chosen="fine" onChoose={() => {}} working={false} disabled={false}
  costOf={(key) => PRICES[key]} {...extra} />);
const rows = () => [...document.querySelectorAll('.enh-choice')].map((r) => r.textContent);

test('every choice carries its own figure and what writes it', () => {
  draw();
  expect(rows()).toEqual(ENHANCE_CHOICES.map((c) => `${c.name}${c.by}${PRICES[c.key]} credits, ${ENHANCE.atMost(dollarsAtMost(PRICES[c.key]))}`));
  expect(screen.getAllByRole('radio').map((r) => r.getAttribute('aria-checked'))).toEqual(['false', 'true', 'false']);
});

test('no scribe is free, and a price not here yet says that it is worked out', () => {
  draw();
  expect(rows().some((r) => /free/i.test(r ?? ''))).toBe(false);
  expect(rows()[0]).toContain('9 credits'); // anchored: the row's end holds its price
  cleanup();
  draw({ working: true, costOf: () => null });
  expect(rows().every((r) => r?.endsWith(ENHANCE.working))).toBe(true);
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
