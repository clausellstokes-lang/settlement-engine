/**
 * "WHAT CHANGES" OF A NEW RULER NAMES THE POWERS IT MOVES (SAMPLE CURES S3, 2026-12-23): the power that leaves the list or comes onto it, and
 * the page of the powers whose weight moved, by the lines the page already has. The door's own list holds every difference of the powers on the list.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { backingArchetypeOf } from '../../../src/domain/dossier/powerSupport.js';
import { summary } from '../../../src/components/townPages/changeSummary.js';
import { kindSaid, partPage } from '../../../src/copy/townPages.js';
import { unlistedDifferences } from '../../helpers/townEditProof.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: [] }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const choose = (s, power) => { const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, { kind: 'choose-ruler', power }); expect(done.ok, done.code).toBe(true); return { ...done, after: done.town.settlement }; };
/** what the step moved of the powers on the list, and does not say */
const unlistedPowers = (a, b, delta) => unlistedDifferences(a, b, delta).filter((d) => d.thing.kind === 'power' || d.thing.name === 'powerStructure.factions');
const weights = (s) => new Map(s.powerStructure.factions.map((f) => [f.faction, f.power]));
/** The powers of one record that are not in the other, in their order. */
const only = (a, b) => a.powerStructure.factions.filter((f) => !weights(b).has(f.faction));
/**
 * A city's second groups move only with the power that rules: one goes where the power it contests or leans on rules now, or where the
 * former ruler's is contested instead.
 */
const groupsHaveCause = (before, after) => {
  const [was, rules] = [before, after].map((s) => s.powerStructure.factions.find((f) => f.isGoverning));
  if (only(after, before).some((f) => f.contestsNiche === was.faction)) return;
  const went = only(before, after).filter((f) => f.contestsNiche && f.contestsNiche !== rules.faction && backingArchetypeOf(f) !== backingArchetypeOf(rules));
  expect(went.map((f) => `${f.faction}, beside ${f.contestsNiche}`)).toEqual([]);
};
beforeAll(loadGenerationLawPayloads);

describe('the lines of a new ruler', () => {
  test.each([['hamlet', 'Elders'], ['village', 'Elders'], ['town', 'Officials'], ['metropolis', 'Officials']])('a %s: the %s leave and come back, each said', (size, plain) => {
    let s = forge(size, `ruler-lines-${size}`);
    if (s.powerStructure.governingName !== plain) s = choose(s, plain).after;
    for (const { id: power } of rulerChoicesOf(s).filter((r) => !r.on)) {
      const away = choose(s, power);
      const told = summary(away, s, away.after);
      const [went, came] = [only(s, away.after), only(away.after, s)];
      expect(told.removed).toEqual(kindSaid('power', went.map((f) => f.faction)));
      expect(told.added).toEqual(came.length ? kindSaid('power', came.map((f) => f.faction)) : []);
      expect([went, came].map((rows) => rows.filter((f) => !f.contestsNiche).map((f) => f.faction))).toEqual([[plain], []]);
      groupsHaveCause(s, away.after);
      const [was, now] = [weights(s), weights(away.after)];
      const moved = [...now].filter(([name, weight]) => was.has(name) && was.get(name) !== weight).map(([name]) => name);
      expect(moved.length).toBeGreaterThan(0);
      const listed = away.delta.filter((l) => l.op === 'change' && l.thing.kind === 'power' && l.field === 'power').map((l) => l.thing.name);
      expect([...listed].sort()).toEqual([...moved].sort());
      expect(told.changed).toContain(partPage('powerStructure'));
      expect(unlistedPowers(s, away.after, away.delta)).toEqual([]);

      const back = choose(away.after, plain);
      expect(summary(back, away.after, back.after).added).toEqual(kindSaid('power', only(back.after, away.after).map((f) => f.faction)));
      expect([...weights(back.after)]).toEqual([...weights(s)]);
      expect(unlistedPowers(away.after, back.after, back.delta)).toEqual([]);
    }
  });

  test('from one standing power to another: nobody comes or goes, and every difference is listed', () => {
    let s = forge('town', 'ruler-lines-two');
    const [first, second] = rulerChoicesOf(s).map((r) => r.id).filter((id) => id !== 'Officials' && id !== s.powerStructure.governingName);
    s = choose(s, first).after;
    const next = choose(s, second);
    const told = summary(next, s, next.after);
    expect([told.added, told.removed]).toEqual([[], []]);
    expect(unlistedPowers(s, next.after, next.delta)).toEqual([]);
  });
});
