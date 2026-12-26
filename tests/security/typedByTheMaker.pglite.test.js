/**
 * tests/security/typedByTheMaker.pglite.test.js: migration 273 on the whole chain, and its way back. AN ENTRY MAY SAY THAT ITS MAKER TYPED IT, yes or
 * no and nothing else; the word is the maker's alone: no road that serves a reader sends it, the copy taken for readers never holds it, and it asks for
 * no press of its own. What the record notes of a typed line goes no further either. The way back takes the word off and leaves every other letter.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { PGLITE_BOOT_TIMEOUT_MS, T } from './makersOwnWordsBench.js';
import { sqlFunctionBody } from '../helpers/sourceContract.js';
import { splitStatements } from './migrationChainPglite.js';
import { newBench, ROADS, ROWS, TOWN, says, words } from './newWordsBench.js';

const LOOK = { font: 'lora', size: 'body', ink: 'ink' };
const of = (/** @type {string} */ k, more = {}) => ({ field: ROWS[k].field, html: words(k), ...LOOK, ...more });

describe('the word for who typed it', () => {
  /** @type {any} */
  let w;
  beforeAll(async () => { w = await newBench(); }, PGLITE_BOOT_TIMEOUT_MS);
  beforeEach(() => w.share());
  const row = async () => (await w.q('select dossier_edits as edits, shared_copy as copy from public.settlements where id = $1', [T]))[0];
  const status = async () => (await w.owner('select public.shared_page_status($1) as v', [T]))[0].v;

  it('is kept as it was written, yes or no, and anything else is refused with the row untouched', async () => {
    expect(await w.save(ROWS.reason.part, [of('reason', { typed: true })])).toEqual([{ part: ROWS.reason.part, ...of('reason', { typed: true }) }]);
    expect(await w.save(ROWS.arrival.part, [of('arrival', { typed: false })])).toHaveLength(2);
    const before = (await row()).edits;
    for (const typed of ['true', 1, null, [true], { yes: true }]) expect(await w.save(ROWS.recent.part, [of('recent', { typed })]), JSON.stringify(typed)).toContain('neither yes nor no');
    expect(await w.save(ROWS.recent.part, [of('recent', { typedBy: 'me' })])).toContain('unknown field');
    expect((await row()).edits).toEqual(before);
  });

  it('is on no road a reader is served by, nor is what the record notes of a typed line, the whole share included', async () => {
    const noted = { ...TOWN, dmNotes: { typed: { n1: { 'secret.what': 'code' } }, rumours: { edits: {}, added: [{ id: 'rumour.own.a1', words: 'The goat is a duke.', typed: ['words'] }] } } };
    await w.share(noted);
    for (const dm of [false, true]) {
      await w.q('update public.settlements set gallery_share_dm = $2 where id = $1', [T, dm]);
      const all = await w.served(['reason', 'fair', 'issue', 'tax'].map((k) => ({ part: ROWS[k].part, ...of(k, { typed: true }) })));
      for (const road of ROADS) {
        expect(says(all[road], words('reason')), `${road}: the words are there`).toBe(true);
        for (const unsaid of ['"typed"', 'dmNotes', 'secret.what', 'rumour.own.a1']) expect(says(all[road], unsaid), `${road}: ${unsaid}`).toBe(false);
      }
    }
  });

  it('is not in the copy taken for readers, by a press or by a share that begins, and asks for no press of its own', async () => {
    await w.save(ROWS.reason.part, [of('reason', { typed: true })]);
    expect((await status()).up_to_date).toBe(false);
    await w.press();
    const pressed = await row();
    expect(pressed.edits[0].typed).toBe(true);
    expect(pressed.copy.dossier_edits).toEqual([{ part: ROWS.reason.part, ...of('reason') }]);
    expect(await status()).toMatchObject({ up_to_date: true, unsent_edits: [] });
    await w.save(ROWS.arrival.part, [of('arrival', { typed: true })]);
    expect((await status()).unsent_edits, 'another change is still told').toEqual([{ part: ROWS.arrival.part, ...of('arrival') }]);
    await w.q('update public.settlements set is_public = false, unlisted_slug = null, shared_copy = null where id = $1', [T]);
    await w.owner('select public.publish_settlement($1)', [T]);
    const begun = await row();
    expect(begun.copy.dossier_edits).toHaveLength(2);
    expect(says(begun.copy.dossier_edits, 'typed')).toBe(false);
    expect(begun.edits.every((/** @type {any} */ e) => e.typed)).toBe(true);
  });

  it('the way back: the word goes, every other letter stays, even of an entry whose place has left the settlement; what 273 added is gone and the word is refused again', async () => {
    const body = async (/** @type {string} */ fn) => (await w.q('select prosrc as src from pg_proc where proname = $1', [fn])).map((/** @type {any} */ r) => r.src);
    await w.save(ROWS.reason.part, [of('reason', { typed: true })]);
    await w.save(ROWS.effect.part, [of('effect', { typed: true })]);
    await w.data({ ...TOWN, history: { ...TOWN.history, historicalEvents: TOWN.history.historicalEvents.map((e) => ({ ...e, lastingEffects: [] })) } });
    const had = (await row()).edits;
    expect(had).toHaveLength(2);
    for (const statement of splitStatements(readFileSync('supabase/rollback/273_typed_by_the_maker.down.sql', 'utf8'))) await w.q(statement);
    expect((await row()).edits).toEqual(had.map(({ typed: _typed, ...e }) => e));
    for (const gone of ['_dossier_edits_unsaid', '_dossier_typed_unsaid']) expect(await body(gone)).toEqual([]);
    expect(await w.save(ROWS.arrival.part, [of('arrival', { typed: true })])).toContain('unknown field');
    expect(await w.save(ROWS.arrival.part, [of('arrival')])).toHaveLength(3);
    // the two restated bodies are the ones that stood before, letter for letter
    const bodyIn = (/** @type {string} */ file, /** @type {string} */ fn) => { const s = sqlFunctionBody(readFileSync(`supabase/migrations/${file}`, 'utf8'), `public.${fn}`); return s.slice(s.indexOf('$$') + 2).replace(/\$\$;?\s*$/, ''); };
    expect(await body('_dossier_edits_check')).toEqual([bodyIn('259_new_words_and_single_eyes.sql', '_dossier_edits_check')]);
    expect(await body('shared_page_status')).toEqual([bodyIn('225_edit_mode_shared_copy.sql', 'shared_page_status')]);
    expect(await status()).toMatchObject({ shared: true });
  });
});
