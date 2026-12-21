/**
 * founders/FirstHundredPage.jsx — /first-hundred. THE FIRST HUNDRED honor roll.
 *
 * A quiet thank-you to the first hundred people to sign in to SettlementForge. It renders
 * ONLY the server's roll (migration 230, first_hundred_roll, read through
 * src/lib/firstHundredRoll.js): the holders who chose to be shown, by their public name and
 * image, in order of joining, and the count of places held (HUNDRED 1, the owner's order of
 * 2026-12-21). With no one shown it shows the "still being written" state, where the
 * invitation is the content; if the read fails it says so and draws neither roll nor count.
 * It has NO mechanics: nothing here grants anything.
 *
 * DISTINCT FROM /founders. That page is THE FOUNDERS' HALL — thirty numbered chairs,
 * all by invitation and none ever sold, each bound to one founder permanently
 * (docs/DESIGN_FOUNDERS_HALL.md §1/§4; the "paid, transferable license" this note used
 * to describe was the superseded design). This page is an unpriced acknowledgment of
 * early members, and the two rolls are INDEPENDENT (§8) — a person may be on either,
 * both, or neither. A short line links between them so no one mistakes one for the other.
 *
 * ZERO EAGER. Lazy route (AppViews registers it via lazy()); the roll's read is imported here,
 * and the grammar's stylesheets too, so they arrive with this page's chunk. Nothing here
 * touches the first-paint graph.
 *
 * COMPOSED IN THE SITE GRAMMAR (`src/styles/siteGrammar.css`, under `.sg`) on the ground
 * called the wash (`src/styles/siteWash.css`; the view is listed in `VIEW_GROUNDS` with its
 * outline, `first-hundred`): the painting stays its ground and the text stands on the paper
 * the wash clears (the site roadmap's 4.I3, take out 2). The reading sheet; the grammar's
 * head; the dedication as prose; each section under the grammar's rule. Where the roll lists
 * names, the grammar's ruled list under its count line; where it is still being written, that
 * line as the notice, its one way onward the page's one gold action (the shared Button, as it
 * is). No box, no stripe, no ornament. Held by tests/design/firstHundredGrammar.test.jsx.
 *
 * @param {{ onNavigate?: (view: string, opts?: object) => void }} props
 */
import '../../styles/siteGrammar.css';
import '../../styles/siteWash.css';
import '../../styles/wash/wash-first-hundred.css';
import { useEffect, useState } from 'react';
import Button from '../primitives/Button.jsx';
import PublicAvatar from '../primitives/PublicAvatar.jsx';
import { viewToPath } from '../../lib/routes.js';
import { useStore } from '../../store/index.js';
import { readFirstHundredRoll } from '../../lib/firstHundredRoll.js';
import { FIRST_HUNDRED_CAP, firstHundredRemaining } from '../../config/firstHundred.js';

/** One row of the ruled list: the public name, and the image beside it (the standard rung, the letter circle when none). */
function Honoree({ honoree }) {
  return (
    <li>
      <div>
        <div>{honoree.name}</div>
      </div>
      <PublicAvatar identity={honoree.identity} rung="standard" />
    </li>
  );
}

export default function FirstHundredPage({ onNavigate }) {
  // Signed in or not, and the sign-in opened as the top bar opens it (App.jsx: setAuthModalOpen(true)).
  const signedIn = useStore((s) => s.auth?.tier) !== 'anon';
  const setAuthModalOpen = useStore((s) => s.setAuthModalOpen);
  // undefined while the read is out; null when it failed; else the server's roll.
  const [roll, setRoll] = useState(/** @type {import('../../lib/firstHundredRoll.js').FirstHundredRoll | null | undefined} */ (undefined));
  useEffect(() => {
    let alive = true;
    readFirstHundredRoll().then((r) => { if (alive) setRoll(r); });
    return () => { alive = false; };
  }, []);

  const honorees = roll ? roll.shown : [];
  const remaining = roll ? firstHundredRemaining(roll.taken) : 0;

  return (
    <div className="sg">
      <div className="sg-sheet sg-sheet--reading">
        <div className="sg-head">
          <h1>The First Hundred</h1>
        </div>

        {/* The dedication. Plain register, no sell. Gratitude, not a leaderboard. */}
        <div className="sg-prose">
          <p>
            A place here is a thank-you to the first hundred people to sign in to SettlementForge.
            It grants no chair and no licence. When the roll is full, it closes.
          </p>
          <p>
            The founder chairs are separate:{' '}
            <a
              href={viewToPath('founders')}
              onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate('founders'); } }}
            >
              the Founders&rsquo; Hall
            </a>
            .
          </p>
        </div>

        <hr className="sg-rule" />
        {roll === null ? (
          <div className="sg-notice sg-prose">
            <p>The roll did not load.</p>
          </div>
        ) : roll === undefined ? null : honorees.length > 0 ? (
          <>
            <div aria-live="polite" className="sg-roll-group">
              {`${honorees.length} of ${FIRST_HUNDRED_CAP} named`}
            </div>
            <ul className="sg-roll">
              {honorees.map((h, i) => <Honoree key={`${h.name}-${i}`} honoree={h} />)}
            </ul>
          </>
        ) : (
          // The empty state: the invitation IS the content. No fake names, ever. One state,
          // one way onward: the notice, whose closing hairline stands for the rule after it.
          <div className="sg-notice sg-prose">
            <p>No one is named yet.</p>
            <div className="sg-actions">
              {signedIn ? (
                <Button variant="primary" size="lg" onClick={() => onNavigate && onNavigate('generate')}>
                  Forge your first settlement
                </Button>
              ) : (
                <Button variant="primary" size="lg" onClick={() => setAuthModalOpen(true)}>
                  Sign in
                </Button>
              )}
            </div>
          </div>
        )}

        <hr className="sg-rule" />
        <div className="sg-prose">
          <p>
            Names and images appear only when a member chooses to be shown, by their public name,
            never by their account.{roll && <> Places remaining: {remaining}.</>}
          </p>
        </div>
      </div>
    </div>
  );
}
