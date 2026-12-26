/**
 * sampleSettlements.js: THE SITE'S OWN SAMPLE SETTLEMENTS, as their cards say them.
 *
 * Each row is a card and what its settlement is forged from: its seed and its settings. The settlement itself stands in
 * data/samples/<name>.record.json (scripts/sample-records.mjs), and the card's "Visit" leads to its page in the Gallery,
 * the same for everybody (primitives/VisitSample.jsx). A record is a chunk of its own, fetched by that page alone, so the
 * cards stay teasers; a change of the forge is a change of the record, which tests/data/sampleRecords.test.js tells.
 *
 * NARRATIVE PARITY (W5, owner order 2026-07-21, ledger 707b7d5a): each card
 * is a REAL generation. Its seed+config were seed-hunted through the live
 * generateSettlementPipeline until the generated FACTS carried the card's
 * bones, then the teaser was rewritten to the generated truth — the same
 * narrative-parity discipline the dossier obeys, applied to marketing. The
 * seeds are quoted forever; changing a config or seed re-derives a different
 * settlement and the teaser must be re-matched.
 *
 * EVERY CLAUSE OF A TEASER AND EVERY TAG IS TRUE OF THE RECORD (tests/data/foundingWorldBones.test.js). Until 2026-12-25 a
 * press forged a settlement of the presser's own, so each promise also had to hold in at least 19 of 20 of those (the
 * chair's ruling N8, 2026-11-10); the notes on the rows below tell what was measured then.
 *
 * Each sample carries:
 *   - id        — stable identifier
 *   - name      — display name shown on the card
 *   - tier      — settlement tier ('hamlet' | 'village' | 'town' | 'city' | 'capital')
 *   - terrain   — one-word terrain hint for the card subtitle
 *   - teaser    — single-sentence character pitch (italic, parchment serif)
 *   - tags      — 3-4 chip-style tags to set expectations
 *   - config    — what its settlement is forged from. Must be the live generator config shape that
 *                 resolveConfig() actually reads: flat priority* weights
 *                 (priorityMilitary / priorityReligion / priorityEconomy
 *                 / priorityCriminal / priorityMagic), a terrainOverride,
 *                 and a bounded monsterThreat tier — NOT a nested
 *                 `sliders` object or a `nearbyTerrain` key (the engine
 *                 ignores both). Each config also pins `culture` and
 *                 `customName` (real wizard dials) so the settlement's names and
 *                 settlement name match the card, and MAY pin nearby-resource
 *                 state (Black Crag marks iron `depleted`, Cnocby its mountain
 *                 timber) when a defining resource trait must not ride
 *                 the random depletion roll. Plus the sample's own seed
 *                 (Cnocby's is the home page's: lib/sampleVisit.js).
 */

export const SAMPLE_SETTLEMENTS = Object.freeze([
  {
    id:      'sample-cnocby',
    name:    'Cnocby',
    tier:    'village',
    terrain: 'mountain',
    teaser:  'A mountain village on a through road. The good timber was cut faster than it could grow back, and the village lives by its farms, common grazing and mill.',
    tags:    ['Mountain road', 'Exhausted timber', 'Farms and grazing'],
    config: {
      settType:         'village',
      tradeRouteAccess: 'road',
      terrainOverride:  'mountain',
      monsterThreat:    'heartland',
      culture:          'celtic',
      customName:       'Cnocby',
      // lf-033's resolved priority roll, kept exactly — the landing's Cnocby is
      // the town these five numbers make.
      priorityMilitary: 47,
      priorityReligion: 23,
      priorityEconomy:  49,
      priorityCriminal: 64,
      priorityMagic:    21,
      nearbyResourcesRandom: false,
      nearbyResources:       ['mountain_timber', 'alpine_pasture', 'hunting_grounds', 'ancient_grove', 'stone_quarry'],
      nearbyResourcesState:  { mountain_timber: 'depleted' },
      seed:                  'cnocby-033a',
    },
  },
  {
    id:      'sample-mossgate',
    name:    'Mossgate',
    tier:    'town',
    terrain: 'coastal',
    // RE-MATCHED 2026-11-10 (N8; the old teaser, verbatim, is kept in
    // docs/chair/2026-11-10/FOUNDING-WORLDS-2026-11-10.md): the council-temple quarrel
    // held in 16 of 20 forks, the contested council in 14 and the guilds' quiet profit
    // in 15, and no dial pins a faction or a conflict; "rain-grey" was colour no field
    // holds. What every fork carries: the docks and the harbour master (20/20), and the
    // Merchant Guilds and the Religious Authorities both as powers (19/20, 97/100).
    // RE-MATCHED 2026-12-23 (the owner: Cnocby, Mossgate and Black Crag again, because the system has changed). For one
    // day the card promised the merchants alone. Of 100 towns forged today at these dials, the merchants and the church
    // are both among the three strongest powers in 100, "Iron" stands among what is bought in in 100, and none has any
    // iron of its own. Bars of iron are not promised: about one town in seven has a Smelter that works bought ore. The tag
    // "Merchant guilds" left: the guild house of that name stands in 78 of 100 and the power's name is "Merchants".
    teaser:  'The merchants and the church hold power in this harbour town. It has docks and a harbour master, and all its iron comes from elsewhere.',
    tags:    ['Coastal trade', 'Merchants and church', 'Imported iron'],
    config: {
      settType:         'town',
      tradeRouteAccess: 'port',
      terrainOverride:  'coastal',
      monsterThreat:    'heartland',
      culture:          'germanic',
      customName:       'Mossgate',
      priorityMilitary: 35,
      priorityReligion: 70,
      priorityEconomy:  68,
      priorityCriminal: 30,
      priorityMagic:    25,
      seed:             'mossgate-004',
    },
  },
  {
    id:      'sample-blackcrag',
    name:    'Black Crag',
    tier:    'city',
    terrain: 'mountain',
    // RE-MATCHED 2026-12-23 (the same order). "Built on iron" left the card: of 160 cities forged at these dials every one
    // tells that it was built where roads meet, and iron and metalwork is 2 to 5 of every 100 of its income. "Hold power"
    // left it too: the merchants, named "Merchants" by the city, are among its four strongest powers in 160 of 160, among
    // the three strongest in 151. The iron is worked out in 160, and 157 say so among what they buy in.
    teaser:  'A mountain city at a crossroads, where the merchants are a power and the iron mines are worked out.',
    tags:    ['Crossroads', 'Merchant power', 'Exhausted iron'],
    config: {
      settType:         'city',
      tradeRouteAccess: 'crossroads',
      terrainOverride:  'mountain',
      monsterThreat:    'frontier',
      culture:          'germanic',
      customName:       'Black Crag',
      priorityMilitary: 60,
      priorityReligion: 35,
      priorityEconomy:  78,
      priorityCriminal: 45,
      priorityMagic:    12,
      // The card's promise that the iron mines are worked out
      // must survive every user's fork, not just the canonical seed.
      // Iron presence + depletion are both random rolls, so under a pure seed
      // it held in only ~2 of 12 suffixed forks. Pin the nearby resources (a
      // real wizard dial — the four-state resource picker) with iron marked
      // DEPLETED; now it holds 12/12, deterministic and honest. The canonical
      // seed reads "Iron ore (local mines exhausted)" + a smelter starved of ore.
      nearbyResourcesRandom: false,
      nearbyResources:       ['iron_deposits', 'coal_deposits', 'stone_quarry', 'mountain_timber', 'alpine_pasture', 'crossroads_position'],
      nearbyResourcesState:  { iron_deposits: 'depleted' },
      // RE-HUNTED 2026-11-10 (the owner: "regeenrate mossgate, cnocby, and black
      // crag vwith the updated system"): at the engine of that day `blackcrag-016`
      // generated a city ruled by a "Noble Governorship", so "ruled by its
      // guild-masters" was no longer true of it. The hunt ran under this SAME
      // config, blackcrag-017 upward, and blackcrag-045 (the 29th tried) is the
      // first to carry every bone: a "Merchant Guild Council" governs, iron
      // depleted, a Mine and a Smelter, "Iron ore (local mines exhausted)". THEN THE
      // TEASER WAS RE-MATCHED (N8, the same day): the guild government held in 1 of
      // 20 FORKS at this config, and no dial pins a governing power, so "ruled by its
      // guild-masters" left the card for what the forks carry: the Merchant Guilds as
      // a power (20/20) and "Iron ore (local mines exhausted)" (20/20). The old
      // sentence, verbatim, is kept in docs/chair/2026-11-10/FOUNDING-WORLDS-2026-11-10.md.
      // A fork saved from the old seed keeps its own `_seed`
      // and its `_forkedFromSample: 'sample-blackcrag'`; nothing reads this seed
      // after the fork. tests/data/foundingWorldBones.test.js holds every card's bones.
      seed:                  'blackcrag-045',
    },
  },
  // ⛔ CNOCBY REPLACED THORNWELL HERE (owner order ODQ §934.30, 2026-09-19: "Have
  // Cnocby replace Thornwell in the create page and the library as well"). Cnocby
  // is the town the LANDING PAGE is built around — the landing fixture's seed
  // lf-033 (src/components/home/landingFixture.js), the one a visitor reads four
  // artifacts about before they ever reach /create. Offering them Thornwell at
  // the door meant the first forkable thing in the product was a place they had
  // never heard of, while the place they HAD just read about was unreachable.
  //
  // ⚠ THIS IS A CURATED SEED, NOT A COPY OF THE FIXTURE. Since 2026-12-25 "Visit
  // Cnocby" opens the fixture's own settlement (lib/sampleVisit.js); this seed tells only
  // the settlements saved before that day, each grown from it with its presser's own mark.
  // What the card shares with that settlement is the CHARACTER, which lives in the dials. These dials are lf-033's own RESOLVED
  // config, read off the fixture run: a celtic mountain village the road reaches,
  // heartland threat, and the criminal dial the highest of the five.
  //
  // ⚠ AND THE CARD'S ONE PROMISE IS PINNED, for Black Crag's reason. "The good
  // timber was cut out" is a depletion ROLL, so under a pure seed it would hold
  // in some forks and not others. nearbyResources + mountain_timber DEPLETED are
  // real wizard dials (the four-state resource picker), and with them the claim
  // holds 12/12 across suffixed forks (measured 2026-09-19). The inn, the market
  // and the faction conflict are NOT pinned and NOT promised: they held 6/12,
  // 8/12 and 8/12, so the teaser says nothing about them.
  //
  // ⚠ RE-MATCHED 2026-11-10 (N8; the old teaser, verbatim, is kept in
  // docs/chair/2026-11-10/FOUNDING-WORLDS-2026-11-10.md). The carters held in 8 of 20
  // forks and "whose cousin to ask" (any criminal institution or faction) in 1 of 20,
  // although the criminal dial is the highest of the five at 64: at village size the
  // dial does not deliver what its name says. "A generation ago" was a date no field
  // holds. What every fork carries: the road, the cut-out timber (in the dossier's
  // words, "cleared faster than they can regrow"), and Farmland, Common grazing land
  // and a Mill (20/20, 100/100).
]);

/**
 * SAMPLES NO PAGE DRAWS A CARD FOR (SAMPLE WORDS, 2026-12-25): a settlement the site knows as its own, with words written for it as for the three above,
 * whose card stands nowhere. A row is a row of the list above; `teaser` and `tags` may be left out. How one is added: docs/chair/2026-12-25/sample-words/STATE.md.
 */
export const SAMPLES_WITHOUT_CARD = Object.freeze(/** @type {Array<Omit<(typeof SAMPLE_SETTLEMENTS)[number], 'teaser' | 'tags' | 'config'> & { teaser?: string, tags?: string[], config: Record<string, any> }>} */ ([
  {
    // THE FILM'S VILLAGE (SAMPLES 4, 2026-12-26): what one press on "Forge a village" brings with nothing chosen on the form. The seed comes from such a
    // press, made by program along the button's own road. The form had drawn another name there; this one is a name the same form draws for the same
    // tradition (lib/formName.js), and no printed line hangs on it. The name and the seed are all that is told here; everything else is the form as it
    // opens. Its alehouse keeper rules; with the alehouse taken out, the toll-keeper does.
    id:      'sample-falkenbrook',
    name:    'Falkenbrook',
    tier:    'village',
    terrain: 'forest',
    config: {
      settType:   'village',
      customName: 'Falkenbrook',
      seed:       'my3pwy7y00j85hbo9xucxmqzs9apqytw6f0xd',
    },
  },
]));

/** Every sample of the site. What draws cards reads SAMPLE_SETTLEMENTS; whatever asks "is this one of ours" reads this. */
export const EVERY_SAMPLE = Object.freeze([...SAMPLE_SETTLEMENTS, ...SAMPLES_WITHOUT_CARD]);

/**
 * A sample's settings without its seed: the seed is a birth's own argument, never a settings key (the pipeline refuses one there).
 * @param {{ config?: Record<string, unknown> } | null | undefined} sample
 * @returns {Record<string, unknown>}
 */
export function sampleConfigOf(sample) {
  if (!sample || !sample.config) return {};
  const config = { ...sample.config };
  delete config.seed;
  return config;
}
