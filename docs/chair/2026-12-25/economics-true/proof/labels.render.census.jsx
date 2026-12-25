/** @vitest-environment jsdom */
/**
 * LABELS WITH NOTHING BEHIND THEM (E6): every page of the dossier as its owner opens it, the printed dossier's text and the
 * journal's, for the settlements of one plan, searched for the marks an empty list leaves. Run by `labels.mjs` alone.
 */
import { afterEach, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { readFileSync, writeFileSync } from 'node:fs';
import { configOf, storeFor, walkDossier } from '../../../../../tests/components/pageCensusWalk.shared.mjs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../../../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; useStore.setState = () => {};
  return { useStore };
});
vi.mock('../../../../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../../../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../../../../src/lib/analytics.js', () => ({ track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }) }));

import OutputContainer from '../../../../../src/components/OutputContainer.jsx';
import { generateSettlementPipeline } from '../../../../../src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '../../../../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../../../../src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../../../src/store/configSlice.js';
import { buildViewModel } from '../../../../../src/pdf/lib/viewModel.js';
import { SettlementPDF } from '../../../../../src/pdf/SettlementPDF.jsx';
import { buildJournalPages } from '../../../../../src/foundry/journalPages.js';

const PLAN = JSON.parse(readFileSync(process.env.LABELS_PLAN, 'utf8'));
window.matchMedia = vi.fn((q) => ({ media: q, matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }));
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};

/** The marks an empty list leaves behind. */
const MARKS = [[': .', /:\s*\.(?!\.)/], [', .', /,\s*\.(?!\.)/], [' .', /\s\.(?=\s|$)/], ['()', /\(\s*\)/], [', ,', /,\s*,/], ['label at the end', /:\s*$/], ['and at the end', /\b(?:and|or)\s*\.(?!\.)/], ['undefined', /\b(?:undefined|null|NaN|\[object Object\])\b/]];

/** The printed dossier's lines: one for each text that is no part of another. */
function printedLines(node, out, inside = null) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { if (inside) inside.push(String(node)); else out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) printedLines(n, out, inside); return out; }
  const type = node.type?.type ?? node.type;
  if (typeof type === 'function') return printedLines(type(node.props), out, inside);
  if (type === 'TEXT' && !inside) { const own = []; printedLines(node.props?.children, out, own); out.push(own.join('').replace(/\s+/g, ' ').trim()); return out; }
  return printedLines(node.props?.children, out, inside);
}

afterEach(cleanup);
let ready = false;
const found = [];
for (const row of PLAN) {
  test(row.seed, async () => {
    if (!ready) { await loadGenerationLawPayloads(); ready = true; }
    let town = generateSettlementPipeline(row.plain ? birthConfig({ ...DEFAULT_CONFIG, settType: row.size }) : configOf(row, DEFAULT_CONFIG, birthConfig), null, { seed: row.seed, customContent: {} });
    town = withPublicProse(town, composePublicProse(town));
    mocks.store = storeFor(town, vi.fn);
    const { container } = render(<OutputContainer settlement={town} />);
    const views = await walkDossier(container, { fireEvent, waitFor, expect });
    const vm = buildViewModel(town);
    views['printed dossier'] = printedLines(SettlementPDF({ settlement: town, vm }), []);
    views.journal = buildJournalPages(vm).flatMap((p) => String(p?.text?.content ?? p?.text?.markdown ?? p?.markdown ?? p?.content ?? '').split('\n'));
    expect(views['printed dossier'].length).toBeGreaterThan(100);
    expect(views.journal.length).toBeGreaterThan(20);
    for (const [view, lines] of Object.entries(views)) lines.forEach((line, i) => {
      const next = String(lines[i + 1] ?? '');
      // a label at a line's end is bare only where no value follows it: the next line is another label, or there is none
      for (const [mark, re] of MARKS) if (re.test(line) && (mark !== 'label at the end' || next === '' || /:\s*$/.test(next))) found.push({ seed: row.seed, view, mark, line: line.slice(-160), next: next.slice(0, 60) });
    });
    writeFileSync(process.env.LABELS_OUT, JSON.stringify(found));
  }, 300000);
}
