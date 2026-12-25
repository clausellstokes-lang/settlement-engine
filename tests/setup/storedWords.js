/**
 * tests/setup/storedWords.js: A CASE READS THE STORED WORDS (named by the twenty-fifth chair, 2026-12-22; rows 468, 471, 472, 480, 534).
 * The last thing a settlement's text passes before the page is its printing helper (src/domain/display/townPrinted.js: the one
 * spelling, the curly mark). Here it hands the text back unchanged, so that every case that compares a page with the stored words
 * compares them letter for letter, as strictly as before the helper stood. A file that reads the REAL helper says so in one line:
 *   vi.unmock('../../src/domain/display/townPrinted.js');
 */
import { vi } from 'vitest';

vi.mock('../../src/domain/display/townPrinted.js', () => ({ townPrinted: (/** @type {unknown} */ text) => text, keepAsTyped: () => {}, letPageGo: () => {}, alsoAsTyped: () => () => {} }));
