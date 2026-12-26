/**
 * gmOnlyOwnWords.pglite.test.js: THE MAKER'S OWN WORDS BESIDE THE RULE (the owner's order of 2026-12-26; migration 274). A power's text the maker
 * wrote is printed whole on every road; what they wrote where only the GM sees stays theirs; a narration follows the rule of the record under it;
 * and with "Hide all secrets" at "Off" the Gallery's three roads serve what they served.
 */
import { afterAll, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import { ROADS, ROWS, TOWN, WHOLE, entry, newBench, says, words } from './newWordsBench.js';
import { OWNER, T } from './makersOwnWordsBench.js';

const PGLITE_BOOT_TIMEOUT_MS = 180_000; // deadlock guard, not a perf budget: never tune to a measured boot (see pgliteHookTimeoutRatchet.test.js)
/** The texts that are the GM's alone, and those a stranger is told. */
const GMS = ['effect', 'powers', 'issue', 'stakes', 'recent', 'tie', 'guard', 'order', 'crime', 'tax', 'pressure', 'outlook', 'defence', 'quarrelHook'];
const TOLD = ['reason', 'character', 'arrival', 'origin', 'fair', 'dues', 'league'];
/** @type {any} */ let w;
beforeAll(async () => { w = await newBench(); }, PGLITE_BOOT_TIMEOUT_MS);
afterAll(async () => { await w?.db?.close?.(); });
beforeEach(async () => { await w.share(); });

describe('the maker\'s own words', () => {
  test('stand on every road where a stranger is told, and on none where only the GM sees', async () => {
    const served = await w.served([...TOLD, ...GMS].map((k) => entry(k)));
    for (const road of ROADS) {
      expect(TOLD.filter((k) => !says(served[road], words(k))), `${road}: told`).toEqual([]);
      expect(GMS.filter((k) => says(served[road], words(k)) || says(served[road], ROWS[k].forged)), `${road}: the GM's`).toEqual([]);
    }
  });
  test('a power\'s forged text the maker did not rewrite is not sent without its reader\'s form', async () => {
    const served = await w.served([entry('league')]);
    for (const road of ROADS) { expect(says(served[road], words('league')), road).toBe(true); expect(says(served[road], 'FORGED LEAGUE'), road).toBe(false); expect(says(served[road], 'FORGED UNION'), road).toBe(false); }
  });
  test('with the secrets shown the Gallery serves them all, and the private link still none', async () => {
    await w.q('update public.settlements set gallery_share_dm = true where id = $1', [T]);
    const served = await w.served([...TOLD, ...GMS].map((k) => entry(k)));
    // a crime's text is held back to start with by a rule of its own, its eye still shut here
    for (const road of WHOLE) expect([...TOLD, ...GMS].filter((k) => k !== 'crime' && !says(served[road], words(k))), road).toEqual([]);
    for (const road of ['players', 'previewLink', 'map']) expect(GMS.filter((k) => says(served[road], words(k)) || says(served[road], ROWS[k].forged)), road).toEqual([]);
  });
  test('a narration is served by the same rule', async () => {
    await w.q('update public.settlements set ai_data = $2::jsonb, gallery_share_narrated = true where id = $1 and user_id = $3', [T, JSON.stringify({ aiSettlement: { ...TOWN, arrivalScene: 'NARRATED ARRIVAL' } }), OWNER]);
    const served = await w.served([]);
    for (const road of ROADS) expect(GMS.filter((k) => says(served[road], ROWS[k].forged)), road).toEqual([]);
    expect(says(served.listed, 'NARRATED ARRIVAL')).toBe(true);
  });
});
