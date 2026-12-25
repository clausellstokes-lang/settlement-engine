/** @vitest-environment jsdom */
/**
 * tests/components/pageHeaderControlsBeside.test.jsx: A PAGE'S CONTROLS STAND ON ITS TITLE'S LINE WHEREVER THEY FIT (primitives/PageHeader.jsx,
 * 2026-12-25). The row wraps when the title's box and the controls ask for more than it has. A title alone asks for its own width; only a
 * line of words under it asks for 340 px, so that it is not pressed into a narrow column.
 */
import { afterEach, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import PageHeader from '../../src/components/primitives/PageHeader.jsx';

afterEach(cleanup);
const box = () => screen.getByRole('heading').parentElement;

test('a title alone asks for no more than its own width', () => {
  render(<PageHeader title="Screen" actions={<button type="button">View</button>} />);
  expect(box().style.flex).toBe('1 1 auto');
});
test('a line of words under the title keeps 340 px beside the controls, and neither is capped', () => {
  render(<PageHeader title="Screen" subtitle="A line of words." actions={<button type="button">View</button>} />);
  expect(box().style.flex).toBe('1 1 340px');
  expect(box().style.maxWidth).toBe('');
});
