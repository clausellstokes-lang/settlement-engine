/**
 * tests/security/hiddenPowersUnsaid.pglite.test.js: migration 260 on the whole chain, beside its twin on the page (domain/seat/readerFace.js).
 * A POWER ITS MAKER HIDES IS SPOKEN OF BY NO OTHER POWER'S LINE, and the house its own kind of government sits in leaves with it, on every
 * road a reader takes; every other sentence stands, and the whole share is the maker's own opening of everything. And (2026-12-23) what the town's
 * notes and its history say by a power's share follows the powers the page shows (domain/seat/crisisMovesUnsaid.js; migration 254).
 * And (2026-12-24) neither do the prices and the wants a settlement stores by house (migration 264).
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { PGLITE_BOOT_TIMEOUT_MS, T } from './makersOwnWordsBench.js';
import { newBench, ROADS, WHOLE, says } from './newWordsBench.js';
import { BLOCS } from '../../src/data/blocNames.js';
import { readerFaceOf, readerSeat, BASE_NAMES, RIVAL_NOTES, HOLDERS_HOUSES } from '../../src/domain/seat/readerFace.js';
import { closedNotesCut } from '../../src/domain/seat/crisisMovesUnsaid.js';
import { pricedHousesHere } from '../../src/domain/seat/pricedHousesHere.js';
import { DERIVED_OFFERS } from '../../src/data/townOffers.js';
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
  const server = async (s, held = null) => (await w.q('select public._reader_face_record($1::jsonb, $2::jsonb) as j', [JSON.stringify(s), held && JSON.stringify(held)]))[0].j;
  const page = (s, held = null) => { const f = readerFaceOf(s, held); const ps = f.powerStructure; return clone(ps.seat ? { ...f, powerStructure: { ...ps, seat: readerSeat(ps.seat, ps.factions, ps.governingName) } } : f); };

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
      institutions: [{ name: "Thieves' guild (powerful)", catalogId: 'thieves_guild_powerful', category: 'criminal' }, { name: house, catalogId: house.toLowerCase().replace(/[^a-z]+/g, '_'), category: 'government' }, { name: 'The Old Chambers', catalogId: 'merchant_oligarchy', category: 'government' }, { name: 'Tallow Hall', catalogId: 'warehouse', category: 'economy' }].filter((h) => kind === 'merchant' || h.name !== 'The Old Chambers'),
      availableServices: { legal: [{ name: 'A hearing', institution: house }, { name: 'A bed', institution: 'Tallow Hall' }] },
      economicState: { offerSteps: [house, "Thieves' guild (powerful)", 'Tallow Hall'].map((institution) => ({ name: 'A task', institution, step: 'double' })),
        supplyMarks: [house, "Thieves' guild (powerful)", 'Tallow Hall'].map((h) => ({ house: h, state: 'short', wares: ['paper'] })), compound: { inst: { names: [house, 'Tallow Hall'] } }, safetyProfile: { compound: { inst: { names: [house, 'Tallow Hall'] } } } },
      npcs: [{ id: 'n1', name: 'Ana', role: 'Clerk', category: 'economy', institution: { kind: 'house', key: house, family: house, title: 'Clerk', veiled: false }, memberships: [] }],
      powerStructure: { governingName: holder, government: 'Holder Council', stability: 'Stable', conflicts: [], factionRelationships: [],
        seat: { v: 1, from: 'born', kind, sex: null, way: 'office', box: `${kind}.town.office`, name: 'Holder Council', title: 'Holder', desc: 'Holder words', modifier: null, modifiers: [], verdicts: null, officePart: 0, crisis: null, standing: null, folk: FOLK, why: null, vacant: false },
        factions: [{ faction: holder, power: 40, category, isGoverning: true, hidden: true, desc: 'Holder words' }, { faction: 'Religion', power: 30, category: 'religious', desc: "Own words. The arcane orders are present but operate in the clergy's shadow. Questions of what is sanctioned magic and what is heresy remain deliberately unresolved." },
          { faction: 'Mages', power: 10, category: 'magic', hidden: true, desc: 'x' }, { faction: 'The Red Smiths', power: 20, category: 'military', desc: `Own words. ${spoken(RIVAL_NOTES[{ merchant: 'merchant', artisans: 'craft', noble: 'nobility' }[kind]][0])}` }] } });
    for (const [holder, category, kind, house] of [['Merchants', 'economy', 'merchant', 'Merchant oligarchy'], ['Artisans', 'economy', 'artisans', 'Guild governance'], ['Nobility', 'noble', 'noble', "Lord's appointee"]]) {
      const town = seated(holder, category, kind, house);
      expect(await server(town), holder).toEqual(page(town));
      await w.share(town);
      const hidden = [house, "Thieves' guild", 'The Old Chambers', 'arcane orders', 'sanctioned magic', town.powerStructure.factions[3].desc.slice('Own words. '.length)];
      const all = await w.served([]);
      for (const road of ROADS) {
        for (const t of hidden) expect(says(all[road], t), `${road} ${holder}: ${t}`).toBe(false);
        const r = all[road].data ?? all[road].dossier ?? all[road].settlement;
        expect(r.powerStructure.factions.map((f) => f.desc).filter((d) => d === 'Own words.').length, road).toBe(2);
        expect(r.institutions.map((h) => h.name), road).toEqual(['Tallow Hall']);
        // 264: what a house's services cost and what it lacks is told of the houses the copy lists
        expect([r.economicState.offerSteps.map((o) => o.institution), r.economicState.supplyMarks], road).toEqual([['Tallow Hall'], [{ house: 'Tallow Hall', state: 'short', wares: ['paper'] }]]);
      }
      await w.q('update public.settlements set gallery_share_dm = true where id = $1', [T]);
      const whole = await w.served([]);
      for (const road of WHOLE) expect(says(whole[road], house) && says(whole[road], 'arcane orders'), `the whole share: ${road} ${holder}`).toBe(true);
      for (const road of ROADS.filter((x) => !WHOLE.includes(x))) expect(says(whole[road], house) || says(whole[road], 'arcane orders'), `${road} ${holder}`).toBe(false);
    }
  });

  it('264: a price stands beside a service of its house and a want beside its house, on both sides alike', async () => {
    expect(DERIVED_OFFERS.filter((o) => o.category === 'criminal').map((o) => o.name), 'the name 264 spells').toEqual(['Thief hire']);
    const offerSteps = [['Priest hire', 'Mill'], ['Thief hire', 'Mill'], ['Thief hire', 'Den'], ['Mage hire', 'Den'], ['Mage hire', 'Bare hall'], ['Mage hire', 'Nowhere']].map(([name, institution]) => ({ name, institution, step: 'double' }));
    const economicState = { offerSteps, supplyMarks: ['Mill', 'Bare hall', 'Nowhere'].map((house) => ({ house, state: 'short', wares: ['paper'] })) };
    const institutions = ['Mill', 'Den', 'Bare hall'].map((name) => ({ name }));
    const availableServices = { food: [{ name: 'Grinding', institution: 'Mill' }], criminal: [{ name: 'Burglary', institution: 'Den' }, 'x', { name: 'A row of nobody' }], legal: null };
    const cases = [{ institutions, availableServices, economicState }, { institutions, economicState }, { availableServices, economicState }, { institutions: [], availableServices, economicState },
      { institutions, availableServices, economicState: { ...economicState, offerSteps: null } }, { institutions, availableServices, economicState: { prosperity: 'Modest' } }, { institutions, availableServices }, { institutions, economicState: 'x' }];
    const got = [];
    for (const rec of cases) got.push((await w.q('select public._priced_houses_here($1::jsonb) as j', [JSON.stringify(rec)]))[0].j);
    expect(got).toEqual(cases.map((rec) => clone(pricedHousesHere(rec))));
    expect(got[0].economicState.offerSteps.map((o) => `${o.name}, ${o.institution}`)).toEqual(['Priest hire, Mill', 'Thief hire, Den', 'Mage hire, Den']);
    expect(got[0].economicState.supplyMarks.map((m) => m.house)).toEqual(['Mill', 'Bare hall']);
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

  it('what the town\'s notes and its history say by a power\'s share follows the powers the page shows, on both sides alike', async () => {
    const council = { ...FOLK, way: 'council', box: 'folk.town.council', name: 'Council of Notables', title: null, first: 'Speaker' };
    /** A town whose seat `holder` holds, beside `rows`; `more`: what else the record holds. */
    const seated = (holder, category, rows, { folk = FOLK, name = 'Holder Council', hidden = true, ...more } = {}) => ({ name: 'Quill Ford', tier: 'town', population: 900, _seatLawVersion: 3, ...more,
      powerStructure: { governingName: holder, government: name, stability: 'Stable', conflicts: [], factionRelationships: [],
        seat: { v: 1, from: 'born', kind: category, sex: null, way: folk.way, box: `${category}.town.${folk.way}`, name, title: 'Holder', desc: 'Holder words', modifier: null, modifiers: [], verdicts: null, officePart: 0, crisis: null, standing: null, vacant: false, captureState: null, why: null, folk },
        factions: [{ faction: holder, power: 40, category, isGoverning: true, desc: 'Holder words', ...(hidden ? { hidden: true } : {}) }, ...rows] } });
    const both = async (town, held = null) => {
      const told = page(town, held);
      expect(await server(town, held)).toEqual(told);
      return told;
    };
    const military = (power) => ({ faction: 'Military', category: 'military', power, desc: 'x' });
    const ring = (power) => ({ faction: 'The Dock Ring', category: 'criminal', power, desc: 'x' });

    // the notes on what the trade holds: by a power of it the page shows, on the page's own figures; every other note stands
    const note = (type, tab) => ({ type, tab, severity: 'notable', note: 'Words.' });
    const [economics, overview, faith, siege] = [note('power_economic', 'economics'), note('power_economic', 'overview'), note('power_economic', 'power'), note('stress_economic', 'economics')];
    const coherenceNotes = [economics, siege, faith, overview];
    for (const [shown, left] of [[0, [siege, faith]], [20, [siege, faith]], [21, [economics, siege, faith]], [35, [economics, siege, faith]], [36, coherenceNotes]]) {
      const holds = seated('Organized Crime', 'criminal', [...(shown ? [ring(shown)] : []), military(60 - shown)], { coherenceNotes, hidden: false });
      expect((await both(holds)).coherenceNotes, `in the seat, beside ${shown}`).toEqual(left);
      // beside the folk's own seat, hidden by its maker: the shares are the page's, taken over the powers it shows
      const beside = { ...holds, powerStructure: { governingName: 'Officials', factions: [{ faction: 'Officials', category: 'government', power: 20, isGoverning: true, desc: 'x' }, { faction: 'Organized Crime', category: 'criminal', power: 100, hidden: true, desc: 'x' }, ...(shown ? [ring(shown)] : []), military(80 - shown)] } };
      expect((await both(beside)).coherenceNotes, `beside the seat, beside ${shown}`).toEqual(left);
      const copy = { ...beside, powerStructure: { ...beside.powerStructure, factions: beside.powerStructure.factions.map(({ hidden: _h, ...f }) => f) } };
      expect((await both(copy, beside)).coherenceNotes, `an older copy, beside ${shown}`).toEqual(left);
      expect((await both(copy)).coherenceNotes, 'positive control: nothing hidden, every note stands').toEqual(coherenceNotes);
    }

    // what an old event of faith left: by the standing of the faith the page shows, with the ages the birth reads
    const SAYS = { weak: 'set up ways of doing things that have since changed: the faith has lost much of its hold here since, and the settlement now runs its affairs with little say from the clergy.',
      strong: 'set up ways of doing things that have since changed: the faith has kept its hold here ever since, and its strength today was built up over the years.',
      quarrel: 'left trouble that has never been put right: the quarrel it started between the clergy and the settlement\'s rulers has never been settled.' };
    const line = (says, years) => ({ annotation: `As of the founding survey, the Pilgrimage (${years} years ago) ${SAYS[says]} What it left behind (a shrine) is still part of the place.`, eventType: 'religious', yearsAgo: years });
    const trade = { annotation: 'As of the founding survey, the Fair (90 years ago) hit the settlement hard, and it has since recovered: the trade was rebuilt.', eventType: 'economic', yearsAgo: 90 };
    const abbey = (power) => ({ faction: 'The Abbey Temple', category: 'religious', power, desc: 'x' });
    const legacy = async (was, years, rows) => (await both(seated('Religion', 'religious', rows, { history: { legacyAnnotations: [trade, line(was, years)] } }))).history.legacyAnnotations;
    for (const was of ['strong', 'weak']) {
      for (const years of [61, 300]) {
        expect(await legacy(was, years, [military(60)]), `${was} ${years}: the page shows no faith`).toEqual([line('weak', years), trade].sort((a, b) => (was === 'weak' ? (a === trade ? -1 : 1) : 0)));
        expect(await legacy(was, years, [abbey(15), military(45)]), `${was} ${years}: a weak one`).toEqual(was === 'weak' ? [trade, line('weak', years)] : [line('weak', years), trade]);
        expect(await legacy(was, years, [abbey(30), military(30)]), `${was} ${years}: a strong one`).toEqual([trade, line('strong', years)]);
      }
      expect(await legacy(was, 120, [abbey(20), military(40)]), `${was}: neither`).toEqual([trade, line('quarrel', 120)]);
      expect(await legacy(was, 121, [abbey(20), military(40)]), `${was}: neither, and long ago`).toEqual([trade]);
    }
    expect(await legacy('quarrel', 40, [military(60)]), 'a young event keeps its line').toEqual([trade, line('quarrel', 40)]);

    // beside the seat alike, and what an old event of magic left: a strong arcane power is told only where the page shows one
    const besideSeat = (row, rows, more) => ({ name: 'Quill Ford', tier: 'town', population: 900, ...more, powerStructure: { governingName: 'Officials', stability: 'Stable', ...more.powerStructure, factions: [{ faction: 'Officials', category: 'government', power: 40, isGoverning: true, desc: 'x' }, { ...row, power: 30, hidden: true, desc: 'x' }, ...rows] } });
    const temple = { faction: 'Religion', category: 'religious' }; const mages = { faction: 'Mages', category: 'magic' };
    expect((await both(besideSeat(temple, [military(60)], { history: { legacyAnnotations: [line('strong', 90), trade] } }))).history.legacyAnnotations).toEqual([line('weak', 90), trade]);
    const magic = (says) => ({ annotation: `As of the founding survey, the Lights (90 years ago) ${says} What it left behind (a tower) is still part of the place.`, eventType: 'magical', yearsAgo: 90 });
    const strong = magic('set up ways of doing things that have since changed: the arcane houses still hold the standing in public affairs they were given then.');
    const unsettled = magic('left trouble that has never been put right: the mages and the settlement\'s rulers have never settled which of them has the say.');
    const rule = { annotation: 'As of the founding survey, the Charter (90 years ago) set up ways of doing things that have since changed: the way the settlement is ruled today was largely settled then.', eventType: 'political', yearsAgo: 90 };
    const circle = (power) => ({ faction: 'The Arcane Circle', category: 'other', power, desc: 'x' });
    for (const [rows, lines, now] of [[[military(60)], [strong, line('weak', 90)], [line('weak', 90), unsettled]], [[military(60)], [strong, trade, rule], [trade, unsettled, rule]], [[military(60)], [rule, strong], [rule, unsettled]],
      [[circle(20), military(40)], [strong, trade], [trade, unsettled]], [[circle(30), military(30)], [strong, trade], [strong, trade]]]) {
      const history = { legacyAnnotations: lines };
      expect((await both(seated('Mages', 'magic', rows, { history }))).history.legacyAnnotations, 'in the seat').toEqual(now);
      expect((await both(besideSeat(mages, rows, { history }))).history.legacyAnnotations, 'beside it').toEqual(now);
    }

    // the word on public order, and the lines that say the trade rules: beside the seat and in it
    const crimes = { faction: 'Organized Crime', category: 'criminal' };
    const ruled = (stability) => ({ powerStructure: { stability }, arrivalScene: 'It is noon. A posted notice of new duties carries a seal nobody here seems willing to name.', availableServices: { criminal: [{ name: 'A judgement', institution: '(criminal governance)' }, { name: 'A bed', institution: 'Tallow Hall' }] },
      economicState: { safetyProfile: { safetyLabel: 'Dangerous \u2014 Criminal Governance \u2014 Plague Conditions', safetyDesc: 'The criminals are the government here. They keep order.', crimeTypes: [{ type: 'Criminal governance' }, { type: 'Smuggling' }] } } });
    const BORN = ['Unstable \u2014 criminal governance', 'Unstable (pervasive organized crime)'];
    for (const word of BORN) for (const after of ['', '; monsters on the roads']) {
      const none = await both(besideSeat(crimes, [military(60)], ruled(word + after)));
      expect([none.powerStructure.stability, none.arrivalScene, none.availableServices.criminal.length, none.economicState.safetyProfile]).toEqual([`Unstable${after}`, 'It is noon. People keep their purses close and watch anyone they do not know.', 1,
        { safetyLabel: 'Dangerous \u2014 Plague Conditions', safetyDesc: 'Violence and theft are routine. Residents protect themselves through community networks or tribute paid to whoever controls their street.', crimeTypes: [{ type: 'Smuggling' }] }]);
      const another = await both(besideSeat(crimes, [ring(20), military(40)], ruled(word + after)));
      expect([another.powerStructure.stability, another.arrivalScene, another.economicState], 'another power of the trade is shown').toEqual([none.powerStructure.stability, none.arrivalScene, none.economicState]);
      const named = await both(besideSeat({ faction: 'The Dock Ring', category: 'criminal' }, [{ ...crimes, power: 20, desc: 'x' }, military(40)], ruled(word + after)));
      expect(named, 'the power of the trade the word names is shown: as born').toMatchObject(ruled(word + after));
      for (const [rows, hidden, now] of [[[military(60)], true, `Unstable${after}`], [[military(60)], false, `Unstable${after}`], [[ring(20), military(40)], true, `Unstable${after}`], [[ring(20), military(40)], false, BORN[1] + after]]) {
        const town = seated('Organized Crime', 'criminal', rows, { ...ruled(''), hidden });
        town.powerStructure.stability = word + after;
        expect((await both(town)).powerStructure.stability, `in the seat, hidden ${hidden}`).toBe(now);
      }
    }

    // the word, the safety line and the recent conflict name no hidden power, by the name it has or by one it had
    const guard = [{ faction: 'Military', category: 'military' }, { faction: 'The Iron Hand', formerNames: ['Military'], category: 'military' }, { faction: 'The Iron Hand', formerNames: [null, 7, 'Merchants', 'Military'], category: 'other' }];
    const quarrel = 'The military commanders are pushing for expanded authority over civilian courts, and the council is losing ground.';
    const lines = (stability, safetyDesc, recentConflict, pressureSentence) => ({ powerStructure: { stability, recentConflict }, pressureSentence, economicState: { safetyProfile: { safetyLabel: 'Safe', safetyDesc } } });
    const toldLines = (p) => [p.powerStructure.stability, p.economicState.safetyProfile.safetyDesc, p.powerStructure.recentConflict, p.pressureSentence];
    for (const row of guard) {
      for (const [was, now] of [['Ordered (strong military presence)', 'Ordered'], ['Ordered (strong military presence); monsters on the roads', 'Ordered; monsters on the roads'], ['Held \u2014 the military rules', 'Held'], ['Enforced Order: the MILITARY, by day; and by night', 'Enforced Order'],
        ['Tense (militarized)', 'Tense (militarized)'], ['Stable', 'Stable'], ['The military keeps it', 'The military keeps it']]) {
        expect((await both(besideSeat(row, [ring(60)], { powerStructure: { stability: was } }))).powerStructure.stability, was).toBe(now);
      }
      const shut = await both(besideSeat(row, [ring(60)], lines('Stable', 'Crime is on the rise. The military command has the streets, and is harsher for it.  The walls hold!', quarrel, quarrel)));
      expect(toldLines(shut)).toEqual(['Stable', 'Crime is on the rise. The walls hold!', null, null]);
      const others = lines('Ordered (a strong hand)', 'Crime is on the rise.  The walls hold!', 'The church wants more.', 'The bridge is out.');
      expect(toldLines(await both(besideSeat(row, [ring(60)], others))), 'a line that names no hidden power stands, byte for byte').toEqual(toldLines(others));
    }

    // with any power's card closed, no note that rests on a share
    for (const closed of [['faction:officials'], ['npc:officials'], []]) {
      const [t] = await w.q('select public._closed_cards_cut($1::jsonb, $2::text[], false) as j', [JSON.stringify({ name: 'Quill Ford', coherenceNotes }), closed]);
      const cut = clone(closedNotesCut({ coherenceNotes }, closed.map((a) => ({ address: `card:${a}`, hidden: true })))).coherenceNotes;
      expect([t.j.coherenceNotes, cut], `${closed}`).toEqual(closed[0]?.startsWith('faction:') ? [[siege, faith], [siege, faith]] : [coherenceNotes, coherenceNotes]);
    }

    // the sides of a quarrel of faith, and the way of an old seizure of power
    const history = (way) => ({ currentTensions: [{ type: 'religious_tension', factions: ['Religion', 'Reformists'] }, { type: 'old_seizure', description: `One figure took power by ${way} and held it.` }], historicalEvents: [{ type: 'political', yearsAgo: 9, description: `Through ${way}, one ruler seized control.` }] });
    expect((await both(seated('Religion', 'religious', [military(60)], { history: history('revolt') }))).history).toEqual({ ...history('revolt'), currentTensions: [{ type: 'religious_tension', factions: ['the orthodox clergy', 'Reformists'] }, history('revolt').currentTensions[1]] });
    const seizure = async (...rows) => { const h = (await both(seated('Organized Crime', 'criminal', rows, { history: history('guild coalition') }))).history; return [h.currentTensions[1], h.historicalEvents[0]].map((x) => x.description); };
    const by = (way) => [history(way).currentTensions[1].description, history(way).historicalEvents[0].description];
    expect(await seizure(military(60)), 'guilds do not lead').toEqual(by('legal manoeuvring'));
    expect(await seizure({ faction: 'Artisans', category: 'economy', power: 60, desc: 'x' }), 'guilds lead').toEqual(by('guild coalition'));

    for (const [holder, category, way, shown] of [['Merchants', 'economy', 'economic pressure', 'The Salt Merchants'], ['Military', 'military', 'armed negotiation', 'The Old Garrison'], ['Military', 'military', 'armed coercion', 'The Old Garrison']]) {
      for (const [rows, now] of [[[{ faction: 'Nobility', category: 'noble', power: 60, desc: 'x' }], 'legal manoeuvring'], [[{ faction: shown, category: 'other', power: 60, desc: 'x' }], way]]) {
        for (const town of [seated(holder, category, rows, { history: history(way) }), besideSeat({ faction: holder, category }, rows, { history: history(way) })]) {
          const h = (await both(town)).history;
          expect([h.currentTensions[1], h.historicalEvents[0]].map((x) => x.description), `${holder}: ${now}`).toEqual(by(now));
          const row = town.powerStructure.factions.find((f) => f.faction === holder);
          Object.assign(row, { faction: 'The Iron Hand', formerNames: ['Nobility', holder] });
          if (town.powerStructure.governingName === holder) town.powerStructure.governingName = 'The Iron Hand';
          const again = (await both(town)).history;
          expect([again.currentTensions[1], again.historicalEvents[0]].map((x) => x.description), `${holder} renamed: ${now}`).toEqual(by(now));
        }
      }
    }

    // the folk's title keeps the marks of its letters, and a house of the town its own name
    const ruler = { id: 'npc_seat', name: 'Ana', title: 'the holder', role: 'the holder', category: 'government', institution: { kind: 'power', key: 'Religion', title: 'the holder', veiled: true }, memberships: [{ power: 'Religion', rank: 1, share: 1, veiled: true }] };
    const marked = await both(seated('Religion', 'religious', [military(60)], { folk: { ...FOLK, title: 'Naq\u012bb' }, npcs: [ruler], pressureSentence: 'The holder keeps the gate, and the Holder the keys.' }));
    expect([marked.npcs[0].title, marked.npcs[0].role, marked.pressureSentence]).toEqual(['the naq\u012bb', 'the naq\u012bb', 'The naq\u012bb keeps the gate, and the Naq\u012bb the keys.']);
    const houses = { institutions: [{ name: 'Town council', catalogId: 'town_council', category: 'government' }], economicState: { compound: { inst: { names: ['town council'] } } }, availableServices: { legal: [{ name: 'A hearing', institution: 'Town council' }] } };
    const kept = await both(seated('Organized Crime', 'criminal', [military(60)], { folk: council, name: 'Town Council', ...houses, arrivalScene: 'The Town Council sits at noon.' }));
    expect({ institutions: kept.institutions, economicState: kept.economicState, availableServices: kept.availableServices }).toEqual(houses);
    expect([kept.powerStructure.government, kept.arrivalScene]).toEqual(['Council of Notables', 'The Council of Notables sits at noon.']);
  });
});
