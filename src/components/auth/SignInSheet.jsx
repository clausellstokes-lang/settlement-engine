/**
 * components/auth/SignInSheet.jsx: the frame of a sign-in family page that stands on the site grammar (SITE-PAGE
 * SIGNIN 2; the seventeenth chair's plate, ruled 2026-12-08). It takes AuthPageShell's place for a rebuilt page;
 * AuthPageShell is kept, unchanged, for the pages not yet rebuilt.
 *
 * The plate: the reading sheet, narrowed by the page's own rule to the form's column (460 px, centred, in a 572 px
 * box at the desk; edge to edge on a phone). The head: the product's name as a link home (the name line, in the body's
 * ink, never respelled), then the title as `h1`. Then the page's own content (the form), then its closing line as
 * prose. No band, card, corner, shadow or gradient: the dark head band of AuthPageShell goes and its words stay.
 * The order of the elements is AuthPageShell's: name, title, subtitle, content, closing line. A page that passes a
 * `subtitle` (Reset, SITE-PAGE SIGNIN 5) has it printed as the grammar's deck under the title; a page that passes none
 * (Sign in, Register) draws nothing there and does not move.
 */
import '../../styles/siteGrammar.css';
import '../../styles/siteWash.css';
import '../../styles/wash/wash-signin.css';
import '../../styles/signinSheet.css';
import { navigate } from '../../hooks/useRoute.js';
import { viewToPath } from '../../lib/routes.js';

export default function SignInSheet({ title, subtitle, children, footer }) {
  return (
    <div className="sg">
      <div className="sg-sheet sg-sheet--reading sg-signin-sheet">
        <div className="sg-head sg-signin-head">
          <p className="sg-kicker sg-signin-name">
            <a
              href={viewToPath('generate')}
              onClick={(e) => { e.preventDefault(); navigate('generate'); }}
              aria-label="SettlementForge home"
            >
              <span>SettlementForge</span>
            </a>
          </p>
          <h1>{title}</h1>
          {subtitle && <p className="sg-deck">{subtitle}</p>}
        </div>
        {children}
        {footer && <p className="sg-signin-foot">{footer}</p>}
      </div>
    </div>
  );
}
