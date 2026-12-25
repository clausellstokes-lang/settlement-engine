/**
 * THE PROOF: what the Economics page names, chain by chain and list by list, over whole settlements.
 *
 *   node docs/chair/2026-12-25/economics-true/proof/measure.mjs                  this tree
 *   node docs/chair/2026-12-25/economics-true/proof/measure.mjs --root ../before  another tree of the same repository (its
 *                                                                                 forge and its printing, judged by this tree's table)
 *   --each 84   settlements of each of the six sizes; each is forged calm, in a famine and under a siege
 *
 * The judge is this file's own: it asks the record and the one table, and none of the readers it judges.
 */
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const HERE = fileURLToPath(new URL('../../../../../', import.meta.url));
const arg = (name, or) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : or; };
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const LANES = 4;

/** The marks a printed good carries, aside. */
const bare = (label) => String(label).replace(/(?:\s*\([^)]*\))+$/, '');

async function measure({ root, each, lane }) {
  const from = (base) => (path) => import(pathToFileURL(resolve(base, path)).href);
  const that = from(root), here = from(HERE);
  const { birthConfig, loadGenerationLawPayloads } = await that('src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await that('src/store/configSlice.js');
  const { generateSettlementPipeline } = await that('src/generators/generateSettlementPipeline.js');
  const { tradeListsAsPrinted } = await that('src/domain/display/tradeListDisplay.js');
  const crisis = await that('src/domain/display/economicsCrisisMarks.js');
  const { neededNamesOf } = await that('src/domain/display/criticalImportsShown.js');
  const { servicesShownOf, townOffersOf } = await that('src/domain/display/townOffers.js');
  const page = await that('src/domain/display/chainsOnPage.js').catch(() => null);
  const { DERIVED_OFFERS, OFFER_FAMILIES, outputKindOf } = await here('src/data/townOffers.js');
  const { PASSING_TRADE, PASSING_ROUTES } = await here('src/data/passingTrade.js');
  const { SUPPLY_GOODS } = await here('src/data/supplyGoods.js');
  const { RESOURCE_DATA } = await here('src/data/resourceData.js');
  const { chainCarrierOf } = await here('src/domain/facts/chainCarrier.js');
  await loadGenerationLawPayloads();
  const tally = {};
  const add = (key, what) => { const t = (tally[key] ??= {}); t[what] = (t[what] ?? 0) + 1; };

  for (const size of SIZES) for (let i = lane; i < each; i += LANES) for (const stress of [null, 'famine', 'under_siege']) {
    const config = birthConfig({ ...DEFAULT_CONFIG, settType: size, ...(stress ? { selectedStresses: [stress], selectedStressesRandom: false } : {}) });
    const town = generateSettlementPipeline(config, null, { seed: `econ-true-${size}-${i}`, customContent: {} });
    const eco = town.economicState;
    add('settlements', 'forged');
    const live = new Set((town.institutions ?? []).filter((h) => !h.removed && h.status !== 'destroyed').map((h) => String(h.name).toLowerCase()));
    const route = String(town.config?.tradeRouteAccess ?? '');
    const lists = tradeListsAsPrinted(town, { audience: 'player' });
    const chains = page ? page.chainsOnPage(town) : eco.activeChains;
    /** Whether a trading institution of the ware stands where its goods pass. */
    const tradedHere = (row) => row.trades.some((h) => live.has(h.toLowerCase())) && (row.arcane ? true : PASSING_ROUTES.includes(route));

    for (const audience of ['player', 'owner']) {
      // each row by the name the page prints and by the catalogue's own (a culture may call "Gladiator training" "Fighter training")
      const offers = [...Object.values(servicesShownOf(town, { audience })).flat(), ...townOffersOf(town, { audience })];
      const rows = new Set(offers.map((s) => String(s?.name ?? s).toLowerCase()));
      const sold = (label) => Object.entries(OFFER_FAMILIES).filter(([, f]) => f.labels.some((l) => l.toLowerCase() === label.toLowerCase()))
        .some(([key, f]) => [...f.services, ...DERIVED_OFFERS.filter((d) => d.family === key).map((d) => d.name)].some((s) => rows.has(s.toLowerCase()))
          || Object.entries(f.at ?? {}).some(([house, names]) => offers.some((o) => o.institution === house && names.includes(o.name))));
      const seen = [...tradeListsAsPrinted(town, { audience }).exports.map(bare)];
      for (const chain of chains) seen.push(...crisis.chainOutputsOnCard(chain, town, { audience }).slice(0, 3));
      for (const svc of eco.institutionalServices ?? []) seen.push(...(crisis.serviceOutputsOnCard ? crisis.serviceOutputsOnCard(svc, town, { audience }).slice(0, 3) : [svc.output].filter(Boolean)));
      const untrue = [...new Set(seen)].filter((name) => outputKindOf(name) === 'service' && !rows.has(name.toLowerCase()) && !sold(name));
      for (const name of untrue) add(`1. services Economics names and Services does not list (${audience})`, name);
      if (untrue.length) add('1. settlements with such a service', audience);
    }
    for (const chain of chains) {
      const row = PASSING_TRADE[chain.chainId];
      const house = ['own', 'substitute'].includes(chainCarrierOf(chain, town).kind);
      const ground = chain.resourceKey && (town.config?.nearbyResources ?? []).includes(chain.resourceKey);
      const maker = row && row.makes.some((h) => live.has(h.toLowerCase()));
      const bought = maker && [...lists.arriving, ...lists.imports].some((g) => [...row.bought.flatMap((key) => SUPPLY_GOODS[key].names), ...(row.from?.goods ?? [])].some((n) => n.toLowerCase() === bare(g).toLowerCase()));
      // any chain of any ground: its own, a stand-in, bought in (by the trade lists' own words), or carried through
      const known = [...lists.arriving, ...lists.imports].map((g) => bare(g).toLowerCase());
      const wants = [chain.resource, ...(RESOURCE_DATA[chain.resourceKey]?.commodities ?? [])].map((w) => String(w ?? '').replace(/_/g, ' ').toLowerCase()).filter(Boolean);
      if (!row && chain.resourceKey && !ground && !chain.substituteActive && !(RESOURCE_DATA[chain.resourceKey]?.requires ?? []).includes(route)
        && !(chain.chainId === 'crossroads_trade' && PASSING_ROUTES.includes(route)) && !known.some((g) => wants.some((w) => g.includes(w)))) add('2. chains shown on nothing the settlement has, buys or carries through', chain.chainId);
      if (row && !house && !ground && !bought && !tradedHere(row)) add('2. chains shown on nothing the settlement has, buys or carries through', chain.chainId);
      if (chain.passes ?? (row && !house && chain.status === 'entrepot')) {
        add('4. wares passing through (chains marked Transit)', chain.chainId);
        if (!row || !tradedHere(row)) add('3. passing goods with no trading institution for them', chain.chainId);
      }
      if (!crisis.chainOutputsOnCard(chain, town, { audience: 'player' }).length) add('6. cards with no line of what they make', chain.chainId);
    }
    if (page) for (const chain of eco.activeChains) if (!chains.some((c) => c.chainId === chain.chainId && c.needKey === chain.needKey)) add('5. chains left off the page', chain.chainId);
    for (const good of [...lists.exports, ...eco.primaryExports]) if (outputKindOf(good.replace(/(?:\s*\((?:transit|naval route only|taxed by occupation)\))+$/, '')) === null) add('8. export names in neither kind', bare(good));
    for (const good of lists.exports.filter((g) => /\(transit\)/.test(g))) add('4. exports with the transit mark', bare(good));
    if ((lists.needed ?? []).length && !neededNamesOf(lists.needed).length) add('7. "Needed, and not brought in" with nothing behind it in the raw list', page ? 'not printed' : 'printed');
  }
  return tally;
}

if (isMainThread) {
  const root = resolve(arg('--root', HERE)), each = Number(arg('--each', 84));
  const parts = await Promise.all(Array.from({ length: LANES }, (_, lane) => new Promise((done, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { root, each, lane } });
    w.once('message', done); w.once('error', fail);
  })));
  const all = {};
  for (const part of parts) for (const [key, t] of Object.entries(part)) for (const [what, n] of Object.entries(t)) { (all[key] ??= {})[what] = (all[key][what] ?? 0) + n; }
  for (const key of Object.keys(all).sort()) {
    const rows = Object.entries(all[key]).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    console.log(`${key}: ${rows.reduce((n, [, v]) => n + v, 0)}`);
    for (const [what, n] of rows) console.log(`    ${n}  ${what}`);
  }
} else {
  parentPort.postMessage(await measure(workerData));
}
