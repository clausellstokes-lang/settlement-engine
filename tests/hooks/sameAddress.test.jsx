/** @vitest-environment jsdom */
/**
 * A LINK TO WHERE ONE STANDS CHANGES NO HISTORY (src/hooks/sameAddress.js), held for the two that count a page's entries by their state:
 * hooks/useScreenSteps.js and compendium/frontPageBehind.js.
 *
 * THE BROWSER IS PLAYED BY THE STANDARD, which jsdom and Chromium do not follow here and Firefox does: a link to a part of the page adds an
 * entry, or replaces the one of the same address, and either way the entry holds no state and `popstate` is sent.
 */
import { useLayoutEffect } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, createEvent, fireEvent, render, screen } from '@testing-library/react';
import { useScreenSteps, screenHere } from '../../src/hooks/useScreenSteps.js';
import { useFrontPageBehind } from '../../src/components/compendium/frontPageBehind.js';
import { keepSameAddress } from '../../src/hooks/sameAddress.js';

const did = [];
/** The browser's own answer to a press no one has taken. */
function browser(e) {
  const link = e.target.closest?.('a');
  if (!link || e.defaultPrevented) return;
  e.preventDefault(); // jsdom's own walk
  const same = link.href === window.location.href;
  did.push(same ? 'replaced' : 'added');
  window.history[same ? 'replaceState' : 'pushState'](null, '', link.href);
  window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
}
const press = (name, init = {}) => act(() => { fireEvent.click(screen.getByText(name), init); });
const Links = () => (
  <>
    <a href="#sizes">Sizes</a><a href="#terrain">Terrain</a><a href="#sizes" target="_blank" rel="noreferrer">Elsewhere</a><a href="#sizes" download="">Keep</a>
    <h2 id="sizes">The sizes</h2>
    <details><summary>More</summary><button type="button" id="terrain">The land</button></details>
  </>
);

let visit = 0;
beforeEach(() => {
  visit += 1; did.length = 0;
  window.history.pushState(null, '', `/same-${visit}`);
  Element.prototype.scrollIntoView = vi.fn();
  window.addEventListener('click', browser);
});
afterEach(() => { cleanup(); window.removeEventListener('click', browser); delete Element.prototype.scrollIntoView; });

describe('the two counters', () => {
  test('useScreenSteps: the same link pressed twice is one entry', () => {
    const Page = () => { useScreenSteps('page', { at: 'one', show: () => true }); return <Links />; };
    render(<Page />);
    press('Sizes');
    expect(screenHere('page')).toMatchObject({ at: 'one', n: 1 });
    press('Sizes');
    expect(screenHere('page')).toMatchObject({ at: 'one', n: 1 });
    press('Terrain');
    expect(screenHere('page')).toMatchObject({ at: 'one', n: 2 });
    expect(did).toEqual(['added', 'added']);
  });

  test('"Back to the Compendium": the same link pressed twice is one entry, and the way back ends at the front page', () => {
    /** @type {any} */ let page;
    const Page = () => { const behind = useFrontPageBehind(true); useLayoutEffect(() => { page = behind; }); return <Links />; };
    render(<Page />);
    act(() => { window.history.pushState(null, '', `/same-${visit}/tiers`); page.opened(true); });
    press('Sizes'); press('Sizes');
    expect(window.history.state).toEqual({ compendiumUp: 2 });
    press('Terrain'); press('Terrain');
    expect(window.history.state).toEqual({ compendiumUp: 3 });
    expect(did).toEqual(['added', 'added']);
    const walk = vi.spyOn(window.history, 'go').mockImplementation(() => {});
    expect(page.back()).toBe(true);
    expect(walk).toHaveBeenCalledWith(-3);
    walk.mockRestore();
  });
});

describe('the press', () => {
  test('it goes to the part again: scrolled to, its fold open, the keyboard at it, nothing left on it', () => {
    keepSameAddress();
    render(<Links />);
    press('Terrain'); press('Terrain');
    expect(did).toEqual(['added']);
    expect(document.querySelector('details').open).toBe(true);
    expect(document.activeElement).toBe(document.getElementById('terrain'));
    press('Sizes'); press('Sizes');
    const heading = document.getElementById('sizes');
    expect(Element.prototype.scrollIntoView.mock.contexts.at(-1)).toBe(heading);
    expect(heading.hasAttribute('tabindex')).toBe(false);
    expect(document.activeElement).toBe(document.body);
  });

  test('a modifier key, another button, another window, a download, and a press the page has taken stay as they are', () => {
    keepSameAddress();
    render(<Links />);
    press('Sizes');
    did.length = 0;
    for (const init of [{ ctrlKey: true }, { metaKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }]) press('Sizes', init);
    press('Elsewhere'); press('Keep');
    expect(did).toHaveLength(7);
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
    const taken = createEvent.click(screen.getByText('Sizes'));
    taken.preventDefault();
    act(() => { fireEvent(screen.getByText('Sizes'), taken); });
    expect(Element.prototype.scrollIntoView).not.toHaveBeenCalled();
  });
});
