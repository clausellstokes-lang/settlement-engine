/**
 * titleAsHeld.test.js: THE RULER'S TITLE IS IN THEIR OWN FORM. Where a people's word for the one in the seat has a man's form and a woman's
 * (Sarki, Sarauniya), the seat says the ruler's at a birth, after a reroll of the people and after every change of ruler; a word a maker
 * wrote, and a seat whose holder's card names no sex, stay as they are.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline, regenNPCsPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { seatTitleOf } from '../../../src/data/seatTitles.js';
import { seatCandidatesOf } from '../../../src/domain/dossier/seatHolder.js';
import { resolveSettlementCulture } from '../../../src/domain/resolveCulture.js';
import { boxOfSeat, titleAsHeld } from '../../../src/domain/seat/titleAsHeld.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { peopleKeyOf } from '../../../src/generators/people/peopleKeyOf.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: [] }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
/** Both forms the people here have for the one in the seat. */
const formsOf = (s) => {
  const culture = resolveSettlementCulture(s);
  const at = { tier: s.tier, culture, people: peopleKeyOf(culture, s._seed) };
  return Object.fromEntries(['male', 'female'].map((sex) => [sex, seatTitleOf(boxOfSeat(s.powerStructure.seat), { ...at, sex })]));
};
const said = (s) => s.powerStructure.seat.title ?? s.powerStructure.seat.first;
const twoForms = (s) => { const f = formsOf(s); return f.male !== f.female; };

/** @type {any[]} */
let TOWNS;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].flatMap((size) => Array.from({ length: 12 }, (_, i) => forge(size, `sex-${i}`)))
    .filter((s) => seatCandidatesOf(s)[0]);
}, 240000);

describe('the title of the seat', () => {
  test('is the ruler\'s own form in every settlement born', () => {
    const seen = { male: 0, female: 0 };
    for (const s of TOWNS.filter(twoForms)) {
      const { gender } = seatCandidatesOf(s)[0];
      seen[gender] += 1;
      expect(said(s), `${s.name}, ${s.tier}`).toBe(formsOf(s)[gender]);
    }
    // anchored: rulers of both sexes stand under a title of two forms, more than one of each
    expect(Math.min(seen.male, seen.female), JSON.stringify(seen)).toBeGreaterThan(1);
  });

  test('follows whoever is in the seat after a change of ruler and after a reroll of the people', () => {
    let asked = 0;
    for (const s of TOWNS.filter(twoForms).slice(0, 10)) {
      const other = rulerChoicesOf(s).find((c) => !c.on).id;
      const step = (/** @type {any} */ from, /** @type {any} */ change) => copy(applyTownChange({ id: 'r', name: from.name, settlement: copy(from) }, change).town.settlement);
      const away = step(s, { kind: 'choose-ruler', power: other });
      const back = step(away, { kind: 'choose-ruler', power: s.powerStructure.governingName });
      const parts = regenNPCsPipeline(copy(s), s.config, { seed: `${s._seed}-anew` });
      const anew = copy({ ...s, ...parts });
      for (const x of [away, back, anew]) {
        const ruler = seatCandidatesOf(x)[0];
        if (!ruler || !boxOfSeat(x.powerStructure.seat)) continue;
        asked += 1;
        expect(said(x), `${s.name}: ${ruler.name}`).toBe(formsOf(x)[ruler.gender]);
      }
      expect(said(back)).toBe(said(s));
    }
    expect(asked).toBeGreaterThan(20);
  }, 240000);

  test('a word a maker wrote stays, and so does every title where the holder\'s card names no sex', () => {
    const s = TOWNS.find(twoForms);
    const { gender } = seatCandidatesOf(s)[0];
    const wrong = copy(s);
    wrong.powerStructure.seat.title = formsOf(s)[gender === 'male' ? 'female' : 'male'];
    expect([titleAsHeld(wrong), said(wrong)]).toEqual([true, formsOf(s)[gender]]);
    expect(titleAsHeld(wrong), 'asked again it changes nothing').toBe(false);
    const own = copy(s);
    own.powerStructure.seat.title = 'Warden of the Ford';
    expect([titleAsHeld(own), said(own)]).toEqual([false, 'Warden of the Ford']);
    const unsaid = copy(s);
    unsaid.powerStructure.seat.title = formsOf(s)[gender === 'male' ? 'female' : 'male'];
    delete unsaid.npcs.find((p) => p.id === seatCandidatesOf(s)[0].id).gender;
    expect(titleAsHeld(unsaid)).toBe(false);
  });

  test('one who bears the title as their work bears the same form', () => {
    const s = copy(TOWNS.find((x) => twoForms(x) && x.powerStructure.seat.title));
    const holder = s.npcs.find((p) => p.id === seatCandidatesOf(s)[0].id);
    const forms = formsOf(s);
    const other = forms[holder.gender === 'male' ? 'female' : 'male'];
    s.powerStructure.seat.title = other;
    Object.assign(holder, { role: other, title: `the ${other.toLowerCase()}`, institution: { ...holder.institution, title: `the ${other.toLowerCase()}` } });
    expect(titleAsHeld(s)).toBe(true);
    const is = forms[holder.gender];
    expect([holder.role, holder.title, holder.institution.title]).toEqual([is, `the ${is.toLowerCase()}`, `the ${is.toLowerCase()}`]);
  });
});
