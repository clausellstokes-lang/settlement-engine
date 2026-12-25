/**
 * compendiumOperationsGate.js: the one switch that hides the Compendium's Operations section (CURES AFTER 16, item (32)), as
 * `galleryMapsCampaignsShown` (lib/launchGate.js) hides the Gallery's Maps and Campaigns tabs. A file of its own, read only by
 * the Compendium's own pages, its search index and the build's scripts, so nothing of it joins the first paint.
 * No imports. The Calamity section has its own switch beside it (the owner, 2026-12-25).
 */

/**
 * Whether the Compendium's Operations section is drawn in this build (CURES AFTER 16, item (32); the chair's word of 13:02 UTC
 * on 2026-12-19, FOR STRIKING): the section and its A to Z entries print the store's operation manifest under the store's own
 * names. Hidden unless the build carries VITE_COMPENDIUM_OPERATIONS_SHOWN=true (a missing, empty or misspelled value hides it),
 * as the Gallery's Maps and Campaigns tabs are hidden. Hidden: no tile, no section page, no A to Z entry, no search hit; the
 * section's address draws what the Compendium draws for a section it does not have. Drawn only: the manifest, its generator
 * and the generated data are unchanged. Outside a Vite build (the prerender and the sitemap, run by node) the build's own
 * environment is read from `process.env`.
 * @param {unknown} [env] the build env, import.meta.env by default (a seam for tests)
 * @returns {boolean}
 */
export function compendiumOperationsShown(env = import.meta.env ?? globalThis.process?.env) {
  const flags = /** @type {{ VITE_COMPENDIUM_OPERATIONS_SHOWN?: unknown } | null | undefined} */ (env);
  return Boolean(flags) && flags?.VITE_COMPENDIUM_OPERATIONS_SHOWN === 'true';
}

/**
 * Whether the Compendium's Calamity section is drawn in this build (the owner, 2026-12-25: "hide the calamity page from the
 * compendium"): hidden as the Operations section is, by the same rule and in the same places, unless the build carries
 * VITE_COMPENDIUM_CALAMITY_SHOWN=true. No tile, no section page, no A to Z entry, no search hit; its address draws the front page.
 * @param {unknown} [env] the build env, import.meta.env by default (a seam for tests)
 * @returns {boolean}
 */
export function compendiumCalamityShown(env = import.meta.env ?? globalThis.process?.env) {
  const flags = /** @type {{ VITE_COMPENDIUM_CALAMITY_SHOWN?: unknown } | null | undefined} */ (env);
  return Boolean(flags) && flags?.VITE_COMPENDIUM_CALAMITY_SHOWN === 'true';
}
