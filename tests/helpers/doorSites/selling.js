/**
 * tests/helpers/doorSites/selling.js — DOORS 3's, DOORS 12's and DOORS 16's sites: the pages that sell a closed thing
 * (the doors are src/lib/underDevelopment.js; the owner's order of 2026-12-06). One row per
 * place changed; tests/components/doorSites.walker.test.js reads every table in this folder.
 *
 * `cure`: 'withheld' (not rendered while closed) · 'marked' (the two words beside it) ·
 * 'door' (the door in a page's place) · 'draw' (a value read differently while closed).
 */
export const DOOR_SITES = Object.freeze([
  { file: 'src/components/pricing/PricingTierCards.jsx', doors: ['realm', 'custom-content'], cure: 'marked', what: "the plans' pitch lines (under each name in the plan table's head) and the lines nothing else states, in each plan's column, that sell a closed thing" },
  { file: 'src/components/pricing/PricingBands.jsx', doors: ['realm', 'custom-content'], cure: 'marked', what: "the plan table's ladder rows, its service line under the Simulation group, and the task menu rows" },
  { file: 'src/components/AnonTierTeaser.jsx', doors: ['realm', 'custom-content'], cure: 'marked', what: "the visitor's tier bullets" },
  { file: 'src/components/settlements/SaveQuotaMeter.jsx', doors: ['realm', 'custom-content'], cure: 'withheld', what: 'the simulation pitch beside the meter' },
  { file: 'src/components/settlements/SaveQuotaMeter.jsx', doors: ['realm'], cure: 'withheld', what: "the Cartographer's living-world clause after Unlimited saves" },
  { file: 'src/components/dossier/DossierLadderModal.jsx', doors: ['realm'], cure: 'marked', what: "the Cartographer rung's simulation sentence" },
  { file: 'src/components/home/LandingBelowFold.jsx', doors: ['realm', 'custom-content'], cure: 'marked', what: "the third stop's waypoint and heading, the closer's Cartographer line" },
  { file: 'src/components/home/LandingBelowFold.jsx', doors: ['realm'], cure: 'withheld', what: "the third stop's See Cartographer control and its caption" },
  { file: 'src/components/PricingPage.jsx', doors: ['realm'], cure: 'marked', what: "the price page's subtitle, which says the Realm runs (its service line moved into the plan table, PricingBands)" },
  { file: 'src/lib/seo.js', doors: ['realm'], cure: 'withheld', what: "the price page's search clause that sells the Realm" },
  { file: 'src/components/account/AccountSubscriptionSection.jsx', doors: ['realm', 'custom-content'], cure: 'marked', what: "SB3: what the top tier unlocks, the sentence that names neighbours and custom content" },
]);
