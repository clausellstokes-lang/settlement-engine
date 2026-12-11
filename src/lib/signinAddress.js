/**
 * lib/signinAddress.js: what the sign-in pop-up reads from the address that opened it (SITE-PAGE SIGNIN 12, step 3: the
 * three sign-in addresses open the pop-up over the landing). The `next` it follows on a sign-in, and the refusal line of
 * a guarded `next`: the /signin page's own rule and line, unchanged (the page, unrendered since this step, keeps its copy
 * until its file goes in step 4). Lazy (the pop-up's chunk).
 *
 * ⛔ THE GUARD KEPT THE DESTINATION AND DROPPED THE REASON (REVIEW-P F10, ODQ
 * §934.24(c)). App's auth guard sends an anonymous visitor at a guarded route to
 * `/signin?next=<path>` and that redirect STAYS: it is a door, not a refusal, and it
 * lands the reader back where they were aiming. What was missing is the account of
 * WHY: the 2026-09-20 walk clicked /account, measured `href: /signin?next=%2Faccount`,
 * `notices: []`, and a lead of the generic "Welcome back". The destination was
 * preserved and the cause was thrown away.
 *
 * THIS READS THE SAME `next` THE REDIRECT ALREADY CARRIES and says the one line. It
 * speaks ONLY for a route the router itself calls guarded, so a visitor who opened
 * /signin of their own accord is told nothing they did not ask about, and a `next`
 * that is unsafe, unknown or ungated resolves to no notice at all.
 */
import { guardForView, isSafeNextPath, resolveLocation, routeLabelForView } from './routes.js';
import { REFUSAL_REASONS, refusalOf } from './refusalReasons.js';

/** Where a sign-in made at the address goes: its `next`, or /create (an unsafe `next` is refused by navigatePath). */
export function signInNext() {
  if (typeof window === 'undefined') return '/create';
  return new URLSearchParams(window.location.search).get('next') || '/create';
}

/**
 * @returns {{ reason: string, vars: Record<string, string>|null }|null}
 */
export function guardedNextRefusal() {
  const next = typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('next');
  // The SAME predicate the post-auth redirect trusts, so a path this line refuses to
  // describe is exactly a path the sign-in would refuse to travel to.
  if (!next || !isSafeNextPath(next)) return null;
  const { view } = resolveLocation(next);
  if (guardForView(view) !== 'auth') return null;
  const page = routeLabelForView(view);
  return page ? refusalOf(REFUSAL_REASONS.AUTH_REQUIRED, { page }) : null;
}
