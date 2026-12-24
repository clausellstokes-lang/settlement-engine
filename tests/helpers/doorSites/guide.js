/**
 * tests/helpers/doorSites/guide.js — DOORS 7's sites: the Guide's, the About page's and the
 * Compendium's lines that name a closed page (src/lib/underDevelopment.js, the owner's order
 * of 2026-12-06). One row per place changed; the join unions every seat's table and one
 * walker reads them all.
 *
 * `file` a path under src/ · `doors` registry names · `cure` 'withheld' | 'marked' | 'door' |
 * 'draw' · `what` a few plain words.
 */
export const DOOR_SITES = Object.freeze([
  { file: 'src/components/howto/LivingWorldTab.jsx', doors: ['realm'], cure: 'withheld', what: 'Guide button See the Realm (row 5)' },
  { file: 'src/components/howto/LivingWorldTab.jsx', doors: ['realm'], cure: 'withheld', what: 'value ladder button See what the Realm unlocks (row 6)' },
  { file: 'src/components/howto/LivingWorldTab.jsx', doors: ['realm'], cure: 'marked', what: 'value ladder Cartographer rung text (row 6)' },
  { file: 'src/components/howto/LivingWorldTab.jsx', doors: ['realm'], cure: 'marked', what: 'living world section head (row 47)' },
  { file: 'src/components/HowToUse.jsx', doors: ['custom-content'], cure: 'withheld', what: 'link to My Custom Content (row 45)' },
  { file: 'src/components/HowToUse.jsx', doors: ['custom-content'], cure: 'marked', what: 'custom content sentence (row 45)' },
  { file: 'src/components/HowToUse.jsx', doors: ['realm'], cure: 'withheld', what: "the dossier's row Chronicle (the long pages)" },
  { file: 'src/components/HowToUse.jsx', doors: ['realm'], cure: 'withheld', what: 'the World Map paragraph (row 42)' },
  { file: 'src/components/HowToUse.jsx', doors: ['realm'], cure: 'marked', what: 'the Compendium rows Neighbours and Living world (the long pages; row 43 left with its list)' },
  { file: 'src/components/HowToUse.jsx', doors: ['realm'], cure: 'withheld', what: "Reference group on the Realm's map (row 44)" },
  { file: 'src/components/HowToUse.jsx', doors: ['realm'], cure: 'marked', what: 'The Living World heading (row 46)' },
  { file: 'src/components/HowToUse.jsx', doors: ['realm'], cure: 'withheld', what: "the Reference's DM Screen row leaves out the letter and the auspice (the doors' table row 1, E-51 point 5 (b))" },
  { file: 'src/components/howto/AboutManifesto.jsx', doors: ['custom-content'], cure: 'marked', what: 'the line on gods, guilds and goods of your own, by the one mark under "When time passes" (row 48)' },
  { file: 'src/components/edit/EditModeShell.jsx', doors: ['realm'], cure: 'withheld', what: 'decree page Realm rung, both lines (row 4)' },
  { file: 'src/components/compendium/RegistryHubs.jsx', doors: ['realm'], cure: 'marked', what: 'living world runs the region sentence (row 50)' },
  { file: 'src/components/compendium/CatalogHubs.jsx', doors: ['realm'], cure: 'marked', what: 'the calamity page: only the Realm brings a calamity, so the mark stands under its opening' },
  { file: 'src/components/compendium/CatalogTabs.jsx', doors: ['custom-content', 'realm'], cure: 'marked', what: 'deity authorship entry (row 51)' },
]);
