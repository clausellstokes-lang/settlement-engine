/**
 * WHAT A STEP SAYS OF THE POWERS IT MOVED (SAMPLE CURES S3, 2026-12-23): an institution added or taken out and a crisis taken out list every power
 * whose share moved; one that stood before and stands after is never told as gone and come.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { offeredPointsOf } from '../../../src/domain/townEdit/pushedPowers.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const forge = (settType, seed, crises = []) => copy(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStressesRandom: false, selectedStresses: crises }), _seatLawVersion: 3,
}, null, { seed, customContent: {} }));
const step = (s, c) => { const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, c); expect(done.ok, `${c.kind}: ${done.code} ${JSON.stringify(done.detail)}`).toBe(true); return { delta: done.delta, s: copy(done.town.settlement) }; };
const sharesOf = (s) => new Map(s.powerStructure.factions.map((f) => [f.faction, f.power]));
beforeAll(loadGenerationLawPayloads);

describe('what a step says of the powers', () => {
  test('a power the sliders hold up is listed by what moved, never as one that left and came', () => {
    let held = 0;
    for (let n = 0; n < 6; n += 1) {
      let s = forge(n % 2 ? 'village' : 'thorp', `listed-${n}`, ['famine']);
      for (const { name: house } of s.institutions.slice(0, 6)) {
        const at = offeredPointsOf(s, house); const target = at?.listed.find((name) => !sharesOf(s).has(name));
        if (target) s = step(s, { kind: 'set-backs', house, split: at.listed.map((name) => [name, name === target ? 100 : 0]) }).s;
      }
      for (const change of [{ kind: 'add-institution', name: 'Glassmakers' }, { kind: 'remove-institution', name: s.institutions.at(-1).name }, { kind: 'remove-crisis', type: 'famine' }]) {
        const { s: after, delta } = step(s, change);
        const [was, now] = [sharesOf(s), sharesOf(after)];
        const lines = delta.filter((l) => l.thing.kind === 'power').map((l) => `${l.op} ${l.thing.name} ${l.field ?? ''}`.trim());
        for (const name of new Set([...was.keys(), ...now.keys()])) {
          const stayed = was.has(name) && now.has(name);
          held += Number(stayed && Boolean(s.powerStructure.factions.find((f) => f.faction === name).backsShift));
          expect([change.kind, name, 'came', lines.includes(`add ${name}`)]).toEqual([change.kind, name, 'came', !was.has(name)]);
          expect([change.kind, name, 'left', lines.includes(`remove ${name}`)]).toEqual([change.kind, name, 'left', !now.has(name)]);
          if (stayed && was.get(name) !== now.get(name)) expect(lines).toContain(`change ${name} power`);
        }
      }
    }
    expect(held).toBeGreaterThan(0);
  }, 120_000);
});
