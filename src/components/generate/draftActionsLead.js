/**
 * draftActionsLead.js: THE WAY FROM THE CARD OF NEXT STEPS TO A MADE DRAFT'S ACTIONS (DRAFT ACTIONS 1; the twentieth chair's
 * T-35 point 2 (c), the owner's word of 2026-12-15: "remove the save to draft and the export button (because we can add those to
 * hte action options").
 *
 * The draft's three controls (the save, the one-time purchase, the export) stand among the dossier's bookmarks' actions
 * (organic/DraftActions.jsx, mounted by organic/DossierRail.jsx), where the box may be hidden behind its ribbon or, on a phone,
 * folded under the docked row's "Actions". The card of next steps (PostGenCoach.jsx) leads to them: a step's press opens the box
 * or the row's menu and brings that control into view with the keyboard's focus on it. NO STEP IS A DEAD PRESS: a step bears the
 * press only while a box hosts the actions (`useDraftActionsHosted`), and `leadToDraftAction` says whether a host took it.
 *
 * One list in memory, never stored: the hosts mounted now, each a function that takes an action's id and answers whether it led.
 */
import { useSyncExternalStore } from 'react';

/** @type {Set<(id: string) => boolean>} */
const hosts = new Set();
/** @type {Set<() => void>} */
const listeners = new Set();
const tell = () => { for (const l of listeners) l(); };

/**
 * A box that holds the draft's actions hosts the lead while it stands.
 * @param {(id: string) => boolean} lead
 * @returns {() => void} the host's leave
 */
export function hostDraftActions(lead) {
  hosts.add(lead);
  tell();
  return () => { hosts.delete(lead); tell(); };
}

/**
 * Lead to one of the draft's actions (`save`, `buy` or `export`): answered by the first host that holds it.
 * @param {string} id
 * @returns {boolean} whether a host led
 */
export function leadToDraftAction(id) {
  for (const lead of hosts) if (lead(id)) return true;
  return false;
}

const subscribe = (/** @type {() => void} */ l) => { listeners.add(l); return () => { listeners.delete(l); }; };
const hosted = () => hosts.size > 0;
const none = () => false;

/** Whether a box holds the draft's actions now. */
export function useDraftActionsHosted() {
  return useSyncExternalStore(subscribe, hosted, none);
}
