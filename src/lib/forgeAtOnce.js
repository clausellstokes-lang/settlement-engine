/**
 * lib/forgeAtOnce.js: the one-time intent the home page hands to the Forge page (the owner, 2026-12-21: "the home page's
 * button forges at once. One press, not two.").
 *
 * The home page's button, for a visitor with no account, asks for the forge and opens the Forge page; the Forge page takes
 * the intent when it arrives and its hero answers by calling its own `handleBegin` once. There is no second way to forge.
 * The intent lives in memory only and is spent by being taken, so a reload, Back or a later visit to the Forge page forges
 * nothing by itself; it also lapses on its own if the Forge page is never reached.
 */
const LAPSE_MS = 10_000;
let askedAt = 0;

/** The home page's press: ask for the forge on arrival. */
export function requestForgeAtOnce() {
  askedAt = Date.now();
}

/** The Forge page's arrival: true once for each request, then false. @returns {boolean} */
export function takeForgeAtOnce() {
  const asked = askedAt > 0 && (Date.now() - askedAt) <= LAPSE_MS;
  askedAt = 0;
  return asked;
}
