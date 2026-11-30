/**
 * tests/data/stressPowerFacesAppendOnly.test.js — THE FACES TABLE IS APPEND-ONLY (POINT 124b, unit K3; the chair's ruling
 * K3-2, build judgement (2), 17:16 UTC on 2026-11-28).
 *
 * WHY. A power the DM renames keeps its crisis face as POSITIONS in `data/stressPowerFaces.js :: STRESS_POWER_FACES`
 * (`facts/powerKind.js`: `kind.dmFace` (owner-only since K3-2 (7)), the rows the OLD name answered to, written at the first rename; read back by
 * `people/stressPowerFaces.js :: stressPowerRowOf`). The rows are told apart only by their power names, so a stored face
 * cannot hold a name (the old name never travels). A STORED FACE POINTS AT A POSITION: remove a row or re-order the table
 * and every saved town renamed before the change reads another row's face. A new row may be APPENDED.
 *
 * THE PIN. Each row's position and a digest of its names (`stress|power|archetype`, sha1, ten hex), in order. A removal, a
 * re-order or an edit of a pinned row's names reds; an append passes (add its row to the pin when you append it).
 */
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { STRESS_POWER_FACES } from '../../src/data/stressPowerFaces.js';

/** @param {{ stress: string, power?: string, archetype?: string }} row */
const digestOf = (row) => createHash('sha1').update(`${row.stress}|${row.power ?? ''}|${row.archetype ?? ''}`).digest('hex').slice(0, 10);

/** The pinned rows, by position (recorded at 124b's K3 cure 952b66bd9; the table unchanged since). */
const PINNED = Object.freeze([
  [0, '48d8fbdccb'], // under_siege | War Council
  [1, 'a8d03f366d'], // wartime | War Council
  [2, 'fd40ffcbd0'], // occupied | Occupation Authority
  [3, '188a8f3902'], // politically_fractured | Loyalist Noble Bloc
  [4, '525a5c378c'], // politically_fractured | Reform Noble Bloc
  [5, 'a497450e41'], // politically_fractured | Third Bloc (Neutrals)
  [6, '88cf22bd7a'], // politically_fractured | (archetype other)
  [7, 'cab24dbca6'], // occupied | Resistance Network
  [8, '599fd95ae1'], // plague_onset | Quarantine Council
  [9, '79cb4dbcb8'], // famine | Grain Holders
  [10, 'fee0ca1286'], // monster_pressure | Monster Hunters / Adventurers
  [11, '0462e88281'], // insurgency | People's Council
  [12, '1a07d3553f'], // religious_conversion | Reform Congregation
  [13, '62131c8581'], // religious_conversion | New Faith Community
  [14, 'e7c0fdedfb'], // religious_conversion | Conversion Enforcement Office
  [15, '3fac5e74f4'], // indebted | Crown Creditors (Noble Coalition)
  [16, 'd54d03acfc'], // insurgency | Commons' Reform Assembly
  [17, '0a97e4c462'], // insurgency | Loyalist Noble Opposition
  [18, '43183b0dfa'], // insurgency | Reform Stewards' Coalition
  [19, '04c94b69b6'], // religious_conversion | Underground Old Faith
  [20, '661a26789f'], // succession_void | Noble Claimant (Senior Line)
  [21, 'add6a1e92a'], // succession_void | Noble Claimant (Reform Line)
  [22, 'be9de84158'], // succession_void | (archetype noble)
]);

/**
 * Every pinned position whose row is gone or holds other names ([] when the table keeps every pinned row in place).
 * @param {ReadonlyArray<{ stress: string, power?: string, archetype?: string }>} table @returns {string[]}
 */
const breaches = (table) => PINNED.flatMap(([i, digest]) => {
  const row = table[i];
  if (!row) return [`position ${i}: the row is gone`];
  return digestOf(row) === digest ? [] : [`position ${i}: now ${row.stress} | ${row.power ?? row.archetype ?? ''}`];
});

const MESSAGE = 'data/stressPowerFaces.js is APPEND-ONLY: a renamed power stores its crisis face as POSITIONS in this table '
  + '(facts/powerKind.js, kind.dmFace), so a removed, re-ordered or renamed row re-points every stored face. Append new rows at the end.';

describe('K3-2 (2): the faces table keeps every pinned row at its position', () => {
  it('every pinned row stands at its position with its names; rows past the pin are appends', () => {
    expect(breaches(STRESS_POWER_FACES), MESSAGE).toEqual([]);
    expect(STRESS_POWER_FACES.length).toBeGreaterThanOrEqual(PINNED.length);
  });

  it('NOT VACUOUS: the check reds a removal and a re-order, and passes an append', () => {
    const rows = [...STRESS_POWER_FACES];
    expect(breaches(rows.filter((_, i) => i !== 7)).length).toBeGreaterThan(0);
    expect(breaches([rows[1], rows[0], ...rows.slice(2)]).length).toBeGreaterThan(0);
    expect(breaches([...rows, { stress: 'famine', power: 'A New Relief Board' }])).toEqual([]);
  });
});
