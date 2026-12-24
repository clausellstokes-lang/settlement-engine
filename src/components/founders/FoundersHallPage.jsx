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
 *   list      — the roll as the grammar's ruled list, one row a held chair, so the
 *               facts are plain text in reading order (it replaced the folded table,
 *               which repeated it: the chair's ruling, SITE-PAGE FOUNDERS 2).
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
import '../../styles/siteWash.css';
import '../../styles/wash/wash-first-hundred.css';
import '../../styles/foundersHall.css';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useStore } from '../../store/index.js';
import ChairPlate from './ChairPlate.jsx';
import ChairDrawer from './ChairDrawer.jsx';
import HallCovenant from './HallCovenant.jsx';
import RequestChairLetter from './RequestChairLetter.jsx';
import {
  HALL_CHAIR_COUNT, buildHallRoll, hallCount, showsRequestControl,
} from '../../lib/foundersHall.js';
import { viewToPath } from '../../lib/routes.js';
import { firstHundredShown } from '../../lib/launchGate.js';
import { fetchFounderSeatsTaken } from '../../lib/founderSeats.js';
import HouseDevice from '../brand/HouseDevice.jsx';

/** The glance line. Held and open come from ONE count object — they cannot drift. */
function HallCounter({ count }) {
  return (
    <div aria-live="polite" className="sg-roll-group">
      {`${count.held} of ${count.total} chairs held`}
    </div>
  );
}

export default function FoundersHallPage({ onNavigate }) {
  const auth = useStore((s) => s.auth);
  const isFounder = useStore((s) => s.isFounder?.() ?? false);
  // null until the server answers (RULED-4 HC4): with no answer the Hall cannot know
  // how many chairs are held, so it prints no count and no empty line.
  const [chairs, setChairs] = useState(null);
  // every chair held, as Pricing counts them: the roll names only the founders who chose to be shown
  const [taken, setTaken] = useState(/** @type {number|null} */ (null));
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
    fetchFounderSeatsTaken().then((n) => { if (!cancelled) setTaken(n); });
    return () => { cancelled = true; };
  }, []);

  const roll = useMemo(() => buildHallRoll(chairs ?? []), [chairs]);
  const count = useMemo(() => hallCount(roll, taken), [roll, taken]);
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
            <h1>The Founders&rsquo; Hall</h1>
          </div>

          {taken !== null && <HallCounter count={count} />}

          {/* THE ROLL — held chairs only. Zero unfilled slots reach the DOM. */}
          {roll.length > 0 ? (
            <ul className="sg-roll">
              {roll.map((chair) => (
                <ChairPlate key={chair.chair} chair={chair} onOpen={setOpenChair} />
              ))}
            </ul>
          ) : null}

          {/* MONEY $2 (POP-UPS 9): a plate pressed unfolds its words here, under the roll, in the page's flow. */}
          <ChairDrawer chair={openChair} onClose={() => setOpenChair(null)} />


          <hr className="sg-rule" />
          <HallCovenant />

          {/* THE PRESENCE LAW (§5b): at thirty held the Request control is ABSENT —
              not disabled — and the completed truth stands in its place. Both arms
              derive from the SAME count the glance line renders. */}
          {!letterboxOpen ? (
            <>
              <hr className="sg-rule" />
              <div className="sg-prose">
                <p>The Hall is full: all {HALL_CHAIR_COUNT} chairs are held.</p>
              </div>
            </>
          ) : isFounder ? null : ( // a founder holds a chair already: nothing is asked of them (NEW WORDS 2, row 26)
            <>
              <hr className="sg-rule" />
              <RequestChairLetter auth={auth} onSubmit={submitLetter} onLoadStanding={loadStanding} />
            </>
          )}

          {/* THE RETURN LEG (2026-09-18). /first-hundred already said "the founder
              chairs are a separate thing, with their own page" and linked HERE; the
              Hall said nothing back, so the honor roll had no inbound link anywhere
              outside lib/routes.js. The two rolls are INDEPENDENT (§8), and the line
              says so rather than implying a ladder from one to the other. */}
          {firstHundredShown() && (
            <>
              <hr className="sg-rule" />
              <div className="sg-prose">
                <p>
                  <a
                    href={viewToPath('first-hundred')}
                    onClick={(e) => { if (onNavigate) { e.preventDefault(); onNavigate('first-hundred'); } }}
                  >
                    The First Hundred
                  </a>{' '}
                  is a separate roll, for the first hundred people to sign in.
                </p>
              </div>
            </>
          )}
        </div>
      </div>

    </>
  );
}
