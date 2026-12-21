/** @vitest-environment jsdom */
/**
 * LOOK PANELS 6, unit 2: THE SHARED EMPTY STATE IN THE NEW LOOK (the guard of the shared part's mount).
 *
 * The owner's order of 2026-12-14 and the look's laws: no filled box, no edge box. Outside the map the shared empty state
 * (`primitives/EmptyState.jsx`) is a note on the paper: its heading and its body in the page's own inks, read from the
 * root, with no ground, no edge and no inset at the sides; its one call to action as before. Inside the map's gate (the
 * map's own news panel mounts it) the old plate stands byte for byte. The role, the name, the words and the action kept.
 */
import React from 'react';
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent } from '@testing-library/react';
import EmptyState from '../../src/components/primitives/EmptyState.jsx';
import { IconsContext } from '../../src/components/primitives/IconsContext.js';

afterEach(cleanup);

const NO_FILL = ['', 'none', 'transparent'];
const NO_EDGE = ['', 'none', '0', '0px'];

describe('the shared empty state is a note on the paper', () => {
  test('no ground, no edge, no side inset; the inks are the root\'s', () => {
    const v = render(<EmptyState heading="No archived versions yet." body="Each version is kept here." />);
    const note = v.getByRole('note');
    expect(NO_FILL, 'no fill').toContain(note.style.background);
    expect(NO_FILL, 'no fill').toContain(note.style.backgroundColor);
    expect(NO_EDGE, 'no edge').toContain(note.style.borderStyle || note.style.border);
    expect(note.style.paddingLeft).toBe('0px');
    expect(note.style.paddingRight).toBe('0px');
    const [heading, body] = note.children;
    expect(heading.textContent).toBe('No archived versions yet.');
    expect(heading.style.color).toBe('var(--oc-ink-deepest)');
    expect(body.textContent).toBe('Each version is kept here.');
    expect(body.style.color).toBe('var(--oc-ink-body)');
  });

  test('the role, the name and the action kept', () => {
    const onClick = vi.fn();
    const v = render(<EmptyState align="center" heading="No campaign" body="Start one." action={{ label: 'Create a campaign', onClick }} />);
    const note = v.getByRole('note');
    expect(note.getAttribute('aria-label')).toBe('No campaign');
    expect(note.style.textAlign).toBe('center');
    fireEvent.click(v.getByRole('button', { name: 'Create a campaign' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('inside the map\'s gate the old plate stands as before', () => {
    const v = render(<IconsContext.Provider value={true}><EmptyState heading="No news yet." /></IconsContext.Provider>);
    const note = v.getByRole('note');
    expect(note.style.border).toBe('1px solid rgb(200, 184, 154)');
    expect(note.style.background).toBe('rgb(255, 251, 245)');
    expect(note.style.padding).toBe('16px 12px');
    expect(note.firstElementChild.style.color).toBe('rgb(27, 20, 8)');
  });
});
