/**
 * survey.mjs (LOOK LEDGER PICTURES 1): what each candidate town holds of the kinds the two ledger tabs can print, read
 * through the twins' own view modules (the live tabs' derivations mirrored) and the record. Prints one row a town.
 *   node survey.mjs <tree> <seed:tier[:stress+stress]>...
 */
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const [tree, ...specs] = process.argv.slice(2);
const imp = (p) => import(pathToFileURL(join(tree, p)).href);
const m = await imp('scripts/generate-landing-fixture.mjs');
const ev = await imp('src/components/organic/proving/economicsView.js');
const rv = await imp('src/components/organic/proving/resourcesView.js');
const { commoditiesShown } = await imp('src/domain/display/commoditiesShown.js');
const { resourceGapLines } = await imp('src/domain/display/validationOnPage.js');
for (const spec of specs) {
  const [seed, tier, st = ''] = spec.split(':');
  const stresses = st ? st.split('+') : null;
  const config = { ...m.forgeConfigFor(tier), ...(stresses ? { selectedStressesRandom: false, selectedStresses: stresses } : {}) };
  const s = JSON.parse(JSON.stringify(m.birthOnTheButtonsRoad(config, seed)));
  const eco = s.economicState; const res = s.resourceAnalysis;
  const v = ev.economicsViewOf({ settlement: s, economicState: eco, offerAudience: 'owner' });
  const groups = rv.exploitationOf(s); const g = rv.groundsOf(s);
  const chains = eco?.activeChains || [];
  const statuses = {}; for (const c of chains) statuses[c.status || 'none'] = (statuses[c.status || 'none'] || 0) + 1;
  const comm = res?.availableResources?.length ? commoditiesShown(s) : [];
  const commChars = comm.map((c) => c.label).join(', ').length;
  console.log(JSON.stringify({
    seed, tier, stresses, name: s.name, pop: s.population,
    tradeStopped: v?.tradeStopped, exports: v?.shownExports.length, imports: v?.shownImports.length, transit: v?.exportMarks?.has?.('transit'),
    criticals: v?.shownCriticals.length, necessity: eco?.necessityImports?.length || 0, unmet: v?.unmetNeeds.length, local: v?.shownLocal.length,
    links: eco?.tradeLinks?.length || 0, income: (eco?.incomeSources || []).map((x) => x.percentage), criminalIncome: (eco?.incomeSources || []).some((x) => x.isCriminal),
    food: v?.food ? v.food.rows.map((r) => r.figure) : null, flows: chains.length, statuses, services: (eco?.institutionalServices || []).length,
    shadow: v?.shadow ? v.shadow.bmc : null, crimChains: v?.shadow?.crimChains?.length || 0,
    res: { u: groups.unexploited.length, p: groups.partial.length, f: groups.full.length, x: groups.failed.length, moved: [...groups.unexploited, ...groups.partial].filter((y) => y.moved).length },
    strengths: rv.strengthsOf(res || {}).length, depleted: g.depleted?.length, abundant: g.abundant?.length, proven: g.proven?.length, besieged: g.besieged,
    commodities: comm.length, commChars, failedComm: comm.filter((c) => c.failed).length,
    gaps: resourceGapLines(s).length, exportsPot: rv.exportsOf(res || {}).length, effects: res?.featureEffects?.length || 0,
  }));
}
