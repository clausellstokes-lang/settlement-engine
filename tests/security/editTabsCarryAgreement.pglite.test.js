/**
 * THE CARRY'S AGREEMENT CASE (K6-S, named FOR THE MERGER by the server's lane; written in the merged tree by EDIT TABS 4, by the
 * chair's word of 05:31 UTC on 2026-12-19). When a town's people or history are regenerated, what the maker hid stays hidden, and
 * what the maker showed or wrote passes to no other thing. The page carries the hides across a regeneration of people
 * (`carryVeilAcrossRegeneration`, src/domain/display/veilRegeneration.js), and the server holds the same law on every write that
 * moves people (225, `_people_kept`). THE GUARANTEE: the page's carry, run through the server's rule (old record, new record, old
 * hides, the carry's hides), comes out unchanged, over the kit's regeneration table (tests/security/editKitCarry.test.js), each row
 * with its records made so that a person the report keeps bears the same name at its new key and a person replaced does not.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { carryVeilAcrossRegeneration } from '../../src/domain/display/veilRegeneration.js';
import { writeShareVeil, readShareVeil } from '../../src/domain/display/galleryVeil.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

/** A town of people, by id and name. @param {Record<string, string>} people */
const town = (people) => ({ npcs: Object.entries(people).map(([id, name]) => ({ id, name })) });
const ov = (...deltas) => writeShareVeil(null, deltas);
const withTrue = (o, ...keys) => { const out = { ...(o || {}) }; for (const k of keys) out[k] = { ...(out[k] || {}), revealDm: true }; return out; };
const kept = (...pairs) => ({ preserved: pairs.map(([fromId, id]) => ({ fromId, id })) });
function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]));
  return v;
}

/** The kit's regeneration table, row for row (editKitCarry.test.js), in records the server can read. */
const TABLE = [
  { label: 'a kept person who moves: hidden at the new key and the old place',
    before: town({ a: 'Ann', b: 'Bo' }), after: town({ x: 'Ann', b: 'Bo' }),
    old: ov({ address: 'card:npc:a', hidden: true }, { address: 'field:npc:a:secret', hidden: true }), report: kept(['a', 'x']) },
  { label: 'a showing on a kept person follows them; one on a kept person in place stays',
    before: town({ a: 'Ann', b: 'Bo' }), after: town({ c: 'Cy', b: 'Bo', x: 'Ann' }),
    old: ov({ address: 'field:npc:a:secret', hidden: false }, { address: 'field:npc:b:secret', hidden: false }), report: kept(['a', 'x'], ['b', 'b']) },
  { label: 'a showing on a replaced person is gone',
    before: town({ a: 'Ann' }), after: town({ a: 'Dee' }), old: ov({ address: 'field:npc:a:secret', hidden: false }), report: kept() },
  { label: "a hide on a replaced person's place stands",
    before: town({ a: 'Ann' }), after: town({ a: 'Dee' }),
    old: ov({ address: 'card:npc:a', hidden: true }, { address: 'field:npc:a:secret', hidden: true }), report: kept() },
  { label: 'nothing to carry',
    before: town({ b: 'Bo' }), after: town({ b: 'Bo' }),
    old: ov({ address: 'card:event:event.x', hidden: true }, { address: 'card:npc:b', hidden: true }), report: kept(['b', 'b']) },
  { label: "(a) a true at a key whose person was replaced is taken out; the entry keeps its other flags",
    before: town({ a: 'Ann', b: 'Bo', c: 'Cy' }), after: town({ a: 'Al', b: 'Bea', c: 'Cal' }),
    old: { ...withTrue(ov({ address: 'card:npc:b', hidden: true }), 'a', 'c'), c: { revealDm: true, allowImport: false } }, report: kept() },
  { label: '(a) a kept person who moved takes the true along as the secret written shown at the new key',
    before: town({ a: 'Ann' }), after: town({ x: 'Ann' }), old: withTrue(ov(), 'a'), report: kept(['a', 'x']) },
  { label: '(a) where a writing of that eye already stands at the new key, it stays as written',
    before: town({ a: 'Ann', x: 'Xe' }), after: town({ x: 'Ann' }),
    old: withTrue(ov({ address: 'field:npc:x:secret', hidden: true }), 'a'), report: kept(['a', 'x']) },
  { label: '(a) same key, same person: the true stays',
    before: town({ b: 'Bo' }), after: town({ b: 'Bo' }), old: withTrue(ov(), 'b'), report: kept(['b', 'b']) },
  { label: '(a) on a row the veil never marked, the true is taken out and nothing is marked',
    before: town({ a: 'Ann', b: 'Bo' }), after: town({ a: 'Al', b: 'Bea' }), old: { a: { revealDm: true }, b: { revealDm: false } }, report: kept() },
  { label: "(a) on a row the veil never marked, a hidden person who moved is hidden at the new key in the entry's spelling",
    before: town({ a: 'Ann' }), after: town({ x: 'Ann' }), old: { a: { revealDm: false } }, report: kept(['a', 'x']) },
  { label: '(b) a showing at a key nobody held before is taken out',
    before: town({ a: 'Ann' }), after: town({ a: 'Ann', ghost: 'Gil' }),
    old: ov({ address: 'field:npc:ghost:secret', hidden: false }, { address: 'card:npc:a', hidden: true }), report: kept(['a', 'a']) },
  { label: '(c) no report: every showing goes, every hide stays',
    before: town({ a: 'Ann', b: 'Bo', c: 'Cy' }), after: town({ a: 'Ann', b: 'Bo', c: 'Cy' }),
    old: withTrue(ov({ address: 'field:npc:a:secret', hidden: false }, { address: 'card:npc:b', hidden: true },
      { address: 'field:npc:b:secret', hidden: true }), 'c'), report: null },
];

describe("THE CARRY'S AGREEMENT: the page's carry through the server's rule comes out unchanged", () => {
  let q;
  beforeAll(async () => {
    const { db } = await chainDb({ through: 225 });
    q = async (sql, args = []) => (await db.query(sql, args)).rows;
  }, PGLITE_BOOT_TIMEOUT_MS);

  it('over the kit\'s regeneration table, row for row', async () => {
    const differ = [];
    let moved = 0;
    for (const row of TABLE) {
      const carried = carryVeilAcrossRegeneration(row.old, row.before, row.after, row.report);
      if (JSON.stringify(sortKeys(carried ?? null)) !== JSON.stringify(sortKeys(row.old ?? null))) moved += 1;
      const [{ v }] = await q('select public._people_kept($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb) as v',
        [JSON.stringify(row.before), JSON.stringify(row.after), JSON.stringify(row.old ?? null), JSON.stringify(carried ?? null)]);
      if (JSON.stringify(sortKeys(v ?? null)) !== JSON.stringify(sortKeys(carried ?? null))) {
        differ.push(`${row.label}: page ${JSON.stringify(carried)} server ${JSON.stringify(v)}`);
      }
    }
    expect(differ).toEqual([]);
    // positive control: the table moves things, so an agreement over it is not an agreement over nothing
    expect(moved, 'rows the carry changes').toBeGreaterThanOrEqual(8);
    // positive control: the server's rule is live on this tree; a carry that forgot a kept person's hide is mended by it
    const before = town({ a: 'Ann' }); const after = town({ x: 'Ann' });
    const forgot = ov({ address: 'card:npc:a', hidden: true });
    const [{ v: mended }] = await q('select public._people_kept($1::jsonb, $2::jsonb, $3::jsonb, $4::jsonb) as v',
      [JSON.stringify(before), JSON.stringify(after), JSON.stringify(forgot), JSON.stringify(forgot)]);
    expect(readShareVeil(mended).deltas.map((d) => `${d.address}=${d.hidden}`).sort()).toEqual(['card:npc:a=true', 'card:npc:x=true']);
  }, 120_000);
});
