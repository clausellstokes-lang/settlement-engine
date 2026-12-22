/**
 * tests/helpers/townsSavedWithNamesakes.js: TOWNS AS SAVED WHILE TWO PEOPLE OF ONE TOWN COULD STILL BEAR ONE NAME.
 * A town born today draws no whole name twice (NAMES WIRE 4: "they need their towns as saved"), so no birth holds "Fang Sun (the
 * dairy farmer)" beside "Fang Sun (the stable keeper)" any more. Saved settlements hold them still, and the rules of a person's
 * rename answer for those. Each file under tests/fixtures/towns-saved-with-namesakes is such a save, whole and untouched: the birth
 * `generateSettlementPipeline(birthConfig(<plan>), null, { seed })` as it was before the names of 2026-12-21 (dp-hamlet-8: before the
 * Slavic-inspired row of 2026-12-14, for "Vasili Petrov"; dp-town-2-later: the same town at 8bc2e06f57 of
 * 2026-12-21, whose ties were dealt again, for "Masao Deng the brewer's"). Plan C is `{ settType }`, plan V the wizard's config.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gunzipSync } from 'node:zlib';

const at = (/** @type {'C' | 'V'} */ plan, /** @type {string} */ seed) => join(process.cwd(), 'tests/fixtures/towns-saved-with-namesakes', `${plan}-${seed}.json.gz`);

/** whether that town is kept as saved @param {'C' | 'V'} plan @param {string} seed */
export const isSavedWithNamesakes = (plan, seed) => existsSync(at(plan, seed));

/** a fresh copy of the town as saved; an unknown one throws @param {'C' | 'V'} plan @param {string} seed @returns {any} */
export const townSavedWithNamesakes = (plan, seed) => JSON.parse(gunzipSync(readFileSync(at(plan, seed))).toString('utf8'));
