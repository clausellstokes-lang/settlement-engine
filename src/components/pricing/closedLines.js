/**
 * pricing/closedLines.js — WHICH SELLING LINES NAME A CLOSED THING, and the doors each
 * names (lib/underDevelopment.js; the owner's order of 2026-12-06). The tier cards
 * (pricing/PricingTierCards.jsx) and the visitor's teaser (AnonTierTeaser.jsx) set the
 * mark (UnderDevelopmentMark.jsx) beside every line listed here while any of its doors
 * is closed.
 *
 * Keyed by the line's own words in the copy registry (src/copy/en.js `pricing.*` and
 * `pricingPitch.*`): the mark follows the words, wherever a list places them.
 * tests/components/sellingMarks.test.jsx holds that every key is a line the copy
 * renders and that every rendered selling line naming a closed thing is keyed here.
 *
 * A leaf: it imports the registry's names and nothing else.
 */
import { DOOR } from '../../lib/underDevelopment.js';

const D1 = Object.freeze([DOOR.REALM]);
const D2 = Object.freeze([DOOR.CUSTOM_CONTENT]);

/** @type {Readonly<Record<string, readonly string[]>>} */
export const CLOSED_LINES = Object.freeze({
  // The tier bullets (pricing.tiers.cartographer.features).
  'Advance time and run the region for years': D1,
  'The self-ending war layer + the living pantheon': D1,
  'Custom content': D2,
  // The simulation-led variant's bullets (pricing.variant.tiers.cartographer.features).
  'Advance time and the region runs for years': D1,
  'The self-ending war layer: sieges, coalitions, conquest': D1,
  'The living pantheon: deities contest converts and rise': D1,
  'A chronicle that writes itself': D1,
  // The pitch lines that say the realm runs (the variant's taglines; pricingPitch.*).
  'Generate a town in seconds, then run the region for years.': D1,
  'The whole living simulation, for as long as SettlementForge runs. By invitation.': D1,
  'When you’re ready for a campaign instead of an evening: advance time and watch the region run.': D1,
  'For DMs running a town a week. Advance time, link a campaign, let the chronicle write itself.': D1,
  'The worldbuilder’s tier: the war layer, the pantheon, campaigns, and the chronicle.': D1,
  'For DMs running living regions. A place in the credits, for as long as SettlementForge runs.': D1,
});

/**
 * The doors a selling line names, or null when it names no closed thing.
 * @param {unknown} line
 * @returns {readonly string[] | null}
 */
export function closedDoorsOf(line) {
  return typeof line === 'string' && Object.prototype.hasOwnProperty.call(CLOSED_LINES, line)
    ? CLOSED_LINES[line]
    : null;
}
