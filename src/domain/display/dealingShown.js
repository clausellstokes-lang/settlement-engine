/**
 * domain/display/dealingShown.js: A PERSON'S "HOW THEY DEAL" AS EVERY PAGE AND THE PRINT SAY IT.
 *
 * The line is drawn at the forging and stored. A line that lives on people coming in ("Takes the toll and lifts the gate")
 * is false while a siege stands; the forge deals its twin then, but a siege laid by hand on a calm place finds the calm line
 * stored. So the twin is READ while the siege stands, and nothing stored moves: the siege lifted, the line is what it was.
 * A line a maker chose or typed prints as it stands. Pure.
 *
 * @enforced-by tests/domain/display/dealingShown.test.js
 */
import { DEALING_TWINS } from '../../data/people/dealingTwins.js';
import { crisisOf } from '../facts/crisisKind.js';
import { isChosen } from '../people/chosenLines.js';
import { fnv1a32 } from '../../kernel/proseHash.js';

const SIEGE = 'under_siege';

/** @param {any} npc @param {any} settlement the settlement the page prints @returns {string} */
export function dealingShown(npc, settlement) {
  const said = typeof npc?.presentation?.behaviour === 'string' ? npc.presentation.behaviour.trim() : '';
  const look = npc?.presentation?.impression;
  const twin = typeof look === 'string' && Object.hasOwn(DEALING_TWINS, look) ? DEALING_TWINS[look] : null;
  if (!twin || isChosen(npc, 'presentation.behaviour') || twin.own !== fnv1a32(said) || !twin.excludes?.includes(`crisis: ${SIEGE}`)) return said;
  return crisisOf(settlement).has(SIEGE) ? twin.behaviour : said;
}
