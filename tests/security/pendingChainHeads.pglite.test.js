/**
 * tests/security/pendingChainHeads.pglite.test.js — CLOSE 2, the chair's ruling CL-3 (2026-12-04).
 *
 * THE GUARANTEE: every head of the pending chain holds the public sanitizer's guarantee, not only
 * the last. Production stands at 204 (supabase/applied-head.json) with the security migration's
 * statements that need no deploy run by hand; the release applies 205..214 in order, each file on
 * its own. Along that road, at EVERY head from 204 to 214, an anon read of an edited public
 * dossier serves no word a DM replaced, no edit time and no generated tie role; from the head
 * that brings the hidden-power mask (207) on, a hidden power's name is masked in whatever is
 * served, and the prominent tie carries the DM's current words, masked.
 *
 * ONE database walks the road: 001..204, the hand-run statements (213's own text less its PART 5,
 * the part that needs the release's deploy), then each of 205..214 applied alone and read.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { MIGRATIONS_DIR, splitStatements } from './migrationChainPglite.js';
import { HIDDEN_POWER_MASK } from '../../src/domain/display/publicSafe.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 600_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const FILES = readdirSync(MIGRATIONS_DIR).filter((f) => /^\d+.*\.sql$/.test(f)).sort();
const numberOf = (f) => Number.parseInt(f, 10);
const HEADS = FILES.map(numberOf).filter((n) => n >= 204);
const SCAFFOLD = readFileSync(new URL('./migrationChainPglite.js', import.meta.url), 'utf8')
  .match(/const SCAFFOLD = `([\s\S]*?)`;/)[1];
const EDITED_AT = '2026-12-04T00:00:00.000Z';

// An edited public town: a replaced house desc, a stale generated tie role, a hidden power named in a
// public sentence; and a second town whose root ledger replaced the words its prominent tie still copies.
const EDITED = {
  name: 'Heads Ford', tier: 'town',
  pressureSentence: 'The Black Hand leans on the ferrymen.',
  powerStructure: { factions: [{ faction: 'Elder Council', power: 60 }, { faction: 'Black Hand', power: 20, hidden: true }] },
  npcs: [
    { id: 'n1', name: 'Ana', role: 'Ferry warden', institution: { kind: 'house', key: 'ferry', name: 'Ferry', veiled: false } },
    { id: 'n2', name: 'Bo', role: 'Toll keeper', institution: { kind: 'house', key: 'toll', name: 'Toll', veiled: false } },
  ],
  relationships: [{ id: 'tie_n1', from: 'n1', to: 'n2', type: 'rivals', npc1Role: 'OLDROLE warden', npc2Role: 'OLDROLE keeper' }],
  institutions: [{ name: 'Ferry', desc: 'The DM words.', _userEdits: { desc: { value: 'The DM words.', originalValue: 'ORIGWORDS of the engine', editedAt: EDITED_AT } } }],
};
const TENSION = {
  name: 'Heads Hollow', tier: 'town',
  powerStructure: { factions: [{ faction: 'Elder Council', power: 60 }, { faction: 'Saltmarsh Compact', power: 20, hidden: true }] },
  prominentRelationship: { phrasing: 'The DM wrote this rivalry.', tension: 'ORIGWORDS rivalry with the Saltmarsh Compact' },
  _userEdits: { 'prominentRelationship.phrasing': { value: 'The DM wrote this rivalry.', originalValue: 'ORIGWORDS rivalry with the Saltmarsh Compact', editedAt: EDITED_AT } },
};

const reads = new Map();
const failsAtHead = new Map();

beforeAll(async () => {
  const db = new PGlite();
  await db.exec(SCAFFOLD);
  const apply = async (sql) => {
    let failed = 0;
    for (const stmt of splitStatements(sql)) { try { await db.exec(stmt); } catch { failed += 1; } }
    return failed;
  };
  const text = (f) => readFileSync(join(MIGRATIONS_DIR, f), 'utf8');
  for (const f of FILES.filter((x) => numberOf(x) <= 204)) await apply(text(f));
  // the hand-run statements: the security migration's own text less its PART 5 (it needs the deploy)
  const sec = text(FILES.find((f) => numberOf(f) === 213));
  const p5 = sec.indexOf('-- ════ PART 5');
  const p6 = sec.indexOf('-- ════ PART 6');
  expect(p5 > 0 && p6 > p5, 'the security migration keeps its PART 5 and PART 6 markers').toBe(true);
  await apply(sec.slice(0, p5) + sec.slice(p6));
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  for (const [i, [slug, data]] of [['heads-edited', EDITED], ['heads-tension', TENSION]].entries()) {
    const owner = `00000000-0000-0000-0000-0000000c3${String(i).padStart(3, '0')}`;
    await q('insert into auth.users(id) values ($1)', [owner]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [owner]);
    await q(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug)
      values ($1, 'T', 'town', $2::jsonb, true, $3)`, [owner, JSON.stringify(data), slug]);
  }
  const dossier = async (slug) => {
    await db.exec('set role anon');
    try { return (await q('select data from public.get_gallery_dossier($1)', [slug]))[0].data; } finally { await db.exec('reset role'); }
  };
  for (const head of HEADS) {
    if (head > 204) failsAtHead.set(head, await apply(text(FILES.find((f) => numberOf(f) === head))));
    reads.set(head, { edited: await dossier('heads-edited'), tension: await dossier('heads-tension') });
  }
}, PGLITE_BOOT_TIMEOUT_MS);

describe("every head of the pending chain holds the public sanitizer's guarantee", () => {
  it('the road reaches every pending head, each file applying whole', () => {
    expect(HEADS[0]).toBe(204);
    expect(HEADS.at(-1)).toBeGreaterThanOrEqual(214);
    for (const [head, failed] of failsAtHead) expect(failed, `head ${head}`).toBe(0);
  });

  for (const head of HEADS) {
    it(`head ${head}: no replaced word, no edit time, no generated tie role is served`, () => {
      const { edited, tension } = reads.get(head);
      for (const [stored, served, name] of [[EDITED, edited, 'edited'], [TENSION, tension, 'tension']]) {
        for (const m of ['ORIGWORDS', EDITED_AT]) expectPresentThenAbsent(JSON.stringify(stored), JSON.stringify(served), m, `head ${head} ${name}: ${m}`);
      }
      expectPresentThenAbsent(JSON.stringify(EDITED), JSON.stringify(edited), 'OLDROLE', `head ${head}: the generated tie role`);
    });

    if (head >= 207) {
      it(`head ${head}: a hidden power's name is masked in whatever is served, the DM's carried words included`, () => {
        const { edited, tension } = reads.get(head);
        expectPresentThenAbsent(JSON.stringify(EDITED), JSON.stringify(edited), 'Black Hand', `head ${head}: edited`);
        expectPresentThenAbsent(JSON.stringify(TENSION), JSON.stringify(tension), 'Saltmarsh Compact', `head ${head}: tension`);
        expect(edited.pressureSentence).toBe(`The ${HIDDEN_POWER_MASK} leans on the ferrymen.`);
        expect(tension.prominentRelationship.tension).toBe('The DM wrote this rivalry.');
      });
    } else {
      it(`head ${head}: the prominent tie carries the DM's current words`, () => {
        expect(reads.get(head).tension.prominentRelationship.tension).toBe('The DM wrote this rivalry.');
      });
    }
  }
});
