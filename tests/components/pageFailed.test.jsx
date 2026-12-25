/** @vitest-environment jsdom */
/**
 * pageFailed.test.jsx: THE TWO SCREENS OF A PAGE THAT FAILS TO DRAW (NOT FOUND 1, unit (n4)).
 *
 * It replaces tests/components/lookSiteRouteErrorBox.test.js, which held the look the owner's word of 2026-12-16 removes
 * (the route's box on a rubric rule at the left). Kept from it: every press. Here: (i) the route's screen is the
 * one sheet with the heading, a gold "Reload" and a sepia "Try again", each press as before; (ii) the whole-site
 * screen is the same heading on the plain paper ground with one gold "Reload" and no "Try again"; neither prints a
 * second line (the chair's ruling of 13:11 UTC on 2026-12-16); the two boundaries mount it.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import PageFailed from '../../src/components/PageFailed.jsx';
import { PAGE_FAILED_COPY } from '../../src/components/pageFailedCopy.js';

afterEach(() => { cleanup(); });

describe('(i) the route\'s screen', () => {
  test('the one sheet: its heading, its line, a gold Reload and a sepia Try again, each press as before', () => {
    const reload = vi.fn();
    const retry = vi.fn();
    const shown = vi.fn();
    const { container, unmount } = render(<PageFailed onRetry={retry} onShown={shown} reload={reload} />);
    expect(screen.getByRole('alert')).toBeTruthy();
    // CONTROL: the heading is present; and no second line (the chair's ruling of 13:11 UTC on 2026-12-16)
    expect(container.querySelector('.sg > .sg-sheet > .sg-head h1').textContent).toBe(PAGE_FAILED_COPY.heading); // one paper for every page (the owner, 2026-12-25)
    // anchored: the heading is asserted in this same container on the line above
    expect(container.textContent).not.toContain('Reload the page');
    const [first, second] = screen.getAllByRole('button');
    expect([first.textContent, second.textContent]).toEqual(['Reload', 'Try again']);
    // the gold main blot and the sepia (primitives/Button.jsx BLOTS)
    expect(first.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotgold)');
    expect(second.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotsepia)');
    fireEvent.click(first);
    expect(reload).toHaveBeenCalledTimes(1);
    fireEvent.click(second);
    expect(retry).toHaveBeenCalledTimes(1);
    // App lays it on About's ground while it shows, and takes it off when it goes
    expect(shown).toHaveBeenLastCalledWith(true);
    unmount();
    expect(shown).toHaveBeenLastCalledWith(false);
  });

  test('App\'s route boundary mounts it with its retry, the tab\'s title and the heading unchanged', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/App.jsx'), 'utf-8');
    const start = src.indexOf('label="App.route"');
    const block = src.slice(start, src.indexOf('<Suspense', start));
    expect(block).toMatch(/<PageFailed onRetry=\{retry\} onShown=\{setRouteFailed\}>/);
    expect(block).toContain('<RouteErrorTitle view={view} />');
    expect(src).toContain("const ROUTE_ERROR_HEADING = 'This page could not be shown';");
    // RE-AIMED 2026-12-22 (RUN 2, rows 1017 and 1022, d2af6bf103): the admin panel refused is drawn on the same ground
    expect(src).toMatch(/view: routeFailed \|\| staffOnly \? NOT_FOUND_VIEW :/);
  });
});

describe('(ii) the whole-site screen', () => {
  test('the same words on the plain paper ground, one gold Reload, no Try again, nothing asked of the app', () => {
    const reload = vi.fn();
    const { container } = render(<PageFailed ground reload={reload} />);
    const root = container.querySelector('.root-error-boundary');
    expect(root.style.background).toBe('rgb(251, 245, 230)'); // the page's ground by day; its name, which the night sets, is read in the source on the next line
    expect(readFileSync(resolve(process.cwd(), 'src/components/PageFailed.jsx'), 'utf8')).toContain("background: 'var(--sem-page-bg, #FBF5E6)'");
    expect(root.querySelector('h1').textContent).toBe(PAGE_FAILED_COPY.heading);
    // anchored: the heading is asserted in this same root on the line above
    expect(root.textContent).not.toContain('Reload the page'); // no second line; the heading above is the control
    const buttons = screen.getAllByRole('button');
    expect(buttons.map(b => b.textContent)).toEqual(['Reload']);
    expect(buttons[0].style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotgold)');
    fireEvent.click(buttons[0]);
    expect(reload).toHaveBeenCalledTimes(1);
    // no grammar class: its look is its own
    expect(container.querySelector('.sg')).toBeNull();
  });

  test('main.jsx\'s root boundary mounts it on the ground, with no retry', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/main.jsx'), 'utf-8');
    expect(src).toMatch(/<PageFailed ground>/);
    // anchored: the same source is asserted on the line above to mount PageFailed on the ground
    expect(src).not.toMatch(/<PageFailed[^>]*onRetry/);
  });

  test('the words: the heading without its full stop, the two presses, no second line', () => {
    expect(PAGE_FAILED_COPY).toEqual({
      heading: 'This page could not be shown',
      reload: 'Reload',
      retry: 'Try again',
    });
  });
});
