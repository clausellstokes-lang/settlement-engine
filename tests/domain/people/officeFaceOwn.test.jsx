/** @vitest-environment jsdom */
/**
 * officeFaceOwn.test.jsx: NAMES PAIR 2, the callers' second batch (N-73 point 1 (b), as ruled; N-127 point 7 (b)). WITH A
 * NAME, THE OWN TITLE. A house's row that names the town's leader opens on the office before the name ("Mayor Ada Brenner",
 * `seatKeeperDisplay.js :: connectionOf`, read by the Institutions tab and its twin); the keeper of an empty seat is styled
 * in the caretaker's form before the name ("Acting Burgomaster", `keeperFormInFace`, read by a tie's card and, through
 * `seatKeeper.js :: seatKeeperLineOf`, by every caller that hands it the form). Each prints THE CULTURE'S OWN TITLE where
 * one is searched and right, else the plain word. Over one born town of every culture at every size; anchors as literals.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { NPCRelCard2 } from '../../../src/components/new/npcComponents.jsx';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { CULTURE_PROFILE_KEYS } from '../../../src/data/cultureProfiles.js';
import { cardOfficeOf } from '../../../src/domain/people/cardPowers.js';
import { OFFICE_FACES, officeInFace } from '../../../src/domain/people/officeFace.js';
import { connectionOf, keeperFormInFace } from '../../../src/domain/people/seatKeeperDisplay.js';
import { seatKeeperLineOf, seatKeeperOf } from '../../../src/domain/people/seatKeeper.js';

afterEach(cleanup);

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** @type {Array<{ culture: string, size: string, town: any, leader: any }>} */
const LEADERS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const culture of CULTURE_PROFILE_KEYS) for (const size of SIZES) {
    const town = generateSettlementPipeline(birthConfig({
      ...DEFAULT_CONFIG, settType: size, culture, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', magicExists: true, contentProfile: 'grounded',
    }), null, { seed: `np2-${culture}-${size}-0`, customContent: {} });
    for (const leader of town.npcs || []) if (cardOfficeOf(leader)) LEADERS.push({ culture, size, town, leader });
  }
}, 120000);

describe('NAMES PAIR 2 · with a name, the own title', () => {
  test('anchors, as literals: the house row names the leader by the own title; the keeper by its caretaker form of it', () => {
    const find = (/** @type {string} */ c, /** @type {string} */ z) => LEADERS.find((l) => l.culture === c && l.size === z);
    const g = find('germanic', 'town');
    expect(g && connectionOf(g.leader, g.town, true).name).toBe(`Burgomaster ${g?.leader.name}`);
    const s = find('slavic', 'town');
    expect(s && connectionOf(s.leader, s.town, true).name).toBe(`Elder ${s?.leader.name}`);
    const l = find('latin', 'metropolis');
    expect(l && seatKeeperOf(l.town)?.id, 'the born Latin metropolis: its leader keeps the empty seat').toBe(l?.leader.id);
    expect(l && keeperFormInFace(l.town, OFFICE_FACES.OWN)).toBe('Acting Duumvir');
    expect(l && connectionOf(l.leader, l.town, true).name).toBe(`Acting Duumvir ${l?.leader.name}`);
    expect(l && seatKeeperLineOf(l.town, keeperFormInFace(l.town, OFFICE_FACES.OWN))).toMatch(/^Acting Duumvir /);
    expect(l && seatKeeperLineOf(l.town), 'without a face handed in: today\'s word').toMatch(/^Acting First Councillor /);
  });

  test('over a born town of every culture at every size: every house row and keeper form opens on the own title', () => {
    let owned = 0;
    for (const { culture, size, town, leader } of LEADERS) {
      const at = `${culture} ${size} ${leader.name}`;
      const keeps = seatKeeperOf(town)?.id === leader.id;
      const own = officeInFace(leader, town, OFFICE_FACES.OWN, cardOfficeOf(leader));
      const expected = keeps ? `Acting ${own}` : own;
      expect(connectionOf(leader, town, true).name, `${at}: the house row`).toBe(`${expected} ${leader.name}`);
      if (keeps) expect(keeperFormInFace(town, OFFICE_FACES.OWN), `${at}: the keeper's form`).toBe(expected);
      if (own !== officeInFace(leader, town, OFFICE_FACES.PLAIN, cardOfficeOf(leader))) owned += 1;
    }
    expect(owned, 'anti-vacuity: leaders whose own title differs from the plain word').toBeGreaterThanOrEqual(12);
  });

  test('a tie\'s card styles the keeper by the caretaker form of the own title', () => {
    const l = LEADERS.find((x) => x.culture === 'latin' && x.size === 'metropolis');
    const rel = (l?.town.relationships || []).find((/** @type {any} */ r) => r.from === l?.leader.id || r.to === l?.leader.id);
    expect(rel, 'anti-vacuity: a tie of the keeper').toBeTruthy();
    const { container } = render(<NPCRelCard2 rel={rel} settlement={l?.town} />);
    const text = (container.textContent || '').replace(/\s+/g, ' ');
    expect(text).toContain('Acting Duumvir');
    expect(text).not.toContain('Acting First Councillor');
  });
});
