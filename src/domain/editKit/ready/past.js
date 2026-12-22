/**
 * domain/editKit/ready/past.js: WHAT THE HISTORY'S OWN WRITERS ARE HANDED, READ OFF THE SAVED RECORD (QUILLS 2), as a history
 * forged again is handed it (generateSettlementPipeline.js :: regenHistoryPipeline). Its facts are the final record's.
 */
import { createGenerationContext } from '../../../generators/generationContext.js';
import { openingOfHistory } from '../../../generators/historyGenerator.js';
import { factsOf } from '../../facts/factsOf.js';
import { cardPartAddress } from '../partFields.js';
import { onReadyStream, seedOf } from './six.js';

/** @param {any} settlement @returns {any} the record's config with its own seed */
export const configOf = (settlement) => ({ ...(settlement.config || {}), _seed: seedOf(settlement) });

/** @param {any} settlement */
export const lawOf = (settlement) => createGenerationContext({
  config: settlement.config || {}, tier: settlement.tier, tradeRoute: settlement.config?.tradeRouteAccess,
  terrainType: settlement.config?.terrainType, cultureProfileId: settlement.config?.cultureProfileKey || settlement.config?.culture,
});

/**
 * The opening of a history of this settlement: its law, its words, one founding and one row of events.
 * @param {any} settlement @param {string} key the stream's own
 */
export function pastOf(settlement, key) {
  const config = configOf(settlement);
  const opened = onReadyStream(`${config._seed}::ready::${key}`, () => openingOfHistory(
    settlement.tier, config, settlement.institutions || [], settlement.economicState, settlement.powerStructure, lawOf(settlement), null,
  ));
  return { ...opened, config, facts: () => factsOf(settlement) };
}

/**
 * The one card of a list that answers to an address; null where none does, or more than one.
 * @param {unknown} list @param {string} kind @param {string} address @returns {any}
 */
export function cardAt(list, kind, address) {
  const found = (Array.isArray(list) ? list : []).filter((c) => cardPartAddress(kind, c) === address);
  return found.length === 1 ? found[0] : null;
}

/**
 * A list's lines laid in the places the record has: a line for each place, '' for a place that is left.
 * @param {string} key @param {unknown} stands the record's own list @param {ReadonlyArray<string>} lines
 * @returns {{ field: Array<string|number>, words: string }[]}
 */
export const inPlaces = (key, stands, lines) => (Array.isArray(stands) ? stands : []).map((_, i) => ({ field: [key, i], words: lines[i] ?? '' }));
