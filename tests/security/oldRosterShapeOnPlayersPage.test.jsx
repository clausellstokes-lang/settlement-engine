/** @vitest-environment jsdom */
/**
 * tests/security/oldRosterShapeOnPlayersPage.test.jsx — A SAVE OF THE OLD ROSTER SHAPE ON THE PLAYERS' PAGE (SERVER-VEIL,
 * unit 4; migration 217 and its client twin).
 *
 * An old save keys its powers' roster `name` (not `faction`) and gives each power's standing as a word, not a figure
 * (`domain/factions/powerBands.js :: isOldPowerShape`). The guarantees, on the players' page AS SERVED (the record written
 * to the migration chain under PGlite and read back as anon through `get_gallery_dossier`, then cut by the client's door at
 * rest: `servedRecordPglite.js`):
 *   - a power stamped hidden is named on no tab in any letter case: Overview, History, Power (its name is a row's
 *     `faction`, else its `name`: `publicSafe.js :: hiddenPowerNamesOf`, 217 :: `_gallery_hidden_power_names`);
 *   - a share that is not known prints no figure: the Power tab's roster prints no "0 percent", no "power 0", no figure on
 *     a row, and its heading says "shares among the powers listed" only where a share is printed
 *     (`PowerStrata.jsx :: TheFactions`, `FactionRow`).
 * CONTROL: the same births in the current shape print their shares and the heading's words, as before; the owner's
 * record of the old shape names the hidden power (so the arms are not vacuous).
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { chainDb } from './migrationChainPglite.js';
import { servedRoads } from './servedRecordPglite.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { PRINTED_FIGURE_WORDS } from '../../src/data/printedFigureWords.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const BIRTHS = Object.freeze([
  { settType: 'village', seed: 'veil-scan-village-0' },
  { settType: 'town', seed: 'veil-scan-town-18' },
  // RE-KEYED 2026-12-23 from veil-scan-city, which stamps no hidden power under the older law now (3d53e4737e, what stands where): the lowest veil-scan-city-# that does
  { settType: 'city', seed: 'veil-scan-city-10' },
]);
const json = (v) => JSON.parse(JSON.stringify(v));
const anyCase = (text, name) => text.toLowerCase().includes(name.toLowerCase());

/** The old roster shape of a record: each power row keyed `name`, its standing a word. */
function oldShapeOf(s) {
  const out = json(s);
  out.powerStructure.factions = out.powerStructure.factions.map(({ faction, power, powerLabel, ...rest }) => ({ ...rest, name: faction, power: String(powerLabel || 'minor').toLowerCase() }));
  return out;
}

/** @type {any} */
let W = null;
/** @type {Array<{ seed: string, hidden: string, owner: any, page: any, current: any }>} */
const TOWNS = [];
beforeAll(async () => { W = await servedRoads((await chainDb()).db); }, PGLITE_BOOT_TIMEOUT_MS);
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const { settType, seed } of BIRTHS) {
    // the older law: a settlement saved under it may hold a hidden power of the forge's own; one of today holds none
    const born = json(generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType, priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] }), _seatLawVersion: 2 }, null, { seed, customContent: {} }));
    const hidden = born.powerStructure.factions.find((f) => f.hidden === true)?.faction;
    born.history = { ...(born.history || {}), historicalEvents: [...(born.history?.historicalEvents || []), { type: 'political', name: 'A Quiet Bargain', description: `The toll-keeper took coin from ${hidden} and said nothing.`, yearsAgo: 2, severity: 'minor' }] };
    const owner = oldShapeOf(born);
    TOWNS.push({ seed, hidden, owner, page: (await W.atRest(owner)).settlement, current: (await W.atRest(born)).settlement });
  }
}, 600000);
afterEach(cleanup);

/** The text a players' tab prints of a record. */
function printed(Tab, rec) {
  const props = Tab === PowerTab ? { powerStructure: rec.powerStructure, settlement: rec, narrativeNote: null } : { settlement: rec };
  const { container, unmount } = render(<Tab {...props} publicDossier playerView />);
  const text = container.textContent || '';
  // the spoken shares: every spoken name, and the old distribution bar's segment labels read in the rebuilt Power tab's own
  // form of the same thing (TABS SWITCH F 1, T-25 point 2 (b); the bar is not drawn, E-66 point 4): each roster row's printed
  // name and its printed share, in the bar's words (`<name>: <share> percent (power <share>)`, or the name alone where no
  // share prints, as the bar spoke a share not known)
  const rowLabels = [...container.querySelectorAll('.lk-power-row')].map((row) => {
    const name = row.querySelector('.lk-entry__name')?.textContent || '';
    const share = row.querySelector('.lk-power-share')?.textContent || '';
    return share ? `${name}: ${share} percent (power ${share})` : name;
  });
  const labels = [...[...container.querySelectorAll('[aria-label]')].map((n) => n.getAttribute('aria-label')), ...rowLabels].join('\n');
  // each roster row's figure: the rebuilt Power tab's share cell (TABS SWITCH F 1, T-25 point 2 (b); was the right-aligned
  // figure cell of PowerStrata.jsx :: FactionRow, found by its inline style)
  const rowFigures = [...container.querySelectorAll('.lk-power-row .lk-power-share')].map((n) => n.textContent);
  unmount();
  return { text, labels, rowFigures };
}

describe('a save of the old roster shape on the players\' page, as served', () => {
  it('NOT VACUOUS: each owner\'s record is the old shape and names a power stamped hidden', () => {
    const today = json(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'village', priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] }), null, { seed: BIRTHS[0].seed, customContent: {} }));
    expect(today.powerStructure.factions.filter((f) => f.hidden), 'a settlement of today holds no hidden power').toEqual([]);
    for (const t of TOWNS) {
      expect(t.hidden, t.seed).toBeTruthy();
      expect(t.owner.powerStructure.factions.every((f) => typeof f.name === 'string' && typeof f.power === 'string' && !('faction' in f)), t.seed).toBe(true);
      expect(JSON.stringify(t.owner), t.seed).toContain(t.hidden);
    }
  });
  it('a power stamped hidden is named on no tab, in any letter case: Overview, History, Power', () => {
    const found = [];
    for (const t of TOWNS) {
      for (const [label, Tab] of [['Overview', OverviewTab], ['History', HistoryTab], ['Power', PowerTab]]) {
        const { text, labels } = printed(Tab, t.page);
        if (anyCase(`${text}\n${labels}`, t.hidden)) found.push(`${t.seed} :: ${label}`);
      }
    }
    expect(found).toEqual([]);
  });
  it('a share that is not known prints no figure: no "0 percent", no "power 0", no row figure, no heading of shares', () => {
    for (const t of TOWNS) {
      const { text, labels } = printed(PowerTab, t.page);
      expect(text, `${t.seed}: anchored, the roster prints`).toContain(`The powers (${t.page.powerStructure.factions.length})`); // the rebuilt head, in the kit's sentence case (T-25 point 2 (b))
      expect(labels, `${t.seed}: anchored, the bar's labels are read`).toContain(t.page.powerStructure.factions[0].name);
      // anchored: the line above shows the bar's labels name the roster's first power
      expect(labels, t.seed).not.toMatch(/\b0 percent|\(power 0\)/);
      const { rowFigures } = printed(PowerTab, t.page);
      expect(rowFigures, `${t.seed}: every row's figure cell, empty`).toEqual(t.page.powerStructure.factions.map(() => ''));
      // anchored: the heading "The powers (N)" is asserted present at the top of this loop
      expect(text, t.seed).not.toContain(PRINTED_FIGURE_WORDS.powersTitleTail);
    }
  });
  it('CONTROL: the same births in the current shape print their shares and the heading\'s words, as before', () => {
    for (const t of TOWNS) {
      const { text, labels } = printed(PowerTab, t.current);
      expect(text, t.seed).toContain(PRINTED_FIGURE_WORDS.powersTitleTail);
      expect(labels, t.seed).toMatch(/: \d+ percent \(power \d+\)/);
      expect(printed(PowerTab, t.current).rowFigures, `${t.seed}: every row's figure printed`).toEqual(t.current.powerStructure.factions.map((f) => String(f.power)).sort((a, b) => Number(b) - Number(a))); // largest first (powerView.js :: rosterShownOf)
    }
  });
});
