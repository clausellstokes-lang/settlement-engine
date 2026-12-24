/**
 * @vitest-environment jsdom
 *
 * tests/components/versionPreview.test.jsx: A VERSION'S PREVIEW AND ITS ADDRESS (VERSIONS, 2026-12-24). The settlement's page beside its own hook
 * (settlementDetail/useVersionPage.js), the past dossier a stand-in that hands on what it was given (its own cases: pastDossier.test.jsx).
 */
import React from 'react';
import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({ phone: false, past: /** @type {any} */ (null), told: /** @type {any} */ ({ told: 'done', before: 'B', after: 'A' }), laid: /** @type {any[]} */ ([]), kept: /** @type {any[]} */ ([]), used: /** @type {string[]} */ ([]), pages: /** @type {any[]} */ ([]), order: /** @type {string[]} */ ([]) }));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: {} }));
vi.mock('../../src/lib/usage.js', async (load) => ({ .../** @type {any} */ (await load()), usedTool: (/** @type {string[]} */ ...a) => h.used.push(a.join('.')),
  viewedPage: (/** @type {any[]} */ ...a) => h.pages.push(a) }));
vi.mock('../../src/hooks/useIsMobile.js', async (load) => ({ .../** @type {any} */ (await load()), default: () => h.phone }));
vi.mock('../../src/components/dossier/PastDossier.jsx', () => ({ default: (/** @type {any} */ props) => { h.past = props; return <main>{props.word}</main>; } }));
vi.mock('../../src/store/wholeStateWrite.js', () => ({
  layWholeState: async (/** @type {any} */ _g, /** @type {any} */ _s, /** @type {any} */ id, /** @type {any} */ make, /** @type {any} */ { landed }) => {
    h.laid.push([id, make]);
    if (h.told instanceof Error) throw h.told;
    if (h.told.told === 'done') { landed(); h.order.push('row laid'); }
    return h.told;
  } }));
vi.mock('../../src/store/lastChange.js', async (load) => ({ .../** @type {any} */ (await load()), rememberChange: (/** @type {any[]} */ ...a) => { h.kept.push(a.slice(2)); h.order.push('remembered'); } }));

import VersionPreview from '../../src/components/settlement/VersionPreview.jsx';
import { useVersionPage } from '../../src/components/settlementDetail/useVersionPage.js';
import { chosenBefore, enterVersion, forgetChosen, leaveVersion } from '../../src/components/settlement/versionPreview.js';
import { formatTs } from '../../src/components/settlement/versionsView.js';
import { navigate, replacePath } from '../../src/hooks/useRoute.js';
import { resolveLocation } from '../../src/lib/routes.js';
import { pagePattern } from '../../src/lib/batchFacts.js';
import { layVersion } from '../../src/domain/versions/layVersion.js';
import { VERSIONS, VERSION_REFUSALS } from '../../src/copy/versions.js';

const HAND = /** @type {const} */ ({ id: 'v2', at: '2026-12-22T19:30:00Z', kind: 'hand', name: 'Before the siege' });
const COPY = { name: 'Moor', tier: 'town', data: { name: 'Moor', institutions: [], npcs: [], config: {} }, dossier_edits: [], narration: null, closed: [] };
const ROW = { id: 's1', name: 'Moor', tier: 'town', settlement: COPY.data, dossier_edits: [], aiData: {} };
const HOOKS = () => 'a name';

/** The settlement's page as SettlementDetail.jsx stands it: the preview in the page's place, else the page and where it opens. */
function Host({ saveId = 's1' }) {
  const page = useVersionPage(saveId);
  if (page.shown) return <VersionPreview shown={page.shown} hookNames={HOOKS} onExit={() => { h.order.push('left'); page.exit(); }} />;
  return <p>{page.toVersions ? 'the page Versions' : 'the page Overview'}</p>;
}
const settle = () => act(async () => { await new Promise((r) => { setTimeout(r, 15); }); });
const open = () => act(() => { enterVersion({ saveId: 's1', version: HAND, copy: COPY, state: /** @type {any} */ (layVersion(COPY, ROW)) }); navigate('settlements', { params: { id: 's1', version: true } }); });
const lines = () => h.past.acts.map((/** @type {any} */ a) => a.words);
const press = async (/** @type {string} */ words) => { act(() => { h.past.acts.find((/** @type {any} */ a) => a.words === words).onAction(); }); await settle(); };

beforeEach(() => {
  Object.assign(h, { phone: false, past: null, told: { told: 'done', before: 'B', after: 'A' }, laid: [], kept: [], order: [], used: [], pages: [] });
  window.scrollTo = () => {};
  replacePath('/settlements/s1');
});
afterEach(() => { cleanup(); leaveVersion(); forgetChosen(); });

describe('the address', () => {
  it('is the settlement\'s own with /version after it, names no version, and is counted as one page', () => {
    render(<Host />);
    open();
    expect(window.location.pathname + window.location.search + window.location.hash).toBe('/settlements/s1/version');
    expect(resolveLocation('/settlements/s1/version')).toMatchObject({ view: 'settlements', params: { id: 's1', version: true } });
    expect(pagePattern('/settlements/s1/version')).toBe('/settlements/:id/version');
  });

  it('opened with no preview standing, it opens the settlement on "Versions", at the settlement\'s own address', async () => {
    replacePath('/settlements/s1/version');
    render(<Host />);
    await settle();
    expect(screen.getByText('the page Versions')).toBeTruthy();
    expect(window.location.pathname).toBe('/settlements/s1');
  });

  it('a settlement opened as ever stands on its own first page', () => {
    render(<Host />);
    expect(screen.getByText('the page Overview')).toBeTruthy();
  });
});

describe('the preview', () => {
  it('draws the version\'s state with the names of its own hooks; the bar says which; the bookmark holds "Exit preview" and "Restore" alone', () => {
    render(<Host />);
    open();
    expect(h.past.word).toBe(`Preview · ${formatTs(HAND.at)} · Before the siege`);
    expect(h.past.state).toMatchObject({ name: 'Moor', tier: 'town', dossierEdits: [], hookNames: HOOKS });
    expect(lines()).toEqual([VERSIONS.exit, VERSIONS.restore]);
  });

  it('at a phone\'s width "Exit preview" alone', () => {
    h.phone = true;
    render(<Host />);
    open();
    expect(lines()).toEqual([VERSIONS.exit]);
  });

  it('"Exit preview" stands on "Versions" with the same version chosen, and writes nothing', async () => {
    render(<Host />);
    open();
    await press(VERSIONS.exit);
    expect(screen.getByText('the page Versions')).toBeTruthy();
    expect(window.location.pathname).toBe('/settlements/s1');
    expect(chosenBefore('s1')).toBe('v2');
    expect([h.laid, h.kept]).toEqual([[], []]);
  });

  it('Back leaves it as "Exit preview" does', async () => {
    render(<Host />);
    open();
    await act(async () => { window.history.back(); await new Promise((r) => { window.addEventListener('popstate', () => setTimeout(r, 15), { once: true }); }); });
    expect(screen.getByText('the page Versions')).toBeTruthy();
    act(() => { navigate('settlements', { params: { id: 's1', version: true } }); });
    await settle();
    expect(screen.getByText('the page Versions'), 'nothing of it is left in memory').toBeTruthy();
  });

  it('another settlement\'s page never stands under it', () => {
    const { rerender } = render(<Host />);
    open();
    rerender(<Host saveId="s2" />);
    expect(screen.queryByRole('main')).toBeNull();
  });
});

describe('what is counted', () => {
  it('the preview is the page "Versions", once, whatever page of it is read; leaving it is one act', async () => {
    render(<Host />);
    expect(h.pages).toEqual([]);
    open();
    await settle();
    expect(h.pages.map(([page]) => page)).toEqual(['dossier_versions']);
    await press(VERSIONS.exit);
    expect(h.pages.map(([page]) => page)).toEqual(['dossier_versions']);
    expect(h.used).toEqual(['versions.preview_end']);
  });

  it.each([['done', ['versions.restored']], ['refused', ['versions.failed']], ['waiting', ['versions.failed']], ['same', ['versions.preview_end']]])('a press of "Restore" that ends as %s is one act', async (told, used) => {
    h.told = { ...h.told, told };
    render(<Host />);
    open();
    await press(VERSIONS.restore);
    expect(h.used).toEqual(used);
  });
});

describe('"Restore"', () => {
  it('asks nothing; leaves the preview first, then the row is laid; what is laid is what was drawn; one change is remembered', async () => {
    render(<Host />);
    open();
    const drawn = h.past.state;
    await press(VERSIONS.restore);
    expect(h.order).toEqual(['left', 'row laid', 'remembered']);
    expect(screen.getByText('the page Versions')).toBeTruthy();
    const { hookNames: _names, ...state } = drawn;
    expect(h.laid[0][0]).toBe('s1');
    expect(h.laid[0][1](ROW)).toEqual(state);
    expect(h.kept).toEqual([['s1', { road: 'version', before: 'B', after: 'A', version: { at: HAND.at, name: 'Before the siege', kind: 'hand' } }]]);
  });

  it.each([['refused', 'not_restored'], ['moved', 'not_restored'], ['waiting', 'waiting']])('%s: the preview stays and says so, and it can be pressed again', async (told, sentence) => {
    h.told = { told };
    render(<Host />);
    open();
    await press(VERSIONS.restore);
    expect(h.past.acts[1]).toMatchObject({ words: VERSIONS.restore, disabled: false, reason: VERSION_REFUSALS[/** @type {'waiting'} */ (sentence)] });
    expect(window.location.pathname).toBe('/settlements/s1/version');
    expect(h.kept).toEqual([]);
  });

  it('while it is written neither line can be pressed, and a road that failed to load says so', async () => {
    h.told = new Error('gone');
    render(<Host />);
    open();
    act(() => { h.past.acts[1].onAction(); });
    expect(h.past.acts.map((/** @type {any} */ a) => [a.words, a.disabled])).toEqual([[VERSIONS.exit, true], [VERSIONS.restoring, true]]);
    await settle();
    expect(h.past.acts[1].reason).toBe(VERSION_REFUSALS.not_restored);
  });

  it('the settlement stands so already: the preview is left, and there is nothing to take back', async () => {
    h.told = { told: 'same' };
    render(<Host />);
    open();
    await press(VERSIONS.restore);
    expect(screen.getByText('the page Versions')).toBeTruthy();
    expect(h.kept).toEqual([]);
  });
});
