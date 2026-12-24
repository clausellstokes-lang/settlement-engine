/** @vitest-environment jsdom */
/**
 * versionsLookMount.test.jsx: VERSIONS IS DRAWN IN THE KIT'S DEVICES (LOOK NOTES B 1, 2026-12-15; re-aimed on 2026-12-24 to the page's new form: the
 * page holds choices, the bookmark holds actions). Its states: versions kept, none yet, an unsaved town, a list that could not be read, the flag off.
 * On each the page is a kit page under one section head with its address; each version a choice of the site's one kind in one group; no button beside
 * the choices, no box, no icon, and a typed field only where a snapshot's name is written.
 */
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';

const h = vi.hoisted(() => ({ flag: true, list: /** @type {any} */ ([]) }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: {} }));
vi.mock('../../src/lib/flags.js', () => ({ flag: () => h.flag }));
vi.mock('../../src/lib/settlementVersions.js', async (load) => ({ .../** @type {any} */ (await load()), VERSIONS_KEPT: true,
  listVersions: async () => { if (h.list instanceof Error) throw h.list; return h.list; } }));

import VersionsTab from '../../src/components/settlement/VersionsTab.jsx';
import { VERSIONS } from '../../src/copy/versions.js';

const LIST = [
  { id: 'v3', at: '2026-12-23T14:00:00Z', kind: 'daily', name: null },
  { id: 'v2', at: '2026-12-22T19:30:00Z', kind: 'hand', name: 'Before the siege' },
  { id: 'v1', at: '2026-12-21T19:30:00Z', kind: 'earlier', name: 'An old one' },
];
const SAVE = { id: 'save-1', settlement: { name: 'A' } };
const page = async (/** @type {any} */ save) => { const { container } = render(<VersionsTab save={save} />); await act(async () => { await new Promise((r) => { setTimeout(r, 0); }); }); return container; };
const lines = (/** @type {Element} */ container) => [...container.querySelectorAll('p.lk-versions-line')].map((p) => p.textContent);

/** Every element of the page that paints a box of its own: an inline edge or ground that is not "none". */
const ownBoxes = (/** @type {Element} */ container) => [...container.querySelectorAll('[style]')].filter((el) => {
  const s = el.getAttribute('style') || '';
  return /(^|;)\s*(background|border)[a-z-]*\s*:\s*(?!none\s*(;|$)|medium\s*(;|$))/i.test(s) || /border-radius/i.test(s);
});
function expectKitPage(/** @type {Element} */ container) {
  expect(container.querySelector('article.lk-page.lk-versions-page'), 'the kit page').toBeTruthy();
  expect([...container.querySelectorAll('h2.lk-sechead__text')].map((el) => [el.textContent, el.id])).toEqual([['Versions', 'versions-timeline']]);
  expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box').toEqual([]);
  expect(container.querySelectorAll('input:not(.lk-versions-field)'), 'a typed field only for a snapshot\'s name').toHaveLength(0);
}

beforeEach(() => { h.flag = true; h.list = LIST; });
afterEach(() => cleanup());

describe('Versions in the kit\'s devices, in each of its states', () => {
  it('versions kept: one group of choices, each with its day and time; a snapshot taken by hand has a field for its name', async () => {
    const container = await page(SAVE);
    expectKitPage(container);
    const groups = [...container.querySelectorAll('[role="group"][data-blot-set]')];
    expect(groups.map((g) => g.getAttribute('aria-label'))).toEqual(['Versions']);
    const choices = [...container.querySelectorAll('button')];
    expect(choices, 'NOT VACUOUS').toHaveLength(3);
    for (const b of choices) {
      expect(groups[0].contains(b), 'no button beside the choices').toBe(true);
      expect(b.textContent, 'the day and the time').toMatch(/^\d{1,2} \w{3} \d{4}, \d\d:\d\d/);
    }
    expect(choices.map((b) => b.getAttribute('aria-pressed'))).toEqual(['true', 'false', 'false']);
    expect([...container.querySelectorAll('[data-version]')].map((el) => [el.getAttribute('data-version'), el.querySelectorAll('input.lk-versions-field').length]))
      .toEqual([['daily', 0], ['hand', 1], ['earlier', 0]]);
  });

  it('none yet: the page\'s own line', async () => {
    h.list = [];
    const container = await page(SAVE);
    expectKitPage(container);
    expect(lines(container)).toEqual([VERSIONS.lead, VERSIONS.restoreLine, VERSIONS.none]);
  });

  it('an unsaved town: one line', async () => {
    const container = await page({ settlement: { name: 'A' } });
    expectKitPage(container);
    expect(lines(container)).toEqual([VERSIONS.unsaved]);
  });

  it('a list that could not be read says so, with the kit\'s verb', async () => {
    h.list = new Error('offline');
    const container = await page(SAVE);
    expectKitPage(container);
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(`${VERSIONS.unread} ${VERSIONS.again}`);
    expect([...container.querySelectorAll('button')].map((b) => b.classList.contains('lk-verb'))).toEqual([true]);
  });

  it('the flag off: the one line on a kit page', async () => {
    h.flag = false;
    const container = await page(SAVE);
    expectKitPage(container);
    expect(lines(container)).toEqual(['Under development']); // RE-AIMED (WORDS 2, group B)
  });
});
