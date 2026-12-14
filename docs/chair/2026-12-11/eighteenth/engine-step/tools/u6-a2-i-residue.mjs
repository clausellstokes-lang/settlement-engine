// ENGINE STEP 9, unit 2 (a2) (i): THE RESIDUE OF THE CHAIN READS, TRACED BY EXECUTION (N-19 point 5 (d) and (e); changes
// nothing under src or tests). Two trees: OLD (the tip) and NEW (the tip with (i) and the chain reads switched). The 720
// births of the corpus `r2` (born once, by the old tree), in pools of six in the plan's order, as `u6-a2-i-chains.mjs`.
// For every producer (a town's export entry, read loose at the tip and keyed on the new tree) that counts FEWER chains
// keyed: each chain the tip counted and the keyed read does not ("a lent chain"), with the written good that made the
// tip count it (an output, or an exportable chain's resource), that good's loose id and its keyed ids. Per pair (tip id
// -> keyed id): every distinct written good, by towns. Then THE CHAINS THE LOOSE MATCH LENT (a producer that now holds NO
// chain), and one worked example of each kind among the links lost, the links found and the producers counting more.
// Run from the repository root: node <this file> <old-tree> <new-tree> <out.md> [limit]
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const [oldTree, newTree, out, lim] = process.argv.slice(2);
const limit = Number(lim || Infinity);
const at = (t, p) => import(resolve(t, p));
const KO = await at(oldTree, 'src/domain/worldPulse/supplyKernel.js');
const KN = await at(newTree, 'src/domain/worldPulse/supplyKernel.js');
const { normalizeGood } = await at(oldTree, 'src/domain/region/goodsCatalog.js');
const { catalogueGoodsOfEntry } = await at(newTree, 'src/domain/supply/listEntryGoods.js');
const { canonExports, canonImports } = await at(oldTree, 'src/domain/canonicalAccessors.js');
const { productionRateFor } = await at(oldTree, 'src/domain/spatial/commodityFlow.js');
const { generateSettlementPipeline } = await at(oldTree, 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await at(oldTree, 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await at(oldTree, 'src/store/configSlice.js');
const { censusPlan, configOf } = await at(oldTree, 'tests/components/pageCensusWalk.shared.mjs');
await loadGenerationLawPayloads();

const births = []; let n = 0;
for (const row of censusPlan('r2')) {
  if (n >= limit) break;
  const R = generateSettlementPipeline(configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
  n += 1;
  births.push({ id: row.seed, name: R.name || row.seed, settlement: { ...R, id: row.seed } });
}
const pools = []; for (let i = 0; i < births.length; i += 6) pools.push(births.slice(i, i + 6));
const SHIP = (g) => g && g.kind === 'good' && !['food', 'service', 'transport'].includes(String(g.category));
const keyedIds = (v) => (v == null ? [] : catalogueGoodsOfEntry(v).map((g) => g.id));
const looseId = (v) => (v == null ? null : normalizeGood(v)?.id ?? null);
const rate = (c) => productionRateFor({ producingChainCount: c });
const instOf = (c) => String((c?.processingInstitutions || [])[0] || c?.dependency?.institution || '(none)');
// The written goods by which a chain counts for `id`, by each tree's own rule (the kernel's `countProducingChains`).
const writtenOld = (c, id) => {
  const w = (c?.outputs || []).filter((o) => looseId(o) === id).map((o) => ({ where: 'output', text: String(o) }));
  if (!w.length && c?.exportable && looseId(c?.resource) === id) w.push({ where: 'resource', text: String(c.resource) });
  return w;
};
const countsNew = (c, id) => (c?.outputs || []).some((o) => keyedIds(o).includes(id)) || (!!c?.exportable && keyedIds(c?.resource).includes(id));
const chainKey = (c) => `${c?.chainId}|${instOf(c)}`;
const fmtIds = (a) => (a.length ? a.join(', ') : '(none)');

const pairs = new Map(); // pair -> { producers, towns:Set, written: Map(text|where -> {towns:Set, loose, keyed}), example }
const noChain = new Map(); // keyed id + entry text -> { towns:Set, rates: Map('a->b' -> n), lent: Map }
const more = new Map(); const moreEx = new Map();
const linkLost = new Map(); const linkGained = new Map();
for (const pool of pools) {
  const snapshot = { settlements: pool };
  const idxO = KO.buildProducerIndex(snapshot); const idxN = KN.buildProducerIndex(snapshot);
  for (const item of pool) {
    const s = item.settlement; const sid = String(item.id);
    const chains = s?.economicState?.activeChains || [];
    for (const e of canonExports(s) || []) {
      const go = normalizeGood(e); if (!SHIP(go)) continue;
      const cO = KO.countProducingChains(s, go.id);
      for (const gn of catalogueGoodsOfEntry(e)) {
        if (!SHIP(gn)) continue;
        const cN = KN.countProducingChains(s, gn.id);
        const pair = `${go.id} -> ${gn.id}`;
        if (cN > cO) {
          more.set(pair, (more.get(pair) || 0) + 1);
          if (!moreEx.has(pair)) {
            const gained = chains.filter((c) => countsNew(c, gn.id) && !writtenOld(c, go.id).length);
            moreEx.set(pair, `${sid}, entry "${e}": tip ${go.id} ${cO} chains (rate ${rate(cO)}), keyed ${gn.id} ${cN} (rate ${rate(cN)}); the chain${gained.length > 1 ? 's' : ''} the keyed read finds and the tip did not: ${gained.map((c) => `${instOf(c)} (${c.chainId}), outputs [${(c.outputs || []).join('; ')}]${c.exportable ? `, exportable resource "${c.resource}"` : ''}`).join(' / ')}`);
          }
        }
        if (cN >= cO) continue;
        const lent = chains.filter((c) => writtenOld(c, go.id).length && !countsNew(c, gn.id));
        const P = pairs.get(pair) || (pairs.set(pair, { producers: 0, towns: new Set(), written: new Map(), example: null, entries: new Map() }), pairs.get(pair));
        P.producers += 1; P.towns.add(sid);
        P.entries.set(String(e), fmtIds(keyedIds(e)));
        for (const c of lent) {
          for (const w of writtenOld(c, go.id)) {
            const k = `${w.where}: "${w.text}"`;
            const W = P.written.get(k) || (P.written.set(k, { towns: new Set(), loose: looseId(w.text), keyed: fmtIds(keyedIds(w.text)), insts: new Set() }), P.written.get(k));
            W.towns.add(sid); W.insts.add(instOf(c));
          }
        }
        if (!P.example) {
          P.example = `${sid}, entry "${e}" (loose ${go.id}; keyed ${fmtIds(keyedIds(e))}): the tip counts ${cO} chain${cO === 1 ? '' : 's'} (rate ${rate(cO)}), the keyed read ${cN} (rate ${rate(cN)}). `
            + lent.map((c) => `LENT: ${instOf(c)} (chain ${c.chainId}) writes ${writtenOld(c, go.id).map((w) => `${w.where} "${w.text}" (loose ${looseId(w.text)}; keyed ${fmtIds(keyedIds(w.text))})`).join(', ')}`).join('; ')
            + (cN ? `; KEPT: ${chains.filter((c) => countsNew(c, gn.id)).map((c) => `${instOf(c)} (outputs [${(c.outputs || []).join('; ')}])`).join(', ')}` : '');
        }
        if (cN === 0) {
          for (const c of lent) {
            const k = `${gn.id} | "${e}" | ${instOf(c)}: ${writtenOld(c, go.id).map((w) => `"${w.text}"`).join(', ')}`;
            const N0 = noChain.get(k) || (noChain.set(k, { towns: new Set(), rates: new Map() }), noChain.get(k));
            N0.towns.add(sid); const r = `${rate(cO)} to ${rate(cN)}`; N0.rates.set(r, (N0.rates.get(r) || 0) + 1);
          }
        }
      }
    }
    for (const e of canonImports(s) || []) {
      const go = normalizeGood(e); if (!SHIP(go)) continue;
      if (!(idxO.get(go.id) || []).some((p) => p !== sid)) continue;
      const iO = KO.resolveConsumingInstitution(s, go.id);
      for (const gn of catalogueGoodsOfEntry(e)) {
        if (!SHIP(gn) || !(idxN.get(gn.id) || []).some((p) => p !== sid)) continue;
        const iN = KN.resolveConsumingInstitution(s, gn.id);
        const pair = `${go.id} -> ${gn.id}`;
        const via = (id, keyed) => chains.filter((c) => (keyed ? (keyedIds(c.resource).includes(id) || keyedIds(c?.dependency?.resource).includes(id)) : (looseId(c.resource) === id || looseId(c?.dependency?.resource) === id)))
          .map((c) => `${instOf(c)} (chain ${c.chainId}, resource "${c.resource}": loose ${looseId(c.resource)}, keyed ${fmtIds(keyedIds(c.resource))}${c?.dependency ? `; dependency "${c.dependency.resource}" of ${c.dependency.institution}: loose ${looseId(c.dependency.resource)}, keyed ${fmtIds(keyedIds(c.dependency.resource))}` : ''})`).join(' / ');
        if (iO && !iN) {
          const L = linkLost.get(pair) || (linkLost.set(pair, { n: 0, ex: [] }), linkLost.get(pair)); L.n += 1;
          if (L.ex.length < 2) L.ex.push(`${sid}, import "${e}" (loose ${go.id}; keyed ${fmtIds(keyedIds(e))}): the tip finds ${iO} through ${via(go.id, false) || '(no chain)'}; keyed, no chain names ${gn.id}`);
        } else if (!iO && iN) {
          const L = linkGained.get(pair) || (linkGained.set(pair, { n: 0, ex: [] }), linkGained.get(pair)); L.n += 1;
          if (L.ex.length < 1) L.ex.push(`${sid}, import "${e}" (loose ${go.id}; keyed ${fmtIds(keyedIds(e))}): the tip finds none; keyed, ${iN} through ${via(gn.id, true)}`);
        }
      }
    }
  }
}
const byN = (m, f) => [...m].sort((a, b) => f(b[1]) - f(a[1]));
const L = ["# ENGINE STEP 9, unit 2 (a2) (i): the chain reads' residue, traced (tool `tools/u6-a2-i-residue.mjs`)", '',
  `Births: ${n} (the corpus \`r2\`), in ${pools.length} pools of six. Old tree \`${oldTree}\`; new tree \`${newTree}\`.`, '',
  '## (1) THE PRODUCERS COUNTING FEWER CHAINS, BY PAIR: every written good of a lent chain', ''];
let fewer = 0;
for (const [pair, P] of byN(pairs, (p) => p.producers)) {
  fewer += P.producers;
  L.push(`### ${pair}: ${P.producers} producers in ${P.towns.size} towns`, '',
    `Entries asked (keyed ids): ${[...P.entries].map(([t, k]) => `"${t}" (${k})`).slice(0, 12).join('; ')}${P.entries.size > 12 ? `; and ${P.entries.size - 12} more` : ''}`, '',
    '| Written good of the lent chain | Loose id | Keyed ids | Towns | Houses |', '|---|---|---|---|---|',
    ...byN(P.written, (w) => w.towns.size).map(([k, w]) => `| ${k} | ${w.loose} | ${w.keyed} | ${w.towns.size} | ${[...w.insts].slice(0, 4).join('; ')}${w.insts.size > 4 ? '; ...' : ''} |`), '',
    `WORKED: ${P.example}`, '');
}
L.splice(4, 0, `Producers counting fewer: ${fewer}. Counting more: ${[...more.values()].reduce((a, b) => a + b, 0)}.`, '');
L.push('## THE CHAINS THE LOOSE MATCH LENT (a producer that now holds NO chain for a good its own row says it makes)', '',
  '| Keyed good | Entry | The lent chain (house: written good) | Towns | Rate, tip to keyed (producers) |', '|---|---|---|---|---|',
  ...byN(noChain, (x) => x.towns.size).map(([k, x]) => `| ${k} | ${x.towns.size} | ${[...x.rates].map(([r, c]) => `${r} (${c})`).join('; ')} |`), '');
L.push('## THE PRODUCERS COUNTING MORE, one worked example per pair', '', ...byN(more, (x) => x).map(([p, c]) => `- ${p}: ${c}. ${moreEx.get(p)}`), '');
L.push('## THE LINKS THAT LOSE THEIR INSTITUTION', '', ...[...linkLost].map(([p, x]) => `- ${p}: ${x.n}. ${x.ex.join(' || ')}`), '');
L.push('## THE LINKS THAT FIND ONE WHERE THE TIP FOUND NONE, one worked example per pair', '', ...byN(linkGained, (x) => x.n).map(([p, x]) => `- ${p}: ${x.n}. ${x.ex.join(' || ')}`), '');
writeFileSync(out, L.join('\n'));
console.log(`fewer ${fewer}; more ${[...more.values()].reduce((a, b) => a + b, 0)}; lost ${[...linkLost.values()].reduce((a, b) => a + b.n, 0)}; gained ${[...linkGained.values()].reduce((a, b) => a + b.n, 0)}; pairs ${pairs.size}`);
