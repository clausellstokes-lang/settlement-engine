/**
 * tests/security/hiddenPowersUnsaid.pglite.test.js: migration 260 on the whole chain, beside its twin on the page (domain/seat/readerFace.js).
 * A POWER ITS MAKER HIDES IS SPOKEN OF BY NO OTHER POWER'S LINE, and the house its own kind of government sits in leaves with it, on every
 * road a reader takes; every other sentence stands, and the whole share is the maker's own opening of everything.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { PGLITE_BOOT_TIMEOUT_MS, T } from './makersOwnWordsBench.js';
import { newBench, ROADS, WHOLE, says } from './newWordsBench.js';
import { BLOCS } from '../../src/data/blocNames.js';
import { readerFaceOf, readerSeat, BASE_NAMES, RIVAL_NOTES, HOLDERS_HOUSES } from '../../src/domain/seat/readerFace.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const clone = (v) => JSON.parse(JSON.stringify(v));
/** One sentence each pattern reads. */
const spoken = (p) => p.replace(/^\[\^\.:?\]\+ ha\(\?:s\|ve\)/, 'The Salt Pact has').replace('(?: now)?', ' now').replace(/\[\^\.\]\+/g, 'watch').replace(/^\[\^\.!\?\]\*/, 'Once ').replace(/\[\^\.!\?\]\*\[\.!\?\]$/, ' paid them.')
  .replace("['\\u2019]", "'").replace(/\[(.)(.)\]/g, '$2').replace(/\\/g, '');
const KINDS = { merchant: ['Merchants', 'economy'], craft: ['Artisans', 'economy'], religion: ['Religion', 'religious'], arcane: ['Mages', 'magic'], military: ['Military', 'military'], steward: ['Feudal Stewardship', 'noble'], crime: ['Organized Crime', 'criminal'], nobility: ['Nobility', 'noble'] };
const FOLK = { way: 'office', box: 'folk.town.office', name: 'Town Mayor', title: 'Mayor', desc: 'The townsfolk choose a mayor.', modifier: null, modifiers: [], verdicts: null };

describe('260: a hidden power is spoken of by no other power\'s line', () => {
  let w;
  beforeAll(async () => { w = await newBench(); }, PGLITE_BOOT_TIMEOUT_MS);
  const server = async (s) => (await w.q('select public._reader_face_record($1::jsonb) as j', [JSON.stringify(s)]))[0].j;
  const page = (s) => { const f = readerFaceOf(s); const ps = f.powerStructure; return clone(ps.seat ? { ...f, powerStructure: { ...ps, seat: readerSeat(ps.seat, ps.factions, ps.governingName) } } : f); };

  it('the two tables are one, and each sentence leaves its row on both sides alike, first, last or between two others', async () => {
    const [t] = await w.q('select public._reader_rival_notes() as notes, public._reader_holder_houses() as houses');
    expect(t).toEqual({ notes: clone(RIVAL_NOTES), houses: clone(HOLDERS_HOUSES) });
    for (const [kind, notes] of Object.entries(RIVAL_NOTES)) {
      const lines = notes.map(spoken);
      lines.forEach((line, i) => expect(new RegExp(`^${notes[i]}$`).test(line), `positive control: ${line}`).toBe(true));
      const [faction, category] = KINDS[kind];
      const rows = lines.flatMap((l) => [`Before it. ${l} After it.`, `${l} After it.`, `Before it. ${l}`, l]);
      const town = (hidden) => ({ name: 'Quill Ford', tier: 'town', powerStructure: { factions: [...rows.map((desc, i) => ({ faction: `Power ${i}`, category: 'other', desc })), { faction, category, desc: 'x', ...(hidden ? { hidden: true } : {}) }] } });
      const now = await server(town(true));
      expect(now, kind).toEqual(page(town(true)));
      expect(now.powerStructure.factions.slice(0, -1).map((f) => f.desc), kind).toEqual(lines.flatMap(() => ['Before it. After it.', 'After it.', 'Before it.', '']));
      expect(await server(town(false)), kind).toEqual(town(false));
    }
  });

  it('on every road: a hidden power in the seat or beside it is told by no row and no house; the whole share tells it', async () => {
    const seated = (holder, category, kind, house) => ({ name: 'Quill Ford', tier: 'town', population: 900,
      institutions: [{ name: house, catalogId: house.toLowerCase().replace(/[^a-z]+/g, '_'), category: 'government' }, { name: 'The Old Chambers', catalogId: 'merchant_oligarchy', category: 'government' }, { name: 'Tallow Hall', catalogId: 'warehouse', category: 'economy' }].filter((h) => kind === 'merchant' || h.name !== 'The Old Chambers'),
      availableServices: { legal: [{ name: 'A hearing', institution: house }, { name: 'A bed', institution: 'Tallow Hall' }] },
      economicState: { compound: { inst: { names: [house, 'Tallow Hall'] } }, safetyProfile: { compound: { inst: { names: [house, 'Tallow Hall'] } } } },
      npcs: [{ id: 'n1', name: 'Ana', role: 'Clerk', category: 'economy', institution: { kind: 'house', key: house, family: house, title: 'Clerk', veiled: false }, memberships: [] }],
      powerStructure: { governingName: holder, government: 'Holder Council', stability: 'Stable', conflicts: [], factionRelationships: [],
        seat: { v: 1, from: 'born', kind, sex: null, way: 'office', box: `${kind}.town.office`, name: 'Holder Council', title: 'Holder', desc: 'Holder words', modifier: null, modifiers: [], verdicts: null, officePart: 0, crisis: null, standing: null, folk: FOLK, why: null, vacant: false },
        factions: [{ faction: holder, power: 40, category, isGoverning: true, hidden: true, desc: 'Holder words' }, { faction: 'Religion', power: 30, category: 'religious', desc: "Own words. The arcane orders are present but operate in the clergy's shadow. Questions of what is sanctioned magic and what is heresy remain deliberately unresolved." },
          { faction: 'Mages', power: 10, category: 'magic', hidden: true, desc: 'x' }, { faction: 'The Red Smiths', power: 20, category: 'military', desc: `Own words. ${spoken(RIVAL_NOTES[{ merchant: 'merchant', artisans: 'craft', noble: 'nobility' }[kind]][0])}` }] } });
    for (const [holder, category, kind, house] of [['Merchants', 'economy', 'merchant', 'Merchant oligarchy'], ['Artisans', 'economy', 'artisans', 'Guild governance'], ['Nobility', 'noble', 'noble', "Lord's appointee"]]) {
      const town = seated(holder, category, kind, house);
      expect(await server(town), holder).toEqual(page(town));
      await w.share(town);
      const hidden = [house, 'The Old Chambers', 'arcane orders', 'sanctioned magic', town.powerStructure.factions[3].desc.slice('Own words. '.length)];
      const all = await w.served([]);
      for (const road of ROADS) {
        for (const t of hidden) expect(says(all[road], t), `${road} ${holder}: ${t}`).toBe(false);
        const r = all[road].data ?? all[road].dossier ?? all[road].settlement;
        expect(r.powerStructure.factions.map((f) => f.desc).filter((d) => d === 'Own words.').length, road).toBe(2);
        expect(r.institutions.map((h) => h.name), road).toEqual(['Tallow Hall']);
      }
      await w.q('update public.settlements set gallery_share_dm = true where id = $1', [T]);
      const whole = await w.served([]);
      for (const road of WHOLE) expect(says(whole[road], house) && says(whole[road], 'arcane orders'), `the whole share: ${road} ${holder}`).toBe(true);
      for (const road of ROADS.filter((x) => !WHOLE.includes(x))) expect(says(whole[road], house) || says(whole[road], 'arcane orders'), `${road} ${holder}`).toBe(false);
    }
  });

  it('the reader\'s face: the ruler keeps a role and a seat, and the face is whole on every road', async () => {
    const person = (id, name, house, rank, title) => ({ id, name, role: title, title, category: 'government', institution: { kind: 'house', key: house, family: house, title, veiled: false }, memberships: [{ power: 'Nobility', rank, veiled: false }] });
    const cases = [];
    for (const [house, title, grid] of [["Lord's appointee", "the lord's appointee", true], ["Lord's steward", "the lord's steward", false], ['Royal seat', 'the monarch', true]]) for (const _seed of ['quill', undefined]) {
      const slug = house.toLowerCase().replace(/[^a-z]+/g, '_');
      const town = { name: 'Quill Ford', tier: 'town', population: 900, ...(_seed ? { _seed } : {}), ...(grid ? { _seatLawVersion: 3 } : {}),
        institutions: [{ name: house, catalogId: slug, category: 'government' }, { name: 'The High Chair', catalogId: slug, category: 'government' }, { name: 'Tallow Hall', catalogId: 'warehouse', category: 'economy' }],
        availableServices: { legal: [{ name: 'A hearing', institution: house }] },
        economicState: { compound: { inst: { names: [house.toLowerCase(), 'the high chair', 'tallow hall'] } }, safetyProfile: { compound: { inst: { names: [house.toLowerCase(), 'tallow hall'] } } } },
        spatialLayout: { quarters: [{ name: 'Old Quarter', landmarks: [house, 'Common well'] }] },
        npcs: [person(`npc_${slug}`, 'Ana', house, 1, title), person(`npc_${slug}_2`, 'Bo', house, 2, 'the clerk'), person('npc_the_high_chair', 'Cy', 'The High Chair', 3, 'the usher')],
        relationships: [{ id: `tie_npc_${slug}`, from: `npc_${slug}`, to: `npc_${slug}_2`, npc1Name: 'Ana', npc2Name: 'Bo', type: 'rivals', description: 'They share a desk.' }],
        powerStructure: { governingName: 'Nobility', government: 'Holder Council', stability: 'Stable', conflicts: [], factionRelationships: [],
          seat: { v: 1, from: 'born', kind: 'noble', sex: null, way: 'office', box: 'noble.town.office', name: 'Holder Council', title: 'Holder', desc: 'Holder words', modifier: null, modifiers: [], verdicts: null, officePart: 0, crisis: null, standing: null, folk: FOLK, why: null, vacant: false },
          factions: [{ faction: 'Nobility', power: 40, category: 'noble', isGoverning: true, hidden: true, desc: 'Holder words' }, { faction: 'Religion', power: 30, category: 'religious', desc: 'Own words.' }] } };
      const onServer = await server(town);
      await w.share(town);
      const all = await w.served([]);
      await w.q('update public.settlements set gallery_share_dm = true where id = $1', [T]);
      cases.push({ house, slug, _seed, town, onServer, all, whole: await w.served([]) });
    }
    const failures = collectSeedFailures(cases, ({ house, slug, _seed, town, onServer, all, whole }) => {
      expect(onServer, house).toEqual(page(town));
      for (const road of ROADS) {
        const at = `${road} ${house} ${_seed ?? 'no seed'}`;
        const r = all[road].data ?? all[road].dossier ?? all[road].settlement;
        const text = JSON.stringify(all[road]).toLowerCase();
        for (const t of [house.toLowerCase(), slug, 'high chair', 'high_chair']) expect(text.includes(t), `${at}: ${t}`).toBe(false);
        const ruler = r.npcs.find((c) => c.name === 'Ana');
        expect([!!ruler.role, !!ruler.title, ruler.institution?.kind, ruler.institution?.veiled, ruler.memberships?.[0]?.rank], at).toEqual([true, true, 'power', false, 1]);
        expect(r.npcs.filter((c) => c.name !== 'Ana').map((c) => [c.role, c.title, c.institution, c.memberships]), at).toEqual([[undefined, undefined, undefined, undefined], [undefined, undefined, undefined, undefined]]);
        expect(new Set(r.npcs.map((c) => c.id)).size, at).toBe(3);
        expect(r.spatialLayout.quarters[0].landmarks, at).toEqual(['Common well']);
      }
      expect(says(whole.listed, house), 'positive control: the whole share').toBe(true);
    });
    expectNoSeedFailures(failures, 'the ruler keeps a role and a seat, and the face is whole on every road');
  });

  it('the reader\'s face: each base power in turn, by each of its names, with every bloc of its kind beside it', async () => {
    const LEANS = { merchant: 'merchant', craft: 'craft', religion: 'religious', arcane: 'arcane', military: 'military', crime: 'criminal', nobility: 'noble' };
    for (const [kind, names] of Object.entries(BASE_NAMES)) {
      const blocs = BLOCS.filter((b) => b.of === LEANS[kind]).flatMap((b) => [b.was, ...(b.name ? [b.name] : [])]);
      expect(blocs.length, `positive control: ${kind}`).toBeGreaterThan(2);
      const category = KINDS[kind][1];
      const lines = RIVAL_NOTES[kind].map(spoken);
      const town = (rows) => ({ name: 'Quill Ford', tier: 'town', powerStructure: { factions: [...lines.map((l, i) => ({ faction: `Power ${i}`, category: 'other', desc: `Own words. ${l}` })), ...rows] } });
      const said = (t) => t.powerStructure.factions.slice(0, lines.length).map((f) => f.desc);
      for (const name of names) for (const called of [name, name.toUpperCase(), `The ${name}`].filter((n) => !blocs.some((b) => b.toLowerCase() === n.toLowerCase()))) {
        const base = { faction: called, category, desc: 'x' };
        const hid = town([{ ...base, hidden: true }, ...blocs.map((faction) => ({ faction, category, desc: 'x' }))]);
        const now = await server(hid);
        expect(now, called).toEqual(page(hid));
        expect(said(now), called).toEqual(lines.map(() => 'Own words.'));
        const seen = town([base, { faction: 'The Hidden Few', category, desc: 'x', hidden: true }]);
        expect(await server(seen), called).toEqual(page(seen));
        expect(said(await server(seen)), `${called} is shown`).toEqual(said(seen));
      }
    }
  });
});
