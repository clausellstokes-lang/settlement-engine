/**
 * tests/helpers/figuresCorpusKinds.js — THE KINDS OF RECORD THE FIGURES PINS GUARD, COUNTED (FIGURES unit 6c).
 *
 * `tests/security/playersRowsCarryOnlyPrintedShare.test.js` and `tests/security/fractionalRosterPrints.test.js` each floor
 * their corpus by these counts, so a corpus that holds none of a kind fails instead of passing vacuously.
 */
import { atRestDossier } from '../../src/lib/gallery.js';

/**
 * The corpus by kind, from the owner's records and their pages at rest: records that hide a power (the owner's roster holds a
 * row marked hidden, as the infiltrated stress makes one, and the players' page does not print it), records a campaign has run (a power row the world's pulse has written), and rosters
 * holding a fractional figure. Each is floored by the pins that read it.
 * @param {Array<{ seed: string, s: any }>} towns
 */
export function corpusKinds(towns) {
  let hiddenPower = 0; let campaignRun = 0; let fractional = 0;
  for (const { seed, s } of towns) {
    const page = atRestDossier({ id: seed, public_slug: seed, name: s.name, tier: s.tier, data: s, gallery_share_dm: false }).settlement;
    const owner = Array.isArray(s?.powerStructure?.factions) ? s.powerStructure.factions : [];
    const printed = new Set((page?.powerStructure?.factions || []).map((/** @type {any} */ f) => f?.faction));
    if (owner.some((f) => f && typeof f === 'object' && f.hidden === true && !printed.has(f.faction))) hiddenPower += 1;
    if (owner.some((f) => f && typeof f === 'object' && typeof f.updatedByPulse === 'number')) campaignRun += 1;
    if (owner.some((f) => f && typeof f.power === 'number' && Number.isFinite(f.power) && !Number.isInteger(f.power))) fractional += 1;
  }
  return { hiddenPower, campaignRun, fractional };
}
