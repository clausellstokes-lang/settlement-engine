/**
 * tests/security/hiddenPowersUnsaid.pglite.test.js: migration 260 on the whole chain, beside its twin on the page (domain/seat/readerFace.js).
 * A POWER ITS MAKER HIDES IS SPOKEN OF BY NO OTHER POWER'S LINE, and the house its own kind of government sits in leaves with it, on every
 * road a reader takes; every other sentence stands, and the whole share is the maker's own opening of everything.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { PGLITE_BOOT_TIMEOUT_MS, T } from './makersOwnWordsBench.js';
import { newBench, ROADS, WHOLE, says } from './newWordsBench.js';
import { readerFaceOf, readerSeat, RIVAL_NOTES, HOLDERS_HOUSES } from '../../src/domain/seat/readerFace.js';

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
});
