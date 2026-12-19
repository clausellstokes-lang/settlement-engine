/**
 * AccountSupportSection.jsx — Customer Support section for the Account page.
 *
 * FAQ-FIRST (self-resolve), then the ticket workflow.
 *   1. The FAQ accordion is shown FIRST so users can self-resolve before
 *      opening a ticket.
 *   2. AccountTickets renders "My tickets" + "Create ticket" + the per-ticket
 *      thread (user-visible events only) + a reply box — all through the
 *      account-actions edge function (own-data, RLS/RPC-scoped).
 *
 * A direct email fallback (OUR ratified SUPPORT_EMAIL) remains. This replaces
 * the previous fire-and-forget contact form, which wrote a single
 * `support_messages` row with no thread / status / reply.
 */
import { GOLD_TXT, SECOND, sans, SP, FS, swatch } from '../theme.js';
import { SUPPORT_EMAIL, supportMailto } from '../../copy/support.js';
import Section from './AccountSection.jsx';
import AccountFAQ from './AccountFAQ.jsx';
import AccountTickets from './AccountTickets.jsx';

export default function AccountSupportSection({ auth: _auth, operatorMessage = null } = {}) {
  return (
    <Section title="Support">
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.lg }}>
        {/* FAQ FIRST — self-resolve before opening a ticket. */}
        <div>
          {/* THE FLOORS (FIXES 1, row i-6; the census's table, ruled by the chair at 12:59 UTC on 2026-12-19): the quiet ink to the house's #6B5340, ink only. */}
          <div style={{ fontSize: FS['14'], fontWeight: 700, color: swatch['#6B5340'], fontFamily: sans, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: SP.sm }}>
            Frequently asked questions
          </div>
          <div style={{ fontSize: FS['14'], color: SECOND, lineHeight: 1.5, marginBottom: SP.md }}>
            Replies to a ticket are sent to you by email. You can also write to{' '}
            <a href={supportMailto()} style={{ color: GOLD_TXT, fontWeight: 600 }}>
              {SUPPORT_EMAIL}
            </a>.
          </div>
          <AccountFAQ sheet />
        </div>

        {/* Tickets — list / create / thread. */}
        <AccountTickets operatorMessage={operatorMessage} />
      </div>
    </Section>
  );
}
