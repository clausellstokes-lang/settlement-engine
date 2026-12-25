/**
 * batchFacts.js - the few facts a batch of events and a crash report say of where
 * they come from: the kind of device, the browser's family, the kind of account and
 * the pattern of the page. Each is one word of a closed list or a fixed pattern.
 * The server holds the same three lists and stores nothing that is not on them.
 *
 * No imports: errorReporter.js reads it on the first load.
 */

export const DEVICE_KINDS = Object.freeze(['phone', 'tablet', 'desktop']);
export const BROWSER_FAMILIES = Object.freeze(['chrome', 'safari', 'firefox', 'edge', 'samsung', 'other']);
export const ACCOUNT_KINDS = Object.freeze(['signed_out', 'free', 'cartographer', 'founder', 'staff']);

/**
 * The kind of device, by its main pointer and the short side of its screen.
 * @returns {'phone'|'tablet'|'desktop'|undefined}
 */
export function deviceKind() {
  try {
    if (typeof window === 'undefined') return undefined;
    if (window.matchMedia?.('(pointer: coarse)')?.matches !== true) return 'desktop';
    const side = Math.min(window.screen?.width || window.innerWidth, window.screen?.height || window.innerHeight);
    return side < 600 ? 'phone' : 'tablet';
  } catch { return undefined; }
}

/**
 * The browser's family.
 * @param {string} [ua] the browser's own line, navigator.userAgent by default
 * @returns {'chrome'|'safari'|'firefox'|'edge'|'samsung'|'other'}
 */
export function browserFamily(ua) {
  try {
    const s = ua ?? navigator.userAgent;
    if (/\bEdg(?:e|A|iOS)?\//.test(s)) return 'edge';
    if (/\bSamsungBrowser\//.test(s)) return 'samsung';
    if (/\b(?:OPR|OPiOS|OPT|YaBrowser|Vivaldi|DuckDuckGo|UCBrowser)\//.test(s)) return 'other';
    if (/\b(?:Firefox|FxiOS)\//.test(s)) return 'firefox';
    if (/\b(?:Chrome|Chromium|CriOS)\//.test(s)) return 'chrome';
    if (/\bVersion\/[\d.]+.*\bSafari\//.test(s)) return 'safari';
  } catch { /* no browser */ }
  return 'other';
}

/**
 * The kind of account. Nothing while the account is still being read.
 * @param {{ user?: unknown, tier?: string, role?: string, isFounder?: boolean, loading?: boolean, planUnread?: boolean }|null|undefined} auth
 *   the store's `auth`
 * @param {boolean} [staff] true for the site's own people
 * @returns {'signed_out'|'free'|'cartographer'|'founder'|'staff'|undefined}
 */
export function accountKind(auth, staff = false) {
  if (staff) return 'staff';
  if (!auth || auth.loading) return undefined;
  if (!auth.user) return 'signed_out';
  if (auth.role === 'developer' || auth.role === 'admin') return 'staff';
  if (auth.planUnread) return undefined;
  if (auth.isFounder) return 'founder';
  if (auth.tier === 'premium') return 'cartographer';
  return auth.tier === 'free' ? 'free' : undefined;
}

// The addresses that name a page of the site whole (the paths of lib/routes.js; tests/lib/batchFacts.test.js holds the two lists equal).
const PAGES = new Set([
  '/', '/home', '/forge', '/settlements', '/realm', '/map', '/compendium', '/gallery', '/gallery/at-war', '/gallery/most-alive', '/workshop',
  '/about', '/about/what-this-is', '/about/guide', '/how-to', '/account', '/admin', '/pricing', '/founders', '/first-hundred', '/roadmap',
  '/terms', '/privacy', '/refunds', '/feedback', '/search', '/covenant', '/bounty', '/screen',
  '/compare', '/compare/chatgpt', '/compare/worldographer', '/compare/kanka',
  '/signin', '/register', '/reset-password', '/set-new-password', '/verify-email', '/confirm-email', '/checkout/success',
]);
const ONE_OF_MANY = new Set(['settlements', 'compendium', 'gallery']);
const GALLERY_LISTS = new Set(['terrain', 'tier', 'by']);

/**
 * The pattern of a page's address: '/settlements/:id', never the ID itself, and
 * nothing after the path. An address the site does not have is '/:other'.
 * @param {string} [pathname] location.pathname by default
 * @returns {string|undefined}
 */
export function pagePattern(pathname) {
  try {
    const parts = String(pathname ?? window.location.pathname).split(/[?#]/)[0].split('/').filter(Boolean);
    const path = `/${parts.join('/')}`;
    const [first, second, third] = parts;
    if (PAGES.has(path)) return path;
    if (!ONE_OF_MANY.has(first)) return '/:other';
    if (first === 'gallery' && third && GALLERY_LISTS.has(second)) return `/gallery/${second}/:id`;
    if (first === 'settlements' && third === 'preview') return '/settlements/:id/preview';
    if (first === 'settlements' && third === 'version') return '/settlements/:id/version';
    return `/${first}/:id`;
  } catch { return undefined; }
}
