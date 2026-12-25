/** @vitest-environment jsdom */
/**
 * "TONIGHT" SAYS WHAT THE OVERVIEW SAYS (the chair's order of 2026-12-25, T1, T3 and T5), read off the drawn pages: every
 * tension of the Overview, in its words and with its sides, stands on the screen's sheet, the PDF chapter and the journal's
 * page, in the Overview's order; and a print that states no audience, or a player's, carries none of it.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { auth: { tier: 'premium' }, isElevated: () => false, phase: 'draft', systemState: null, eventLog: [], campaigns: [], savedSettlements: [] };
  function useStore(selector) { return selector(data); }
  useStore.getState = () => data;
  return { useStore };
});

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { foldSeat } from '../../src/domain/openSettlement.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import OverviewTab from '../../src/components/new/tabs/OverviewTab.jsx';
import TableView from '../../src/components/TableView.jsx';
import { TonightAtTheTable } from '../../src/pdf/sections/TonightAtTheTable.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { PDF_VARIANTS } from '../../src/pdf/variants.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { composeTonightSheet, TONIGHT_COPY } from '../../src/domain/summary/tonightSheet.js';

/** Every leaf string of an element tree, executing the hook-free PDF components. */
function deepText(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const c of node) deepText(c, out); return out; }
  if (typeof node.type === 'function') { deepText(node.type(node.props || {}), out); return out; }
  return deepText(node.props?.children, out);
}
const plain = (t) => String(t).replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]|&quot;/g, '"').replace(/\\([\\`*_{}[\]()#+\-.!|>~])/g, '$1').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const CASES = [['thorp'], ['hamlet'], ['village'], ['town'], ['city'], ['metropolis'], ['town', ['famine']], ['metropolis', ['under_siege', 'plague_onset']]];
const ROWS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads(); // every settlement is born as the Forge button makes it
  CASES.forEach(([settType, st], i) => {
    const s = printRecordOf(foldSeat(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, ...(st ? { selectedStresses: st, selectedStressesRandom: false } : {}) }), null, { seed: `tonight-whole-${i}`, customContent: {} })), { audience: 'owner' });
    const overview = plain(render(<OverviewTab settlement={s} publicDossier={false} playerView={false} />).container.textContent); cleanup();
    ROWS.push({ s, overview, sheet: composeTonightSheet(s, { audience: 'owner' }), vm: buildViewModel({ settlement: s }) });
  });
}, 120000);
afterEach(cleanup);

const journalOf = (vm, variant = 'canon_dossier') => plain(buildJournalPages(vm, { variant }).find((p) => p.name === TONIGHT_COPY.title)?.markdown || '');
const pdfOf = (s, vm, audience) => plain(deepText(TonightAtTheTable({ settlement: s, narrativeMode: false, vm, audience })).join(' '));

describe('Tonight says what the Overview says', () => {
  test('every tension of the Overview, its sides and its order, on every surface; and the safety it says', () => {
    let seen = 0;
    for (const { s, overview, sheet, vm } of ROWS) {
      const table = plain(render(<TableView settlement={s} audience="owner" onClose={() => {}} />).container.textContent); cleanup();
      const pages = { table, pdf: pdfOf(s, vm, 'owner'), journal: journalOf(vm) };
      expect(sheet.tensions.length).toBe((s.history.currentTensions || []).length);
      for (const t of sheet.tensions) {
        expect(overview).toContain(plain(t.text));
        expect(overview).toContain(plain(t.sides.join(' · ')));
        seen += 1;
      }
      for (const [name, page] of Object.entries(pages)) {
        const at = sheet.tensions.map((t) => page.indexOf(plain(t.text)));
        expect(at.every((x, i) => x >= 0 && (i === 0 || x > at[i - 1])), `${s.name}: the tensions on ${name}`).toBe(true);
        for (const t of sheet.tensions) expect(page, name).toContain(plain(t.sides.join(' · ')));
        for (const p of sheet.people) { expect(page, name).toContain(plain(p.name)); expect(page, name).toContain(plain(p.reason)); if (p.house) expect(page, name).toContain(plain(p.house)); }
        for (const f of sheet.facts) expect(page, name).toContain(plain(f.text));
        for (const h of sheet.hooks) expect(page, name).toContain(plain(h.text));
      }
      expect(overview, 'safety as the Overview says it').toContain(plain(sheet.facts.find((f) => f.id === 'safety').text).replace(/\.$/, ''));
    }
    expect(seen).toBeGreaterThan(8);
  });

  test('T5: a print that states no audience, or a player\'s, carries no tension, no reason and no safety line', () => {
    for (const { s, sheet, vm } of ROWS) {
      const table = plain(render(<TableView settlement={s} onClose={() => {}} />).container.querySelector('[data-tonight-sheet]').textContent); cleanup();
      for (const page of [pdfOf(s, vm, undefined), pdfOf(s, vm, 'players'), table]) {
        for (const p of sheet.people.filter((x) => x.reason)) expect(page).not.toContain(plain(p.reason));
        for (const t of sheet.tensions) expect(page).not.toContain(`${TONIGHT_COPY.sides}: ${plain(t.sides.join(' · '))}`);
        expect(page).not.toContain(TONIGHT_COPY.safety);
        expect(page).toContain(plain(composeTonightSheet(s).opening));
      }
    }
  });

  test('one of no office and no house prints a name with no empty brackets under it', () => {
    const { s } = ROWS[3];
    const bare = { ...s, npcs: [{ id: 'n1', name: 'Four Wind', personality: { dominant: 'Brave' } }], relationships: [], history: { currentTensions: [] }, stress: null, pressureSentence: 'Four Wind has asked for a favour' };
    const page = journalOf(buildViewModel({ settlement: bare }));
    expect(page).toContain('**Four Wind**: Brave.');
    expect(pdfOf(bare, buildViewModel({ settlement: bare }), 'owner')).toContain('Four Wind');
  });

  test('T5: every variant that carries the page is the owner\'s own; a players\' variant would be given a reader\'s page', () => {
    const carrying = Object.entries(PDF_VARIANTS).filter(([, v]) => v.chapters.tonightAtTheTable);
    expect(carrying.length).toBeGreaterThan(0);
    for (const [, v] of carrying) expect(v.audience).toBe('owner');
    const { vm, sheet } = ROWS[3];
    PDF_VARIANTS.players_test = { ...PDF_VARIANTS.canon_dossier, audience: 'players' };
    try {
      const page = journalOf(vm, 'players_test');
      expect(page.length).toBeGreaterThan(0);
      for (const p of sheet.people) expect(page).not.toContain(plain(p.reason));
      for (const t of sheet.tensions) expect(page).not.toContain(plain(t.text));
    } finally { delete PDF_VARIANTS.players_test; }
  });
});
