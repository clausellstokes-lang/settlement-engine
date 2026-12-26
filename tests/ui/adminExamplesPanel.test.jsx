/** @vitest-environment jsdom */
/**
 * adminExamplesPanel.test.jsx: "PUT THE EXAMPLES IN THE GALLERY" (SAMPLE WORDS I, 2026-12-25; admin/AdminExamplesPanel.jsx). One button and one line for
 * each example: where it stands, or why not. A failure ends the press there and can be pressed again; an example another account has put there is passed by.
 * That the press itself does what it says: tests/security/examplesInGallery.pglite.test.jsx.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const press = vi.hoisted(() => ({ there: vi.fn(), put: vi.fn(), list: vi.fn(async () => true) }));
vi.mock('../../src/lib/samplesInGallery.js', () => ({ examplesInGallery: press.there, putExampleInGallery: press.put }));
vi.mock('../../src/store/freshSaveListRead.js', () => ({ readListAfterFreshSave: press.list }));
vi.mock('../../src/store/index.js', () => ({ useStore: (/** @type {(s: any) => any} */ read) => read({ auth: { user: { id: 'staff-1' } } }) }));
import AdminExamplesPanel from '../../src/components/admin/AdminExamplesPanel.jsx';

const lines = () => screen.queryAllByRole('listitem').map((l) => l.textContent);
const button = () => /** @type {HTMLButtonElement} */ (screen.getByRole('button', { name: 'Put the examples in the Gallery' }));
beforeEach(() => { press.there.mockReset().mockResolvedValue(new Set()); press.put.mockReset().mockResolvedValue({ ok: true, id: 'row-1' }); press.list.mockClear(); });
afterEach(cleanup);

describe('the panel', () => {
  it('says where each example stands, before any press', async () => {
    press.there.mockResolvedValue(new Set(['cnocby']));
    render(<AdminExamplesPanel />);
    await waitFor(() => expect(lines()).toEqual(['Cnocby: in the Gallery', 'Mossgate: not in the Gallery yet', 'Black Crag: not in the Gallery yet', 'Falkenbrook: not in the Gallery yet']));
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(press.put).not.toHaveBeenCalled();
  });

  it('and says so where the Gallery does not answer', async () => {
    for (const answer of [async () => null, async () => { throw new Error('offline'); }]) {
      press.there.mockImplementation(answer);
      render(<AdminExamplesPanel />);
      await waitFor(() => expect(lines()[0]).toBe('Cnocby: the Gallery did not answer. Reload the page.'));
      cleanup();
    }
  });

  it('one press puts them there one after the other, for the account that presses, and cannot be pressed twice', async () => {
    /** @type {((v: any) => void)[]} */ const out = [];
    press.put.mockImplementation(() => new Promise((r) => { out.push(r); }));
    render(<AdminExamplesPanel />);
    await waitFor(() => expect(lines()).toHaveLength(4));
    fireEvent.click(button());
    fireEvent.click(button());
    await waitFor(() => expect(lines()).toEqual(['Cnocby: being put in the Gallery', 'Mossgate: not in the Gallery yet', 'Black Crag: not in the Gallery yet', 'Falkenbrook: not in the Gallery yet']));
    expect(press.put.mock.calls).toEqual([['cnocby', 'staff-1']]);
    for (const n of [0, 1, 2, 3]) { await waitFor(() => expect(out).toHaveLength(n + 1)); out[n]({ ok: true, id: `row-${n}` }); }
    await waitFor(() => expect(lines()).toEqual(['Cnocby: in the Gallery', 'Mossgate: in the Gallery', 'Black Crag: in the Gallery', 'Falkenbrook: in the Gallery']));
    expect(press.put.mock.calls.map(([slug]) => slug)).toEqual(['cnocby', 'mossgate', 'black-crag', 'falkenbrook']);
    await waitFor(() => expect(press.list).toHaveBeenCalledWith('row-3'));
    expect(button().disabled).toBe(false);
  });

  it.each([
    ['record', 'its record did not load. Press again.'], ['save', 'it was not saved. Press again.'], ['listing', 'it is saved, but not shared yet. Press again.'],
    ['share', 'it is saved, but not shared yet. Press again.'], ['copy', 'its page in the Gallery is not up to date yet. Press again.'], ['address', 'it is shared, but not at its own address yet. Press again.'],
  ])('a press that fails at "%s" ends there and says so, and the next one goes on', async (step, words) => {
    press.put.mockResolvedValueOnce({ ok: true, id: 'row-1' }).mockResolvedValueOnce({ ok: false, step });
    render(<AdminExamplesPanel />);
    await waitFor(() => expect(lines()).toHaveLength(4));
    fireEvent.click(button());
    await waitFor(() => expect(lines()).toEqual(['Cnocby: in the Gallery', `Mossgate: ${words}`, 'Black Crag: not in the Gallery yet', 'Falkenbrook: not in the Gallery yet']));
    expect(press.put).toHaveBeenCalledTimes(2);
    fireEvent.click(button());
    await waitFor(() => expect(lines()).toEqual(['Cnocby: in the Gallery', 'Mossgate: in the Gallery', 'Black Crag: in the Gallery', 'Falkenbrook: in the Gallery']));
  });

  it.each([
    ['has put there', { ok: false, step: 'save', elsewhere: true }], ['holds the address of', { ok: false, step: 'address', elsewhere: true, id: 'row-0' }],
  ])('one that another account %s is passed by', async (_, answer) => {
    press.put.mockResolvedValueOnce(answer);
    render(<AdminExamplesPanel />);
    await waitFor(() => expect(lines()).toHaveLength(4));
    fireEvent.click(button());
    await waitFor(() => expect(lines()).toEqual(['Cnocby: another account holds its address', 'Mossgate: in the Gallery', 'Black Crag: in the Gallery', 'Falkenbrook: in the Gallery']));
  });
});
