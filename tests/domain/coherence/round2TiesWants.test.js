/**
 * round2TiesWants.test.js: THE RULES OF ROUND 1 (wants) AFTER A CHANGE: the road cut, the water gone, a size made larger or smaller, another
 * ruler and another government, a crisis laid and lifted, a house and a person taken out (`tests/helpers/round1Ties.js`, CHANGES).
 */
import { beforeAll } from 'vitest';
import { changedSettlements } from '../../helpers/round1Ties.js';
import { wantRules } from '../../helpers/round1WantRules.js';

/** @type {Awaited<ReturnType<typeof changedSettlements>>} */ let changed = [];
beforeAll(async () => { changed = await changedSettlements(); }, 180000);

wantRules(() => changed, { lostRoads: 1 });
