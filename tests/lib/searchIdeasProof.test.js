/**
 * searchIdeasProof.test.js: THE PROOF OF THE SITE'S SEARCHES, WITH A FLOOR (SEARCH IDEAS, 2026-12-25). Questions written by people who had seen
 * neither the site's code nor its tables, more than half of them asking by an idea, each with its right answers in every search it belongs
 * to, written from the lists of what can be found before the first run. Asked here of the six searches as their pages ask them; no later
 * change may make them worse unseen. How it was made, and the figures before and after: docs/chair/2026-12-25/search-ideas/STATE.md.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import QUESTIONS from '../fixtures/searchIdeas/questions.json';
import SHELF from '../fixtures/searchIdeas/shelf.json';
import GALLERY from '../fixtures/searchIdeas/gallery.json';
import { judge } from '../fixtures/searchIdeas/judge.js';
import { searchesNow } from '../fixtures/searchIdeas/askNow.js';

/** Of a hundred: a right answer first, and one among the first three. A floor only ever rises. */
const FLOOR = {
  site: [60, 74], compendium: [70, 81], houses: [77, 86], services: [77, 87], goods: [66, 78], addHouses: [77, 87], addGoods: [69, 80], library: [75, 82], gallery: [52, 68],
};
/** Of a hundred: nothing at all though the thing is there, over all searches together. */
const NOTHING_MOST = 2.5;

/** @type {ReturnType<typeof judge>} */
let sums;
beforeAll(async () => { sums = judge(QUESTIONS, await searchesNow({ shelf: SHELF, gallery: GALLERY })); }, 300_000);

describe('THE PROOF', () => {
  test('holds at least seven hundred questions, two hundred of them by an idea', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(700);
    expect(QUESTIONS.filter((q) => q.idea).length).toBeGreaterThanOrEqual(200);
  });
  test.each(Object.entries(FLOOR))('%s', (search, [first, three]) => {
    const s = sums[search];
    expect(s.asked).toBeGreaterThan(50);
    expect((100 * s.first) / s.asked, 'a right answer first').toBeGreaterThanOrEqual(first);
    expect((100 * s.three) / s.asked, 'a right answer among the first three').toBeGreaterThanOrEqual(three);
  });
  test('almost never nothing', () => {
    const all = Object.values(sums).reduce((n, s) => ({ asked: n.asked + s.asked, nothing: n.nothing + s.nothing }), { asked: 0, nothing: 0 });
    expect((100 * all.nothing) / all.asked).toBeLessThanOrEqual(NOTHING_MOST);
  });
});
