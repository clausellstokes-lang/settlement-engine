/** @vitest-environment jsdom */
/**
 * templeTithesWhereRowStands127.test.jsx — CULTURE-TRUE 127, U6a's walker row (the thirteenth chair's ruling 127-6 of
 * 2026-11-30): THE LABEL "Temple Tithes & Rents" PRINTS ONLY WHERE THE INCOME ROW STANDS. The literal lives in one place,
 * the income seam's map (domain/display/incomeDisplayName.js), as the label of the economy's key "Church Tithes & Rents"
 * (economicState.js: the theocratic economy's tithe row). The presumed-things walker reads it as a temple claim; the
 * widened register banks it BY HAND under "after-base: culture-true-127" (mapped from the first register's row
 * ["temple", "after-release", "Church Tithes & Rents", "2c676036d6df72e9"], the same line under its old words). This test
 * is what holds the bank true: on the Economics tab and the Foundry journal the label prints where the record carries the
 * row, and nowhere else (a town with only the plain "Church Tithes" row, and a town with no tithe row).
 * MUTANT: the seam mapping the plain "Church Tithes" to "Temple Tithes & Rents" prints the label on a town without the
 * row, and reds the "without" arms.
 */
import React from 'react';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});
vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));

import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages, esc } from '../../src/foundry/journalPages.js';
import { incomeDisplayName } from '../../src/domain/display/incomeDisplayName.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const LABEL = 'Temple tithes and rents';
/** SOUTH ASIAN BUILD 2, U1b (E-157 point 3, signed): the town is Arabic-inspired, one of the five cultures that are not
 * European, so the tab prints the culture's words for the same label, as U1's table prints them there
 * (`churchLinesElsewhere.js`); the seam's label stands as written.
 * SET TO THE NEW TRUTH 2026-12-26 (round 3, copies, class 8): the journal says the page's own words for an income, so it prints the tab's label too. */
// SET TO THE NEW TRUTH 2026-12-25 (a slip about the place): this town's houses of worship print "Prayer halls", so its offerings are said with no temple
const TAB_LABEL = 'Offerings and rents';
const LABEL_MD = esc(TAB_LABEL); // the journal is Foundry markdown: its "&" is written "&amp;" (renders as "&")
const RENTS = { source: 'Church Tithes & Rents', percentage: 14, desc: 'Mandatory tithes plus rent income dominating the local economy.' };
const PLAIN = { source: 'Church Tithes', percentage: 11, desc: 'Tithes, offerings, and fees collected by resident clergy.' };

/** @param {any} town @param {any[]} tithes @returns {any} the town with its tithe rows replaced by `tithes` */
const withTithes = (town, tithes) => ({ ...town, economicState: { ...town.economicState,
  incomeSources: [...(town.economicState.incomeSources || []).filter((/** @type {any} */ s) => !/^Church Tithes/.test(String(s?.source))), ...tithes] } });
/** @param {any} town @returns {string} the Economics tab's text */
const tabText = (town) => { const { container, unmount } = render(<EconomicsTab settlement={town} narrativeNote={null} />); const t = container.textContent || ''; unmount(); return t; };
/** @param {any} town @returns {string} the Foundry journal's text, every page */
const journalText = (town) => {
  const text = buildJournalPages(buildViewModel({ settlement: town }), { settlement: town }).map((/** @type {any} */ p) => JSON.stringify(p)).join('\n');
  expect(text, 'anti-vacuity: the journal prints its Income section').toContain('## Income sources');
  return text;
};

afterEach(cleanup);

describe('127-6: "Temple Tithes & Rents" prints only where the income row stands', () => {
  /** @type {any} */ let town;
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'city', culture: 'arabic', selectedStressesRandom: false, selectedStresses: [] }),
      null, { seed: 'culture-true-127-tithes-0', customContent: {} });
  });

  test('the seam: the label is the label of the one key, and of nothing else', () => {
    expect(incomeDisplayName(RENTS)).toBe(LABEL);
    expect(incomeDisplayName(RENTS.source)).toBe(LABEL);
    expect(incomeDisplayName(PLAIN)).toBe('Temple tithes');
    expect(incomeDisplayName('Temple tithes and rents')).toBe('Temple tithes and rents'); // a DM's own row of that name passes as it stands
    expect(incomeDisplayName({ source: 'Market Taxes' })).toBe('Market taxes');
  });

  test('with the row: the tab and the journal print the label (and never the key)', () => {
    const t = withTithes(town, [RENTS]);
    expect(tabText(t)).toContain(TAB_LABEL);
    expect(journalText(t)).toContain(LABEL_MD);
    expect(tabText(t)).not.toContain('Church Tithes'); // anchored: the line two above reads LABEL in this same tab, so the tab is live
  });

  test('without the row (the plain tithe row only, or no tithe row): the label prints nowhere', () => {
    for (const [name, t] of /** @type {const} */ ([['plain row only', withTithes(town, [PLAIN])], ['no tithe row', withTithes(town, [])]])) {
      const other = incomeDisplayName((t.economicState.incomeSources || []).find((/** @type {any} */ s) => !/Tithes/.test(String(s?.source))));
      expectAbsentWithAnchor(tabText(t), TAB_LABEL, other, `${name}: the tab`); // the anchor: another income row of the same tab
      expect(journalText(t), `${name}: the journal`).not.toContain(LABEL_MD); // anchored: journalText asserts this same text prints its "## Income" section
      expect(journalText(t), `${name}: the journal, the tab's label raw`).not.toContain(TAB_LABEL); // anchored: likewise
      expect(journalText(t), `${name}: the journal, raw`).not.toContain(LABEL); // anchored: journalText asserts this same text prints its "## Income" section
    }
    // the control: the plain row prints its own label
    expect(tabText(withTithes(town, [PLAIN]))).toMatch(/Offerings(?! and rents)/); // and no temple: this town has prayer halls
  });

  test('the literal stands in src only in the seam\'s map (every print reaches it through the seam)', () => {
    /** @param {string} dir @returns {string[]} */
    const files = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? files(p) : /\.(js|jsx|mjs)$/.test(f) ? [p] : []; });
    const holders = files('src').filter((f) => readFileSync(f, 'utf8').includes(LABEL));
    expect(holders).toEqual([join('src', 'domain', 'display', 'incomeDisplayName.js')]);
  });
});
