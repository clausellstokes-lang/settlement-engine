/** @vitest-environment jsdom */
/**
 * formNameField.test.jsx: THE NAME'S LINE ON THE FORGE FORM (the owner, 00:01 UTC on 2026-12-22): filled in when the form
 * opens, following the tradition, the maker's own from the first letter, given back by emptying the line or by the die.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, waitFor } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));
vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: new Proxy({}, { get: () => vi.fn() }), EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));
const N = vi.hoisted(() => ({ n: 0 }));
vi.mock('../../src/lib/formName.js', () => ({
  drawFormName: (culture, last) => { N.n += 1; return { text: `${culture} ${N.n}`, last, seedFor: () => 'seed' }; },
}));

import { useStore } from '../../src/store/index.js';
import GenerateWizard from '../../src/components/GenerateWizard.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const INITIAL = useStore.getState();
let forged;
const seat = (more = {}) => {
  forged = vi.fn(async () => null);
  useStore.setState({ ...INITIAL, settlement: null, wizardMode: 'basic', generateSettlement: forged,
    auth: { ...INITIAL.auth, tier: 'free', role: 'user', user: { id: 'u1' } }, ...more }, true);
};
const open = async (filled = true) => {
  const { container } = render(<GenerateWizard isMobile={false} />);
  const line = () => container.querySelector('input[aria-label="Name"]');
  await act(async () => { await new Promise((r) => setTimeout(r, 0)); });
  if (filled) await waitFor(() => expect(line().value).toMatch(/ \d+$/));
  const press = (words) => fireEvent.click([...container.querySelectorAll('button')].find((b) => b.textContent === words));
  const die = () => fireEvent.click(container.querySelector('button[aria-label="Regenerate name"]'));
  const type = (value) => fireEvent.change(line(), { target: { value } });
  return { container, line, press, die, type };
};
const typed = () => useStore.getState().config.customName;

beforeEach(() => { N.n = 0; seat(); });
afterEach(() => { cleanup(); useStore.setState(INITIAL, true); });

describe('the name\'s line', () => {
  test('filled in when the form opens, a new one each time, and never written into the config', async () => {
    const first = (await open()).line().value;
    cleanup();
    const { container, line } = await open();
    expect(line().value).not.toBe(first);
    expect(typed()).toBe('');
    expectAbsentWithAnchor(container.querySelector('.cr-found').textContent, 'characters left', 'Size');
  });

  test('another tradition pressed: a new name of it at once; another choice leaves it', async () => {
    const { line, press } = await open();
    press('Greek-inspired');
    const greek = line().value;
    expect(greek).toMatch(/^greek /);
    press('Port'); press('Mining colony');
    expect(line().value).toBe(greek);
  });

  test('typed, it stays through every choice; emptied, the line waits empty and is filled when it is left', async () => {
    const { container, line, press, type } = await open();
    type('Ashford');
    press('Greek-inspired');
    expect([line().value, typed()]).toEqual(['Ashford', 'Ashford']);
    expect(container.querySelector('.cr-found').textContent).toMatch(/18 of 25 characters left/);
    type('');
    expect([line().value, line().placeholder]).toEqual(['', 'Random name']);
    fireEvent.blur(line());
    expect(line().value).toMatch(/^greek /);
    press('Norse-inspired');
    expect(line().value, 'it follows the tradition again').toMatch(/^norse /);
  });

  test('blanks before and after a typed name go when the line is left; the ones between its words stay', async () => {
    const { line, type } = await open();
    type(' Black  Crag  ');
    expect(typed(), 'while it is typed nothing is taken away').toBe(' Black  Crag  ');
    fireEvent.blur(line());
    expect([line().value, typed()]).toEqual(['Black  Crag', 'Black  Crag']);
    type('   ');
    fireEvent.blur(line());
    expect(typed(), 'blanks alone are no name').toBe('');
    expect(line().value).toMatch(/ \d+$/);
  });

  test('one letter taken from a drawn name makes it the maker\'s', async () => {
    const { line, press, type } = await open();
    type(line().value.slice(0, -1));
    const own = line().value;
    expect(typed()).toBe(own);
    press('Greek-inspired');
    expect(line().value).toBe(own);
  });

  test('a name typed at an earlier visit still stands, and the die gives it back to the tradition', async () => {
    seat({ config: { ...INITIAL.config, customName: 'Ashford', culture: 'norse' } });
    const { line, die } = await open(false);
    expect(line().value).toBe('Ashford');
    die();
    const one = line().value;
    expect(one).toMatch(/^norse /);
    die();
    expect(line().value).not.toBe(one);
    expect(typed()).toBe('');
  });

  test('the form\'s button hands the forge the name in the line; a typed one goes by the config alone', async () => {
    const { container, line, type } = await open();
    const press = async () => { await act(async () => { fireEvent.click([...container.querySelectorAll('button')].find((b) => b.textContent === 'Forge a settlement')); }); };
    await press();
    expect(forged.mock.calls[0][1].formName.text).toBe(line().value);
    type('Ashford');
    await press();
    expect(forged.mock.calls[1][1]).toEqual({ at: 'generateWizard', form: true });
  });

  test('signed out the form\'s choices are not forged, so no name is drawn', async () => {
    seat({ auth: { ...INITIAL.auth, tier: 'anon', user: null } });
    const { line } = await open(false);
    expect(line().value).toBe('');
  });
});
