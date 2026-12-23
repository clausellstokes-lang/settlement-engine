/** forge-sample/site.mjs: every module of the site that the tool calls, in one place. Import after hooks.mjs. */
import './hooks.mjs';

/** The library of a browser with no server: the site's own local road, held in memory. */
const shelf = new Map();
globalThis.localStorage = /** @type {any} */ ({
  getItem: (/** @type {string} */ k) => (shelf.has(k) ? shelf.get(k) : null), setItem: (/** @type {string} */ k, /** @type {any} */ v) => { shelf.set(k, String(v)); },
  removeItem: (/** @type {string} */ k) => { shelf.delete(k); }, clear: () => shelf.clear(), key: (/** @type {number} */ i) => [...shelf.keys()][i] ?? null, get length() { return shelf.size; },
});

const at = (/** @type {string} */ path) => import(new URL(`../../src/${path}`, import.meta.url).href);
const names = {
  store: 'store/index.js', selectors: 'store/selectors.js', config: 'store/configSlice.js', session: 'store/townEditSession.js',
  panel: 'components/ConfigurationPanel.jsx', services: 'components/ServicesTogglePanel.jsx', goods: 'components/TradeDynamicsPanel.jsx',
  standing: 'components/generate/institutionStanding.js', goodsStanding: 'components/generate/goodsStanding.js', presets: 'components/generate/characterPresets.js', formName: 'lib/formName.js', prng: 'kernel/prng.js',
  stress: 'data/stressTypes.js', terrain: 'generators/terrainHelpers.js', constants: 'data/constants.js', content: 'domain/generationContentProfile.js', magic: 'domain/magicFilter.js', lookups: 'generators/lookups.js',
  goodsData: 'data/tradeGoodsData.js', development: 'lib/underDevelopment.js',
  law: 'domain/density/densityCreateBoundary.js', door: 'domain/townEdit/door.js', kinds: 'domain/townEdit/kindTable.js', delta: 'domain/townEdit/delta.js',
  institutionChoices: 'domain/townEdit/institutionChoices.js', institutionFit: 'domain/townEdit/institutionFit.js', crisisChoices: 'domain/townEdit/crisisChoices.js', goodFit: 'domain/townEdit/goodFit.js', goodsListed: 'domain/townEdit/goodsListed.js', importFit: 'domain/townEdit/importFit.js', houseGoods: 'domain/townEdit/houseGoods.js',
  held: 'components/townPages/heldNames.js', picked: 'components/townPages/pickedNames.js', sliders: 'components/townPages/backsSliders.js', removal: 'domain/townEdit/removalStep.js',
  attribute: 'domain/townEdit/personAttribute.js', addPerson: 'domain/townEdit/addPerson.js', backs: 'domain/dossier/powerSupport.js',
  rulers: 'domain/townEdit/rulerChoose.js', governments: 'domain/townEdit/governmentChoose.js', record: 'domain/seat/governmentRecord.js', ties: 'domain/townEdit/setTie.js', quarrels: 'domain/townEdit/setQuarrel.js',
  rumourEdits: 'domain/rumors/rumourEdits.js', rumourWords: 'domain/rumors/rumorWords.js', townRumours: 'domain/rumors/townRumors.js', ready: 'domain/editKit/ready/index.js', live: 'domain/townEdit/namesStanding.js',
  saves: 'lib/saves.js', open: 'domain/openSettlement.js', usage: 'lib/usage.js', reasons: 'lib/usageReasons.js', tally: 'lib/suggestionTally.js', events: 'lib/analytics.js', forged: 'lib/forgedValues.js', mapEdits: 'domain/townMap/mapEdits.js',
  claims: 'domain/facts/claimExclusions.js', cultures: 'domain/cultureProfiles.js', worldFacts: 'data/worldFactOptions.js', catalog: 'data/institutionalCatalog.js', crisisKind: 'domain/facts/crisisKind.js',
  pushed: 'domain/townEdit/pushedPowers.js', atoms: 'domain/facts/factVocabulary.js', answered: 'domain/facts/factsAnswered.js', graph: 'generators/generationReceiptJudgments.js', coherence: 'generators/generationCoherence.js',
  own: 'domain/editKit/ownWords.js', parts: 'domain/editKit/partFields.js', seat: 'domain/dossier/seatHolder.js', roster: 'domain/institutions/institutionRoster.js',
  moments: 'store/saveMoments.js', pdf: 'pdf/SettlementPDF.jsx',
};

/** @type {Record<keyof typeof names, any>} */
export const site = /** @type {any} */ ({});
/** The site, loaded once. */
export async function openSite() {
  if (site.store) return site;
  const said = { warn: console.warn, error: console.error };
  for (const [name, path] of Object.entries(names)) /** @type {any} */ (site)[name] = await at(path);
  site.saves = site.saves.saves;
  Object.assign(console, said);
  await site.law.loadGenerationLawPayloads();
  // a member's page: every size and every setting is open (a visitor's forge has no settings: it is a town left to chance)
  site.store.useStore.setState((/** @type {any} */ d) => { d.auth = { ...d.auth, user: { id: 'sample' }, tier: 'premium', role: 'user' }; });
  return site;
}
export const get = () => site.store.useStore.getState();
export const set = (/** @type {any} */ fn) => site.store.useStore.setState(fn);
export const emptyShelf = () => shelf.clear();
