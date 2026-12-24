/**
 * crisisCastsAnew.test.js: A CRISIS NAMES WHO IT TOUCHES TODAY. A birth's cast is the one its finished record gives; after every kind of step it
 * still is; whoever has no part in it any more does not go on wanting something because of it; the door lists what moved; a cast its maker wrote
 * stays; a step that moves none of it moves nothing.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { castsToday, crisesStanding, settleCastsToRecord, withItsOwn } from '../../../src/generators/people/crisisCastToday.js';
import { partsInCrisis } from '../../../src/generators/people/crisisWants.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { crisisCastsAnew } from '../../../src/domain/townEdit/crisisCastsAnew.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { tieChoices } from '../../../src/domain/townEdit/setTie.js';
import { cardPartAddress } from '../../../src/domain/editKit/partFields.js';
import { CAST_EDIT_PATH } from '../../../src/domain/crisis/crisisCast.js';
import { applyUserEdit } from '../../../src/domain/userEdits.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const tieId = (tie) => cardPartAddress('relationship', tie).replace(/^card:[a-z]+:/, '');
const forge = (settType, seed, crises) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crises }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const change = (s, step) => {
  const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, step);
  expect(done.ok, `${JSON.stringify(step)}: ${done.code}`).toBe(true);
  // a choice of who rules names the seat by one line of its own (governmentChoose.js :: choiceDelta)
  if (step.kind !== 'choose-ruler') expect(unlistedDifferences(s, done.town.settlement, done.delta), JSON.stringify(step)).toEqual([]);
  return { ...done, after: copy(done.town.settlement) };
};

/** Every crisis's cast is the one this record gives, with whoever the crisis itself brought. */
function castsAreTodays(s, at) {
  const today = castsToday(s);
  for (const e of crisesStanding(s)) expect(e.cast, `${at}: ${e.type}`).toEqual(copy(withItsOwn(s, e.type, today.get(e.type), e.cast)));
  if (Object.hasOwn(s, 'stressors')) expect(s.stressors, at).toEqual(s.stress);
}
/** Nobody wants something because of a part in a crisis that they do not have. */
function wantsHaveParts(s, at) {
  let wants = 0;
  for (const e of crisesStanding(s)) {
    const parts = partsInCrisis(s, e);
    for (const p of s.npcs) {
      const kind = String(p.goal?.intent?.short?.kind ?? '');
      if (p.goal?.intent?.short?.family !== 'CRISIS' || !kind.startsWith(`${e.type}:`)) continue;
      const mine = parts.filter((x) => x.id === p.id).map((x) => x.part);
      wants += 1;
      expect(kind.endsWith(':guilty') ? mine.length > 0 : mine.includes(kind.slice(e.type.length + 1)), `${at}: ${p.id} wants as ${kind}, has ${mine}`).toBe(true);
    }
  }
  return wants;
}

/** @type {Array<[string, any]>} */
let TOWNS;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  TOWNS = [['hamlet', ['under_siege']], ['village', ['religious_conversion', 'famine']], ['town', ['slave_revolt', 'indebted']], ['city', ['succession_void', 'wartime']], ['metropolis', ['insurgency']]]
    .flatMap(([size, crises]) => [0, 1].map((n) => [`${size} ${n}`, forge(size, `cast-today-${size}-${n}`, crises)]));
}, 120000);

describe('the people of a crisis', () => {
  test('at a birth they are the ones the finished settlement gives', () => {
    for (const [at, s] of TOWNS) { expect(crisesStanding(s).length, at).toBeGreaterThan(0); castsAreTodays(s, at); }
    expect(TOWNS.reduce((n, [at, s]) => n + wantsHaveParts(s, at), 0)).toBeGreaterThan(5);
  });

  test('after every kind of step they still are, and what they want follows', () => {
    let moved = 0;
    for (const [at, s] of TOWNS) {
      const first = (rank) => s.npcs.find((p) => p.memberships?.some((m) => m.rank === rank));
      const may = s.relationships.map((t) => [t, tieChoices(s, tieId(t))]).find(([t, c]) => c?.kinds.some((k) => k.fits && k.key !== t.archetypeKey));
      const tie = may && { kind: 'set-tie', id: tieId(may[0]), from: may[1].from, to: may[1].to, tie: may[1].kinds.find((k) => k.fits && k.key !== may[0].archetypeKey).key };
      const ruler = rulerChoicesOf(s).find((c) => !c.on);
      const steps = [
        { kind: 'remove-institution', name: s.institutions[2].name }, { kind: 'remove-person', id: first(1).id }, { kind: 'remove-person', id: first(2).id },
        { kind: 'add-crisis', type: ['occupied', 'plague_onset'].find((t) => !crisesStanding(s).some((e) => e.type === t)) },
        ...(ruler ? [{ kind: 'choose-ruler', power: ruler.id }] : []), ...(tie ? [tie] : []),
      ];
      for (const step of steps) {
        const { after } = change(s, step);
        const said = `${at}, ${JSON.stringify(step)}`;
        castsAreTodays(after, said);
        wantsHaveParts(after, said);
        for (const e of crisesStanding(s)) if (JSON.stringify(e.cast) !== JSON.stringify(crisesStanding(after).find((x) => x.type === e.type)?.cast)) moved += 1;
      }
    }
    expect(moved).toBeGreaterThan(10);
  }, 120000);

  test('a crisis that came and went leaves the other one\'s people as they were', () => {
    for (const [at, s] of TOWNS) {
      const there = change(s, { kind: 'add-crisis', type: 'infiltrated' }).after;
      const back = change(there, { kind: 'remove-crisis', type: 'infiltrated' }).after;
      castsAreTodays(back, at);
      wantsHaveParts(back, at);
    }
  }, 60000);
});

describe('what stays', () => {
  test('a new name moves nobody into a crisis or out of it, in a settlement of an older rule too', () => {
    const older = ['thorp', 'hamlet', 'village', 'town'].flatMap((settType) => [1, 2].map((n) => [`${settType} ${n}, an older rule`,
      copy(generateSettlementPipeline({ settType, culture: 'germanic', monsterThreat: 'moderate', selectedStresses: [['under_siege'], ['famine']][n - 1], selectedStressesRandom: false }, null, { seed: `ho-${settType}-${n}`, customContent: {} }))]));
    let parts = 0;
    for (const [at, s] of [...TOWNS, ...older]) for (const p of [s.npcs[0], s.npcs[s.npcs.length - 1]].filter((x) => !/^The /.test(x.name))) {
      // the list of a new name has one line for every crisis that says it, so it is not asked line by line here
      const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, { kind: 'set-person-attribute', id: p.id, attribute: 'name', value: 'Quill Ashgrove' });
      expect(done.ok, `${at}, ${p.name}: ${done.code}`).toBe(true);
      const after = copy(done.town.settlement);
      const who = (x) => crisesStanding(x).map((e) => (e.cast?.roles ?? []).map((r) => [r.role ?? r.part, r.id]));
      expect(who(after), `${at}, ${p.name}`).toEqual(who(s));
      parts += who(s).flat().length;
    }
    expect(parts, 'NOT VACUOUS').toBeGreaterThan(20);
  }, 60000);
  test('a cast its maker wrote is still the one that is read', () => {
    const [, s] = TOWNS.find(([at]) => at === 'town 0');
    const entry = crisesStanding(s)[0];
    const line = `target=npc:${s.npcs[s.npcs.length - 1].id}`;
    applyUserEdit(entry, CAST_EDIT_PATH, line);
    s.stressors = copy(s.stress);
    const { after } = change(s, { kind: 'remove-person', id: s.npcs.find((p) => p.memberships?.some((m) => m.rank === 1)).id });
    expect(crisesStanding(after).find((e) => e.type === entry.type)._userEdits[CAST_EDIT_PATH].value).toBe(line);
  });
  test('a step that moves none of what a cast is read from hands the same record back', () => {
    for (const [, s] of TOWNS) {
      expect(crisisCastsAnew(s, s)).toBe(s);
      const sold = { ...s, economicState: { ...s.economicState, prosperity: 'Poor' } };
      expect(crisisCastsAnew(s, sold)).toBe(sold);
    }
  });
  test('a birth under an older law keeps the cast its own steps gave it', () => {
    const [, s] = TOWNS[2];
    const old = copy(s);
    delete old.config._seatLawVersion;
    const was = JSON.stringify(old.stress);
    old.npcs = old.npcs.slice(0, 3);
    settleCastsToRecord(old);
    expect(JSON.stringify(old.stress)).toBe(was);
  });
});
