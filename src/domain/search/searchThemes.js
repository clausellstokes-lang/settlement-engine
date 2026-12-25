/**
 * domain/search/searchThemes.js: THE TABLE OF THEMES, what people think in and no data holds (SEARCH IDEAS, 2026-12-25): a heist, a hard
 * winter, a pilgrimage, a murder to solve. A row is one idea: what is SAID for it, the things that truly BELONG to it, the closest first,
 * by the names the site prints, and the plain WORDS people write where it lives (for the Gallery, whose texts other people wrote).
 *
 * THE RULES OF A ROW. Everything it leads to is a sensible answer to every word of it. It is no place for another word for one thing: that is
 * a row of the table of common words (dossier/dossierSearchWords.js, searchListWords.js). No slur, no vulgar word, no real people, faith or
 * nation; the held rows of that table (SEARCH_HELD_ROWS) stand in no row here. A thing a switch hides stays hidden: a name leads only to
 * what the list asked holds now. Small letters and no sign in what is said; a name letter for letter as it is printed.
 *
 * Data only. Read by the searches' lazy chunks alone, never by first paint.
 *
 * @enforced-by tests/domain/search/searchIdeas.test.js
 */
import { THEMES as crime } from './themes/crime.js';
import { THEMES as home } from './themes/home.js';
import { THEMES as land } from './themes/land.js';
import { THEMES as power } from './themes/power.js';
import { THEMES as wonder } from './themes/wonder.js';
import { THEMES as scenes } from './themes/scenes.js';
import { THEMES as scenes2 } from './themes/scenes2.js';
import { THEMES as scenes3 } from './themes/scenes3.js';

/** @typedef {{ said: ReadonlyArray<string>, to: ReadonlyArray<string>, words: ReadonlyArray<string> }} Theme */
/** @type {ReadonlyArray<Theme>} */
export const SEARCH_THEMES = Object.freeze([...crime, ...home, ...land, ...power, ...wonder, ...scenes, ...scenes2, ...scenes3]);
