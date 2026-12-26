/**
 * lib/enhanceReturn.js: THE ORDER THAT WAITS WHILE CREDITS ARE BOUGHT. The payment stands on Stripe's own page, so what was being ordered is
 * kept in this browser: whose settlement, which choice, whether the order itself stood open, and how many credits there were. Read once, by
 * that settlement's page, on the load that comes back from the checkout; it opens the order again and never starts an enhancement.
 */
const KEY = 'sf:enhance:order';
const DAY_MS = 24 * 60 * 60 * 1000;

/** @typedef {{ saveId: string, choice: string, order: boolean, had: number | null, at: number }} WaitingOrder */

/** How the page was loaded: with what the checkout said. The entry keeps the address of the load itself, which the page rewrites at once. */
function checkoutSaid() {
  try {
    const entry = performance.getEntriesByType('navigation')[0];
    return new URL(entry.name).searchParams.get('checkout');
  } catch { return null; }
}

/** @param {{ saveId: string | number, choice: string, order: boolean, had: number | null }} order */
export function keepOrder(order) {
  try { window.localStorage.setItem(KEY, JSON.stringify({ ...order, saveId: String(order.saveId), at: Date.now() })); } catch { /* not kept: the page opens without its order */ }
}
export function dropOrder() {
  try { window.localStorage.removeItem(KEY); } catch { /* nothing was kept */ }
}

/**
 * The order that waits for this settlement, where this very load came back from the checkout; else null.
 * @param {string | number | null | undefined} saveId @returns {(WaitingOrder & { paid: boolean }) | null}
 */
export function waitingOrder(saveId, said = checkoutSaid(), now = Date.now()) {
  if (saveId == null || !said) return null;
  try {
    const kept = JSON.parse(window.localStorage.getItem(KEY) || 'null');
    if (!kept || kept.saveId !== String(saveId) || !(now - kept.at < DAY_MS)) return null;
    return { ...kept, paid: said === 'success' };
  } catch { return null; }
}
