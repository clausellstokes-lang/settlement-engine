/**
 * MEND 2 (P): a narration writes no daily-life paragraphs. The page keeps none of them (its Daily Life prints its own
 * lines, and an older saved account where one stands), so the run neither writes, sends nor counts them.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NARRATIVE_FIELD_LABELS } from '../../src/store/aiRequestLifecycle.js';

const src = readFileSync(join(process.cwd(), 'supabase', 'functions', 'generate-narrative', 'index.ts'), 'utf8');
const branch = src.slice(src.indexOf('THE ENHANCEMENT: the opening account; the texts and the notes'));

describe('a narration without the daily-life step', () => {
  it('the run asks for no daily-life paragraph and its closing message carries none', () => {
    expect(branch.length).toBeGreaterThan(1000);
    expect(branch).not.toMatch(/DAILY_LIFE_FIELDS|buildDailyLifePrompt|dailyLife/); // anchored: the same branch is found over a thousand characters long on the line above
  });

  it('the page waits for no daily-life step: none of the steps it names is one', () => {
    expect(Object.keys(NARRATIVE_FIELD_LABELS).filter((step) => /daily/i.test(step))).toEqual([]);
  });
});
