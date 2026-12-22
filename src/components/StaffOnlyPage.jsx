/**
 * StaffOnlyPage.jsx — what a NON-STAFF visitor meets at a staff-only route.
 *
 * ⛔ NO GATE REFUSES SILENTLY (owner ruling, ODQ §934.24(c)). The 'elevated'
 * route guard used to answer by NAVIGATING: a member — or anyone — who opened
 * /admin was replaced onto /create with nothing said. That is the exact shape
 * lib/refusalReasons.js was built against; three of the four original offenders
 * "answered a refusal by navigating", one of them to the page the reader was
 * already on. A staff-only route was the fifth, and it had never been counted.
 *
 * So the guard no longer moves anyone (App.jsx), and the route renders this: the
 * page not found's own sheet (NotFoundPage.jsx; the second pass, row 1022), reading the
 * ONE registered reason (REFUSAL_REASONS.STAFF_ONLY), whose sentence lives in the ONE
 * `refusals.*` block in copy/en.js. Nothing is spelled here that the register
 * does not already own.
 *
 * ⚠ IT SELLS NOTHING. A staff role cannot be bought, so nothing here offers a
 * price or an upgrade. It ends in ONE press onward, to the home page, as the page not
 * found does (row 1017; tests/ui/staffRefusalOnwardContract.test.jsx).
 *
 * ⚠ IT IS DELIBERATELY BLIND TO WHETHER THE VISITOR IS SIGNED IN. An anonymous
 * visitor and a signed-in member get the identical sentence, so the page can
 * never become an oracle for "is this account staff" — the same reason
 * AdminPanel's own server reads are audited rather than shape-revealing.
 *
 * LAZY BY CONSTRUCTION: AppViews code-splits this. It is the only reason the
 * refusal machinery (RefusalNotice → ClerkNote → the copy registry) does not
 * join the first-paint closure, which has ~a few KB of headroom
 * (tests/build/vendorPdfLazy.test.js).
 *
 * @enforced-by tests/components/staffOnlyRoute.test.jsx
 */
import NotFoundPage from './NotFoundPage.jsx';
import { refusalCopy } from './primitives/RefusalNotice.jsx';
import { REFUSAL_REASONS } from '../lib/refusalReasons.js';

export default function StaffOnlyPage() {
  const said = refusalCopy(REFUSAL_REASONS.STAFF_ONLY);
  return <NotFoundPage role="alert" title={said?.rubric} body={said?.body} />;
}
