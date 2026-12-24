/**
 * crisisOnAndOff.test.js: A CRISIS PUT ON AND TAKEN OFF AGAIN LEAVES NO FALSE WORD. While it stands and once it is gone, no text of the settlement says a
 * sentence twice, the line about two people names the two it is about, and the seat says the same of the criminals' hold as the record does.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';

const copy = (x) => JSON.parse(JSON.stringify(x));
const change = (s, step) => {
  const done = applyTownChange({ id: 'r', name: s.name, settlement: copy(s) }, step);
  expect(done.ok, `${JSON.stringify(step)}: ${done.code}`).toBe(true);
  return copy(done.town.settlement);
};
/** Every text of the record that says one of its sentences twice; the forge's own account and the settlement's memory are no texts of it. */
function saidTwice(value, at = '', out = []) {
  if (typeof value === 'string') {
    const said = value.split(/(?<=[.!?])\s+/).filter((line) => line.length > 12);
    if (new Set(said).size < said.length) out.push(`${at}: ${value}`);
  } else if (value && typeof value === 'object') {
    for (const [key, v] of Object.entries(value)) if (key !== 'simulationTrace' && key !== 'townPlaces') saidTwice(v, `${at}.${key}`, out);
  }
  return out;
}

/** @type {Array<[string, any]>} */
let STATES;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  STATES = ['thorp', 'hamlet', 'village', 'town', 'city'].flatMap((settType) => {
    const s = copy(generateSettlementPipeline({ ...birthConfig({ settType, selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3 }, null, { seed: `cb-${settType}-0`, customContent: {} }));
    return ['famine', 'under_siege', 'occupied'].flatMap((type) => {
      const on = change(s, { kind: 'add-crisis', type });
      return [[`${settType}, ${type} on`, on], [`${settType}, ${type} on and off`, change(on, { kind: 'remove-crisis', type })]];
    });
  });
}, 120000);

describe('a crisis put on, and taken off again', () => {
  test('no text says a sentence twice', () => {
    for (const [at, s] of STATES) expect(saidTwice(s), at).toEqual([]);
  });
  test('the line about two people names the two it is about, and both live there', () => {
    let lines = 0;
    for (const [at, s] of STATES) {
      const line = s.prominentRelationship;
      if (!line) continue;
      lines += 1;
      for (const name of [line.npc1, line.npc2]) {
        expect([line.phrasing, line.full, line.tension].join(' '), at).toContain(name);
        expect(s.npcs.map((p) => p.name), at).toContain(name);
      }
    }
    expect(lines).toBeGreaterThan(20);
  });
  test('where the seat says how far the criminals hold it, the record says the same', () => {
    let held = 0;
    for (const [at, s] of STATES) {
      const { seat, criminalCaptureState } = s.powerStructure;
      if (!seat.captureState) continue; // none to speak of
      held += 1;
      expect(seat.captureState, at).toBe(criminalCaptureState);
    }
    expect(held).toBeGreaterThan(3);
  });
});
