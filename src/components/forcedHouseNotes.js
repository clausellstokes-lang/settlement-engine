/**
 * components/forcedHouseNotes.js — FORCED-A (2), MOVED TO THE CONFIGURATION (the owner's veto of the dossier lines, relayed by
 * the chair on 2026-12-05: "appropriate in the configuration but not the actual dossier"). Before any birth, from the
 * configuration alone (no record, no receipt), the institution picker says what a required house's settings decide:
 *   - required under one key and excluded under another, where the forge's own precedence
 *     (`generate/institutionStanding.js :: standingChoice`) resolves the requirement:
 *     "<house>: forced and excluded. Force wins, so it will be placed."
 *   - required where the world's rules, asked with the configuration as it stands
 *     (`generators/generationContext.js :: createGenerationWorldLaw`), refuse it because magic does not work, and would admit
 *     it if magic worked: "<house>: this world has no working magic, it will not be placed."
 * Where the configuration alone cannot decide (a Shipyard whose sea access is left to chance, any refusal but magic), it says
 * nothing: the help line covers it. NEW WORDINGS under the owner's veto. Pure.
 * @enforced-by tests/components/forcedHouseNotes.test.jsx
 */
import { institutionToggleKeys } from '../generators/institutionToggleReader.js';
import { createGenerationWorldLaw } from '../generators/generationContext.js';
import { standingChoice } from './generate/institutionStanding.js';
import { houseNamePrinted } from './generate/formNames.js';

/** @param {unknown} t @returns {boolean} an exclusion as the judgments read one (`require` not set; `forceExclude` or `allow: false`) */
const excludes = (t) => !!t && typeof t === 'object' && /** @type {any} */ (t).require !== true
  && (/** @type {any} */ (t).forceExclude === true || /** @type {any} */ (t).allow === false);

/**
 * @param {{ toggles?: Record<string, unknown> | null, tier?: string | null, config?: Record<string, unknown> | null }} input
 * @returns {Array<{ name: string, kind: 'requiredAndExcluded' | 'noMagic', line: string }>} one per required house, in the
 *   toggles' order ([] where nothing needs saying)
 */
export function forcedHouseNotesOf({ toggles, tier, config }) {
  const bag = toggles && typeof toggles === 'object' ? toggles : {};
  const tiers = typeof tier === 'string' && tier ? [tier] : [];
  const cfg = config && typeof config === 'object' ? config : {};
  const law = createGenerationWorldLaw(cfg, { tier: tiers[0] ?? null });
  const lawWithMagic = law.magicEnabled ? law : createGenerationWorldLaw({ ...cfg, magicExists: true, priorityMagic: Math.max(50, Number(cfg.priorityMagic) || 0) }, { tier: tiers[0] ?? null });
  /** @type {Array<{ name: string, kind: 'requiredAndExcluded' | 'noMagic', line: string }>} */ const out = [];
  const seen = new Set();
  for (const [key, value] of Object.entries(bag)) {
    if (!value || typeof value !== 'object' || /** @type {any} */ (value).require !== true) continue;
    const parts = key.split('::');
    if (parts.length < 3) continue; // forced at any size: the forge places it whatever size it is forced at (row 323)
    const category = parts[1]; const name = parts.slice(2).join('::');
    if (seen.has(`${category}::${name}`)) continue;
    seen.add(`${category}::${name}`);
    if (standingChoice(/** @type {Record<string, any>} */ (bag), tiers[0] ?? 'all', category, name)?.require !== true) continue; // excluded at this size: no promise to make
    if (!law.magicEnabled && !law.allowsInstitution(name) && lawWithMagic.allowsInstitution(name)) {
      out.push({ name, kind: 'noMagic', line: `${houseNamePrinted(name)}: magic does not work here, so it will not be placed.` });
    } else if (institutionToggleKeys(tiers, category, name).some((k) => excludes(bag[k]))) {
      out.push({ name, kind: 'requiredAndExcluded', line: `${houseNamePrinted(name)}: forced and excluded. Force wins, so it will be placed.` });
    }
  }
  return out;
}
