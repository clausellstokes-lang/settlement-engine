/**
 * howto/aboutTown.js: A PAGE OF ONE DOSSIER, FROZEN FOR THE ABOUT PAGE (the owner, 21:23 UTC on 2026-12-24: "Update the about page"; the
 * chair's offer of 21:13 that day, one page of a dossier shown beside the words that speak of it).
 *
 * About says "Start at the tavern" and quotes the line that "Economics" prints there. These are that page's own lines, letter for letter, in a
 * town forged from the settings below: its grain fields are marked depleted, as in the page's example. Nothing here is written by hand for the
 * page. tests/ui/aboutTown.test.jsx forges the town again and reads its "Economics": a line that the forge no longer prints turns it red.
 */
export const aboutTown = Object.freeze({
  seed: 'about-hills-222',
  config: Object.freeze({
    settType: 'town', culture: 'germanic', monsterThreat: 'frontier', terrainOverride: 'hills', tradeRouteAccess: 'road',
    nearbyResourcesRandom: false,
    nearbyResources: ['grazing_land', 'managed_forest', 'grain_fields', 'stone_quarry', 'iron_deposits', 'coal_deposits', 'river_clay'],
    nearbyResourcesState: { grain_fields: 'depleted' },
    selectedStresses: [], selectedStressesRandom: false,
  }),
  name: 'Sonneborn',
  population: 2340,
  line: 'Town · Road · Hills',
  section: 'Supply chains',
  groups: Object.freeze([
    {
      label: 'Entertainment and culture', count: 1,
      entries: [{
        name: 'Taverns and social life', word: 'Trade dependent',
        text: 'Meals, ale and lodging here depend on grain brought in, which a siege, a closed road or a blockade would cut off.',
        facts: [['Via', 'Inns, Taverns'], ['Outputs', 'Lodging, Meals and drink']],
      }],
    },
    {
      label: 'Food', count: 2,
      entries: [{
        name: 'Grain and bread', word: 'Running',
        text: 'Flour milling, grain processing and flour purchase here depend on grain brought in.',
        facts: [['Via', 'Mills'], ['Outputs', 'Baked goods']], // a ground that is spent is no longer named here; the imports name it
      }, { name: 'Horse and animal trade', word: 'Running', text: '', facts: [['From', 'Grazing land']] }], // the drawing fades out over this one
    },
  ]),
});
