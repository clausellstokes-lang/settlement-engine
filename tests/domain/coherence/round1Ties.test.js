/**
 * round1Ties.test.js: WHAT A TIE SAYS OF ITS TWO, beside their powers, their other ties, their years and their cards; what a pair of
 * powers does together; and which way a debt runs. Fresh births of every size, on the button's road, read as their pages print them.
 */
import { beforeAll } from 'vitest';
import { round1Births } from '../../helpers/round1Ties.js';
import { tieRules } from '../../helpers/round1TieRules.js';

/** @type {Awaited<ReturnType<typeof round1Births>>} */ let births = [];
beforeAll(async () => { births = await round1Births(); }, 180000);

tieRules(() => births);
