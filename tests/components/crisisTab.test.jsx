/** @vitest-environment jsdom */
/**
 * tests/components/crisisTab.test.jsx — the Crisis tab (docs/DESIGN_CRISIS_TAB.md; the owner,
 * 2026-11-03: "the tab only appears when there is a crises and it should be black background with
 * red bold coloring (the tab) similar to criminal institutions and services").
 *
 *   1. PRESENCE: the tab is registered in the Summary strip beside the Overview only while a crisis
 *      is active, on both strips (desktop and phone), wearing the crisis tone; a crisis-free
 *      settlement renders neither; a player view never does (the cast is the DM's).
 *   2. THE PAGE: one section per crisis, worst first, the design's sections in it.
 *   3. TRUST THE DM: the cast is edited here, on the crisis entry (X-45's idiom), ✎ YOU where the DM
 *      spoke, "As the engine has it" reverts.
 *   4. ONE HOME: the Overview's crisis block is a one-line pointer to the tab.
 *   5. ONE HOME FOR THE NOTE (WORDS-2, the tenth chair's RULING G6 #10): the crisis's "if nothing is done" note prints on the
 *      Crisis tab, and the Defense tab's military box leaves it there on the owner's view; a player view (no Crisis tab)
 *      keeps it in the box.
 */
import { orderByGroup } from '../../src/design/organic/lookOrder.js';
import { CRISIS_ROLE_LABEL } from '../../src/domain/crisis/crisisCast.js';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { STAKE_REASONS_MANY, andList, composeCrisisPage, stakeReasonShown, stakeRowsOf } from '../../src/domain/crisis/crisisPage.js';
import { castReasonShown } from '../../src/domain/crisis/crisisHooks.js';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  storeState: {
    settlement: null, savedSettlements: [], userPrefs: {}, editMode: false, auth: { tier: 'free', user: null },
    applyUserEditAction: () => {}, revertUserEditAction: () => {},
  },
}));
vi.mock('../../src/store/index.js', () => {
  const useStore = (selector) => selector(mocks.storeState);
  useStore.getState = () => mocks.storeState;
  return { useStore };
});
vi.mock('../../src/lib/supabase.js', () => ({ supabase: {}, isConfigured: false }));
vi.mock('../../src/generators/aiLayer', () => ({ runTemplateNarrative: vi.fn() }));
vi.mock('../../src/components/new/tabs/OverviewTab', () => ({ default: () => <div data-testid="overview-stub" /> }));

import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { CAST_EDIT_PATH, CAST_REASONS, STAKE_REASONS } from '../../src/domain/crisis/crisisCast.js';
import { CRISIS_PAGE_COPY } from '../../src/domain/crisis/crisisPage.js';
import { crisisNamePrinted } from '../../src/domain/display/crisisNamePrinted.js';

function installMatchMedia(matches) {
  window.matchMedia = vi.fn((query) => ({ media: query, matches, addEventListener: () => {}, removeEventListener: () => {}, addListener: () => {}, removeListener: () => {} }));
}
async function loadOutput() {
  vi.resetModules();
  return (await import('../../src/components/OutputContainer.jsx')).default;
}

const crisisTown = () => generateSettlementPipeline({ settType: 'town', stressTypes: ['famine', 'under_siege'] }, null, { seed: 'crisis-tab-pair', customContent: {} });
const calmTown = () => generateSettlementPipeline({ settType: 'village', selectedStressesRandom: false, selectedStresses: [] }, null, { seed: 'crisis-tab-calm', customContent: {} });

afterEach(() => { cleanup(); mocks.storeState.editMode = false; });

describe('the Crisis tab is present only in a crisis', () => {
  const presenceAt = async (mobile) => {
    installMatchMedia(mobile);
    const OutputContainer = await loadOutput();
    const { container, unmount } = render(<OutputContainer settlement={crisisTown()} />);
    const tab = await screen.findByRole('tab', { name: /Crisis/ });
    expect(tab.classList.contains('is-crisis')).toBe(true); // the kit's crisis mark (the index of tabs, LOOK CHROME 1)
    const ids = [...container.querySelectorAll('[role="tab"]')].map((t) => t.id);
    expect(ids.indexOf('sf-tab-crisis')).toBe(ids.indexOf('sf-tab-overview') + 1);
    unmount();

    const calm = calmTown();
    expect(calm.stress).toBeNull();
    const second = render(<OutputContainer settlement={calm} />);
    await screen.findByRole('tab', { name: /Overview/ });
    expect(second.container.querySelector('#sf-tab-crisis')).toBeNull(); // anchored: the Overview tab is found in this same strip
  };
  test('desktop: a crisis town carries the Crisis tab beside the Overview, in the crisis tone; a calm town carries none', () => presenceAt(false));
  test('phone: a crisis town carries the Crisis tab beside the Overview, in the crisis tone; a calm town carries none', () => presenceAt(true));

  test('a player view never carries the Crisis tab, crisis or not', async () => {
    installMatchMedia(false);
    const OutputContainer = await loadOutput();
    const { container } = render(<OutputContainer settlement={crisisTown()} playerView readOnly />);
    await screen.findByRole('tab', { name: /Overview/ });
    expect(container.querySelector('#sf-tab-crisis')).toBeNull(); // anchored: the strip rendered its Overview tab
  });
});

/** RE-AIMED 2026-12-22 (RUN 2, rows 636 to 642): the four reasons the page says in other words than the record holds. */
const REASON_PRINTED = {
  [STAKE_REASONS.gainsVacuum]: 'the people no longer follow the seat',
  [STAKE_REASONS.gainsChurch]: 'the seat\u2019s right to rule is in doubt',
  [STAKE_REASONS.gainsMerchants]: 'the people stand behind the seat',
  [STAKE_REASONS.gainsCrime]: 'disorder is good for its trade',
};

describe('the Crisis page', () => {
  test('one section per crisis, worst first: the event, the cast with reasons, the stakes, the levers, what is seen first, the escalation', async () => {
    installMatchMedia(false);
    vi.resetModules();
    const CrisisTab = (await import('../../src/components/new/tabs/CrisisTab.jsx')).default;
    const s = crisisTown();
    const entries = [...s.stress].sort((a, b) => a.cast.rank - b.cast.rank);
    render(<CrisisTab settlement={s} />);
    const sections = screen.getAllByTestId('crisis-section');
    expect(sections.map((x) => x.getAttribute('data-crisis'))).toEqual(entries.map((e) => e.type));
    sections.forEach((section, i) => {
      const entry = entries[i];
      const q = within(section);
      expect(q.getByTestId('crisis-event').textContent.startsWith(crisisNamePrinted(entry.label))).toBe(true); // RE-AIMED (row 494): the crisis's name as a page prints it
      const rows = q.queryAllByTestId('crisis-cast-row');
      // by the role printed, then by name (LISTS 2, Part 13)
      const cast = orderByGroup(entry.cast.roles, { groupOf: (r) => CRISIS_ROLE_LABEL[r.role], nameOf: (r) => r.name }).flatMap((g) => g.members);
      expect(rows.map((r) => r.getAttribute('data-role'))).toEqual(cast.map((r) => r.role));
      cast.forEach((r, j) => { expect(rows[j].textContent).toContain(r.name); expect(rows[j].textContent).toContain(castReasonShown(r.reason)); });
      // RE-KEYED BY IDENTITY 2026-12-23 (RUN 22): the second pick for a part stands in this cast now, and the page prints a stored reason without the
      // builder's note of it (the ruling R1, `crisisHooks.js :: castReasonShown`), read here by its export. Cause: the opening's figures (the sample cures S1 to S18 and the six tuning commits of 2026-12-23)
      // re-keyed by identity (TAIL-CRISIS-6, K25 (c)): a row per stake the record holds, but none for a power the crisis has
      // not touched (the record's split "it could side with either camp" with no quarrel and no seat: silence is true)
      // RE-AIMED 2026-12-24: neighbours with one reason share a row (`crisisPage.js :: stakeRowsOf`), so the powers named are counted, and the rows beside them
      const shared = stakeRowsOf(composeCrisisPage(s)[i].stakes);
      expect(q.queryAllByTestId('crisis-stake').map((r) => r.textContent.replace(/\s+/g, ' ').trim())).toEqual(shared.map((r) => expect.stringContaining(andList(r.names))));
      const stakeRows = shared.flatMap((r) => r.powers).length;
      expect(stakeRows).toBeGreaterThanOrEqual(entry.cast.stakes.filter((k) => k.reason !== 'it could side with either camp').length);
      expect(stakeRows).toBeLessThanOrEqual(entry.cast.stakes.length);
      const stakeText = q.queryAllByTestId('crisis-stake').map((r) => r.textContent).join(' ');
      // TAIL-CLOSE-TESTS-C: the liveness anchor: every stake the record gives a row prints its reason in the rows read here
      entry.cast.stakes.filter((k) => k.reason !== 'it could side with either camp').forEach((k) => { const own = REASON_PRINTED[k.reason] ?? stakeReasonShown(k.factionId, k.reason); expect([own, STAKE_REASONS_MANY[k.reason] ?? own].some((r) => stakeText.includes(r)), own).toBe(true); }); // row 1453: said in the power's number
      // anchored: the line above shows the stake rows' text is live (each held stake's reason prints in it)
      expect(stakeText).not.toMatch(/no stake yet/);
      expect(q.queryAllByTestId('crisis-lever').length).toBe(entry.cast.levers.length);
      expect(q.getAllByTestId('crisis-see-first').length).toBeGreaterThan(0);
      expect(q.getByTestId('crisis-if-nothing').textContent).toBe(entry.viabilityNote);
    });
    // THE CRISIS MARK IN THE NEW LOOK (LOOK SUMMARY 3, re-aimed in form): the page is the kit's page on the paper, and
    // every crisis stands under the kit's one rubric rule (the ink-black ground left with the old look; the index of tabs
    // keeps the criminal mark on the tab itself).
    expect(screen.getByTestId('crisis-tab').classList.contains('lk-page')).toBe(true);
    sections.forEach((section) => expect(section.querySelector(':scope > .lk-rule-rubric')).not.toBeNull());
  });
});

describe('the cast is the DM\'s to edit, here alone', () => {
  test('reassigning a role writes the cast as one line on the crisis entry', async () => {
    installMatchMedia(false);
    vi.resetModules();
    const apply = vi.fn();
    mocks.storeState.editMode = true;
    mocks.storeState.applyUserEditAction = apply;
    const CrisisTab = (await import('../../src/components/new/tabs/CrisisTab.jsx')).default;
    const s = crisisTown();
    const first = [...s.stress].sort((a, b) => a.cast.rank - b.cast.rank)[0];
    const index = s.stress.indexOf(first);
    const npcRow = first.cast.roles.findIndex((r) => r.kind === 'npc');
    expect(npcRow).toBeGreaterThanOrEqual(0);
    const other = s.npcs.find((n) => n.name && !n.ousted && n.id !== first.cast.roles[npcRow].id);
    render(<CrisisTab settlement={s} canAuthor />);
    const section = screen.getAllByTestId('crisis-section')[0];
    fireEvent.click(within(section).getByRole('button', { name: /Edit who/ }));
    const selects = within(section).getAllByRole('combobox');
    fireEvent.change(selects[first.cast.roles.slice(0, npcRow).filter((r) => r.kind === 'npc').length], { target: { value: other.id } });
    fireEvent.click(within(section).getByRole('button', { name: /^Done/ }));
    expect(apply).toHaveBeenCalledTimes(1);
    const [kind, at, path, line] = apply.mock.calls[0];
    expect([kind, at, path]).toEqual(['crisis', index, CAST_EDIT_PATH]);
    expect(line).toContain(`${first.cast.roles[npcRow].role}=npc:${other.id}`);
  });

  test('an edited cast wears ✎ YOU and the DM\'s reason; "As the engine has it" reverts', async () => {
    installMatchMedia(false);
    vi.resetModules();
    const revert = vi.fn();
    mocks.storeState.editMode = true;
    mocks.storeState.revertUserEditAction = revert;
    const CrisisTab = (await import('../../src/components/new/tabs/CrisisTab.jsx')).default;
    const s = crisisTown();
    const first = [...s.stress].sort((a, b) => a.cast.rank - b.cast.rank)[0];
    const who = s.npcs.find((n) => n.name && !n.ousted);
    first._userEdits = { [CAST_EDIT_PATH]: { value: `exploiter=npc:${who.id}`, editedAt: '2026-11-03T00:00:00Z' } };
    render(<CrisisTab settlement={s} canAuthor />);
    const section = screen.getAllByTestId('crisis-section')[0];
    expect(within(section).getByTestId('crisis-cast-authored').textContent).toBe(CRISIS_PAGE_COPY.edited);
    const rows = within(section).getAllByTestId('crisis-cast-row');
    expect(rows.map((r) => r.textContent)).toEqual([expect.stringContaining(who.name)]);
    expect(rows[0].textContent).toContain(CAST_REASONS.dm);
    fireEvent.click(within(section).getByRole('button', { name: /Edit who/ }));
    fireEvent.click(within(section).getByRole('button', { name: CRISIS_PAGE_COPY.revert }));
    expect(revert).toHaveBeenCalledWith('crisis', s.stress.indexOf(first), CAST_EDIT_PATH);
  });
});

describe('the Overview names a crisis, and the Crisis tab tells it (one home)', () => {
  test('the DM\'s Overview prints one line of names, no crisis card and no "Go to"; a player\'s keeps the record\'s summary', async () => {
    installMatchMedia(false);
    vi.resetModules();
    vi.doUnmock('../../src/components/new/tabs/OverviewTab');
    const { OverviewTab } = await import('../../src/components/new/tabs/OverviewTab.jsx');
    const s = crisisTown();
    const nav = vi.fn();
    const dm = render(<OverviewTab settlement={s} narrativeNote={null} onNavigateTab={nav} />);
    const pointer = dm.getByTestId('overview-crisis-pointer');
    for (const e of s.stress) expect(pointer.textContent.toLowerCase()).toContain(crisisNamePrinted(e.label).toLowerCase()); // RE-AIMED (row 494): the crises stand in one sentence
    expect(dm.container.textContent).toContain(s.stress.length > 1 ? 'Active crises' : 'Active crisis');
    expect(dm.container.textContent).not.toContain(s.stress[0].summary); // anchored: the pointer names this crisis above
    // SET TO THE OWNER'S ORDER OF 2026-12-26 ("remove the go to crisis here and similar "go to" instructions on the dossier"): the line names, it sends nowhere
    expect(within(pointer).queryByRole('button')).toBeNull(); // anchored: the pointer names the crises above
    expect(dm.container.textContent).not.toMatch(/Go to /);
    expect(nav).not.toHaveBeenCalled();
    dm.unmount();
    const player = render(<OverviewTab settlement={s} narrativeNote={null} onNavigateTab={nav} playerView />);
    expect(player.container.textContent).toContain(s.stress[0].summary);
    expect(within(player.getByTestId('overview-crisis-pointer')).queryByRole('button')).toBeNull(); // anchored: the pointer itself is found
  });
});

describe('the crisis note has one home (G6 #10)', () => {
  test('the Defense box leaves the note to the Crisis tab on the owner\'s view; a player view keeps it', async () => {
    installMatchMedia(false);
    const { DefenseTab } = await import('../../src/components/new/tabs/DefenseTab.jsx');
    const s = crisisTown();
    const notes = [s.stress].flat().map((e) => e?.viabilityNote).filter((n) => typeof n === 'string' && n.length > 20);
    expect(notes.length).toBeGreaterThan(0);
    const owner = render(<DefenseTab settlement={s} narrativeNote={null} />);
    const ownerText = owner.container.textContent;
    owner.unmount();
    const player = render(<DefenseTab settlement={s} narrativeNote={null} playerView />);
    const playerText = player.container.textContent;
    // the player's box prints a note of the crisis (the control that the box renders at all) ...
    expect(notes.some((n) => playerText.includes(n))).toBe(true);
    // ... and the owner's prints none of them, the Crisis tab holding each
    expect(notes.filter((n) => ownerText.includes(n))).toEqual([]);
  }, 120_000);
});

// (10), the chair's RULE 2: a town that came without a crisis's cast (an imported copy) says nothing of the levers; a crisis
// whose cast is held, and empty, keeps the page's two lines.
describe('the Levers head and its line stand only where the crisis holds a cast', () => {
  const pageOf = async (change) => {
    installMatchMedia(false);
    vi.resetModules();
    const CrisisTab = (await import('../../src/components/new/tabs/CrisisTab.jsx')).default;
    const town = JSON.parse(JSON.stringify(generateSettlementPipeline({ settType: 'town', stressTypes: ['famine'] }, null, { seed: 'crisis-tab-levers', customContent: {} })));
    for (const entry of [town.stress, town.stressors].flat()) if (entry) change(entry); // both homes of a crisis, as a served copy has them
    const { container } = render(<CrisisTab settlement={town} />);
    expect(container.textContent).toContain(CRISIS_PAGE_COPY.cast);
    return container.textContent;
  };
  test('no cast at all: neither the head nor the line, and the rest of the page stands', async () => {
    const text = await pageOf((entry) => { delete entry.cast; });
    expect(text).toContain(CRISIS_PAGE_COPY.nobody);
    expect(text).toContain(CRISIS_PAGE_COPY.ifNothing);
    expect(text).not.toContain(CRISIS_PAGE_COPY.levers); // anchored: the page's other heads are found in this same text
    expect(text).not.toContain(CRISIS_PAGE_COPY.noLevers); // anchored: likewise
  });
  test('a cast held and empty: the head and the line, as before', async () => {
    const text = await pageOf((entry) => { entry.cast = { ...entry.cast, roles: [], stakes: [], levers: [] }; });
    expect(text).toContain(CRISIS_PAGE_COPY.levers);
    expect(text).toContain(CRISIS_PAGE_COPY.noLevers);
  });
});
