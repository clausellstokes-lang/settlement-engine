/**
 * round1TiesWants.test.js: WHAT A PERSON WANTS, beside the house, the tie and the powers it speaks of. Fresh births of every size, on the
 * button's road, read as their pages print them.
 */
import { beforeAll } from 'vitest';
import { round1Births } from '../../helpers/round1Ties.js';
import { wantRules } from '../../helpers/round1WantRules.js';

/** @type {Awaited<ReturnType<typeof round1Births>>} */ let births = [];
beforeAll(async () => { births = await round1Births(); }, 180000);

wantRules(() => births);
