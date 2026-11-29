// READER VOICES 2 scratch: the plan probe's own code (no tree import here: the generated entry hands the trees in).
import { createHash } from 'node:crypto';
import { appendFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const str = (v) => (typeof v === 'string' ? v.trim() : '');
export const sha = (v) => createHash('sha256').update(typeof v === 'string' ? v : JSON.stringify(v)).digest('hex');

/** The plan, compact and order-stable: what a page prints and who was spent. */
export function compactPlan(plan) {
  const quotes = [...plan.quotes.entries()].map(([k, q]) => ({ k, tab: q.tab, line: q.lineId, text: q.text, sp: q.speaker.id, name: q.speaker.name, role: q.speaker.role, temper: q.speaker.temper, liar: q.liar ? q.liar.inTruth : null }));
  const outcome = Object.fromEntries(plan.outcome.entries());
  const speakers = Object.fromEntries(plan.speakers.entries());
  return { quotes, outcome, speakers, order: [...plan.order] };
}

/**
 * MY OWN reading of a plan against its cards (never the builder's probe): the tier the signer came from, whether a
 * first-tier person stood unspent, tabs repeating a temper, outcomes. `M` is one tree's modules.
 */
export function measure(M, town, plan) {
  const cards = plan.cards; const ctx = cards.context;
  const out = { quotes: plan.quotes.size, noLine: 0, noSpeaker: 0, floor: 0, capped: 0, liar: 0, later: 0, laterUnspentAll: 0, laterUnspentCouldAll: 0, laterUnspentCouldAtDraw: 0, laterUnspentAtDraw: 0, tabsRepeat: 0, tabsWithQuotes: 0, laterCards: [], noLineCards: [] };
  for (const [k, v] of plan.outcome) {
    if (v === 'no-line') { out.noLine += 1; out.noLineCards.push(k); }
    else if (v === 'no-speaker') out.noSpeaker += 1;
    else if (v === 'quote:floor') out.floor += 1;
    else if (v === 'capped') out.capped += 1;
  }
  const facts = M.factsOf(town);
  const lawful = M.CO.isLawfulSpeaker;
  const temperOf = M.VP.temperOf;
  const domainOf = (card, npc, tier0) => {
    const temper = temperOf(npc);
    const lines = card.pools.flatMap((p) => M.SAID[p] || []);
    return lines.flatMap((l) => {
      if (!M.VP.speakerAdmits(l.speaker || [], npc, card, ctx, tier0)) return [];
      const v = l.versions[temper];
      if (l.ineligible || v.ineligible || !M.CW.cardAdmits(v, card)) return [];
      const text = M.VP.filled(v.text, card.fill);
      if (text === null) return [];
      return [{ id: str(l.id), text, needs: v.needs || [], excludes: v.excludes || [], crisis: v.crisis || [] }];
    });
  };
  const couldSay = (card, npc, tier0) => domainOf(card, npc, tier0).some((d) => M.FV.declarationAdmits(M.FV.declarationOf(d), facts).admitted);
  const byKey = new Map(cards.map((c) => [`${c.kind}:${c.id}`, c]));
  const spentAll = new Set(plan.speakers.values());
  // who was spent before each card's turn (the plan's own order; the liar is spent from the start)
  const liarQ = [...plan.quotes.values()].find((q) => q.liar);
  if (liarQ) out.liar = 1;
  const spentBefore = new Map();
  { const acc = new Set(liarQ ? [liarQ.speaker.id] : []); for (const k of plan.order) { spentBefore.set(k, new Set(acc)); acc.add(plan.speakers.get(k)); } }
  const tabs = new Map();
  for (const [k, q] of plan.quotes) {
    if (!tabs.has(q.tab)) tabs.set(q.tab, []);
    tabs.get(q.tab).push(q.speaker.temper);
    if (q.liar) continue;
    const card = byKey.get(k);
    if (!card) continue;
    const tierIdx = card.tiers.findIndex((people) => people.some((n) => str(n.id) === q.speaker.id && lawful(n)));
    if (tierIdx <= 0) continue;
    out.later += 1;
    const own = card.tiers[0].filter((n) => lawful(n) && !card.exclude.has(str(n.id)) && str(n.id) !== q.speaker.id);
    const unspentAll = own.filter((n) => !spentAll.has(str(n.id)));
    const before = spentBefore.get(k) || new Set();
    const unspentAtDraw = own.filter((n) => !before.has(str(n.id)));
    const couldAll = unspentAll.filter((n) => couldSay(card, n, true));
    const couldAtDraw = unspentAtDraw.filter((n) => couldSay(card, n, true));
    if (unspentAll.length) out.laterUnspentAll += 1;
    if (unspentAtDraw.length) out.laterUnspentAtDraw += 1;
    if (couldAll.length) out.laterUnspentCouldAll += 1;
    if (couldAtDraw.length) out.laterUnspentCouldAtDraw += 1;
    out.laterCards.push({ k, sp: q.speaker.id, tier: tierIdx, pools: card.pools, state: card.state, unspentAll: unspentAll.length, couldAll: couldAll.map((n) => str(n.id)), couldAtDraw: couldAtDraw.map((n) => str(n.id)) });
  }
  for (const tempers of tabs.values()) {
    out.tabsWithQuotes += 1;
    if (new Set(tempers).size < tempers.length) out.tabsRepeat += 1;
  }
  return out;
}

/** Births every row once, plans it under every tree, writes one jsonl line a town. */
export async function runPlans(E, plan, out, { saveDir = null, trees = null } = {}) {
  const { TREES, BIRTH } = E;
  await BIRTH.loadGenerationLawPayloads();
  const names = trees || Object.keys(TREES);
  if (saveDir && !existsSync(saveDir)) mkdirSync(saveDir, { recursive: true });
  let n = 0;
  for (const row of plan) {
    const t0 = Date.now();
    let line;
    try {
      let town = BIRTH.generateSettlementPipeline(BIRTH.birthConfig(row.config), null, { seed: row.seed, customContent: {} });
      const recordHash = sha(town);
      const tBirth = Date.now() - t0;
      town = BIRTH.withPublicProse(town, BIRTH.composePublicProse(town));
      const stampJson = JSON.stringify(town);
      const stampHash = sha(stampJson);
      if (saveDir) writeFileSync(`${saveDir}/${row.seed}.json.gz`, gzipSync(stampJson, { level: 4 }));
      const per = {}; let prev = null;
      for (const name of names) {
        const M = TREES[name];
        const p = M.VP.voicePlanOf(town, { audience: 'owner' });
        const cp = compactPlan(p);
        const js = JSON.stringify(cp);
        const m = measure(M, town, p);
        per[name] = { same: prev !== null && js === prev, plan: prev !== null && js === prev ? undefined : cp, m };
        prev = js;
      }
      // the record is not written into by a plan
      const after = sha(JSON.stringify(town));
      // a JSON round trip of the record plans the same (the replan method's premise), asked of the LAST tree
      const last = TREES[names[names.length - 1]];
      const rt = JSON.stringify(compactPlan(last.VP.voicePlanOf(JSON.parse(stampJson), { audience: 'owner' })));
      // and through normalizeSettlement, as the PDF's caller plans
      let norm = null;
      try { norm = JSON.stringify(compactPlan(last.VP.voicePlanOf(BIRTH.normalizeSettlement(JSON.parse(stampJson)), { audience: 'owner' }))); } catch (e) { norm = `ERR ${String(e).slice(0, 200)}`; }
      const tipJs = prev;
      const crises = (Array.isArray(town.stress) ? town.stress : [town.stress]).filter(Boolean).map((s) => s.type || s.label);
      line = { seed: row.seed, size: row.size, tier: town.tier, id: town.id, name: town.name, crises, recordHash, stampHash, mutated: after !== stampHash, roundTripSame: rt === tipJs, normSame: norm === tipJs, tBirth, ms: Date.now() - t0, per };
    } catch (e) {
      line = { seed: row.seed, size: row.size, error: String(e?.stack || e).slice(0, 2000) };
    }
    appendFileSync(out, `${JSON.stringify(line)}\n`);
    n += 1;
    if (n % 25 === 0) console.log(`${new Date().toISOString()} ${n}/${plan.length} last ${row.seed} ${line.ms ?? 'ERR'}ms`);
  }
}
