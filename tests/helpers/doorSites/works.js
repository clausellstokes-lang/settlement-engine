/**
 * tests/helpers/doorSites/works.js — DOORS 5's sites (the places where a closed feature
 * could still be worked or is offered as a next step; src/lib/underDevelopment.js, the
 * owner's order of 2026-12-06). One row per place changed. The join unions every seat's
 * table; one walker reads them all.
 *
 * Row: { file: a path under src/, doors: registry names, cure: 'withheld'|'marked'|'door'|'draw', what }.
 */
export const DOOR_SITES = Object.freeze([
  {
    file: 'src/components/surveyor/SurveyorWorkshop.jsx',
    doors: ['custom-content', 'realm'],
    cure: 'door',
    what: "the workshop's Content, Corpus and Run stages, and Build routed to its realm scope",
  },
  {
    file: 'src/components/surveyor/ConstructionPanel.jsx',
    doors: ['realm'],
    cure: 'withheld',
    what: "the Build stage's Realm scope",
  },
  { file: 'src/components/settlement/NextActionRail.jsx', doors: ['realm'], cure: 'withheld', what: 'the two Realm steps of the rail' },
  { file: 'src/components/settlementDetail/useNextActionRailHandlers.js', doors: ['realm'], cure: 'withheld', what: "the rail's way into the Realm" },
  { file: 'src/components/CommandPalette.jsx', doors: ['realm'], cure: 'withheld', what: 'the eight map lens commands' },
  { file: 'src/components/settlement/FaithSection.jsx', doors: ['realm'], cure: 'withheld', what: 'the living pantheon upsell and its control' },
  { file: 'src/components/settlementDetail/CharterRoadCard.jsx', doors: ['realm'], cure: 'withheld', what: 'the charter-road card' },
  { file: 'src/components/settlementDetail/SettlementDetailLinkNeighbourCard.jsx', doors: ['realm'], cure: 'withheld', what: 'the "Charter a road" tab of the link-a-neighbour card' },
  { file: 'src/components/account/AccountPreferencesSection.jsx', doors: ['realm'], cure: 'withheld', what: 'the campaign map auto-save control' },
  { file: 'src/store/settlementRegenAction.js', doors: ['realm'], cure: 'withheld', what: 'the regen burst pricing moment' },
  { file: 'src/components/screen/DmScreen.jsx', doors: ['realm'], cure: 'withheld', what: "the DM Screen's letter under Session prep, the Auspice and the temper picker (D10, D11, D12), and the empty line's auspices" },
  { file: 'src/components/new/tabs/RumorsTab.jsx', doors: ['realm'], cure: 'marked', what: "the Rumors teaser: the mark ends its paragraph and the launch pill is not drawn (row 10, E-51 point 5 (a))" },
  { file: 'src/components/library/LibraryToolbar.jsx', doors: ['realm', 'custom-content'], cure: 'withheld', what: "the Library's chips At war (the Realm) and Has deity (the Realm and custom content), neither drawn nor applied (row 13, E-51 point 5 (d))" },
  { file: 'src/copy/sectionHelp.js', doors: ['realm'], cure: 'withheld', what: "the Systems Health vintage promises no re-judging while the Realm is closed, where its words are made (X4, N-52 point 4 (a))" },
  { file: 'src/components/new/tabs/WarTab.jsx', doors: ['realm'], cure: 'marked', what: "the War teaser: the mark ends its paragraph and the launch pill is not drawn (U4, E-51 point 5 (a))" },
  { file: 'src/pdf/variants.js', doors: ['realm'], cure: 'withheld', what: "the export picker's Campaign State line leaves out the living world, the war front and the pantheon, where its words are made (X6, N-52 point 4 (c))" },
  { file: 'src/components/gallery/galleryUtils.js', doors: ['realm', 'custom-content'], cure: 'withheld', what: "the Gallery's filter Has patron deity (the Realm and custom content), neither drawn, counted nor sent with the query (U3, E-51 point 5 (d))" },
  { file: 'src/lib/galleryHubs.js', doors: ['realm'], cure: 'withheld', what: "the Gallery's collection Settlements at war, its link under More collections, its page and its line of the site map (NEW WORDS 3, the second pass's row 145)" },
  { file: 'src/lib/pricingMoments.js', doors: ['realm'], cure: 'withheld', what: "the two cards that name the paid tier leave the neighbour network and the living realm out (rows 14 and N2, E-51 point 5 (c))" },
  { file: 'src/lib/seo.js', doors: ['realm', 'share-maps', 'share-campaign'], cure: 'withheld', what: "the three search lines (the Guide's, the Gallery's, every page's default) leave the living world and shared realms out, where they are made and so on every baked page (row 5, (j))" },
  { file: 'src/components/howto/AboutManifesto.jsx', doors: ['realm'], cure: 'marked', what: "the About page's section When time passes: the mark under its heading (U1, (g))" },
  { file: 'src/components/new/tabs/DefenseTab.jsx', doors: ['realm'], cure: 'withheld', what: "the threat caption leaves out its clause on re-judging as the campaign goes on, where its words are made (DOORS 27, X3)" },
  { file: 'src/pdf/sections/DefenseSecurity.jsx', doors: ['realm'], cure: 'withheld', what: "the PDF's threat caption leaves out the same clause, where its words are made (DOORS 27, X3)" },
  // LEFT 2026-12-25: src/components/OutputContainer.jsx, the tab of an empty chronicle: the Chronicle stands on the maker's Notes tab since 92dbd4f13a, and the file asks nothing.
  // LISTED 2026-12-22 (RUN 2): five files, four of them left that ask the registry since the second pass and MEND 1.
  { file: 'src/components/compendium/CompendiumGlobalSearch.jsx', doors: ['realm', 'custom-content'], cure: 'marked', what: "a found entry of a closed page: the mark after its name" },
  { file: 'src/components/settlements/CampaignFolder.jsx', doors: ['realm'], cure: 'withheld', what: "the campaign folder's links between settlements and its Import notes (MEND 1 (F8))" },
  { file: 'src/components/settlements/SettlementCard.jsx', doors: ['realm'], cure: 'withheld', what: "what a link does to a settlement, and the changes it carries, on the Library's card (MEND 1 (J))" },
  { file: 'src/config/pageBackgrounds.js', doors: ['custom-content'], cure: 'withheld', what: "the custom content page's own paper and width (row 1447)" },
  // LISTED 2026-12-23 (RUN 13): the developer page's new tab (ee73527b65).
  { file: 'src/components/admin/usage/PeopleTab.jsx', doors: ['realm'], cure: 'withheld', what: "the staff's figures about worlds, on What people do" },
]);
