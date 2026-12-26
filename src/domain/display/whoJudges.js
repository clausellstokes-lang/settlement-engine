/**
 * domain/display/whoJudges.js: WHO SETTLES A QUARREL WHERE NO COURT SITS (ROUND 2, force, class 2, 2026-12-25;
 * docs/chair/2026-12-25/round-2/force.md). The Power page says that people bring their quarrels to the priest, that one respected person
 * settles the disputes, that the households meet and vote; the safety lines asked for a court house alone and said that quarrels go to
 * fists and knives. The seat is drawn after the safety profile, so the lines ask this one reader where they are printed.
 *
 * It reads the government's box in the grid (`data/governmentGrid.js`), whose own line says it; else the village reeve, whose house settles
 * disputes; else a card that says so of the one it stands on. Nobody judges from an empty seat, and a crisis's own council and an occupier's
 * officer judge by no line of theirs. A government in criminal hands is read as its open face is ("people still bring their disputes to
 * the same door"), so the answer tells a reader nothing the page withholds.
 *
 * Pure: no randomness, no clock, no write.
 * @enforced-by tests/domain/coherence/round2Force.test.js
 */
import { seatOfRecord } from '../seat/seatRead.js';
import { boxOfSeat } from '../seat/boxOfSeat.js';
import { liveInstitutions } from '../institutions/institutionRoster.js';
import { titleShownIn } from './churchLinesElsewhere.js';

/** @typedef {Readonly<{ who: string, many: boolean }>} Judge as a sentence names them, and whether the verb is plural */
/** @param {string} who @param {boolean} [many] @returns {Judge} */
const judge = (who, many = false) => Object.freeze({ who, many });

/** The box of the grid whose own line says that people take their quarrels there, or decide in common. @type {Readonly<Record<string, Judge>>} */
const BY_BOX = Object.freeze({
  'religion.small.office': judge('the priest'),
  'religion.small.council': judge('the priest'),
  'religion.small.assembly': judge('the assembly'),
  'religion.small.steward': judge('the steward'), // the temple that owns the land is elsewhere, and its steward keeps the place
  'religion.small.crown': judge('the lord'),
  'nobility.small.crown': judge('the lord'),
  'mages.small.office': judge('the warden'),
  'folk.small.council': judge('the elders', true),
  'folk.small.assembly': judge('the assembly'),
  'folk.town.assembly': judge('the assembly'),
  'folk.large.assembly': judge('the assembly'),
});
/** Where one box of the grid holds more than one government: by the grid's own word for the one who rules, and the same for a woman. @type {Readonly<Record<string, readonly [Judge, Judge?]>>} */
const BY_RULER = Object.freeze({
  Lord: Object.freeze(/** @type {const} */ ([judge('the lord'), judge('the lady')])),
  'Priest Lord': Object.freeze(/** @type {const} */ ([judge('the lord'), judge('the lady')])),
  Headman: Object.freeze(/** @type {const} */ ([judge('the headman'), judge('the headwoman')])),
  Overseer: Object.freeze(/** @type {const} */ ([judge('the overseer')])),
  'Speaker of the Households': Object.freeze(/** @type {const} */ ([judge('the heads of households', true)])),
});
/** The clergy rule, in a town or a city: people take their quarrels to those they take their prayers to (the Power desk's own line of a theocracy). */
const CLERGY = judge('the priests', true);

/** What a card says of the one it stands on. @type {ReadonlyArray<readonly [RegExp, Judge]>} */
const BY_CARD = Object.freeze([
  Object.freeze(/** @type {const} */ ([/where most quarrels end at its door/, judge('whoever holds the seat')])),
  Object.freeze(/** @type {const} */ ([/where people now bring disputes that the seat used to settle|which more and more people ask to judge/, CLERGY])),
]);

/** @param {any} record @returns {Judge | null} */
function seatJudgeOf(record) {
  const seat = /** @type {any} */ (seatOfRecord(record));
  if (!seat || seat.vacant === true || seat.crisis?.government) return null;
  const box = boxOfSeat(seat);
  const [power, ...rest] = String(seat.box ?? box?.key ?? '').split('.');
  if (power === 'religion' && rest[0] !== 'small') return CLERGY;
  const open = power === 'crime' ? 'folk' : power;
  const named = open === 'folk' && rest[1] === 'office' && rest[0] === 'small' ? judge('the one who leads here') : null;
  const at = BY_BOX[`${open}.${rest.join('.')}`] ?? named;
  const [one, woman] = (box && BY_RULER[String(box.ruler)]) || [];
  return at ? (seat.sex === 'female' && woman) || one || at : null;
}

/**
 * Who settles a quarrel here by the word of the government, a house or a card, where no court is asked for; null where nobody is said to.
 * @param {any} record a settlement as a page is handed it @returns {Judge | null}
 */
export function quarrelJudgeOf(record) {
  const bySeat = seatJudgeOf(record);
  if (bySeat) return bySeat;
  if (liveInstitutions(record).some((i) => /** @type {{ name?: unknown } | null} */ (i)?.name === 'Village reeve')) return judge(String(titleShownIn('the reeve', record) || 'the reeve'));
  if (seatOfRecord(record)?.vacant === true) return null;
  const cards = (Array.isArray(record?.npcs) ? record.npcs : []).filter((/** @type {any} */ n) => n && !n.ousted).map((/** @type {any} */ n) => String(n.structuralPosition ?? ''));
  return BY_CARD.find(([re]) => cards.some((/** @type {string} */ c) => re.test(c)))?.[1] ?? null;
}
