/**
 * domain/display/governmentHead.js: THE HEAD OF THE POWER PAGE, READ ONCE FOR EVERY PRINT (the governments, ONE 9).
 *
 * "Government", "The seat", "Ruler" and the line that says why, from the record's own seat, for the PDF, the Foundry
 * module and the exports. Null for a record that holds no `powerStructure.seat`: that record prints as it did.
 *
 * The government's name takes its capitals here (`printedGovernmentName`) and the record is not rewritten. Another
 * reader's print hands in the SERVED record, on which the reader's face is laid, and `audience: 'reader'`.
 *
 * Pure.
 */
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { rulingChainOf } from '../dossier/powerStrata.js';
import { governmentNameOf, rulerTitleOf, seatPowerOf, wayOf } from '../seat/governmentRecord.js';
import { whyLineOf } from '../seat/whyThisGovernment.js';

/**
 * @typedef {object} GovernmentHead
 * @property {string} government the government's name, in capitals; '' where the record holds none
 * @property {string} seat the power that holds the seat
 * @property {string} ruler "Mira Vane, Wizard Queen"; the line of an empty seat where nobody holds it; '' where nothing is known
 * @property {string} desc how this government rules, in its own words
 * @property {string} why the line that says why; '' where none is owed
 */

/** Under a crown, an office or a steward ONE person rules, and wears the seat's title. */
const ONE_RULER = Object.freeze(['crown', 'office', 'steward']);

/**
 * @param {any} settlement @param {{ audience?: 'owner'|'reader' }} [options] @returns {GovernmentHead|null}
 */
export function governmentHeadOf(settlement, { audience = 'owner' } = {}) {
  const held = settlement?.powerStructure?.seat;
  if (!held || typeof held !== 'object') return null;
  const chain = rulingChainOf(settlement, { audience });
  const person = chain.npc?.name || '';
  const way = wayOf(settlement);
  const title = rulerTitleOf(settlement);
  const worn = title && (!way || ONE_RULER.includes(way) || held.crisis?.government?.title) ? title : chain.npc?.role || '';
  const governs = held.crisis?.government ?? held;
  return {
    government: String(printedGovernmentName(governmentNameOf(settlement)) || ''),
    seat: seatPowerOf(settlement),
    ruler: person ? [person, worn].filter(Boolean).join(', ') : chain.absence?.line || '',
    desc: typeof governs.desc === 'string' ? governs.desc : '',
    why: whyLineOf(settlement, { audience }) || '',
  };
}
