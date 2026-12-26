/** @vitest-environment jsdom */
/**
 * accountAiModelAtLaunch.test.jsx: THE ACCOUNT OFFERS NO AI MODEL. Hidden until launch by the owner's word of 2026-12-25; since the owner's order
 * of 2026-12-26 it is chosen in one place, on a settlement's own page "Enhancement", so neither the choice nor a word that sends a reader to it
 * is drawn here once purchases open either.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { cleanup, render, screen } from '@testing-library/react';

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

const open = () => vi.stubEnv('VITE_PURCHASES_OPEN', 'true');
afterEach(() => { cleanup(); vi.unstubAllEnvs(); });

const data = () => render(<AccountDataPrivacySection auth={store.auth} settlementCount={0} campaignCount={0} />);

describe('the Account\'s "Data and privacy"', () => {
  test.each([['closed', () => {}], ['open', open]])('%s: no heading, no list, no line and no press of it, and the switches stand first under the part\'s name', (_which, set) => {
    set();
    const { container } = data();
    expect(screen.getByRole('heading', { name: 'Data and privacy' })).toBeTruthy();
    const first = container.querySelector('.acct-section__body > div')?.firstElementChild;
    expect(first?.querySelector('[data-stand-in="switches"]')).toBeTruthy(); // nothing before them: no empty room, no line
    expect(container.querySelector('select')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Save' })).toBeNull();
    // anchored: the part is drawn, just above
    expect(container.textContent).not.toMatch(/AI model|Enhancement|at launch/);
  });
});

describe('what sends a reader to it', () => {
  test('the Guide names it neither way, tells of the switches either way, and once purchases open sends a reader to "Enhancement"', () => {
    for (const set of [() => {}, open]) {
      set();
      const words = render(<HowToUse />).container.textContent;
      expect(words).toContain('The switches there, on usage and research, are explained in the Privacy policy.');
      // anchored: the Guide's line on the same part is read just above
      expect(words).not.toContain('AI model');
      if (set === open) expect(words).toContain('opens the page “Enhancement”. There you choose how much care it takes and see its price in credits.');
      cleanup();
    }
  });

  test('no file of the site prints its name but the Terms, whose sentence waits for the chair\'s word', () => {
    const files = (/** @type {string} */ dir) => /** @type {string[]} */ (readdirSync(dir, { withFileTypes: true })
      .flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.jsx?$/.test(e.name) ? [join(dir, e.name)] : [])));
    const words = (/** @type {string} */ f) => readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
    const naming = [...files('src/components'), ...files('src/copy')].filter((f) => /“AI model”|<Q>AI model<\/Q>|<span>AI model<\/span>/.test(words(f))).map((f) => f.replace(/\\/g, '/')).sort();
    expect(naming).toEqual(['src/components/legal/TermsPage.jsx']);
  });
});
