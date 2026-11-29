// READER VOICES 2 scratch: the PLANT probe (V-6-b; my own chain checker, not the builder's test).
// The planted tree is the tip's source with the two line files wrapped so the pools can be swapped between plans.
import * as VP from 'TREE:plant/src/domain/voices/voicePlan.js';
import * as CO from 'TREE:plant/src/domain/voices/cardsOf.js';
import * as CW from 'TREE:plant/src/domain/voices/cardWords.js';
import * as FV from 'TREE:plant/src/domain/facts/factVocabulary.js';
import { factsOf } from 'TREE:plant/src/domain/facts/factsOf.js';
import { SAID_LINES, __ORIG_SAID, __setSaid } from 'TREE:plant/src/data/voices/saidLines.js';
import { LIAR_LINES, __ORIG_LIAR, __setLiar } from 'TREE:plant/src/data/voices/liarLines.js';
import { fnv1a32, mix32, rankRendezvous } from 'TREE:plant/src/kernel/proseHash.js';
import { VOICES_TUNING } from 'TREE:plant/src/domain/voices/voicesTuning.js';
import * as VPT from 'TREE:f29c9bb6b/src/domain/voices/voicePlan.js';
import { compactPlan } from './plans.lib.jsx';
import { applyFactionRenameToSettlement } from 'TREE:plant/src/domain/factionRename.js';
import { cardHouseOf } from 'TREE:plant/src/domain/people/cardPowers.js';
import { liveInstitutions } from 'TREE:plant/src/domain/institutions/institutionRoster.js';
export { applyFactionRenameToSettlement, cardHouseOf, liveInstitutions };
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

export { VP, CO, CW, FV, factsOf, SAID_LINES, __ORIG_SAID, __setSaid, LIAR_LINES, __ORIG_LIAR, __setLiar, VOICES_TUNING, VPT, compactPlan, rankRendezvous };
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const ck = (c) => `${c.kind}:${c.id}`;
export const loadRecord = (corpus, seed) => gunzipSync(readFileSync(`/home/user/rv2/out/records-${corpus}/${seed}.json.gz`)).toString('utf8');
export const seedsOf = (corpus) => JSON.parse(readFileSync(`/home/user/rv2/plan-${corpus}.json`, 'utf8')).map((r) => r.seed);
export const planOf = (json) => { const s = JSON.parse(json); return { s, plan: VP.voicePlanOf(s, { audience: 'owner' }) }; };
const drawOf = (key, what) => mix32(fnv1a32(`${key}::${what}`)) / 4294967296;

/** The winners of a page in the order the plan tries them (tab order; the liar's card, the weight, the draw): line-blind. */
export function sequenceOf(s, plan) {
  const identity = VP.pickKeyOf(s);
  const liarQ = [...plan.quotes.entries()].find(([, q]) => q.liar);
  const liarKey = liarQ ? liarQ[0] : null;
  const seq = [];
  for (const tab of CO.VOICE_TABS) {
    const onTab = plan.cards.filter((c) => c.tab === tab && !c.silent);
    const tried = onTab.filter((c) => { const o = plan.outcome.get(ck(c)); return o && o !== 'not-drawn'; });
    const u = (c) => drawOf(identity, `voices.speaks::${c.kind}:${c.id}`);
    tried.sort((a, b) => (Number(ck(b) === liarKey) - Number(ck(a) === liarKey)) || ((a.weight === 'weighty' ? 0 : 1) - (b.weight === 'weighty' ? 0 : 1)) || (u(a) - u(b)));
    seq.push(...tried.map(ck));
  }
  return { seq, liarKey, liarId: liarQ ? liarQ[1].speaker.id : null };
}

/** Could this person say one of the card's lines under these pools (my own re-derivation of the door's admission). */
export function couldSayWith(pools, card, npc, tier0, ctx, facts) {
  const temper = VP.temperOf(npc);
  const lines = card.pools.flatMap((p) => pools[p] || []);
  return lines.some((l) => {
    if (!VP.speakerAdmits(l.speaker || [], npc, card, ctx, tier0)) return false;
    const v = l.versions[temper];
    if (l.ineligible || v.ineligible || !CW.cardAdmits(v, card)) return false;
    const text = VP.filled(v.text, card.fill);
    if (text === null) return false;
    return FV.declarationAdmits(FV.declarationOf({ id: l.id, text, needs: v.needs || [], excludes: v.excludes || [], crisis: v.crisis || [] }), facts).admitted;
  });
}

/**
 * Every card whose speaker differs between two plans of ONE record (the pools edited between them), each given a cause:
 *   own-new      a card of an edited pool that had no speaker and has one
 *   own-earlier  a card of an edited pool whose new speaker stands EARLIER in its own order (tier, a temper not yet heard, rank)
 *   own-later    a card of an edited pool whose new speaker stands later (a line taken away, a need added)
 *   mouth        its old speaker was spent upstream in the new plan, or its new speaker was freed upstream
 *   temper       the tempers heard on its tab before its turn differ
 *   cap          the tab's count before its turn differs and the card crosses the cap
 *   floor        the page was given its one quote by the floor before or after
 *   UNEXPLAINED  none of these
 */
export function classify(s, before, after, edited) {
  const npcs = new Map((s.npcs || []).map((n) => [str(n.id), n]));
  const A = sequenceOf(s, after); const B = sequenceOf(s, before);
  const seq = [...new Set([...B.seq, ...A.seq])];
  const cards = new Map(after.cards.map((c) => [ck(c), c]));
  const identity = VP.pickKeyOf(s);
  const floorB = [...before.outcome.values()].includes('quote:floor'); const floorA = [...after.outcome.values()].includes('quote:floor');
  const moved = [];
  const state = (liarId) => ({ spent: new Set(liarId ? [liarId] : []), heard: new Map(), count: new Map(), by: new Map() });
  const sb = state(B.liarId); const sa = state(A.liarId);
  const step = (st, plan, k, liarKey) => {
    const id = plan.speakers.get(k); const c = cards.get(k);
    if (!id || !c) return;
    st.spent.add(id); st.by.set(id, k);
    if (!st.heard.has(c.tab)) st.heard.set(c.tab, new Set());
    st.heard.get(c.tab).add(k === liarKey ? VP.temperOf(npcs.get(id) || {}) : VP.temperOf(npcs.get(id) || {}));
    st.count.set(c.tab, (st.count.get(c.tab) || 0) + 1);
  };
  const depth = new Map();
  const rows = [];
  const all = new Set([...seq, ...before.speakers.keys(), ...after.speakers.keys()]);
  const ordered = [...seq, ...[...all].filter((k) => !seq.includes(k))];
  for (const k of ordered) {
    const c = cards.get(k);
    const was = before.speakers.get(k) || ''; const now = after.speakers.get(k) || '';
    if (was !== now && c) {
      const own = c.pools.some((p) => edited.has(p));
      const hb = sb.heard.get(c.tab) || new Set(); const ha = sa.heard.get(c.tab) || new Set();
      const temperDiff = hb.size !== ha.size || [...hb].some((t) => !ha.has(t));
      const mouthWas = was && sa.spent.has(was) && !sb.spent.has(was);
      const mouthNow = now && sb.spent.has(now) && !sa.spent.has(now);
      const ob = before.outcome.get(k); const oa = after.outcome.get(k);
      const cap = (ob === 'capped') !== (oa === 'capped') && (sb.count.get(c.tab) || 0) !== (sa.count.get(c.tab) || 0);
      const floor = ob === 'quote:floor' || oa === 'quote:floor' || ((floorB || floorA) && (ob === 'not-drawn' || oa === 'not-drawn' || !seq.includes(k)));
      // the card's own order in the NEW plan (line-blind: tier, a temper already heard on the tab, rank)
      const pos = new Map();
      c.tiers.forEach((people, t) => {
        rankRendezvous(people.filter((n) => CO.isLawfulSpeaker(n)), `${identity}::voices.who::${c.kind}:${c.id}`, (n) => str(n.id))
          .forEach((n, r) => { if (!pos.has(str(n.id))) pos.set(str(n.id), [t, Number(ha.has(VP.temperOf(n))), r]); });
      });
      const less = (a, b) => (a[0] - b[0]) || (a[1] - b[1]) || (a[2] - b[2]);
      let cause = 'UNEXPLAINED'; let d = 0; let up = null;
      if (own && !was && now && !floor) cause = 'own-new';
      else if (own && was && now && pos.has(was) && pos.has(now) && less(pos.get(now), pos.get(was)) < 0 && !mouthWas) cause = 'own-earlier';
      else if (mouthWas) { cause = 'mouth'; up = sa.by.get(was); }
      else if (mouthNow) { cause = 'mouth'; up = sb.by.get(now); }
      else if (cap) cause = 'cap';
      else if (temperDiff) cause = 'temper';
      else if (floor) cause = 'floor';
      else if (own && was && now) cause = 'own-later';
      else if (own && was && !now) cause = 'own-lost';
      if (cause === 'mouth') d = 1 + (depth.get(up) ?? 0);
      if (cause === 'temper' || cause === 'cap') {
        const ups = rows.filter((r) => cards.get(r.k)?.tab === c.tab).map((r) => depth.get(r.k) ?? 0);
        d = 1 + (ups.length ? Math.min(...ups) : 0);
        if (!ups.length) cause = `${cause}?no-upstream-on-tab`;
      }
      if (cause === 'mouth' && (!up || !rows.some((r) => r.k === up))) cause = 'mouth?upstream-not-moved';
      depth.set(k, d);
      rows.push({ k, was, now, cause, depth: d, own, ob, oa, tab: c.tab, tierWas: pos.get(was)?.[0] ?? null, tierNow: pos.get(now)?.[0] ?? null });
    }
    step(sb, before, k, B.liarKey); step(sa, after, k, A.liarKey);
  }
  return rows;
}

/** Quotes whose line or words differ where the speaker is the same. */
export function lineMoves(before, after, edited) {
  const out = { own: 0, other: 0, otherList: [] };
  const cards = new Map(after.cards.map((c) => [ck(c), c]));
  for (const [k, q] of after.quotes) {
    const p = before.quotes.get(k);
    if (!p || p.speaker.id !== q.speaker.id || p.lineId === q.lineId) continue;
    const own = cards.get(k)?.pools.some((x) => edited.has(x));
    if (own) out.own += 1; else { out.other += 1; out.otherList.push(`${k}: ${p.lineId} -> ${q.lineId}`); }
  }
  return out;
}
export { writeFileSync, readdirSync };

/**
 * THE BUILDER's OWN CHAIN (tests/domain/voices/voicePlan.test.js, V-6-b (ii) as it stands at 3fad8a1c6), re-made here so a plant
 * on ANY pool can be asked what that test asks of crisis.seat: every card whose SPEAKER moved is reached from a moved card of the
 * edited pool by links of five kinds (a mouth, the tab's cap, a temper, a line, the floor). Returns the cards OUTSIDE the chain,
 * each with what I find upstream of it: a card BEFORE it on the page that shares a pool with it and whose LINE changed while its
 * speaker did not (a node the test's chain cannot hold, since its nodes are speaker moves).
 */
export function chainByTest(before, after, edited) {
  const moved = [];
  for (const c of before.cards) { const k = ck(c); const was = before.speakers.get(k) || ''; const now = after.speakers.get(k) || ''; if (was !== now) moved.push({ k, own: c.pools.some((p) => edited.has(p)), was, now }); }
  const tabOf = new Map(before.cards.map((c) => [ck(c), c.tab])); const poolsOf = new Map(before.cards.map((c) => [ck(c), c.pools]));
  const at = (p, k) => { const i = p.order.indexOf(k); return i < 0 ? Infinity : i; };
  const isBefore = (a, b) => at(before, a) < at(before, b) || at(after, a) < at(after, b);
  const floor = [...before.outcome.values(), ...after.outcome.values()].includes('quote:floor');
  const capped = (k) => [before.outcome.get(k), after.outcome.get(k)].includes('capped');
  const linkOf = (c, m) => {
    if ([m.was, m.now].filter(Boolean).some((x) => x === c.was || x === c.now)) return 'mouth';
    if (tabOf.get(c.k) === tabOf.get(m.k) && isBefore(c.k, m.k)) return capped(m.k) ? 'cap' : 'temper';
    if (isBefore(c.k, m.k) && (poolsOf.get(c.k) || []).some((x) => (poolsOf.get(m.k) || []).includes(x))) return 'line';
    return floor ? 'floor' : null;
  };
  const chain = new Map(moved.filter((m) => m.own).map((m) => [m.k, 0])); const kinds = {};
  for (let grew = true; grew;) {
    grew = false;
    for (const m of moved) {
      if (chain.has(m.k)) continue;
      for (const [k] of chain) {
        const kind = linkOf(moved.find((x) => x.k === k), m);
        if (!kind) continue;
        chain.set(m.k, chain.get(k) + 1); kinds[kind] = (kinds[kind] || 0) + 1; grew = true; break;
      }
    }
  }
  const lineOnly = before.cards.map(ck).filter((k) => before.speakers.get(k) && before.speakers.get(k) === after.speakers.get(k) && before.quotes.get(k)?.lineId !== after.quotes.get(k)?.lineId);
  const outside = moved.filter((m) => !chain.has(m.k)).map((m) => {
    const ups = lineOnly.filter((u) => isBefore(u, m.k) && (poolsOf.get(u) || []).some((x) => (poolsOf.get(m.k) || []).includes(x)));
    return { ...m, pools: poolsOf.get(m.k), tab: tabOf.get(m.k), ob: before.outcome.get(m.k), oa: after.outcome.get(m.k), lineOnlyUpstream: ups.map((u) => `${u}: ${before.quotes.get(u)?.lineId} -> ${after.quotes.get(u)?.lineId}`) };
  });
  return { moved: moved.length, roots: moved.filter((m) => m.own).length, inChain: chain.size, kinds, longest: Math.max(0, ...chain.values()), outside, lineOnly: lineOnly.length, floor };
}
