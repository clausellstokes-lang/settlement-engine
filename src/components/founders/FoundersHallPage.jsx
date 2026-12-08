/**
 * founders/FoundersHallPage.jsx — THE FOUNDERS' HALL (/founders).
 *
 * Thirty numbered chairs, I–XXX, ALL BY INVITATION and NONE EVER SOLD
 * (docs/DESIGN_FOUNDERS_HALL.md). Not a modal, not a section: a place. This file
 * is the place's composition; every rule it obeys lives in lib/foundersHall.js
 * so the ceremony and the truth can never drift.
 *
 * WHAT REPLACED WHAT. This surface supersedes the seat-LINEAGE page (the $99
 * transferable-seat design of the Founder lane brief). Three things died with
 * that design and none of them may come back:
 *   • the purchase path — a chair is granted, never bought (§1);
 *   • the transfer/lineage rows — a chair is bound to one founder permanently (§2);
 *   • the vacant pedestals — the roll renders HELD CHAIRS ONLY, so a hall of three
 *     is a hall of three, never a hall of twenty-seven vacancies (§2 display law).
 *
 * THE LADDER HOLDS EVEN HERE (§2b):
 *   glance    — how many chairs are held, of thirty;
 *   sentence  — any plate, read aloud (each plate's accessible name is the sentence);
 *   table     — the roll as a real table beneath the ceremony, so the Hall is never
 *               the only path to the facts.
 *
 * COMPOSED IN THE SITE GRAMMAR (SITE-PAGE FOUNDERS 2; the seventeenth chair's ruling on the Hall,
 * recorded in docs/chair/2026-12-08/seventeenth/site-pages/founders/STATE.md). The dark slab went: the
 * Hall keeps its FULL painting (it takes no wash) and its words stand on one reading sheet of flat
 * paper of its own over it (`.sg.sg-hall`, src/styles/foundersHall.css). The grammar's head under the
 * house seal; under the counter line, the held chairs as the grammar's ruled list, one row a chair,
 * each row the control that opens the drawer; the covenant's three sentences as numbered clauses; each
 * section under the grammar's rule. The drawer is the dialog it was. Held by
 * tests/design/foundersHallGrammar.test.jsx.
 *
 * FAIL-CLOSED + ZERO EAGER. The chair projection is undeployed (its schema is
 * owner-gated, §8), so today this renders the dignified pre-launch Hall: the
 * covenant, an honest counter, and the letterbox. The route is lazy and every
 * backend module is dynamically imported on mount.
 *
 * @param {{ onNavigate?: (view: string) => void }} props
 */
import '../../styles/siteGrammar.css';
import '../../styles/foundersHall.css';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useStore } from '../../store/index.js';
import ChairPlate from './ChairPlate.jsx';
import ChairDrawer from './ChairDrawer.jsx';
import HallCovenant from './HallCovenant.jsx';
import RequestChairLetter from './RequestChairLetter.jsx';
import {
  HALL_CHAIR_COUNT, buildHallRoll, hallCount, showsRequestControl,
  chairNumeral, seatedLabel,
} from '../../lib/foundersHall.js';
import { viewToPath } from '../../lib/routes.js';
import HouseDevice from '../brand/HouseDevice.jsx';
import { EMPTY_VALUE } from '../theme.js';

/** The glance line. Held and open come from ONE count object — they cannot drift. */
function HallCounter({ count }) {
  return (
    <div aria-live="polite" className="sg-roll-group">
      {count.held === 0
        ? `${count.total} chairs stand ready`
        : `${count.held} of ${count.total} chairs held`}
    </div>
  );
}

/** The table rung of the ladder — folded away, but always reachable. */
function HallTable({ roll }) {
  if (roll.length === 0) return null;
  return (
    <details className="sg-prose">
      <summary>The roll, as a table</summary>
      <div className="sg-table-wrap">
        <table className="sg-table">
          <caption>Every held chair, in the order the Hall shows them.</caption>
          <thead>
            <tr>
              <th scope="col">Chair</th>
              <th scope="col">Founder</th>
              <th scope="col">Seated</th>
            </tr>
          </thead>
          <tbody>
            {roll.map((c) => (
              <tr key={c.chair}>
                <th scope="row">{chairNumeral(c.chair)}</th>
                <td>{c.displayName || 'Held'}</td>
                <td>{seatedLabel(c.seatedAt) || EMPTY_VALUE}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default function FoundersHallPage({ onNavigate }) {
  const auth = useStore((s) => s.auth);
  // null until the server answers (RULED-4 HC4): with no answer the Hall cannot know
  // how many chairs are held, so it prints no count and no empty line.
  const [chairs, setChairs] = useState(null);
  const [openChair, setOpenChair] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { fetchFounderChairs } = await import('../../lib/foundersHall.js');
        const live = await fetchFounderChairs();
        if (!cancelled) setChairs(live);
      } catch {
        /* fail-closed: the pre-launch Hall is a complete Hall */
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const answered = Array.isArray(chairs);
  const roll = useMemo(() => buildHallRoll(chairs ?? []), [chairs]);
  const count = useMemo(() => hallCount(roll), [roll]);
  const letterboxOpen = showsRequestControl(count);

  // The letterbox's backend seam is imported lazily at the moment it is used, so
  // a visitor who never writes a letter never fetches its module.
  const loadStanding = useCallback(async (userId) => {
    const { fetchChairRequestStanding } = await import('../../lib/founderChairRequest.js');
    return fetchChairRequestStanding(userId);
  }, []);
  const submitLetter = useCallback(async (letter) => {
    const { submitChairRequest } = await import('../../lib/founderChairRequest.js');
    return submitChairRequest(letter);
  }, []);

  return (
    <>
      <div className="sg sg-hall">
        <div className="sg-sheet sg-sheet--reading">
          <div className="sg-head">
            {/* The house seal at the head of the roll — the same painted wax the tab
                icon and the dossier cover carry (ODQ §934.17). Decorative: the title
                under it already names the Hall, so it takes alt=''. */}
            <HouseDevice size={44} alt="" />
            <div className="sg-kicker">By invitation, I&ndash;XXX</div>
            <h1>The Founders&rsquo; Hall</h1>
            <p className="sg-deck">
              Thirty chairs, given to the people who carried SettlementForge before it
              could carry itself.
            </p>
          </div>

          {answered && <HallCounter count={count} />}

          {/* THE ROLL — held chairs only. Zero unfilled slots reach the DOM. */}
          {roll.length > 0 ? (
            <ul className="sg-roll">
              {roll.map((chair) => (
                <ChairPlate key={chair.chair} chair={chair} onOpen={setOpenChair} />
              ))}
            </ul>
          ) : answered ? (
            <div className="sg-prose"><p>No chair has been taken yet.</p></div>
          ) : null}

          <HallTable roll={roll} />

          <hr className="sg-rule" />
          <HallCovenant />

          {/* THE PRESENCE LAW (§5b): at thirty held the Request control is ABSENT —
              not disabled — and the completed truth stands in its place. Both arms
              derive from the SAME count the glance line renders. */}
          <hr className="sg-rule" />
          {letterboxOpen ? (
            <RequestChairLetter auth={auth} onSubmit={submitLetter} onLoadStanding={loadStanding} />
          ) : (
            <div className="sg-prose">
              <p>The Hall is full: {HALL_CHAIR_COUNT} chairs, {HALL_CHAIR_COUNT} names.</p>
            </div>
          )}

          {/* THE RETURN LEG (2026-09-18). /first-hundred already said "the founder
              chairs are a separate thing, with their own page" and linked HERE; the
              Hall said nothing back, so the honor roll had no inbound link anywhere
              outside lib/routes.js. The two rolls are INDEPENDENT (§8), and the line
              says so rather than implying a ladder from one to the other. */}
          <hr className="sg-rule" />
          <div className="sg-prose">
            <p>
              The First Hundred is a different roll, and an open one: an unpriced
              thank-you to the first hundred people to make a home here.{' '}
              <a
                href={viewToPath('first-hundred')}
                onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate('first-hundred'); } }}
              >
                Read the roll
              </a>.
            </p>
          </div>
        </div>
      </div>

      <ChairDrawer chair={openChair} onClose={() => setOpenChair(null)} />
    </>
  );
}
