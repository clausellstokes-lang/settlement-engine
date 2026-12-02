/** @vitest-environment jsdom */
/**
 * receiptPrintsNoSeed.test.jsx — THE STORED RECEIPT KEEPS ITS SEED; NO PAGE PRINTS IT (point 129,
 * ruling 129-S4).
 *
 * A born town's generation receipt stores the seed (SEED-1: the seed stays stored and unseen).
 * The two places that render the receipt to its owner, the history page's receipt box and the
 * PDF, are searched for that stored value in every form: zero. The search runs over rendered
 * text AND every attribute (a title, an aria label, a data field).
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import React from 'react';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/lib/flags.js', () => ({ flag: () => true }));
vi.mock('../../src/lib/analytics.js', () => ({ Funnel: { track: vi.fn() }, EVENTS: {}, track: vi.fn() }));
vi.mock('../../src/store/index.js', () => {
  const data = { auth: { tier: 'premium' }, setPurchaseModalOpen: vi.fn(), revertToSnapshot: vi.fn(), recordSnapshot: vi.fn() };
  function useStore(selector) { return selector(data); }
  useStore.getState = () => data;
  return { useStore };
});

import VersionsTab from '../../src/components/settlement/VersionsTab.jsx';
import { SettlementPDF } from '../../src/pdf/SettlementPDF.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const SEED = 'mx4zsgk30004receipt';
let town;

/** Text leaves of a @react-pdf element tree (the recordBatteryReceiptOnly walk), every prop string kept too. */
function pdfLeaves(node, out, depth = 0) {
  if (node == null || typeof node === 'boolean' || depth > 400) return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) pdfLeaves(n, out, depth + 1); return out; }
  if (typeof node === 'object') {
    for (const [k, v] of Object.entries(node.props || {})) if (k !== 'children' && typeof v === 'string') out.push(v);
    const t = node.type;
    if (typeof t === 'function') {
      const rendered = t.prototype?.isReactComponent ? new t(node.props).render() : t(node.props);
      return pdfLeaves(rendered, out, depth + 1);
    }
    if (t && typeof t === 'object' && typeof t.type === 'function') return pdfLeaves(t.type(node.props), out, depth + 1);
    if (typeof node.props?.render === 'function') return out;
    return pdfLeaves(node.props?.children, out, depth + 1);
  }
  return out;
}

beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline(birthConfig({ settType: 'town' }), null, { seed: SEED, customContent: {} });
}, 120_000);
afterEach(cleanup);

describe('the stored receipt keeps its seed and no page prints it', () => {
  it('the record holds the seed in its receipt (the search below is not vacuous)', () => {
    expect(town.generationCoherenceReceipt?.seed).toBe(SEED);
    expect(JSON.stringify(town.generationCoherenceReceipt)).toContain(SEED);
  });

  it('the owner\'s history page, receipt box included, prints no seed in text or attribute', () => {
    const { container } = render(<VersionsTab save={{ id: 's1', name: town.name, settlement: town, versionHistory: [] }} />);
    expect(container.textContent.length, 'anchor: the history page rendered').toBeGreaterThan(40);
    expect(container.innerHTML.includes(SEED), 'the history page prints the seed').toBe(false);
  });

  it('the PDF prints no seed in any text leaf or string prop', () => {
    const leaves = pdfLeaves(React.createElement(SettlementPDF, { settlement: town }), []);
    const text = leaves.join('\n');
    expect(text, 'anchor: the PDF names its town').toContain(town.name);
    expect(text.includes(SEED), 'the PDF prints the seed').toBe(false);
  });
});
