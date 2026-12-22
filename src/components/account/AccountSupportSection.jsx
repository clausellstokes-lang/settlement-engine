/**
 * AccountSupportSection.jsx — Customer Support section for the Account page.
 *
 * FAQ-FIRST (self-resolve), then the ticket workflow.
 *   1. The FAQ accordion is shown FIRST so users can self-resolve before
 *      opening a ticket.
 *   2. AccountTickets renders "Your tickets" + "Create ticket" + the per-ticket
 *      thread (user-visible events only) + a reply box — all through the
 *      account-actions edge function (own-data, RLS/RPC-scoped).
 *
 * A direct email fallback (OUR ratified SUPPORT_EMAIL) stands under the tickets' heading. This replaces
 * the previous fire-and-forget contact form, which wrote a single
 * `support_messages` row with no thread / status / reply.
 */
import { SP } from '../theme.js';
import { PART_NAME } from './accountTheme.js';
import Section from './AccountSection.jsx';
import AccountFAQ from './AccountFAQ.jsx';
import AccountTickets from './AccountTickets.jsx';

export default function AccountSupportSection({ auth: _auth, operatorMessage = null } = {}) {
  return (
    <Section title="Support">
      <div style={{ display: 'flex', flexDirection: 'column', gap: SP.lg }}>
        {/* FAQ FIRST — self-resolve before opening a ticket. */}
        <div>
          <div style={{ ...PART_NAME, marginBottom: SP.sm }}>
            Frequently asked questions
          </div>
          <AccountFAQ sheet />
        </div>

        {/* Tickets — list / create / thread. */}
        <AccountTickets operatorMessage={operatorMessage} />
      </div>
    </Section>
  );
}
