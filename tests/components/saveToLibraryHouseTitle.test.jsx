/** @vitest-environment jsdom */
/**
 * saveToLibraryHouseTitle.test.jsx: THE HOUSE BUTTON'S HOVER TITLE (POP-UPS 8, the small list's point (1), from the second
 * reader's report of 06:36 UTC on 2026-12-21). The "?" mark of the line form left with its note (POP-UPS 5, unit (a)); the same
 * commit also took the hover title "Saves once you sign in." off the house-button form, which drew no "?". The house button
 * (the default form) a visitor sees keeps its title, letter for letter; the line form (a host's own control) draws none.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

const state = vi.hoisted(() => ({ value: {} }));
vi.mock('../../src/store/index.js', () => ({ useStore: (selector) => selector(state.value) }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { save: vi.fn() } }));

import { SaveToLibraryButton } from '../../src/components/generate/SaveToLibraryButton.jsx';

afterEach(() => { cleanup(); state.value = {}; });

const TITLE = 'Saves once you sign in.';
const draw = (props = {}) => render(
  <SaveToLibraryButton settlement={{ name: 'Westhollow', tier: 'town' }} isMobile={false} onSignIn={() => {}} {...props} />,
);
/** A host's own control (the line form), handing on what it is given. */
const Line = ({ children, title, onClick, disabled }) => <button type="button" data-line title={title} onClick={onClick} disabled={disabled}>{children}</button>;

describe('the house button keeps its hover title', () => {
  test('a visitor: the house button carries "Saves once you sign in."', () => {
    const { container } = draw({ canSave: false });
    expect(container.querySelector('button').getAttribute('title')).toBe(TITLE);
  });
  test('a visitor: the line form carries no title', () => {
    const { container } = draw({ canSave: false, as: Line });
    expect(container.querySelector('button[data-line]')).not.toBeNull();
    expect(container.querySelector('button[data-line]').getAttribute('title')).toBeNull();
  });
  test('a maker who can save: the house button carries no such title', () => {
    const { container } = draw({ canSave: true });
    expect(container.querySelector('button').getAttribute('title')).toBeNull();
  });
});
