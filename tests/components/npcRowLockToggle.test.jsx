/** @vitest-environment jsdom */
/**
 * npcRowLockToggle.test.jsx — THE PADLOCKS ARE GONE, and a stored lock shows nothing.
 *
 * OWNER ORDER 2026-09-17 (after the "What a new roll keeps" section was removed):
 * "remove the other padlocks". This file used to pin the per-character padlock on the
 * roster row ("Lock this person so they stay through any new roll.") end to end. It
 * now pins the removal on every surface that carried a lock control, over the REAL
 * store holding a stored lock in each form, so a surviving branch would have
 * something to show:
 *
 *   ROW      — no roster row offers a padlock or speaks a lock sentence; the PIN that stood
 *              beside it left too (the owner's words of 22:31 UTC on 2026-12-21, "Please
 *              remove the pins."), so a row carries no control of either kind.
 *   NPCS     — the NPCs tab has no "Keep these people" / "Allow rerolls" control and
 *              no lock sentence; its Reroll stays, enabled, and dispatches.
 *   HISTORY  — the History tab has no "Keep this history" control; its Reroll stays.
 *   GATED    — a viewer who may not roll sees no Reroll, and no lock row either (the
 *              old section control rendered its sentence and button even then).
 *
 * (The file keeps its name so the registers that enumerate test files do not churn.)
 * The store half (the writers retired, a stored map read by nothing) is pinned in
 * tests/store/locksEngine.test.js.
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/lib/saves.js', () => ({
  saves: { update: vi.fn(() => Promise.resolve()), isConfigured: false },
}));

import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { useStore } from '../../src/store/index.js';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';

/** Every word the retired lock controls ever said, section and row. */
const RETIRED_LOCK_WORDS = Object.freeze([
  'Keep these people',
  'Keep this history',
  'Allow rerolls',
  'Lock this person so they stay through any new roll.',
  'Locked. This person stays through any new roll.',
  'The whole roster is locked. Rerolls keep everyone; a brand-new settlement starts a new cast.',
  'Rerolls can replace the people here.',
  'Rerolls can rewrite this history.',
  'Locked. Rerolls keep this history.',
]);

/** The pin's word and its two titles, retired on 2026-12-21. */
const RETIRED_PIN_WORDS = Object.freeze(['Pin', 'The AI leaves this NPC unchanged.', 'The AI leaves a pinned NPC unchanged.']);

/** Each stored form a lock ever took, so a surviving control has state to render. */
const STORED_LOCK_MAPS = Object.freeze([
  { npcs: ['npc_1'] },
  { npcs: true, history: true },
]);

// PEOPLE-5A RE-KEYED (M-1b): the tab groups by the card's FIRST-RANK power, read from its
// memberships (the shim's `factionAffiliation` is no longer read).
const roster = () => [
  { id: 'npc_0', name: 'Alda Reeve', role: 'reeve', influence: 'high', memberships: [{ power: 'Council', rank: 1 }] },
  { id: 'npc_1', name: 'Bran Smith', role: 'smith', influence: 'low', memberships: [{ power: 'Council', rank: 2 }] },
];

const townOf = (npcs) => ({
  id: 'town-1',
  name: 'Testford',
  npcs,
  relationships: [],
  powerStructure: { factions: [{ faction: 'Council', category: 'civic' }], conflicts: [] },
  history: {
    age: 140, founding: null, historicalCharacter: '', eventsTimeline: [], currentTensions: [], historicalEvents: [],
  },
});

function mountNpcs(overrides = {}) {
  const town = townOf(roster());
  const props = {
    npcs: town.npcs,
    settlement: town,
    narrativeNote: null,
    canAuthorNpc: true,
    onRerollNPCs: vi.fn(),
    ...overrides,
  };
  return { ...render(<NPCsTab {...props} />), props };
}

/** A person's entry on the page, by the name its lead prints (TABS SWITCH A 1: the rebuilt card's form). */
const personOf = (container, name) => [...container.querySelectorAll('.lk-people-person')]
  .find((el) => el.querySelector('.lk-entry__name')?.textContent === name);

/** Every accessible name and title a control in the container carries, plus its text. */
function controlWords(container) {
  const nodes = [...container.querySelectorAll('button, [role="button"]')];
  return nodes.flatMap((node) => [
    node.textContent.trim(),
    node.getAttribute('aria-label') || '',
    node.getAttribute('title') || '',
  ]).filter(Boolean);
}

beforeEach(() => {
  useStore.setState({ locks: {}, settlement: null, savedSettlements: [], editMode: false, phase: 'draft' });
});
afterEach(() => {
  cleanup();
  useStore.setState({ locks: {} });
});

describe('ROW — no roster row carries a padlock (owner order 2026-09-17)', () => {
  test('a stored lock in either form puts no lock control on a row, and no pin', () => {
    for (const locks of STORED_LOCK_MAPS) {
      useStore.setState({ locks });
      const { container } = mountNpcs();
      // TABS SWITCH A 1 (FORM, T-19 point 2 (c)): a row is the person's entry, its controls the verbs of its lead, a verb's
      // name its words and its hint
      const row = personOf(container, 'Bran Smith')?.querySelector('.lk-entry__lead');
      expect(row, 'no roster row for Bran Smith').toBeTruthy();
      const rowControls = [...row.querySelectorAll('.lk-verb')];
      const names = [...row.querySelectorAll('.lk-verb__hint')].map((n) => n.textContent || '');
      // THE ANCHOR is the person's name, which lives in the same row header the padlock and the pin sat in.
      expect(rowControls.length, `a row control is back under ${JSON.stringify(locks)}`).toBe(0);
      expect(names, `a row control's hint is back under ${JSON.stringify(locks)}`).toEqual([]);
      for (const retired of [...RETIRED_LOCK_WORDS, ...RETIRED_PIN_WORDS]) {
        expectAbsentWithAnchor(row.textContent, retired, 'Bran Smith', `row padlock and pin copy under ${JSON.stringify(locks)}`);
      }
      cleanup();
    }
  });
});

describe('NPCS — the section lock is gone and the Reroll stays', () => {
  test('no lock control or sentence renders over a stored lock; the Reroll is enabled and dispatches', () => {
    for (const locks of STORED_LOCK_MAPS) {
      useStore.setState({ locks });
      const { container, props } = mountNpcs();
      const words = controlWords(container);
      // THE ANCHOR: the Reroll the section control used to wrap (E-70 point 7 (a)); RE-AIMED (TOWN SECOND 3, STEP 4 (ii)): it is the
      // die, a mark with no printed word, found by its spoken name
      expect(words).toContain(NPC_REROLL);
      for (const retired of RETIRED_LOCK_WORDS) {
        expectAbsentWithAnchor(words, retired, NPC_REROLL, `NPCs tab under ${JSON.stringify(locks)}`);
        expectAbsentWithAnchor(container.textContent, retired, 'NPCs (', `NPCs tab text under ${JSON.stringify(locks)}`);
      }
      const reroll = [...container.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === NPC_REROLL);
      expect(reroll.disabled, `a stored ${JSON.stringify(locks)} still disarmed the Reroll`).toBe(false);
      fireEvent.click(reroll);
      expect(props.onRerollNPCs).toHaveBeenCalledTimes(1);
      cleanup();
    }
  });
});

// THE HISTORY TAB IN THE KIT'S DEVICES (LOOK WORLD A 1, 2026-12-14): its Reroll was the kit's verb, its words alone, and the
// "↺" before them left with the look's law (no icon that is not a logo); the same control, the same press. RE-AIMED (TOWN SECOND 3,
// STEP 4 (ii) and (iii); the owner's order of 03:29 UTC on 2026-12-20): each tab's Reroll is now the die, an outline with no printed
// word, found by its spoken name.
const HISTORY_REROLL = 'Regenerate history';
const NPC_REROLL = 'Regenerate NPCs';

describe('HISTORY — "Keep this history" is gone and the Reroll stays', () => {
  test('no lock control or sentence renders over a stored history lock', () => {
    useStore.setState({ locks: { history: true } });
    const onReroll = vi.fn();
    const { container } = render(<HistoryTab settlement={townOf(roster())} onReroll={onReroll} />);
    const words = controlWords(container);
    expect(words).toContain(HISTORY_REROLL);
    for (const retired of RETIRED_LOCK_WORDS) {
      expectAbsentWithAnchor(words, retired, HISTORY_REROLL, 'History tab controls');
      expectAbsentWithAnchor(container.textContent, retired, 'years old', 'History tab text');
    }
    const reroll = [...container.querySelectorAll('button')].find((b) => b.getAttribute('aria-label') === HISTORY_REROLL);
    expect(reroll.disabled).toBe(false);
    fireEvent.click(reroll);
    expect(onReroll).toHaveBeenCalledTimes(1);
  });
});

describe('GATED — a viewer who may not roll sees neither a Reroll nor a lock row', () => {
  test('the NPCs and History tabs without a reroll handler render no reroll and no lock copy', () => {
    useStore.setState({ locks: { npcs: true, history: true } });
    const npcs = mountNpcs({ onRerollNPCs: null, canAuthorNpc: false });
    const npcText = npcs.container.textContent;
    expectAbsentWithAnchor(npcText, 'Reroll', 'NPCs (', 'NPCs tab without a reroll handler');
    expect(controlWords(npcs.container), 'no die for a viewer who may not roll').not.toContain(NPC_REROLL); // anchored: the same tab is found drawn by the helper above; a tab with no control at all is a pass
    for (const retired of RETIRED_LOCK_WORDS) {
      expectAbsentWithAnchor(npcText, retired, 'NPCs (', 'NPCs tab lock copy without a reroll handler');
    }
    cleanup();
    const history = render(<HistoryTab settlement={townOf(roster())} onReroll={null} />);
    const historyText = history.container.textContent;
    expectAbsentWithAnchor(historyText, HISTORY_REROLL, 'years old', 'History tab without a reroll handler');
    expect(controlWords(history.container), 'no die for a viewer who may not roll').not.toContain(HISTORY_REROLL); // anchored: the same tab is found drawn by the helper above; a tab with no control at all is a pass
    for (const retired of RETIRED_LOCK_WORDS) {
      expectAbsentWithAnchor(historyText, retired, 'years old', 'History tab lock copy without a reroll handler');
    }
  });
});

/**
 * CONSOLIDATION (chair rulings N2/N4/N5/N7/N8, 2026-10-30). The roster's size is said once
 * (the header), the per-group high-influence tally is gone (the header tally and each card's
 * dots went too: PAGE-1 CARD, F4, 2026-11-20, a band misread at birth), a card inside its own faction's group no longer repeats that faction, and the
 * "NPC Relationships" fold is cut: the Relationships page owns every tie.
 */
describe('CONSOLIDATION — one count, one faction label, no tie fold', () => {
  const tie = {
    npc1Name: 'Alda Reeve', npc2Name: 'Bran Smith', type: 'rivalry', typeName: 'Professional Rivalry',
    npc1Role: 'reeve', npc2Role: 'smith', strength: 'strong',
    description: 'Alda Reeve and Bran Smith answer each other within the season.',
  };

  test('the header carries the count once; no footer, no per-group tally, no tie fold', () => {
    const town = { ...townOf(roster()), relationships: [tie, { ...tie, flagDriven: true, npc1Name: 'Bran Smith', npc2Name: 'Alda Reeve' }] };
    const { container } = mountNpcs({ npcs: town.npcs, settlement: town });
    const text = container.textContent;
    const anchor = 'NPCs (2)';
    expect(text).toContain(anchor);
    expectAbsentWithAnchor(text, 'high influence', anchor, 'PAGE-1 CARD: the header\'s influence tally');
    expectAbsentWithAnchor(text, 'tap any card to expand', anchor, 'N7 footer');
    expectAbsentWithAnchor(text, '2 figures', anchor, 'N7 footer count');
    expectAbsentWithAnchor(text, '●●● ×', anchor, 'N4 per-group tally');
    expectAbsentWithAnchor(text, 'NPC Relationships', anchor, 'N8 tie fold');
    expectAbsentWithAnchor(text, 'Professional Rivalry', anchor, 'N8 tie card');
    // The group header still names the faction and its size (TABS SWITCH A 1, FORM: the group's label and its count are
    // the kit's two parts of one head).
    expect([...container.querySelectorAll('.lk-group')].map((g) => `${g.querySelector('.lk-group__text')?.textContent} ${g.querySelector('.lk-group__count')?.textContent}`)).toContain('Council (2)');
  });

  test('a card inside its own faction group drops the faction suffix; the role stays', () => {
    const { container } = mountNpcs();
    // PEOPLE-6 LINKS (2026-11-07): the card's line (role, door back, power line) sits UNDER the
    // toggle, not inside its <button> (the door is a link), so the card is the toggle's parent.
    const row = personOf(container, 'Alda Reeve');
    expect(row.textContent).toContain('reeve');
    expectAbsentWithAnchor(row.textContent, '· Council', 'reeve', 'N5 faction suffix inside its own group');
  });

  test('the secret is gated upstream: the public projection carries none, the DM view does', async () => {
    const { toPublicSafe } = await import('../../src/domain/display/publicSafe.js');
    const secret = 'Skims the toll box every market day.';
    const town = townOf([{ ...roster()[0], secret: { what: secret } }, roster()[1]]);
    // RE-AIMED (NO FOLDS F5): on a desk the card is the kit's open form, read with no press
    const openAlda = (container) => {
      expect(personOf(container, 'Alda Reeve').querySelector(':scope > .lk-fold--open'), 'the card stands open').toBeTruthy();
      return container.textContent;
    };
    const dmText = openAlda(mountNpcs({ npcs: town.npcs, settlement: town, canAuthorNpc: false }).container);
    cleanup();
    const projected = toPublicSafe(town);
    const playerText = openAlda(render(
      <NPCsTab npcs={projected.npcs} settlement={projected} playerView publicDossier />,
    ).container);
    expect(dmText).toContain(secret);
    expectAbsentWithAnchor(playerText, secret, 'Alda Reeve', 'the player projection of the secret');
  });
});
