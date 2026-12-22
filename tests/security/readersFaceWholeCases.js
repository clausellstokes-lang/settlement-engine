/**
 * tests/security/readersFaceWholeCases.js: THE READER'S FACE, WHOLE. The cases three files run over a third of the places each
 * (`readersFaceWhole1` to `3`), so that they run side by side: 300 forged places of every size.
 *
 * WHAT IS GUARANTEED: everything a reader is given of a place (the players' record, the record its readings are drawn from, the
 * listing's tile and tags, the shared picture, the shipped prose, the search) is the reader's face, whole.
 */
import { CIVIC_OFFICE_BY_SIZE } from '../../src/data/officeTitles.js';
import { describe, expect, it } from 'vitest';
import { toPublicSafe, publicVeiledRecordOf, PUBLIC_TOPLEVEL_KEYS, READER_SEAT_KEYS } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { readerFaceOf } from '../../src/domain/seat/readerFace.js';
import { settlementToShareSummary, buildShareCardSvg } from '../../src/lib/shareImage.js';
import { listingFactsFor } from '../../src/lib/galleryListingFacts.js';
import { sanitizeTile } from '../../src/lib/gallery.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { enumerateDossierObjects } from '../../src/domain/dossier/dossierSearch.js';
import { membershipsOf } from '../../src/domain/people/membership.js';
import { forged, laid, twin, holderFor, seatRow, folkName, wayAt } from './readersFaceTowns.js';

const served = (s) => projectShareVeil(toPublicSafe(s), writeShareVeil({}, []));

/** Everything a reader is given of a place, by where it is given. @param {any} s @param {boolean} prose */
function given(s, prose) {
  const summary = settlementToShareSummary(s);
  return {
    record: served(s),
    readings: publicVeiledRecordOf(s),
    tile: sanitizeTile({ id: 't', public_slug: 't', name: s.name, tier: s.tier, data: s }),
    listing: listingFactsFor({ settlement: s, saveId: 't' }),
    picture: [summary, buildShareCardSvg(summary)],
    search: enumerateDossierObjects(s, { playerView: true }).objects.map((o) => [o.type, o.id, o.names, o.text]),
    ...(prose ? { prose: composePublicProse(s) } : {}),
  };
}

/** The strings of a value with their place. @param {unknown} v @param {string} [at] @returns {Array<[string, string]>} */
function strings(v, at = '') {
  if (typeof v === 'string') return [[at, v]];
  if (!v || typeof v !== 'object') return [];
  return Object.entries(v).flatMap(([k, x]) => strings(x, `${at}.${k}`));
}

const ORDINARY = new Set(['Religion', 'Merchants', 'Artisans', 'Military', 'Arcane', 'Nobility', 'Gentry', 'Manor']);
const escaped = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** The strings that name a holder: a name that is an ordinary word too names it alone, or after its article. */
const naming = (v, names) => strings(v).filter(([, t]) => names.some((n) => (ORDINARY.has(n)
  ? t.trim() === n || new RegExp(`\\b[Tt]he ${escaped(n)}\\b(?!(?:['\u2019]s?)? [A-Z])`).test(t) : t.includes(n))));
/** A house that wears the name is a house (its own rows are the veil's to hold back); it is read out of the readings' record alone. */
const housesOut = (r) => ({ ...r, institutions: [], defenseProfile: null, availableServices: null, spatialLayout: null, simulationTrace: null, generationCoherenceReceipt: null, _userEdits: null,
  economicState: null, npcs: (r.npcs ?? []).map((c) => ({ ...c, institution: c.institution?.kind === 'power' ? c.institution : null, title: null, role: null, secret: null, plotHooks: null })) });

/** The shape of a value: its keys and its kinds of value, no word of it. */
const shapeOf = (v) => (Array.isArray(v) ? 'list' : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shapeOf(v[k])])) : v === null ? 'none' : typeof v);
const rulerOf = (r) => r.npcs.filter((c) => membershipsOf(c).some((m) => m.power === r.powerStructure.governingName && m.rank === 1));

export function readersFaceWhole(from, to) {
  const places = [];
  for (let i = from; i < to; i += 1) {
    const town = forged(i);
    const holder = holderFor(town);
    if (!holder) { places.push({ i, town, holder: null, laid: null, twin: null }); continue; }
    const at = { way: wayAt(i), from: i % 2 ? 'born' : 'folded' };
    const start = JSON.parse(JSON.stringify(town));
    // an honest holder is hidden by the maker's own hand
    if (!holder.crime) start.powerStructure.factions.find((f) => f.faction === holder.name).hidden = true;
    places.push({ i, town, holder, laid: laid(start, holder.name, at), twin: twin(town, holder.name, at) });
  }
  const seated = places.filter((p) => p.laid);
  // what a reader is given of each place, told once
  for (const p of places) {
    if (p.laid) Object.assign(p, { given: given(p.laid, p.i % 10 === 0), honest: served(p.twin) });
    if (seatRow(p.town).category === 'criminal') p.asForged = given(p.town, p.i % 10 === 3);
  }
  const label = (p) => `${p.i} ${p.town.tier} ${p.holder?.crime ? 'crime' : 'hidden'}`;

  describe(`the reader's face, whole (places ${from} to ${to - 1})`, () => {
    it('non-vacuous: every kind of case stands here, in every shape', () => {
      expect(seated.filter((p) => p.holder.crime).length).toBeGreaterThan(10);
      expect(seated.filter((p) => !p.holder.crime).length).toBeGreaterThan(19);
      expect(places.filter((p) => seatRow(p.town).category === 'criminal').length).toBeGreaterThan(5);
    });

    it('the reader\'s face stands in everything a reader is given', () => {
      const found = [];
      for (const p of seated) {
        const row = seatRow(p.laid);
        const ps = p.laid.powerStructure;
        const names = [p.holder.name, ...(row.formerNames ?? []), ps.government, ps.seat.name].filter((n) => n && n !== ps.seat.folk.name);
        const all = p.given;
        found.push(...naming({ ...all, readings: housesOut(all.readings) }, names).map(([at, t]) => `${label(p)} ${at}: ${t.slice(0, 120)}`));
      }
      expect(found).toEqual([]);
    });

    it('the reader\'s face of a record nobody has opened since', () => {
      const found = [];
      for (const p of places.filter((x) => seatRow(x.town).category === 'criminal')) {
        const all = p.asForged;
        found.push(...naming({ ...all, readings: housesOut(all.readings) }, [seatRow(p.town).faction]).map(([at, t]) => `${label(p)} ${at}: ${t.slice(0, 120)}`));
        const ps = all.record.powerStructure;
        const seat = seatRow(all.record);
        expect([seat.faction, seat.category, ps.governingName, ps.seat], label(p)).toEqual([ps.government, 'government', ps.government, undefined]);
        expect(['Elder Council', 'Town Council', 'City Council', 'Grand Council']).toContain(ps.government);
      }
      expect(found).toEqual([]);
    });

    it('the reader\'s face is that of the honest twin: the seat, its row, its government and its ruler', () => {
      for (const p of seated) {
        const [mine, honest] = [p.given.record, p.honest];
        const [a, b] = [mine.powerStructure, honest.powerStructure];
        expect(seatRow(mine).faction, label(p)).toBe(folkName(p.town.tier));
        // a saved place's honest seat keeps the government it was born with; the face's is the folk's of that way, word for word;
        // a folded place's seat has no title, whoever holds it (foldSeat.js)
        const { name, title, desc, modifier, modifiers, verdicts, way, box } = p.laid.powerStructure.seat.folk;
        expect(a.seat, label(p)).toEqual({ ...b.seat, name, title: p.laid.powerStructure.seat.from === 'folded' ? null : title, desc, modifier, modifiers, verdicts, way, box, why: a.seat.why });
        expect(Object.keys(a.seat), label(p)).toEqual(READER_SEAT_KEYS.filter((k) => k in b.seat));
        const told = (ps) => ps.factions.map((f) => [f.faction, f.category, f.isGoverning === true]).sort();
        expect(told(a), label(p)).toEqual(told(b));
        expect(a.government, label(p)).toBe(name);
        const figure = (r) => seatRow(r).power;
        expect(Math.abs(figure(mine) - figure(honest)), label(p)).toBeLessThanOrEqual(1);
        expect(a.factions.reduce((n, f) => n + f.power, 0), label(p)).toBe(100);
        const ruler = rulerOf(mine);
        if (rulerOf(readerFaceOf(p.laid)).length) {
          // the ruler of a born place may stand in the house they live by, as an honest place's does; else for the power
          const [c] = ruler;
          const housed = p.laid.powerStructure.seat.from === 'born' && c.institution.kind === 'house';
          expect([ruler.length, c.institution.veiled], label(p)).toEqual([1, false]);
          if (housed) expect(c.role, label(p)).toBe(CIVIC_OFFICE_BY_SIZE[p.town.tier]);
          else expect([c.category, c.institution.kind, c.institution.key, c.role === c.title], label(p)).toEqual(['government', 'power', folkName(p.town.tier), true]);
          expect(c.memberships.find((m) => m.power === folkName(p.town.tier)), label(p)).toMatchObject({ power: folkName(p.town.tier), rank: 1, veiled: false });
        }
      }
    });

    it('the reader\'s face has the honest twin\'s keys', () => {
      const apart = [];
      for (const p of seated) {
        const [mine, honest] = [p.given.record, p.honest];
        // the tie the page leads with may have an end the honest twin has not
        const own = p.town.npcs.filter((c) => c.institution?.kind === 'power' && c.institution.key === p.holder.name).map((c) => c.name);
        const lead = p.town.prominentRelationship;
        const ownLead = !!lead && (own.includes(lead.npc1) || own.includes(lead.npc2));
        for (const k of PUBLIC_TOPLEVEL_KEYS) if ((k in mine) !== (k in honest) && !(k === 'prominentRelationship' && ownLead)) apart.push(`${label(p)} ${k}`);
        const keysOf = (r) => shapeOf(Object.fromEntries(Object.entries(r.powerStructure).filter(([k]) => k !== 'seat')));
        expect(keysOf(mine), label(p)).toEqual(keysOf(honest));
        const row = (r) => Object.keys(seatRow(r)).filter((k) => !['desc', 'modifier', 'modifiers', 'legitimacyCrisis', 'crisisNote'].includes(k)).sort();
        expect(row(mine), label(p)).toEqual(row(honest));
      }
      expect(apart).toEqual([]);
    });

    it('the face changes nothing it is handed, and its second telling is its first', () => {
      for (const p of seated.filter((x) => x.i % 3 === 0)) {
        const before = JSON.stringify(p.laid);
        const once = readerFaceOf(p.laid);
        expect(JSON.stringify(p.laid)).toBe(before);
        expect(readerFaceOf(once)).toBe(once);
      }
      // a seat that may be read as it stands is handed back as it is
      const open = places.find((p) => seatRow(p.town).category !== 'criminal' && !/Corrupt|Shadow/.test(JSON.stringify(p.town)));
      expect(readerFaceOf(open.town)).toBe(open.town);
    });

    it('the reader\'s face, the marks of its rows', () => {
      for (const p of places) {
        for (const all of [p.asForged, p.given].filter(Boolean)) {
          for (const f of [...all.record.powerStructure.factions, ...all.readings.powerStructure.factions]) {
            expect(f.isGoverning === true && String(f.category).toLowerCase() === 'criminal', label(p)).toBe(false);
          }
        }
      }
    });
  });
}
