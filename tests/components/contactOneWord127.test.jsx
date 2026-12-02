/** @vitest-environment jsdom */
/**
 * contactOneWord127.test.jsx — CULTURE-TRUE 127, 127-40 N4 (READER 127-5): ONE WORD FOR ONE PERSON ON ONE CARD. A cross-settlement
 * contact row (`relationships/neighbourBackLink.js :: buildInterSettlementNPCs`, and `SettlementDetail.jsx`'s twin) stores each
 * person's role and a contact sentence naming both. The sentence was composed THROUGH the door and stored (her form), while the
 * row's partner word prints through the door only where the page holds the partner's town: on the players' page it cannot, so the
 * card read "Matrona Kamytzes(Elder Priest)" above "... with Matrona Kamytzes (Elder Priestess) ..." (144 of 144 linked pairs).
 * Now the writers store the line's words (127-35 (3)), and the tab prints the sentence AS ITS TWO PEOPLE ARE PRINTED ON THE SAME
 * CARD (`contactDescriptionAsHeld`: only a sentence equal, byte for byte, to the composer's own output from the row's stored words
 * is re-composed; a DM's edited sentence prints as typed). RED at ee76c9d2d on the players' page.
 */
import { afterEach, beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';

const mocks = vi.hoisted(() => ({ store: {} }));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => (selector ? selector(mocks.store) : mocks.store);
  useStore.subscribe = () => () => {}; useStore.getState = () => mocks.store; useStore.setState = () => {};
  return { useStore, default: useStore };
});

import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import { buildInterSettlementNPCs } from '../../src/domain/relationships/neighbourBackLink.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';

const PLAN_V = 'docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-V.json';
/** the partner: a woman holder of the office whose stored title is a minted woman's form (127-15's words) */
const MATRONA = Object.freeze({ id: 'npc.athenadion.matrona', name: 'Matrona Kamytzes', gender: 'female', role: 'Elder Priest', title: 'the priestess', institution: { title: 'the priest' }, category: 'economy' });
const PARTNER_TOWN = Object.freeze({ name: 'Athenadion', npcs: [MATRONA] });
/** @type {any} */ let home = null;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const row = JSON.parse(readFileSync(PLAN_V, 'utf8')).find((/** @type {any} */ r) => r.seed === 'dp-village-126');
  const born = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  const { forA } = buildInterSettlementNPCs(born, PARTNER_TOWN, 'allied', 'link-127-40');
  home = { ...born, interSettlementRelationships: forA };
}, 600_000);
afterEach(() => cleanup());

/** every word printed in a bracket right after her name, on the contacts card */
const herWords = (/** @type {string} */ text) => [...text.matchAll(/Matrona Kamytzes\s?\(([^),]*)/g)].map((m) => m[1]);

describe('127-40 N4: a contact card prints one word for each person', () => {
  test('the writer stores the line\'s words (127-35 (3)): her role "Elder Priest" in the row and in the sentence', () => {
    const rows = home.interSettlementRelationships.filter((/** @type {any} */ x) => x.partnerName === 'Matrona Kamytzes');
    expect(rows.length, 'anti-vacuity: she is a partner').toBeGreaterThan(0);
    for (const x of rows) {
      expect(x.partnerRole).toBe('Elder Priest');
      expect(x.description).toContain('Matrona Kamytzes (Elder Priest)');
    }
  });
  test('the players\' page (no partner town in hand): one word for her on the card, the stored "Elder Priest"', () => {
    mocks.store = { savedSettlements: [], campaigns: [], settlement: home };
    const { container } = render(<RelationshipsTab settlement={home} playerView />);
    const words = herWords(container.textContent || '');
    expect(words.length, 'anti-vacuity: the row and the sentence both name her').toBeGreaterThanOrEqual(2);
    expect([...new Set(words)]).toEqual(['Elder Priest']);
  });
  test('the owner\'s page (her town saved): one word for her on the card, her form "Elder Priestess"', () => {
    mocks.store = { savedSettlements: [{ name: 'Athenadion', settlement: PARTNER_TOWN }], campaigns: [], settlement: home };
    const { container } = render(<RelationshipsTab settlement={home} />);
    const words = herWords(container.textContent || '');
    expect(words.length, 'anti-vacuity: the row and the sentence both name her').toBeGreaterThanOrEqual(2);
    expect([...new Set(words)]).toEqual(['Elder Priestess']);
  });
  test('a sentence the DM edited prints as typed', () => {
    const typed = 'Matrona Kamytzes (High Mother) and our people trade letters.';
    const edited = { ...home, interSettlementRelationships: home.interSettlementRelationships.map((/** @type {any} */ x) => ({ ...x, description: typed })) };
    mocks.store = { savedSettlements: [{ name: 'Athenadion', settlement: PARTNER_TOWN }], campaigns: [], settlement: edited };
    const { container } = render(<RelationshipsTab settlement={edited} />);
    expect(container.textContent).toContain(typed);
  });
});
