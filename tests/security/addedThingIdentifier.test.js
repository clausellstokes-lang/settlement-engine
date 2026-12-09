/**
 * tests/security/addedThingIdentifier.test.js (FIGURES unit 7d)
 *
 * THE GUARANTEE: the identifier on a players' row reads back no name the page does not print, before or after any rename,
 * and the link it serves still resolves.
 *
 * (i) A thing an owner adds (an institution, a person, a power's founder, the card an assignment creates) takes an
 * identifier that holds no part of what was typed, made from the creating act's own identity (FIGURES 14). (The power row's
 * own identifier is excepted by the chair's ruling: its form is pinned.) Read here on the record itself and on the players' row the door makes of it;
 * the link the row serves resolves to the added thing; two things added with one name take two identifiers; the generator's
 * own identifiers are untouched by an add.
 *
 * FIGURES 14: an identifier the record once gave to an added thing is never given to another thing, across an undo, a
 * revert or a removal; so nothing stored under it, in the record or outside it, comes to apply to another thing without
 * the owner's act. Read on the record and on the served copies (the gallery read and the players' link); and a replay of the
 * same chain of acts gives the same identifiers.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

// The served copies' double (the lane's own, as in tests/lib/printedLawOnPlayersRoads.test.js): the two reads a players'
// page is served by, through the product's own fetch, with the database answered in memory.
vi.mock('../../src/lib/supabase.js', () => {
  const builder = () => {
    /** @type {any} */
    const b = {};
    for (const m of ['select', 'eq', 'in', 'order', 'range', 'limit', 'maybeSingle', 'single', 'update']) b[m] = vi.fn(() => b);
    b.then = (/** @type {any} */ resolve) => resolve({ data: [], error: null, count: 0 });
    return b;
  };
  return {
    supabase: { from: vi.fn(() => builder()), rpc: vi.fn(() => Promise.resolve({ data: [], error: null })) },
    isConfigured: true,
  };
});
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { applyEvent } from '../../src/domain/events/applyEvent.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { findFaction, findInstitution, findNpc } from '../../src/domain/events/mutateHelpers.js';
import { atRestDossier } from '../../src/lib/gallery.js';
import { buildDossierEntityIndex } from '../../src/domain/dossier/entityLinks.js';
import { factionIdFromName } from '../../src/lib/entities.js';
import { entityLinksFaction } from '../../src/domain/factionRefs.js';
import { renormalizeFactionPower } from '../../src/generators/power/renormalizeFactionPower.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { scrubUndoneEvent } from '../../src/domain/events/undoEvent.js';
import { supabase } from '../../src/lib/supabase.js';
import { fetchPublicDossier } from '../../src/lib/gallery.js';

/** @typedef {any} Rec */

const TIERS = ['village', 'city'];
/** Names of one letter, of one word, of several words. */
const TYPED = ['Q', 'Kestrelmoor', 'The Ashen Lantern Society'];
const FAMILIES = /** @type {const} */ (['ADD_FACTION', 'ADD_INSTITUTION', 'ADD_NPC']);

/** @type {Record<string, Rec>} */
const BIRTHS = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const tier of TIERS) {
    BIRTHS[tier] = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed: `added-id-${tier}`, customContent: {} });
  }
}, 600000);

/** @param {string} name */
const tokensOf = (name) => String(name).toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
/**
 * Whether an identifier holds the typed name: the name's tokens, in order, inside the identifier's own part (the kind's
 * prefix, `faction.` / `institution.` / `npc.`, is the product's word and not the owner's).
 * @param {unknown} id @param {string} name
 */
function holdsName(id, name) {
  if (typeof id !== 'string') return false;
  const own = id.replace(/^(faction|institution|npc)\./i, '');
  const t = tokensOf(own);
  const n = tokensOf(name);
  for (let i = 0; i + n.length <= t.length; i += 1) if (n.every((x, j) => t[i + j] === x)) return true;
  return false;
}

/** @param {Rec} s @param {Rec} event */
const apply = (s, event) => applyEvent({ settlement: structuredClone(s), systemState: deriveSystemState(s), now: '2026-06-01T00:00:00.000Z',
  event: { payload: {}, description: '', ...event } }).nextSettlement;
/** @param {Rec} rec */
const powersOf = (rec) => (Array.isArray(rec?.powerStructure?.factions) ? rec.powerStructure.factions : []);
/** @param {Rec} rec */
const atRestOf = (rec) => atRestDossier({ id: 'x', public_slug: 'x', name: rec.name, tier: rec.tier, data: rec, gallery_member_overrides: null }).settlement;

/** The share an owner opts into in full, under the default veil. @param {Rec} rec */
const fullOf = (rec) => projectShareVeil(toPublicSafe(rec, { full: true }), writeShareVeil({}, []));

/**
 * The owner's add, and the rows it made: the added row and, for a power, its founder.
 * @param {Rec} s @param {string} family @param {string} typed @param {string} eventId
 */
function added(s, family, typed, eventId) {
  const next = apply(s, { id: eventId, type: family, targetId: typed });
  const before = new Set([...(s.npcs || []), ...(s.institutions || []), ...powersOf(s)].map((r) => r?.id).filter(Boolean));
  const rows = family === 'ADD_FACTION' ? powersOf(next).filter((f) => f?.faction === typed)
    : family === 'ADD_INSTITUTION' ? (next.institutions || []).filter((i) => i?.name === typed)
      : (next.npcs || []).filter((n) => n?.createdByEventId === eventId);
  // an added power given a share, as the owner gives it (a power with no share prints on no row)
  if (family === 'ADD_FACTION' && rows[0]) {
    rows[0].power = 10;
    next.powerStructure.factions = renormalizeFactionPower(powersOf(next));
    rows.splice(0, 1, ...powersOf(next).filter((f) => f?.faction === typed));
  }
  const founders = family === 'ADD_FACTION' ? (next.npcs || []).filter((n) => n?.createdByEventId === eventId) : [];
  return { next, rows, founders, before };
}

describe('7d (i): a thing an owner adds takes an identifier that holds nothing typed', () => {
  test('an added house, an added person, a power\'s founder and every reference to them hold no part of the typed name (one letter, one word, several words)', () => {
    const bad = [];
    let seen = 0;
    for (const tier of TIERS) for (const family of FAMILIES) for (const name of TYPED) {
      const typed = name;
      const { next, rows, founders } = added(BIRTHS[tier], family, typed, `evt-${tier}-${family}-${TYPED.indexOf(name)}`);
      if (rows.length !== 1) { bad.push(`${tier} ${family} #${TYPED.indexOf(name)}: rows ${rows.length}`); continue; }
      for (const row of [...(family === 'ADD_FACTION' ? [] : rows), ...founders]) {
        seen += 1;
        if (typeof row.id !== 'string' || !row.id) bad.push(`${tier} ${family}: a row without an identifier`);
        if (holdsName(row.id, typed)) bad.push(`${tier} ${family} #${TYPED.indexOf(name)}: the identifier holds the typed name`);
      }
      for (const id of powersOf(next).flatMap((f) => (Array.isArray(f?.memberNpcIds) ? f.memberNpcIds : []))) {
        if (holdsName(id, typed)) bad.push(`${tier} ${family} #${TYPED.indexOf(name)}: a member list holds the typed name`);
      }
      const row = atRestOf(next);
      for (const r of [...(row.npcs || []), ...(row.institutions || [])]) {
        if (holdsName(r?.id, typed)) bad.push(`${tier} ${family} #${TYPED.indexOf(name)}: the players' row holds the typed name in an identifier`);
      }
    }
    expect(seen).toBeGreaterThanOrEqual(TIERS.length * FAMILIES.length * TYPED.length);
    expect(bad).toEqual([]);
  });

  test('two things added with one name take two identifiers, and each resolves to its own row', () => {
    const bad = [];
    for (const tier of TIERS) {
      const one = added(BIRTHS[tier], 'ADD_NPC', 'Ser Twin', `evt-${tier}-twin-1`);
      const two = added(one.next, 'ADD_NPC', 'Ser Twin', `evt-${tier}-twin-2`);
      const a = one.rows[0];
      const b = two.rows[0];
      if (!a || !b) { bad.push(`${tier}: an add made no row`); continue; }
      if (a.id === b.id) bad.push(`${tier}: one identifier for two things`);
      if (findNpc(two.next, a.id)?.createdByEventId !== a.createdByEventId) bad.push(`${tier}: the first does not resolve`);
      if (findNpc(two.next, b.id)?.createdByEventId !== b.createdByEventId) bad.push(`${tier}: the second does not resolve`);
      const ids = (two.next.npcs || []).map((n) => n?.id);
      if (new Set(ids).size !== ids.length) bad.push(`${tier}: the record holds a repeated identifier`);
    }
    expect(bad).toEqual([]);
  });

  test('the link the players\' row serves resolves to the added thing, and a later event finds it by its identifier', () => {
    const bad = [];
    /** @type {Record<string, number>} */
    const served = {};
    for (const tier of TIERS) for (const family of FAMILIES) {
      const typed = family === 'ADD_FACTION' ? 'Kestrelmoor' : family === 'ADD_INSTITUTION' ? 'Kestrelmoor Hall' : 'Ser Kestrel';
      const { next, rows } = added(BIRTHS[tier], family, typed, `evt-${tier}-${family}-link`);
      const id = rows[0]?.id;
      if (!id) { bad.push(`${tier} ${family}: no identifier`); continue; }
      const found = family === 'ADD_FACTION' ? findFaction(next, id) : family === 'ADD_INSTITUTION' ? findInstitution(next, id) : findNpc(next, id);
      if (found !== rows[0]) bad.push(`${tier} ${family}: the identifier does not find the row`);
      // the owner's own page links by the identifier; a power's served link is keyed by its printed name, the others' by it
      if (buildDossierEntityIndex(next).resolve(id)?.label !== typed) bad.push(`${tier} ${family}: the owner's link does not resolve`);
      const link = family === 'ADD_FACTION' ? factionIdFromName(typed) : id;
      for (const [road, row] of [['at rest', atRestOf(next)], ['full', fullOf(next)]]) {
        const onRow = [...(row.npcs || []), ...(row.institutions || []), ...powersOf(row)].some((r) => (r?.faction || r?.name) === typed);
        if (!onRow) continue;
        served[family] = (served[family] || 0) + 1;
        const entry = buildDossierEntityIndex(row).resolve(link);
        if (entry?.label !== typed) bad.push(`${tier} ${family} ${road}: the served link resolves to ${entry ? 'another thing' : 'nothing'}`);
      }
    }
    for (const family of FAMILIES) expect(served[family] || 0, `players' rows that print the added ${family}`).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  });

  test('a power\'s founder still belongs to its house, which keeps its own identifier: the member list names the founder\'s card', () => {
    const bad = [];
    let founders = 0;
    for (const tier of TIERS) for (const name of TYPED) {
      const { next, rows, founders: made } = added(BIRTHS[tier], 'ADD_FACTION', name, `evt-${tier}-founder-${TYPED.indexOf(name)}`);
      const power = rows[0];
      if (!power) { bad.push(`${tier} #${TYPED.indexOf(name)}: no power`); continue; }
      for (const founder of made) {
        founders += 1;
        if (!(power.memberNpcIds || []).includes(founder.id)) bad.push(`${tier} #${TYPED.indexOf(name)}: the member list does not name the founder`);
        if (findNpc(next, founder.id) !== founder) bad.push(`${tier} #${TYPED.indexOf(name)}: the founder's identifier does not find the card`);
        if (!entityLinksFaction(founder, power, powersOf(next))) bad.push(`${tier} #${TYPED.indexOf(name)}: the founder does not belong to the house`);
        if (findFaction(next, power.id) !== power) bad.push(`${tier} #${TYPED.indexOf(name)}: the house's identifier does not find it`);
      }
    }
    expect(founders).toBeGreaterThan(0);
    expect(bad).toEqual([]);
  });

  test('the generator\'s own identifiers are untouched by an add', () => {
    const bad = [];
    for (const tier of TIERS) {
      const s = BIRTHS[tier];
      const idsOf = (/** @type {Rec} */ rec) => [...(rec.npcs || []), ...(rec.institutions || []), ...powersOf(rec)]
        .filter((r) => !r?.createdByEventId).map((r) => `${r?.id}|${r?.name || r?.faction}`);
      for (const family of FAMILIES) {
        const { next } = added(s, family, family === 'ADD_FACTION' ? 'Kestrelmoor' : 'Kestrelmoor Hall', `evt-${tier}-${family}-born`);
        if (JSON.stringify(idsOf(next)) !== JSON.stringify(idsOf(s))) bad.push(`${tier} ${family}: a born identifier moved`);
      }
    }
    expect(bad).toEqual([]);
  });
});

// ── AN IDENTIFIER ONCE GIVEN IS NEVER GIVEN AGAIN (FIGURES 14, the amend of unit 7d (i)) ────────────────────────────────

/**
 * The four families an owner's act mints, each as the act that makes one thing of it and the way to find what it made.
 * A power's founder is the thing its add makes beside the power (the power row's own identifier is excepted by ruling).
 */
const KINDS = /** @type {const} */ ({
  person: { type: 'ADD_NPC', list: 'npcs' },
  founder: { type: 'ADD_FACTION', list: 'npcs' },
  card: { type: 'ASSIGN_NPC_TO_ROLE', list: 'npcs' },
  house: { type: 'ADD_INSTITUTION', list: 'institutions' },
});
/** @typedef {keyof typeof KINDS} Kind */

/**
 * The owner's act that makes one thing of a kind, and the thing it made (the one row of that kind's list the record did not
 * hold before).
 * @param {Rec} s @param {Kind} kind @param {string} typed @param {string} eventId
 */
function makeOne(s, kind, typed, eventId) {
  const k = KINDS[kind];
  const house = (s.institutions || []).find((/** @type {Rec} */ i) => i?.id && i.status !== 'removed');
  const payload = kind === 'card' ? { institutionId: house?.id, role: 'Steward' } : {};
  const event = { id: eventId, type: k.type, targetId: typed, payload };
  const next = apply(s, event);
  const before = new Set((s[k.list] || []).map((/** @type {Rec} */ r) => r?.id));
  const made = (next[k.list] || []).filter((/** @type {Rec} */ r) => r?.id && !before.has(r.id));
  return { next, event, made };
}

/** The three roads by which a thing leaves the record. @type {Record<string, (s0: Rec, s1: Rec, ev: Rec, id: string, kind: Kind) => Rec>} */
const ROADS = {
  // the owner's undo of the add, as the store undoes it (the entry popped, the record scrubbed of what the act made)
  undo: (_s0, s1, ev) => scrubUndoneEvent(structuredClone(s1), { event: ev }),
  // a revert to a snapshot taken before the add: the record as it was
  revert: (s0) => structuredClone(s0),
  // a removal that drops the row
  removal: (_s0, s1, _ev, id, kind) => {
    const r = structuredClone(s1);
    r[KINDS[kind].list] = (r[KINDS[kind].list] || []).filter((/** @type {Rec} */ x) => x?.id !== id);
    return r;
  },
};
const FIRST = { person: 'Ser Vell Ashcombe', founder: 'The Hollow Lantern', card: 'Ser Vell Ashcombe', house: 'Ashcombe Tallow Hall' };
const OTHER = { person: 'Orrin Mott', founder: 'The Brine Compact', card: 'Orrin Mott', house: 'Mott Rope Walk' };

describe('an identifier the record once gave to an added thing is never given to another thing', () => {
  test('ON THE RECORD: add a thing, then undo the add, revert to before it, or remove its row; a thing added after takes another identifier, under any name, for each of the four families', () => {
    const bad = [];
    let read = 0;
    let none = 0;
    for (const tier of TIERS) for (const kind of /** @type {Kind[]} */ (Object.keys(KINDS))) for (const [road, leave] of Object.entries(ROADS)) {
      const s0 = BIRTHS[tier];
      const one = makeOne(s0, kind, FIRST[kind], `act-${tier}-${kind}-${road}-1`);
      if (one.made.length !== 1) { bad.push(`${tier} ${kind}: the first act made ${one.made.length} rows`); continue; }
      const id1 = one.made[0].id;
      const left = leave(s0, one.next, one.event, id1, kind);
      for (const typed of [FIRST[kind], OTHER[kind]]) {
        const two = makeOne(left, kind, typed, `act-${tier}-${kind}-${road}-2-${typed === FIRST[kind] ? 'same' : 'other'}`);
        // an act that makes no row gives no identifier (a re-add of a power the record keeps re-opens it and mints no founder;
        // an assignment of a card the record keeps assigns that card): nothing is given to another thing
        if (two.made.length === 0) { none += 1; continue; }
        if (two.made.length !== 1) { bad.push(`${tier} ${kind} ${road}: the second act made ${two.made.length} rows`); continue; }
        read += 1;
        if (two.made[0].id === id1) bad.push(`${tier} ${kind} after ${road} (${typed === FIRST[kind] ? 'the same name' : 'another name'}): the identifier was given again`);
      }
    }
    expect(bad).toEqual([]);
    expect(read + none).toBe(TIERS.length * Object.keys(KINDS).length * Object.keys(ROADS).length * 2);
    expect(read).toBeGreaterThanOrEqual(TIERS.length * Object.keys(KINDS).length * Object.keys(ROADS).length);
  });

  /** Serve a record as the players are served it: the gallery read and the players' link, under the owner's setting. */
  async function served(/** @type {Rec} */ rec, /** @type {Rec} */ overrides) {
    const gallery_member_overrides = overrides;
    supabase.rpc.mockImplementation((/** @type {string} */ name) => {
      if (name === 'get_gallery_dossier') return Promise.resolve({ data: [{ id: 'set-once', public_slug: 'idonce01', name: rec.name, tier: rec.tier, data: rec, gallery_share_dm: false, gallery_member_overrides }], error: null });
      return Promise.resolve({ data: null, error: null });
    });
    const listed = await fetchPublicDossier('idonce01');
    supabase.rpc.mockImplementation((/** @type {string} */ name) => {
      if (name === 'get_gallery_dossier') return Promise.resolve({ data: [], error: null });
      if (name === 'get_unlisted_dossier') return Promise.resolve({ data: { id: 'set-once', name: rec.name, tier: rec.tier, slug: 'u'.repeat(42), unlisted: true, author_name: 'The Owner', dossier: rec, gallery_share_dm: false, gallery_member_overrides }, error: null });
      return Promise.resolve({ data: null, error: null });
    });
    const linked = await fetchPublicDossier('u'.repeat(42));
    return { gallery: listed?.settlement, link: linked?.settlement };
  }
  /** What a served copy shows of one thing: its row, found by its identifier, whole. */
  const shown = (/** @type {Rec} */ page, /** @type {Kind} */ kind, /** @type {string} */ id) =>
    JSON.stringify((page?.[KINDS[kind].list] || []).filter((/** @type {Rec} */ r) => r?.id === id));
  /** The owner writes on a thing what a setting can show or hide (as the owner's editor writes it). */
  function written(/** @type {Rec} */ rec, /** @type {Kind} */ kind, /** @type {string} */ id, /** @type {string} */ mark) {
    const r = structuredClone(rec);
    for (const row of r[KINDS[kind].list] || []) {
      if (row?.id !== id) continue;
      if (kind === 'house') row.description = `${mark} keeps its doors at the river`;
      else { row.goal = `${mark} seeks the old well`; row.secret = `${mark} owes the tanners`; }
    }
    return r;
  }
  /**
   * The owner's setting for one thing, one that changes what a served copy shows of it: a person's own reveal of what the
   * owner keeps for the table (a member override); a house's description hidden (a veil field).
   */
  const settingFor = (/** @type {Kind} */ kind, /** @type {string} */ id) => (kind === 'house'
    ? writeShareVeil({}, [{ address: `field:institution:${id}:description`, hidden: true }])
    : writeShareVeil({ [id]: { revealDm: true } }, []));

  test('ON THE SERVED COPIES: a setting the owner made for the first thing changes nothing any served copy shows of a thing added after it left the record, for each of the four families', async () => {
    const bad = [];
    let bites = 0;
    let read = 0;
    const control = writeShareVeil({}, []);
    for (const tier of TIERS) for (const kind of /** @type {Kind[]} */ (Object.keys(KINDS))) for (const [road, leave] of Object.entries(ROADS)) {
      const s0 = BIRTHS[tier];
      const one = makeOne(s0, kind, FIRST[kind], `act-${tier}-${kind}-${road}-served-1`);
      if (one.made.length !== 1) { bad.push(`${tier} ${kind}: the first act made ${one.made.length} rows`); continue; }
      const id1 = one.made[0].id;
      const s1 = written(one.next, kind, id1, 'The first');
      const left = leave(s0, s1, one.event, id1, kind);
      const two = makeOne(left, kind, OTHER[kind], `act-${tier}-${kind}-${road}-served-2`);
      if (two.made.length === 0 && (left[KINDS[kind].list] || []).some((/** @type {Rec} */ r) => r?.id === id1)) { bad.push(`${tier} ${kind} ${road}: another name made no thing`); continue; }
      if (two.made.length !== 1) { bad.push(`${tier} ${kind} ${road}: the second act made ${two.made.length} rows`); continue; }
      const id2 = two.made[0].id;
      const s2 = written(two.next, kind, id2, 'The second');
      {
        const name = kind === 'house' ? 'hide' : 'reveal';
        const setting = settingFor(kind, id1);
        // the setting changes what a served copy shows of the first thing (it is a setting that shows or hides something)
        const firstWith = await served(s1, setting);
        const firstWithout = await served(s1, control);
        if (road === 'undo') {
          const changed = ['gallery', 'link'].some((r) => shown(firstWith[r], kind, id1) !== shown(firstWithout[r], kind, id1));
          if (changed) bites += 1; else bad.push(`${tier} ${kind} ${name}: the setting changes nothing of the first thing`);
        }
        // and changes nothing any served copy shows of the second
        const secondWith = await served(s2, setting);
        const secondWithout = await served(s2, control);
        for (const r of ['gallery', 'link']) {
          read += 1;
          if (shown(secondWith[r], kind, id2) !== shown(secondWithout[r], kind, id2)) bad.push(`${tier} ${kind} after ${road}, ${name}, ${r}: the first thing's setting changes what is shown of the second`);
        }
      }
    }
    expect(bad).toEqual([]);
    expect(bites).toBe(TIERS.length * Object.keys(KINDS).length);
    expect(read).toBe(TIERS.length * Object.keys(KINDS).length * Object.keys(ROADS).length * 2);
  }, 600000);

  test('A REPLAY: the same chain of acts replayed gives the same identifiers, the birth is not changed, and a later act finds each thing by its identifier', () => {
    const bad = [];
    for (const tier of TIERS) {
      const birth = BIRTHS[tier];
      const before = JSON.stringify(birth);
      const chain = (/** @type {Rec} */ s0) => {
        let s = s0;
        /** @type {string[]} */
        const ids = [];
        for (const kind of /** @type {Kind[]} */ (Object.keys(KINDS))) {
          // the card takes another name than the person's, so the assignment makes a card and does not find the person
          const one = makeOne(s, kind, kind === 'card' ? OTHER.card : FIRST[kind], `act-${tier}-${kind}-replay`);
          s = one.next;
          ids.push(...one.made.map((/** @type {Rec} */ r) => r.id));
        }
        return { s, ids };
      };
      const a = chain(birth);
      const b = chain(birth);
      if (a.ids.length !== Object.keys(KINDS).length) bad.push(`${tier}: the chain made ${a.ids.length} things`);
      if (JSON.stringify(a.ids) !== JSON.stringify(b.ids)) bad.push(`${tier}: a replay gave other identifiers`);
      if (JSON.stringify(birth) !== before) bad.push(`${tier}: the birth was changed`);
      for (const id of a.ids) {
        const found = String(id).startsWith('institution.') ? findInstitution(a.s, id) : findNpc(a.s, id);
        if (!found) { bad.push(`${tier}: an identifier finds nothing`); continue; }
        const later = String(id).startsWith('institution.')
          ? apply(a.s, { id: `act-${tier}-later-${id}`, type: 'DAMAGE_INSTITUTION', targetId: id, payload: { severity: 0.5 } })
          : apply(a.s, { id: `act-${tier}-later-${id}`, type: 'KILL_NPC', targetId: id });
        const after = String(id).startsWith('institution.') ? findInstitution(later, id) : findNpc(later, id);
        if (JSON.stringify(after) === JSON.stringify(found)) bad.push(`${tier}: a later act did not find the thing by its identifier`);
      }
    }
    expect(bad).toEqual([]);
  });
});
