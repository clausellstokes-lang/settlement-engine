/** @vitest-environment jsdom */
/**
 * BACK GOES BACK ONE SCREEN (the owner's order of 2026-12-23): the one hook every page of several screens at one address uses
 * (src/hooks/useScreenSteps.js).
 */
import { useLayoutEffect, useState } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { useScreenSteps, backToFirstScreen, nextEntry, onTownEntry, screenHere, walkingBack } from '../../src/hooks/useScreenSteps.js';

/** @type {any} */ let page;
function Page({ first = 'one', only = null, ...rest }) {
  const [at, setAt] = useState(first);
  const steps = useScreenSteps('page', { at, show: (next) => { if (only && !only.includes(next)) return false; setAt(next); return true; }, ...rest });
  useLayoutEffect(() => { page = { ...steps, setAt }; });
  return <p>{at}</p>;
}
const shown = () => screen.getByText(/./).textContent;
const go = (at, opts) => act(() => { page.go(at, opts); });
/** One press of the browser's Back (or Forward), waited for. */
const walk = (n) => act(async () => {
  const came = new Promise((done) => { window.addEventListener('popstate', done, { once: true }); });
  window.history.go(n);
  await came;
  await new Promise((done) => { setTimeout(done, 20); });
});
const settle = () => act(async () => { await new Promise((done) => { setTimeout(done, 60); }); });

let visit = 0;
beforeEach(() => { visit += 1; window.history.pushState(null, '', `/visit-${visit}`); });
afterEach(cleanup);

describe('one screen, one entry', () => {
  test('the first screen writes itself into the entry it stands on and adds none', () => {
    const before = window.history.length;
    render(<Page />);
    expect(screenHere('page')).toEqual({ of: '', at: 'one', n: 0 });
    expect(window.history.length).toBe(before);
  });

  test('a move adds one entry of the same address; the same screen adds none', () => {
    render(<Page />);
    const push = vi.spyOn(window.history, 'pushState');
    go('two');
    expect(shown()).toBe('two');
    expect(push).toHaveBeenCalledTimes(1);
    expect(window.location.pathname).toBe(`/visit-${visit}`);
    go('two');
    expect(push).toHaveBeenCalledTimes(1);
    push.mockRestore();
  });

  test('Back and Forward put the screens back and add nothing', async () => {
    render(<Page />);
    go('two'); go('three');
    const push = vi.spyOn(window.history, 'pushState');
    await walk(-1); expect(shown()).toBe('two');
    await walk(-1); expect(shown()).toBe('one');
    await walk(1); expect(shown()).toBe('two');
    await walk(1); expect(shown()).toBe('three');
    expect(push).not.toHaveBeenCalled();
    push.mockRestore();
  });

  test('a move of the page itself writes over its entry: asked for, or a screen that changed by itself', async () => {
    render(<Page />);
    go('two');
    go('landed', { replace: true });
    expect(screenHere('page')).toEqual({ of: '', at: 'landed', n: 1 });
    act(() => { page.setAt('moved'); });
    expect(screenHere('page')).toEqual({ of: '', at: 'moved', n: 1 });
    await walk(-1);
    expect(shown()).toBe('one');
  });

  test('what the entry already holds is kept, and the marks of one entry are not carried on', () => {
    window.history.replaceState({ theirs: 7, notesUnsaved: true }, '');
    render(<Page />);
    expect(window.history.state).toMatchObject({ theirs: 7, notesUnsaved: true });
    go('two');
    expect(window.history.state).toEqual({ theirs: 7, screens: { page: { of: '', at: 'two', n: 1 } } });
    expect(nextEntry({ editKitPage: true })).toMatchObject({ theirs: 7, editKitPage: true });
  });
});

describe('coming back', () => {
  test('a page opened again on its entry shows the screen it was left on; another town\'s entry does not', () => {
    const { unmount } = render(<Page of="a" />);
    go('two');
    unmount();
    const again = render(<Page of="a" />);
    expect(shown()).toBe('two');
    again.unmount();
    render(<Page of="b" />);
    expect(shown()).toBe('one');
  });

  test('a page that keeps none begins at its first screen', () => {
    const { unmount } = render(<Page />);
    go('two');
    unmount();
    render(<Page kept={false} />);
    expect(shown()).toBe('one');
    expect(screenHere('page').at).toBe('one');
  });

  test('a screen that is no longer there falls back to what the page shows', () => {
    window.history.replaceState({ screens: { page: { of: '', at: 'gone', n: 2 } } }, '');
    render(<Page only={['one', 'two']} />);
    expect(shown()).toBe('one');
    expect(screenHere('page')).toEqual({ of: '', at: 'one', n: 2 });
  });
});

describe('beside the others who keep entries', () => {
  test('a link to a part of the page is an entry of the screen it was pressed on', async () => {
    render(<Page />);
    go('two');
    await act(async () => { window.location.hash = '#part'; await new Promise((done) => { setTimeout(done, 40); }); });
    expect(screenHere('page')).toMatchObject({ at: 'two', n: 2 });
    await walk(-1); expect(shown()).toBe('two');
    await walk(-1); expect(shown()).toBe('one');
  });

  test('a question holds the screen: Back asks, the screen stands, and its yes goes back', async () => {
    let yes = /** @type {null | (() => void)} */ (null);
    let dirty = true;
    render(<Page holds={(go_) => { if (dirty) yes = go_; return dirty; }} />);
    go('two');
    await walk(-1);
    expect(shown()).toBe('two');
    expect(screenHere('page')).toMatchObject({ at: 'two', n: 1 });
    dirty = false;
    act(() => { yes?.(); });
    await settle();
    expect(shown()).toBe('one');
  });

  test('a screen closed leaves the entry it added', async () => {
    render(<Page />);
    go('two'); go('form');
    act(() => { page.back('two'); });
    expect(shown()).toBe('two');
    await settle();
    expect(shown()).toBe('two');
    expect(screenHere('page')).toMatchObject({ at: 'two', n: 1 });
    await walk(-1); expect(shown()).toBe('one');
  });

  test('back over every screen of the page to its first, then what is to be done; at once where none was added', async () => {
    // the entry the page's screens stand on holds another slot's screen: the walk is not carried past it
    window.history.replaceState({ screens: { form: { of: '', at: '', n: 0 } } }, '');
    window.history.pushState({ screens: { form: { of: '', at: 'basic', n: 1 } } }, '');
    render(<Page />);
    const then = vi.fn(() => page.setAt('gone'));
    backToFirstScreen(['page', 'none'], then);
    expect(then).toHaveBeenCalledTimes(1);
    act(() => { page.setAt('one'); });
    go('two'); go('three');
    backToFirstScreen(['page', 'form'], then);
    expect(then).toHaveBeenCalledTimes(1);
    await settle();
    expect(then).toHaveBeenCalledTimes(2);
    expect(shown()).toBe('gone');
    expect(screenHere('form')).toMatchObject({ at: '', n: 0 });
  });

  test('a town\'s entries lie over the screen it was forged from: one step more, and a link inside it keeps the mark', async () => {
    window.history.replaceState({ screens: { form: { of: '', at: 'basic', n: 0 } } }, '');
    window.history.pushState(nextEntry({ town: true }), '');
    render(<Page />);
    go('two');
    expect(onTownEntry()).toBe(true);
    window.history.pushState(null, '', '#part'); // what the browser does for a link to a part
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(onTownEntry()).toBe(true);
    expect(screenHere('page')).toMatchObject({ at: 'two', n: 2 });
    const then = vi.fn();
    const steps = vi.spyOn(window.history, 'go');
    backToFirstScreen(['dossier'], then);
    expect(steps, 'the town alone, its dossier\'s own screens not opened').toHaveBeenCalledWith(-1);
    steps.mockRestore();
    await settle();
    expect(then).toHaveBeenCalledTimes(1);
  });

  test('a history shorter than the steps asked of it still ends the walk', async () => {
    window.history.replaceState({ screens: { page: { of: '', at: 'three', n: 9 } } }, '');
    const go_ = vi.spyOn(window.history, 'go').mockImplementation(() => {});
    const then = vi.fn();
    backToFirstScreen(['page'], then);
    expect(walkingBack()).toBe(true);
    await new Promise((r) => { setTimeout(r, 900); });
    expect(then).toHaveBeenCalledTimes(1);
    expect(walkingBack()).toBe(false);
    go_.mockRestore();
  });
});
