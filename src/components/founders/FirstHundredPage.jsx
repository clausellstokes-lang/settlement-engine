/**
 * founders/FirstHundredPage.jsx — /first-hundred. THE FIRST HUNDRED honor roll.
 *
 * A quiet thank-you to the first hundred people to make a home in SettlementForge. It
 * renders ONLY the committed, opted-in roll (src/config/firstHundred.js), which ships
 * empty. With no names it shows the dignified "still being written" state, where the
 * invitation is the content. It has NO mechanics: nothing here grants anything.
 *
 * DISTINCT FROM /founders. That page is THE FOUNDERS' HALL — thirty numbered chairs,
 * all by invitation and none ever sold, each bound to one founder permanently
 * (docs/DESIGN_FOUNDERS_HALL.md §1/§4; the "paid, transferable license" this note used
 * to describe was the superseded design). This page is an unpriced acknowledgment of
 * early members, and the two rolls are INDEPENDENT (§8) — a person may be on either,
 * both, or neither. A short line links between them so no one mistakes one for the other.
 *
 * ZERO EAGER. Lazy route (AppViews registers it via lazy()); the roll is a pure config
 * import, and the grammar's stylesheets are imported here, so they arrive with this page's
 * chunk. Nothing here touches the first-paint graph.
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
import Button from '../primitives/Button.jsx';
import { viewToPath } from '../../lib/routes.js';
import {
  FIRST_HUNDRED, FIRST_HUNDRED_CAP, listedHonorees, firstHundredRemaining,
} from '../../config/firstHundred.js';

/** One row of the ruled list: the name (and its note, when one was given), and the year it began. */
function Honoree({ honoree }) {
  return (
    <li>
      <div>
        <div>{honoree.name}</div>
        {honoree.note && <div>{honoree.note}</div>}
      </div>
      {honoree.since && <span className="sg-num">Since {honoree.since}</span>}
    </li>
  );
}

export default function FirstHundredPage({ onNavigate }) {
  const honorees = listedHonorees(FIRST_HUNDRED);
  const remaining = firstHundredRemaining(FIRST_HUNDRED);

  return (
    <div className="sg">
      <div className="sg-sheet sg-sheet--reading">
        <div className="sg-head">
          <div className="sg-kicker">The First Hundred</div>
          <h1>The First Hundred</h1>
          <p className="sg-deck">The earliest people to make a home here, while the world was still being built.</p>
        </div>

        {/* The dedication. Plain register, no sell. Gratitude, not a leaderboard. */}
        <div className="sg-prose">
          <p>Every world has people who believed in it before it was finished. These are ours.</p>
          <p>
            A place here is a thank-you, nothing more. It grants no seat and no license. Names
            appear only when a member chooses to be named. When the roll is full, it closes,
            and the first hundred stay the first hundred.
          </p>
          <p>
            The founder chairs are a separate thing, with their own page:{' '}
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
        {honorees.length > 0 ? (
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
            <p>This roll is still being written. The first {FIRST_HUNDRED_CAP} places are open.</p>
            <div className="sg-actions">
              <Button variant="primary" size="lg" onClick={() => onNavigate && onNavigate('generate')}>
                Forge your first settlement
              </Button>
            </div>
          </div>
        )}

        <hr className="sg-rule" />
        <div className="sg-prose">
          <p>
            A member is shown by the display name they chose, never by their account. The
            remaining places, quietly counted: {remaining}.
          </p>
        </div>
      </div>
    </div>
  );
}
