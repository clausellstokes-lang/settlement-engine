/** @vitest-environment jsdom */
// SITE-PAGE CREATE K, step A (a proof tool, never a test of the suite: its name matches no test pattern; run it with
// `sh tools/sectionSearchMeasure.sh <tree> <out.json>`, which copies it into that tree's tests for one run and takes it
// out). On TODAY'S tree it renders each of the three constraint panels alone, types each text into THAT PANEL'S OWN
// search box, and writes, by name, the rows each list shows (Expand All pressed), and what the bulk buttons and the
// pills do with the text standing. Its output pins the base's rows for the cross-tree arm of the one search.
import { afterEach, beforeEach, test } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { writeFileSync } from 'node:fs';
import InstitutionalGrid from '../src/components/InstitutionalGrid.jsx';
import ServicesTogglePanel from '../src/components/ServicesTogglePanel.jsx';
import TradeDynamicsPanel from '../src/components/TradeDynamicsPanel.jsx';
import { useStore } from '../src/store/index.js';

const TIER = 'town';
const TEXTS = JSON.parse(process.env.SECTION_SEARCH_TEXTS || '[]');
const OUT = process.env.SECTION_SEARCH_OUT;
const reset = () => useStore.setState({ institutionToggles: {}, categoryToggles: {}, goodsToggles: {}, servicesToggles: {} });
beforeEach(() => { useStore.setState({ config: { ...useStore.getState().config, settType: TIER } }); reset(); });
afterEach(() => { cleanup(); reset(); });

const press = (name) => fireEvent.click(screen.getByRole('button', { name }));
const leafTexts = (c) => [...c.querySelectorAll('*')].filter((e) => e.children.length === 0).map((e) => e.textContent);
const bagSize = (bag) => Object.keys(useStore.getState()[bag]).length;

function rowsOf(panel, c) {
  if (panel === 'trade') {
    // tree-agnostic: each good is a role=button row whose first leaf is its name; Expand All opens the export and the
    // import lists, which show the same goods, so a name is kept once
    return [...new Set([...c.querySelectorAll('[role="button"][tabindex="0"]')].map((row) => leafTexts(row)[0]))];
  }
  if (panel === 'services') {
    return [...c.querySelectorAll('button[aria-label]')].map((b) => b.getAttribute('aria-label'))
      .filter((l) => / services, (expand|collapse)$/.test(l)).map((l) => l.replace(/ services, (expand|collapse)$/, ''));
  }
  return [...c.querySelectorAll('[role="button"][title]')].map((card) => leafTexts(card)[0]);
}

const PANELS = {
  institutions: { El: InstitutionalGrid, box: 'Search institutions…', bag: 'institutionToggles', expand: ['Collapse All', 'Expand All'] },
  services: { El: ServicesTogglePanel, box: 'Search services…', bag: 'servicesToggles', expand: ['Expand All'] },
  trade: { El: TradeDynamicsPanel, box: 'Search goods…', bag: 'goodsToggles', expand: ['Expand All'] },
};

function measure(panel, text) {
  const { El, box, bag, expand } = PANELS[panel];
  const { container } = render(<El />);
  if (text) fireEvent.change(screen.getByLabelText(box), { target: { value: text } });
  for (const b of expand) press(b);
  const rows = rowsOf(panel, container);
  const serviceRows = panel === 'services' ? container.querySelectorAll('.svc-card-row').length : undefined;
  press('Force All'); const forceAll = bagSize(bag);
  press('Forced (' + (panel === 'institutions' ? Object.values(useStore.getState()[bag]).filter((v) => v.require).length
    : container.textContent.match(/Forced \((\d+)\)/)[1]) + ')');
  for (const b of expand) press(b);
  const forcedPillRows = rowsOf(panel, container);
  press('Reset'); const afterReset = bagSize(bag);
  press('Exclude All'); const excludeAll = bagSize(bag);
  press('Reset');
  cleanup();
  return { rows, serviceRows, bulk: { forceAll, excludeAll, afterReset }, forcedPillRows: forcedPillRows.length };
}

test('measure the three panels, each text in its own box', () => {
  const out = { tier: TIER, texts: {} };
  for (const text of ['', ...TEXTS]) {
    out.texts[text] = {};
    for (const panel of Object.keys(PANELS)) out.texts[text][panel] = measure(panel, text);
  }
  writeFileSync(OUT, JSON.stringify(out, null, 1) + '\n');
}, 600000);
