/**
 * AccountFAQ.jsx — inline FAQ in the AccountPage.
 *
 * Account-page surfaces were credit-counters
 * and Stripe portal links with no "what do I do if I run out of
 * credits" / "can I cancel my subscription" guidance inline. Users
 * ended up in support emails for things the answer to which was one
 * paragraph away.
 *
 * Six short Q-and-A's, accordion-style. The questions are common-Q's
 * (credit grant, cancel anytime, refund handling, founder lifetime,
 * gallery privacy, AI vs simulator framing). All copy lives in
 * `t('accountFaq.qs')` so the copy team can edit without a code change.
 *
 * No analytics — this is a passive read surface; we don't track
 * per-question opens.
 */

// Use shared theme tokens (no private palette that can silently diverge):
// BODY/sans are the canonical parchment-theme values; SP spaces the stack.
import { BODY, sans, SP } from '../theme.js'; import { FS } from './accountTheme.js';
import { t } from '../../copy/index.js';
import { FOUNDER_SEATS } from '../../config/tierFacts.js';
import Disclosure from '../primitives/Disclosure.jsx';

// THE ANSWERS' SLOTS (ABOUT-CURRENT A4, the chair's ruling S8, 2026-11-10): a count an
// answer states renders from its constant, so the FAQ cannot drift from the Founders' Hall.
const ANSWER_VARS = Object.freeze({ seats: FOUNDER_SEATS });

// Question keys — t() will resolve `${key}.q` and `${key}.a` from the
// copy module, in this order: first what every account asks, then
// what only a buyer does.
const Q_KEYS = [
  'galleryPrivacy',
  'aiOrSim',
  'creditGrant',
  'cancelAnytime',
  'refundWindow',
  'founderLifetime',
];

// PLAIN REST 1 (the owner's point 15): the closing line that named the Account page printed on that page's own
// Customer Support section, so it left; its linked form for the public FAQ had no caller.
// `sheet` (ACCOUNT SHEET 1; the Account's Support alone): each question folds as the grammar's fold, drawn by
// class (primitives/Disclosure.jsx `sheet`), its mark at the right end (styles/accountSheet.css) and its answer at 14 px.
// Unset (the Guide), today's fold exactly.
export default function AccountFAQ({ sheet = false } = {}) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: SP.sm,
    }}>
      {Q_KEYS.map((key) => {
        const question = t(`accountFaq.${key}.q`);
        const answer   = t(`accountFaq.${key}.a`, ANSWER_VARS);
        if (!question || !answer) return null;
        // Route each Q through the canonical Disclosure primitive: it owns its
        // own per-item open state (independent toggles), a real native button
        // with aria-expanded/aria-controls, and the shared caret/header styling.
        return (
          <Disclosure key={key} title={question} compact sheet={sheet}>
            <div style={{
              fontSize: sheet ? FS['14'] : FS.sm, color: BODY,
              lineHeight: 1.55, fontFamily: sheet ? undefined : sans,
            }}>
              {answer}
            </div>
          </Disclosure>
        );
      })}
    </div>
  );
}
