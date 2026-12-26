/**
 * tests/helpers/round2TradeImports.js: EVERY IMPORT TAKEN OFF ALONE. A settlement as the forge button sends it; each line of its imports is then taken off by its
 * maker through the one door, by itself. What the sweep asks is that the place feels it: a house is short or stopped, a ware or a service is dearer. A line nobody
 * can feel stands in UNFELT by its words, each with its reason, or the account itself says why: another line brings the ware, the place makes most of what it uses,
 * it was as dear as anything gets before, or a siege had shut it out already.
 */
import { isDeepStrictEqual } from 'node:util';
import { SUPPLY_RECIPES } from '../../src/data/supplyRecipes.js';
import { GOODS_TABLE } from '../../src/data/goodsTable.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { exportToday } from '../../src/domain/display/tradeToday.js';
import { PRICE_STEPS } from '../../src/domain/display/priceWords.js';
import { goodsAccountOf } from '../../src/domain/supply/goodsAccount.js';
import { struckByLabel, WARE_OF_GOOD, waresBroughtBy } from '../../src/domain/supply/goodsTownInputs.js';
import { finishedGoodsTownOf } from '../../src/domain/supply/settlePrices.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { button } from './round2Trade.js';

/** The lines that nobody can feel, and why. @type {ReadonlyArray<readonly [RegExp, string]>} */
export const UNFELT = Object.freeze([
  [/^Warehousing and logistics services$/, 'a service, not a good: nobody here works with it'],
  [/^Capital$/, 'money lent, not a good: nobody here works with it'],
  [/^Bulk raw materials and agricultural goods$/, 'words for every good at once: each comes under its own line'],
  [/^(?:Stolen|Forged|Contraband|Undeclared|Smuggled|Untaxed|Counterfeit|Debased|Opium|Enslaved)\b|smuggled past the toll$/, 'thieves\' own trade: no honest house works with it'],
  [/^(?:Fine cacao|Cacao in bulk|Kola nuts|Shea butter in bulk|Olive oil for sacred lamps|Ivory|Obsidian for sacrifice|Civet musk|Copal and rubber for sealing|Rare spices as reagents|Lead for pipe organs|Calligraphy tools and inks|Rune-worthy bone and antler|Carved rune materials)$/, 'a want of one power: no house in the catalogue works with it, and nobody else buys it'],
  [/^Luxury (?:textiles and exotic )?goods$/, 'bought with coin to spare: only a fine shop would miss it, and none is here'],
]);

const list = (/** @type {any} */ v) => (Array.isArray(v) ? v : []);
const nameOf = (/** @type {any} */ x) => String(typeof x === 'string' ? x : x?.label ?? x?.name ?? '');
const rank = (/** @type {unknown} */ step) => PRICE_STEPS.indexOf(/** @type {any} */ (step ?? 'usual'));
const wire = (/** @type {any} */ s) => JSON.parse(JSON.stringify(s));
const accountOf = (/** @type {any} */ s) => goodsAccountOf(finishedGoodsTownOf(s, s.economicState.foodSecurity));
const STATES = ['bought', 'short', 'stopped'];
const short = (/** @type {any} */ mark) => mark?.state === 'short' || mark?.state === 'stopped';

/** What a place says of its goods, each thing with how bad it is. @param {any} s */
function toldOf(s) {
  const eco = s.economicState;
  /** @type {Map<string, number>} */ const told = new Map();
  for (const { ware, step } of list(eco.priceSteps)) told.set(`price of ${ware}`, rank(step));
  for (const mark of list(eco.supplyMarks)) told.set(`mark of ${mark.house}`, short(mark) ? 10 + STATES.indexOf(mark.state) : 0);
  for (const row of Object.values(s.availableServices ?? {}).flatMap(list)) if (PRICE_STEPS.includes(row?.price)) told.set(`${row.name} at ${row.institution}`, rank(row.price));
  return told;
}
const USUAL = rank('usual');
/** What is worse than it was. @param {any} s @param {any} now */
function worseIn(s, now) {
  const was = toldOf(s);
  return [...toldOf(now)].filter(([what, bad]) => bad > (was.get(what) ?? (what.startsWith('mark') ? 0 : USUAL))).map(([what]) => what);
}

/** @typedef {{ silent: string[], cheaper: string[], unmarked: string[], homespun: string[], joined: string[], back: string[], passing: string[], asked: number }} Findings */
/**
 * @param {string} size @param {ReadonlyArray<number>} births
 * @returns {Promise<Findings>} each fault as `birth: line`
 */
export async function importsTakenOff(size, births) {
  await loadGenerationLawPayloads();
  /** @type {Findings} */ const out = { silent: [], cheaper: [], unmarked: [], homespun: [], joined: [], back: [], passing: [], asked: 0 };
  for (const i of births) {
    const s = wire(generateSettlementPipeline(birthConfig(button(size)), null, { seed: `r2i-${size}-${i}`, customContent: {} }));
    const labels = list(s.economicState.primaryImports).map(nameOf);
    const change = (/** @type {any} */ of, /** @type {string} */ kind, /** @type {string} */ label) => { const done = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: of }, { kind, label })); return done.ok ? wire(done.town.settlement) : null; };
    const steps = (/** @type {any} */ of, /** @type {string} */ ware) => rank(list(of.economicState.priceSteps).find((row) => row.ware === ware)?.step);
    const marks = (/** @type {any} */ of) => new Map(list(of.economicState.supplyMarks).map((mark) => [mark.house, mark]));
    labels.forEach((label, at) => {
      const now = change(s, 'remove-import', label);
      if (!now) return;
      out.asked += 1;
      const here = `${i}: ${label}`, off = struckByLabel(now.config, now.economicState.primaryImports).flatMap(({ wares }) => wares);
      const { goods, plan } = accountOf(now);
      /** How much of what is asked of it is there; mills get of the harvest what bread takes. @param {string} w */
      const thereOf = (w) => (w === 'grain' ? plan.grainFor('flour') : goods[w].there);
      // 1. somebody feels it, or the account says why nobody does
      const left = list(now.economicState.primaryImports).map(nameOf), besides = !off.length && struckByLabel(now.config, []).some(({ wares }) => wares.length > 0);
      const shut = off.length > 0 && plan.open <= 0 && plan.smuggled <= 0; // a siege had stopped it before
      const enough = off.length > 0 && off.every((w) => goods[w].local >= 0.75 || steps(s, w) === PRICE_STEPS.length - 1);
      if (!worseIn(s, now).length && !besides && !enough && !shut && !UNFELT.some(([words]) => words.test(label.replace(/\s*\([^)]*\)\s*$/, '')))) out.silent.push(here);
      // 2. nothing of it is cheaper for it, and no line joins the imports
      for (const w of off) if (steps(now, w) < steps(s, w)) out.cheaper.push(`${here}: ${w}`);
      if (left.some((line) => !labels.includes(line))) out.joined.push(here);
      // 3. whoever works with it and has too little of anything that serves bears a mark
      const marked = marks(now);
      for (const { id, shown } of finishedGoodsTownOf(now, now.economicState.foodSecurity).houses) {
        for (const line of list(SUPPLY_RECIPES[id]?.needs)) {
          const any = [...new Set(line.flatMap((/** @type {string} */ good) => WARE_OF_GOOD.get(good) ?? []))];
          if (any.some((w) => off.includes(w)) && any.every((w) => thereOf(w) < 0.75) && !short(marked.get(shown))) out.unmarked.push(`${here}: ${shown}`);
        }
      }
      // 4. no household makes a thing of nothing
      for (const w of off) {
        const [stuff] = list(GOODS_TABLE[w].of), brought = new Set(left.flatMap(waresBroughtBy));
        if (GOODS_TABLE[w].home && !GOODS_TABLE[w].fuel && stuff && !(plan.land[w] > 0) && !stuff.any.some((/** @type {string} */ from) => from === 'grain' || goods[from].made > 0 || goods[from].home > 0 || brought.has(from)) && !(goods[w].made > 0) && steps(now, w) !== PRICE_STEPS.length - 1) out.homespun.push(`${here}: ${w}`);
      }
      // 5. what only passed through passes no more, and says so
      for (const line of tradeListsAsPrinted(now, { audience: 'owner' }).exports) if (/\(transit\)/.test(line) && waresBroughtBy(line.replace(/\s*\(transit\)/, '')).some((w) => off.includes(w)) && exportToday(now, line) !== 'stopped') out.passing.push(`${here}: ${line}`);
      // 6. put back, it is the place it was
      if (at === i % labels.length && !isDeepStrictEqual(wire(change(now, 'add-import', label)), s)) out.back.push(here);
    });
  }
  return out;
}
