// INCOME SHARES 2, (a): THE HISTORY COUNT. Each corpus town is made by the making's own function (seeds `c24-<size>-<n>`,
// and the same-seed pairs with a siege, a plague, an occupation and an isolated route forced, as corpus.mjs makes them);
// its stored history is searched for the lead `livelihoodLead` wrote (data/historyData.js, three forms), and that lead
// is written again from the rows the reckoner lays on the final record (src/generators/economy/incomeShares.js). A town
// is counted where a stored lead and the lead of the final rows differ, by tier and by form. Prints JSON; writes nothing.
// Run from the repository root:
//   node docs/chair/2026-12-19/twenty-fourth/income-shares/scripts/history-count.mjs [perSize=300] [pairs=50] [plant]
// THE PLANTED CONTROL (INCOME SHARES 3): `plant` = `drop` takes the commodity's own trade row out of the final rows of every
// town with a lead; `rewrite` rewrites every stored lead to another form. A sound count then counts every town with a lead.
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { reckonIncomeShares } = await imp('src/generators/economy/incomeShares.js');
const { livelihoodLead, LIVELIHOOD_INCOME_SOURCE } = await imp('src/data/historyData.js');
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const FORCED = { siege: { stressTypes: ['under_siege'] }, plague: { stressTypes: ['plague_onset'] }, occupied: { stressTypes: ['occupied'] }, isolated: { tradeRouteAccess: 'isolated' } };
const FORMS = [
  ['mostly', /Life here runs mostly on the ([a-z ]+) trade, and that trade is under strain\./g],
  ['largest', /The ([a-z ]+) trade is the largest the place lives by, and it is under strain\./g],
  ['among', /Among the trades the place lives by, the ([a-z ]+) trade is under strain\./g],
];
const perSize = Number(process.argv[2] || 300);
const pairs = Number(process.argv[3] || 50);
const plant = process.argv[4] || null;
const OTHER = { mostly: (c) => `The ${c} trade is the largest the place lives by, and it is under strain.`, largest: (c) => `Among the trades the place lives by, the ${c} trade is under strain.`, among: (c) => `Life here runs mostly on the ${c} trade, and that trade is under strain.` };
const out = { towns: 0, withLead: {}, denied: {}, examples: [] };
const visit = (size, i, fk) => {
  const seed = `c24-${size}-${i}`;
  const s = generateSettlementPipeline({ settType: size, ...(fk ? FORCED[fk] : {}) }, null, { seed, customContent: {} });
  out.towns += 1;
  let text = JSON.stringify(s.history ?? null);
  let leads = new Map();
  for (const [form, re] of FORMS) for (const m of text.matchAll(re)) leads.set(m[1], form);
  if (!leads.size) return;
  if (plant === 'rewrite') {
    for (const [c, form] of leads) text = text.replace(FORMS.find(([f]) => f === form)[1], () => OTHER[form](c));
    leads = new Map();
    for (const [form, re] of FORMS) for (const m of text.matchAll(re)) leads.set(m[1], form);
  }
  const key = `${size}${fk ? `+${fk}` : ''}`;
  out.withLead[key] = (out.withLead[key] || 0) + 1;
  const rows = plant === 'drop'
    ? reckonIncomeShares(s).rows.filter((r) => ![...leads.keys()].some((c) => LIVELIHOOD_INCOME_SOURCE[c]?.test(r.source)))
    : reckonIncomeShares(s).rows;
  for (const [commodity, form] of leads) {
    const now = livelihoodLead(commodity, rows);
    const nowForm = now.startsWith('Life here') ? 'mostly' : now.startsWith('Among') ? 'among' : now ? 'largest' : 'none';
    if (nowForm === form) continue;
    const k = `${key}|${form}->${nowForm}`;
    out.denied[k] = (out.denied[k] || 0) + 1;
    if (out.examples.length < 6) {
      const old = (s.economicState.incomeSources || []).map((r) => `${r.source} ${r.percentage}`).join('; ');
      out.examples.push({ seed, forced: fk || null, commodity, form, nowForm, old, now: rows.map((r) => `${r.source} ${r.percentage}`).join('; ') });
    }
    break;
  }
};
for (const size of SIZES) for (let i = 0; i < perSize; i += 1) visit(size, i, null);
for (const fk of Object.keys(FORCED)) for (const size of SIZES) for (let i = 0; i < pairs; i += 1) visit(size, i, fk);
console.log(JSON.stringify(out, null, 1));
