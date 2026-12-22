/**
 * tests/security/makersOwnWordsHeldBack.pglite.test.js: row 1223 and migration 248, on the whole chain. THE MAKER'S WORDS ARE
 * HELD BACK EXACTLY AS THE FORGED WORDS ARE, on every road a settlement is served by: a closed eye, at the press or since; a
 * field's own hide; the switch over secrets; and a held name in the words themselves. A name that shows
 * only as a reader reads the words takes the field with it.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { bench, PGLITE_BOOT_TIMEOUT_MS, T, PARTS, RECORD_ROADS, READS, own, has, rec, plain } from './makersOwnWordsBench.js';
import { CARD_KINDS } from '../../src/domain/display/galleryVeil.js';

describe("row 1223: the maker's words are held back as the forged words are", () => {
  let w;
  let served;
  beforeAll(async () => { w = await bench(); served = w.served; }, PGLITE_BOOT_TIMEOUT_MS);
  beforeEach(() => w.shareTown());

  /** What a road serves of a part's words: the maker's, the forged, or neither. */
  const gives = (v, k, mark) => (has(v, mark) ? 'own' : has(v, PARTS[k].forged) ? 'forged' : 'none');

  it('each part whose eye is closed, at the press or after it, gives readers no word of the maker\'s; opened, only the next press gives it back', async () => {
    const list = Object.keys(PARTS).map((k) => own(k, `WRITTEN ${k.toUpperCase()} END`));
    for (const k of ['fair', 'effect', 'flood', 'dues', 'tie', 'person']) {
      const all = await served(list, { hide: [PARTS[k].part] });
      for (const road of RECORD_ROADS) {
        expect(has(all[road], `WRITTEN ${k.toUpperCase()} END`), `closed at the press: ${road} ${k}`).toBe(false);
        expect(has(all[road], PARTS[k].forged), `closed at the press: ${road} ${k}, the forged`).toBe(false);
        expect(has(all[road], 'WRITTEN REASON END'), `positive control: ${road}`).toBe(true);
      }
      const open = await served(list);
      if (k !== 'person') expect(gives(open.listed, k, `WRITTEN ${k.toUpperCase()} END`), 'positive control').toBe('own');
      await w.hides([PARTS[k].part]);
      const after = await w.roads();
      for (const road of RECORD_ROADS) expect(has(after[road], `WRITTEN ${k.toUpperCase()} END`), `closed after the press: ${road} ${k}`).toBe(false);
    }
    // closed at the press, opened since: nothing until the next press
    await served(list, { hide: [PARTS.fair.part] });
    await w.hides([]);
    const still = await w.roads();
    for (const road of ['listed', 'players', 'import']) expect(has(still[road], 'WRITTEN FAIR END'), road).toBe(false);
    await w.press();
    expect(has((await w.roads()).listed, 'WRITTEN FAIR END')).toBe(true);
  });

  it('a field whose own hide is written takes its words with it', async () => {
    const field = PARTS.fair.part.replace('card:', 'field:');
    const list = [own('fair', 'WRITTEN FAIR END'), { part: PARTS.fair.part, field: ['name'], html: 'WRITTEN TITLE END' }];
    const all = await served(list, { hide: [`${field}:description`] });
    for (const road of RECORD_ROADS) {
      expect(gives(all[road], 'fair', 'WRITTEN FAIR END'), road).toBe('none');
      expect(has(all[road], 'WRITTEN TITLE END'), `positive control: ${road}`).toBe(true);
    }
    await served(list);
    await w.hides([`${field}:description`]);
    const after = await w.roads();
    for (const road of RECORD_ROADS) expect(gives(after[road], 'fair', 'WRITTEN FAIR END'), `${road}: hidden after the press`).toBe('none');
  });

  it('a renamed event whose eye is closed is served by its maker\'s name alone, under the id its forged name gave it; a name that names a held thing leaves for its kind\'s word', async () => {
    const list = (name) => [own('fair', 'WRITTEN FAIR END'), own('effect', 'WRITTEN EFFECT END'), { part: PARTS.fair.part, field: ['name'], html: name }];
    for (const [name, sent] of [['The Midsummer Fair', 'The Midsummer Fair'], ['Beside the Lantern Cellar', 'Event'], ['The Ra<b>ven</b> Court', 'Event'], ['The Raven Court', 'The an unseen interest']]) {
      const closedNow = await (async () => { await served(list(name)); await w.hides([PARTS.fair.part]); return w.roads(); })();
      const closedAtPress = await served(list(name), { hide: [PARTS.fair.part] });
      for (const [when, all] of [['closed since the press', closedNow], ['closed at the press', closedAtPress]]) for (const road of RECORD_ROADS) {
        const at = `${name}, ${road}, ${when}`;
        const card = plain(all[road]).history.historicalEvents.find((e) => e.id !== 'ev-flood');
        expect(card, at).toEqual({ id: PARTS.fair.part.slice('card:event:'.length), name: sent });
        expect(has(all[road], 'The Fair'), `${at}: the forged name`).toBe(false);
        expect(has(plain(all[road]).history.historicalEvents[0], 'FORGED FLOOD') || has(plain(all[road]).history.historicalEvents[1], 'FORGED FLOOD'), `positive control: ${at}`).toBe(true);
      }
    }
  });

  it('the switch over secrets holds for the maker\'s words as for the forged: on, a person\'s constraint and a tie\'s tension reach no reader; off, both reach the page and never the private link', async () => {
    await w.edits([own('person', 'WRITTEN PERSON END'), own('strain', 'WRITTEN STRAIN END')]);
    for (const dm of [false, true]) {
      await w.q('update public.settlements set gallery_share_dm = $2 where id = $1', [T, dm]);
      await w.press();
      const all = await w.roads();
      const forgedTwin = {};
      await w.edits([]); await w.press(); Object.assign(forgedTwin, await w.roads());
      await w.edits([own('person', 'WRITTEN PERSON END'), own('strain', 'WRITTEN STRAIN END')]);
      for (const road of RECORD_ROADS) for (const k of ['person', 'strain']) {
        expect(gives(all[road], k, `WRITTEN ${k.toUpperCase()} END`), `${road} ${k}, off: ${dm}`).toBe(has(forgedTwin[road], PARTS[k].forged) ? 'own' : 'none');
      }
      expect(gives(all.listed, 'person', 'WRITTEN PERSON END')).toBe(dm ? 'own' : 'none');
    }
    // and a hidden power's name in the maker's words: as in the forged, given to the page with the switch off, never on the private link
    await w.edits([own('reason', 'WRITTEN by the Raven Court.')]); await w.press();
    const all = await w.roads();
    for (const road of RECORD_ROADS) expect(has(all[road], 'WRITTEN by the Raven Court.'), road).toBe(!['players', 'previewLink'].includes(road));
    expect(has(all.players, 'WRITTEN by the an unseen interest.')).toBe(true);
  });

  /** What the forged words of a field come to on each road, where the settlement was forged with these very words. */
  const forgedTwin = async (words) => {
    await w.q(`update public.settlements set data = jsonb_set(data, '{history,founding,reason}', to_jsonb($2::text)) where id = $1`, [T, words]);
    await w.edits([]); await w.press();
    const all = await w.roads({ previews: false });
    await w.q(`update public.settlements set data = jsonb_set(data, '{history,founding,reason}', to_jsonb($2::text)) where id = $1`, [T, PARTS.reason.forged]);
    return READS.map((road) => rec(all[road]).history.founding.reason ?? null);
  };
  const written = async (html) => {
    await w.edits([own('reason', html), own('flood', 'WRITTEN CONTROL END')]); await w.press();
    const all = await w.roads({ previews: false });
    for (const road of READS) {
      expect(has(all[road], 'WRITTEN CONTROL END'), `positive control: ${road}`).toBe(true);
      expect(has(all[road], PARTS.reason.forged), `${road}: ${html}: the forged words`).toBe(false);
    }
    return READS.map((road) => plain(all[road]).history.founding.reason ?? null);
  };

  it('a held name in the words is treated as in forged prose, in every letter case and form the forged mask and the house rule know', async () => {
    const gone = { id: 'h-gone', name: 'Needle Loft', catalogId: 'thieves_guild_chapter', category: 'criminal' };
    await w.q(`update public.settlements set data = jsonb_set(data, '{institutions}', (data -> 'institutions') || $3::jsonb) || jsonb_build_object('goneInstitutions', $2::jsonb) where id = $1`,
      [T, JSON.stringify([gone]), JSON.stringify([{ id: 'h-long', name: 'Old Lantern Cellar Inn', category: 'economy' }])]);
    const seen = new Set();
    for (const words of ['OWN the Raven Court rose.', 'OWN raven COURT rose.', 'OWN Raven Courts rose.', 'OWN raven_court rose.', 'OWN the Crow Table met.', 'OWN the raven rose.', 'OWN Raven-Court rose.',
      'OWN beside the Lantern Cellar.', 'OWN beside the lantern cellar.', 'OWN Lantern Cellars.', 'OWN the Needle Loft.', 'OWN the Black market.', 'OWN salt sold on the black market.', 'OWN Old Lantern Cellar Inn stood.', 'OWN Tallow Hall and the Merchant League.']) {
      const twin = await forgedTwin(words);
      expect(await written(words), words).toEqual(twin);
      seen.add(twin[0] === null ? 'withheld' : twin[0] === words ? 'as written' : 'masked');
    }
    expect([...seen].sort(), 'positive control: each of the three is met').toEqual(['as written', 'masked', 'withheld']);
  });

  it('a reference to a shown person or house is read as its name, on the page with its markup and in the import plain', async () => {
    for (const [html, words] of [['OWN by \u27e6entity:npc.ana|Ana\u27e7 of the ford.', 'OWN by Ana of the ford.'], ['OWN by <b>\u27e6entity:institution.tallow_hall|Tallow Hall\u27e7</b> here.', 'OWN by Tallow Hall here.']]) {
      expect([...new Set(await written(html))], html).toEqual([words]);
    }
    expect(has(await w.listed(), 'OWN by <b>Tallow Hall</b> here.')).toBe(true);
  });

  it('a name the markup writes otherwise is masked where the mask reads it whole, and takes the field with it where it shows only to the reader\'s eye', async () => {
    const amp = { faction: 'Salt & Iron', power: 10, hidden: true };
    const tag = { faction: 'Strong', power: 5, hidden: true };
    await w.q(`update public.settlements set data = jsonb_set(data, '{powerStructure,factions}', (data #> '{powerStructure,factions}') || $2::jsonb) where id = $1`, [T, JSON.stringify([amp, tag])]);
    for (const [html, words] of [['OWN <b>the Raven Court</b> rose.', 'OWN the an unseen interest rose.'], ['OWN Salt &amp; Iron rose.', 'OWN an unseen interest rose.'], ['OWN Ra\u200bven Court rose.', 'OWN an unseen interest rose.'],
      ['OWN Ra\u00adven Court rose.', 'OWN an unseen interest rose.'], ['OWN <strong>words</strong> stood.', 'OWN words stood.'], ['OWN a <strong>Strong</strong> hand.', 'OWN a an unseen interest hand.']]) {
      expect([...new Set(await written(html))], html).toEqual([words]);
    }
    await served([own('reason', 'OWN a <strong>Strong</strong> hand.')]);
    expect(has(await w.listed(), 'OWN a <strong>an unseen interest</strong> hand.'), 'the markup itself is no word').toBe(true);
    for (const html of ['OWN Rav<b>en</b> Court rose.', 'OWN <b>Raven</b> <i>Court</i> rose.', 'OWN Raven&nbsp;Court rose.', 'OWN Raven\u00a0Court rose.', 'OWN R&#97;ven Court rose.', 'OWN R&#x61;ven Court rose.', 'OWN Ra&#173;ven Court rose.', 'OWN Ra&#8203;ven Court rose.',
      'OWN Raven<br>Court rose.', 'OWN <p>Raven</p><p>Court</p>', '<ul><li>OWN Raven</li><li>Court</li></ul>', 'OWN Raven  Court rose.', 'OWN Raven\nCourt rose.', 'OWN Raven\tCourt rose.', 'OWN Salt &amp; <b>Iron</b>.', 'OWN Ra&shy;ven Court.', 'OWN \u202etruoC nevaR\u202c.',
      'OWN <b>Lantern</b> Cellar.', 'OWN Lan<i>tern</i> Cellar.', 'OWN Lantern&nbsp;Cellar.', 'OWN Lantern<br>Cellar.', 'OWN Lantern  Cellar.', 'OWN L&#97;ntern Cellar.', 'OWN Lan\u00adtern Cellar.', 'OWN by \u27e6entity:x|Lantern Cellar\u27e7.']) {
      expect([...new Set(await written(html))], JSON.stringify(html)).toEqual([null]);
    }
  });

  it('a held name is found as a keyboard spells it, with another apostrophe or dash; a house by its own capitals, as in forged prose', async () => {
    const add = [{ id: 'h-guild', name: 'Thieves\' Guild', catalogId: 'thieves_guild_chapter', category: 'criminal' }, { id: 'h-smoke', name: 'Smoke-Eater Den', catalogId: 'black_market', category: 'criminal' }, { id: 'h-fence', name: 'Fence', catalogId: 'black_market', category: 'criminal' }, { id: 'h-market', name: 'Black market', catalogId: 'black_market', category: 'criminal' }];
    const powers = [{ faction: 'Raven\'s Eye', power: 4, hidden: true }, { faction: 'Salt-Iron Pact', power: 3, hidden: true }];
    await w.q(`update public.settlements set data = jsonb_set(jsonb_set(data, '{institutions}', (data -> 'institutions') || $2::jsonb), '{powerStructure,factions}', (data #> '{powerStructure,factions}') || $3::jsonb) where id = $1`, [T, JSON.stringify(add), JSON.stringify(powers)]);
    for (const html of ['OWN by the Thieves\' Guild.', 'OWN by the Thieves\u2019 Guild.', 'OWN by the Thieves\u2018 Guild.', 'OWN by the Thieves&#8217; Guild.', 'OWN by the Thieves\u02bc Guild.', 'OWN by the Thieves` Guild.', 'OWN the Smoke\u2014Eater Den.', 'OWN the Smoke\u2013Eater Den.', 'OWN the Fence.', 'OWN the Black market.',
      `OWN <a href="https://example.com/Thieves%E2%80%99%20Guild">x</a>`]) {
      expect(await written(html), html).toEqual(READS.map((road) => (road === 'import' && html.includes('href') ? 'OWN x' : null)));
    }
    for (const [html, words] of [['OWN the Raven\u2019s Eye watched.', 'OWN the an unseen interest watched.'], ['OWN the RAVEN\u2019S EYE watched.', 'OWN the an unseen interest watched.'], ['OWN the raven\'s eye watched.', 'OWN the an unseen interest watched.'], ['OWN the Salt\u2014Iron Pact held.', 'OWN the an unseen interest held.'],
      ['OWN the Raven\'s Eye and the <b>raven\u2019s eye</b>.', 'OWN the an unseen interest and the an unseen interest.'], ['OWN a fence of oak \u2014 the maker\u2019s own.', 'OWN a fence of oak \u2014 the maker\u2019s own.'],
      ['OWN salt sold on the black market.', 'OWN salt sold on the black market.'], ['OWN beside the lantern cellar.', 'OWN beside the lantern cellar.'], ['OWN by the thieves\u2019 guild.', 'OWN by the thieves\u2019 guild.']]) {
      expect([...new Set(await written(html))], html).toEqual([words]);
    }
    expect([...new Set(await written('OWN the Raven\u2019s <b>Eye</b>.'))]).toEqual([null]);
    // and on both previews
    const all = await served([own('reason', 'OWN by the Thieves\u2019 Guild.'), own('dues', 'OWN the raven\u2019s eye.')]);
    for (const road of RECORD_ROADS) {
      expect('reason' in plain(all[road]).history.founding, road).toBe(false);
      expect(plain(all[road]).history.currentTensions[0].description, road).toBe('OWN the an unseen interest.');
    }
  });

  it('a held name in a link\'s address takes the field with it on the page\'s roads; the import carries no address', async () => {
    const link = (a) => `OWN <a href="https://example.com/${a}">words</a>.`;
    for (const a of ['Raven%20Court', 'raven_court', 'raven-court/x', 'Raven+Court', 'R%61ven%20Court', 'Lantern%20Cellar', 'lantern-cellar', '%FF']) {
      const got = await written(link(a));
      expect(got, a).toEqual(READS.map((road) => (road === 'import' ? 'OWN words.' : null)));
    }
    expect([...new Set(await written(link('the-ford?x=1&amp;y=caf%C3%A9')))]).toEqual(['OWN words.']);
  });

  it('a line of a list lands on its own line where another line is held back, and on no other', async () => {
    const lines = ['Kept by the Lantern Cellar.', 'FORGED EFFECT ONE', 'FORGED EFFECT TWO'];
    await w.q(`update public.settlements set data = jsonb_set(data, '{history,historicalEvents,0,lastingEffects}', $2::jsonb) where id = $1`, [T, JSON.stringify(lines)]);
    const fair = PARTS.fair.part;
    const all = await served([{ part: fair, field: ['lastingEffects', 0], html: 'WRITTEN ZERO' }, { part: fair, field: ['lastingEffects', 2], html: 'WRITTEN TWO' }]);
    for (const road of RECORD_ROADS) expect(plain(all[road]).history.historicalEvents[0].lastingEffects, road).toEqual(['FORGED EFFECT ONE', 'WRITTEN TWO']);
  });

  it('a card the mask serves under another id takes the words written for it', async () => {
    const rise = { name: 'Rise of the Raven Court', description: 'FORGED RISE' };
    await w.q(`update public.settlements set data = jsonb_set(data, '{history,historicalEvents}', (data #> '{history,historicalEvents}') || $2::jsonb) where id = $1`, [T, JSON.stringify([rise])]);
    const part = `card:event:${CARD_KINDS.event.idOf(rise)}`;
    const all = await served([{ part, field: ['description'], html: 'WRITTEN RISE' }, { part, field: ['name'], html: 'The Long Rise' }]);
    for (const road of RECORD_ROADS) {
      const card = plain(all[road]).history.historicalEvents[2];
      expect([card.name, card.description], road).toEqual(['The Long Rise', 'WRITTEN RISE']);
      expect(JSON.stringify(all[road]), road).not.toMatch(/raven.?court/i); // anchored: the same road's card is found to hold the written words on the line above
    }
  });
});
