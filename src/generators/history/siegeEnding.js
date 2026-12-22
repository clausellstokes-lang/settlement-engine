/**
 * history/siegeEnding.js: THE SIEGE SAYS HOW IT ENDED (ruling R-11 of the governments).
 *
 * The timeline's Siege (`external_threat`) told only that the community was divided on how to respond, while a siege
 * that held leans on the way a place is ruled and one that did not leans on nothing. For a place born under the law of
 * the governments the event's own text gains one sentence, chosen by its severity: `major` held, `catastrophic` did
 * not. Walls are named only where walls stand. NO DRAW. It is laid after the current tensions are written, so nothing
 * that compares a tension with its past event reads other words, and a text that already ends so is left alone.
 */
import { defenseFactsOf } from '../../domain/defense/defenseFacts.js';
import { HOLDER_SEAT_LAW_VERSION, resolveSeatLawVersion } from '../../domain/seat/seatLaw.js';

/** The four sentences (the owner's to strike). "town" becomes the place's own noun with the rest of the history. */
export const SIEGE_ENDINGS = Object.freeze({
  major: Object.freeze({ walled: 'The siege came, and the walls held', open: 'The siege came, and the town held' }),
  catastrophic: Object.freeze({ walled: 'The siege came, and the walls did not hold', open: 'The siege came, and the town fell' }),
});

/** @param {{ templateType?: unknown, severity?: unknown }} event @param {boolean} walled @returns {string|null} */
export function siegeEndingOf(event, walled) {
  if (event?.templateType !== 'external_threat') return null;
  const row = event.severity === 'major' ? SIEGE_ENDINGS.major : event.severity === 'catastrophic' ? SIEGE_ENDINGS.catastrophic : null;
  return row ? row[walled ? 'walled' : 'open'] : null;
}

/**
 * @template {Record<string, any>} T
 * @param {T[]} timeline
 * @param {unknown} config the birth's config: it carries the law
 * @param {any[]} institutions the houses that stand
 * @returns {T[]}
 */
export function withSiegeEndings(timeline, config, institutions) {
  if (resolveSeatLawVersion(config) <= HOLDER_SEAT_LAW_VERSION) return timeline;
  const walled = Boolean(defenseFactsOf({ institutions }).hasWalls);
  return timeline.map((event) => {
    const ending = siegeEndingOf(event, walled);
    const text = typeof event.description === 'string' ? event.description : '';
    if (!ending || !text || text.includes('The siege came, and')) return event;
    return { ...event, description: `${text.replace(/[.\s]+$/, '')}. ${ending}` };
  });
}
