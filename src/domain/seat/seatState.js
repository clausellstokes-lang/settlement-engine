/**
 * domain/seat/seatState.js: THE STATE OF THE SEAT, READ ONCE (SLIPS POWER, 2026-12-25).
 *
 * Two lines of one page said that a rival was stronger than the ruler and that none was, because one read the printed shares and
 * the other the word of each share's band ("Significant" beside "Significant"). Every line that says how the seat stands beside
 * the other powers reads this: the line that says why, the lines on the rule and the succession, the ruler's own card.
 *
 *   sharesOf(record)     the seat's figure and the others', strongest first, each as the page prints it: a crisis's part is in the ruler's
 *                        printed figure. Blocs and movements lean on a power and are not counted, but for one that outweighs the ruler:
 *                        the page prints that too, and nobody can be said to be strongest beside it
 *   seatStateOf(record)  how it rules (`way`, `kind`), whether another power stands above it (`behind`), beside it (`level`) or
 *                        none does (`ahead`), whether any row of the page has a larger figure (`outweighed`), whether a power is at odds with it (`bargains`) or takes no orders of it (`defied`),
 *                        whether people argue over who leads next (`successionOpen`) or question the rule at all (`questioned`), whether
 *                        crime or bribery is a trouble of today (`crooked`), and whether its rule is told as stable
 *
 * Pure: no roll, no clock, no write. Total over any input.
 * @enforced-by tests/domain/seat/seatState.test.js
 */

/** @typedef {{ faction?: string, name?: string, power?: number, isGoverning?: boolean, of?: string, hidden?: boolean }} PowerRow */
/** @typedef {{ way: string, kind: string, standing: 'ahead' | 'level' | 'behind' | null, outweighed: boolean, bargains: boolean, defied: boolean, successionOpen: boolean, questioned: boolean, crooked: boolean, stable: boolean }} SeatState */

/** @param {unknown} v @returns {any[]} */
const listOf = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const nameOf = (/** @type {PowerRow} */ r) => String(r.faction ?? r.name ?? '').trim();

/**
 * The powers and their printed shares: the seat's own, and the others, strongest first. A bloc or a movement leans on a power and is
 * counted only where its figure is larger than the ruler's; one that is kept hidden never is. `held` is the stored seat itself.
 * @param {any} s @returns {{ held: any, seat: { name: string, share: number }|null, others: Array<{ name: string, share: number, leans?: boolean }> }}
 */
export function sharesOf(s) {
  const rows = /** @type {PowerRow[]} */ (Array.isArray(s?.powerStructure?.factions) ? s.powerStructure.factions : []);
  const row = rows.find((r) => r?.isGoverning);
  const share = Number(row?.power) || 0;
  return {
    held: s?.powerStructure?.seat,
    seat: row && nameOf(row) ? { name: nameOf(row), share } : null,
    others: rows.filter((r) => r && !r.isGoverning && nameOf(r) && (!r.of || (r.hidden !== true && typeof row?.power === 'number' && Number(r.power) > share)))
      .map((r) => ({ name: nameOf(r), share: Number(r.power) || 0, ...(r.of ? { leans: true } : {}) }))
      .sort((a, b) => b.share - a.share || (a.name < b.name ? -1 : 1)),
  };
}

/** Is one of these kinds among the troubles of today? @param {any} s @param {ReadonlyArray<string>} kinds */
const liveTension = (s, kinds) => listOf(s?.history?.currentTensions).some((t) => kinds.includes(String(t.type)));
/** Do the live tensions hold a quarrel over who leads next? @param {any} s */
export const successionArgued = (s) => liveTension(s, ['succession_crisis']);
/** The live tensions in which people question who rules: the heir, the right, the hold, a rising. */
const QUESTIONS_THE_RULE = Object.freeze(['succession_crisis', 'legitimacy_crisis', 'leadership_vacuum', 'popular_uprising']);
/** The live tensions beside which nobody says that crime has little hold and officials take no bribe. */
const CROOKED = Object.freeze(['crime_wave', 'corruption_scandal']);

/** @param {any} s @returns {SeatState} */
export function seatStateOf(s) {
  const { held, seat, others } = sharesOf(s);
  const ps = s?.powerStructure;
  const figured = listOf(ps?.factions).some((r) => r.isGoverning && typeof r.power === 'number');
  const top = others[0]?.share ?? 0;
  const most = Math.max(0, ...listOf(ps?.factions).filter((r) => !r.isGoverning).map((r) => Number(r.power) || 0));
  const ties = seat ? listOf(ps?.factionRelationships).filter((t) => Array.isArray(t.pair) && t.pair.includes(seat.name)) : [];
  return {
    way: String(held?.crisis?.government?.way ?? held?.way ?? ''),
    kind: String(held?.kind ?? ''),
    standing: !seat || !figured ? null : top > seat.share ? 'behind' : others.length && top === seat.share ? 'level' : 'ahead',
    outweighed: !!seat && figured && most > seat.share, // a group that leans on a power too (the New Faith): it is on the page with its figure
    // the criminals the hall leaves alone, or hunts, have not broken with it (`governanceAccount.js :: estrangedPowersOf`, one rule)
    bargains: ties.some((t) => t.type === 'tense' && t.captureState !== 'equilibrium'),
    defied: ties.some((t) => t.type === 'competitive' && t.captureState !== 'adversarial' && t.captureState !== 'none'),
    successionOpen: successionArgued(s),
    questioned: liveTension(s, QUESTIONS_THE_RULE),
    crooked: liveTension(s, CROOKED),
    stable: /^stable\b/i.test(String(stabilityShown(s) ?? '').trim()),
  };
}

/** How the seat is filled in ordinary times (`crown`, `office`, `steward`, `council`, `assembly`), whatever a crisis put in its place; '' where the record keeps none. @param {any} s @returns {string} */
export const seatWayOf = (s) => String(s?.powerStructure?.seat?.way ?? '');

/** The crises in which orders go unheeded: their own pages say so. */
const ORDERS_UNHEEDED = Object.freeze(['politically_fractured', 'insurgency', 'succession_void', 'slave_revolt']);
/**
 * Do people do as whoever governs says (R1 CRISIS, class 4)? Not where a power takes no orders from the seat, where a crisis of orders unheeded is
 * in force, or where the ruler's right to rule is at its lowest. A line that says "obeyed" or "controls" asks this.
 * @param {any} s @returns {boolean}
 */
export function obeyedHere(s) {
  if (seatStateOf(s).defied) return false;
  if ([s?.stress].flat().some((/** @type {any} */ e) => ORDERS_UNHEEDED.includes(String(e?.type)))) return false;
  return s?.powerStructure?.publicLegitimacy?.label !== 'Legitimacy Crisis';
}
import { stabilityShown } from '../display/stabilityWords.js'; // ROUND 2 (force): the word on order beside the badge as printed; at the end, so no cited line moves
