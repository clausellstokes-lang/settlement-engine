/**
 * pricing/closedLines.js — WHICH SELLING LINES NAME A CLOSED THING, and the doors each
 * names (lib/underDevelopment.js; the owner's order of 2026-12-06). The tier cards
 * (pricing/PricingTierCards.jsx) and the visitor's teaser (AnonTierTeaser.jsx) set the
 * mark (UnderDevelopmentMark.jsx) beside every line listed here while any of its doors
 * is closed. "Campaigns" has no door: its mark follows the switch that hides the making of
 * one (config/bookmarkLines.js :: NEW_CAMPAIGN_SHOWN).
 *
 * Keyed by the line's own words in the copy registry (src/copy/en.js `pricing.*` and
 * `pricingPitch.*`): the mark follows the words, wherever a list places them.
 * tests/components/sellingMarks.test.jsx holds that every key is a line the copy
 * renders and that every rendered selling line naming a closed thing is keyed here.
 *
 * A leaf: it imports the registry's names, that switch and nothing else.
 */
import { DOOR } from '../../lib/underDevelopment.js';
import { NEW_CAMPAIGN_SHOWN } from '../../config/bookmarkLines.js';

const D1 = Object.freeze([DOOR.REALM]);
const D2 = Object.freeze([DOOR.CUSTOM_CONTENT]);

/** @type {Readonly<Record<string, readonly string[]>>} */
export const CLOSED_LINES = Object.freeze({
  // The tier bullets (pricing.tiers.cartographer.features).
  'Custom content': D2,
  // The simulation-led variant's bullets (pricing.variant.tiers.cartographer.features).
  'Advance time and the region runs for years': D1,
  // The pitch lines that say the realm runs (the variant's taglines; pricingPitch.*).
  'The whole living simulation. By invitation.': D1,
  'When you’re ready for a campaign instead of an evening: advance time and watch the region run.': D1,
  'For DMs running living regions. A place in the credits.': D1,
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

/**
 * What the mark beside a selling line is told (UnderDevelopmentMark.jsx), or null where the line names nothing that closes.
 * @param {unknown} line
 * @returns {{ doors: readonly string[] } | { closed: boolean } | null}
 */
export function lineMarkOf(line) {
  if (line === 'Campaigns') return { closed: !NEW_CAMPAIGN_SHOWN };
  const doors = closedDoorsOf(line);
  return doors && { doors };
}
