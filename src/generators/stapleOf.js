/**
 * stapleOf.js: WHAT A PLACE'S STAPLE IS, the one reader (STAPLE BUILD 1, unit U1; the chair's reading E-142 point 5
 * (B), E-143 point 5 (A) amended, (B) and (C), and the rulings of E-144 point 3 (a) and (b); the measure is STAPLE
 * MEASURE 1's report, its (3), (3b) and (4)).
 *
 * A leaf beside foodLand.js. PURE: a function of the facts handed in; it draws no random number and imports nothing.
 * One reader serves three questions:
 *   - THE NEED: does the place farm its staple, buy it, or (a thorp, a hamlet or a village only) live on a substitute
 *     source its land gives, by the one test of the report's (3);
 *   - THE MIX: the staple's shares of the three grains of the closed list, by culture and wet land;
 *   - THE KINDS: a starch, an animal food and plants, against the kinds a place of its size is expected to have.
 *
 * Every figure below is a STARTING FIGURE of the chair's reading, built here and measured by the unit's field proof.
 * An old saved town has no stored staple: `STAPLE_OF_AN_OLD_TOWN` is how it reads, bread grain, farmed, as today.
 */

/** THE CLOSED LIST OF STAPLE GRAINS (E-144 point 3 (b)): bread grain, rice, maize. Nothing else is a staple grain. */
export const STAPLE_GRAINS = Object.freeze(/** @type {const} */ (['bread_grain', 'rice', 'maize']));

/** The tiers in order of size, smallest first. */
const TIERS = Object.freeze(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const rankOf = (/** @type {unknown} */ tier) => TIERS.indexOf(String(tier));
const SMALL = Object.freeze(['thorp', 'hamlet', 'village']);

/**
 * THE CEILINGS (E-143 point 5 (C)): the largest place a wild source can feed as its main food alone. Fish reaches a
 * village only where the fishing is rich (the land rolled a fishery), else a hamlet. Grain and rice have none.
 */
export const WILD_SOURCE_CEILINGS = Object.freeze({
  game: 'thorp',
  livestock: 'hamlet',
  fish: Object.freeze({ rich: 'village', poor: 'hamlet' }),
});

/** The land that makes a fishery rich (a fish row on water without one feeds a place, but is not rich). */
const RICH_FISHERY = Object.freeze(['fishing_grounds', 'river_fish']);

/**
 * THE KINDS EXPECTED BY SIZE (E-143 point 5 (C)): a thorp one (marked lean), a hamlet two, a village three, a town and
 * above three, a starch among them.
 */
export const EXPECTED_KINDS = Object.freeze({ thorp: 1, hamlet: 2, village: 3, town: 3, city: 3, metropolis: 3 });

/**
 * THE LEANINGS (E-142 point 5 (B), E-144 point 3 (b)): the culture profiles that lean to a grain other than bread
 * grain. Every other profile, and a place with no culture, leans to bread grain.
 */
export const STAPLE_LEANINGS = Object.freeze({ east_asian: 'rice', south_asian: 'rice', mesoamerican: 'maize' });

/**
 * THE RICE KEYS' WET GROUND (STAPLE BUILD 5, U5's second cut; the eighteenth chair's ruling (c) of 00:26 UTC on
 * 2026-12-13, E-150 point 3 (a), held for every rice key by N-1 point 3): for a rice-leaning key the ground is wet for the
 * mix on these terrains, paddy fed by the monsoon, tanks or canals, for which the engine holds no fact, so terrain carries
 * it. WIDER, NEVER NARROWER (the nineteenth chair's amendment, N-19): the ground the strict reading calls wet stays wet for
 * a rice key on any terrain; hills, forest, mountain and desert are otherwise dry. Every other key keeps the strict
 * reading, `isWetGround`.
 */
export const RICE_WET_TERRAINS = Object.freeze(['riverside', 'coastal', 'plains']);

/**
 * THE READER'S STARTING FIGURES, in whole per cent: the leaning grain's share where it can grow (the land's other grain
 * takes the rest), and the terrain's agricultureCapacity at which ground is workable (forest's 0.6), where gardens are
 * assumed, as is an oasis.
 */
export const STAPLE_FIGURES = Object.freeze({ leaningSharePct: 80, workableAgriculturePct: 60 });
const OASIS = Object.freeze(['oasis_water', 'date_palms']);
/** Foraging adds plants on forest, riverside and coastal land, and where the land rolled foraging areas. */
const FORAGE_TERRAINS = Object.freeze(['forest', 'riverside', 'coastal']);
/** The roster's field row (E-144 point 3 (a)): a starch where the ground is workable. */
const FIELD_ROWS = Object.freeze(['Subsistence farming', 'Farmland']);

/** What each kind is called in an import's name, where a route carries it. */
const BOUGHT_KIND_PATTERNS = Object.freeze({
  starch: /grain|rice|flour|bread|maize|hardtack/i,
  animal: /fish|meat|beef|pork|mutton|livestock|dairy|cheese|game\b|poultry|ghee/i,
  plants: /produce|vegetable|fruit|dates|olive oil|sesame oil/i,
});
const NOT_FOOD_IMPORT = /sacred|ritual|lamps|incense|undeclared|stolen/i;

/** How an old saved town, with no staple stored, reads: bread grain, farmed, exactly as today. */
export const STAPLE_OF_AN_OLD_TOWN = Object.freeze({
  need: 'farmed',
  substitute: null,
  mix: Object.freeze({ bread_grain: 1, rice: 0, maize: 0 }),
});

/**
 * @typedef {'bread_grain'|'rice'|'maize'} StapleGrain
 * @typedef {{ bread_grain: number, rice: number, maize: number }} StapleMix
 * @typedef {{ starch: boolean, animal: boolean, plants: boolean, bought: Array<'starch'|'animal'|'plants'> }} StapleKinds
 * @typedef {{ need: 'farmed'|'bought'|'substitute', substitute: 'fish'|'livestock'|'game'|null, mix: StapleMix,
 *   kinds: StapleKinds, expected: number, short: number, lean: boolean }} Staple
 */

/**
 * The largest tier a wild source can feed as the main food alone, or null for a source with no ceiling.
 * @param {unknown} source @param {ReadonlyArray<string>} available the land's available resource keys
 * @returns {string | null}
 */
export function ceilingOf(source, available) {
  if (source === 'game' || source === 'livestock') return WILD_SOURCE_CEILINGS[source];
  if (source === 'fish') return available.some((k) => RICH_FISHERY.includes(k)) ? WILD_SOURCE_CEILINGS.fish.rich : WILD_SOURCE_CEILINGS.fish.poor;
  return null;
}

/**
 * Is the ground wet (the chair's (B); there is no climate field, so wet land stands for wet): a fertile floodplain,
 * a riverside, or a coastal lowland with marshlands.
 * @param {string} terrain @param {ReadonlyArray<string>} available @returns {boolean}
 */
export function isWetGround(terrain, available) {
  return available.includes('fertile_floodplain') || terrain === 'riverside' || (terrain === 'coastal' && available.includes('marshlands'));
}

/**
 * One culture key's mix on this ground. The leaning grain takes its starting share where it can grow (rice only on wet
 * ground; maize and bread grain on any); the rest goes to the ground's other grain (rice on wet ground, unless rice is
 * the leaning; else bread grain). A rice-leaning key on dry ground, and every other key on dry ground, reads bread 1.
 * A rice key handed a terrain reads its ground wet where the strict reading does or on `RICE_WET_TERRAINS`; every other
 * key, and a rice key with no terrain handed, reads `wet`, the strict reading.
 * @param {unknown} key @param {boolean} wet @param {string=} terrain @returns {StapleMix}
 */
function mixOfKey(key, wet, terrain) {
  const lean = STAPLE_LEANINGS[/** @type {keyof typeof STAPLE_LEANINGS} */ (String(key))] || 'bread_grain';
  const onWet = wet || (lean === 'rice' && terrain !== undefined && RICE_WET_TERRAINS.includes(terrain));
  /** @type {StapleMix} */
  const mix = { bread_grain: 0, rice: 0, maize: 0 };
  // THE MAIZE KEY READS MAIZE ALONE, ON ANY GROUND (STAPLE BUILD 4, U5; N-12 point 5 (c), overruling E-147 point 2 for
  // this key alone): that world's bread is maize on every ground it settled, and no second grain rides beside it.
  if (lean === 'maize') { mix.maize = 1; return mix; }
  const leanGrows = lean !== 'rice' || onWet;
  if (!leanGrows) { mix.bread_grain = 1; return mix; }
  const other = onWet && lean !== 'rice' ? 'rice' : 'bread_grain';
  if (other === lean) { mix[lean] = 1; return mix; }
  mix[lean] += STAPLE_FIGURES.leaningSharePct / 100;
  mix[other] += (100 - STAPLE_FIGURES.leaningSharePct) / 100;
  return mix;
}

/**
 * The staple's mix: one key's, or a blend's average of its keys' (E-144 point 3 (b)), each key on its own ground. No
 * culture reads bread 1.
 * @param {{ key?: unknown, sourceKeys?: unknown } | null | undefined} culture @param {boolean} wet the strict reading
 * @param {string=} terrain the ground's terrain, read by the rice keys (U5's second cut) @returns {StapleMix}
 */
export function stapleMixOf(culture, wet, terrain) {
  const keys = Array.isArray(culture?.sourceKeys) && culture.sourceKeys.length ? culture.sourceKeys : culture?.key ? [culture.key] : [];
  if (!keys.length) return { ...STAPLE_OF_AN_OLD_TOWN.mix };
  /** @type {StapleMix} */
  const sum = { bread_grain: 0, rice: 0, maize: 0 };
  for (const key of keys) {
    const m = mixOfKey(key, wet, terrain);
    for (const g of STAPLE_GRAINS) sum[g] += m[g];
  }
  /** @type {StapleMix} */
  const out = { bread_grain: 0, rice: 0, maize: 0 };
  for (const g of STAPLE_GRAINS) out[g] = Math.round((sum[g] / keys.length) * 100) / 100;
  return out;
}

/**
 * THE ONE READER.
 * @param {{
 *   tier: string,
 *   foodSources?: ReadonlyArray<string>,
 *   grownShareOfNeed?: number,
 *   land?: { terrain?: string, agricultureCapacity?: number, available?: ReadonlyArray<string> },
 *   culture?: { key?: unknown, sourceKeys?: unknown } | null,
 *   routeConnected?: boolean,
 *   imports?: ReadonlyArray<unknown>,
 *   normalImportPct?: number,
 *   roster?: ReadonlyArray<string>,
 * }} input
 *   - `foodSources`: the food record's sources, largest first (foodLand.js);
 *   - `grownShareOfNeed`: what the land grows of the need it feeds itself, 1 = all (foodLand.js);
 *   - `land.available`: the available native resource keys (resourceSemantics.js);
 *   - `routeConnected`: a trade route reaches the place (tradeRouteSemantics.js :: hasTradeRouteConnection over the
 *     config's `tradeRouteAccess`, E-153 point 3 (a): road, river, port, crossroads and mountain pass are routes;
 *     isolated and none are not); a place on a route buys the animal and plant kinds it lacks (U4); under a siege the
 *     caller hands the route the siege leaves, isolated, so nothing is bought (E-158 point 4 (a));
 *   - `imports`: the primary import list; `normalImportPct`: the record's hinterland-and-trade share of the need;
 *   - `roster`: the roster's native names.
 * @returns {Staple}
 */
export function stapleOf(input) {
  const tier = String(input?.tier || 'village');
  const rank = rankOf(tier);
  const sources = Array.isArray(input?.foodSources) ? input.foodSources : [];
  const available = Array.isArray(input?.land?.available) ? input.land.available.map(String) : [];
  const terrain = String(input?.land?.terrain || 'plains');
  const agri = Number.isFinite(input?.land?.agricultureCapacity) ? Number(input?.land?.agricultureCapacity) : 1;
  const roster = Array.isArray(input?.roster) ? input.roster.map(String) : [];
  const routeConnected = input?.routeConnected === true;

  // ── THE KINDS (E-143 point 5 (C); E-144 point 3 (a): the field row on workable ground is a starch) ──
  const workable = Math.round(agri * 100) >= STAPLE_FIGURES.workableAgriculturePct || available.some((k) => OASIS.includes(k));
  const namesStarch = sources.includes('grain') || sources.includes('mill');
  // U4 again (E-158 point 4 (b)): a town and above on workable ground whose own land grows a share of the need it feeds
  // itself farms its starch there, as its food record counts that harvest, though its land rolled no grain fields.
  const growsStarch = rank >= 3 && workable && (Number(input?.grownShareOfNeed) || 0) > 0;
  const starch = namesStarch || (workable && roster.some((n) => FIELD_ROWS.includes(n))) || growsStarch;
  const animal = sources.some((s) => s === 'livestock' || s === 'fish' || s === 'game');
  const plants = workable || FORAGE_TERRAINS.includes(terrain) || available.includes('foraging_areas');
  /** @type {Set<'starch'|'animal'|'plants'>} */
  const bought = new Set();
  if (routeConnected) {
    for (const item of Array.isArray(input?.imports) ? input.imports : []) {
      if (typeof item !== 'string' || NOT_FOOD_IMPORT.test(item)) continue;
      for (const [kind, re] of Object.entries(BOUGHT_KIND_PATTERNS)) if (re.test(item)) bought.add(/** @type {'starch'|'animal'|'plants'} */ (kind));
    }
    // A town and above draws a share of its need from its hinterland: bought staple where it flows.
    if (rank >= 3 && (Number(input?.normalImportPct) || 0) > 0) bought.add('starch');
    // U4 (E-150 point 4, E-153 point 3 (a)): a place on a route buys the animal and plant kinds it lacks. A place with
    // no route draws on its own land alone.
    if (!animal) bought.add('animal');
    if (!plants) bought.add('plants');
  }
  const has = { starch: starch || bought.has('starch'), animal: animal || bought.has('animal'), plants: plants || bought.has('plants') };
  const count = Number(has.starch) + Number(has.animal) + Number(has.plants);
  const expected = EXPECTED_KINDS[/** @type {keyof typeof EXPECTED_KINDS} */ (tier)] ?? 3;
  const short = Math.max(0, expected - count);
  const lean = tier === 'thorp' && count === 1;

  // ── THE NEED (E-143 point 5 (A) amended: one test on need) ──
  /** @type {'farmed'|'bought'|'substitute'} */
  let need = 'farmed';
  /** @type {'fish'|'livestock'|'game'|null} */
  let substitute = null;
  if (rank >= 3) {
    need = namesStarch ? 'farmed' : 'bought';
  } else if (SMALL.includes(tier) && !namesStarch && sources.length) {
    // (i) no grain or mill source; (ii) the main source (the record's first) is wild and its ceiling reaches the tier;
    // (iii) the land, without the grain terms (none here, by (i)), grows all of the need it feeds itself.
    const main = sources[0];
    const ceiling = ceilingOf(main, available);
    // The share is read in whole per cent, as the food record prints its grown share.
    const grownPct = Math.round(100 * (Number(input?.grownShareOfNeed) || 0));
    if (ceiling !== null && rankOf(ceiling) >= rank && grownPct >= 100) {
      need = 'substitute';
      substitute = /** @type {'fish'|'livestock'|'game'} */ (main);
    }
  }

  return {
    need,
    substitute,
    mix: stapleMixOf(input?.culture, isWetGround(terrain, available), terrain),
    kinds: { starch, animal, plants, bought: [...bought].sort() },
    expected,
    short,
    lean,
  };
}

/**
 * THE ROWS KEPT BY THE BREAD SHARE (U5's third cut; STAPLE BUILD 1's start file, U5: "the mill row and the Bakers' chance
 * scale with the bread-grain share"; under the nineteenth chair's rule of 08:43 UTC on 2026-12-13, N-21 point 4: A HOUSE
 * THE STAPLE WITHHOLDS TAKES ITS DRAWS AS BEFORE AND IS WITHDRAWN AFTER EVERY DRAW). The Bakers are drawn at their
 * authored chance and then kept at the bread share, so the chance a place holds them is the authored chance times the
 * share, and no draw of the main stream moves. The mill rows are withdrawn where the share is nothing.
 */
export const BREAD_SHARE_ROWS = Object.freeze(['Bakers (5-15)']);

/**
 * Is bread grain the place's first grain: its share at least every other grain's (a tie at the top keeps it, N-21
 * point 4 (e)). @param {StapleMix} mix @returns {boolean}
 */
export function breadIsFirst(mix) {
  return mix.bread_grain >= mix.rice && mix.bread_grain >= mix.maize;
}

/**
 * Does a drawn row stand by the bread share? A row of `BREAD_SHARE_ROWS` stands where bread grain is the first grain
 * (the authored chance whole, N-19 point 4 (e)), else where `roll` (a draw on a stream of the row's own, in [0, 1)) falls
 * below the bread share; every other row stands. @param {string} name @param {StapleMix} mix @param {number} roll
 * @returns {boolean}
 */
export function keptByBreadShare(name, mix, roll) {
  return !BREAD_SHARE_ROWS.includes(name) || breadIsFirst(mix) || roll < mix.bread_grain;
}

/**
 * WHAT A PLACE THAT IS WITHHELD A MILL LIVES ON, in the roster step's line (N-10 point 7 (a): the line says what the place
 * lives on, and never that it is fed this year; accepted at N-19 point 4 (f)): a substitute source, or maize, which it
 * grinds at home.
 */
export const LIVES_ON_WORDS = Object.freeze({
  fish: 'the fish of its own waters',
  livestock: 'its own herds',
  game: 'the game of its own land',
  maize: 'maize, which it grinds at home',
  rice: 'rice, and bakes little bread',
  rice_and_maize: 'rice and maize, and bakes little bread',
});

/**
 * THE PLACE'S FIRST GRAIN: the grain whose share stands above every other's, or null where two share the top.
 * @param {StapleMix} mix @returns {StapleGrain | null}
 */
export function firstGrainOf(mix) {
  const top = Math.max(...STAPLE_GRAINS.map((g) => mix[g]));
  const first = STAPLE_GRAINS.filter((g) => mix[g] === top);
  return first.length === 1 ? first[0] : null;
}

/**
 * THE LINE A ROW THE STAPLE WITHHOLDS LEAVES (STAPLE BUILD 7, unit 3; N-25 point 3 (d), N-26 point 2 (f)): every withheld
 * row, the roster step's and the cascade's, the mill's and the Bakers' alike. THE SENTENCE NAMES THE PLACE'S FIRST GRAIN:
 * a place that lives on a substitute takes the substitute's sentence; a place whose first grain is maize the maize
 * sentence; whose first grain is rice, the rice sentence; where rice and maize tie at the top, bread grain below, the
 * one sentence of N-32 point 3. A place whose bread grain is first withholds no row and takes none. Each sentence is the
 * owner's to veto.
 * @param {string} tier @param {{ need: string, substitute?: string | null, mix: StapleMix }} staple
 * @returns {{ source: string, effect: 'withheld', reason: string } | null}
 */
export function stapleWithheldCause(tier, staple) {
  if (staple.need === 'substitute') return { source: 'staple.substitute', effect: 'withheld', reason: `This ${tier} lives on ${LIVES_ON_WORDS[/** @type {'fish'|'livestock'|'game'} */ (staple.substitute || 'game')]}.` };
  const first = firstGrainOf(staple.mix);
  // N-32 point 3: at a tie of the first grains with bread grain below (the one tie a withheld row can meet: rice with
  // maize), both rows take one sentence.
  const words = first === 'maize' || first === 'rice' ? LIVES_ON_WORDS[first] : first === null && staple.mix.rice === staple.mix.maize && staple.mix.rice > staple.mix.bread_grain ? LIVES_ON_WORDS.rice_and_maize : null;
  if (words === null) return null;
  return { source: 'staple.bread_share', effect: 'withheld', reason: `This ${tier} lives on ${words}.` };
}

/**
 * THE STORED STAPLE, READ (unit U2): the staple the food writer stored at `foodRecord.staple`, or, for an old town with
 * none stored, `STAPLE_OF_AN_OLD_TOWN`: bread grain, farmed, exactly as today. Nothing stored is moved to read it.
 * @param {{ staple?: unknown } | null | undefined} foodRecord
 */
export function storedStapleOf(foodRecord) {
  const staple = foodRecord && typeof foodRecord === 'object' ? foodRecord.staple : null;
  return staple && typeof staple === 'object' ? staple : STAPLE_OF_AN_OLD_TOWN;
}

/**
 * NO STORED LIST OF A CHAIN'S OR A RESOURCE'S HOUSES NAMES A WITHHELD HOUSE (STAPLE BUILD 8, unit 5 K7; N-33 point 2 (g)).
 * A list keeps every house a live row of the roster bears by name. Of the rest it drops a withheld row's own name and,
 * where a withheld row works a staple grain, every house that works the same grain (a mill by any of its names; a
 * sawmill or a fulling mill works none). The reader of a house's grain is handed in (`institutionalCatalog.js ::
 * worksStapleOf`), since this leaf imports nothing. Where nothing is withheld the list is returned as it came.
 * @param {unknown} names a stored list of house names
 * @param {ReadonlyArray<{ name?: unknown }> | null | undefined} withheld the rows the staple withheld, as the draw gave them
 * @param {ReadonlyArray<{ name?: unknown }> | null | undefined} roster the roster as it stands
 * @param {(name: string) => string | null} worksStaple the staple grain a house works, or null
 * @returns {unknown}
 */
export function housesNotWithheld(names, withheld, roster, worksStaple) {
  if (!Array.isArray(names) || !withheld?.length) return names;
  const live = new Set((roster || []).map((row) => String(row?.name ?? '')));
  const own = new Set(withheld.map((row) => String(row?.name ?? '')));
  const grains = new Set(withheld.map((row) => worksStaple(String(row?.name ?? ''))).filter(Boolean));
  return names.filter((name) => live.has(String(name)) || !(own.has(String(name)) || grains.has(worksStaple(String(name)))));
}

/**
 * THE BAKERS' BREAD WHERE BREAD GRAIN IS NOT THE FIRST GRAIN (STAPLE BUILD 13; the nineteenth chair's N-106 point 5 (b);
 * VETOABLE wording, the owner's): the "Fresh bread" line loses the sentence that calls bread the staple food of most
 * people, and nothing else of it moves. Keyed by the line's own text, so a maker's own line is never touched.
 */
export const BREAD_NOT_FIRST_LINES = Object.freeze({
  'Daily bread, which most people live on. Some of it is better than the rest.': 'Daily bread. Some of it is better than the rest.',
});

/**
 * A service's line as the place's staple lets it stand: its `BREAD_NOT_FIRST_LINES` twin where bread grain is not the
 * first grain (`breadIsFirst`: a tie at the top keeps bread), else the line as it came.
 * @param {unknown} desc @param {StapleMix} mix @returns {unknown}
 */
export function breadLineOf(desc, mix) {
  if (typeof desc !== 'string' || breadIsFirst(mix)) return desc;
  return BREAD_NOT_FIRST_LINES[/** @type {keyof typeof BREAD_NOT_FIRST_LINES} */ (desc)] ?? desc;
}
