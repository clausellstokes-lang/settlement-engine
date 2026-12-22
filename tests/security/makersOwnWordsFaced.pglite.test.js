/**
 * tests/security/makersOwnWordsFaced.pglite.test.js: row 1223 beside the governments' one face (migrations 248 and 254), on the whole chain.
 *
 * WHAT IS GUARANTEED: where readers are told a plain government, the maker's own words are told as the rest of the record is, on every
 * road a settlement is served by, and stand on the card they were written for; words that name nobody are served as they are written;
 * the whole share is the maker's own opening of everything.
 */
import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import { bench, PGLITE_BOOT_TIMEOUT_MS, T, TOWN, PARTS, RECORD_ROADS, READS, own, has, rec, plain, card } from './makersOwnWordsBench.js';

const FOLK = { way: 'office', box: 'folk.town.office', name: 'Town Mayor', title: 'Mayor', desc: 'The townsfolk choose a mayor.', modifier: null, modifiers: [], verdicts: { ruler: 'civic', body: false, office: null, form: {} } };
const RISE = { name: 'Rise of the Red Hand', description: 'FORGED RISE' };
/** The bench's settlement with a power in the seat that its maker keeps back. */
const seated = (name) => ({ ...TOWN,
  history: { ...TOWN.history, historicalEvents: [...TOWN.history.historicalEvents, RISE] },
  powerStructure: { governingName: name, government: 'Red Council', stability: 'Stable',
    seat: { v: 1, from: 'born', kind: 'merchant', sex: null, way: 'office', box: 'merchant.town.office', name: 'Red Council', title: 'Red Speaker', desc: 'They choose a speaker.', modifier: null, modifiers: [],
      verdicts: null, officePart: 0, crisis: null, standing: null, folk: FOLK, why: { seat: 'strongest', way: [] }, vacant: false, captureState: null },
    factions: [{ faction: name, power: 45, category: 'economy', hidden: true, isGoverning: true, desc: 'They hold the seat.' }, ...TOWN.powerStructure.factions] } });

describe("the maker's words beside the reader's face of the seat", () => {
  let w;
  beforeAll(async () => { w = await bench(); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeEach(() => w.shareTown());
  const seat = (name) => w.q('update public.settlements set data = $2::jsonb where id = $1', [T, JSON.stringify(seated(name))]);
  const reasons = async () => { const all = await w.roads({ previews: false }); return READS.map((road) => plain(all[road]).history.founding.reason ?? null); };
  /** What the words come to on each road, where the settlement was forged with them; and where its maker wrote them. */
  const forgedTwin = async (words) => {
    await w.q("update public.settlements set data = jsonb_set(data, '{history,founding,reason}', to_jsonb($2::text)) where id = $1", [T, words]);
    await w.edits([]); await w.press();
    const out = await reasons();
    await w.q("update public.settlements set data = jsonb_set(data, '{history,founding,reason}', to_jsonb($2::text)) where id = $1", [T, PARTS.reason.forged]);
    return out;
  };
  const written = async (html) => { await w.edits([own('reason', html)]); await w.press(); return reasons(); };

  it('words that name the power in the seat are told as forged prose is, whatever markup, sign or line stands in the name', async () => {
    await seat('The Red Hand');
    for (const words of ['OWN the Red Hand holds the well.', "OWN The Red Hand's well is deep.", 'OWN by the RED HAND alone.', 'OWN by the Red Council.']) {
      const twin = await forgedTwin(words);
      expect(JSON.stringify(twin), 'positive control').not.toMatch(/red.?hand/i);
      expect(await written(words), words).toEqual(twin);
    }
    const twin = await forgedTwin('OWN the Red Hand holds the well.');
    for (const html of ['OWN the Red <b>Hand</b> holds the well.', 'OWN <i>the Red</i> Hand holds the well.', 'OWN the Red&nbsp;Hand holds the well.', 'OWN the R&#101;d Hand holds the well.', 'OWN the Red<br>Hand holds the well.', 'OWN the Re\u200bd Hand holds the well.']) {
      expect(await written(html), html).toEqual(twin);
    }
    await seat("Thieves' Guild");
    const guild = await forgedTwin("OWN by the Thieves' Guild.");
    for (const html of ['OWN by the Thieves\u2019 Guild.', 'OWN by the Thieves&#8217; Guild.', "OWN by the <b>Thieves'</b> Guild."]) expect(await written(html), html).toEqual(guild);
  });

  it('a power whose name is an ordinary word is told in any casing, with its "the" and without, in the maker\'s words and in the chronicle', async () => {
    await seat('Military');
    for (const [html, words] of [['OWN The military have run this place since the coup.', 'OWN The Officials have run this place since the coup.'], ['OWN <b>the military</b> hold the well.', 'OWN the Officials hold the well.'],
      ['OWN Only military decide here.', 'OWN Only an unseen interest decide here.'], ['OWN THE MILITARY RULE HERE.', 'OWN THE an unseen interest RULE HERE.'], ['OWN a quiet place.', 'OWN a quiet place.']]) {
      expect([...new Set(await written(html))], html).toEqual([words]);
    }
    await w.q('update public.settlements set campaign_state = $2::jsonb where id = $1', [T, JSON.stringify({ phase: 'canon', eventLog: [{ id: 'log-1', type: 'NOTE', timestamp: '2026-01-01T00:00:00Z', narrativeSummary: 'The military took the council house by night.' }] })]);
    await w.press();
    const page = (await w.roads({ previews: false })).listed;
    expect(page.chronicle.map((e) => e.narrativeSummary)).toEqual(['The Officials took the council house by night.']);
  });

  it('every road tells them so, the previews too, and a link whose address names the power leaves with its words kept', async () => {
    await seat('The Red Hand');
    await w.edits([own('reason', 'OWN <b>the Red Hand</b> holds the well.'), own('founders', 'OWN <a href="https://example.com/the-red-hand">words</a>.'), own('fair', 'OWN <b>plain</b> words.')]);
    await w.press();
    const all = await w.roads();
    for (const road of RECORD_ROADS) {
      expect(JSON.stringify(all[road]), road).not.toMatch(/red.?hand/i);
      const history = plain(all[road]).history;
      expect([history.founding.reason, history.founding.foundedBy], road).toEqual(['OWN the Officials hold the well.', 'OWN words.']);
      expect(history.historicalEvents[0].description, road).toBe('OWN plain words.');
    }
    expect(has(all.listed, 'OWN <b>plain</b> words.'), 'words that name nobody keep their markup').toBe(true);
  });

  it('the words written for an event stand on that event, whose name the face tells', async () => {
    await seat('The Red Hand');
    await w.edits([{ part: card('event', RISE), field: ['description'], html: 'OWN RISE' }, { part: PARTS.flood.part, field: ['description'], html: 'OWN FLOOD' }]);
    await w.press();
    const all = await w.roads();
    for (const road of RECORD_ROADS) {
      const events = plain(all[road]).history.historicalEvents;
      expect(events.map((e) => e.description), road).toEqual(['FORGED FAIR', 'OWN FLOOD', 'OWN RISE']);
      expect(JSON.stringify(all[road]), road).not.toMatch(/red.?hand/i);
    }
  });

  it('the whole share is served as written; the private link never is one', async () => {
    await seat('The Red Hand');
    await w.q('update public.settlements set gallery_share_dm = true where id = $1', [T]);
    await w.edits([own('reason', 'OWN <b>the Red Hand</b> holds the well.')]);
    await w.press();
    const all = await w.roads();
    for (const road of ['listed', 'import', 'previewGallery']) expect(plain(all[road]).history.founding.reason, road).toBe('OWN the Red Hand holds the well.');
    for (const road of ['players', 'previewLink']) expect(JSON.stringify(rec(all[road]).history), road).not.toMatch(/red.?hand/i);
  });
});
