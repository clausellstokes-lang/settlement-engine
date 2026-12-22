/**
 * tests/security/singleTextEyes.pglite.test.js: migration 259 on the whole chain. THE EYE OF A SINGLE TEXT: closed, neither the forged
 * words nor the maker's, nor any line that repeats them, leave by any road, at once; opened, the next press gives the text back. The door
 * takes the table's own eyes and no other block, for the maker alone; none starts closed.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { PGLITE_BOOT_TIMEOUT_MS, T } from './makersOwnWordsBench.js';
import { newBench, TOWN, ROWS, ROADS, entry, words, says } from './newWordsBench.js';

const EYES = Object.entries(ROWS).filter(([, r]) => r.eye);
const recordOf = (v) => v?.data ?? v?.dossier ?? v?.settlement;

describe('the eye of a single text', () => {
  let w;
  beforeAll(async () => { w = await newBench(); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeEach(() => w.share());

  it('the table names nine eyes, and none of them starts closed', async () => {
    const named = (await w.q("select x.value ->> 'eye' as e from jsonb_each(public._edit_parts()) as x where x.value ? 'eye' order by 1")).map((r) => r.e);
    expect(named).toEqual(EYES.map(([, r]) => r.eye).sort());
    const start = (await w.q('select public._default_veil($1::jsonb) as v', [JSON.stringify(TOWN)]))[0].v;
    expect(start.filter((a) => named.includes(a))).toEqual([]);
    const all = await w.served([]);
    for (const road of ROADS) for (const [k, r] of EYES) expect(says(all[road], r.forged), `${road} ${k}`).toBe(true);
  });

  it('closed after the press, forged or reworded, the text and what repeats it leave every road at once; opened, it waits for the press', async () => {
    for (const [k, r] of EYES) for (const list of [[], [entry(k)]]) {
      const open = await w.served(list);
      const said = list.length ? words(k) : r.forged;
      for (const road of ROADS) expect(says(open[road], said), `positive control: ${road} ${k}`).toBe(true);
      await w.eye(r.eye, true);
      const shut = await w.read();
      for (const road of ROADS) {
        expect(says(shut[road], words(k)) || says(shut[road], r.forged), `${road} ${k} ${said}`).toBe(false);
        for (const [o, x] of EYES) if (o !== k) expect(says(shut[road], x.forged), `${road}: ${o} stands beside ${k}`).toBe(true);
      }
      await w.press();
      await w.eye(r.eye, false);
      const waits = await w.read({ previews: false });
      for (const road of ['listed', 'players', 'import']) expect(says(waits[road], said), `${road} ${k}: opened, before the press`).toBe(false);
      await w.press();
      expect(says((await w.read({ previews: false })).listed, said), `${k}: opened and pressed`).toBe(true);
    }
  }, 180_000);

  it('the whole text goes: each line of the founding and of the origin, and the whole list of the ties between powers', async () => {
    await w.served([]);
    for (const a of ['block:history.founding', 'block:overview.origin', 'block:power.ties']) await w.eye(a, true);
    const all = await w.read();
    for (const road of ROADS) {
      const r = recordOf(all[road]);
      expect(r.history.founding, road).toEqual({});
      expect('settlementReason' in r || 'factionRelationships' in r.powerStructure, road).toBe(false);
      expect(r.powerStructure.factions.length, road).toBe(2);
    }
  });

  it('a settlement shared with its narration loses the narrated text too', async () => {
    const story = { ...TOWN, arrivalScene: 'NARRATED ARRIVAL SCENE', powerStructure: { ...TOWN.powerStructure, recentConflict: 'NARRATED RECENT CONFLICT' } };
    await w.q('update public.settlements set ai_data = $2::jsonb, gallery_share_narrated = true where id = $1', [T, JSON.stringify({ aiSettlement: story })]);
    const open = await w.served([]);
    for (const a of ['block:overview.arrival', 'block:power.conflict']) await w.eye(a, true);
    const shut = await w.read();
    for (const road of ROADS.filter((x) => x !== 'map')) for (const t of ['NARRATED ARRIVAL SCENE', 'NARRATED RECENT CONFLICT']) expect([says(open[road], t), says(shut[road], t)], `${road}: ${t}`).toEqual([true, false]);
  });

  it('the door takes the table\'s eyes alone, one or several, and the maker\'s alone', async () => {
    const no = (p) => p.then(() => null, (e) => String(e.message));
    for (const a of ['block:history.foundin', 'block:history.founding ', 'block:history', 'block:', 'block:defense.criminalStructure', 'block:power.ties.x', 'tab:history', 'part:history.founding', 'block:xhistory.founding', 'block:history%founding']) {
      expect(await no(w.eye(a, true)), a).toMatch(/An eye is/);
      expect(await no(w.owner('select public.press_dossier_eyes($1, $2, true)', [T, ['block:history.founding', a]])), a).toMatch(/An eye is/);
    }
    expect((await w.row()).gallery_member_overrides?.$veil?.deltas ?? []).toEqual([]);
    expect(await no(w.reader('select public.set_dossier_eye($1, $2, true)', [T, 'block:history.founding']))).toMatch(/not owned/);
    await w.owner('select public.press_dossier_eyes($1, $2, true)', [T, EYES.map(([, r]) => r.eye)]);
    const all = await w.read();
    for (const road of ROADS) for (const [k, r] of EYES) expect(says(all[road], r.forged), `${road} ${k}`).toBe(false);
  });
});
