// The client's `supabase` answered by the reader's PGlite (globalThis.__RC_RPC__ set by the harness).
export const isConfigured = true;
export const supabase = {
  rpc: (name, args) => globalThis.__RC_RPC__(name, args || {}),
  from: () => { throw new Error('reader mock: no table reads'); },
  auth: { getSession: async () => ({ data: { session: null } }), getUser: async () => ({ data: { user: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) },
};
export default supabase;
