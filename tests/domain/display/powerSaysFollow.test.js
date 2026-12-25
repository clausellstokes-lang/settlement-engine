/**
 * tests/domain/display/powerSaysFollow.test.js: THE ROWS FOLLOW THE MAKER. A power renamed, raised by a house that is made to back
 * it, let go again, or put in the seat, each through the change pages' one door: every power of the page has its rows after it, the
 * ruler is spoken of first, and what the step did not touch says what it said.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { offeredPointsOf } from '../../../src/domain/townEdit/pushedPowers.js';
import { rulerChoicesOf } from '../../../src/domain/townEdit/rulerChoose.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { saysOf } from '../../../src/lib/powerSaysRead.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const forge = (settType, seed) => generateSettlementPipeline({ ...birthConfig({ settType, selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed, customContent: {} });
const step = (s, change) => { const done = applyTownChange({ settlement: s }, change); expect(done.ok, `${change.kind}: ${done.code}`).toBe(true); return done.town.settlement; };
const namesOf = (s) => s.powerStructure.factions.map((f) => f.faction);
/** Every power of the page speaks of itself, of the settlement and of every other, the ruler first. */
function whole(s) {
  const says = saysOf(s); const names = namesOf(s); const ruler = s.powerStructure.factions.find((f) => f.isGoverning).faction;
  expect([...says.keys()].sort()).toEqual([...names].sort());
  for (const [name, rows] of says) {
    expect(rows.map((r) => r.of).slice(2).sort()).toEqual(names.filter((other) => other !== name).sort());
    if (name !== ruler) expect(rows[2].of, `${name} speaks of the ruler first`).toBe(ruler);
    expect(rows.filter((r) => !r.text)).toEqual([]);
  }
  return says;
}
const said = (says) => new Map([...says].map(([name, rows]) => [name, new Map(rows.map((r) => [r.of, r.text]))]));
beforeAll(loadGenerationLawPayloads);

describe('the rows follow the maker', () => {
  test('a new name: the same words, under the new name and of it', () => {
    const failures = collectSeedFailures([['village', 'follow-1'], ['city', 'follow-2']], ([size, seed]) => {
      const s = forge(size, seed); const before = said(whole(s));
      const was = s.powerStructure.factions.find((f) => !f.isGoverning && !f.contestsNiche && !f.of).faction;
      const after = said(whole(step(s, { kind: 'rename-powers', renames: [[was, 'The Lantern Company']] })));
      const again = (name) => (name === 'The Lantern Company' ? was : name);
      expect(new Map([...after].map(([name, rows]) => [again(name), new Map([...rows].map(([of, text]) => [again(of), text]))]))).toEqual(before);
    });
    expectNoSeedFailures(failures, 'a new name');
  });
  test('a power raised has its rows and is spoken of by all; let go, it is gone and everything is as it was', () => {
    let raised = 0;
    const failures = collectSeedFailures([['village', 'pushed-0'], ['village', 'pushed-1'], ['town', 'pushed-0']], ([size, seed]) => {
      const s = forge(size, seed); const before = whole(s); const stands = new Set(namesOf(s));
      for (const { name: house } of s.institutions) {
        const offered = offeredPointsOf(s, house); const target = offered?.listed.find((name) => !stands.has(name));
        if (!target) continue;
        const split = offered.listed.map((name, i) => [name, name === target ? 0 : Math.round(offered.split[i] * 0.3)]);
        split[offered.listed.indexOf(target)][1] = 100 - split.reduce((a, [, v]) => a + v, 0);
        const now = step(s, { kind: 'set-backs', house, split });
        if (!namesOf(now).includes(target)) continue; // a house of next to no weight moves no whole point
        expect(whole(now).get(target).length).toBe(namesOf(now).length + 1);
        const back = whole(step(now, { kind: 'set-backs', house, recorded: true }));
        expect([...back]).toEqual([...before]);
        raised += 1; break;
      }
    });
    expectNoSeedFailures(failures, 'a power raised and let go');
    expect(raised).toBeGreaterThan(0);
  });
  test('another ruler: it speaks as the one that rules, and the others of it so', () => {
    const s = forge('town', 'follow-3'); whole(s);
    const ruler = s.powerStructure.factions.find((f) => f.isGoverning).faction;
    let changed = 0;
    for (const choice of rulerChoicesOf(s)) {
      const done = applyTownChange({ settlement: s }, { kind: 'choose-ruler', power: choice.power ?? choice.name ?? choice });
      if (!done.ok) continue;
      const now = done.town.settlement; const rules = now.powerStructure.factions.find((f) => f.isGoverning).faction;
      if (rules === ruler) continue;
      const says = whole(now); changed += 1;
      expect(says.get(rules)[0].from.map((f) => f.cell)).toEqual([expect.stringContaining('.rules.'), expect.stringMatching(/^seat\./)]);
      for (const [name, rows] of says) if (name !== rules) expect(rows[2].from.at(-1).cell).toMatch(/^ruler\./);
    }
    expect(changed).toBeGreaterThan(0);
  });
});
