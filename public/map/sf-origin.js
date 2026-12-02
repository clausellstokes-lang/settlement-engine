// ── public/map/sf-origin.js ─────────────────────────────────────────────────
// The child half of SettlementForge's cross-origin trust contract.
//
// The parent stamps its ORIGIN (not its full URL) into the iframe query string.
// This script resolves that value once and closes over it for every outbound
// postMessage. A missing or malformed value fails closed on deployed hosts.
// Localhost alone retains the same-origin fallback used by Vite development and
// the browser harnesses.

// ── THE PRODUCT'S OWN FRAME, OR NOTHING (point 129, ruling 129-S12 (A)) ─────
// This page is the map editor the product frames. Opened any other way (a visit
// to its bare address, a stranger's frame) it would be a public map generator that
// takes a seed: a field, `?seed=`, a dropped `.map` file. It runs only as the
// product's frame: framed, the handshake naming a product origin, and the real
// embedding ancestor (`location.ancestorOrigins`, else the referrer's origin)
// equal to that handshake. A stranger can name any origin in the query string;
// he cannot be the ancestor the browser reports. Every other case is refused,
// and main.js shows one sentence instead of the editor.
var SF_PRODUCT_ORIGINS = ['https://settlementforge.com', 'https://www.settlementforge.com'];

/**
 * @param {{ framed: boolean, parentOrigin: string|null, selfOrigin: string,
 *   ancestorOrigin: string|null, referrer: string }} env
 * @returns {boolean} true only for the product's own frame
 */
function sfMapFrameVerdict(env) {
  if (!env || env.framed !== true) return false;
  var claimed = env.parentOrigin;
  if (!claimed) return false;
  var loopback = false;
  try {
    var host = new URL(claimed).hostname.replace(/^\[|\]$/g, '').toLowerCase();
    loopback = host === 'localhost' || host === '127.0.0.1' || host === '::1';
  } catch (_) { return false; }
  var named = SF_PRODUCT_ORIGINS.indexOf(claimed) !== -1 || claimed === env.selfOrigin || loopback;
  if (!named) return false;
  var actual = env.ancestorOrigin || null;
  if (!actual && env.referrer) {
    try { actual = new URL(env.referrer).origin; } catch (_) { actual = null; }
  }
  return actual === claimed;
}

(function initSettlementForgeOriginContract() {
  'use strict';

  function isLoopbackHostname(hostname) {
    const normalized = String(hostname || '').toLowerCase().replace(/^\[|\]$/g, '');
    return normalized === 'localhost'
      || normalized === '127.0.0.1'
      || normalized === '::1';
  }

  function normalizeParentOrigin(candidate) {
    let parsed;
    try {
      parsed = new URL(candidate);
    } catch (_) {
      return null;
    }

    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password) return null;
    if (parsed.pathname !== '/' || parsed.search || parsed.hash) return null;
    if (parsed.protocol === 'http:' && !isLoopbackHostname(parsed.hostname)) return null;
    return parsed.origin;
  }

  function resolveParentOrigin() {
    let configured = [];
    try {
      configured = new URLSearchParams(window.location.search).getAll('parentOrigin');
    } catch (_) {
      return null;
    }

    // Repeated values are ambiguous and therefore untrusted.
    if (configured.length > 1) return null;
    if (configured.length === 1) return normalizeParentOrigin(configured[0]);

    // Missing configuration is a development convenience only. A deployed map
    // host must receive the explicit origin handshake from mapRuntimeConfig.
    if (!isLoopbackHostname(window.location.hostname)) return null;
    return normalizeParentOrigin(window.location.origin);
  }

  const claimedOrigin = resolveParentOrigin();
  let ancestorOrigin = null;
  try {
    const ancestors = window.location.ancestorOrigins;
    if (ancestors && ancestors.length > 0) ancestorOrigin = ancestors[0];
  } catch (_) { ancestorOrigin = null; }
  let framed = false;
  try { framed = window.parent !== window; } catch (_) { framed = true; }
  const productFrame = sfMapFrameVerdict({
    framed,
    parentOrigin: claimedOrigin,
    selfOrigin: window.location.origin,
    ancestorOrigin,
    referrer: document.referrer || '',
  });
  // The bridge talks only to a verified product parent.
  const parentOrigin = productFrame ? claimedOrigin : null;

  function postToParent(message) {
    if (!parentOrigin || window.parent === window) return false;
    try {
      window.parent.postMessage(message, parentOrigin);
      return true;
    } catch (_) {
      return false;
    }
  }

  window.__sfBridgeOrigin = Object.freeze({
    parentOrigin,
    postToParent,
    productFrame,
  });
})();
