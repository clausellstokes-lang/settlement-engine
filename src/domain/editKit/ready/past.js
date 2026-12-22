/**
 * domain/editKit/ready/past.js: WHAT THE HISTORY'S OWN WRITERS ARE HANDED, READ OFF THE SAVED RECORD (QUILLS 2), as a history
 * forged again is handed it (generateSettlementPipeline.js :: regenHistoryPipeline). Its facts are the final record's.
 */
import { createGenerationContext } from '../../../generators/generationContext.js';
import { openingOfHistory } from '../../../generators/historyGenerator.js';
import { fnv1a32 } from '../../../kernel/proseHash.js';
import { factsOf } from '../../facts/factsOf.js';
import { cardPartAddress } from '../partFields.js';
import { onReadyStream, seedOf } from './handful.js';

/** @param {any} settlement @returns {any} the record's config with its own seed */
export const configOf = (settlement) => ({ ...(settlement.config || {}), _seed: seedOf(settlement) });

/** @param {any} settlement */
export const lawOf = (settlement) => createGenerationContext({
  config: settlement.config || {}, tier: settlement.tier, tradeRoute: settlement.config?.tradeRouteAccess,
  terrainType: settlement.config?.terrainType, cultureProfileId: settlement.config?.cultureProfileKey || settlement.config?.culture,
});

/**
 * The opening of a history of this settlement: its law, its words, one founding and one row of events.
 * @param {any} settlement @param {any[]} houses those that stand @param {string} key the stream's own
 */
export function pastOf(settlement, houses, key) {
  const config = configOf(settlement);
  const opened = onReadyStream(`${config._seed}::ready::${key}`, () => openingOfHistory(
    settlement.tier, config, houses, settlement.economicState, settlement.powerStructure, lawOf(settlement), null,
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

/**
 * The one item of a list with no id that its mark names (the table's rule: `fnv1a32` of the words that tell it apart, as the record
 * keeps them, in eight figures of base sixteen); undefined where none answers, or more than one.
 * @template T @param {ReadonlyArray<T>|null|undefined} list @param {string} mark @param {(item: T) => unknown} words @returns {T|undefined}
 */
export function itemAt(list, mark, words) {
  const found = (Array.isArray(list) ? list : []).filter((item) => {
    const w = words(item);
    return typeof w === 'string' && (fnv1a32(w) >>> 0).toString(16).padStart(8, '0') === mark;
  });
  return found.length === 1 ? found[0] : undefined;
}
