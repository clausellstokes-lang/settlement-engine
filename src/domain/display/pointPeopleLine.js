/**
 * display/pointPeopleLine.js: THE LINE THAT NAMES A CONFLICT'S POINT PEOPLE, one wording for every page that prints a conflict with its
 * two powers (Relationships, Overview, the PDF, Foundry, the dossier's search): "{X} for the Merchants, {Y} for the Artisans. They are
 * rivals." The people are read by people/pointPeople.js from the record the page is handed, at the moment it is printed; nothing is stored.
 * @enforced-by tests/domain/people/pointPeople.test.js
 */
import { pointPeopleOf, readerPointPeopleOf } from '../people/pointPeople.js';
import { powerNameWithArticle } from './powerSentenceName.js';

/** How the two stand, as the line's last sentence. */
export const STANDING_SENTENCES = Object.freeze({
  enemies: 'They are enemies.',
  rivals: 'They are rivals.',
  tense: 'There is tension between them.',
});

/** @typedef {{ id: string, name: string, power: string }} PointSide */
/** @typedef {{ sides: PointSide[], closing: string }} PointLine */

/**
 * The line's parts for one conflict, or null where nobody is named: each side that has a person (their id, their name as the record
 * holds it now, the power they stand for), and the closing sentence where two people stand at odds.
 * @param {{ npcs?: unknown, relationships?: unknown } | null | undefined} record the record the page is handed @param {{ parties?: unknown } | null | undefined} conflict
 * @param {{ reader?: boolean }} [opts] `reader`: the record is the one a reader is served
 * @returns {PointLine | null}
 */
export function pointLineOf(record, conflict, { reader = false } = {}) {
  const found = (reader ? readerPointPeopleOf : pointPeopleOf)(record, conflict);
  /** @type {Array<{ id?: unknown, name?: unknown } | null>} */
  const people = Array.isArray(record?.npcs) ? record.npcs : [];
  const parties = Array.isArray(conflict?.parties) ? conflict.parties : [];
  /** @type {PointSide[]} */
  const sides = [];
  found.people.forEach((id, i) => {
    if (id == null) return;
    const card = people.find((c) => !!c && typeof c === 'object' && String(c.id) === id);
    if (card && typeof card.name === 'string' && card.name) sides.push({ id, name: card.name, power: String(parties[i]) });
  });
  if (!sides.length) return null;
  return { sides, closing: sides.length === 2 && found.standing ? STANDING_SENTENCES[found.standing] : '' };
}

/** One side's words after the name: " for the Merchants". @param {PointSide} side @returns {string} */
export const pointSideWords = (side) => ` for ${powerNameWithArticle(side.power)}`;

/**
 * The whole line as plain words (the PDF, Foundry, the search), or '' for none.
 * @param {PointLine | null | undefined} line @returns {string}
 */
export function pointLineWords(line) {
  if (!line) return '';
  return `${line.sides.map((side) => `${side.name}${pointSideWords(side)}`).join(', ')}.${line.closing ? ` ${line.closing}` : ''}`;
}
