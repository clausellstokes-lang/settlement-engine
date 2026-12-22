/**
 * tests/security/newWordsEveryRoad.pglite.test.js: migration 259 on the whole chain. EVERY TEXT OF THE ONE TABLE REACHES READERS IN THE
 * MAKER'S WORDS, on every road a settlement is served by, a shared map's settlements among them; it is held back as the forged words are;
 * and where the maker took a text out, or their words cannot be laid, no road sends the forged words.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { PGLITE_BOOT_TIMEOUT_MS, T } from './makersOwnWordsBench.js';
import { openOwnWords } from '../../src/domain/editKit/ownWords.js';
import { newBench, TOWN, ROWS, ROADS, WHOLE, entry, words, says, cardOf, mark, QUARREL, FAIR, DUES } from './newWordsBench.js';

const KEYS = Object.keys(ROWS);
const FOLK = { way: 'office', box: 'folk.town.office', name: 'Town Mayor', title: 'Mayor', desc: 'The townsfolk choose a mayor.', modifier: null, modifiers: [], verdicts: { ruler: 'civic', body: false, office: null, form: {} } };
const recordOf = (v) => v?.data ?? v?.dossier ?? v?.settlement;
const plain = (v) => openOwnWords(recordOf(v)).settlement;

describe('every text of the table on every road', () => {
  let w;
  beforeAll(async () => { w = await newBench(); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeEach(() => w.share());

  /** Whether a road sends a text at all, by what it sends of the forged settlement. */
  const sent = (before, road) => KEYS.filter((k) => says(before[road], ROWS[k].forged));

  it('reworded, each text is sent in the maker\'s words wherever the forged were sent, and no forged word of it stands anywhere', async () => {
    for (const dm of [false, true]) {
      await w.q('update public.settlements set gallery_share_dm = $2 where id = $1', [T, dm]);
      const before = await w.served([]);
      for (const road of ROADS) {
        const want = KEYS.filter((k) => (!ROWS[k].hook && !ROWS[k].crime) || (dm && WHOLE.includes(road) && ROWS[k].hook));
        if (!dm) expect(sent(before, road), `positive control: ${road}`).toEqual(want);
      }
      expect(sent(before, 'map').length).toBeGreaterThan(12);
      const all = await w.served(KEYS.map((k) => entry(k)));
      for (const road of ROADS) for (const k of KEYS) {
        expect(says(all[road], ROWS[k].forged), `${road} ${k}, whole share ${dm}: the forged words`).toBe(false);
        expect(says(all[road], words(k)), `${road} ${k}, whole share ${dm}: the maker's words`).toBe(says(before[road], ROWS[k].forged));
      }
      for (const road of ['tiles', 'summaries']) expect(says(all[road], 'FORGED') || says(all[road], 'WRITTEN'), road).toBe(false);
      for (const road of ROADS) expect(says(all[road], 'own_words') || says(all[road], 'dossier_edits') || says(all[road], '$mark'), road).toBe(false);
    }
  });

  it('each text alone, reworded and taken out: its own place moves, the lines that repeat it leave, and every other text stands', async () => {
    const before = await w.served([]);
    for (const k of KEYS.filter((x) => !ROWS[x].hook && !ROWS[x].crime)) {
      for (const html of [`<p>${words(k)}</p>`, '']) {
        const all = await w.served([entry(k, html)]);
        for (const road of ROADS) {
          const at = `${road} ${k} ${html ? 'reworded' : 'taken out'}`;
          expect(says(all[road], ROWS[k].forged), at).toBe(false);
          expect(says(all[road], words(k)), at).toBe(html !== '');
          for (const o of KEYS) if (o !== k) expect(says(all[road], ROWS[o].forged), `${at}: ${o}`).toBe(says(before[road], ROWS[o].forged));
        }
      }
    }
  }, 120_000);

  it('the lines that repeat a text go with it; what stands beside them stays', async () => {
    const all = await w.served(['tie', 'recent', 'guard', 'order', 'dues', 'issue'].map((k) => entry(k)));
    for (const road of ROADS) {
      const r = recordOf(all[road]);
      expect(r.prominentRelationship, road).toEqual({ npc1: 'Ana', npc2: 'Bo' });
      if (r.publicProse) expect(r.publicProse.blocks, road).toEqual({ 'defense:posture': { posture: { beside: 'STAMPED POSTURE' } }, 'defense:state': { publicOrder: { beside: 'STAMPED ORDER' } }, 'power:desk': TOWN.publicProse.blocks['power:desk'] });
      expect(r.economicViability.issues, road).toEqual([{}]);
      for (const c of [r.conflicts[0], r.powerStructure.conflicts[0]]) {
        expect('desc' in c, road).toBe(false);
        expect([c.id, c.parties, c.stakes], road).toEqual([cardOf('conflict', QUARREL).slice('card:conflict:'.length), QUARREL.parties, QUARREL.stakes]);
      }
    }
    // a line the maker wrote by adding to the forged one is theirs, whole
    const longer = await w.served([entry('recent', '<p>FORGED RECENT CONFLICT and more of it</p>'), entry('pressure')]);
    for (const road of ROADS) expect(says(recordOf(longer[road]).powerStructure.recentConflict, 'FORGED RECENT CONFLICT and more of it'), road).toBe(true);
  });

  it('a renamed event\'s row of the timeline is told by the maker\'s name, at the id its forged name gave it', async () => {
    const all = await w.served([{ part: ROWS.fair.part, field: ['name'], html: 'The Midsummer Fair' }]);
    for (const road of ROADS) {
      expect(recordOf(all[road]).history.eventsTimeline, road).toEqual([{ id: ROWS.fair.part.slice('card:event:'.length), year: 3, name: 'The Midsummer Fair' }]);
      expect(says(all[road], 'The Fair'), road).toBe(false);
    }
  });

  it('a line of hooks one tension and one event both hold: written anew at one, it is told so at both; taken out at one, it leaves both; where the maker wrote at both, each keeps its own', async () => {
    await w.q('update public.settlements set gallery_share_dm = true where id = $1', [T]);
    const hooksOf = (v) => { const h = plain(v).history; return [h.historicalEvents[0].plotHooks, h.currentTensions[0].plotHooks]; };
    const other = { part: ROWS.fair.part, field: ['plotHooks', 1], html: 'WRITTEN AT THE FAIR' };
    const [fair, dues] = [FAIR.plotHooks[0], DUES.plotHooks[1]];
    const mine = words('sharedHook');
    for (const [list, want] of [[[entry('sharedHook')], [[fair, mine], [mine, dues]]], [[entry('sharedHook'), other], [[fair, 'WRITTEN AT THE FAIR'], [mine, dues]]], [[other, entry('sharedHook')], [[fair, 'WRITTEN AT THE FAIR'], [mine, dues]]]]) {
      const all = await w.served(list);
      for (const road of WHOLE) expect(hooksOf(all[road]), road).toEqual(want);
    }
    const gone = await w.served([entry('sharedHook', '')]);
    for (const road of WHOLE) expect(says(gone[road], ROWS.sharedHook.forged), road).toBe(false);
    expect(hooksOf(gone.import)).toEqual([[fair], [dues]]);
  });

  it('the same line at crossed places of two tensions is found at each, by its own place', async () => {
    await w.q('update public.settlements set gallery_share_dm = true where id = $1', [T]);
    const town = structuredClone(TOWN);
    const other = { name: 'Mill rights', description: 'FORGED MILL DESCRIPTION', plotHooks: ['FORGED SHARED HOOK LINE'] };
    town.history.currentTensions = [{ ...DUES, plotHooks: ['FORGED DUES HOOK LINE', 'FORGED SHARED HOOK LINE'] }, other];
    town.history.historicalEvents[0].plotHooks = [];
    await w.data(town);
    const all = await w.served([{ part: cardOf('tension', other), field: ['plotHooks', 0], html: words('sharedHook') }]);
    for (const road of WHOLE) {
      expect(says(all[road], 'FORGED SHARED HOOK LINE'), road).toBe(false);
      expect(plain(all[road]).history.currentTensions.map((t) => t.plotHooks), road).toEqual([['FORGED DUES HOOK LINE', words('sharedHook')], [words('sharedHook')]]);
    }
  });

  it('a text that is no more than a name takes no name out of the record, reworded or closed', async () => {
    const town = structuredClone(TOWN);
    town.history.founding.foundedBy = 'Merchant League';
    await w.data(town);
    const before = await w.served([]);
    const reworded = await w.served([{ part: ROWS.reason.part, field: ['foundedBy'], html: 'WRITTEN FOUNDERS END' }]);
    const closed = await w.served([], { hide: [ROWS.reason.eye] });
    for (const road of ROADS) for (const v of [reworded[road], closed[road]]) {
      const [was, now] = [recordOf(before[road]).powerStructure, recordOf(v).powerStructure];
      expect([now.factions, now.factionRelationships, now.conflicts], road).toEqual([was.factions, was.factionRelationships, was.conflicts]);
      expect(says(recordOf(v).history.founding, 'Merchant League'), road).toBe(false);
    }
  });

  it('a power that keeps its description under an older key too is told in the maker\'s words at both', async () => {
    const town = structuredClone(TOWN);
    town.powerStructure.factions[0].description = 'FORGED OLDER DESCRIPTION';
    await w.data(town);
    const all = await w.served([entry('league')]);
    const out = await w.served([entry('league', '')]);
    for (const road of ROADS) {
      expect(says(plain(all[road]).powerStructure.factions.find((f) => f.faction === 'Merchant League').description, words('league')), road).toBe(true);
      for (const v of [all[road], out[road]]) expect(says(v, 'FORGED OLDER DESCRIPTION') || says(v, ROWS.league.forged), road).toBe(false);
    }
  });

  it('a card closed at the press or after it takes its words with it, on every road at once', async () => {
    const list = KEYS.map((k) => entry(k));
    for (const part of [ROWS.league.part, ROWS.issue.part, ROWS.fair.part, ROWS.dues.part, ROWS.tie.part]) {
      const mine = KEYS.filter((k) => ROWS[k].part === part);
      const closed = await w.served(list, { hide: [part] });
      const open = await w.served(list);
      expect(mine.some((k) => says(open.listed, words(k))), `positive control: ${part}`).toBe(true);
      await w.eye(part, true);
      const after = await w.read();
      for (const all of [closed, after]) for (const road of ROADS) for (const k of mine) expect(says(all[road], words(k)) || says(all[road], ROWS[k].forged), `${road} ${k}`).toBe(false);
      await w.eye(part, false);
    }
  }, 120_000);

  it('a hidden power\'s name in the maker\'s words is told as in forged prose, on each shape of text; words that name it only to the eye are withheld', async () => {
    for (const k of ['recent', 'issue', 'powers', 'league', 'tax']) {
      const masked = await w.served([entry(k, `${words(k)} by the Raven Court.`)]);
      const held = await w.served([entry(k, `${words(k)} by the Ra<b>ven</b> Court.`)]);
      for (const road of ROADS) {
        expect(says(masked[road], `${words(k)} by the an unseen interest.`), `${road} ${k}`).toBe(true);
        expect(JSON.stringify(masked[road]), road).not.toMatch(/raven.?court/i); // anchored: the same road's copy is found to say its words on the line above
        for (const t of [words(k), ROWS[k].forged]) expect(says(held[road], t), `${road} ${k}: withheld`).toBe(false);
      }
    }
    // the hidden power's own description stays off, in the maker's words as in the forged
    const court = await w.served([{ part: cardOf('faction', { faction: 'Raven Court' }), field: ['desc'], html: 'WRITTEN COURT END' }]);
    for (const road of ROADS) expect(says(court[road], 'WRITTEN COURT END') || says(court[road], 'FORGED COURT DESCRIPTION'), road).toBe(false);
    // and a hook that stands alone in its list, on the whole share, whose page is given every name
    await w.q('update public.settlements set gallery_share_dm = true where id = $1', [T]);
    const whole = await w.served([entry('defence', `${words('defence')} by the Raven Court.`)]);
    for (const road of WHOLE) expect(says(whole[road], `${words('defence')} by the Raven Court.`), road).toBe(true);
    for (const road of ['players', 'previewLink', 'map']) expect(says(whole[road], words('defence')), road).toBe(false);
  });

  it('two things that answer to one address: neither is sent in the maker\'s words, and neither in the forged words these stand for', async () => {
    const twin = structuredClone(TOWN);
    twin.economicState.incomeSources.push({ source: 'Market Taxes', percentage: 5, desc: 'FORGED TWIN TAX' });
    twin.powerStructure.factionRelationships.push({ ...TOWN.powerStructure.factionRelationships[0], narrative: 'FORGED TWIN NARRATIVE' });
    twin.history.currentTensions.push({ ...DUES, description: 'FORGED TWIN DUES', plotHooks: [] });
    const list = ['tax', 'powers', 'dues'].map((k) => entry(k));
    await w.edits(list);
    await w.data(twin);
    const all = await w.served(list);
    for (const road of ROADS) {
      for (const t of ['tax', 'powers', 'dues'].flatMap((k) => [words(k), ROWS[k].forged]).concat(['FORGED TWIN TAX', 'FORGED TWIN NARRATIVE', 'FORGED TWIN DUES'])) expect(says(all[road], t), `${road}: ${t}`).toBe(false);
      expect(says(all[road], 'FORGED TOLL DESCRIPTION') && says(all[road], 'FORGED OTHER NARRATIVE'), `positive control: ${road}`).toBe(true);
      expect(recordOf(all[road]).economicState.incomeSources.length, road).toBe(3);
    }
  });

  it('a thing that has left the record leaves its words behind, and nothing else moves', async () => {
    const list = ['issue', 'league', 'powers', 'tax'].map((k) => entry(k));
    await w.edits(list);
    const less = structuredClone(TOWN);
    less.conflicts = []; less.powerStructure.conflicts = []; less.powerStructure.factions.shift(); less.powerStructure.factionRelationships.shift(); less.economicState.incomeSources.shift();
    await w.data(less);
    const all = await w.served(list);
    for (const road of ROADS) {
      for (const k of ['issue', 'league', 'powers', 'tax']) expect(says(all[road], words(k)), `${road} ${k}`).toBe(false);
      expect(says(all[road], 'FORGED UNION DESCRIPTION') && says(all[road], 'FORGED TOLL DESCRIPTION'), road).toBe(true);
    }
  });

  it('the words written for the power in the seat stand on no other\'s row: where the face tells the folk in its place, they are sent by no road but the whole share', async () => {
    for (const [holder, category, hidden] of [['The Red Hand', 'economy', true], ["Thieves' Guild", 'criminal', false]]) {
      const town = structuredClone(TOWN);
      Object.assign(town.powerStructure, { governingName: holder, government: 'Red Council', stability: 'Stable',
        seat: { v: 1, from: 'born', kind: 'merchant', sex: null, way: 'office', box: 'merchant.town.office', name: 'Red Council', title: 'Red Speaker', desc: 'They choose a speaker.', modifier: null, modifiers: [],
          verdicts: null, officePart: 0, crisis: null, standing: null, folk: FOLK, why: { seat: 'strongest', way: [] }, vacant: false, captureState: null } });
      town.powerStructure.factions.unshift({ faction: holder, power: 45, category, ...(hidden ? { hidden } : {}), isGoverning: true, desc: 'FORGED HOLDER DESCRIPTION' });
      await w.share(town);
      const list = [{ part: cardOf('faction', { faction: holder }), field: ['desc'], html: 'WRITTEN HOLDER END' }, entry('league')];
      const all = await w.served(list);
      for (const road of ROADS) {
        expect(says(all[road], 'WRITTEN HOLDER END') || says(all[road], 'FORGED HOLDER DESCRIPTION'), `${road} ${holder}`).toBe(false);
        expect(says(all[road], words('league')), `positive control: ${road}`).toBe(true);
      }
      await w.q('update public.settlements set gallery_share_dm = true where id = $1', [T]);
      const forged = await w.served([]);
      const whole = await w.served(list);
      for (const road of ROADS) expect(says(whole[road], 'WRITTEN HOLDER END'), `the whole share: ${road} ${holder}`).toBe(says(forged[road], 'FORGED HOLDER DESCRIPTION'));
      expect(says(whole.listed, 'WRITTEN HOLDER END'), 'positive control').toBe(hidden);
    }
  });

  it('a settlement told in the reader\'s face keeps the words written for a tie its seat stands in', async () => {
    const seated = structuredClone(TOWN);
    Object.assign(seated.powerStructure, { governingName: 'The Red Hand', government: 'Red Council', stability: 'Stable',
      seat: { v: 1, from: 'born', kind: 'merchant', sex: null, way: 'office', box: 'merchant.town.office', name: 'Red Council', title: 'Red Speaker', desc: 'They choose a speaker.', modifier: null, modifiers: [],
        verdicts: null, officePart: 0, crisis: null, standing: null, folk: FOLK, why: { seat: 'strongest', way: [] }, vacant: false, captureState: null } });
    seated.powerStructure.factions.unshift({ faction: 'The Red Hand', power: 45, category: 'economy', hidden: true, isGoverning: true, desc: 'They hold the seat.' });
    seated.powerStructure.factionRelationships.unshift({ pair: ['The Red Hand', 'Dock Union'], type: 'tense', narrative: 'FORGED SEAT NARRATIVE' });
    await w.data(seated);
    const part = `item:powerStructure.factionRelationships:${mark('The Red Hand|Dock Union')}`;
    const before = await w.served([]);
    const all = await w.served([{ part, field: ['narrative'], html: 'WRITTEN SEAT END' }, entry('powers')]);
    for (const road of ROADS) {
      expect(says(before[road], 'FORGED SEAT NARRATIVE'), `positive control: ${road}`).toBe(true);
      expect(says(all[road], 'WRITTEN SEAT END') && says(all[road], words('powers')), road).toBe(true);
      expect(says(all[road], 'FORGED SEAT NARRATIVE') || says(all[road], 'Red Hand') || says(all[road], '$mark'), road).toBe(false);
    }
  });

  it('the write takes every address of the table and refuses every other; a part whose thing is gone is kept', async () => {
    for (const k of KEYS) expect(Array.isArray(await w.save(ROWS[k].part, [{ field: ROWS[k].field, html: 'x' }])), k).toBe(true);
    await w.edits([]);
    for (const part of ['part:notes', 'part:history.siegeNarrative', 'part:power', 'item:history.notes:0a1b2c3d', 'item:npcs:0a1b2c3d', 'item:economicState.incomeSources', 'card:event', 'part:item:economicState.incomeSources']) {
      expect(await w.save(part, [{ field: ['desc'], html: 'x' }]), part).toMatch(/names (no part|a part that cannot be edited)/);
    }
    expect(await w.save(ROWS.tax.part, [{ field: ['source'], html: 'x' }])).toMatch(/holds no words/);
    expect(await w.save(ROWS.defence.part, [{ field: ['hook'], html: 'x' }])).toMatch(/holds no words/);
    for (const part of [cardOf('event', { name: 'No such day' }), `item:economicState.incomeSources:${mark('No such source')}`]) expect(Array.isArray(await w.save(part, [{ field: ['desc'], html: 'KEPT' }])), part).toBe(true);
    // an entry the row holds from before is not judged again
    await w.db.exec('alter table public.settlements disable trigger trg_dossier_edits_check');
    await w.edits([{ part: 'part:notes', field: ['notes'], html: 'OLD' }]);
    await w.db.exec('alter table public.settlements enable trigger trg_dossier_edits_check');
    expect(await w.save('part:history.founding', [{ field: ['reason'], html: 'x' }])).toHaveLength(2);
    expect(FAIR.name).toBe('The Fair');
  });
});
