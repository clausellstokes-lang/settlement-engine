/**
 * store/pressIds.js: WHAT A PRESS ON ITS WAY TO THE CHRONICLE IS (CHRONICLE 2), for the one who hands it over (pressKept.js) and the one who writes it
 * (components/changeLog/changeLogWriter.js). A leaf that imports nothing, so neither has to ask the other.
 *
 * @typedef {{ do: 'change', saveId: string, halves: ReadonlyArray<any>, at: string, by?: 'undo' | 'redo', row: any, stood: any }} Change one press of Save, "Undo" or "Redo"
 * @typedef {{ do: 'act', saveId: string, act: any, said: any }} Told a change told by what it is
 * @typedef {{ do: 'created', saveId: string, from: any, settlement: any, name?: string, at: string }} Created a settlement just saved
 * @typedef {(Change | Told | Created) & { id: string }} Press
 */
export const newId = () => (globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`).replace(/-/g, '').slice(0, 20);
/** The presses this visit is still handing over: what an earlier visit left is everything else. @type {Set<string>} */
export const handing = new Set();
export const inHand = (/** @type {string} */ id) => handing.has(id);
