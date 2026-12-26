/**
 * domain/dossier/seatHead.js: THE HEAD OF THE POWER PAGE, READ ONCE (GOVERNMENT ONE 6; the owner's words of 2026-12-22: "in the
 * 'ruling power' at the top, replace it with government. The power remains the name of the power").
 *
 *   Government   how the power in the seat rules, by name; a crisis's while a crisis rules; its line, where the record holds one
 *   The seat     the power that holds it, with its strength
 *   Ruler        the person: under a crown, an office, a steward or a regent the title is the seat's own (`seat.title`), and never
 *                read out of the person's card; under a council or an assembly the person's own work stands beside its first member's title
 *
 * A record that names its seat (`powerStructure.seat`) is read by `seat/governmentRecord.js`. A record that does not (it came in by
 * no door that folds) is read as before: the governing row's name is its government, and the power is named only where it is known apart.
 *
 * ON A READER'S PAGE a seat held by a veiled power is told by its plain face, read off the reader's face of the whole record
 * (seat/readerFace.js) as a shared copy of it is, with no power, no line and no reason.
 * Pure: no roll, no clock, no write.
 * @enforced-by tests/domain/dossier/seatHead.test.js
 */
import { governingFactionOf } from '../rulingPower.js';
import { isVeiledPower } from '../people/cardVeil.js';
import { nobodyGoverns } from '../people/seatKeeper.js';
import { governmentNameOf, seatPowerOf } from '../seat/governmentRecord.js';
import { readerFaceOf } from '../seat/readerFace.js';
import { rulerNameBeside, rulerWordsOf } from '../seat/rulerTitleShown.js';
import { printedGovernmentName } from '../../data/governmentGrid.js';
import { curbLineOf } from '../seat/crisisCurb.js';
import { whyLineOf } from '../seat/whyThisGovernment.js';
import { governingModifierWordsOf } from '../display/governingModifierWords.js';
import { powerDescShownOf, rulingChainOf } from './powerStrata.js';

/**
 * @typedef {Object} SeatHead
 * @property {string} government                                      '' where the record names none
 * @property {string} modifier                                        in plain words, '' where nothing bears one out
 * @property {string} line                                            the government's own line, '' where the record holds none
 * @property {{ name: string, strength: string } | null} seat         null where the power is not known apart
 * @property {{ name: string, title: string } | null} ruler
 * @property {string} absence                                         what stands in the ruler's place where nobody is named
 * @property {string} why                                             '' until the line stands, and once the seat has changed
 */

/** @param {unknown} v @returns {string} */
const text = (v) => (typeof v === 'string' ? v.trim() : '');

/** The occupiers' government is told as an officer's own; where a person of the place stands first of them, they rule through that person. */
const BY_AN_OFFICER = Object.freeze(/** @type {const} */ ([
  ['An officer of the occupying force governs, and the old laws stand only where the occupiers allow them.', 'The occupiers rule through someone from here, and the old laws stand only where they allow them.'],
  ['An officer of the occupying force gives the orders, and the old ways last only where the occupiers allow them.', 'The occupiers give their orders through someone from here, and the old ways last only where they allow them.'],
]));
/** @param {any} settlement @param {unknown} desc @returns {unknown} */
function occupiersLineShown(settlement, desc) {
  const row = BY_AN_OFFICER.find(([line]) => typeof desc === 'string' && desc.startsWith(line));
  if (!row) return desc;
  const power = seatPowerOf(settlement);
  const first = (Array.isArray(settlement?.npcs) ? settlement.npcs : []).find((/** @type {any} */ n) => (Array.isArray(n?.memberships) ? n.memberships : []).some((/** @type {any} */ m) => m?.power === power && m.rank === 1));
  return first?.institution?.kind === 'house' ? String(desc).replace(row[0], row[1]) : desc; // whoever the crisis brought keeps no institution of the place
}

/**
 * THE GOVERNMENT'S OWN LINE AS IT IS PRINTED, one reader for the page, the book, the journal and the exports (`display/governmentHead.js`): '' where the record holds none, and where the
 * way of one person (an office, a crown, a steward) would be told while nobody holds the seat and no government of the crisis stands in.
 * @param {any} settlement @returns {string}
 */
export function governmentLineShown(settlement) {
  const seat = settlement?.powerStructure?.seat;
  if (!seat || typeof seat !== 'object' || (nobodyGoverns(settlement) && ['office', 'crown', 'steward'].includes(String(seat.way)))) return '';
  return text(powerDescShownOf(settlement, /** @type {any} */ (governingFactionOf(settlement)), occupiersLineShown(settlement, seat.crisis?.government?.desc || seat.desc)));
}

/**
 * @param {any} settlement @param {{ reader?: boolean }} [at] `reader`: a shared page, or the maker's preview of one
 * @returns {SeatHead | null} null where the record holds no power at all in the seat
 */
export function seatHeadOf(settlement, { reader = false } = {}) {
  const chain = rulingChainOf(settlement);
  if (!chain.power && !chain.faction) return null;
  const seat = settlement?.powerStructure?.seat && typeof settlement.powerStructure.seat === 'object' ? settlement.powerStructure.seat : null;
  const row = /** @type {any} */ (governingFactionOf(settlement));
  if (reader && !!row && isVeiledPower(row)) {
    const face = readerFaceOf(settlement);
    const head = face === settlement ? null : seatHeadOf(face, { reader });
    return head && { ...head, modifier: '', line: '', seat: null, why: '' };
  }
  const person = chain.npc ? { name: chain.npc.name, title: chain.npc.role || '', shown: rulerNameBeside(settlement, chain.npc.name) } : null;
  const absence = person ? '' : text(chain.absence?.line);
  const raw = governmentNameOf(settlement);
  if (!seat) {
    // the power apart from the form: the holder read beside it, or the row itself where the government goes by another name
    const apart = chain.faction && chain.faction.name !== raw ? chain.faction : null;
    return {
      government: text(printedGovernmentName(raw)), modifier: governingModifierWordsOf(settlement), line: '',
      seat: apart ? { name: apart.name, strength: apart.powerLabel || '' } : null, ruler: person ? { name: person.name, title: person.title } : null, absence, why: '',
    };
  }
  return {
    government: text(printedGovernmentName(raw)),
    modifier: governingModifierWordsOf(settlement),
    line: governmentLineShown(settlement),
    seat: { name: seatPowerOf(settlement), strength: text(row?.powerLabel) },
    ruler: person ? { name: person.shown, title: rulerWordsOf(settlement, person.name) || person.title } : null,
    absence,
    why: [text(whyLineOf(settlement, { audience: reader ? 'reader' : 'owner' })), reader ? '' : curbLineOf(settlement)].filter(Boolean).join(' '),
  };
}
