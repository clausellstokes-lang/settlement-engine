/** gmOnlyMocks.js: what a proof of the reader's pages puts in the place of the store, the server and the counting. It imports no page, so a mock may ask for it. */
import { vi } from 'vitest';

/** The store the pages are drawn over. @type {{ store: any }} */
export const held = { store: {} };
export const store = () => {
  const useStore = (/** @type {any} */ selector) => selector(held.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => held.store;
  return { useStore };
};
export const server = () => {
  const asked = () => { /** @type {any} */ const b = {}; for (const m of ['select', 'eq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update']) b[m] = () => b; b.then = (/** @type {any} */ r) => r({ data: [], error: null, count: 0 }); return b; };
  return { isConfigured: true, supabase: { from: asked, rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } };
};
export const counting = () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_, k) => String(k) }) });
