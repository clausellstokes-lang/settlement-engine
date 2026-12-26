/** playersMocks.js: what a test of the players' PDF puts in the place of the store, the server, the counting and the last step of the renderer. */
import { vi } from 'vitest';

/** The store the reader's page is drawn over, and the document the export asked for. @type {{ store: any, props: any }} */
export const held = { store: {}, props: null };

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
/** The renderer whole, but for the step that draws in the browser: what the document is handed is kept instead. */
export const renderer = async (/** @type {() => Promise<any>} */ original) => ({ ...(await original()), pdf: (/** @type {any} */ element) => { held.props = element.props; return { toBlob: async () => new Blob(['%PDF-']) }; } });
