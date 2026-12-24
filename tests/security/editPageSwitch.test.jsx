/** @vitest-environment jsdom */
/**
 * editPageSwitch.test.jsx: THE SHARING FORM'S "Hide all secrets" BY THE KIT'S ONE READING (EDIT PAGE 4, unit U4-P; SECURITY
 * CLASS BY GUARANTEE).
 *
 * What is guaranteed: the Sharing form draws the switch by the kit's one reading, and a press of it is one update of the row.
 * The form holds no reading of its own of the stored switch, an eye or an entry's old true; it draws what the kit gives over
 * the store's row at every render; not known, neither option is drawn and both are inert; a press is at most one call, and
 * nothing is laid in the store before that call resolves; a refusal lays nothing. The narrated line follows the drawn switch.
 *
 * Red first on the merge of the kit's lane (`52c0098c`): ten cases. Five are pins the old form also held: (a) stored Yes with no
 * secret open, (a) stored No, (a) Private chosen, (d) and (e).
 */
import React, { act } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, within } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** Each row write the page sends, in order. */
const sent = [];
/** How the next row write ends: 'ok', 'refuse', or a deferred gate the case opens itself. */
const ctl = vi.hoisted(() => ({ mode: 'ok', gate: null }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (table) => {
    const b = { table, writing: false };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (patch) => { sent.push({ write: table, patch }); b.writing = true; return b; };
    b.then = (resolve) => {
      if (!b.writing) return resolve({ data: [], error: null, count: 0 });
      const end = () => resolve(ctl.mode === 'refuse' ? { data: null, error: { message: 'zq refused' } } : { data: [], error: null });
      if (ctl.gate) return ctl.gate.then(end);
      return end();
    };
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (t) => builder(t),
      rpc: () => Promise.resolve({ data: null, error: null }),
      auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
    },
  };
});

import MakerSharing from '../../src/components/gallery/MakerSharing.jsx';
import { SHARING } from '../../src/copy/sharing.js';
import { SHARE_SETTINGS } from '../../src/copy/shareSettings.js';
import { useStore } from '../../src/store/index.js';
import { InRail, pressOf } from './editTabsInRail.jsx';
// RE-AIMED (EDIT TABS 6, unit (a); the chair's word of 11:44 UTC on 2026-12-19): the page's presses are the bookmark's lines
// now; the page is mounted inside the bookmark (InRail) and each press found by its words there first (pressOf); every
// assertion letter for letter but where a line below says otherwise.

const ME = { user: { id: 'zq-maker' } };
const RECORD = { name: 'Zq Town', npcs: [
  { id: 'zq-a', name: 'Zq Ada', secret: 'Zq words a' },
  { id: 'zq-b', name: 'Zq Bo', secret: 'Zq words b' },
  { id: 'zq-c', name: 'Zq Cy', secret: 'Zq words c' },
] };
const SECRET = (k) => `field:npc:${k}:secret`;
const veil = (...deltas) => ({ $veil: { v: 1, deltas } });

/** A row shared Public: `dm` true is the stored No, false the stored Yes, undefined not known. */
function row(dm, overrides = null, over = {}) {
  return { id: 'zq-save', is_public: true, public_slug: 'zq-slug', unlisted_slug: null, gallery_share_dm: dm,
    gallery_member_overrides: overrides, gallery_share_narrated: false, ...over };
}

const lays = [];
/** The store's row and its one writer, as the page reads them; the writer lays the patch and counts each lay. */
function seat(r, aiData = null) {
  lays.length = 0;
  useStore.setState({
    savedSettlements: [{ ...r, aiData }],
    updateSavedSettlement: (id, partial) => {
      lays.push(partial);
      useStore.setState((s) => ({ savedSettlements: s.savedSettlements.map((x) => (String(x.id) === String(id) ? { ...x, ...partial } : x)) }));
    },
  });
}
/** The form as the app mounts it: handed the store's row at every render. */
function Live() {
  const save = useStore((s) => s.savedSettlements.find((x) => x.id === 'zq-save'));
  return <MakerSharing saveId="zq-save" save={save} settlement={RECORD} auth={ME} />;
}
async function mount(r, aiData = null) {
  seat(r, aiData);
  await act(async () => { render(<InRail><Live /></InRail>); });
}
const hideGroup = () => within(screen.getByRole('group', { name: SHARING.hideAll }));
const yes = () => hideGroup().getByRole('button', { name: SHARING.yes });
const no = () => hideGroup().getByRole('button', { name: SHARING.no });
const drawnAs = () => [yes().getAttribute('aria-pressed'), no().getAttribute('aria-pressed')];
const writes = () => sent.filter((c) => c.write === 'settlements');
const storeRow = () => useStore.getState().savedSettlements.find((x) => x.id === 'zq-save');

beforeEach(() => { sent.length = 0; ctl.mode = 'ok'; ctl.gate = null; });
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('(a) the form draws what the kit gives over the store\'s row', () => {
  test('stored Yes and no secret open: Yes', async () => {
    await mount(row(false, veil({ address: SECRET('zq-a'), hidden: true })));
    expect(drawnAs()).toEqual(['true', 'false']);
  });
  test('stored Yes and one secret\'s eye written shown: No', async () => {
    await mount(row(false, veil({ address: SECRET('zq-b'), hidden: false })));
    expect(drawnAs()).toEqual(['false', 'true']);
  });
  test('stored Yes and an entry\'s old true with no writing: No', async () => {
    await mount(row(false, { 'zq-c': { revealDm: true } }));
    expect(drawnAs()).toEqual(['false', 'true']);
  });
  test('stored No: No', async () => {
    await mount(row(true, null));
    expect(drawnAs()).toEqual(['false', 'true']);
  });
  test('not known: neither drawn, both inert, the gold press disabled', async () => {
    await mount(row(undefined, null));
    expect(drawnAs()).toEqual(['false', 'false']);
    expect([yes().disabled, no().disabled]).toEqual([true, true]);
    expect(pressOf(SHARING.update).disabled).toBe(true);
    await act(async () => { fireEvent.click(yes()); fireEvent.click(no()); });
    expect(writes()).toEqual([]);
  });
  test('Private chosen: Yes, with No not pressable', async () => {
    await mount(row(true, veil({ address: SECRET('zq-b'), hidden: false })));
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: SHARING.private })); });
    expect(drawnAs()).toEqual(['true', 'false']);
    expect(no().disabled).toBe(true);
    await act(async () => { fireEvent.click(yes()); fireEvent.click(no()); });
    expect(writes()).toEqual([]);
  });
});

describe('a press of the switch is one update of the row', () => {
  test('(b) Yes pressed while No is drawn over a stored Yes: one call, the shown writings and the old trues out, every hide kept', async () => {
    const start = { ...veil(
      { address: SECRET('zq-a'), hidden: true },
      { address: SECRET('zq-b'), hidden: false },
      { address: 'card:npc:zq-x', hidden: true },
    ), 'zq-c': { revealDm: true } };
    await mount(row(false, start));
    expect(drawnAs(), 'anchored: No drawn').toEqual(['false', 'true']);
    await act(async () => { fireEvent.click(yes()); });
    expect(writes()).toHaveLength(1);
    const p = writes()[0].patch;
    expect(p.gallery_share_dm).toBe(false);
    expect(p.gallery_member_overrides.$veil.deltas).toEqual([
      { address: SECRET('zq-a'), hidden: true },
      { address: 'card:npc:zq-x', hidden: true },
    ]);
    expect(p.gallery_member_overrides['zq-c']).toBeUndefined();
    expect(drawnAs(), 'drawn by the kit over the laid row').toEqual(['true', 'false']);
  });

  test('(c) No pressed over a stored No that holds hidden writings of secrets: those writings out, every shown writing and old true stand', async () => {
    const start = { ...veil(
      { address: SECRET('zq-a'), hidden: true },
      { address: SECRET('zq-b'), hidden: false },
      { address: 'card:npc:zq-x', hidden: true },
    ), 'zq-c': { revealDm: true } };
    await mount(row(true, start));
    expect(drawnAs(), 'anchored: No drawn').toEqual(['false', 'true']);
    await act(async () => { fireEvent.click(no()); });
    expect(writes()).toHaveLength(1);
    const p = writes()[0].patch;
    expect(p.gallery_share_dm).toBe(true);
    expect(p.gallery_member_overrides.$veil.deltas).toEqual([
      { address: SECRET('zq-b'), hidden: false },
      { address: 'card:npc:zq-x', hidden: true },
    ]);
    expect(p.gallery_member_overrides['zq-c']).toEqual({ revealDm: true });
  });

  test('(d) only the switch differs: one call with shareDm alone', async () => {
    await mount(row(true, veil({ address: SECRET('zq-a'), hidden: true })));
    await act(async () => { fireEvent.click(yes()); });
    expect(writes()).toHaveLength(1);
    expect(Object.keys(writes()[0].patch).sort()).toEqual(['gallery_share_dm', 'gallery_updated_at']);
    expect(writes()[0].patch.gallery_share_dm).toBe(false);
    expect(lays).toEqual([{ gallery_share_dm: false }]);
  });

  test('(e) nothing would change: no call', async () => {
    await mount(row(false, veil({ address: SECRET('zq-a'), hidden: true })));
    await act(async () => { fireEvent.click(yes()); });
    expect(writes()).toEqual([]);
    cleanup();
    await mount(row(true, veil({ address: SECRET('zq-b'), hidden: false })));
    await act(async () => { fireEvent.click(no()); });
    expect(writes()).toEqual([]);
    expect(lays).toEqual([]);
  });

  test('(f) the store is laid only after the call resolves, from the patch the call returned; both options inert meanwhile', async () => {
    let open;
    ctl.gate = new Promise((r) => { open = r; });
    const start = veil({ address: SECRET('zq-b'), hidden: false });
    await mount(row(false, start));
    await act(async () => { fireEvent.click(yes()); });
    expect(writes()).toHaveLength(1);
    expect(lays, 'nothing laid before the call resolves').toEqual([]);
    expect(storeRow().gallery_member_overrides).toBe(start);
    expect([yes().disabled, no().disabled], 'both inert while it runs').toEqual([true, true]);
    await act(async () => { fireEvent.click(no()); });
    expect(writes(), 'never two calls').toHaveLength(1);
    await act(async () => { open(); });
    expect(lays).toHaveLength(1);
    expect(lays[0].gallery_share_dm).toBe(false);
    expect(lays[0].gallery_member_overrides).toBe(writes()[0].patch.gallery_member_overrides);
    expect(drawnAs()).toEqual(['true', 'false']);
  });

  test('(f) a refusal lays nothing, draws the failure line, and the drawing is the kit\'s reading again', async () => {
    ctl.mode = 'refuse';
    const start = veil({ address: SECRET('zq-b'), hidden: false });
    await mount(row(false, start));
    await act(async () => { fireEvent.click(yes()); });
    expect(writes()).toHaveLength(1);
    expect(lays).toEqual([]);
    expect(storeRow().gallery_member_overrides).toBe(start);
    expect(screen.getByRole('alert').textContent).toBe(SHARE_SETTINGS.saveFailed);
    expect(drawnAs()).toEqual(['false', 'true']);
    expect([yes().disabled, no().disabled]).toEqual([false, false]);
  });
});

describe('(g) the form\'s source holds no reading of its own', () => {
  const src = readFileSync(join(process.cwd(), 'src/components/gallery/MakerSharing.jsx'), 'utf8');
  test('no revealDm, no readShareVeil; gallery_share_dm only where the store is laid; the kit\'s reading imported', () => {
    expect(src).not.toMatch(/revealDm/); // anchored: the same source is found to hold the one lay below
    expect(src).not.toMatch(/readShareVeil/); // anchored: the same source is found to hold the one lay below
    const lay = /updateSavedSettlement\?\.\(saveId, overridesGo\s*\?[^;]*?\);/s;
    expect(src, 'anchored: the one lay').toMatch(lay);
    expect(src.replace(lay, '')).not.toMatch(/gallery_share_dm/); // anchored: the same source is found to hold the one lay, taken out here, on the line above
    expect(src).toMatch(/import \{[^}]*\bswitchDrawn\b[^}]*\boverridesAfterSwitch\b[^}]*\} from '\.\.\/editKit\/editKitState\.js'/);
  });
});

describe('(h) the narrated line follows the drawn switch', () => {
  const AI = { narrativeMode: 'narrated' };
  test('Yes drawn: the line that says private content is still removed; No drawn over a stored Yes, for an open eye alone: the line that promises no Guidance', async () => {
    await mount(row(false, null, { gallery_share_narrated: true }), AI);
    const line = () => document.querySelector('[data-sharing-narrated-line]')?.textContent;
    expect(drawnAs()).toEqual(['true', 'false']);
    expect(line()).toBe(SHARING.narratedOnWithheld);
    cleanup();
    await mount(row(false, veil({ address: SECRET('zq-b'), hidden: false }), { gallery_share_narrated: true }), AI);
    expect(drawnAs()).toEqual(['false', 'true']);
    expect(line()).toBe(SHARING.narratedOnEyes);
  });
});

describe('an eye changed in the store re-draws the form\'s switch with no remount', () => {
  test('an eye written shown, then hidden again, in the store', async () => {
    await mount(row(false, null));
    const title = screen.getByLabelText(SHARING.galleryTitle);
    await act(async () => { fireEvent.change(title, { target: { value: 'Zq typed, not kept' } }); });
    expect(drawnAs()).toEqual(['true', 'false']);
    const lay = useStore.getState().updateSavedSettlement;
    await act(async () => { lay('zq-save', { gallery_member_overrides: veil({ address: SECRET('zq-a'), hidden: false }) }); });
    expect(drawnAs()).toEqual(['false', 'true']);
    await act(async () => { lay('zq-save', { gallery_member_overrides: veil({ address: SECRET('zq-a'), hidden: true }) }); });
    expect(drawnAs()).toEqual(['true', 'false']);
    expect(screen.getByLabelText(SHARING.galleryTitle), 'the same field').toBe(title);
    expect(title.value, 'no remount: the typing stands').toBe('Zq typed, not kept');
    expect(writes()).toEqual([]);
  });
});
