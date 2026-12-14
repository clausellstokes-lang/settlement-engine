/** @vitest-environment jsdom */
/**
 * officeFacePowerLine.test.jsx: NAMES PAIR 2, the callers' first batch (N-73 point 1 (b), as ruled; N-127 point 7 (b)).
 * THE CARD'S POWER LINE PRINTS THE PAIR. On a person's card the seat holder's office leads its power line ("Mayor, first of
 * Town Council"): that is a card, so the office prints THE PLAIN WORD FIRST AND THE CULTURE'S OWN TITLE IN BRACKETS, through
 * the office's door (`officeFace.js`), on the card (`npcComponents.jsx`), on the look's twin (`peopleView.js :: powerTailOf`)
 * and on the printed dossier's card (`pdf/lib/viewModel.js`, its `powerLine`). Where no own title is searched and right, the
 * plain word alone. The keeper of an empty seat holds the office in the caretaker's form of the pair. Over one born town of every culture at every size; every anchor a literal.
 * NAMES PAIR 3, batch 3: the powers' view (`patronage.js :: dmPowerViewOf`, the ruling three's steward's place) prints the
 * keeper's caretaker form of the pair, as a table does.
 */
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { NPCCategoryGroup } from '../../../src/components/new/npcComponents.jsx';
import { powerTailOf } from '../../../src/components/organic/proving/peopleView.js';
import { buildViewModel } from '../../../src/pdf/lib/viewModel.js';
import { normalizeSettlement } from '../../../src/domain/normalizeSettlement.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { CULTURE_PROFILE_KEYS } from '../../../src/data/cultureProfiles.js';
import { cardOfficeOf, cardPowerLine, governingNameOf } from '../../../src/domain/people/cardPowers.js';
import { OFFICE_FACES, officeInFace, seatOfficeInFace } from '../../../src/domain/people/officeFace.js';
import { seatKeeperOf } from '../../../src/domain/people/seatKeeper.js';
import { dmPowerViewOf } from '../../../src/domain/people/patronage.js';

afterEach(cleanup);

const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** One born town of a culture at a size (seed `np2-<culture>-<size>-0`). @param {string} culture @param {string} size */
const bornTown = (culture, size) => generateSettlementPipeline(birthConfig({
  ...DEFAULT_CONFIG, settType: size, culture, tradeRouteAccess: 'random_trade', monsterThreat: 'random_threat', magicExists: true, contentProfile: 'grounded',
}), null, { seed: `np2-${culture}-${size}-0`, customContent: {} });

/** @type {Array<{ culture: string, size: string, town: any, leader: any }>} */
const LEADERS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const culture of CULTURE_PROFILE_KEYS) for (const size of SIZES) {
    const town = bornTown(culture, size);
    for (const leader of town.npcs || []) if (cardOfficeOf(leader)) LEADERS.push({ culture, size, town, leader });
  }
}, 120000);

/** The opened card's text, whitespace folded. @param {any} npc @param {any} town */
function cardTextOf(npc, town) {
  const { container } = render(<NPCCategoryGroup category="civic" label="Civic" group={[npc]} settlement={town} />);
  for (const b of [...container.querySelectorAll('button[aria-expanded="false"]')]) fireEvent.click(b);
  const text = (container.textContent || '').replace(/\s+/g, ' ');
  cleanup();
  return text;
}

describe('NAMES PAIR 2 · the card\'s power line prints the office as the pair', () => {
  test('anchors, as literals: the pair where an own title stands, the plain word alone where none does', () => {
    const find = (/** @type {string} */ culture, /** @type {string} */ size) => LEADERS.find((l) => l.culture === culture && l.size === size);
    const germanic = find('germanic', 'town');
    expect(germanic && powerTailOf(germanic.leader, governingNameOf(germanic.town), false, germanic.town)).toMatch(/^Mayor \(Burgomaster\), first of Town Council\b/);
    const greek = find('greek', 'hamlet');
    expect(greek && powerTailOf(greek.leader, governingNameOf(greek.town), false, greek.town)).toMatch(/^Headman \(Komarch\), first of /);
    const slavic = find('slavic', 'town');
    expect(slavic && powerTailOf(slavic.leader, governingNameOf(slavic.town), false, slavic.town)).toMatch(/^Elder, first of Town Council\b/);
  });

  test('over a born town of every culture at every size: the card, its twin and the printed dossier print the pair', () => {
    let moved = 0;
    let keepers = 0;
    const cultures = new Set();
    for (const { culture, size, town, leader } of LEADERS) {
      const at = `${culture} ${size} ${leader.name}`;
      const keeps = seatKeeperOf(town)?.id === leader.id;
      if (keeps) keepers += 1;
      const pair = seatOfficeInFace(leader, town, OFFICE_FACES.PAIR, keeps);
      expect(pair, `${at}: the door's pair`).toBe(keeps ? seatOfficeInFace(leader, town, OFFICE_FACES.PAIR, true) : officeInFace(leader, town, OFFICE_FACES.PAIR, cardOfficeOf(leader)));
      const governing = governingNameOf(town);
      const twin = powerTailOf(leader, governing, keeps, town);
      if (!twin.includes(', first of ')) continue; // the seat is not this card's first rank: no office leads its line
      expect(twin, `${at}: the twin`).toMatch(new RegExp(`^${pair.replace(/[()]/g, '\\$&')}, first of `));
      expect(cardTextOf(leader, town), `${at}: the card`).toContain(`${pair}, first of ${governing}`);
      const vm = buildViewModel({ settlement: normalizeSettlement(town) });
      const row = (vm.npcs?.all || []).find((/** @type {any} */ n) => n.name === leader.name);
      if (row?.powerLine) expect(row.powerLine, `${at}: the printed dossier`).toMatch(new RegExp(`^${pair.replace(/[()]/g, '\\$&')}, first of `));
      if (pair.includes(' (')) { moved += 1; cultures.add(culture); }
    }
    expect(moved, 'anti-vacuity: pairs printed').toBeGreaterThanOrEqual(12);
    expect(cultures.size, 'anti-vacuity: cultures with a pair').toBeGreaterThanOrEqual(7);
    expect(keepers, 'anti-vacuity: a born keeper of an empty seat').toBeGreaterThanOrEqual(1);
  }, 120000);

  test('the keeper of an empty seat: the caretaker\'s form of the office in its face', () => {
    const keeper = { id: 'k', name: 'Ada Brenner', title: 'the miller', role: 'Mayor', gender: 'male',
      institution: { kind: 'house', key: 'Mill', family: 'Mill', title: 'the miller', veiled: false },
      memberships: [{ power: 'Town Council', rank: 1, share: 0, veiled: false }] };
    const townOf = (/** @type {string} */ culture, /** @type {string} */ tier, /** @type {string} */ government) => ({ tier, config: { culture }, powerStructure: { factions: [{ faction: government, isGoverning: true, power: 100 }] }, institutions: [], npcs: [keeper] });
    expect(seatOfficeInFace(keeper, townOf('germanic', 'town', 'Town Council'), OFFICE_FACES.PAIR, true)).toBe('Acting Mayor (Burgomaster)');
    expect(seatOfficeInFace(keeper, townOf('germanic', 'town', 'Town Council'), OFFICE_FACES.OWN, true)).toBe('Acting Burgomaster');
    expect(seatOfficeInFace(keeper, townOf('norse', 'town', 'Town Mayor'), OFFICE_FACES.PAIR, true)).toBe('Acting Mayor');
    expect(cardPowerLine(keeper, [], 'Town Council', true, seatOfficeInFace(keeper, townOf('germanic', 'town', 'Town Council'), OFFICE_FACES.PAIR, true))).toBe('Acting Mayor (Burgomaster), first of Town Council');
    expect(cardPowerLine(keeper, [], 'Town Council', true), 'the core\'s line without a face: as today').toBe('Acting Mayor, first of Town Council');
  });

  test('the powers\' view (NAMES PAIR 3, batch 3): the steward\'s place, the keeper\'s caretaker form of the pair', () => {
    const l = LEADERS.find((x) => x.culture === 'latin' && x.size === 'metropolis');
    expect(l && seatKeeperOf(l.town)?.id, 'the born Latin metropolis: its leader keeps the empty seat').toBe(l?.leader.id);
    const steward = (dmPowerViewOf(l?.town).rulingThree || []).find((/** @type {any} */ r) => r.rank === 'steward');
    expect(steward?.place, 'a table of the powers: the pair, in the caretaker\'s form').toBe('Acting Magistrate (Duumvir)');
  });
});
