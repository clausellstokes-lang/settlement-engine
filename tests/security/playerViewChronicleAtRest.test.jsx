/** @vitest-environment jsdom */
/**
 * tests/security/playerViewChronicleAtRest.test.jsx — THE OWNER'S PLAYER VIEW OF A SAVE READS WHAT A PLAYER WOULD.
 *
 * The player view (`OutputContainer.jsx`, `playerView` on, over a saved settlement) is what a DM turns on to show the table
 * their town. Its Chronicle tab prints the entries the players' page at rest of the same record prints
 * (`lib/gallery.js :: atRestDossier`, its chronicle read as the page reads it, `OutputContainer.jsx :: collectChronicle`),
 * through the one function the players' files read a feed with (`domain/display/playersFeedAtRest.js`). With the player
 * view off, the owner's own Chronicle prints every entry of the owner's feed. One assertion is absolute, read off the owner's
 * record: no hidden power in any letter case or any form an identifier gives it (`tests/fixtures/hiddenNameForms.js`), and no house the page at rest withholds by its exact name, in the player view.
 * The births: the criminal dial up, the product's events applied to each hidden house and power, each event's log entry kept
 * as a save keeps it. Every loop collects its cases and asserts once.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ storeState: { settlement: null, savedSettlements: [], userPrefs: {} } }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.storeState);
  useStore.getState = () => mocks.storeState;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
// The landing tab is not under test.
vi.mock('../../src/components/new/tabs/OverviewTab', () => ({ default: () => <div data-testid="overview-stub" /> }));

import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { hiddenPowerNamesOf } from '../../src/domain/display/publicSafe.js';
import { namesIn } from '../fixtures/hiddenNameForms.js';
import { playersRecordAtRest } from '../../src/domain/display/playersRecordAtRest.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { buildTargetOptions, institutionTargets } from '../../src/domain/events/targetRosters.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import OutputContainer, { collectChronicle } from '../../src/components/OutputContainer.jsx';

const NOW = '2026-01-01T00:00:00.000Z';
const json = (v) => JSON.parse(JSON.stringify(v));
/** Births whose records hide a power and several houses (measured): a city and a metropolis. */
const BIRTHS = Object.freeze([{ seed: 'feedcure-birth-2', tier: 'city' }, { seed: 'feedcure-birth-7', tier: 'metropolis' }]);
const housesOf = (r) => (Array.isArray(r.institutions) ? r.institutions : []).filter((h) => h && typeof h === 'object');

function born({ seed, tier }) {
  const cfg = { priorityCriminal: 80, selectedStressesRandom: false, selectedStresses: ['infiltrated'] };
  let live = json(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, ...cfg }), null, { seed, customContent: {} }));
  const shown = new Set(housesOf(playersRecordAtRest(live)).map((h) => h.name));
  const hiddenHouses = housesOf(live).map((h) => h.name).filter((n) => typeof n === 'string' && !shown.has(n));
  const hiddenPowers = hiddenPowerNamesOf(live);
  const log = [];
  const event = (type, targetId, payload = {}) => {
    const r = applyEvent({ settlement: live, systemState: null, event: { id: `${type}-${log.length}`, type, targetId, payload, cause: 'world_event' }, now: NOW });
    if (r.veto) return;
    live = json(r.nextSettlement);
    log.push(json(r.logEntry));
  };
  const houses = institutionTargets(live);
  const powers = buildTargetOptions(live, 'factions');
  for (const name of hiddenHouses) { const id = houses.find((o) => o.name === name)?.id || name; event('DAMAGE_INSTITUTION', id); event('IMPAIR_INSTITUTION', id); }
  for (const name of hiddenPowers) { const id = powers.find((o) => o.name === name)?.id || name; event('IMPAIR_FACTION', id, { severity: 0.6 }); event('EXPOSE_CORRUPTION', id); event('KILL_LEADER', id); }
  event('STARTED_RIOT', '');
  event('PLAGUE', '');
  return { seed, id: `save-${seed}`, sv: live, log, hiddenHouses, hiddenPowers };
}

/** The Chronicle tab's text, the save in the store, the view as asked. */
async function chronicleTab(t, playerView) {
  mocks.storeState = { settlement: null, userPrefs: {}, savedSettlements: [{ id: t.id, name: t.sv.name, campaignState: { phase: 'canon', startedAt: NOW, eventLog: t.log } }] };
  render(<OutputContainer settlement={t.sv} saveId={t.id} readOnly playerView={playerView} />);
  fireEvent.click(await screen.findByText('Notes'));
  fireEvent.click(screen.getByRole('tab', { name: /Chronicle/ }));
  // The lazy tab has loaded once an entry's source stamp is on the page.
  await screen.findAllByTitle(/A change you authored|Driven by the wider world|Caused by the party/);
  const text = screen.getByRole('tabpanel').textContent || '';
  cleanup();
  return text;
}

let BORN = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  BORN = BIRTHS.map(born).map((t) => {
    const pageChronicle = atRestDossier({ name: t.sv.name, tier: t.sv.tier, data: t.sv, chronicle: t.log }).chronicle;
    const page = collectChronicle(null, t.sv, pageChronicle);
    const owner = collectChronicle({ id: t.id, campaignState: { startedAt: NOW, eventLog: t.log } }, t.sv);
    return { ...t, page, owner, expectFirst: page[0]?.summary };
  });
}, 600000);
afterEach(cleanup);

describe('the owner\'s player view of a save reads what a player would', () => {
  test('the births are not vacuous: each hides a power and a house, and the page at rest drops lines the owner\'s log holds', () => {
    expect(BORN.filter((t) => !t.hiddenPowers.length || !t.hiddenHouses.length || !(t.page.length < t.owner.length) || !t.expectFirst).map((t) => t.seed)).toEqual([]);
  });

  test('THE PLAYER VIEW: the Chronicle tab prints the entries the players\' page at rest prints, and none it drops', async () => {
    const apart = [];
    for (const t of BORN) { // seed-loop: collected
      const text = await chronicleTab(t, true);
      const kept = new Set(t.page.map((e) => e.summary));
      for (const e of t.page) if (!text.includes(e.summary)) apart.push(`${t.seed} missing: ${e.summary.slice(0, 60)}`);
      for (const e of t.owner) if (!kept.has(e.summary) && text.includes(e.summary)) apart.push(`${t.seed} printed: ${e.summary.slice(0, 60)}`);
    }
    expect(apart).toEqual([]);
  }, 120000);

  test('absolute: no hidden power in any letter case or any form an identifier gives it, and no house the page at rest withholds by its exact name, in the player view', async () => {
    const found = [];
    for (const t of BORN) { // seed-loop: collected
      const text = await chronicleTab(t, true);
      for (const n of namesIn(text, t.hiddenPowers)) found.push(`${t.seed} power: ${n}`);
      for (const n of t.hiddenHouses) if (text.includes(n)) found.push(`${t.seed} house: ${n}`);
    }
    expect(found).toEqual([]);
  }, 120000);

  test('THE OWNER\'S VIEW: with the player view off, the Chronicle prints the owner\'s own feed, entry for entry', async () => {
    const missing = [];
    let named = 0;
    for (const t of BORN) { // seed-loop: collected
      const text = await chronicleTab(t, false);
      for (const e of t.owner) if (!text.includes(e.summary)) missing.push(`${t.seed}: ${e.summary.slice(0, 60)}`);
      named += t.hiddenHouses.filter((n) => text.includes(n)).length;
    }
    expect(missing).toEqual([]);
    expect(named).toBeGreaterThan(0);
  }, 120000);
});
