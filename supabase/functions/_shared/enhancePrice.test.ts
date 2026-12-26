/**
 * enhancePrice.test.ts: the price of an enhancement. The rates and the choices are pinned as they were read; the sum is the most a run can
 * cost; the credits are that sum divided by what one credit may cost, rounded up.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import {
  CHOICE_KEYS, CLAUDE_RATES, CREDIT_CARRIES_USD, creditsForMicros, effortOf, ENHANCE_CHOICES, enhanceChoiceOf, enhanceCredits, LETTERS_PER_TOKEN,
  maxTokensOf, mostARunCostsMicros, type PlannedCall, RATES_READ_ON, usdOfUse,
} from './enhancePrice.ts';

Deno.test("the rates are the provider's, as read on the day the table names", () => {
  assertEquals(RATES_READ_ON, '2026-12-26');
  assertEquals(CLAUDE_RATES, {
    'claude-sonnet-5-6': { input: 2, cacheWrite: 2.5, cacheRead: 0.1, output: 10 },
    'claude-opus-5-6': { input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 },
  });
});

Deno.test('three choices, Claude alone, and anything else means fine', () => {
  assertEquals(CHOICE_KEYS.map((k) => [k, ENHANCE_CHOICES[k].model, ENHANCE_CHOICES[k].effort]), [
    ['quick', 'claude-sonnet-5-6', 'medium'], ['fine', 'claude-opus-5-6', 'medium'], ['finest', 'claude-opus-5-6', 'high'],
  ]);
  assertEquals(['quick', 'fine', 'finest'].map(enhanceChoiceOf), ['quick', 'fine', 'finest']);
  for (const other of [undefined, null, '', 'FINE', 'best', 3, {}, ['quick'], 'constructor', '__proto__']) assertEquals(enhanceChoiceOf(other), 'fine');
});

const CALLS: PlannedCall[] = [
  { kind: 'thesis', letters: 27_000, writtenLetters: 13_500, textTokens: 600 },
  { kind: 'texts', letters: 54_000, readLetters: 13_500, textTokens: 3_000 },
  { kind: 'reading', letters: 2_700, promptTokens: 3_600, textTokens: 2_000 },
];

Deno.test('the sum counts every call whole: its letters a tenth dearer than measured, the shared head written to the cache once and read after, all of max_tokens', () => {
  const tokens = (letters: number) => Math.ceil(letters / (LETTERS_PER_TOKEN * 0.9));
  for (const choice of CHOICE_KEYS) {
    const { model, room } = ENHANCE_CHOICES[choice];
    const r = CLAUDE_RATES[model];
    assertEquals(mostARunCostsMicros(choice, CALLS), Math.ceil(
      tokens(13_500) * r.cacheWrite + tokens(13_500) * r.input + (600 + room.thesis) * r.output
      + tokens(13_500) * r.cacheRead + tokens(40_500) * r.input + (3_000 + room.texts) * r.output
      + (tokens(2_700) + 3_600) * r.input + (2_000 + room.reading) * r.output));
    assertEquals(maxTokensOf(choice, 'texts', 3_000), 3_000 + room.texts);
  }
  assertEquals(mostARunCostsMicros('fine', []), 0);
  // As the trial left them (2026-12-26): what a call may write, by hand.
  assertEquals(LETTERS_PER_TOKEN, 2.7);
  assertEquals(CHOICE_KEYS.map((k) => ENHANCE_CHOICES[k].room), [
    { thesis: 850, texts: 2_550, notes: 2_350, reading: 6_850 }, { thesis: 400, texts: 3_900, notes: 2_350, reading: 4_250 }, { thesis: 650, texts: 4_800, notes: 2_850, reading: 4_100 },
  ]);
  assertEquals(CHOICE_KEYS.map((k) => (['thesis', 'texts', 'notes', 'reading'] as const).map((kind) => effortOf(k, kind))), [['medium', 'medium', 'medium', 'low'], ['medium', 'medium', 'medium', 'low'], ['high', 'high', 'high', 'low']]);
});

Deno.test('credits: the sum over 0.10 dollars, rounded up, at least one, and never short by a rounding of the machine', () => {
  assertEquals(CREDIT_CARRIES_USD, 0.10);
  assertEquals([0, 1, 99_999, 100_000, 100_001, 300_000, 700_000, 1_200_000, 1_200_001].map(creditsForMicros), [1, 1, 1, 1, 2, 3, 7, 12, 13]);
  for (const choice of CHOICE_KEYS) assertEquals(enhanceCredits(choice, CALLS) * 100_000 >= mostARunCostsMicros(choice, CALLS), true);
});

Deno.test("what an answer cost is reckoned from the provider's own report", () => {
  assertEquals(usdOfUse('claude-opus-5-6', { input: 1_000, cacheWrite: 1_000, cacheRead: 10_000, output: 1_000 }), 0.031);
});
