/**
 * src/lib/tableClerkOffered.js — L11 (ruled by message): whether the Session Ledger offers the clerk's affordance.
 *
 * While it is false the panel shows no clerk control, makes no clerk request and loads no module of the clerk; the
 * manual bucket picker is unaffected. It lives in a module of its own that imports nothing, so the panel reads it by a
 * plain static import without reaching lib/tableClerk.js (tests/build/tableClerkLazy.test.js keeps that module behind
 * the clerk control's one dynamic import). Held by tests/components/tableLedgerClerkWithheld.test.jsx and
 * tests/components/tableLedgerClerkUnloaded.test.jsx.
 */
export const TABLE_CLERK_OFFERED = false;
