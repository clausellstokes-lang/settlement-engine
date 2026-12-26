/**
 * round2Ties.test.js: THE RULES OF ROUND 1 (ties and debts) AFTER A CHANGE: the road cut, the water gone, a size made larger or smaller, another
 * ruler and another government, a crisis laid and lifted, a house and a person taken out (`tests/helpers/round1Ties.js`, CHANGES).
 */
import { beforeAll } from 'vitest';
import { changedSettlements } from '../../helpers/round1Ties.js';
import { tieRules } from '../../helpers/round1TieRules.js';

/** @type {Awaited<ReturnType<typeof changedSettlements>>} */ let changed = [];
beforeAll(async () => { changed = await changedSettlements(); }, 180000);

tieRules(() => changed);
