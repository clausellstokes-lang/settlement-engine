/**
 * tests/pdf/headlinesStanding.walker.test.js — THE STANDING TEST OF THE PDF'S CHAPTER HEADS (AR-21, the fifteenth chair's
 * acceptance read, 2026-12-04): every head of `src/pdf/lib/headlines.js` states only what the reader of the section printed
 * under it bears out. A named good is in the list under it; "no X" has no X under it; a count is the count of the list it
 * counts; a self-sufficiency, crisis, export, defence or magic claim matches what the section prints.
 *
 * THE BIRTHS: 616 (4 tiers × the 11 cultures × 14 seeds), the store's defaults (DEFAULT_CONFIG; randomSliderMode, so
 * `_randomizePriorities`), born as the Create action births them (the worker's roster carry, the latent pantheon), the public
 * prose stamped as the save path stamps it; then the print record as `generateSettlementPDF` builds it and the view model as
 * `SettlementPDF` builds it. Each head is called as its section calls it.
 *
 * THE READERS: each claim is read against the reader that prints the body under the head (named per arm). An arm that is
 * RED names a head that denies its own section: the chair rules each (AR-21); the test is not weakened to green.
 *
 * @enforced-by npx vitest run tests/pdf/headlinesStanding.walker.test.js
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline, carryLockedRosterThroughGenerate } from '../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { createCustomContentSlice } from '../../src/store/customContentSlice.js';
import { loadSettlementContentRuntimeOptions } from '../../src/store/settlementContentRuntime.js';
import { activateLatentPantheon } from '../../src/domain/worldPulse/latentPantheon.js';
import { normalizeSettlement } from '../../src/domain/normalizeSettlement.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import * as H from '../../src/pdf/lib/headlines.js';
import { tradeListsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { foodBlockShown } from '../../src/domain/display/foodCarrier.js';
import { institutionDisplayName, nameMarkPrinted } from '../../src/domain/display/institutionDisplayName.js';
import { plotHookPrintGroups } from '../../src/pdf/lib/plotHookIndex.js';
import { plotHookSourcePage } from '../../src/domain/dossier/plotHooks.js';
import { powerNameInSentence } from '../../src/domain/display/powerSentenceName.js'; // RE-AIMED 2026-12-21: the headline's own door (a simpler base name in its sentence form, "the Military"; every other name its prose form as before)
import { label as labelOf } from '../../src/pdf/lib/format.js';
import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';
import { NO_FORCE_LEAD } from '../../src/domain/display/noForceLine.js'; // AR-21d: the chapter's own no-force line, found in its element tree

/** Does the element tree hold a string containing `text`? (the chapter called as a function: its own JSX, unrendered) @param {unknown} node @param {string} text @returns {boolean} */
function treeHolds(node, text) {
  if (node == null || typeof node === 'boolean') return false;
  if (typeof node === 'string' || typeof node === 'number') return String(node).includes(text);
  if (Array.isArray(node)) return node.some((n) => treeHolds(n, text));
  const el = /** @type {{ props?: { children?: unknown } }} */ (node);
  return treeHolds(el.props?.children, text);
}

const CULTURES = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];
const TIERS = ['hamlet', 'village', 'town', 'city'];
const PER = 14;

/** A name as the heads set it in prose: no "(…)" suffix, lower case. @param {unknown} n */
const bare = (n) => String(n || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** @param {string} w */
const numberOf = (w) => (COUNT.includes(w.toLowerCase()) ? COUNT.indexOf(w.toLowerCase()) : Number(w));
/** The head's coverage words, read against the per cent the section prints. @param {string} words @param {number} pct */
const coverageAgrees = (words, pct) => ({ 'nearly all': pct >= 90, most: pct >= 60 && pct < 90, 'about half': pct >= 40 && pct < 60, some: pct > 0 && pct < 40 })[words];
const VERDICT_BAND = /^\s*[✗✓△]?\s*(NOT VIABLE|VIABLE(?: [A-Z][A-Z ]*)?)\s*:/;

/** @param {{ seed: string, pre: Record<string, unknown> }} row */
async function born(row) {
  /** @type {any} */ let st;
  const slice = createCustomContentSlice(() => {}, () => st);
  st = { ...slice, activeCampaignId: null, campaigns: [], config: row.pre, configExplicitFields: {} };
  const config = birthConfig({ _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true, ...row.pre });
  const contentRuntime = await loadSettlementContentRuntimeOptions(st);
  const fresh = generateSettlementPipeline(config, null, { seed: row.seed, ...contentRuntime });
  let b = carryLockedRosterThroughGenerate(null, fresh, null).settlement;
  try { b = activateLatentPantheon(b); } catch { /* the action's own try */ }
  return withPublicProse(b, composePublicProse(b));
}

/**
 * Every arm: `[head, claim, the section's reader, check, the claim's words]`. `check` returns a reason string where the
 * head's claim is denied by what the section prints, else null. The claim's words (null for a "never" arm) are counted, so
 * an arm whose claim never printed in the walk cannot pass by being vacuous.
 * @type {Array<[string, string, string, (t: any) => string | null, RegExp | null]>}
 */
const ARMS = [
  // ── 01 Overview ───────────────────────────────────────────────────────────────────────────────────────────────────
  ['overview', 'a crisis named ⇔ a crisis card printed', 'Overview.jsx crisis cards (vm.overview.stress)', (t) => {
    const crisisHead = /it shows at once: |in the middle of |the talk is all of |on their hands|you hear of /.test(t.heads.overview || '');
    return crisisHead !== (t.vm.overview.stress.length > 0) ? `head crisis ${crisisHead}, cards ${t.vm.overview.stress.length}` : null;
  }, /./],
  ['overview', '"no crisis on its hands" never (AR-11)', 'Plot Hooks list; Tonight\'s "What is urgent"', (t) => (/no crisis on its hands/.test(t.heads.overview || '') ? 'calm clause printed' : null), null],
  ['overview', '"It may not survive as it stands." ⇒ chapter 11 says Not viable', 'ViabilityAssessment.jsx verdict (vm.viability.summary)', (t) => {
    if (!/It may not survive/.test(t.heads.overview || '')) return null;
    const band = VERDICT_BAND.exec(String(t.vm.viability.summary || ''))?.[1]?.trim();
    return band !== 'NOT VIABLE' ? `chapter 11 band ${band}` : null;
  }, /It may not survive/],
  // ── 09 Power ──────────────────────────────────────────────────────────────────────────────────────────────────────
  ['power', 'the power named as governing holds the seat on the chapter\'s cards', 'PowerStructure.jsx faction cards (vm.power.factions, isGoverning)', (t) => {
    const m = /^(.+?)(?: \([^)]*\))? (?:rules?|holds? the seat)/.exec(t.heads.power || ''); // a plural simpler name takes "rule", "hold"
    if (!m) return null;
    const gov = t.vm.power.factions.find((/** @type {any} */ f) => f?.isGoverning);
    if (!gov) return `"${m[1]}" said to govern; no card holds the seat`;
    return powerNameInSentence(gov.name, true) !== m[1] ? `"${m[1]}" said to govern; the seat's card is ${gov.name}` : null;
  }, /rules?|holds? the seat/],
  ['power', '"more weight lies with Y" ⇒ Y outweighs the seat on the cards', 'PowerStructure.jsx faction cards (power)', (t) => {
    const m = /more weight lies with (.+)\.$/.exec(t.heads.power || '');
    if (!m) return null;
    const gov = t.vm.power.factions.find((/** @type {any} */ f) => f?.isGoverning) || t.vm.power.factions[0];
    const y = t.vm.power.factions.find((/** @type {any} */ f) => powerNameInSentence(f.name) === m[1]);
    return !y || !(y.power > (gov?.power || 0)) ? `${m[1]} ${y?.power} vs seat ${gov?.power}` : null;
  }, /more weight lies with/],
  ['power', '"Y pressing close behind" ⇒ Y does not outweigh the seat', 'PowerStructure.jsx faction cards (power)', (t) => {
    const m = /, with (.+) pressing close behind\.$/.exec(t.heads.power || '');
    if (!m) return null;
    const gov = t.vm.power.factions.find((/** @type {any} */ f) => f?.isGoverning) || t.vm.power.factions[0];
    const y = t.vm.power.factions.find((/** @type {any} */ f) => powerNameInSentence(f.name) === m[1]);
    return !y || y.power > (gov?.power || 0) ? `${m[1]} ${y?.power} vs seat ${gov?.power}` : null;
  }, /pressing close behind/],
  ['power', '"N other powers competing" = the cards less the seat', 'PowerStructure.jsx faction cards', (t) => {
    const m = /with (\S+) other powers? competing/.exec(t.heads.power || '');
    const powers = t.vm.power.factions.filter((/** @type {any} */ f) => !(t.vm.power.head && f.of)).length - 1; // the governments, ONE 13: a bloc leans on a power and is not counted beside it
    return m && numberOf(m[1]) !== powers ? `${m[1]} vs ${powers}` : null;
  }, /other powers? competing/],
  // ── 07 Economics ──────────────────────────────────────────────────────────────────────────────────────────────────
  ['economics', 'the top export named is the first of EXPORTS, and no share is claimed (AR-12)', 'EconomicsTrade.jsx TRADE FLOWS (tradeListsAsPrinted)', (t) => {
    const h = t.heads.economics || '';
    if (/most of what|mostly|rests on|living from|income/i.test(h)) return 'a share stated';
    const m = /Its top export is ([^;.]+)/.exec(h);
    if (!m) return null;
    const first = t.trade.exports[0];
    return t.trade.tradeStopped || !first || bare(labelOf(first)) !== m[1] ? `"${m[1]}" vs EXPORTS[0] ${first}` : null;
  }, /Its top export is/],
  ['economics', 'the food clause agrees with the chapter\'s FOOD SECURITY row', 'EconomicsTrade.jsx FoodBalanceBlock (foodBlockShown)', (t) => {
    const h = t.heads.economics || '';
    const fb = t.food || {};
    if (/grows more food than it eats/.test(h) && !(fb.surplus > 0)) return `"more food" beside surplus ${fb.surplus}, deficit ${fb.deficit}`;
    if (/grows less food than it eats/.test(h)) {
      if (!(fb.deficit > 0)) return `"less food" beside deficit ${fb.deficit}`;
      const w = /imports make up (nearly all|most|about half|some) of the gap/.exec(h)?.[1];
      if (w && !coverageAgrees(w, fb.coveragePct ?? 0)) return `"${w}" beside ${fb.coveragePct}% covered`;
      if (/nothing comes in/.test(h) && fb.importCoverage > 0) return `"nothing comes in" beside ${fb.coveragePct}% covered`;
    }
    return null;
  }, /grows (?:more|less) food/],
  // ── 10 Defense ────────────────────────────────────────────────────────────────────────────────────────────────────
  ['defense', 'the enclosure named is among FORTIFICATIONS; "no walls" has none', 'DefenseSecurity.jsx ARMED FORCES & FORTIFICATIONS (deriveArmedForces)', (t) => {
    const h = t.heads.defense || '';
    const forts = (t.vm.defense.armedForces?.fortifications || []).map((/** @type {any} */ f) => bare(nameMarkPrinted(institutionDisplayName(f.name)) || f.name));
    if (/: no walls/.test(h)) return forts.length ? `"no walls" beside ${forts.join(', ')}` : null;
    const m = /^[^:]+: (?:an? )?([^,]+),/.exec(h);
    if (!m) return null;
    return forts.some((f) => f === m[1]) ? null : `"${m[1]}" not among [${forts.join(', ')}]`;
  }, /./],
  ['defense', 'the force named is among the forces printed; "all that stands guard" is the only one; "no one trained" / "no organized force" has none', 'DefenseSecurity.jsx standing / contracted / charter / arcane groups', (t) => {
    const h = t.heads.defense || '';
    const af = t.vm.defense.armedForces || {};
    const forces = [...new Set([...(af.standing || []), ...(af.contracted || []), ...(af.charter || []), ...(af.arcane || [])].map((/** @type {any} */ f) => bare(nameMarkPrinted(institutionDisplayName(f.name)) || f.name)))];
    if (/no one trained to hold it|no organized force/.test(h)) return forces.length ? `none claimed beside ${forces.join(', ')}` : null;
    const m = /(?:held by|; ) ?the ([^.]+?)(?: is all that stands guard)?\./.exec(h);
    if (!m) return null;
    if (!forces.includes(m[1])) return `"${m[1]}" not among [${forces.join(', ')}]`;
    if (/is all that stands guard/.test(h) && forces.length > 1) return `"the ${m[1]} is all" beside [${forces.join(', ')}]`;
    return null;
  }, /held by|stands guard|no organized force|no one trained/],
  ['defense', '"and no organized force" ⇔ the chapter prints its own no-force line (AR-21d, both ways)', 'DefenseSecurity.jsx element tree, NO_FORCE_LEAD (noForceLine.js)', (t) => {
    const head = /no organized force/.test(t.heads.defense || '');
    return head !== t.noForceLine ? `head ${head ? 'says' : 'does not say'} "no organized force"; the chapter ${t.noForceLine ? 'prints' : 'does not print'} "${NO_FORCE_LEAD}"` : null;
  }, /no organized force/],
  ['defense', '"It leans on magic to hold." ⇒ Arcane Support Present (AR-23)', 'DefenseSecurity.jsx SUPPORTING CAPABILITIES (deriveSupportingCapabilities)', (t) => {
    if (!/leans on magic/.test(t.heads.defense || '')) return null;
    const arc = (t.vm.defense.supportingCapabilities || []).find((/** @type {any} */ c) => c.label === 'Arcane Support');
    return arc?.status !== 'Present' ? `Arcane Support ${arc?.status ?? 'absent'}` : null;
  }, /leans on magic/],
  // ── 06 Institutions ───────────────────────────────────────────────────────────────────────────────────────────────
  ['services', 'the count is the houses printed; a named house is printed', 'Institutions.jsx (vm.services.detailed)', (t) => {
    const m = /^(\S+) institutions?[:;]/.exec(t.heads.services || '');
    if (!m) return null;
    const n = t.vm.services.detailed.length;
    return numberOf(m[1]) !== n ? `${m[1]} vs ${n}` : null;
  }, /institutions?[:;]/],
  // ── 08 Resources ──────────────────────────────────────────────────────────────────────────────────────────────────
  ['resources', 'goods are named only as EXPORT POTENTIAL and are in that list (AR-20)', 'ResourcesProduction.jsx EXPORT POTENTIAL', (t) => {
    const h = t.heads.resources || '';
    if (/sends out/.test(h)) return 'goods said to go out';
    const m = /Export potential: ([^.]+)\./.exec(h);
    if (!m) return null;
    const listed = (t.vm.resources.exportPotential || []).map((/** @type {any} */ e) => String(e?.product || '').toLowerCase().replace(/_/g, ' '));
    const goods = m[1].split(/, | and /).map((g) => g.trim()).filter(Boolean);
    const out = goods.filter((g) => !listed.some((l) => l.includes(g)));
    return out.length ? `not in EXPORT POTENTIAL: ${out.join(', ')}` : null;
  }, /Export potential/],
  ['resources', 'the used-up grounds counted are the list printed', 'ResourcesProduction.jsx depleted list (vm.resources.nearbyDepleted)', (t) => {
    const h = t.heads.resources || '';
    const n = (t.vm.resources.nearbyDepleted || []).length;
    const m = /(\S+) nearby resources are depleted/.exec(h);
    if (m) return numberOf(m[1]) !== n ? `${m[1]} vs ${n}` : null;
    if (/The nearby .* (?:is|are) depleted/.test(h) && !(n >= 1 && n <= 2)) return `one or two named vs ${n}`;
    return null;
  }, /nearby .*depleted/],
  // ── 11 Viability ──────────────────────────────────────────────────────────────────────────────────────────────────
  ['viability', 'the head\'s band is the verdict printed under it; never "needs no outside trade" (AR-19)', 'ViabilityAssessment.jsx VERDICT (vm.viability.summary)', (t) => {
    const h = t.heads.viability || '';
    if (/needs no outside trade/.test(h)) return 'self-sufficiency beyond the verdict';
    const band = VERDICT_BAND.exec(String(t.vm.viability.summary || ''))?.[1]?.trim() ?? null;
    const headBand = /^Not viable/.test(h) ? 'NOT VIABLE' : /^Viable, but it cannot feed itself/.test(h) ? 'VIABLE BUT STRAINED' : /^Viable, as long as/.test(h) ? 'VIABLE WITH CRITICAL DEPENDENCIES' : null;
    return headBand && band && headBand !== band ? `${headBand} over ${band}` : null;
  }, /^(?:Not viable|Viable)/],
  ['viability', '"as long as the N trade routes … stay open" ⇒ the town has trade routes', 'EconomicsTrade.jsx Trade tile (vm.economics.tradeAccess)', (t) => {
    if (!/as long as the \S+ trade routes?/.test(t.heads.viability || '')) return null;
    return /isolated/i.test(String(t.vm.economics.tradeAccess || '')) ? `trade access ${t.vm.economics.tradeAccess}` : null;
  }, /as long as/],
  // ── 17 History ────────────────────────────────────────────────────────────────────────────────────────────────────
  ['history', 'the events and tensions counted are the lists printed', 'HistoryFounding.jsx Historical events · N / Live tensions · N', (t) => {
    const h = t.heads.history || '';
    const ev = /(\S+) events? on record/.exec(h)?.[1];
    const te = /(\S+) tensions? still unresolved/.exec(h)?.[1];
    if (ev && numberOf(ev) !== (t.vm.history.events || []).length) return `events ${ev} vs ${(t.vm.history.events || []).length}`;
    if (te && numberOf(te) !== (t.vm.history.tensions || []).length) return `tensions ${te} vs ${(t.vm.history.tensions || []).length}`;
    return null;
  }, /on record|unresolved/],
  // ── 13 People ─────────────────────────────────────────────────────────────────────────────────────────────────────
  ['npcs', 'the people counted are the figures printed; the one named comes first', 'NotableNPCs.jsx (vm.npcs.sorted)', (t) => {
    const h = t.heads.npcs || '';
    const sorted = t.vm.npcs.sorted || [];
    const m = /^(\S+) people worth knowing|you hear (\S+) names/.exec(h);
    const n = m ? numberOf(m[1] || m[2]) : /^One person worth knowing/.test(h) ? 1 : null;
    if (n != null && n !== sorted.length) return `${n} vs ${sorted.length} figures`;
    if (sorted[0] && h && !h.includes(String(sorted[0].name))) return `first printed ${sorted[0].name} not named`;
    return null;
  }, /worth knowing|names/],
  // ── 04 Plot Hooks ─────────────────────────────────────────────────────────────────────────────────────────────────
  ['hooks', 'the hooks counted are the cards printed; the group named holds the count said', 'PlotHooks.jsx (plotHookPrintGroups)', (t) => {
    const h = t.heads.hooks || '';
    if (!h) return null;
    const groups = plotHookPrintGroups(t.vm.hooks.all);
    const printed = groups.reduce((n, g) => n + g.list.length, 0);
    const m = /^(\S+) hooks? to pull/.exec(h);
    if (m && numberOf(m[1]) !== printed) return `${m[1]} vs ${printed} cards`;
    const byPage = {};
    for (const x of t.vm.hooks.all) { const id = plotHookSourcePage({ category: x?.category, source: x?.sourceName ?? x?.source, crisis: x?.crisis }).id; byPage[id] = (byPage[id] || 0) + 1; }
    const [topId, topCount] = Object.entries(byPage).sort((a, b) => b[1] - a[1])[0] || [];
    const g = groups.find((x) => x.page.id === topId);
    const said = /\((\d+)\)\.$/.exec(h)?.[1];
    if (said && Number(said) !== (g?.list.length ?? 0)) return `group ${topId} said ${said}, printed ${g?.list.length ?? 0}`;
    return null;
  }, /hooks? to pull/],
  // ── 14 Relationships ──────────────────────────────────────────────────────────────────────────────────────────────
  ['relationships', 'the neighbouring places counted are the list printed', 'Relationships.jsx NEIGHBOURS (vm.relationships.neighbours)', (t) => {
    const m = /^Ties to (\S+) neighbouring place/.exec(t.heads.relationships || '');
    const n = (t.vm.relationships.neighbours || []).length;
    return m && numberOf(m[1]) !== n ? `${m[1]} vs ${n}` : null;
  }, null], // a fresh birth has no neighbouring place (no world), so this head prints nothing in the walk: held, not counted
];

/** @type {Map<string, Array<{ id: string, name: string, head: string | null, why: string }>>} */
const denials = new Map(ARMS.map(([head, claim]) => [`${head} · ${claim}`, []]));
/** @type {Map<string, number>} how many heads made the arm's claim */
const made = new Map(ARMS.map(([head, claim]) => [`${head} · ${claim}`, 0]));
let births = 0;

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const size of TIERS) for (const culture of CULTURES) for (let i = 0; i < PER; i++) {
    const id = `hl-1204-${size}-${culture}-${i}`;
    const town = await born({ seed: id, pre: { ...DEFAULT_CONFIG, culture, settType: size } });
    const s = printRecordOf(normalizeSettlement(town), { audience: 'owner' });
    const vm = buildViewModel({ settlement: s, aiSettlement: null, aiDailyLife: null, narrativeMode: false, systemState: null, eventLog: [], phase: 'draft', campaign: null, dmView: true });
    const heads = {
      overview: H.overviewHeadline(vm.overview, vm.identity),
      power: H.powerHeadline(vm.power, vm.identity),
      economics: H.economicsHeadline(vm.economics),
      defense: H.defenseHeadline(vm.defense, vm.identity),
      services: H.servicesHeadline(vm.services),
      resources: H.resourcesHeadline({ exportPotential: vm.resources.exportPotential, nearbyDepleted: vm.resources.nearbyDepleted }),
      viability: H.viabilityHeadline(vm.viability),
      history: H.historyHeadline(vm.history),
      npcs: H.npcsHeadline(vm.npcs),
      hooks: H.hooksHeadline(vm.hooks),
      relationships: H.relationshipsHeadline({ all: vm.relationships?.neighbours || [] }),
    };
    const noForceLine = treeHolds(DefenseSecurity({ settlement: s, narrativeMode: false, vm, stateProse: null }), NO_FORCE_LEAD);
    const t = { vm, heads, trade: tradeListsAsPrinted(s), food: vm.economics.foodBalance ? foodBlockShown(s, vm.economics.foodBalance) : null, noForceLine };
    for (const [head, claim, , check, words] of ARMS) {
      const said = heads[/** @type {keyof typeof heads} */ (head)];
      if (words && said && words.test(said)) made.set(`${head} · ${claim}`, (made.get(`${head} · ${claim}`) || 0) + 1);
      const why = check(t);
      if (why) denials.get(`${head} · ${claim}`)?.push({ id, name: String(s.name), head: heads[/** @type {keyof typeof heads} */ (head)], why });
    }
    births += 1;
  }
}, 1_800_000);

describe('AR-21: every chapter head agrees with the reader of the section printed under it (616 births)', () => {
  it('the births are all read (the walk is not vacuous)', () => {
    expect(births).toBe(TIERS.length * CULTURES.length * PER);
  });
  it('every arm\'s claim printed in the walk (no arm passes by never being asked)', () => {
    const unasked = ARMS.filter(([, , , , words]) => words).map(([head, claim]) => `${head} · ${claim}`).filter((k) => !(made.get(k) > 0));
    expect(unasked).toEqual([]);
  });
  for (const [head, claim, reader] of ARMS) {
    const key = `${head} · ${claim}`;
    it(`${key} — read against ${reader}`, () => {
      const rows = denials.get(key) || [];
      expect(rows.length, `${rows.length} of ${births} PDFs deny it, e.g.\n${rows.slice(0, 4).map((r) => `  ${r.id} ${r.name}: "${r.head}" — ${r.why}`).join('\n')}`).toBe(0);
    });
  }
});
