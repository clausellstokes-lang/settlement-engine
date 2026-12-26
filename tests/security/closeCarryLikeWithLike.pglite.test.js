/**
 * tests/security/closeCarryLikeWithLike.pglite.test.js — CLOSE 2, the chair's ruling CL-2 (2026-12-04).
 *
 * THE GUARANTEE, on the server (the whole chain, as anon) and on the client twin (toPublicSafe) alike:
 *   (1) the words a DM replaced are never served: every carry of the ledger-leak cure (204) compares
 *       like with like — it runs on the projection BEFORE the working line's root pass (the hall-capture
 *       strip, the hidden powers' rows, the veil bit, the name mask), and the root pass runs over its
 *       RESULT (migration 214's sanitizer; publicSafe.js :: toPublicSafe);
 *   (2) a hidden power's name is still masked in whatever is served, the DM's own words included.
 *
 * The carries of 204, each held here where a hidden power's name stands in a leaf it compares or copies:
 *   LL-9 (b) the prominent tie's tension (by the root ledger's original), at both ledger paths;
 *   LL-5 a house's second home under the defence profile (by name);
 *   LL-10 a tie's party roles (by the party's id);
 *   the crisis under `stressors` (by type).
 * (LL-10's roster carry reads the top-level grouping the working line retired; no served record carries it.)
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { chainDb } from './migrationChainPglite.js';
import { toPublicSafe, HIDDEN_POWER_MASK } from '../../src/domain/display/publicSafe.js';
import { dealtShares } from '../helpers/dealtShares.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget — never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)

const sorted = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));
const masked = (text, names) => names.reduce((t, n) => t.split(n).join(HIDDEN_POWER_MASK), text);
const EDITED_AT = '2026-12-04T00:00:00.000Z';

/** A town whose root ledger records one DM edit at `path`, the tension still the generated copy. */
function tensionTown({ path, hidden, original, current }) {
  const town = {
    name: 'Carry Ford', tier: 'town',
    powerStructure: { factions: [{ faction: 'Elder Council', power: 60 }, ...hidden.map((h) => ({ faction: h, power: 20, hidden: true }))] },
    prominentRelationship: { phrasing: 'The generated phrasing stands.', tension: original },
    pressureSentence: 'The generated pressure stands.',
    _userEdits: { [path]: { value: current, originalValue: original, editedAt: EDITED_AT } },
  };
  if (path === 'pressureSentence') town.pressureSentence = current;
  else town.prominentRelationship.phrasing = current;
  return town;
}

// Each replaced original carries a marker word (ORIGWORDS) so a served copy of it is found by text.
const TENSION_CASES = [
  { slug: 'carry-t1', path: 'prominentRelationship.phrasing', hidden: ['Saltmarsh Compact'],
    original: 'ORIGWORDS rivalry with the Saltmarsh Compact', current: 'The DM wrote this rivalry.' },
  { slug: 'carry-t2', path: 'pressureSentence', hidden: ['Grey Tollmen'],
    original: 'ORIGWORDS the Grey Tollmen squeeze the ferry', current: 'The DM wrote this pressure.' },
  { slug: 'carry-t3', path: 'prominentRelationship.phrasing', hidden: ['Ashen Pact'],
    original: 'Ashen Pact', current: 'The DM wrote this tie.' },
  { slug: 'carry-t4', path: 'prominentRelationship.phrasing', hidden: ['Reed Wardens'],
    original: 'ORIGWORDS Reed Wardens against Reed Wardens', current: 'The DM wrote a quarrel.' },
  { slug: 'carry-t5', path: 'pressureSentence', hidden: ['Night Ledger'],
    original: 'ORIGWORDS the Night Ledger counts debts', current: 'The DM says the Night Ledger rules the quay.' },
  { slug: 'carry-t6', path: 'prominentRelationship.phrasing', hidden: ['Dusk Guild', 'Iron Tithe'],
    original: 'ORIGWORDS the Dusk Guild and the Iron Tithe', current: 'The DM wrote of the Iron Tithe alone.' },
];

// Controls: no hidden power (the carry fires as 204 wrote it); a tension that is not the replaced copy.
const CONTROL_PLAIN = tensionTown({ path: 'prominentRelationship.phrasing', hidden: [],
  original: 'ORIGWORDS the plain rivalry', current: 'The DM wrote the plain rivalry.' });
const CONTROL_OTHER = (() => {
  const t = tensionTown({ path: 'prominentRelationship.phrasing', hidden: ['Moss Court'],
    original: 'ORIGWORDS the Moss Court feud', current: 'The DM wrote of the Moss Court.' });
  t.prominentRelationship.tension = 'A tension of the Moss Court, rewritten by the DM.';
  return t;
})();

// The other carries, each with a hidden power's name in the leaf it compares or copies.
const OTHER_CARRIES = {
  name: 'Carry Hollow', tier: 'town',
  powerStructure: { factions: [{ faction: 'Elder Council', power: 60 }, { faction: 'Velvet Hand', power: 20, hidden: true }] },
  institutions: [{ name: 'Velvet Hand Counting-house', desc: 'The DM desc of the Velvet Hand house.',
    _userEdits: { desc: { value: 'The DM desc of the Velvet Hand house.', originalValue: 'ORIGWORDS house desc', editedAt: EDITED_AT } } }],
  defenseProfile: { institutions: { watch: [{ name: 'Velvet Hand Counting-house', desc: 'ORIGWORDS house desc' }] } },
  npcs: [
    { id: 'p1', name: 'Ana', role: 'Agent of the Velvet Hand', institution: { kind: 'house', key: 'ferry', name: 'Ferry', veiled: false } },
    { id: 'p2', name: 'Bo', role: 'Toll keeper', institution: { kind: 'house', key: 'toll', name: 'Toll', veiled: false } },
  ],
  relationships: [{ id: 'tie_p1', from: 'p1', to: 'p2', type: 'rivals', npc1Role: 'ORIGWORDS old role', npc2Role: 'Toll keeper' }],
  stress: { type: 'Velvet Hand squeeze', castRoles: 'The DM cast of the Velvet Hand.' },
  stressors: [{ type: 'Velvet Hand squeeze', castRoles: 'ORIGWORDS cast roles' }],
};

const ROWS = [...TENSION_CASES.map((c) => [c.slug, tensionTown(c)]),
  ['carry-plain', CONTROL_PLAIN], ['carry-other-tension', CONTROL_OTHER], ['carry-others', OTHER_CARRIES]];

let dossier;
beforeAll(async () => {
  const { db } = await chainDb();
  const q = async (sql, args = []) => (await db.query(sql, args)).rows;
  for (const [i, [slug, data]] of ROWS.entries()) {
    // one owner per row (the free tier's save limit is a trigger of the real chain)
    const owner = `00000000-0000-0000-0000-0000000c2${String(i).padStart(3, '0')}`;
    await q('insert into auth.users(id) values ($1)', [owner]);
    await q('insert into public.profiles(id) values ($1) on conflict do nothing', [owner]);
    await q(`insert into public.settlements(user_id, name, tier, data, is_public, public_slug)
      values ($1, 'T', 'town', $2::jsonb, true, $3)`, [owner, JSON.stringify(data), slug]);
  }
  dossier = async (slug) => {
    await db.exec('set role anon');
    try { return (await q('select data from public.get_gallery_dossier($1)', [slug]))[0].data; } finally { await db.exec('reset role'); }
  };
}, PGLITE_BOOT_TIMEOUT_MS);

// RE-AIMED (250, the second chair's word of 2026-12-22): its shares dealt as a served record holds them
const client = (town) => dealtShares(JSON.parse(JSON.stringify(toPublicSafe(town))));
/** Each marker is in the stored record (the liveness anchor) and absent from what is served. */
const servedWithout = (stored, served, markers, context) => {
  for (const m of markers) expectPresentThenAbsent(JSON.stringify(stored), JSON.stringify(served), m, `${context}: ${m}`);
};

describe('the prominent tie\'s tension is carried like with like: the replaced words are never served, the hidden name stays masked', () => {
  for (const c of TENSION_CASES) {
    const town = tensionTown(c);
    const want = masked(c.current, c.hidden);
    it(`${c.slug} (${c.path}): the client serves the DM's current words, masked`, () => {
      const out = client(town);
      expect(out.prominentRelationship.tension).toBe(want);
      servedWithout(town, out, [...(c.original.includes('ORIGWORDS') ? ['ORIGWORDS'] : []), ...c.hidden, EDITED_AT], `${c.slug} client`);
    });
    it(`${c.slug} (${c.path}): the server serves the DM's current words, masked, as the client does`, async () => {
      const out = await dossier(c.slug);
      expect(out.prominentRelationship.tension).toBe(want);
      servedWithout(town, out, [...(c.original.includes('ORIGWORDS') ? ['ORIGWORDS'] : []), ...c.hidden, EDITED_AT], `${c.slug} server`);
      expect(sorted(out)).toBe(sorted(client(town)));
    });
  }

  it('control: with no hidden power the carry fires as 204 wrote it (server and client)', async () => {
    const out = await dossier('carry-plain');
    expect(out.prominentRelationship.tension).toBe('The DM wrote the plain rivalry.');
    expect(sorted(out)).toBe(sorted(client(CONTROL_PLAIN)));
  });

  it('control: a tension that is not the replaced copy is not carried; its hidden name is masked (server and client)', async () => {
    const out = await dossier('carry-other-tension');
    expect(out.prominentRelationship.tension).toBe(`A tension of the ${HIDDEN_POWER_MASK}, rewritten by the DM.`);
    expect(sorted(out)).toBe(sorted(client(CONTROL_OTHER)));
  });
});

describe('every other carry of 204 holds with a hidden name in the leaf it compares or copies', () => {
  it('server and client: the second home, the tie roles and the crisis copy carry the current words, masked; nothing replaced is served', async () => {
    const out = await dossier('carry-others');
    for (const served of [out, client(OTHER_CARRIES)]) {
      expect(served.defenseProfile.institutions.watch[0].desc).toBe(`The DM desc of the ${HIDDEN_POWER_MASK} house.`);
      expect(served.relationships[0].npc1Role).toBe(`Agent of the ${HIDDEN_POWER_MASK}`);
      expect('castRoles' in served.stressors[0]).toBe(false); // RE-AIMED (10): a crisis's parts are kept back with the plot hooks (233)
      servedWithout(OTHER_CARRIES, served, ['ORIGWORDS', 'Velvet Hand', EDITED_AT], 'the other carries');
    }
    expect(sorted(out)).toBe(sorted(client(OTHER_CARRIES)));
  });
});

// What is proven here stands beneath the last cut, and is read there (tests/helpers/beneathGmOnly.js says why).
import { vi } from 'vitest';
import { proveBeneath } from '../helpers/beneathGmOnly.js';
proveBeneath();
vi.mock('../../src/domain/display/gmOnly.js', async (original) => (await import('../helpers/beneathGmOnly.js')).beneath(original));
