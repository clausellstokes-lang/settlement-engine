/** @vitest-environment jsdom */
/**
 * ON A READER'S PAGE EVERY PART OF A DOSSIER'S PAGE DRAWS FROM THE RECORD THE PAGE IS HANDED AND NOTHING ELSE; on the
 * maker's own page, not a shared one, a part reads as today (N-16 point 4 (a)). The People page's section of people
 * without a place, on both faces of a shared page, in every state of the app's own store this file makes, with the
 * owner's own page as the control.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { useStore } from '../../src/store/index.js';
import UnaffiliatesSection from '../../src/components/new/tabs/UnaffiliatesSection.jsx';
import { graduateNpc } from '../../src/domain/worldPulse/npcLedger.js';

const PERSON = Object.freeze({ id: 'npc_7', name: 'Matrona Kamytzes', gender: 'female', role: 'Elder Priest' });
const TOWN = Object.freeze({ id: 'sav_athen', name: 'Athenadion', npcs: [PERSON] });
const SAVES = [{ id: 'sav_athen', name: 'Athenadion', settlement: TOWN }];

function realmHolding(settlementId) {
  let worldState = { simulationRules: { npcConsequencesEnabled: true }, tick: 20 };
  const g = graduateNpc({
    worldState, settlementSeed: 'seed-athen', settlementId,
    rosterIdentity: { rosterId: 'npc_7', name: PERSON.name, role: PERSON.role }, tick: 4, verdictCause: 'none',
  });
  worldState = g.worldState;
  const ledger = JSON.parse(JSON.stringify(worldState.spatialLedgers.npcLedger));
  ledger.roamers[g.wnpcId].residency = { settlementId, sinceTick: 6, untilTick: 40 };
  worldState = { ...worldState, spatialLedgers: { ...worldState.spatialLedgers, npcLedger: ledger } };
  return { id: 'camp-1', settlementIds: [settlementId], worldState };
}

const STORE_EMPTY = { campaigns: [], savedSettlements: [] };
const STATES = {
  'nothing': {},
  'a realm that lists the page\'s settlement': { campaigns: [realmHolding('sav_athen')] },
  'that realm and its saves': { campaigns: [realmHolding('sav_athen')], savedSettlements: SAVES },
};
const FACES = {
  'a shared page, the switch off': { playerView: true, publicDossier: true },
  'a shared page, the switch on': { publicDossier: true },
};
const drawn = (props, store) => {
  act(() => { useStore.setState({ ...STORE_EMPTY, ...store }); });
  const { container, unmount } = render(<UnaffiliatesSection settlement={TOWN} {...props} />);
  const out = { section: container.querySelectorAll('[data-testid="dossier-unaffiliates"]').length, text: container.textContent || '' };
  unmount();
  return out;
};

afterEach(() => { cleanup(); act(() => { useStore.setState(STORE_EMPTY); }); });

describe("the People page's section of people without a place draws nothing on a reader's page that the record does not carry", () => {
  for (const [face, props] of Object.entries(FACES)) {
    for (const [state, store] of Object.entries(STATES)) {
      test(`${face}, the store holding ${state}: no rubric and no row`, () => {
        const got = drawn(props, store);
        expect(got.section).toBe(0);
        expect(got.text).not.toContain('Without a place here'); // anchored: the owner's control below proves drawn() reads this rubric where the section prints
        expect(got.text).not.toContain(PERSON.name); // anchored: the owner's control below proves drawn() reads this name where the section prints
      });
    }
  }
  test("the owner's own page (the control): the realm's rubric and row print as today", () => {
    const got = drawn({ saveId: 'sav_athen' }, STATES['that realm and its saves']);
    expect(got.section).toBe(1);
    expect(got.text).toContain('Without a place here');
    expect(got.text).toContain(PERSON.name);
  });
});
