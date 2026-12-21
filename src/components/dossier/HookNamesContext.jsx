/**
 * HookNamesContext.jsx: THE MAKER'S PAGE HANDS DOWN THE NAMED HOOKS (the owner, 2026-12-21: "Some but not all"; HOOKS 2).
 *
 * A bare context and nothing else: this file imports no naming, so a page that mounts a shared tab does not carry it.
 * Its value is null everywhere but inside the maker's own page (`SettlementDetail.jsx`, the one provider), where it is
 * the answer of the naming for the maker's own record: `(personId, line) => the named form or null`. A reader's page
 * has no provider and reads null: every hook is printed as it is stored.
 */
import { createContext, useContext } from 'react';

/** @type {import('react').Context<null | ((personId: unknown, line: unknown) => string | null)>} */
export const HookNamesContext = createContext(null);

/** the maker's page's naming, or null on every other page */
export function useHookNames() {
  return useContext(HookNamesContext);
}
