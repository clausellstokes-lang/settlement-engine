/**
 * tests/security/addedThingIdentifier.test.js (FIGURES unit 7d)
 *
 * THE GUARANTEE: the identifier on a players' row reads back no name the page does not print, before or after any rename,
 * and the link it serves still resolves.
 *
 * (i) A thing an owner adds (an institution, a person, a power's founder) takes an identifier that holds no part of what
 * was typed: an ordinal within its record. (The power row's own identifier waits on the chair's ruling: its form is pinned.) Read here on the record itself and on the players' row the door makes of it;
 * the link the row serves resolves to the added thing; two things added with one name take two identifiers; the generator's
 * own identifiers are untouched by an add.
 */
import { beforeAll, describe, expect, test } from 'vitest';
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
