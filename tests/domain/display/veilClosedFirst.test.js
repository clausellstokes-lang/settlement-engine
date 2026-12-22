/**
 * tests/domain/display/veilClosedFirst.test.js: the two pure sets of THE HIDE GOES FIRST (LIFT 3, unit H1). The closed set holds
 * every hide of both sides and only the showings that stand in both; the last write's set keeps every hide the row holds.
 */
import { describe, expect, test } from 'vitest';
import { closedSetOf, withRowHides } from '../../../src/domain/display/veilClosedFirst.js';
import { readShareVeil, writeShareVeil, VEIL_MAX_DELTAS } from '../../../src/domain/display/galleryVeil.js';

const A = 'field:faction:faction.a:description';
const B = 'field:faction:faction.b:description';
const C = 'field:npc:zq-c:secret';
const RUMOUR = 'card:rumor:zq-1';
const of = (/** @type {Record<string, boolean>} */ w) => writeShareVeil(null, Object.entries(w).map(([address, hidden]) => ({ address, hidden })));
const told = (/** @type {any} */ o) => Object.fromEntries(readShareVeil(o).deltas.map((d) => [d.address, d.hidden]));

describe('the closed set', () => {
  test('every hide of both; a showing only where both hold it; a hide beats a showing', () => {
    expect(told(closedSetOf(of({ [A]: true, [C]: false }), of({ [A]: true, [B]: true, [C]: false })))).toEqual({ [A]: true, [B]: true, [C]: false });
    expect(told(closedSetOf(of({ [C]: false }), of({})))).toEqual({});
    expect(told(closedSetOf(of({}), of({ [C]: false })))).toEqual({});
    expect(told(closedSetOf(of({ [C]: false }), of({ [C]: true })))).toEqual({ [C]: true });
    expect(told(closedSetOf(of({ [C]: true }), of({ [C]: false })))).toEqual({ [C]: true });
  });
  test('a person\'s entry: closed where either closes it, shown only where both show it, its other flags the row\'s', () => {
    const row = { p: { revealDm: true, allowImport: false }, q: { revealDm: true }, r: { revealDm: false } };
    expect(closedSetOf(row, { p: { revealDm: false }, r: {}, s: { revealDm: true }, u: { revealDm: false } }))
      .toEqual({ p: { revealDm: false, allowImport: false }, r: { revealDm: false }, u: { revealDm: false } });
    expect(closedSetOf(row, row)).toEqual(row);
  });
  test('a row with nothing stored takes the carried hides; either side\'s mark stands; a row neither marks is not marked', () => {
    expect(told(closedSetOf(null, of({ [B]: true, [C]: false })))).toEqual({ [B]: true });
    expect(readShareVeil(closedSetOf(of({}), { p: { revealDm: false } })).marked).toBe(true);
    expect(closedSetOf({ p: { revealDm: false } }, {})).toEqual({ p: { revealDm: false } });
  });
  test('the list\'s bound drops a showing before a hide', () => {
    /** @type {Record<string, boolean>} */ const many = { [A]: true };
    for (let i = 0; i < VEIL_MAX_DELTAS - 1; i += 1) many[`field:npc:zq-${i}:secret`] = false;
    const out = told(closedSetOf(of(many), of({ ...many, [B]: true })));
    expect(out[A]).toBe(true);
    expect(out[B]).toBe(true);
  });
});

describe('the last write\'s set', () => {
  test('every hide the row holds stands, whoever set it; nothing to add, the set comes back as it came', () => {
    const next = of({ [B]: true, [C]: false });
    expect(withRowHides(of({ [B]: true }), next, next)).toBe(next);
    expect(withRowHides(undefined, next, next)).toBe(next);
    expect(told(withRowHides(of({ [A]: true, [C]: true }), of({ [A]: true, [C]: true }), next))).toEqual({ [A]: true, [B]: true, [C]: true });
    expect(withRowHides({ p: { revealDm: false } }, {}, { p: { allowImport: true } })).toEqual({ p: { allowImport: true, revealDm: false } });
    expect(readShareVeil(withRowHides(of({}), {}, { p: { revealDm: false } })).marked).toBe(true);
  });
  test('a rumour the row no longer lifts is not lifted again; one newly lifted is', () => {
    const lifted = of({ [RUMOUR]: false });
    expect(told(withRowHides(of({}), lifted, lifted))).toEqual({});
    expect(told(withRowHides(of({}), of({}), lifted))).toEqual({ [RUMOUR]: false });
  });
});
