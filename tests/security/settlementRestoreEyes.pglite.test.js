/**
 * tests/security/settlementRestoreEyes.pglite.test.js: migration 266 on the whole chain, called as the browser calls it: WHAT A RESTORE LEAVES OPEN.
 * Open is only what nobody can have hidden: what stands open today in the same words, and what was open in that version while nothing of its kind has been
 * hidden by hand since. A restore undone gives back the list of hides that stood. A hide is written with its number, and no other save pays for it.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { openSave } from '../../src/domain/openSettlement.js';
import { bootHostedChain } from './hostedDefaultHarness.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
const [MAKER, TOWN] = [1, 11].map((n) => `c266c266-0000-4000-8000-${String(n).padStart(12, '0')}`);
const clone = (/** @type {any} */ v) => JSON.parse(JSON.stringify(v));
const card = (/** @type {string} */ n, more = {}) => ({ id: n, name: `Name ${n}`, description: `Words of ${n}.`, ...more });
const person = (/** @type {string} */ n, /** @type {string} */ name, more = {}) => ({ id: n, name, personality: `Nature of ${name}.`, ...more });
const power = (/** @type {string} */ faction, /** @type {string} */ desc, more = {}) => ({ faction, desc, ...more });
const house = (/** @type {string} */ name, /** @type {string} */ description, more = {}) => ({ name, category: 'civic', description, ...more });
const town = (more = {}) => ({
  name: 'Ashford', arrivalScene: 'You arrive at dusk.', npcs: [person('p1', 'Ada Moor'), person('p2', 'Bo Reed')], institutions: [card('i1', { category: 'civic' }), card('i2', { category: 'civic' })],
  history: { historicalEvents: [card('e1'), card('e2')], currentTensions: [card('t1'), card('t2')] }, relationships: [],
  powerStructure: { factions: [power('Council', 'Words of the council.'), power('Guild', 'Words of the guild.')], conflicts: [] }, ...more,
});
const powers = (/** @type {any[]} */ ...factions) => town({ powerStructure: { factions, conflicts: [] } });
const events = (/** @type {any[]} */ ...historicalEvents) => town({ history: { historicalEvents, currentTensions: [card('t2')] } });
const [E1, GUILD] = ['card:event:e1', 'card:faction:faction.guild'];

describe('266: what a restore leaves open', () => {
  /** @type {any} */ let db;
  const q = async (/** @type {string} */ sql, /** @type {any[]} */ params = []) => (await db.query(sql, params)).rows;
  const as = async (/** @type {string | null} */ who, /** @type {string} */ sql, /** @type {any[]} */ params = []) => {
    await db.exec(`set test.uid = '${who ?? ''}'; set role ${who ? 'authenticated' : 'anon'};`);
    try { return await q(sql, params); } finally { await db.exec("reset role; set test.uid = '';"); }
  };
  const row = async () => (await q('select to_jsonb(s) as s, s.updated_at::text as seen from public.settlements s where id = $1', [TOWN])).map((r) => ({ ...r.s, seen: r.seen }))[0];
  const save = (/** @type {any} */ data) => as(MAKER, 'update public.settlements set data = $2::jsonb where id = $1', [TOWN, JSON.stringify(data)]);
  const tell = (/** @type {any} */ record) => as(MAKER, 'update public.settlements set ai_data = $2::jsonb where id = $1', [TOWN, JSON.stringify({ narrativeMode: 'raw', aiSettlement: record })]);
  const setEyes = (/** @type {any} */ eyes) => as(MAKER, 'update public.settlements set gallery_member_overrides = $2::jsonb where id = $1', [TOWN, JSON.stringify(eyes)]);
  const list = (/** @type {any[]} */ ...deltas) => ({ $veil: { v: 1, deltas: deltas.map(([address, hidden]) => ({ address, hidden })) } });
  const eye = (/** @type {string} */ address, /** @type {boolean} */ closed) => as(MAKER, 'select public.set_dossier_eye($1, $2, $3)', [TOWN, address, closed]);
  const hide = (/** @type {string} */ address) => eye(address, true);
  const open = (/** @type {string} */ address) => eye(address, false);
  const ownWords = (/** @type {string} */ part, /** @type {string | null} */ html) =>
    as(MAKER, 'select public.save_dossier_part($1, $2, $3::jsonb)', [TOWN, part, JSON.stringify(html === null ? [] : [{ field: ['description'], html }])]);
  const press = () => as(MAKER, 'select public.update_shared_page($1)', [TOWN]);
  const shut = async () => (await q('select public._settlement_closed(gallery_member_overrides) as c from public.settlements where id = $1', [TOWN]))[0].c;
  const numbers = () => q('select what, n::int as n from public.settlement_closings where settlement_id = $1 order by n', [TOWN]);
  /** A copy of the settlement as it stands, as a page lays it. */
  const copy = async () => {
    const v = (await as(MAKER, 'select public.take_settlement_snapshot($1) as v', [TOWN]))[0].v.id;
    return { ...(await as(MAKER, 'select copy from public.settlement_versions where id = $1', [v]))[0].copy, campaign_state: {} };
  };
  const lay = async (/** @type {any} */ state) => (await as(MAKER, 'select public.restore_settlement_state($1, $2, $3::jsonb) as r', [TOWN, (await row()).seen, JSON.stringify(state)]))[0].r;
  const onMap = async () => JSON.stringify((await as(null, "select public.get_gallery_map('a-realm') as m"))[0].m.members[0]);
  const onPage = async () => JSON.stringify(await as(null, 'select to_jsonb(d) as d from public.get_gallery_dossier($1) as d', [(await row()).public_slug]));
  /** On the shared map and the shared page, before the page is updated and after it: are the words there? */
  const read = async (/** @type {string} */ what) => {
    const before = [await onMap(), await onPage()];
    await press();
    return [...before, await onPage()].map((t) => t.includes(what));
  };
  /** The words are read nowhere, and the settlement still is. */
  const closed = async (/** @type {string} */ what) => {
    expect(await read(what)).toEqual([false, false, false]);
    expect(await read('Words of t2.')).toEqual([true, true, true]);
  };

  beforeAll(async () => {
    ({ db } = await bootHostedChain());
    await q("insert into auth.users (id, email) values ($1, 'maker@example.test')", [MAKER]);
    await q("update public.profiles set tier = 'premium' where id = $1", [MAKER]);
  }, PGLITE_BOOT_TIMEOUT_MS);
  afterAll(async () => { await db?.close(); });

  beforeEach(async () => {
    await db.exec('delete from public.saved_maps; delete from public.settlements; delete from public.user_action_rate_limits;');
    await q("insert into public.settlements (id, user_id, name, tier, data) values ($1, $2, 'Ashford', 'village', $3::jsonb)", [TOWN, MAKER, JSON.stringify(town())]);
    await as(MAKER, 'select public.publish_settlement($1)', [TOWN]);
    await q(`insert into public.saved_maps (user_id, name, share_kind, gallery_share_campaign, map_data, is_public, public_slug)
      values ($1, 'Realm', 'map_with_campaign', true, $2::jsonb, true, 'a-realm')`, [MAKER, JSON.stringify({ campaign: { settlementIds: [TOWN] } })]);
  });

  describe('a restore closes what its maker had closed', () => {
    describe('the maker\'s own words on a card', () => {
      it('closed that day with the words, which were taken off since', async () => {
        await hide(E1);
        await ownWords(E1, '<p>Mine of e1</p>');
        const then = await copy();
        await ownWords(E1, null);
        await open(E1);
        await lay(then);
        await closed('Mine of e1');
      });
      it('closed that day without them, opened since with them', async () => {
        await hide(E1);
        const then = await copy();
        await ownWords(E1, '<p>Mine of e1</p>');
        await open(E1);
        await lay(then);
        await closed('Words of e1.');
      });
      it('open that day, hidden since and taken off', async () => {
        await ownWords(E1, '<p>Mine of e1</p>');
        const then = await copy();
        await hide(E1);
        await ownWords(E1, null);
        await open(E1);
        await lay(then);
        await closed('Mine of e1');
      });
      it('of a state that cannot tell', async () => {
        await hide(E1);
        await ownWords(E1, '<p>Mine of e1</p>');
        const then = await copy();
        await ownWords(E1, null);
        await open(E1);
        await lay({ ...then, closings: null });
        await closed('Mine of e1');
      });
    });

    describe('a card that left the record and stands in the narration still', () => {
      const leave = async () => { await save(events(card('e2'))); await open(E1); await press(); };
      beforeEach(() => tell({ ...town(), arrivalScene: 'Told.' }));
      it('hidden since that day', async () => {
        const then = await copy();
        await hide(E1);
        await leave();
        await lay(then);
        await closed('Words of e1.');
      });
      it('closed that day', async () => {
        await hide(E1);
        const then = await copy();
        await leave();
        await lay(then);
        await closed('Words of e1.');
      });
      it('of a state that cannot tell', async () => {
        const then = await copy();
        await hide(E1);
        await leave();
        await lay({ ...then, closed: null });
        await closed('Words of e1.');
      });
      it('a power', async () => {
        const then = await copy();
        await hide(GUILD);
        await save(powers(power('Council', 'Words of the council.')));
        await open(GUILD);
        await lay(then);
        await closed('Words of the guild.');
      });
    });

    describe('a card that had another name, other words or another id when it was hidden', () => {
      /** A copy of `then`; the settlement as `hidden`, with that card hidden; the card gone, its hide with it; the copy laid. */
      const go = async (/** @type {any} */ then, /** @type {any} */ hidden, /** @type {string} */ address, /** @type {any} */ gone) => {
        await save(then);
        const state = await copy();
        for (const d of [hidden].flat()) await save(d);
        await hide(address);
        for (const d of [gone].flat()) { await save(d); await open(address); await press(); }
        await lay(state);
      };
      it('a power that took the name of one that is gone', async () => {
        await go(town(), [powers(power('Council', 'Words of the council.')), powers(power('Guild', 'Words of the council.', { formerNames: ['Council'] }))], GUILD, powers());
        await closed('Words of the council.');
      });
      it('a house without an id that took the name of one that is gone', async () => {
        const [old, fresh] = [house('Old Mill', 'Words of the old mill.'), house('New Mill', 'Words of the new mill.')];
        await go(town({ institutions: [old, fresh] }), [town({ institutions: [old] }), town({ institutions: [{ ...old, name: 'New Mill' }] })], 'card:institution:new-mill', town({ institutions: [] }));
        await closed('Words of the old mill.');
      });
      it('a power whose former name is written nowhere, with another figure', async () => {
        await go(powers(power('Guild', 'Words of the guild.', { power: 20 })), powers(power('Weavers', 'Words of the guild.', { power: 21 })), 'card:faction:faction.weavers', powers());
        await closed('Words of the guild.');
      });
      it('a power with an id, the same', async () => {
        await go(powers(power('Guild', 'Words of the guild.', { id: 'f2' })), powers(power('Weavers', 'Words of the guild.', { id: 'f2' })), 'card:faction:faction.weavers', powers());
        await closed('Words of the guild.');
      });
      it('a house that has gained an id since', async () => {
        const mill = house('Old Mill', 'Words of the mill.');
        await go(town({ institutions: [mill] }), town({ institutions: [{ ...mill, id: 'mill.1', name: 'The Ruin' }] }), 'card:institution:mill.1', town({ institutions: [] }));
        await closed('Words of the mill.');
      });
      it('an event whose id is a number', async () => {
        const fire = { id: 7, name: 'The Fire', description: 'Words of the fire.' };
        await go(events(fire), events({ id: 7, name: 'The Blaze', description: 'It burned.' }), 'card:event:event.the-blaze', events());
        await closed('Words of the fire.');
      });
      it('a house whose name another one bears today', async () => {
        await go(town({ institutions: [house('Old Mill', 'Words of the mill.')] }), town({ institutions: [house('The Ruin', 'It fell down.')] }), 'card:institution:the-ruin',
          [town({ institutions: [] }), town({ institutions: [house('Old Mill', 'A new mill.')] })]);
        await closed('Words of the mill.');
      });
    });

    it('a power hidden and gone, when another of its name was hidden and opened since', async () => {
      const then = await copy();
      await hide(GUILD);
      await save(powers(power('Council', 'x')));
      await open(GUILD);
      await save(powers(power('Council', 'x'), power('Guild', 'A new guild.')));
      await hide(GUILD);
      await open(GUILD);
      await lay(then);
      await closed('Words of the guild.');
    });

    it('an event reworded while it was hidden, and opened in its new words', async () => {
      const then = await copy();
      await hide(E1);
      await save(events(card('e1', { description: 'Other words.' }), card('e2')));
      await open(E1);
      await lay(then);
      await closed('Words of e1.');
      expect(await shut()).toEqual([E1]);
    });

    it('a section, closed that day or hidden since, and opened in other words', async () => {
      const at = 'block:overview.arrival';
      const free = await copy();
      await setEyes(list([at, true]));
      const then = await copy();
      expect([free.closed, then.closed]).toEqual([[], [at]]);
      for (const state of [then, free]) {
        await save(town({ arrivalScene: 'You arrive by day.' }));
        await setEyes(list());
        expect((await read('You arrive by day.')).at(-1)).toBe(true);
        await lay(state);
        await closed('You arrive at dusk.');
        expect(await shut()).toEqual([at]);
      }
    });

    it('words that a section\'s eye closes and a card says too, where the section comes back in others', async () => {
      const said = 'The granary keeper sells the winter corn twice over.';
      const both = town({ pressureSentence: 'Something else presses on the town.', history: { ...town().history, currentTensions: [card('t1', { description: said }), card('t2')] } });
      await save(both);
      const then = await copy();
      await save({ ...both, pressureSentence: said });
      expect((await read(said)).at(-1)).toBe(true);
      await hide('block:overview.pressure');
      await closed(said);
      await lay(then);
      expect(await shut()).toEqual(['block:overview.pressure', 'card:tension:t1']);
      await closed(said);
    });

    it('what it says of rumours goes from the record and from the narration, and no rumour stays shown', async () => {
      const prose = (/** @type {string} */ telling) => ({ publicProse: { v: 1, blocks: { 'town:rumors': [{ telling }], 'town:other': 'Kept.' } } });
      const rumour = ['card:rumor:rumour.own.1', false];
      await save(town(prose('It may rain.')));
      await tell(town());
      await setEyes(list(rumour, ['field:event:e1:description', false]));
      expect((await read('It may rain.')).at(-1)).toBe(true); // while it is shown
      const then = await copy();
      const laid = { ...town({ arrivalScene: 'Then.' }), ...prose('Bo Reed keeps two books.') };
      await lay({ ...then, data: laid, narration: { aiSettlement: laid, narrativeMode: 'narrated' } });
      const r = await row();
      for (const record of [r.data, r.ai_data.aiSettlement]) expect(record.publicProse.blocks).toEqual({ 'town:other': 'Kept.' });
      expect(r.gallery_member_overrides.$veil.deltas).toEqual([{ address: 'field:event:e1:description', hidden: false }]);
      await closed('Bo Reed keeps two books.');
    });

    describe('a government that stood among the powers and is opened beside them', () => {
      const council = (/** @type {string} */ name) => ({ ...powers(power(name, 'Words of the council.', { isGoverning: true, power: 30, category: 'government' }), power('Merchants', 'Words of trade.', { power: 20, category: 'economy' })), tier: 'town' });
      const named = (/** @type {any} */ d, /** @type {string} */ name) => ({ ...d, powerStructure: { ...d.powerStructure, governingName: name, government: name } });
      for (const name of ['Town Council', 'Officials']) {
        it(`closed that day as ${name}`, async () => {
          const raw = named(council(name), name);
          await save(raw);
          await hide(`card:faction:faction.${name.toLowerCase().replace(' ', '_')}`);
          const then = await copy();
          await open(then.closed[0]);
          const opened = openSave({ settlement: { ...raw, id: 'town' } }).settlement;
          expect(opened.powerStructure.seat).toMatchObject({ name, desc: 'Words of the council.' });
          // opened by hand, in other words
          const later = clone(opened);
          for (const c of [later.powerStructure.seat, ...later.powerStructure.factions]) c.desc = 'Other words.';
          await save(later);
          expect(await shut()).toEqual([]);
          await lay({ ...then, data: opened });
          expect(await shut()).toContain('card:government:seat');
          await closed('Words of the council.');
        });
      }
      it('hidden among the powers since, a version laid and taken back by Undo: closed in its seat', async () => {
        const raw = named(council('Town Council'), 'Town Council');
        await save(raw);
        const then = await copy();
        await hide('card:faction:faction.town_council');
        await press();
        const opened = (/** @type {any} */ d) => openSave({ settlement: { ...d, id: 'town' } }).settlement;
        const stood = opened((await row()).data);
        const { before, after } = await lay({ ...then, data: opened(then.data) });
        expect([before.closed, after.closed]).toEqual([['card:faction:faction.town_council'], expect.arrayContaining(['card:government:seat'])]);
        await lay({ data: stood, narration: null, campaign_state: {}, closed: before.closed, closings: before.closings, eyes: { lay: before.eyes, over: after.eyes } });
        expect(await shut()).toContain('card:government:seat');
        await closed('Words of the council.');
      });
      it('hidden since in its seat, of a version in which it stood among the powers', async () => {
        const raw = named(council('Town Council'), 'Town Council');
        await save(raw);
        const then = await copy();
        await save(openSave({ settlement: { ...raw, id: 'town' } }).settlement);
        await hide('card:government:seat');
        await setEyes({});
        await save(powers(power('Merchants', 'x')));
        await lay(then);
        await closed('Words of the council.');
      });
    });

    it('a card that the narration alone held', async () => {
      await setEyes({});
      await q('update public.settlements set gallery_share_narrated = true where id = $1', [TOWN]);
      await tell(events(card('e2'), card('e9')));
      await hide('card:event:e9');
      const then = await copy();
      expect(then.closed).toEqual(['card:event:e9']);
      await as(MAKER, 'update public.settlements set ai_data = null where id = $1', [TOWN]);
      await open('card:event:e9');
      await press();
      await lay(then);
      await closed('Words of e9.');
    });

    it('a person\'s secret, shown today in other words: by its eye, and by the older entry', async () => {
      const secret = (/** @type {string} */ what) => town({ npcs: [person('p1', 'Ada Moor', { secret: { what } }), person('p2', 'Bo Reed', { secret: { what: 'Of Bo.' } })] });
      await save(secret('The first of Ada.'));
      const then = await copy();
      await save(secret('The second of Ada.'));
      for (const eyes of [list(['field:npc:p1:secret', false], ['field:npc:p2:secret', false]), { p1: { revealDm: true }, p2: { revealDm: true }, $veil: { v: 1, deltas: [] } }]) {
        await setEyes(eyes);
        expect((await read('The second of Ada.')).at(-1)).toBe(true);
        await lay(then);
        await closed('The first of Ada.');
        expect((await read('Of Bo.')).at(-1)).toBe(true); // his words are the same
        expect(await shut()).toEqual([]);
        await save(secret('The second of Ada.'));
      }
    });
  });

  describe('a restore closes no more than the rule says', () => {
    const changed = () => town({ npcs: [person('p1', 'Ada Moor', { personality: 'x' }), person('p2', 'Bo Reed')], institutions: [], history: { historicalEvents: [card('e1', { description: 'x' })], currentTensions: [card('t2')] } });
    it('nothing hidden then or since: nothing', async () => {
      const then = await copy();
      await save(changed());
      const answer = await lay(then);
      expect((await row()).data).toEqual(town());
      expect([await shut(), await numbers(), answer.gallery_member_overrides]).toEqual([[], [], {}]);
      expect(await read('Words of e2.')).toEqual([true, true, true]);
    });
    it('of a state that does not say what was hidden, all that comes back, and nothing that stands in the same words', async () => {
      const { closings: _, ...then } = await copy();
      await save(changed());
      await lay(then);
      expect(await shut()).toEqual(['card:event:e1', 'card:event:e2', 'card:institution:i1', 'card:institution:i2', 'card:npc:p1', 'card:tension:t1']);
    });
    it('one person hidden since: the people that come back in other words, and no other kind', async () => {
      const then = await copy();
      await save(changed());
      await hide('card:npc:p2');
      await open('card:npc:p2');
      await lay(then);
      expect(await shut()).toEqual(['card:npc:p1']);
    });
    it('hidden before that version alone: nothing but what was closed in it', async () => {
      await hide(E1);
      await hide('card:npc:p2');
      await open('card:npc:p2');
      const then = await copy();
      await save(changed());
      await open(E1);
      await lay(then);
      expect(await shut()).toEqual([E1]);
    });
    it('a hide of a card that the version does not hold says nothing of the others', async () => {
      await hide(E1);
      await save(events(card('e2')));
      const then = await copy();
      expect([await shut(), then.closed, then.closings > 0]).toEqual([[E1], [], true]);
      await open(E1);
      await save(events(card('e2', { description: 'Other words.' })));
      await lay(then);
      expect(await shut()).toEqual([]);
    });
  });

  describe('Undo and Redo', () => {
    /** The state a page holds of the settlement as it stands. */
    const now = async () => { const r = await row(); return { name: r.name, tier: r.tier, data: r.data, dossier_edits: r.dossier_edits, campaign_state: {}, narration: null }; };
    const back = (/** @type {any} */ state, /** @type {any} */ lays, /** @type {any} */ over) => ({ ...state, closed: lays.closed, closings: lays.closings, eyes: { lay: lays.eyes, over: over.eyes } });
    const eyes = async () => (await row()).gallery_member_overrides;
    /** e1 open that day; hidden, opened, and other words since; the version laid. */
    const restored = async () => {
      const then = await copy();
      await hide('card:tension:t1');
      await hide(E1);
      await open(E1);
      await save(town({ history: { historicalEvents: [card('e1', { description: 'Other words.' }), card('e2')], currentTensions: town().history.currentTensions }, npcs: [person('p1', 'Ada Moor', { secret: { what: 'Told.' } }), person('p2', 'Bo Reed')] }));
      await open('field:npc:p1:secret');
      const was = { state: await now(), eyes: await eyes() };
      const answer = await lay(then);
      return { was, answer, is: { state: await now(), eyes: await eyes() } };
    };
    it('give back the list of hides letter for letter, as often as they are asked', async () => {
      const { was, answer, is } = await restored();
      expect(await shut()).toEqual([E1, 'card:tension:t1']);
      const stood = await numbers();
      let [before, after] = [answer.before, answer.after];
      for (let i = 0; i < 2; i += 1) {
        const undone = await lay(back(was.state, before, after));
        expect([await eyes(), (await row()).data]).toEqual([was.eyes, was.state.data]);
        const redone = await lay(back(is.state, after, undone.after));
        expect([await eyes(), (await row()).data]).toEqual([is.eyes, is.state.data]);
        [before, after] = [undone.after, redone.after];
      }
      expect(await numbers()).toEqual(stood); // the hides a restore lays are no hand's
    });
    it('today\'s own word of how it is shared stays', async () => {
      await setEyes({ $veil: { v: 1, deltas: [], mode: 'live' } });
      const { was, answer } = await restored();
      await setEyes({ ...await eyes(), $veil: { ...(await eyes()).$veil, at: '2026-12-24' } });
      await lay(back(was.state, answer.before, answer.after));
      expect((await eyes()).$veil).toEqual({ ...was.eyes.$veil, mode: 'live', at: '2026-12-24' });
    });
    it('a hide laid after the restore: Undo opens nothing', async () => {
      const { was, answer } = await restored();
      await hide('card:event:e2');
      await lay(back(was.state, answer.before, answer.after));
      expect(await shut()).toEqual([E1, 'card:event:e2', 'card:tension:t1']);
      await closed('Other words.');
    });
    it('a hide laid after it and taken off again: Undo opens nothing', async () => {
      const { was, answer } = await restored();
      const left = await eyes();
      await hide('card:event:e2');
      await setEyes(left);
      await lay(back(was.state, answer.before, answer.after));
      expect(await shut()).toEqual([E1, 'card:tension:t1']);
      await closed('Other words.');
    });
    it('a narration the state did not hold stays on the row, put away: what it says of a hidden card stays closed', async () => {
      await q('update public.settlements set gallery_share_narrated = true where id = $1', [TOWN]);
      await tell(events(card('e1', { description: 'Told of e1.' }), card('e2')));
      const then = await copy();
      await hide(E1);
      await as(MAKER, 'update public.settlements set ai_data = null, data = $2::jsonb where id = $1', [TOWN, JSON.stringify(events(card('e2')))]);
      await press();
      const was = await now();
      const answer = await lay(then);
      await closed('Told of e1.');
      await lay(back(was, answer.before, answer.after));
      expect([(await row()).ai_data.narrativeMode, await shut()]).toEqual(['raw', [E1, 'card:event:e2']]); // of the narration that came back, both events
      await closed('Told of e1.');
    });
    it('an opening by hand after it stands: Undo lays no list over it', async () => {
      const { was, answer } = await restored();
      await open('card:tension:t1');
      await lay(back(was.state, answer.before, answer.after));
      expect(await shut()).toEqual([E1]);
    });
    it('a list that is not a list is refused, and nothing is written', async () => {
      const { answer } = await restored();
      const stood = await row();
      for (const bad of [{ lay: [], over: {} }, { lay: {} }, 'x', { over: answer.after.eyes }]) {
        await expect(lay({ closed: [], closings: 0, eyes: bad })).rejects.toThrow('version_state');
      }
      await expect(lay({ closings: '1' })).rejects.toThrow('version_state');
      expect(await row()).toEqual(stood);
    });
  });

  describe('the numbers of the hides', () => {
    it('a hide takes the next number of its kind, a power and the government of both; a section of its address; an opening and a hide that stands, none', async () => {
      await hide('field:npc:p1:secret');
      await hide(GUILD);
      await setEyes({ ...(await row()).gallery_member_overrides, p2: { revealDm: false } });
      const first = await numbers();
      expect(first.map((r) => r.what).sort()).toEqual(['faction', 'government', 'npc']);
      await open(GUILD);
      expect(await numbers()).toEqual(first);
      await setEyes(list(['field:npc:p1:secret', true], ['class:npc:goals', true], ['card:rumor:r1', true]));
      const next = await numbers();
      expect(next.map((r) => r.what).sort()).toEqual(['card:rumor:r1', 'class:npc:goals', 'faction', 'government', 'npc']);
      expect(next.filter((r) => ['npc', 'faction', 'government'].includes(r.what))).toEqual(first);
      await hide(E1);
      expect((await numbers()).at(-1)).toEqual({ what: 'event', n: next.at(-1).n + 1 });
    });
    it('a hide laid in the same act after a restore takes one too', async () => {
      const then = await copy();
      await db.exec('begin');
      await lay({ ...then, closed: null });
      expect(await numbers()).toEqual([]);
      await hide(E1);
      await db.exec('commit');
      expect((await numbers()).map((r) => r.what)).toEqual(['event']);
    });
    it('of names without end there is one, and it stands for all: of a version from before it nothing that comes back is left open', async () => {
      const then = await copy();
      for (const part of ['a', 'b']) await setEyes(list(...Array.from({ length: 600 }, (_, i) => [`tab:${part}${i}`, true])));
      expect(await numbers()).toEqual([{ what: '*', n: expect.any(Number) }]);
      const later = await copy();
      for (const [state, left] of [[then, [E1, 'card:tension:t1']], [{ ...later, closed: [] }, []]]) {
        await setEyes(list());
        await save(events(card('e2')));
        await lay(state);
        expect(await shut()).toEqual(left);
      }
    });
    it('are written with the hide or neither is; a save that changes no hide does not ask', async () => {
      await hide(E1);
      const stood = await row();
      await db.exec('alter table public.settlement_closings rename to away');
      try {
        await expect(hide('card:event:e2')).rejects.toThrow('settlement_closings');
        expect(await row()).toEqual(stood);
        await save(town({ history: { historicalEvents: [], currentTensions: [card('t2')] } }));
        expect((await row()).data.history.historicalEvents).toEqual([]);
      } finally { await db.exec('alter table public.away rename to settlement_closings'); }
    });
    it('are read by a copy before its row', async () => {
      const [{ body }] = await q("select prosrc as body from pg_proc where proname = 'keep_daily_versions'");
      const [first, then] = ['into v_last from public.settlement_closings', "select * into s from public.settlements where id = r.id and access_state = 'active'"].map((x) => body.indexOf(x));
      expect([first > 0, then > first]).toEqual([true, true]);
    });
  });
});
