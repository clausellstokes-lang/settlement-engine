/**
 * components/forcedHouseNotes.js — FORCED-A (2), MOVED TO THE CONFIGURATION (the owner's veto of the dossier lines, relayed by
 * the chair on 2026-12-05: "appropriate in the configuration but not the actual dossier"). Before any birth, from the
 * configuration alone (no record, no receipt), the institution picker says what a required house's settings decide:
 *   - required under one key and excluded under another, where the toggle reader's own precedence
 *     (`generators/institutionToggleReader.js :: institutionToggleFor`, called, not restated) resolves the requirement:
 *     "<house>: required and excluded, it will be placed."
 *   - required where the world's rules, asked with the configuration as it stands
 *     (`generators/generationContext.js :: createGenerationWorldLaw`), refuse it because magic does not work, and would admit
 *     it if magic worked: "<house>: this world has no working magic, it will not be placed."
 * Where the configuration alone cannot decide (a Shipyard whose sea access is left to chance, any refusal but magic), it says
 * nothing: the help line covers it. NEW WORDINGS under the owner's veto. Pure.
 * @enforced-by tests/components/forcedHouseNotes.test.jsx
 */
import { institutionToggleFor, institutionToggleKeys } from '../generators/institutionToggleReader.js';
import { createGenerationWorldLaw } from '../generators/generationContext.js';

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
    if (parts.length < 3 || (parts[0] !== 'all' && !tiers.includes(parts[0]))) continue;
    const category = parts[1]; const name = parts.slice(2).join('::');
    if (seen.has(`${category}::${name}`)) continue;
    seen.add(`${category}::${name}`);
    const resolved = institutionToggleFor(bag, tiers, category, name);
    if (!resolved || /** @type {any} */ (resolved).require !== true) continue; // the reader resolves an exclusion: no promise to make
    if (!law.magicEnabled && !law.allowsInstitution(name) && lawWithMagic.allowsInstitution(name)) {
      out.push({ name, kind: 'noMagic', line: `${name}: this world has no working magic, it will not be placed.` });
    } else if (institutionToggleKeys(tiers, category, name).some((k) => excludes(bag[k]))) {
      out.push({ name, kind: 'requiredAndExcluded', line: `${name}: required and excluded, it will be placed.` });
    }
  }
  return out;
}
