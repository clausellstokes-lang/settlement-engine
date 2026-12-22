/** @vitest-environment jsdom */
/**
 * tests/ui/rumorsTabLiftEye.test.jsx: THE LIFT'S EYE MOVES FROM THE SHARING PAGE TO THE MAKER'S OWN RUMOURS TAB IN EDIT (the
 * owner's words of 2026-12-21, letter for letter: "So remove the rumors and news section from share"; LIFT 2, unit S).
 *
 * Guaranteed: the Sharing page draws no "Rumours & News" section. On the maker's own Rumours tab in Edit, above a phone's width,
 * one row a liftable rumour (its telling over where it is heard, the curate screen's own eye and state words, hidden by
 * default); an eye's press writes the share's overrides alone. No row out of Edit, on a reader's face, or at a phone's width.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen, waitFor, within } from '@testing-library/react';

/** @type {any[]} */ const sent = [];
const H = vi.hoisted(() => ({ phone: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: (/** @type {number} */ bp) => H.phone && bp === 601 }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (/** @type {string} */ table) => {
    /** @type {any} */ const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (/** @type {any} */ patch) => { sent.push({ write: table, keys: Object.keys(patch).sort(), patch }); b.patch = patch; return b; };
    b.then = (/** @type {any} */ resolve) => resolve({ data: [{ id: 'zq-row', gallery_member_overrides: b.patch?.gallery_member_overrides ?? null }], error: null, count: 0 });
    return b;
  };
  return {
    isConfigured: true,
    supabase: {
      from: (/** @type {string} */ t) => builder(t),
      rpc: (/** @type {string} */ name) => {
        if (name === 'shared_page_status') return Promise.resolve({ data: null, error: null });
        sent.push({ rpc: name }); return Promise.resolve({ data: '2026-12-21T00:00:00Z', error: null });
      },
      auth: {
        getUser: () => Promise.resolve({ data: { user: { id: 'zq-maker' } } }),
        getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }),
      },
    },
  };
});

const { default: MakerSharing } = await import('../../src/components/gallery/MakerSharing.jsx');
const { default: RumorsTab } = await import('../../src/components/new/tabs/RumorsTab.jsx');
const { EditKitContext, INERT_KIT } = await import('../../src/components/editKit/EditKitContext.jsx');
const { useStore } = await import('../../src/store/index.js');
const { townRumorWordsOf, rumorLiftable } = await import('../../src/domain/rumors/rumorWords.js');
const { writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');

const ME = { user: { id: 'zq-maker' } };
/** @type {any} */ let town;
/** @type {Array<{ id: string, telling: string, heard: string }>} */ let rows = [];
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = JSON.parse(JSON.stringify(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-5', customContent: {} })));
  rows = townRumorWordsOf(town).filter((w) => rumorLiftable(town, w.id)).map((w) => ({ id: w.id, telling: w.telling, heard: w.heard }));
}, 120_000);
beforeEach(() => { sent.length = 0; H.phone = false; });
afterEach(cleanup);

/** @param {any} overrides */
const row = (overrides) => ({ id: 'zq-row', gallery_member_overrides: overrides, gallery_share_dm: false, gallery_share_narrated: false,
  gallery_title: 'Zq', gallery_summary: '', gallery_description: '', gallery_image_url: null, is_public: true, public_slug: 'zq-slug', visibility: 'public', unlisted_slug: null });
/** The maker's own Rumours tab as the app mounts it, the kit's editing as given. @param {any} props @param {boolean} editing */
function mountTab(props, editing, { overrides = writeShareVeil({}, []), shown = town } = {}) {
  useStore.setState({ savedSettlements: [{ ...row(overrides), settlement: town }], campaigns: [] });
  return render(<EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing }}><RumorsTab settlement={shown} saveId="zq-row" {...props} /></EditKitContext.Provider>);
}
const eyes = () => screen.queryAllByRole('button', { name: /^(Show|Hide) / });

/** RE-AIMED (row 695): a rumour's eye is named by its act alone, so it is found in the entry its rumour stands in. @param {string} telling @param {string} name */
const eyeBeside = async (telling, name) => within(/** @type {HTMLElement} */ ((await screen.findByText(telling)).closest('[data-testid="town-rumor"]'))).findByRole('button', { name });
describe('S: the Sharing page draws no rumours section', () => {
  test('a town with liftable rumours: no "Rumours & News" group, no rumour row, no eye of a rumour', async () => {
    expect(rows.length).toBeGreaterThan(1);
    render(<MakerSharing saveId="zq-row" save={row(writeShareVeil({}, []))} settlement={town} auth={ME} />);
    await new Promise((r) => setTimeout(r, 300));
    expect(screen.queryByRole('group', { name: 'Rumours & News' })).toBe(null);
    for (const r of rows) expect(screen.queryByText(r.telling)).toBe(null);
  });
});

describe('S: the eye on the maker\'s own Rumours tab in Edit', () => {
  test('in Edit, above a phone\'s width: one row a liftable rumour, its telling over where it is heard, hidden by default', async () => {
    mountTab({}, true);
    await waitFor(() => expect(eyes()).toHaveLength(rows.length));
    // RE-AIMED (O2, the owner's words of 2026-12-21: "Also remove the hide section in the picture. Each hide button should be the eye outline."): was one row a rumour (telling, heard, the state words 'Hidden from readers, by default'); now the eye stands in the
    // rumour's own entry (its telling and heard), closed, and no state words are drawn
    for (const r of rows) {
      const eye = await eyeBeside(r.telling, 'Show this rumour');
      const line = /** @type {HTMLElement} */ (eye.closest('[data-testid="town-rumor"]'));
      expect(within(line).getByText(r.telling)).toBeTruthy();
      expect(within(line).getByText(r.heard)).toBeTruthy();
      expect(eye.classList.contains('ek-mark--closed')).toBe(true);
    }
    expect(screen.queryByText('Hidden from readers, by default')).toBe(null);
  });
  test('an eye lifts a rumour: the overrides alone are written, one row shown; nothing saved, nothing pressed', async () => {
    mountTab({}, true);
    fireEvent.click(await eyeBeside(rows[0].telling, 'Show this rumour'));
    await waitFor(() => expect(sent.filter((x) => x.write === 'settlements').length).toBe(1));
    const w = sent.find((x) => x.write === 'settlements');
    expect(w.keys.filter((/** @type {string} */ k) => k !== 'gallery_updated_at')).toEqual(['gallery_member_overrides']);
    expect(w.patch.gallery_member_overrides.$veil.deltas).toEqual([{ address: `card:rumor:${rows[0].id}`, hidden: false }]);
    expect(sent.some((x) => x.rpc === 'update_shared_page' || (x.write && x.keys.includes('data')))).toBe(false);
  });
  for (const [name, props, editing, phone] of /** @type {const} */ ([
    ['out of Edit', {}, false, false],
    ['at a phone\'s width', {}, true, true],
    ['the player view', { playerView: true }, true, false],
    ['the shared page', { publicDossier: true }, true, false],
  ])) {
    test(`${name}: no row and no eye`, async () => {
      H.phone = phone;
      mountTab(props, editing);
      await new Promise((r) => setTimeout(r, 300));
      expect(eyes()).toEqual([]);
      expect(screen.queryByText('Hidden from readers, by default')).toBe(null);
    });
  }
});

describe('S, READER 2\'s fault: the press saves the save\'s own stored record, never the copy the tab is shown', () => {
  for (const [name, shown] of /** @type {const} */ ([['the narrated view on (the tab shown a copy)', 'copy'], ['the narrated view off', 'stored']])) {
    test(`${name}: a take-back writes the stored record, its stamp composed from it`, async () => {
      const copy = { ...town, name: 'ZQ NARRATED COPY' };
      mountTab({}, true, { overrides: writeShareVeil({}, [{ address: `card:rumor:${rows[0].id}`, hidden: false }]), shown: shown === 'copy' ? copy : town });
      fireEvent.click(await eyeBeside(rows[0].telling, 'Hide this rumour'));
      await waitFor(() => expect(sent.some((x) => x.write === 'settlements' && x.keys.includes('data'))).toBe(true), { timeout: 60_000 });
      const data = sent.find((x) => x.write === 'settlements' && x.keys.includes('data')).patch.data;
      const { publicProse, ...written } = data;
      expect(written).toEqual(town);
      expect(JSON.stringify(data)).not.toContain('ZQ NARRATED COPY'); // anchored: the same write is held equal to the stored town on the line above
      expect(publicProse).toBeTruthy();
    }, 90_000);
  }
});
