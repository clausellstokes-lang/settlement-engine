/**
 * lib/rejectedChains.js: the supply chains a maker has said no to (row 1410), kept for the account on this device, so
 * that a chain once rejected is not asked about again. Without storage the answer holds until the page is left.
 */
const keyOf = (account) => `sf_rejected_chains:${account || 'anon'}`;

/** @param {string|null} account @returns {Set<string>} */
export function readRejectedChains(account) {
  try {
    const kept = JSON.parse(window.localStorage.getItem(keyOf(account)) || '[]');
    return new Set(Array.isArray(kept) ? kept.map(String) : []);
  } catch { return new Set(); }
}

/** Adds one, and hands back the state's own next step. @param {string|null} account @param {string} chainId */
export function rejectChain(account, chainId) {
  return (/** @type {Set<string>} */ held) => {
    const next = new Set([...held, String(chainId)]);
    try { window.localStorage.setItem(keyOf(account), JSON.stringify([...next])); } catch { /* it holds until the page is left */ }
    return next;
  };
}
