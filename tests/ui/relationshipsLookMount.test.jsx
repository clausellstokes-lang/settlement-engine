/** @vitest-environment jsdom */
/**
 * relationshipsLookMount.test.jsx: THE RELATIONSHIPS TAB IS DRAWN IN THE KIT'S DEVICES (LOOK WORLD A 3, 2026-12-15; the
 * owner's order of 2026-12-14, "get rid of the old look now in favor for the new look on all surfaces"). On each of its
 * faces (the maker's page, the player view, a shared page) the tab is a kit page: each section a head the bookmarks read
 * (an `h2.lk-sechead__text` with its address), the neighbours' head with its "?"; each neighbour, contact, engagement
 * and tie an entry; the filters the kit's verbs; and none of the old tab's own boxes (an inline edge or ground, a
 * printed fold arrow). A tie and a neighbour have no open control: their words always stand (NO FOLDS F2, F3); the tie's role
 * line keeps its hook. THE BOOKMARKS READ THE HEADS BY THE FRAME'S OWN DOOR
 * (T-34 point 3 (e), with T-36 point 7 (d)): where the page prints four heads or more the frame lists them.
 */
import React from 'react';
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { render, cleanup, act } from '@testing-library/react';
import { useStore } from '../../src/store/index.js';
import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import { entriesIn } from '../../src/components/organic/SectionList.jsx';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const STORE_EMPTY = { campaigns: [], savedSettlements: [] };
beforeEach(() => { act(() => { useStore.setState(STORE_EMPTY); }); });
afterEach(() => { cleanup(); act(() => { useStore.setState(STORE_EMPTY); }); });

const PAGE = Object.freeze({
  id: 'sav_athen', name: 'Athenadion', tier: 'town',
  npcs: [{ id: 'npc_1', name: 'Oren Vask', role: 'Reeve' }, { id: 'npc_2', name: 'Ilsa Morrow', role: 'Smith' }],
  neighbourNetwork: [{
    id: 'nb_1', name: 'Dulwich', neighbourName: 'Dulwich', neighbourTier: 'village', relationshipType: 'trade_partner',
    sharedHistory: 'They raised the ford bridge together.', cause: 'A shared market.', diplomaticStatus: 'Cordial.',
    tensions: ['Tolls on the ford.'], opportunities: ['A second market day.'],
    npcConnections: [{ primaryNPCName: 'Oren Vask', primaryNPCRole: 'Reeve', neighbourNPCName: 'Matrona Kamytzes', neighbourNPCRole: 'Elder Priest', description: 'They trade letters.' }],
    tradeGoods: ['wool', 'salt'], plotHooks: ['A courier goes missing on the ford road.'],
  }],
  interSettlementRelationships: [
    { npcId: 'npc_1', npcName: 'Oren Vask', npcRole: 'Reeve', partnerName: 'Matrona Kamytzes', partnerRole: 'Elder Priest', partnerSettlement: 'Dulwich', relType: 'ally', description: 'They trade letters.' },
    { type: 'conflict', npcId: 'npc_1', npcName: 'Oren Vask', npcRole: 'Reeve', partnerName: 'Matrona Kamytzes', partnerRole: 'Elder Priest', partnerSettlement: 'Dulwich', relType: 'rival', conflictNature: 'trade', description: 'A quarrel over tolls on the ford.' },
  ],
  relationships: [
    { type: 'rival', typeName: 'Old Grudge', from: 'npc_1', to: 'npc_2', npc1Name: 'Oren Vask', npc2Name: 'Ilsa Morrow', npc1Role: 'Reeve', npc2Role: 'Smith', strength: 'strong', description: 'Oren still blames Ilsa for the forge fire.', tension: 'The guild wants Ilsa gone.' },
    { type: 'ally', typeName: 'Ally', from: 'npc_2', to: 'npc_1', npc1Name: 'Ilsa Morrow', npc2Name: 'Oren Vask', npc1Role: 'Smith', npc2Role: 'Reeve', strength: 'weak', flagDriven: true, description: 'They drink together.' },
  ],
  conflicts: [{ intensity: 'high', parties: ['Military Council', 'Merchant Guilds'], issue: 'A ruling one power refuses to obey', stakes: 'The ford tolls.' }],
});

const FACES = {
  maker: { saveId: 'sav_athen' },
  playerView: { playerView: true },
  shared: { publicDossier: true },
};

/** Every element of the page that paints a box of its own: an inline edge or ground. */
const ownBoxes = (container) => [...container.querySelectorAll('[style]')].filter((el) => {
  const s = el.getAttribute('style') || '';
  return /(^|;)\s*(background|border|outline)[a-z-]*\s*:/i.test(s);
});

// RE-AIMED (the owner's words of 2026-12-25): the conflicts between the powers stand on the Power page alone (tabs/power/PowerConflicts.jsx)
const HEADS = ['relationships-neighbours', 'relationships-contacts', 'relationships-engagements', 'relationships-ties'];

describe("the Relationships tab in the kit's devices, on every face", () => {
  it('NOT VACUOUS: every face prints every block of the page', () => {
    for (const [face, props] of Object.entries(FACES)) {
      const { container } = render(<RelationshipsTab settlement={PAGE} {...props} />);
      const text = container.textContent || '';
      for (const words of ['Dulwich', 'Matrona Kamytzes', 'A quarrel over tolls on the ford.', 'Ilsa Morrow']) {
        expect(text, `${face}: ${words}`).toContain(words);
      }
      for (const words of ['Military Council', 'A ruling one power refuses to obey', 'The ford tolls.']) expectAbsentWithAnchor(text, words, 'Ilsa Morrow', `${face}: a conflict between two powers stands on the Power page alone`);
      cleanup();
    }
  });

  for (const [face, props] of Object.entries(FACES)) {
    it(`${face}: a kit page whose sections are heads with addresses and whose rows are entries, and no box of the old tab`, () => {
      const { container } = render(<RelationshipsTab settlement={PAGE} {...props} />);
      expect(container.querySelector('article.lk-page.lk-relationships-page'), 'the kit page').toBeTruthy();
      const heads = [...container.querySelectorAll('h2.lk-sechead__text[id]')].map((h) => h.id);
      expect(heads, 'each section a head with its address').toEqual(HEADS);
      expect(entriesIn(container).map((e) => e.id), 'the frame\'s own door lists them (four heads, the rule of four met)').toEqual(HEADS);
      // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD the neighbours' head carried its "?"; NEW that head's line holds its heading alone, and the page draws no pill, no tooltip, no button named "What this shows".
      const neighboursLine = container.querySelector('#relationships-neighbours')?.closest('.lk-sechead');
      expect(neighboursLine, 'the neighbours\' head\'s line').toBeTruthy();
      expect(neighboursLine.querySelector('.lk-pill'), 'no "?" beside the neighbours\' head').toBeNull();
      expect(neighboursLine.children.length, 'nothing stands in the mark\'s place').toBe(1);
      expect(container.querySelector('.lk-pill, [role="tooltip"], [aria-label="What this shows"]'), 'no mark, no tooltip, no button of a mark').toBeNull();
      const ties = container.querySelectorAll('section.lk-entry.lk-relationships-tie');
      expect(ties.length, 'each tie an entry').toBe(2);
      for (const t of ties) {
        expect(t.querySelector('.lk-entry__name')?.textContent, 'its first person the lead-in').toBeTruthy();
        expect(t.querySelector('.lk-word')?.textContent, 'its kind the clerk\'s word').toBeTruthy();
        expect(t.querySelector('[data-sf-chrome]')?.textContent, 'its role line keeps its hook').toBeTruthy();
      }
      // RE-AIMED (NO FOLDS F2, F3; the owner's words of 2026-12-21, "Remember there are no collapsible in the dossier."): OLD the tie's and
      // the neighbour's own open controls; NEW neither has one, and the words they held stand open (asserted below with no press).
      expect(container.querySelector('[aria-expanded], details, summary'), 'nothing on the page folds').toBeNull();
      expect(container.querySelectorAll('section.lk-entry.lk-relationships-neighbour'), 'the neighbour an entry').toHaveLength(1);
      expect(container.querySelectorAll('section.lk-entry.lk-relationships-contact'), 'the contact an entry').toHaveLength(1);
      expect(container.querySelectorAll('section.lk-entry.lk-relationships-engagement'), 'the engagement an entry').toHaveLength(1);
      const filters = [...container.querySelectorAll('button[aria-pressed]')];
      expect(filters.length, 'the filters').toBeGreaterThan(0);
      // RE-AIMED 2026-12-22 (RUN 2, row 254): the choice over a list is Economics' own (organic/FilterChoice.jsx), the chosen one alone in the black blot
      for (const f of filters) expect(f.classList.contains('lk-ledger-filter'), 'each filter the one choice over a list').toBe(true);
      for (const f of filters) expect(f.classList.contains('sf-blot'), 'the blot marks the chosen one alone').toBe(f.getAttribute('aria-pressed') === 'true');
      // THE NEIGHBOUR'S FACTS (the chair's order of 00:11 UTC on 2026-12-22): each small label opens its line, as on People
      const facts = [...container.querySelectorAll('.lk-relationships-neighbour .lk-relationships-list > .lk-entry__line')].map((p) => p.textContent);
      expect(facts).toEqual(['Cause: A shared market.', 'Diplomatic status: Cordial.', 'Tensions: Tolls on the ford.', 'Opportunities: A second market day.']);
      expect(container.textContent, 'the neighbour\'s words stand').toContain('A second market day.');
      expect(container.textContent, 'the tie\'s words stand').toContain('The guild wants Ilsa gone.');
      for (const mark of ['▲', '▼', '▸']) expectAbsentWithAnchor(container.textContent, mark, 'Old grudge', 'no printed fold arrow or bullet');
      expect(ownBoxes(container).map((el) => el.getAttribute('style')), 'no box of the old tab').toEqual([]);
    });
  }
});
