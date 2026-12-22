/**
 * tests/helpers/doorSites/selling.js — DOORS 3's, DOORS 12's and DOORS 16's sites: the pages that sell a closed thing
 * (the doors are src/lib/underDevelopment.js; the owner's order of 2026-12-06). One row per
 * place changed; tests/components/doorSites.walker.test.js reads every table in this folder.
 *
 * `cure`: 'withheld' (not rendered while closed) · 'marked' (the two words beside it) ·
 * 'door' (the door in a page's place) · 'draw' (a value read differently while closed).
 */
export const DOOR_SITES = Object.freeze([
  { file: 'src/components/pricing/PricingTierCards.jsx', doors: ['realm', 'custom-content'], cure: 'marked', what: "the plans' pitch lines (under each name in the plan table's head) that sell a closed thing" },
  { file: 'src/components/pricing/PricingBands.jsx', doors: ['realm', 'custom-content'], cure: 'marked', what: "the plan table's ladder rows, its Realm part's heading, and the task menu rows" },
  { file: 'src/components/AnonTierTeaser.jsx', doors: ['realm', 'custom-content'], cure: 'marked', what: "the visitor's tier bullets" },
  // RE-AIMED 2026-12-22 (RUN 2, rows 791 and 792): SaveQuotaMeter.jsx's two rows left with their sites: the save meter sells nothing
  // and tells a payer nothing, so neither the simulation pitch nor the living-world clause is written there any more.
  { file: 'src/components/dossier/DossierLadderModal.jsx', doors: ['realm'], cure: 'marked', what: "the Cartographer rung's simulation sentence" },
  { file: 'src/components/home/LandingBelowFold.jsx', doors: ['realm', 'custom-content'], cure: 'marked', what: "the third stop's waypoint and heading, the closer's Cartographer line" },
  { file: 'src/components/home/LandingBelowFold.jsx', doors: ['realm'], cure: 'withheld', what: "the third stop's See Cartographer control and its caption" },
  { file: 'src/lib/seo.js', doors: ['realm'], cure: 'withheld', what: "the price page's search clause that sells the Realm" },
]);
