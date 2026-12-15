/** @vitest-environment jsdom */
/**
 * unaffiliateOneWord127.test.jsx — CULTURE-TRUE 127, 127-41 (READER 127-5's addendum on 9220b607e): ONE WORD FOR ONE PERSON ON ONE
 * SCREEN, the wanderer row. Since 127-40 N3 the realm's ledger stores the line's word for an envoy ("Elder Priest", as the
 * circulation road always did), and `UnaffiliatesSection` printed it beneath her own card on her own town's NPCs tab: "Elder
 * Priestess" on the card above "Matrona Kamytzes (former Elder Priest)" (V dp-village-127; 122 of 122 envoys, both pages). The
 * row now prints the ledger's role through `copiedRoleAsHeld` by the page's own card, by name: her form where the page holds her
 * card; the stored word where it does not (a person of another town). RED at 9220b607e on the owner's and the players' page.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

afterEach(cleanup);

const storeState = {
  savedSettlements: [], campaigns: [], auth: { user: { id: 'owner-1' }, tier: 'premium' }, isElevated: () => false,
  assignNpc: vi.fn(), killNpc: vi.fn(), pardonNpc: vi.fn(), undoLastNpcVerb: vi.fn(), npcVerbUndoStack: [],
};
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.getState = () => storeState;
  useStore.subscribe = () => () => {};
  return { useStore };
});

import UnaffiliatesSection from '../../src/components/new/tabs/UnaffiliatesSection.jsx';
import { graduateNpc } from '../../src/domain/worldPulse/npcLedger.js';

/** her card on her own town's roster (127-15's words: the office stored as its base word, her title a minted woman's form) */
const MATRONA = Object.freeze({ id: 'npc_7', name: 'Matrona Kamytzes', gender: 'female', role: 'Elder Priest', title: 'the priestess', institution: { title: 'the priest' } });
const TOWN = Object.freeze({ id: 'sav_athen', name: 'Athenadion', npcs: [MATRONA] });
const SAVES = [{ id: 'sav_athen', name: 'Athenadion', settlement: TOWN }];

/** the ledger holds her, graduated by the envoy road with the line's word, resting at her own town */
function campaignWithEnvoy() {
  let worldState = { simulationRules: { npcConsequencesEnabled: true }, tick: 20 };
  const g = graduateNpc({
    worldState, settlementSeed: 'seed-athen', settlementId: 'sav_athen',
    rosterIdentity: { rosterId: 'npc_7', name: 'Matrona Kamytzes', role: 'Elder Priest' }, tick: 4, verdictCause: 'none',
  });
  worldState = g.worldState;
  const ledger = JSON.parse(JSON.stringify(worldState.spatialLedgers.npcLedger));
  ledger.roamers[g.wnpcId].residency = { settlementId: 'sav_athen', sinceTick: 6, untilTick: 40 };
  worldState = { ...worldState, spatialLedgers: { ...worldState.spatialLedgers, npcLedger: ledger } };
  return { id: 'camp-1', settlementIds: ['sav_athen'], worldState };
}

describe('127-41: the wanderer row prints the ledger\'s role as her card on the same page prints it', () => {
  /** @param {Record<string, unknown>} props */
  const herRow = (props) => {
    storeState.campaigns = [campaignWithEnvoy()];
    storeState.savedSettlements = SAVES;
    render(<UnaffiliatesSection saveId="sav_athen" settlement={TOWN} {...props} />);
    const rows = screen.getAllByTestId('unaffiliate-row');
    expect(rows.length, 'anti-vacuity: her row').toBe(1);
    return rows[0].textContent;
  };
  test('the owner\'s page: "former Elder Priestess" beneath her card, never "former Elder Priest"', () => {
    expect(herRow({})).toContain('Matrona Kamytzes(former Elder Priestess)');
  });
  test('the players\' page: no section and no row (N-16: a reader\'s page draws nothing the record does not carry)', () => {
    storeState.campaigns = [campaignWithEnvoy()];
    storeState.savedSettlements = SAVES;
    const { container } = render(<UnaffiliatesSection saveId="sav_athen" settlement={TOWN} playerView />);
    expect(container.querySelector('[data-testid="dossier-unaffiliates"]')).toBeNull();
    expect(screen.queryAllByTestId('unaffiliate-row')).toHaveLength(0);
  });
  test('a person the page holds no card for prints the ledger\'s word as stored', () => {
    storeState.campaigns = [campaignWithEnvoy()];
    storeState.savedSettlements = SAVES;
    render(<UnaffiliatesSection saveId="sav_athen" settlement={{ ...TOWN, npcs: [] }} />);
    expect(screen.getAllByTestId('unaffiliate-row')[0].textContent).toContain('Matrona Kamytzes(former Elder Priest)');
  });
});
