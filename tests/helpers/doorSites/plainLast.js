/**
 * tests/helpers/doorSites/plainLast.js: PLAIN LAST 1's and PLAIN LAST 3's sites (src/lib/underDevelopment.js, the
 * owner's order of 2026-12-06): the two readers those units made ask the registry, so that what stands behind a shut
 * door does not print while it is shut. Listed by CURES AFTER 7 (L31 of the list to fix afterwards).
 *
 * `file` a path under src/ · `doors` registry names · `cure` 'withheld' | 'marked' | 'door' | 'draw' · `what` a few
 * plain words.
 */
export const DOOR_SITES = Object.freeze([
  { file: 'src/lib/aboutMapping.js', doors: ['realm'], cure: 'withheld', what: "the anchor of the About page's living world section is not published (PLAIN LAST 3)" },
  { file: 'src/lib/underDevelopmentOperations.js', doors: ['realm', 'custom-content', 'share-maps'], cure: 'withheld', what: "a shut door's operations do not print in the Compendium (PLAIN LAST 1, N-122 point 5 (b))" },
]);
