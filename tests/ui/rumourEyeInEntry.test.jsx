/** @vitest-environment jsdom */
/**
 * tests/ui/rumourEyeInEntry.test.jsx: EACH RUMOUR CARRIES ITS OWN EYE (the owner's words of 2026-12-21, about 20:55 UTC: "Also remove
 * the hide section in the picture. Each hide button should be the eye outline."; LIFT 2, unit O2).
 *
 * Guaranteed: on the maker's own Rumours tab in Edit, above a phone's width, no section of rows for hiding; each liftable rumour
 * of the town carries one eye beside it, the dossier's own eye outline (the kit's mark, closed while hidden from players, open
 * while shown), named as the card eyes are; nothing else is drawn for hiding. A rumour that cannot be lifted carries none.
 */
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen, waitFor, fireEvent, within } from '@testing-library/react';

/** @type {any[]} */ const sent = [];
const H = vi.hoisted(() => ({ phone: false }));
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: (/** @type {number} */ bp) => H.phone && bp === 601 }));
vi.mock('../../src/lib/supabase.js', () => {
  const builder = (/** @type {string} */ table) => {
    /** @type {any} */ const b = { table };
    for (const m of ['select', 'eq', 'neq', 'in', 'order', 'range', 'limit', 'single', 'insert', 'delete', 'upsert']) b[m] = () => b;
    b.maybeSingle = () => Promise.resolve({ data: null, error: null });
    b.update = (/** @type {any} */ patch) => { sent.push({ write: table, keys: Object.keys(patch).sort(), patch }); b.patch = patch; return b; };
    b.then = (/** @type {any} */ resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return { isConfigured: true, supabase: { from: (/** @type {string} */ t) => builder(t), rpc: () => Promise.resolve({ data: null, error: null }),
    auth: { getUser: () => Promise.resolve({ data: { user: { id: 'zq-maker' } } }), getSession: () => Promise.resolve({ data: { session: null } }),
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
});
const { default: RumorsTab } = await import('../../src/components/new/tabs/RumorsTab.jsx');
const { EditKitContext, INERT_KIT } = await import('../../src/components/editKit/EditKitContext.jsx');
const { useStore } = await import('../../src/store/index.js');
const { townRumorWordsOf, rumorLiftable } = await import('../../src/domain/rumors/rumorWords.js');
const { writeShareVeil } = await import('../../src/domain/display/galleryVeil.js');

/** @type {any} */ let town;
/** @type {any[]} */ let words = [];
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  // RE-AIMED 2026-12-23 (RUN 9, 81215189b0, R126: every major power for every settlement): every rumour of rr-germanic-town-5 may be lifted now; of 0..15 town-0 is the lowest with some that may and some that may not
  town = JSON.parse(JSON.stringify(pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'town', culture: 'germanic' }), null, { seed: 'rr-germanic-town-0', customContent: {} })));
  words = townRumorWordsOf(town);
}, 120_000);
beforeEach(() => { sent.length = 0; H.phone = false; });
afterEach(cleanup);

/** @param {string[]} liftedIds @param {boolean} editing */
function mount(liftedIds, editing = true) {
  const overrides = writeShareVeil({}, liftedIds.map((id) => ({ address: `card:rumor:${id}`, hidden: false })));
  useStore.setState({ savedSettlements: [{ id: 'zq-row', gallery_member_overrides: overrides, gallery_share_dm: false, is_public: true, public_slug: 'zq-slug', unlisted_slug: null, settlement: town }], campaigns: [] });
  return render(<EditKitContext.Provider value={{ ...INERT_KIT, owner: true, editing }}><RumorsTab settlement={town} saveId="zq-row" /></EditKitContext.Provider>);
}

/** RE-AIMED (row 695): a rumour's eye is named by its act alone, so it is found in the entry its rumour stands in. @param {string} telling @param {string} name */
const eyeBeside = async (telling, name) => within(/** @type {HTMLElement} */ ((await screen.findByText(telling)).closest('[data-testid="town-rumor"]'))).findByRole('button', { name });
describe('O2: the eye beside each rumour', () => {
  test('in Edit at a desk\'s width: no hiding section; one eye outline in each liftable rumour, none in the others; nothing else', async () => {
    const liftable = words.filter((w) => rumorLiftable(town, w.id));
    expect(liftable.length).toBeGreaterThan(1);
    expect(liftable.length).toBeLessThan(words.length);
    const { container } = mount([liftable[0].id]);
    await waitFor(() => expect(container.querySelectorAll('.ek-mark--eye')).toHaveLength(liftable.length));
    expect(container.querySelector('[data-rumours-lift]')).toBe(null);
    expect(container.textContent).not.toContain('Hidden from readers, by default'); // anchored: this same render is found to hold one eye per liftable rumour on the lines above
    expect(container.textContent).not.toContain('Shown, by you'); // anchored: this same render is found to hold one eye per liftable rumour above
    const entries = screen.getAllByTestId('town-rumor');
    entries.forEach((entry, i) => {
      const eyes = entry.querySelectorAll('.ek-mark--eye');
      const w = words[i];
      if (!rumorLiftable(town, w.id)) { expect(eyes).toHaveLength(0); return; }
      expect(eyes).toHaveLength(1);
      const shown = w.id === liftable[0].id;
      expect(eyes[0].getAttribute('aria-label')).toBe(shown ? 'Hide this rumour' : 'Show this rumour');
      expect(eyes[0].classList.contains('ek-mark--closed')).toBe(!shown);
      expect(eyes[0].querySelector('svg')).toBeTruthy();
    });
  });
  test('an eye\'s press lifts the rumour by the lift\'s one press: the overrides alone are written', async () => {
    const liftable = words.filter((w) => rumorLiftable(town, w.id));
    mount([]);
    fireEvent.click(await eyeBeside(liftable[0].telling, 'Show this rumour'));
    await waitFor(() => expect(sent.filter((x) => x.write === 'settlements').length).toBe(1));
    expect(sent[0].keys.filter((/** @type {string} */ k) => k !== 'gallery_updated_at')).toEqual(['gallery_member_overrides']);
  });
  test('at a phone\'s width, and out of Edit: no eye', async () => {
    H.phone = true;
    const a = mount([]);
    await new Promise((r) => setTimeout(r, 300));
    expect(a.container.querySelectorAll('.ek-mark--eye')).toHaveLength(0);
    cleanup(); H.phone = false;
    const b = mount([], false);
    await new Promise((r) => setTimeout(r, 300));
    expect(b.container.querySelectorAll('.ek-mark--eye')).toHaveLength(0);
  });
});
