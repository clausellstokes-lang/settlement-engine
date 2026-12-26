/** @vitest-environment jsdom */
/**
 * lookChromeIndexTabs.test.jsx: THE INDEX OF TABS IN THE NEW LOOK (LOOK CHROME 1, surface 1; the owner, 2026-12-14: "get rid
 * of the old look now in favor for the new look on all surfaces"). The settlement's page draws its index of tabs with the
 * kit's device `IndexTabs` (`src/components/organic/Devices.jsx`), words alone, on every face: the maker's page at a desk
 * and on a phone, a shared reader's page, the players' page. One arm a fact:
 *   (1) the index is the kit's: one `.lk-tabs` on a page of the kit, its two rows the two tablists the page has always
 *       named ("Dossier sections", "Dossier tabs"), and none of the old strips' own boxes (no scroll buttons, no inline
 *       drawing on a tab);
 *   (2) words alone: no tab draws a picture, and each tab's words are its label;
 *   (3) the labels and the order: the groups in their order, the selected group's tabs in their declared order;
 *   (4) the marks: the crisis tab carries the kit's crisis mark, a launch teaser the kit's launch mark, a live tab neither;
 *   (5) what a press and a key do: a group's press opens its first tab, a tab's press opens it, an arrow moves to the next.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
// CURES LOOK 2, unit (29) (the chair's ruling of 04:03 UTC on 2026-12-16): this file needs the War and Faith tabs, so it turns their
// switches on for its own run (src/config/dossierWorldTabs.js ships both off); nothing else of the file changes.
vi.mock('../../src/config/dossierWorldTabs.js', async () => (await import('../helpers/worldTabsSwitch.jsx')).SWITCHES_MODULE);
import { worldTabsHiddenCase } from '../helpers/worldTabsSwitch.jsx';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  storeState: {
    settlement: null, savedSettlements: [], userPrefs: {}, editMode: false, auth: { tier: 'free', user: null },
    applyUserEditAction: () => {}, revertUserEditAction: () => {},
  },
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.storeState);
  useStore.getState = () => mocks.storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

function installMatchMedia(matches) {
  window.matchMedia = vi.fn((query) => ({ media: query, matches, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
}
async function loadOutput() {
  vi.resetModules();
  // The veil's module evaluated whole before the page mounts (CURES REDS 2, unit 4): the World group's press loads several
  // lazy tabs at once, and under the unit runner a second import of a module still evaluating for the first reads its
  // exports half made (`VEIL_MODES` undefined in ManageGallery.jsx). A bundle evaluates it once; so does this harness now.
  await import('../../src/domain/display/galleryVeil.js');
  return (await import('../../src/components/OutputContainer.jsx')).default;
}
const crisisTown = () => generateSettlementPipeline({ settType: 'town', stressTypes: ['famine', 'under_siege'] }, null, { seed: 'crisis-tab-pair', customContent: {} });

afterEach(() => { cleanup(); });

const GROUP_ORDER = ['Summary', 'Systems', 'World', 'GM’s Tab'];
const FACES = [
  { name: "the maker's page at a desk", phone: false, props: {}, crisis: true },
  { name: "the maker's page on a phone", phone: true, props: {}, crisis: true },
  { name: "a shared reader's page", phone: false, props: { readOnly: true }, crisis: false },
  { name: "the players' page on a phone", phone: true, props: { readOnly: true, playerView: true }, crisis: false },
];

async function mount(face) {
  installMatchMedia(face.phone);
  const OutputContainer = await loadOutput();
  const view = render(<OutputContainer settlement={crisisTown()} {...face.props} />);
  await screen.findByRole('tab', { name: 'Overview' });
  return view;
}
const lists = (c) => ({
  groups: c.querySelectorAll('[role="tablist"][aria-label="Dossier sections"]'),
  subs: c.querySelectorAll('[role="tablist"][aria-label="Dossier pages"]'),
});
const labels = (list) => [...list.querySelectorAll('[role="tab"]')].map((t) => t.textContent);

describe.each(FACES)('the index of tabs on $name', (face) => {
  test('(1) the index is the kit\'s, on a page of the kit, its two rows the page\'s two named tablists; no old box', async () => {
    const { container } = await mount(face);
    const index = container.querySelectorAll('.lk-tabs');
    expect(index.length).toBe(1);
    expect(index[0].closest('.lk-page.oc-surface')).not.toBeNull();
    const { groups, subs } = lists(container);
    expect(groups.length).toBe(1);
    expect(subs.length).toBe(1);
    expect(groups[0].classList.contains('lk-tabs__groups')).toBe(true);
    expect(subs[0].classList.contains('lk-tabs__subs')).toBe(true);
    expect(index[0].contains(groups[0]) && index[0].contains(subs[0])).toBe(true);
    // anchored: the rows above are found; the old desk strip's two scroll buttons are gone with its box
    expect(screen.queryByRole('button', { name: /Scroll tabs/ })).toBeNull();
    for (const tab of container.querySelectorAll('[role="tab"]')) {
      // RE-AIMED (FIX 1): once the late sheet has measured it, the app's button carries its own blot's shape and nothing else
      // (BLOT EACH 1, (B1); lib/blotLate.js): its `--blot-own-calm` and `--blot-own-tight`, each a drawn mask, and as a choice
      // its faint blot (`--blot-own-faint`, the owner, 2026-12-23). Was: no style at all.
      const own = tab.getAttribute('style');
      expect(own === null || /^(--blot-own-(calm|tight|faint): url\("data:image\/svg\+xml,[^"]*"\);?\s*){1,3}$/.test(own), `${tab.textContent}: no inline drawing of its own`).toBe(true);
      expect(tab.className).toMatch(/lk-tabs__(group|sub)/);
    }
  });

  test('(2) words alone: no tab draws a picture; each tab says its label and nothing else', async () => {
    const { container } = await mount(face);
    const tabs = [...container.querySelectorAll('[role="tab"]')];
    expect(tabs.length).toBeGreaterThan(GROUP_ORDER.length - 1);
    for (const tab of tabs) {
      expect(tab.querySelector('svg, img'), `${tab.textContent}: no picture`).toBeNull();
      expect(tab.textContent.trim().length).toBeGreaterThan(0);
      expect(tab.getAttribute('aria-label')).toBeNull();
    }
  });

  test('(3) the groups in their order; the open group\'s tabs in their declared order', async () => {
    const { container } = await mount(face);
    const { groups, subs } = lists(container);
    const shown = labels(groups[0]);
    expect(shown).toEqual(GROUP_ORDER.filter((g) => shown.includes(g)));
    expect(shown.slice(0, 3)).toEqual(['Summary', 'Systems', 'World']);
    const summary = labels(subs[0]);
    expect(summary[0]).toBe('Overview');
    if (face.crisis) expect(summary[1]).toBe('Crisis');
    else expect(summary).not.toContain('Crisis'); // anchored: the Overview is read in this same row
    fireEvent.click(screen.getByRole('tab', { name: 'Systems' }));
    // MOVED (SPELLING 2, unit (ii); the owner's word of 2026-12-19, "British spelling everywhere", ruled at 18:08 UTC, Z-33
    // point 9): the tab prints "Defence" through the one print-step map; its id and the stored word stay "defense"/"Defense".
    expect(labels(lists(container).subs[0])).toEqual(['Institutions', 'Services', 'Economics', 'Resources', 'Power', 'Defence', 'Magic', 'Outlook']);
  });

  test('(4) the marks: crisis and launch by the kit\'s own marks; a live tab carries neither', async () => {
    const { container } = await mount(face);
    if (face.crisis) {
      expect(container.querySelector('#sf-tab-crisis').classList.contains('is-crisis')).toBe(true);
    }
    expect(container.querySelector('#sf-tab-overview').classList.contains('is-crisis')).toBe(false);
    fireEvent.click(screen.getByRole('tab', { name: 'World' }));
    const war = await waitFor(() => { const w = container.querySelector('#sf-tab-war'); if (!w) throw new Error('no War tab'); return w; });
    expect(war.classList.contains('is-launch')).toBe(true);
    const npcs = container.querySelector('#sf-tab-npcs');
    expect(npcs).not.toBeNull();
    expect(npcs.classList.contains('is-launch')).toBe(false);
  });

  test('(5) a group\'s press opens its first tab; a tab\'s press opens it; an arrow moves to the next', async () => {
    const { container } = await mount(face);
    // RE-AIMED (FIX 1): the tab's panel is a lazy chunk, which lands after 1 to 1.5 s in a whole-file run (measured), past
    // waitFor's 1 s default; the wait is 10 s. The check is the same.
    const panel = (id) => waitFor(() => expect(container.querySelector('[role="tabpanel"]')?.id).toBe(`sf-panel-${id}`), { timeout: 10000 });
    const selected = (name) => expect(screen.getByRole('tab', { name }).getAttribute('aria-selected')).toBe('true');
    fireEvent.click(screen.getByRole('tab', { name: 'Systems' }));
    selected('Systems');
    selected('Institutions');
    await panel('institutions');
    fireEvent.click(screen.getByRole('tab', { name: 'Economics' }));
    selected('Economics');
    await panel('economics');
    fireEvent.keyDown(lists(container).subs[0], { key: 'ArrowRight' });
    selected('Resources');
    expect(screen.getByRole('tab', { name: 'Resources' }).getAttribute('tabindex')).toBe('0');
    expect(screen.getByRole('tab', { name: 'Economics' }).getAttribute('tabindex')).toBe('-1');
    await panel('resources');
  });
});

// CURES LOOK 2, unit (29): with its two switches off, a settlement's page registers neither the War nor the Faith tab.
test('with the War and Faith switches off, the page registers neither tab (CURES LOOK 2, unit (29))', () => worldTabsHiddenCase());
