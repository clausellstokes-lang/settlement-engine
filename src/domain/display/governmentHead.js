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
import { churchLineShown } from './churchLinesElsewhere.js';
import { governmentOwnName, powerNameListed, withOwnName } from './powerOwnName.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { rulingChainOf } from '../dossier/powerStrata.js';
import { governmentNameOf, seatPowerOf } from '../seat/governmentRecord.js';
import { rulerNameBeside, rulerWordsOf } from '../seat/rulerTitleShown.js';
import { curbLineOf } from '../seat/crisisCurb.js';
import { whyLineOf } from '../seat/whyThisGovernment.js';

/**
 * @typedef {object} GovernmentHead
 * @property {string} government the government's name, in capitals; '' where the record holds none
 * @property {string} seat the power that holds the seat
 * @property {string} governmentListed the government's name, its own name behind it where its maker renamed it (`powerOwnName.js`)
 * @property {string} seatListed the power's, the same
 * @property {string} ruler "Mira Vane, Wizard Queen"; the line of an empty seat where nobody holds it; '' where nothing is known
 * @property {string} how how this government rules, in its own words
 * @property {string} why the line that says why; '' where none is owed
 */

/**
 * @param {any} settlement @param {{ audience?: 'owner'|'reader' }} [options] @returns {GovernmentHead|null}
 */
export function governmentHeadOf(settlement, { audience = 'owner' } = {}) {
  const held = settlement?.powerStructure?.seat;
  if (!held || typeof held !== 'object') return null;
  const chain = rulingChainOf(settlement, { audience });
  const person = chain.npc?.name || '';
  const worn = rulerWordsOf(settlement, person) || chain.npc?.role || ''; // the seat's title, a body's first member's among them (seat/rulerTitleShown.js)
  const governs = held.crisis?.government ?? held;
  return {
    government: String(printedGovernmentName(governmentNameOf(settlement)) || ''),
    seat: seatPowerOf(settlement),
    governmentListed: withOwnName(String(printedGovernmentName(governmentNameOf(settlement)) || ''), governmentOwnName(settlement)),
    seatListed: powerNameListed(settlement, seatPowerOf(settlement), { reader: audience === 'reader' }),
    ruler: person ? [rulerNameBeside(settlement, person), worn].filter(Boolean).join(', ') : chain.absence?.line || '',
    how: typeof governs.desc === 'string' ? String(churchLineShown(governs.desc, settlement)) : '',
    why: [whyLineOf(settlement, { audience }), audience === 'owner' ? curbLineOf(settlement) : ''].filter(Boolean).join(' '),
  };
}
