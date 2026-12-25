/** @vitest-environment jsdom */
/**
 * accountAiModelAtLaunch.test.jsx: "AI MODEL" WAITS FOR LAUNCH (the owner's word of 2026-12-25: "also hide the ai model option in account
 * until launch"). While purchases are closed neither the preference nor a word that sends a reader to it is drawn, and nothing stands in its
 * place; once they open it is whole again, with the choice an account saved before.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const store = vi.hoisted(() => ({ auth: { user: { id: 'u1' }, tier: 'free' }, savedSettlementsLoaded: true, campaignsLoaded: true, savedSettlements: [], campaigns: [] }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (/** @type {any} */ pick) => pick(store);
  useStore.getState = () => store;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/components/PrivacySettings.jsx', () => ({ default: () => <div data-stand-in="switches" /> }));
vi.mock('../../src/components/account/AccountShareTakeDown.jsx', () => ({ default: () => null }));

import AccountDataPrivacySection from '../../src/components/account/AccountDataPrivacySection.jsx';
import HowToUse from '../../src/components/HowToUse.jsx';
import { AI_MODEL_OPTIONS, isFastModelPreference } from '../../src/config/pricing.js';

const FAST = AI_MODEL_OPTIONS.filter((o) => isFastModelPreference(o.key))[0].key;
const open = () => vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const setModelPreference = vi.fn();
const save = vi.fn();
const data = () => render(<AccountDataPrivacySection auth={store.auth} modelPreference={FAST} setModelPreference={setModelPreference}
  handleSaveProfilePreferences={save} settlementCount={0} campaignCount={0} />);

describe('the Account\'s "Data and privacy"', () => {
  test('closed: no heading, no list, no line and no press of it, and the switches stand first under the part\'s name', () => {
    const { container } = data();
    expect(screen.getByRole('heading', { name: 'Data and privacy' })).toBeTruthy();
    const first = container.querySelector('.acct-section__body > div')?.firstElementChild;
    expect(first?.querySelector('[data-stand-in="switches"]')).toBeTruthy(); // nothing before them: no empty room, no line
    expect(container.querySelector('select')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();
    // anchored: the part is drawn, just above
    expect(container.textContent).not.toMatch(/AI model|Narration|at launch/);
    expect(setModelPreference).not.toHaveBeenCalled(); // what was saved is left as it is
  });

  test('open: the heading, the list on the choice saved before, and its press', () => {
    open();
    const { container } = data();
    const list = /** @type {HTMLSelectElement} */ (screen.getByRole('combobox', { name: 'AI model' }));
    expect(list.value).toBe(FAST);
    expect(list.options).toHaveLength(AI_MODEL_OPTIONS.length);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(save).toHaveBeenCalledTimes(1);
    expect(container.querySelector('[data-stand-in="switches"]')).toBeTruthy();
  });
});

describe('what sends a reader to it', () => {
  test('the Guide names it only while it is there, and tells of the switches either way', () => {
    const closed = render(<HowToUse />).container.textContent;
    expect(closed).toContain('The switches there, on usage and research, are explained in the Privacy policy.');
    // anchored: the Guide's line on the same part is read just above
    expect(closed).not.toContain('AI model');
    cleanup();
    open();
    expect(render(<HowToUse />).container.textContent).toContain('“AI model” sets which AI narrates your settlements; press “Save” to keep your choice. The switches there, on usage and research,');
  });

  test('no other file of the site prints its name: the Guide, the field, and the Terms, whose sentence tells of narration as it will be', () => {
    const files = (/** @type {string} */ dir) => /** @type {string[]} */ (readdirSync(dir, { withFileTypes: true })
      .flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.jsx?$/.test(e.name) ? [join(dir, e.name)] : [])));
    const words = (/** @type {string} */ f) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    const naming = [...files('src/components'), ...files('src/copy')].filter((f) => /“AI model”|<Q>AI model<\/Q>|<span>AI model<\/span>/.test(words(f))).map((f) => f.replace(/\\/g, '/')).sort();
    expect(naming).toEqual(['src/components/HowToUse.jsx', 'src/components/account/AccountModelPreferenceField.jsx', 'src/components/legal/TermsPage.jsx']);
  });
});
