// Shared utility functions for all tab components

import { crisisOf } from '../../domain/facts/crisisKind.js';
import { LINE_WORDS, needsWord } from '../../domain/display/supplyLineWord.js';

// Builds sets of impaired/degraded/vulnerable services from trade dependencies
export function computeChainSets(settlement) {
  const tradeDeps  = new Set();
  const impaired   = new Set();
  const degraded   = new Set();
  const vulnerable = new Set();
  // W2 (LOOK LEDGER 7; the owner's word, 2026-12-12, ruled R3 in E-87 point 6 (e)): the needs that put each item in
  // `vulnerable`, so that its mark prints the word of those needs (`markWordOf`), never the old word.
  const vulnerableNeeds = new Map();
  // Services whose supply gap is actively MET by magical trade infrastructure
  // (a teleportation circle / airship dock bypassing the severed road). These are
  // NOT impaired — the magic is supplying them — so they get their own set (and a
  // blue "Magical Infrastructure" tag) instead of a red IMPAIRED one, and drop out
  // of every impairment count.
  const magicalInfra = new Set();
  const depReasons = new Map(); // service/inst name → {resource, impact, severity}
  if (!settlement) return { tradeDeps, impaired, degraded, vulnerable, magicalInfra, depReasons, vulnerableNeeds };

  const deps = settlement.economicState?.tradeDependencies || [];
  const route = settlement.config?.tradeRouteAccess || 'road';
  // Siege, once: the crisis-kind home (CENSUS-1 wave 0, fact 1).
  const hasSiege = crisisOf(settlement).has('under_siege');
  const isIsolated = route === 'isolated';

  // The generator marks a dependency met THROUGH magical trade infrastructure with a
  // dedicated impact copy ("Supplied via magical trade infrastructure: …") and drops
  // its severity to 'vulnerable'. Without this check the isolated-route trigger below
  // (`|| isIsolated`) would mislabel every such service IMPAIRED even though the
  // teleport/airship channel is actively covering it. The phrase is unique to the
  // magical branch — the severed / no-access / plain-vulnerable copies never use it.
  const isMagicallySupplied = (impact) => /magical trade infrastructure/i.test(impact || '');

  deps.forEach(dep => {
    const inst = dep.institution || '';
    tradeDeps.add(inst);
    const reason = { resource: dep.resource, impact: dep.impact, inst };
    const magical = isMagicallySupplied(dep.impact);
    (dep.affectedServices || []).forEach(svc => {
      if (magical) {
        magicalInfra.add(svc); magicalInfra.add(inst);
      } else if (dep.severity === 'critical' || hasSiege || isIsolated) {
        impaired.add(svc); impaired.add(inst);
      } else if (dep.severity === 'high') {
        degraded.add(svc); degraded.add(inst);
      } else {
        vulnerable.add(svc); vulnerable.add(inst);
        for (const k of [svc, inst]) { const list = vulnerableNeeds.get(k) || []; if (!list.includes(dep)) list.push(dep); vulnerableNeeds.set(k, list); }
      }
      if (!depReasons.has(svc)) depReasons.set(svc, reason);
      if (!depReasons.has(inst)) depReasons.set(inst, reason);
    });
  });
  // Magical-infrastructure supply takes precedence: a service actively covered by a
  // teleport/airship channel is not impaired/degraded/vulnerable even if a second,
  // non-magical dependency would otherwise flag it — so it drops out of those sets
  // (and their counts).
  for (const item of magicalInfra) { impaired.delete(item); degraded.delete(item); vulnerable.delete(item); }
  return { tradeDeps, impaired, degraded, vulnerable, magicalInfra, depReasons, vulnerableNeeds };
}

/**
 * W2: THE WORD OF A MARK for the state by cause (a house's tag, a service's pill): the word of the needs that put the
 * item in `vulnerable` (`needsWord`: "Trade dependent", or "Strained" where none can be carried), the first name that
 * holds needs before the second; "Strained", the engine's own name for the state, where the sets keep no need.
 * @param {{ vulnerableNeeds?: Map<string, unknown[]> } | null | undefined} sets @param {...string} names
 * @returns {string}
 */
export function markWordOf(sets, ...names) {
  const needs = names.map((n) => sets?.vulnerableNeeds?.get(n)).find((l) => Array.isArray(l) && l.length > 0) || [];
  return needsWord(needs)?.word ?? LINE_WORDS.strained;
}

// ── foodNarrative ─────────────────────────────────────────────────────────────
export function foodNarrative(fb, config) {
  if (!fb) return null;
  const route = config?.tradeRouteAccess || 'road';
  const deficit = fb.deficit > 0;
  const pct = fb.deficitPercent || 0;
  if (!deficit) return null; // Let the surplus path use its inline fallback
  if (route === 'isolated') return `Isolated with a ${pct}% food deficit. No trade routes cover the gap, so any supply disruption becomes an immediate survival crisis.`;
  if (route === 'port') return `Imports ${pct}% of food needs via port. Sea supply is reliable until it isn't. A blockade or naval threat converts this dependency into a famine countdown.`;
  if (route === 'river') return `River supply covers ${pct}% of food needs. Upstream disruption propagates downstream within weeks.`;
  return null; // Let inline fallback handle standard road/crossroads
}

// computeChainDepthMap — returns a Map of chainId → depth (number of hops in chain)
// depth 1 = raw resource chain (timber, iron, grain)
// depth 2 = first-order processed (smelting, food_processing)
// depth 3+ = higher-order processed (weapons_armor, luxury_goods)
export function computeChainDepthMap(settlement) {
  const activeChains = settlement?.economicState?.activeChains || [];
  const depthMap = new Map(); // chainId → depth
  
  // Assign depth based on upstreamChains length (recursive count)
  const getDepth = (chainId, visited = new Set()) => {
    if (depthMap.has(chainId)) return depthMap.get(chainId);
    if (visited.has(chainId)) return 1; // cycle guard
    visited.add(chainId);
    
    const chain = activeChains.find(c => c.chainId === chainId);
    if (!chain || !chain.upstreamChains?.length) {
      depthMap.set(chainId, 1);
      return 1;
    }
    const maxUpstreamDepth = Math.max(...chain.upstreamChains.map(uid => getDepth(uid, new Set(visited))));
    const depth = maxUpstreamDepth + 1;
    depthMap.set(chainId, depth);
    return depth;
  };
  
  activeChains.forEach(c => getDepth(c.chainId));
  return depthMap;
}
