/**
 * domain/editKit/ready/powerTie.js: A TIE BETWEEN TWO POWERS (QUILLS 2, the ready lines): the lines of the tie's own kind
 * (data/readyLines/powerTies.js), its two powers named as the forge names them (factionDynamics.js: the article, the number, the
 * possessive). Who governs is read off the roster, so a line with a top and a bottom is never turned round; a row between a form and the
 * power that holds it (`seatHolderApartOf`) has the forge's other lines for that, and no others are true of it. Where the pair has a
 * quarrel that the standing note tells of (`withConflictRelations`), every pick ends on it.
 */
import { POWER_TIE_LINES } from '../../../data/readyLines/powerTies.js';
import { bornNameOf } from '../../../data/basePowerNames.js';
import { SEAT_HOLDER_LINES } from '../../../data/seatHolderLines.js';
import { fillAgreement, powerNameWithArticle, powerPossessive } from '../../../data/people/powerSentenceName.js';
import { seatHolderApartOf, seatHolderLinesOf } from '../../../generators/factionDynamics.js';
import { kindFromName, powerKindOf } from '../../facts/powerKind.js';
import { itemAt } from './past.js';
import { asWords } from './handful.js';

/**
 * A ready line with its powers named: `{a}`, `{a's}`, `{a|has|have}`, and a name's "the" raised where it opens a sentence.
 * @param {string} line @param {Readonly<Record<string, string>>} names a slot to the power's name @returns {string}
 */
export function withPowers(line, names) {
  const said = Object.fromEntries(Object.entries(names).map(([slot, name]) => [slot, powerNameWithArticle(name)]));
  return fillAgreement(line, said)
    .replace(/\{(\w+)('s)?\}/g, (whole, slot, own) => (!Object.hasOwn(said, slot) ? whole : own ? powerPossessive(said[slot]) : said[slot]))
    .replace(/(^|[.!?]\s+)the /g, '$1The ');
}

/** The quarrel a standing note ends on, in either form the forge writes. */
const AT_ODDS = /\b(?:[Tt]he two are now|are) at odds over (.+?)(?:, and fight over who keeps the profit of the trade)?\.$/;

/**
 * The kind's lines and who is who in them. @param {any} row @param {any[]} powers the roster
 * @returns {{ lines: ReadonlyArray<string>, names: Record<string, string> } | null}
 */
function linesOf(row, powers) {
  const [a, b] = row.pair.map(String);
  const [one, two] = [a, b].map((name) => powers.find((p) => p?.faction === name));
  const seat = one?.isGoverning === two?.isGoverning ? null : one?.isGoverning ? a : b;
  const other = seat === a ? b : a;
  const occupier = (/** @type {any} */ p) => Boolean(p && (powerKindOf(p) ?? kindFromName(String(p.faction ?? ''), { governing: false, label: '', body: null, face: [] })).occupier);
  // those who resist an occupation are filed with the armed powers, and carry out no order of the seat's
  const resists = [a, b].find((name) => bornNameOf(name) === 'Resistance Network');
  if (resists && seat && seat !== resists) return { lines: POWER_TIE_LINES.resistance, names: { seat, resistance: resists } };
  if (row.type === 'subordinate') {
    // the governing power is the top; where neither governs, the pair's own order: [seat, power], but [landholders, seat]
    const top = seat ?? (one?.category === 'noble' ? b : a);
    return { lines: POWER_TIE_LINES.subordinate, names: { top, under: top === a ? b : a } };
  }
  // [seat, crime] and [crime, force]
  if (row.type === 'corrupted') return { lines: POWER_TIE_LINES.corrupted, names: seat ? { bought: seat, crime: other } : { bought: b, crime: a } };
  if (seat && (row.type === 'tense' || row.type === 'competitive') && occupier(seat === a ? two : one)) return { lines: POWER_TIE_LINES.occupier, names: { seat, occupier: other } };
  const lines = Object.hasOwn(POWER_TIE_LINES, row.type) ? POWER_TIE_LINES[/** @type {keyof typeof POWER_TIE_LINES} */ (row.type)] : null;
  return lines && { lines, names: { a, b } };
}

/** @param {import('./index.js').Asked} asked @returns {import('./handful.js').Ready[]} */
export function ready({ settlement, id, field }) {
  const power = settlement.powerStructure;
  const row = field[0] === 'narrative' ? itemAt(power?.factionRelationships, id, (/** @type {any} */ t) => (Array.isArray(t?.pair) && t.pair.length === 2 ? `${t.pair[0]}|${t.pair[1]}` : null)) : null;
  if (!row) return [];
  const powers = Array.isArray(power.factions) ? power.factions : [];
  const issue = AT_ODDS.exec(String(row.narrative ?? ''))?.[1];
  const calm = row.type === 'symbiotic' || row.type === 'dependent';
  const withQuarrel = (/** @type {string} */ line) => (issue ? `${line} ${calm ? 'Even so, the' : 'The'} two are now at odds over ${issue}.` : line);
  const apart = seatHolderApartOf(powers, settlement.config, settlement);
  if (apart && row.pair.includes(apart.form.faction) && row.pair.includes(apart.holder.faction)) {
    return asWords(field, seatHolderLinesOf(apart.vacant ? 'relationVacant' : 'relation', apart)
      .map((line) => withQuarrel(apart.licensed ? `${line} ${SEAT_HOLDER_LINES.licensed[0]}` : line)));
  }
  const kind = linesOf(row, powers);
  return kind ? asWords(field, kind.lines.map((line) => withQuarrel(withPowers(line, kind.names)))) : [];
}
