/**
 * tests/security/makersOwnWords.pglite.test.js: row 1223 and migration 248, on the whole chain. READERS ARE GIVEN THE
 * MAKER'S WORDS IN PLACE OF THE FORGED WORDS, WHEREVER THE PART IS NOT HIDDEN: on every road a settlement is served by, from
 * the press on, in the served record itself and as no list; held back as the forged words are held back.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { bench, PGLITE_BOOT_TIMEOUT_MS, T, TOWN, FAIR, PARTS, SERVED, RECORD_ROADS, own, has, rec, plain, marks, timesAside } from './makersOwnWordsBench.js';
import { ownWordsText, openOwnWords, withOwnWords } from '../../src/domain/editKit/ownWords.js';

/** Every key and kind of value of a record, its words aside. */
const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, shape(v[k])])) : typeof v);
/** The roads a settlement's page reads: the maker's words come with their markup and their look. */
const PAGE_ROADS = RECORD_ROADS.filter((r) => r !== 'import');

describe("row 1223: readers are given the maker's words in place of the forged words", () => {
  let w;
  let served;
  beforeAll(async () => { w = await bench(); served = w.served; }, PGLITE_BOOT_TIMEOUT_MS);
  beforeEach(() => w.shareTown());

  it('after the press, every part that is served is served in the maker\'s words, on every road that serves the record, and nothing else moves', async () => {
    const before = await w.roads();
    for (const road of RECORD_ROADS) for (const [k, p] of Object.entries(SERVED)) expect(has(before[road], p.forged), `positive control: ${road} ${k}`).toBe(true);
    const all = await served(Object.keys(PARTS).map((k) => own(k, `<p>WRIT<b>TEN</b> ${k.toUpperCase()}</p>`)));
    for (const road of RECORD_ROADS) {
      const r = plain(all[road]);
      for (const [k, p] of Object.entries(SERVED)) {
        expect(has(all[road], p.forged), `${road} ${k}: the forged words`).toBe(false);
        expect(has(r, `WRITTEN ${k.toUpperCase()}`), `${road} ${k}: the maker's words`).toBe(true);
      }
      expect(has(r, 'WRITTEN STRAIN') || has(r, 'WRITTEN PERSON'), `${road}: the two the switch keeps back`).toBe(false);
      expect(has(all[road], 'dossier_edits') || has(all[road], 'own_words'), `${road}: no list`).toBe(false);
      expect(marks(r), `${road}: opened, no mark is left`).toBe(false);
      expect(marks(all[road]), `${road}: the mark on the page's roads alone`).toBe(road !== 'import');
      // in place, and as words: every other key and kind of value stands as it stood
      expect(shape(r), road).toEqual(shape(rec(before[road])));
      expect(r.history.historicalEvents.map((e) => e.name)).toEqual(rec(before[road]).history.historicalEvents.map((e) => e.name));
    }
    for (const road of ['tiles', 'summaries']) expect(timesAside(all[road]), road).toEqual(timesAside(before[road]));
  });

  it('the page is given the markup and the look they are set in; the import plain words', async () => {
    const html = '<p>WRITTEN <b>one</b></p><p>a <a href="https://example.com/a" target="_blank" rel="noopener noreferrer nofollow">link</a> &amp; more</p>';
    let n = 0;
    for (const font of [null, 'lora', 'nunito']) for (const size of [null, 'small', 'body', 'large']) for (const ink of [null, 'ink', 'sepia', 'red', 'slate']) {
      n += 1;
      if (n % 7 !== 0 && !(font === 'nunito' && size === 'small')) continue;
      await w.edits([own('reason', html, Object.fromEntries(Object.entries({ font, size, ink }).filter(([, v]) => v)))]); await w.press();
      const v = await w.listed();
      expect(openOwnWords(rec(v)).ownWords).toEqual([{ part: PARTS.reason.part, field: ['reason'], html, font: font ?? 'lora', size: size ?? 'body', ink: ink ?? 'ink' }]);
    }
    const all = await w.roads();
    for (const road of PAGE_ROADS) expect(openOwnWords(rec(all[road])).ownWords.map((e) => e.html), road).toEqual([html]);
    for (const road of RECORD_ROADS) expect(plain(all[road]).history.founding.reason, road).toBe('WRITTEN one\na link & more');
    expect(all.import.data.history.founding.reason).toBe('WRITTEN one\na link & more');
  });

  it('nothing written since the last press reaches a reader; the maker\'s preview shows it', async () => {
    await w.edits([own('fair', 'WRITTEN LATER')]);
    const all = await w.roads();
    for (const road of ['listed', 'players', 'import']) {
      expect(has(all[road], 'WRITTEN LATER'), road).toBe(false);
      expect(has(all[road], 'FORGED FAIR'), road).toBe(true);
    }
    for (const road of ['previewGallery', 'previewLink']) expect(has(all[road], 'WRITTEN LATER'), road).toBe(true);
  });

  it('a share that begins is a press', async () => {
    await w.owner('select public.unpublish_settlement($1)', [T]);
    await w.edits([own('fair', 'WRITTEN BEFORE THE SHARE')]);
    await w.owner('select public.publish_settlement($1)', [T]);
    expect(has((await w.roads()).listed, 'WRITTEN BEFORE THE SHARE')).toBe(true);
  });

  it('an event the maker renamed is served by the name the maker wrote, and keeps its id', async () => {
    const all = await served([{ part: PARTS.fair.part, field: ['name'], html: 'The Midsummer Fair' }, { part: PARTS.flood.part, field: ['name'], html: 'The High Water' }, own('fair', 'WRITTEN FAIR')]);
    for (const road of RECORD_ROADS) {
      const events = plain(all[road]).history.historicalEvents;
      expect(events.map((e) => e.name), road).toEqual(['The Midsummer Fair', 'The High Water']);
      expect(events.map((e) => `card:event:${e.id}`), road).toEqual([PARTS.fair.part, PARTS.flood.part]);
      expect(events[0].description, road).toBe('WRITTEN FAIR');
    }
  });

  it('a part whose words the maker took out is empty for readers too', async () => {
    const all = await served([own('fair', ''), own('effect', '<p>&nbsp;</p>'), own('origin', '<br>'), own('arrival', '<b></b>'), own('reason', '')]);
    for (const road of RECORD_ROADS) {
      const { settlement: r, ownWords } = openOwnWords(rec(all[road]));
      for (const k of ['fair', 'effect', 'origin', 'arrival', 'reason']) expect(has(all[road], PARTS[k].forged), `${road} ${k}`).toBe(false);
      expect(r.arrivalScene || '', road).toBe('');
      expect(r.history.founding.reason || '', road).toBe('');
      if (road === 'import') {
        expect(r.history.historicalEvents[0].lastingEffects).toEqual(['FORGED EFFECT ONE']);
        expect(r.settlementReason).toEqual(['FORGED ORIGIN TWO']);
        expect('description' in r.history.historicalEvents[0]).toBe(false);
      } else {
        expect(r.history.historicalEvents[0].lastingEffects, road).toEqual(['FORGED EFFECT ONE', '']);
        expect(ownWords.map((e) => ownWordsText(e.html)), `${road}: the mark alone says which`).toEqual(['', '', '', '', '']);
      }
    }
  });

  it('a settlement shared before the file and not pressed again is served as it was', async () => {
    const before = await w.roads();
    // a copy from before the file: the edits it kept, and no mark of the file
    await w.q(`update public.settlements set shared_copy = (shared_copy - 'own_words') || jsonb_build_object('dossier_edits', $2::jsonb) where id = $1`, [T, JSON.stringify([own('fair', 'WRITTEN BEFORE')])]);
    const after = await w.roads();
    for (const road of ['listed', 'players', 'import', 'tiles', 'summaries']) expect(timesAside(after[road]), road).toEqual(timesAside(before[road]));
  });

  it('a settlement shared with its narration gives the maker\'s words in the narrated record too', async () => {
    const story = { ...TOWN, arrivalScene: 'NARRATED ARRIVAL', history: { ...TOWN.history, historicalEvents: [{ ...FAIR, description: 'NARRATED FAIR' }], founding: { reason: 'NARRATED REASON', foundedBy: 'NARRATED FOUNDERS' } } };
    await w.q('update public.settlements set ai_data = $2::jsonb, gallery_share_narrated = true where id = $1', [T, JSON.stringify({ aiSettlement: story })]);
    const all = await served([own('reason', 'WRITTEN REASON'), own('arrival', 'the Raven Court saw WRITTEN ARRIVAL'), own('fair', 'WRITTEN FAIR')]);
    for (const road of RECORD_ROADS) {
      const r = plain(all[road]);
      expect(r.history.founding, road).toEqual({ reason: 'WRITTEN REASON', foundedBy: 'NARRATED FOUNDERS' });
      expect(r.history.historicalEvents[0].description, road).toBe('WRITTEN FAIR');
      expect(r.arrivalScene, road).toBe('the an unseen interest saw WRITTEN ARRIVAL');
    }
  });

  it('an entry\'s words are at most 40,000 characters with their markup, and a link\'s address at most 2,000', async () => {
    const link = (n) => `<a href="https://example.com/${'a'.repeat(n - 20)}">x</a>`;
    const save = (html) => w.owner('select public.save_dossier_part($1, $2, $3::jsonb)', [T, PARTS.reason.part, JSON.stringify([{ field: ['reason'], html }])]).then(() => null, (e) => String(e.message));
    expect(await save(link(2000))).toBeNull();
    expect(await save(link(2001))).toMatch(/2,000/);
    expect(await save('<b></b>'.repeat(5714))).toBeNull();
    expect(await save('<b></b>'.repeat(5715))).toMatch(/40,000/);
  });

  it('the print and the module read the maker\'s words as readers are given them', async () => {
    for (const html of ['<p>One <b>two</b></p><p>three</p>', 'a &amp;lt; b', '&eacute;', '5 &lt; 6', 'x&#39;s &#x41;&#38;amp;', '&#7;', '<ul><li>a</li><li> b </li></ul>', 'a\u200bb\u00a0 c', '\u202ea', '', '<br>', 'back\\slash &#92; &#x5c;', '&#x1F600;', '\ue003a', 'by \u27e6entity:faction.x|the Guild\u27e7 \u27e6', '&#xe001;b']) {
      expect(ownWordsText(html), html).toBe((await w.q('select public._own_words_text($1) as t', [html]))[0].t);
    }
    const list = [...Object.keys(SERVED).filter((k) => k !== 'effect').map((k) => own(k, `<p>WRITTEN</p><p>${k}</p>`)), own('effect', ''), { part: PARTS.fair.part, field: ['name'], html: 'The Midsummer Fair' }, { part: 'card:event:event.none', field: ['name'], html: 'NOWHERE' }];
    const town = structuredClone(TOWN);
    const mine = withOwnWords(town, list);
    expect(town).toEqual(TOWN);
    const page = rec((await served(list)).import);
    for (const at of [(r) => r.history.founding, (r) => r.history.currentTensions, (r) => r.history.historicalEvents[0], (r) => r.arrivalScene, (r) => r.settlementReason, (r) => r.relationships[0].description]) expect(at(mine)).toEqual(at(page));
    expect(withOwnWords(town, [])).toBe(town);
    // a rewritten tie lends its forged line to no banner
    const tied = { ...town, relationships: town.relationships.map((tie) => ({ ...tie, description: 'FORGED TIE OF OLD FRIENDS' })) };
    const banner = { npc1: 'Ana', npc2: 'Bo', phrasing: 'FORGED TIE OF OLD FRIENDS', full: 'MORE OF IT' };
    expect(withOwnWords({ ...tied, prominentRelationship: banner }, [own('tie', 'X')]).prominentRelationship).toEqual({ npc1: 'Ana', npc2: 'Bo' });
    expect(withOwnWords({ ...tied, prominentRelationship: banner }, [own('fair', 'X')]).prominentRelationship).toEqual(banner);
  });
});
