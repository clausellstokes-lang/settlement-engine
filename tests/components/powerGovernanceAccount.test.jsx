/**
 * @vitest-environment jsdom
 *
 * tests/components/powerGovernanceAccount.test.jsx — OWNER-WORDS-DOSSIER item 3 on the page: under "Who
 * runs this place?" the governance block is ONE paragraph (domain/display/governanceAccount.js), the
 * legitimacy figure and its chips stay as data, and the three disconnected pieces are gone — the DS-POW-1
 * reading, the DS-POW-2 hall line and the standalone vignette.
 */
import { describe, it, expect, afterEach, beforeAll } from 'vitest';
import { render, cleanup, within } from '@testing-library/react';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { governanceAccountOf as accountOf, governanceStressTypesOf } from '../../src/domain/display/governanceAccount.js';
import { resolvePrimaryStress } from '../../src/generators/stressPriority.js';

/** The tab's own call: the primary stress ranked by the caller (MERGE-TRAIN's boundary cure). @param {unknown} s */
const governanceAccountOf = (s) => accountOf(s, { primaryStress: resolvePrimaryStress(governanceStressTypesOf(s)) });
import { powerStateProse } from '../../src/domain/display/stateProse/powerStateProse.js';

afterEach(cleanup);
beforeAll(() => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
});

const COUNCIL = 'Corrupt Council';
const VIGNETTE = 'Two powers have stopped coming to Corrupt Council meetings. Each makes its own decisions now, and the others overturn them within days.';
const town = (relationships) => ({
  id: 'settlement.polaovo', name: 'Polaovo', tier: 'town', _seed: 'polaovo',
  npcs: [{ id: 'npc_seat', name: 'Boleslav Davydov', role: 'the first councillor', category: 'government', memberships: [{ power: COUNCIL, rank: 1 }] }],
  powerStructure: {
    governingName: COUNCIL,
    factions: [
      { faction: COUNCIL, power: 30, category: 'criminal', isGoverning: true },
      { faction: "Thieves' Guild", power: 25, category: 'criminal' },
      { faction: 'Religious Authorities', power: 20, category: 'religious' },
    ],
    factionRelationships: relationships,
    publicLegitimacy: { score: 16, label: 'Legitimacy Crisis', breakdown: { prosperity: -20, safety: -12, defense: -1, food: 0 }, governanceFractured: true },
    stability: 'Fractured — no stable governing authority',
    recentConflict: VIGNETTE,
  },
});
const tab = (s) => render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} />);

describe('the governance block is one paragraph', () => {
  it('two estranged powers: the paragraph names them, and no DS-POW-1/2 sentence or standalone vignette prints', () => {
    const s = town([
      { pair: [COUNCIL, "Thieves' Guild"], type: 'corrupted', captureState: 'corrupted' },
      { pair: [COUNCIL, 'Religious Authorities'], type: 'tense' },
    ]);
    const { getByTestId, container } = tab(s);
    const block = getByTestId('power-governance-account');
    const full = governanceAccountOf(s);
    const said = full.seatForms.find((f) => full.account.startsWith(f));
    expect(said).toContain('Boleslav Davydov');
    // the head's three lines say who holds the seat, so the paragraph is the account without that sentence
    expect(block.textContent).toBe(full.account.slice(said.length).trim()); // QUILLS 1: the account alone; the recent conflict takes a paragraph of its own
    expect(block.textContent).toContain("Thieves' Guild"); // the arrangement is the seed's (condition (e)); the name is the fact
    expect(block.textContent).toContain('Religious Authorities');
    const page = container.textContent || '';
    // The figure stays as data: the score and the band. Re-keyed by identity, COHERENCE-POWERS-7 (the owner, 2026-11-13:
    // ratings, never the machinery): the breakdown chips left; their causes are the paragraph's words.
    expect(page).toContain('Public legitimacy');
    expect(page).toContain('Legitimacy crisis');
    expect(page).not.toContain('Prosperity -20'); // anchored: the score's band is asserted on this render
    // The three pieces are gone: the desk's own legitimacy and hall readings, and the vignette.
    const desk = powerStateProse(s, {}, { seed: 'polaovo', audience: 'dm' });
    for (const rung of [desk.legitimacyBanner, desk.legitimacyLens, desk.stabilityHeader]) {
      if (rung?.sentence) expect(page, 'a DS-POW-1/2 sentence still prints').not.toContain(rung.sentence); // anchored: the desk's sentence is asserted non-vacuous just below, and the page is the rendered tab
    }
    expect(desk.legitimacyBanner?.sentence, 'non-vacuity: the desk still draws its reading').toBeTruthy();
    expect(page.split(VIGNETTE).length - 1, 'the vignette is not the fallback here').toBe(0);
    expect(page).not.toMatch(/two of the three|the gap widens|does not occupy/i); // anchored: the page is the rendered Power tab, asserted to carry the paragraph above
  });

  it('no estranged power: the vignette stands under the paragraph, in one of its own, once', () => {
    const s = town([]);
    const { getByTestId, container } = tab(s);
    const block = getByTestId('power-governance-account');
    expect(getByTestId('power-recent-conflict').textContent).toBe(VIGNETTE);
    expect(block.nextElementSibling).toBe(getByTestId('power-recent-conflict'));
    expect(block.textContent).not.toBe('');
    expect(block.textContent).not.toContain(VIGNETTE); // anchored: the same block is found to hold text on the line above, and the whole tab holds the vignette once below
    expect((container.textContent || '').split(VIGNETTE).length - 1).toBe(1);
    expect(within(block).queryByText(/faction/i)).toBeNull();
  });
});
