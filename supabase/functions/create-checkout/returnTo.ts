/**
 * create-checkout/returnTo.ts: THE PAGE A BUYER OF CREDITS ASKED TO COME BACK TO. The page the checkout was opened from may name
 * itself (`returnTo`), as a path of this site and nothing else: one leading slash, no scheme, no host, no double slash, no
 * backslash, plain letters, a limited length, and none of the marks the checkout's own return carries. Anything else is
 * ignored, and the buyer comes back where they did before.
 */

const LONGEST = 300;
/** What the return itself says; a path that already says one of them could tell the page a purchase that was none. */
const OWN_MARKS = ['checkout', 'product', 'session_id', 'dt'];

/** The path, split at its fragment, ready to take the return's marks; null where the value is no path of this site. */
export function returnPath(value: unknown, site: string): { page: string; fragment: string } | null {
  if (typeof value !== 'string' || value.length > LONGEST) return null;
  if (!/^\/[A-Za-z0-9\-._~!$&'()*+,;=:@%/?#]*$/.test(value) || value.includes('//')) return null;
  const at = value.indexOf('#');
  const page = at < 0 ? value : value.slice(0, at);
  try {
    const url = new URL(value, site);
    if (url.origin !== new URL(site).origin || OWN_MARKS.some((mark) => url.searchParams.has(mark))) return null;
  } catch { return null; }
  return { page: `${page}${page.includes('?') ? '&' : '?'}`, fragment: at < 0 ? '' : value.slice(at) };
}
