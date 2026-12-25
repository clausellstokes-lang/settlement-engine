/**
 * S2 OF THE LANE SEARCH WORDS (2026-12-25): WHO RULES IS ANSWERED FROM THE RECORD. A word or a question that asks who rules finds, first and
 * in this order, the one who holds the seat, what the Power page's head says of it, and the power that rules, by the readers of that page
 * (seatHead.js, powerStrata.js), whatever the title is called in the settlement; with an empty seat, what the page says about it.
 */
import { beforeAll, describe, it, expect } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { foldSeat } from '../../../src/domain/openSettlement.js';
import { enumerateDossierObjects, rankDossierObjects, MATCH } from '../../../src/domain/dossier/dossierSearch.js';
import { SEARCH_SEAT_WORDS } from '../../../src/domain/dossier/dossierSearchWords.js';
import { seatHeadOf } from '../../../src/domain/dossier/seatHead.js';
import { rulingChainOf } from '../../../src/domain/dossier/powerStrata.js';

const PLAN = [['thorp', 'celtic', null], ['hamlet', 'norse', null], ['village', 'latin', 'succession_void'], ['town', 'germanic', null], ['town', 'greek', 'succession_void'], ['city', 'east_asian', 'insurgency'], ['city', 'arabic', null], ['metropolis', 'slavic', 'succession_void'], ['village', 'south_asian', null], ['town', 'latin', 'occupied']];
const ASKED = ['ruler', 'leader', 'mayor', 'lord', 'king', 'who rules', 'who is in charge', "Who's in charge here?", 'in charge', 'government', 'who runs this place', 'who is the mayor'];
let TOWNS = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = PLAN.map(([settType, culture, stress], i) => foldSeat(generateSettlementPipeline(birthConfig({ settType, culture, ...(stress ? { selectedStresses: [stress], selectedStressesRandom: false } : {}) }), null, { seed: `seat-asked-${i}`, customContent: {} })));
}, 120_000);
const hitsOf = (page, q) => rankDossierObjects(page, q).groups.flatMap((g) => g.objects);

describe('S2: who rules', () => {
  it('the holder first, then the page\'s head, then the power, under every word that asks', () => {
    let held = 0; let empty = 0; const titles = new Set();
    for (const t of TOWNS) {
      const page = enumerateDossierObjects(t, {});
      const head = seatHeadOf(t); const holder = rulingChainOf(t).npc?.name || null;
      if (holder) { held += 1; titles.add(head.ruler.title); } else empty += 1;
      for (const q of [...ASKED, `who rules ${t.name}`, `who is the ruler of ${t.name}?`]) {
        const hits = hitsOf(page, q);
        const first = holder ? ['npc', 'seat', 'faction'] : ['seat', 'faction'];
        const wanted = first.filter((type) => type !== 'faction' || head.seat);
        expect(hits.filter((o) => o.score > 5500).sort((a, b) => b.score - a.score).map((o) => o.type), `${t.name}, "${q}"`).toEqual(wanted);
        if (holder) expect(hits[0].names[0], `${t.name}, "${q}"`).toBe(holder);
        else { expect(hits[0].type, `${t.name}, "${q}"`).toBe('seat'); if (head.absence) expect(hits[0].text).toContain(head.absence); }
      }
    }
    expect(held, 'NOT VACUOUS: a seat that is held').toBeGreaterThan(3);
    expect(empty, 'NOT VACUOUS: an empty seat').toBeGreaterThan(0);
    expect(titles.size, 'the seat goes by several titles').toBeGreaterThan(2);
  });
  it('every word of the list asks it; none is a name typed whole, so no card is forced open', () => {
    const page = enumerateDossierObjects(TOWNS[3], {});
    for (const q of SEARCH_SEAT_WORDS) { const [best] = hitsOf(page, q); expect(best?.score, q).toBeGreaterThan(5500); expect(best.score, q).not.toBe(MATCH.EXACT); }
  });
  it('a settlement called after a ruler, and the place named in the question, still answer', () => {
    const t = TOWNS[3]; const holder = rulingChainOf(t).npc.name;
    for (const [name, q] of [['Lord Harbour', 'lord'], ['King Bay', 'who is the king'], ['Mayor Hill', 'mayor'], [t.name, `who rules in ${t.name}`], [t.name, `${t.name}'s ruler`]]) expect(hitsOf(enumerateDossierObjects({ ...t, name }, {}), q)[0]?.names[0], `${name}: ${q}`).toBe(holder);
  });
  it('a word that only holds one of them asks nothing about the seat', () => {
    const page = enumerateDossierObjects(TOWNS[3], {});
    for (const q of ['headache', 'kingfisher', 'guild leader dispute', 'landlord']) for (const o of hitsOf(page, q)) expect(o.score, `${q}: ${o.names[0]}`).toBeLessThan(5500); // anchored: the words above reach it on this same page
  });
});
