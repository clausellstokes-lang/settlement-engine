/**
 * tests/edgeFunctions/enhancedWordsBundle.freshness.test.js: the bundle generate-narrative reads the texts of a settlement with is the page's own table
 * (src/domain/editKit/enhancedWords.js): committed, built from the source as it stands, and the same in what it does. It leaves out what its entry does not
 * use (scripts/build-edge-shared.mjs, `usedAlone`), so its behaviour is held to the source's on a settlement that holds every text.
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import * as bundle from '../../supabase/functions/_shared/enhancedWordsBundle.js';
import * as source from '../../src/domain/editKit/enhancedWords.js';
import { TOWN as SETTLEMENT_WITH_EVERY_TEXT } from '../security/newWordsBench.js';

const read = (/** @type {string} */ path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const META = JSON.parse(read('supabase/functions/_shared/enhancedWordsBundle.meta.json'));

it('is built from the source as it stands (npm run build:edge-shared)', () => {
  expect(META.entry).toBe('src/domain/editKit/enhancedWords.js');
  for (const input of [META.entry, 'src/domain/editKit/partFields.js', 'src/domain/editKit/personLines.js', 'src/domain/editKit/ownWords.js', 'src/domain/display/cardKinds.js']) expect(META.inputs).toContain(input);
  const live = createHash('sha256').update(META.inputs.map((/** @type {string} */ p) => `${p}:${read(p)}`).join('\n')).digest('hex').slice(0, 16);
  expect(live).toBe(META.sourceHash);
  expect(read('supabase/functions/_shared/enhancedWordsBundle.js')).toContain(`Source hash: ${META.sourceHash}`);
});

it('hands out what the source hands out, and does the same with it', () => {
  expect(Object.keys(bundle).sort()).toEqual(Object.keys(source).sort());
  const edits = [{ part: 'part:history.founding', field: ['reason'], html: '<p>Mine &amp; <b>own</b></p>' }, { part: 'part:overview.arrival', field: ['arrivalScene'], html: '' }];
  const texts = source.makerTexts(SETTLEMENT_WITH_EVERY_TEXT, edits);
  expect(texts.length).toBeGreaterThan(25);
  expect(bundle.makerTexts(SETTLEMENT_WITH_EVERY_TEXT, edits)).toEqual(texts);
  const written = texts.map(({ part, field }, i) => ({ part, field, text: `New ${i} & <so>.` }));
  expect(bundle.withEnhancedWords(SETTLEMENT_WITH_EVERY_TEXT, written)).toEqual(source.withEnhancedWords(SETTLEMENT_WITH_EVERY_TEXT, written));
  expect(bundle.takenOver(edits, written)).toEqual(source.takenOver(edits, written));
});
