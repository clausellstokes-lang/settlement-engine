/**
 * tests/security/enhancementsReadersFace.pglite.test.js: migration 271 at the readers' doors, on the whole chain. One settlement holds every text of the
 * one table (newWordsBench.js) and an enhanced copy of it with every text written anew.
 *   1. The enhanced copy is what the roads that serve it serve; a shared map's member stays simulated, with every entry laid.
 *   2. An entry the enhanced text took the place of is not laid over it; one written since is, at every row of the table.
 *   3. What its maker hides is hidden in the enhanced copy too, before the run or after it: neither the record's words nor the new ones are sent.
 *   4. `ai_data.enhancement` leaves by no road, and neither do the notes at the heads of the pages: they are the maker's alone.
 *   5. The players' copy: the same doors with today's hides, every secret hidden, for its maker alone, and nothing of it stays.
 */
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { newBench, TOWN, ROWS, ROADS, WHOLE, entry, words, says } from './newWordsBench.js';
import { OWNER, READER, T } from './makersOwnWordsBench.js';
import { withOwnWords } from '../../src/domain/editKit/ownWords.js';
import { MAKERS_WORDS } from '../../src/domain/display/makersWords.js';
import { makerTexts, withEnhancedWords } from '../../src/domain/editKit/enhancedWords.js';
import { PERSON_LINES } from '../../src/domain/editKit/personLines.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget
/** The rows an enhancement writes: every one but a name (a quarrel's issue). */
const WRITTEN = Object.keys(ROWS).filter((k) => k !== 'issue');
const NEW = (k) => `ENHANCED ${k.toUpperCase()} END`;
/** The roads that serve the enhanced copy where the maker shares it. */
const TOLD = ROADS.filter((r) => r !== 'map');
const CANARY = 'CANARY OF THE LIST';
const HEAD = 'NOTE AT THE HEAD OF A PAGE';
const SECRET = 'SECRET OF ANA';
const PEOPLE = [{ id: 'n1', name: 'Ana', role: 'Ferry warden', secret: { what: SECRET, stakes: 'x' }, goal: { short: 'FORGED WISH OF ANA' } }, { id: 'n2', name: 'Bo', role: 'Toll keeper' }];
const RECORD = { ...TOWN, npcs: PEOPLE };

/** The narration as the page keeps it: the record with every text laid anew, and what was laid. `over`: the maker's entries it took the place of. */
function narration(over = [], record = RECORD) {
  const told = withOwnWords(record, WRITTEN.map((k) => ({ part: ROWS[k].part, field: ROWS[k].field, html: NEW(k) })));
  delete told[MAKERS_WORDS];
  told.thesis = 'ENHANCED OPENING';
  told.narrativeNotes = { economics: HEAD, power: HEAD, defense: HEAD };
  told.tabNotes = told.narrativeNotes;
  return { aiSettlement: told, narrativeMode: 'narrated',
    enhancement: { id: CANARY, made_at: '2026-12-26T00:00:00Z', choice: 'fine', over, words: WRITTEN.map((k) => ({ part: ROWS[k].part, field: ROWS[k].field, was: ROWS[k].forged, text: `${NEW(k)} ${CANARY}` })) } };
}

describe('271: the reader\'s face of an enhancement', () => {
  /** @type {any} */ let w;
  beforeAll(async () => { w = await newBench(); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeEach(() => w.share(RECORD));
  /** Lays the enhanced copy on the row, with the maker's words and hides beside it, and presses. */
  const told = async ({ over = [], edits = over, hide = [], whole = false, ai = narration(over) } = {}) => {
    await w.q('update public.settlements set ai_data = $2::jsonb, gallery_share_narrated = true, gallery_share_dm = $3 where id = $1', [T, JSON.stringify(ai), whole]);
    await w.hides(hide); await w.edits(edits); await w.press();
    return w.read();
  };
  /** Whether a row's text is sent on a road at all, by the simulated copy: a hook with the whole share alone. */
  const sent = (k, road, whole) => !ROWS[k].hook || (whole && WHOLE.includes(road));

  it('serves the enhanced copy on every road but the map, and the list of what was written on none', async () => {
    for (const whole of [false, true]) {
      const all = await told({ whole });
      for (const road of TOLD) {
        expect(says(all[road], 'ENHANCED OPENING'), road).toBe(true);
        for (const k of WRITTEN.filter((x) => sent(x, road, whole) && !ROWS[x].crime)) expect(says(all[road], NEW(k)), `${road} ${k}`).toBe(true);
      }
      for (const k of WRITTEN.filter((x) => !ROWS[x].hook && !ROWS[x].crime)) expect([says(all.map, ROWS[k].forged), says(all.map, NEW(k))], `map ${k}`).toEqual([true, false]);
      for (const [road, v] of Object.entries(all)) expect(says(v, CANARY) || says(v, '"over"') || says(v, 'made_at') || says(v, HEAD), road).toBe(false);
    }
  });

  it('AN ENHANCED TEXT BELONGS TO ITS PLACE: over a whole enhanced town, where the reader is not given a place in the plain copy, its new words do not go out either', async () => {
    const LINES = PERSON_LINES.map(({ field }) => field);
    const put = (o, path, v) => { const [k, ...rest] = path; if (!rest.length) { o[k] = v; return; } o[k] = o[k] ?? (typeof rest[0] === 'number' ? [] : {}); put(o[k], rest, v); };
    const people = ['n1', 'n2'].map((id, n) => {
      const p = { id, name: ['Ana', 'Bo'][n], role: ['Ferry warden', 'Toll keeper'][n] };
      for (const f of LINES) put(p, f, `PLAIN ${id} ${f.join(' ').toUpperCase()} END`);
      return p;
    });
    const town = { ...TOWN, npcs: people };
    const texts = makerTexts(town, []);
    const fresh = (i) => `FRESH TEXT ${i} END`;
    const laid = { ...withEnhancedWords(town, texts.map((t, i) => ({ part: t.part, field: t.field, text: fresh(i) }))), thesis: 'ENHANCED OPENING' };
    const ai = { aiSettlement: laid, narrativeMode: 'narrated', enhancement: { id: CANARY, over: [], words: texts.map((t, i) => ({ part: t.part, field: t.field, was: t.was, text: fresh(i) })) } };
    await w.share(town);
    let withheld = 0, given = 0;
    for (const hide of [[], ['card:npc:n1'], [ROWS.fair.part, 'block:history.founding']]) {
      const all = await told({ ai, hide });
      await w.q('update public.settlements set gallery_share_narrated = false where id = $1', [T]);
      await w.press();
      const plain = await w.read();
      for (const road of ROADS) {
        texts.forEach((t, i) => {
          // the same words on two cards are one text to look for: only where neither stands is the place not given
          if (says(plain[road], t.was)) { given += 1; return; }
          withheld += 1;
          expect([road, t.part, t.field, says(all[road], fresh(i))]).toEqual([road, t.part, t.field, false]);
        });
      }
    }
    expect([withheld > 50, given > 50]).toEqual([true, true]);
  });

  it('an entry the new text took the place of is not laid; on the simulated copy and on the map it is', async () => {
    const over = Object.keys(ROWS).map((k) => entry(k));
    const all = await told({ over, whole: true });
    for (const k of WRITTEN.filter((x) => !ROWS[x].crime)) {
      for (const road of WHOLE) expect([k, road, says(all[road], NEW(k)), says(all[road], words(k))]).toEqual([k, road, true, false]);
      if (!ROWS[k].hook) expect(says(all.map, words(k)), `map ${k}`).toBe(true);
    }
    await w.q('update public.settlements set gallery_share_narrated = false where id = $1', [T]);
    await w.press();
    const plain = await w.read();
    for (const k of WRITTEN.filter((x) => !ROWS[x].crime)) for (const road of WHOLE) expect([k, road, says(plain[road], words(k)), says(plain[road], NEW(k))]).toEqual([k, road, true, false]);
  });

  it('an entry written since the enhancement is laid over it, at every row of the table, and neither older text is sent beside it', async () => {
    for (const k of Object.keys(ROWS).filter((x) => !ROWS[x].crime)) {
      const all = await told({ over: [], edits: [entry(k)], whole: true });
      for (const road of WHOLE) {
        expect(says(all[road], words(k)), `${road} ${k}: the maker's words`).toBe(true);
        if (k !== 'issue') expect(says(all[road], NEW(k)), `${road} ${k}: the enhanced words`).toBe(false);
      }
    }
    // the same address, reworded since: it is not the entry that was taken over
    const all = await told({ over: [entry('fair')], edits: [entry('fair', '<p>WRITTEN SINCE</p>')] });
    for (const road of TOLD) expect([says(all[road], 'WRITTEN SINCE'), says(all[road], NEW('fair'))], road).toEqual([true, false]);
  });

  it('a closed card and a closed single text are closed in the enhanced copy, in the old words and in the new, on every road', async () => {
    for (const k of WRITTEN) {
      const address = ROWS[k].card ? ROWS[k].part : ROWS[k].eye;
      if (!address) continue;
      for (const whole of ROWS[k].hook ? [true] : [false, true]) {
        const all = await told({ hide: [address], whole });
        // the measure is the simulated copy with the same hide: what it closes is closed here (it sends a hidden tension's line where another list repeats it)
        await w.q('update public.settlements set gallery_share_narrated = false where id = $1', [T]);
        await w.press();
        const simulated = await w.read();
        if (k !== 'dues') for (const road of ROADS) if (k !== 'sharedHook' && k !== 'fairHook') expect([k, road, 'simulated', says(simulated[road], ROWS[k].forged)]).toEqual([k, road, 'simulated', false]);
        for (const road of ROADS) {
          // the shared hook's line is another card's own as well, the new one as the old one, and that card is open
          if (k !== 'sharedHook') expect([k, road, 'new', says(all[road], NEW(k))]).toEqual([k, road, 'new', false]);
          if (k !== 'sharedHook' && k !== 'fairHook') expect([k, road, 'old', says(all[road], ROWS[k].forged) && !says(simulated[road], ROWS[k].forged)]).toEqual([k, road, 'old', false]);
        }
      }
    }
  });

  it('a hide laid after the press closes at once, and one of the maker\'s own entries cannot open it', async () => {
    await told({ edits: [entry('reason')] });
    await w.eye('block:history.founding', true);
    await w.eye(ROWS.fair.part, true);
    const all = await w.read();
    for (const road of ROADS) for (const words_ of [NEW('reason'), ROWS.reason.forged, words('reason'), NEW('fair'), ROWS.fair.forged]) expect([road, words_, says(all[road], words_)]).toEqual([road, words_, false]);
  });

  it('a secret is sent on no road of an enhanced copy that is not shared whole', async () => {
    const all = await told();
    for (const road of ROADS) expect(says(all[road], SECRET), road).toBe(false);
  });

  it('an older narration, with no list of its words, is served as before', async () => {
    const { enhancement: _gone, ...older } = narration();
    const all = await told({ edits: [entry('reason')], ai: older });
    for (const road of TOLD) expect([says(all[road], words('reason')), says(all[road], NEW('fair'))], road).toEqual([true, true]);
  });

  describe('the players\' copy', () => {
    const id = 'c2710000-0000-4000-8000-000000000001';
    const keep = async (over = [], more = {}) => {
      await w.q('delete from public.settlement_enhancements where id = $1', [id]);
      const copy = { name: 'Quill Ford', tier: 'town', data: RECORD, dossier_edits: over, narration: narration(over), ...more };
      await w.q("insert into public.settlement_enhancements (id, settlement_id, user_id, choice, credits, copy) values ($1, $2, $3, 'fine', 9, $4::jsonb)", [id, T, OWNER, JSON.stringify(copy)]);
    };
    const copy = async (who = w.owner) => (await who('select public.enhancement_players_copy($1) as c', [id]))[0].c;

    it('is the enhanced settlement as a reader by link sees it, whatever the row holds now, and leaves the row as it was', async () => {
      await keep([entry('reason')]);
      await w.q("update public.settlements set data = data || '{\"arrivalScene\": \"LATER ARRIVAL\"}', gallery_share_dm = true, gallery_share_narrated = false where id = $1", [T]);
      await w.edits([entry('reason'), entry('character')]); // the second was written after the enhancement
      const before = await w.row();
      const c = await copy();
      expect(await w.row()).toEqual(before);
      expect(says(c, 'ENHANCED OPENING')).toBe(true);
      for (const k of WRITTEN.filter((x) => !ROWS[x].hook && !ROWS[x].crime)) expect([k, says(c, NEW(k))]).toEqual([k, true]);
      for (const gone of [HEAD, 'LATER ARRIVAL', words('reason'), words('character'), CANARY, SECRET, 'FORGED COURT DESCRIPTION', 'Raven Court']) expect([gone, says(c, gone)]).toEqual([gone, false]);
      for (const k of WRITTEN.filter((x) => ROWS[x].hook)) expect([k, says(c, NEW(k)) || says(c, ROWS[k].forged)]).toEqual([k, false]);
      // letter for letter what the link serves of a row that stands so
      const all = await told({ over: [entry('reason')] });
      expect(c.dossier).toEqual(all.previewLink.dossier);
    });

    it('hides what is hidden today, every kind of the table one after the other, a person, and a secret its maker has shown', async () => {
      await keep();
      for (const k of WRITTEN) {
        const address = ROWS[k].card ? ROWS[k].part : ROWS[k].eye;
        if (!address) continue;
        await w.hides([address]);
        const c = await copy();
        expect([k, c !== null, says(c, NEW(k))]).toEqual([k, true, false]);
        if (k !== 'sharedHook' && k !== 'dues') expect([k, says(c, ROWS[k].forged)]).toEqual([k, false]); // dues: as above
      }
      await w.hides([]);
      expect(says(await copy(), 'Ferry warden')).toBe(true); // Ana stands in it
      await w.eye('field:npc:n1:secret', false); // her secret is shown to readers
      expect(says(await copy(), SECRET)).toBe(false);
      await w.eye('card:npc:n1', true);
      const c = await copy();
      expect([says(c, 'Ferry warden'), says(c, 'FORGED WISH OF ANA')]).toEqual([false, false]);
    });

    it('is its maker\'s alone, and any doubt answers nothing', async () => {
      await keep();
      expect(await copy(w.reader)).toBeNull();
      await expect(w.anon('select public.enhancement_players_copy($1)', [id])).rejects.toThrow(/permission denied/);
      expect((await w.owner('select public.enhancement_players_copy($1) as c', [READER]))[0].c).toBeNull();
      const { enhancement: _gone, ...older } = narration();
      await keep([], { narration: older });
      expect(await copy()).toBeNull();
      await keep([], { data: 'no record' });
      const before = await w.row();
      expect(await copy()).toBeNull();
      expect(await w.row()).toEqual(before);
    });
  });
});
