/**
 * @vitest-environment jsdom
 *
 * tests/components/versionsTab.test.jsx: THE PAGE "Versions" (VERSIONS, 2026-12-24): the page holds choices, the bookmark holds actions. Drawn inside
 * the bookmark's own hand (the rail's context), against a stand-in of the server's face: the list, one copy, a snapshot, its name, each refusal.
 */
import React from 'react';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  phone: false, rail: null, lines: [], waiting: false, routes: [], used: [],
  server: { list: null, copy: null, take: null, name: null },
}));
vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: {} }));
vi.mock('../../src/lib/settlementVersions.js', async (load) => ({
  ...(await load()), VERSIONS_KEPT: true,
  listVersions: (id) => h.server.list(id), readVersionCopy: (id) => h.server.copy(id), takeSnapshot: (id) => h.server.take(id), nameVersion: (id, n) => h.server.name(id, n),
}));
vi.mock('../../src/hooks/useIsMobile.js', async (load) => ({ ...(await load()), default: () => h.phone }));
vi.mock('../../src/hooks/useRoute.js', async (load) => ({ ...(await load()), navigate: (...a) => h.routes.push(a) }));
vi.mock('../../src/lib/usage.js', async (load) => ({ ...(await load()), usedTool: (...a) => h.used.push(a.join('.')) }));
vi.mock('../../src/store/wholeStateWrite.js', () => ({ changeOnItsWay: () => h.waiting }));
vi.mock('../../src/store/lineAfter.js', () => ({ lineAfter: (_l, _g, id, fact) => h.lines.push([id, fact]) }));
vi.mock('../../src/components/organic/DossierRail.jsx', () => ({ useHandRailActions: (acts, undo, also) => { h.rail = { acts, undo, also }; return true; } }));

import VersionsTab from '../../src/components/settlement/VersionsTab.jsx';
import { useStore } from '../../src/store/index.js';
import { chosenBefore, enterVersion, forgetChosen, leaveVersion } from '../../src/components/settlement/versionPreview.js';
import { formatTs } from '../../src/components/settlement/versionsView.js';
import '../../src/domain/versions/layVersion.js'; // the page loads it with the press
import { VERSIONS, VERSION_REFUSALS } from '../../src/copy/versions.js';

const DAILY = { id: 'v3', at: '2026-12-24T14:00:12Z', kind: 'daily', name: null };
const HAND = { id: 'v2', at: '2026-12-22T19:30:00Z', kind: 'hand', name: null };
const NAMED = { id: 'v1', at: '2026-12-20T09:30:00Z', kind: 'hand', name: 'Before the siege' };
const RECORD = { name: 'Moor', tier: 'town', institutions: [], npcs: [], config: {} };
const COPY = { name: 'Moor', tier: 'town', data: RECORD, dossier_edits: [], narration: null, closed: [] };

const settle = () => act(async () => { await new Promise((r) => { setTimeout(r, 15); }); });
const draw = async (save = { id: 's1' }) => { const seen = render(<VersionsTab save={save} />); await settle(); return seen; };
const words = () => h.rail.acts.map((a) => a.words);
const line = (id) => h.rail.acts.find((a) => a.id === id);
const press = async (id) => { act(() => { line(id).onAction(); }); await settle(); await settle(); };
const chosen = () => screen.getAllByRole('button').filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent);

beforeEach(() => {
  Object.assign(h, { phone: false, rail: null, lines: [], waiting: false, routes: [], used: [] });
  h.server = { list: async () => [DAILY, HAND, NAMED], copy: async () => COPY, take: async () => ({ id: 'v4', at: '2026-12-24T15:00:00Z', kind: 'hand', name: null }), name: async (_id, n) => n || null };
  useStore.setState((s) => { s.savedSettlements = [{ id: 's1', name: 'Moor', tier: 'town', settlement: RECORD, dossier_edits: [], aiData: {} }]; });
});
afterEach(() => { cleanup(); leaveVersion(); forgetChosen(); });

describe('the page holds the choices', () => {
  it('the newest first, one line and one choice each, the newest chosen as the page opens', async () => {
    await draw();
    const set = screen.getByRole('group', { name: VERSIONS.title });
    expect(set.getAttribute('data-blot-set')).toBe('');
    expect(within(set).getAllByRole('button').map((b) => b.textContent)).toEqual([formatTs(DAILY.at), `${formatTs(HAND.at)}Snapshot`, `${formatTs(NAMED.at)}Before the siege`]);
    expect(chosen()).toEqual([formatTs(DAILY.at)]);
    expect(screen.getByText(VERSIONS.lead)).toBeTruthy();
    expect(screen.getByText(VERSIONS.restoreLine)).toBeTruthy();
  });

  it('a press chooses that one alone, and the page itself holds no other button', async () => {
    await draw();
    fireEvent.click(screen.getByRole('button', { name: /Before the siege/ }));
    expect(chosen()).toEqual([`${formatTs(NAMED.at)}Before the siege`]);
    expect(screen.getAllByRole('button')).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: /Before the siege/ }));
    expect(h.used, 'counted once: the line that is chosen already is no new choice').toEqual(['versions.chosen']);
  });

  it('after "Exit preview" the version that was looked at is the chosen one', async () => {
    enterVersion({ saveId: 's1', version: HAND, copy: COPY, state: /** @type {any} */ ({}) });
    leaveVersion();
    expect(chosenBefore('s1')).toBe('v2');
    await draw();
    expect(chosen()).toEqual([`${formatTs(HAND.at)}Snapshot`]);
  });

  it('none yet, not in the Library, and not to be read: each in one sentence, and no "Preview" until there is one', async () => {
    h.server.list = async () => [];
    await draw();
    expect(screen.getByText(VERSIONS.none)).toBeTruthy();
    expect(screen.queryByText(VERSIONS.restoreLine), 'no version, no word of "Restore"').toBeNull(); // anchored: the page's line for none stands above
    expect(words(), 'nothing to look at: no dead button').toEqual([VERSIONS.take]);
    cleanup();
    await draw(null);
    expect(screen.getByText(VERSIONS.unsaved)).toBeTruthy();
    cleanup();
    let broken = true;
    h.server.list = async () => { if (broken) throw new Error('down'); return [DAILY]; };
    await draw();
    expect(screen.getByRole('alert').textContent).toContain(VERSIONS.unread);
    expect(line('version-preview')).toBeUndefined();
    expect(screen.queryByText(VERSIONS.none)).toBeNull();
    broken = false;
    fireEvent.click(screen.getByRole('button', { name: VERSIONS.again }));
    await settle();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(chosen()).toEqual([formatTs(DAILY.at)]);
    expect(line('version-preview')).toMatchObject({ words: VERSIONS.preview, disabled: false });
  });
});

describe('the name of a snapshot taken by hand', () => {
  it('stands beside those alone; to write there chooses the line; it is kept as the field is left, and once', async () => {
    const kept = vi.fn(async (_id, n) => n);
    h.server.name = kept;
    await draw();
    const fields = screen.getAllByLabelText(VERSIONS.name);
    expect(fields.map((f) => f.value)).toEqual(['', 'Before the siege']);
    fireEvent.change(fields[0], { target: { value: 'Two gates ' } });
    expect(chosen()).toEqual([`${formatTs(HAND.at)}Snapshot`]);
    expect(kept).not.toHaveBeenCalled();
    fireEvent.keyDown(fields[0], { key: 'Enter' });
    fireEvent.blur(fields[0]);
    await settle();
    expect(kept.mock.calls).toEqual([['v2', 'Two gates']]);
    expect(chosen()).toEqual([`${formatTs(HAND.at)}Two gates`]);
    expect(h.lines).toEqual([['s1', { act: 'snapshot-name', version: 'v2', taken: HAND.at, name: 'Two gates' }]]);
  });

  it('is kept as the page goes, and a name that was not kept says so', async () => {
    const kept = vi.fn(async () => { throw new Error('down'); });
    h.server.name = kept;
    const { unmount } = await draw();
    fireEvent.change(screen.getAllByLabelText(VERSIONS.name)[0], { target: { value: 'Lost' } });
    fireEvent.blur(screen.getAllByLabelText(VERSIONS.name)[0]);
    await settle();
    expect(screen.getByRole('alert').textContent).toBe(VERSION_REFUSALS.not_named);
    unmount();
    await settle();
    expect(kept).toHaveBeenCalledTimes(2);
    expect(h.lines).toEqual([]);
  });
});

describe('the bookmark holds the actions', () => {
  it('"Preview" and "Take a snapshot", with "Undo" under them; at a phone\'s width "Preview" alone, and no field', async () => {
    await draw();
    expect(words()).toEqual([VERSIONS.preview, VERSIONS.take]);
    expect(h.rail.also).toEqual({ keepsUndo: true });
    cleanup();
    h.phone = true;
    await draw();
    expect(words()).toEqual([VERSIONS.preview]);
    expect(screen.queryByLabelText(VERSIONS.name)).toBeNull();
    expect(screen.getAllByRole('button')).toHaveLength(3);
  });

  it('"Preview" reads the chosen version\'s copy, stands it in memory and goes to the address, which names no version', async () => {
    const copy = vi.fn(async () => COPY);
    h.server.copy = copy;
    await draw();
    fireEvent.click(screen.getByRole('button', { name: /Before the siege/ }));
    await press('version-preview');
    expect(copy.mock.calls).toEqual([['v1']]);
    expect(h.routes).toEqual([['settlements', { params: { id: 's1', version: true } }]]);
    expect(chosenBefore('s1')).toBe('v1');
    expect(h.used).toEqual(['versions.chosen', 'versions.preview']);
  });

  it('a copy that is gone or cannot be read: it says so under its own line and nothing opens', async () => {
    h.server.copy = async () => null;
    await draw();
    await press('version-preview');
    expect(line('version-preview').reason).toBe(VERSION_REFUSALS.not_opened);
    h.server.copy = async () => { throw new Error('down'); };
    await press('version-preview');
    expect(line('version-preview').reason).toBe(VERSION_REFUSALS.not_opened);
    expect(h.routes).toEqual([]);
    expect(h.used, 'each press that was not carried out').toEqual(['versions.failed', 'versions.failed']);
    fireEvent.click(screen.getByRole('button', { name: /Before the siege/ }));
    expect(line('version-preview').reason, 'another choice puts the sentence away').toBeNull();
  });

  it('a page left while the copy was on its way opens no preview', async () => {
    let come = () => {};
    h.server.copy = () => new Promise((r) => { come = () => r(COPY); });
    const { unmount } = await draw();
    act(() => { line('version-preview').onAction(); });
    expect(line('version-preview')).toMatchObject({ words: VERSIONS.opening, disabled: true });
    expect(line('version-take').disabled).toBe(true);
    unmount();
    come();
    await settle(); await settle();
    expect(h.routes).toEqual([]);
  });

  it('"Take a snapshot": the new line stands at the top and is chosen, and the record of changes gets one line', async () => {
    await draw();
    await press('version-take');
    expect(chosen()).toEqual([`${formatTs('2026-12-24T15:00:00Z')}Snapshot`]);
    expect(screen.getAllByLabelText(VERSIONS.name)).toHaveLength(3);
    expect(h.lines).toEqual([['s1', { act: 'snapshot', version: 'v4', taken: '2026-12-24T15:00:00Z', name: '' }]]);
    expect(h.used).toEqual(['versions.saved']);
  });

  it.each([
    ['not taken', new Error('down'), 'not_taken'], ['a hundred of them', { message: 'version_full', code: 'SV409' }, 'many'],
    ['thirty in one hour', { message: 'version_limit', code: 'SV429' }, 'fast'], ['a server that has none yet', { message: 'x', code: 'PGRST202' }, 'not_taken'],
  ])('a refused snapshot, %s: its own sentence, and no line', async (_name, error, sentence) => {
    h.server.take = async () => { throw error; };
    await draw();
    await press('version-take');
    expect(line('version-take')).toMatchObject({ reason: VERSION_REFUSALS[sentence], disabled: false });
    expect(h.lines).toEqual([]);
    expect(h.used).toEqual(['versions.failed']);
    expect(chosen()).toEqual([formatTs(DAILY.at)]);
  });

  it('a change still on its way refuses the snapshot before the server is asked', async () => {
    h.waiting = true;
    const take = vi.fn();
    h.server.take = take;
    await draw();
    await press('version-take');
    expect(take).not.toHaveBeenCalled();
    expect(line('version-take').reason).toBe(VERSION_REFUSALS.waiting);
    expect(h.used).toEqual(['versions.failed']);
  });
});
