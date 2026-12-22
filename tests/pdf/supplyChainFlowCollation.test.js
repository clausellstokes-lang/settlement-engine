/**
 * @vitest-environment node
 *
 * supplyChainFlowCollation.test.js — [determinism-pdf-locale-collation] behavioral PIN.
 *
 * The town+ supply-chain export groups categories and orders them A to Z by the need printed, as the Economics page does
 * (LISTS 167; until then by severity first, the name breaking ties). The order MUST be the one helper's
 * (design/organic/lookOrder.js), never String.localeCompare — the paid PDF export is same-seed
 * constitutional, and localeCompare collates through the host ICU/CLDR tables, so two
 * locale-sensitive labels can order differently across machines/locales.
 *
 * This walks the DETERMINISTIC element tree SupplyChainFlow builds (no react-pdf render
 * needed) and asserts the group order for a locale-sensitive pair is the helper's order
 * — a case where localeCompare(en) would give the OPPOSITE order, so a regression to
 * localeCompare fails this pin.
 */
import { describe, test, expect } from 'vitest';
import { SupplyChainFlow } from '../../src/pdf/sections/SupplyChainFlow.jsx';

/** Collect, in render order, the needLabel of every CategoryGroup element in the tree. */
function groupOrder(node, out = []) {
  if (Array.isArray(node)) { node.forEach((n) => groupOrder(n, out)); return out; }
  if (!node || typeof node !== 'object') return out;
  const p = node.props || {};
  if (typeof p.needLabel === 'string' && Array.isArray(p.chains)) out.push(p.needLabel);
  if (p.children != null) groupOrder(p.children, out);
  return out;
}

describe('SupplyChainFlow category ordering — determinism (locale-independent order)', () => {
  test('groups stand by the helper\'s order, not localeCompare', () => {
    // Two category groups with locale-sensitive labels. The helper counts no leading article and no accent
    // → ['The Älpler', 'boats']; String.localeCompare('en') and a raw codepoint order would each give another.
    const chains = [
      { chainId: 'c1', needKey: 'boats', needLabel: 'boats', status: 'ok', nodes: [] },
      { chainId: 'c2', needKey: 'alpler', needLabel: 'The Älpler', status: 'ok', nodes: [] },
    ];
    const el = SupplyChainFlow({ chains, tier: 'town' });
    expect(groupOrder(el)).toEqual(['The Älpler', 'boats']);
  });

  test('the name orders the groups whatever their state (an impaired group in its place)', () => {
    const chains = [
      { chainId: 'c1', needKey: 'apple', needLabel: 'apple', status: 'ok', nodes: [] },
      { chainId: 'c2', needKey: 'zzz', needLabel: 'zzz', status: 'broken', nodes: [] },
    ];
    const el = SupplyChainFlow({ chains, tier: 'town' });
    // LISTS 167: 'zzz' is broken and still stands after the healthy 'apple'.
    expect(groupOrder(el)).toEqual(['apple', 'zzz']);
  });
});
