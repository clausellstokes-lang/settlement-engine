/**
 * domain/summary/foodStoresWords.js: THE STORES IN PLAIN WORDS (moved, body and all, from `tonightSheet.js`, which hands it on
 * under its own name, so no caller moves). A leaf: `display/tensionDescriptionShown.js` reads it, and the sheet reads that
 * reader for the tensions it prints, so the words may not live in the sheet (a two-module cycle, which
 * tests/architecture/layerBoundaries.test.js refuses).
 *
 * Pure: no randomness, no clock, no write.
 */
import { HELD_STORES_WORDS } from '../defense/defenseFacts.js';
import { foodShareCounts } from '../facts/foodGap.js';
import { storesSpanWords } from './storesSpanWords.js';

/**
 * The stores in plain words, from the one food record: the span in store and the granary.
 * The same words as the Economics tab's stores row.
 * TAIL-CRISIS-2 (the chair's rulings K1 and K7, READ-ALL 18671: "Stores: a granary, about five months of grain" beside a
 * famine, or under a siege that leaves a gap): the food record is not changed (no declared move); the caller that holds
 * the crisis hands it in, and the granary line says what the crisis is doing to the stores: under a famine (the town's
 * crisis, or the record's own `famine` band) and under a siege that leaves part of the need unmet (`gapPct` > 0), they
 * are being eaten into. With one argument (the Economics tab's call, another seat's file) the line prints as before.
 * @param {{ storageMonths?: unknown, hasGranary?: unknown, storesHeld?: unknown, band?: unknown, gapPct?: unknown }} record
 * @param {{ has?: (kind: string) => boolean } | null} [crisis] the town's crisis (`factsOf(record).crisis`), OPTIONAL
 * @returns {string}
 */
export function foodStoresWords(record, crisis = null) {
  const months = Number(record?.storageMonths);
  if (!Number.isFinite(months) || months <= 0) return '';
  const span = storesSpanWords(months);
  // RUNG2-F13: under an active famine a granary still holding six months or more is HELD — the
  // record says so (foodRecord.storesHeld), and so does the line.
  if (record.hasGranary === true && record.storesHeld === true) return `Stores: ${span} of grain that ${HELD_STORES_WORDS}.`;
  if (record.hasGranary === true) {
    const eating = !crisis ? null
      : (record.band === 'famine' || crisis.has?.('famine') === true) ? 'famine'
        : (crisis.has?.('under_siege') === true && foodShareCounts(record.gapPct)) ? 'siege' : null;
    // how many granaries hold it is the roster's to say: a town has one, a city several (slip 180 of 2026-12-25)
    return eating ? `Stores: ${span} of grain, and the ${eating} is eating into them.` : `Stores: ${span} of grain.`;
  }
  return months < 1 ? `No granary; ${span} in the larder.` : `No granary; ${span} in household stores.`;
}
