/** @vitest-environment jsdom */
/**
 * tests/ui/shareSheetClosesServed.pglite.test.jsx: WHAT THE SHARE SHEET CLOSES IS CLOSED ON THE SERVER, ON THE WHOLE CHAIN (the plan of the
 * governments, ONE 4; 254).
 *
 * WHAT IS GUARANTEED. The ruler, the power in the seat and a quarrel of it are closed in the sheet, which writes the row itself; the row is
 * pressed and read as a reader reads. Each is sent by its name alone, or not at all: on the page as it is shared, in the whole share, and when
 * the seat has passed to another power. The sheet's own side: tests/hooks/shareSheetTrueAddresses.test.jsx.
 */
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { chainDb } from '../security/migrationChainPglite.js';
import { hiddenHolders } from '../security/readersFacePair.js';
import { forged, seatRow } from '../security/readersFaceTowns.js';
import { writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { membershipsOf } from '../../src/domain/people/membership.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const OWNER = '00000000-0000-0000-0000-000000254101';
const H = vi.hoisted(() => ({ /** @type {(id: string, overrides: any) => Promise<any>} */ write: async () => {}, /** @type {(id: string) => Promise<any>} */ read: async () => undefined }));
vi.mock('../../src/domain/rumors/rumorWords.js', () => ({ townRumorWordsOf: () => [], rumorLiftable: () => false }));
vi.mock('../../src/lib/gallery.js', () => ({ updateGalleryMetadata: (/** @type {string} */ id, /** @type {any} */ metadata) => H.write(id, metadata.memberOverrides) }));
vi.mock('../../src/lib/saves.js', () => ({ saves: { update: async (/** @type {string} */ id) => id }, readRowOverrides: (/** @type {string} */ id) => H.read(id) }));
const { default: useGalleryShareControls } = await import('../../src/hooks/useGalleryShareControls.js');

const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
const id = (/** @type {number} */ n) => `00000000-0000-0000-0000-0000002542${String(n).padStart(2, '0')}`;
/** @type {any} */ let q;
/** @type {any} */ let as;
/** The maker's own update of the row, pressed after it. */
async function maker(/** @type {number} */ n, /** @type {string} */ set, /** @type {any[]} */ args = []) {
  await as('authenticated', OWNER, () => q(`update public.settlements set ${set} where id = $1`, [id(n), ...args]));
  await as('authenticated', OWNER, () => q('select public.update_shared_page($1)', [id(n)]));
}
/** The page of the row as a reader is sent it. */
const page = async (/** @type {number} */ n) => (await as('anon', '', () => q('select data from public.get_gallery_dossier($1)', [`sheet-${n}`])))[0].data;

beforeAll(async () => {
  const { db } = await chainDb();
  q = async (/** @type {string} */ sql, /** @type {any[]} */ args = []) => (await db.query(sql, args)).rows;
  as = async (/** @type {string} */ role, /** @type {string} */ uid, /** @type {() => Promise<any>} */ fn) => {
    await db.exec(`set test.uid = '${uid}'`);
    await db.exec(`set role ${role}`);
    try { return await fn(); } finally { await db.exec('reset role'); await db.exec("set test.uid = ''"); }
  };
  await q('grant select, insert, update, delete on public.settlements to anon, authenticated');
  await q('insert into auth.users(id) values ($1) on conflict do nothing', [OWNER]);
  await q('insert into public.profiles(id) values ($1) on conflict do nothing', [OWNER]);
  await q("update public.profiles set tier = 'premium' where id = $1", [OWNER]);
  H.write = (row, overrides) => as('authenticated', OWNER, () => q('update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [row, JSON.stringify(overrides)]));
  H.read = async (row) => (await as('authenticated', OWNER, () => q('select gallery_member_overrides as o from public.settlements where id = $1', [row])))[0].o;
}, PGLITE_BOOT_TIMEOUT_MS);

/** The place's row, shared in the Gallery, marked with no eye pressed. */
async function shared(/** @type {number} */ n, /** @type {any} */ s) {
  await q(`insert into public.settlements(id, user_id, name, tier, data, gallery_member_overrides) values ($1, $2, $3, $4, $5::jsonb, $6::jsonb)`,
    [id(n), OWNER, s.name, s.tier, JSON.stringify(s), JSON.stringify(writeShareVeil({}, []))]);
  await q("update public.settlements set is_public = true, public_slug = $2, visibility = 'public' where id = $1", [id(n), `sheet-${n}`]);
}
/** The three closed in the sheet over the row as it stands: the boxes the sheet draws of them, its own write. */
async function closeInTheSheet(/** @type {number} */ n, /** @type {any} */ s, /** @type {{ ruler: string, power: string, issue: string }} */ of) {
  const { result } = renderHook(() => useGalleryShareControls({
    saveId: id(n), settlement: s, shareDm: false, memberOverrides: writeShareVeil({}, []), setMemberOverrides: () => {}, importable: false, setImportable: () => {},
    isPublic: true, watching: true, updateSavedSettlement: () => {}, onSaved: () => {}, setBusy: () => {}, setError: (/** @type {any} */ e) => { if (e) throw new Error(String(e)); }, galleryMemberOverrides: null,
  }));
  const boxes = result.current.veilModel.sections.flatMap((/** @type {any} */ sec) => sec.cards);
  const governing = result.current.visitorCopy.powerStructure.governingName;
  const three = [boxes.find((c) => c.kind === 'npc' && c.name === of.ruler), { kind: 'faction', id: `faction.${governing.toLowerCase().replaceAll(' ', '_')}` },
    boxes.find((c) => c.kind === 'conflict' && c.name.endsWith(`: ${of.issue}`))];
  expect(three.every(Boolean), 'the sheet draws the three').toBe(true);
  await act(async () => { await result.current.handleCurateDone([...result.current.veil.deltas, ...three.map((c) => ({ address: `card:${c.kind}:${c.id}`, hidden: true }))]); });
}
/** What a page sends of the three beyond the name each is told by: of which, and which keys. */
function whole(/** @type {any} */ j, /** @type {{ ruler: string, issue: string }} */ of, /** @type {string} */ power) {
  const quarrels = [...(j.conflicts ?? []), ...(j.powerStructure.conflicts ?? [])].filter((c) => c.issue === of.issue);
  const more = (/** @type {any} */ c, /** @type {string[]} */ names) => Object.keys(c).filter((k) => !names.includes(k));
  return [...j.npcs.filter((/** @type {any} */ c) => c.name === of.ruler).map((/** @type {any} */ c) => ['the ruler', more(c, ['name'])]),
    ...j.powerStructure.factions.filter((/** @type {any} */ f) => f.faction === power).map((/** @type {any} */ f) => ['the power', more(f, ['faction'])]),
    ...quarrels.map((c) => ['a quarrel', more(c, [])])].filter(([, keys]) => keys.length).map(([which, keys]) => `${which}: ${keys.join(', ')}`);
}

describe('the ruler, the power in the seat and a quarrel of it, closed in the sheet', () => {
  it('a crime seat as forged, and a place with a hidden holder: none of the three is sent whole on any page', async () => {
    const found = [];
    // RE-KEYED 2026-12-23 (RUN 25): the hidden holder is the first of its family, was the second, which has no conflict since the houses of a place were
    // tuned (3d53e4737e); the first is the lowest whose seat is in one.
    // RE-KEYED 2026-12-25: readers-face-27 -> -29, the lowest crime seat in a conflict, and the first hidden holder -> the fourth, the lowest whose seat is in one: which powers quarrel is dealt by their people since
    // 3edef2db85
    for (const [n, s] of [forged(29), hiddenHolders(4)[3]].entries()) {
      const row = seatRow(s);
      expect(s.conflicts.some((/** @type {any} */ c) => c.parties.includes(row.faction)), `premise: ${s.name}'s seat is in a conflict`).toBe(true);
      const of = {
        ruler: s.npcs.find((/** @type {any} */ c) => membershipsOf(c).some((m) => m.rank === 1 && m.power === row.faction)).name,
        issue: s.conflicts.find((/** @type {any} */ c) => c.parties.includes(row.faction)).issue,
      };
      const read = async (/** @type {string} */ road, /** @type {string} */ governing, /** @type {string} */ power) => {
        const j = await page(n);
        expect(j.powerStructure.governingName, `${s.name}, ${road}`).toBe(governing);
        return whole(j, of, power).map((w) => `${s.name}, ${road}: ${w}`);
      };
      await shared(n, s);
      const told = (await page(n)).powerStructure.governingName; // the name the reader's face tells the power in the seat by
      expect((await read('no eye pressed', told, told)).length, `${s.name}: the page sends the ruler, the power and the quarrel of both lists`).toBe(4);
      await closeInTheSheet(n, s, of);
      await maker(n, 'gallery_share_dm = false');
      found.push(...await read('as it is shared', told, told));
      await maker(n, 'gallery_share_dm = true');
      found.push(...await read('the whole share', row.faction, row.faction));
      const next = clone(s);
      const heir = next.powerStructure.factions.find((/** @type {any} */ f) => !f.isGoverning && f.hidden !== true && f.category !== 'criminal');
      const old = seatRow(next);
      delete old.isGoverning;
      delete old.hidden;
      heir.isGoverning = true;
      next.powerStructure.governingName = heir.faction;
      if (next.powerStructure.seat) next.powerStructure.seat.kind = heir.category;
      await maker(n, 'gallery_share_dm = false, data = $2::jsonb', [JSON.stringify(next)]);
      found.push(...await read('the seat passed on', heir.faction, row.faction));
    }
    expect(found).toEqual([]);
  }, 170_000);
});
