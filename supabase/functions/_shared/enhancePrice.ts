/**
 * _shared/enhancePrice.ts: WHAT AN ENHANCEMENT COSTS, IN CREDITS.
 *
 * Pure: no clock, no network, no database. The caller hands over the calls a run would make (their letters and
 * their limits, generate-narrative/enhancePlan.ts); this module works out the most those calls can cost under one of
 * the three choices, and the credits for it. The quote, the press and the reservation of the spending cap all ask here,
 * so they can never name three different sums.
 *
 * The rates are the provider's own, in dollars for a million tokens, which is the same number as millionths of a dollar
 * for one token: the sums below are made in millionths.
 */

/** The day the rates were read on the provider's page (platform.claude.com/docs/en/about-claude/pricing). */
export const RATES_READ_ON = '2026-12-26';

export type ClaudeModel = 'claude-sonnet-5-6' | 'claude-opus-5-6';
export type ClaudeRates = { input: number; cacheWrite: number; cacheRead: number; output: number };

/** Dollars for a million tokens. The cache write is the five-minute one, the only one used here. */
export const CLAUDE_RATES: Readonly<Record<ClaudeModel, Readonly<ClaudeRates>>> = Object.freeze({
  'claude-sonnet-5-6': Object.freeze({ input: 2, cacheWrite: 2.5, cacheRead: 0.1, output: 10 }),
  'claude-opus-5-6': Object.freeze({ input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 }),
});

export type EnhanceChoice = 'quick' | 'fine' | 'finest';
export type CallKind = 'thesis' | 'texts' | 'notes' | 'reading';
export type ChoiceProfile = {
  model: ClaudeModel;
  /** How hard the writer thinks. The last reading thinks little whatever the choice: it found the same at any effort, in a fraction of the time. */
  effort: 'medium' | 'high';
  readingEffort: 'low';
  /** Tokens to think in, beside the text: a call's `max_tokens` counts both. The most any call of the kind thought in the trial (scripts/enhance-trial), and a quarter more. */
  room: Readonly<Record<CallKind, number>>;
  /**
   * The most letters of standing text one call writes anew. The harder a choice thinks the longer each call takes, so the trial set it by the clock: such a
   * call should be done in some 70 seconds even where the model writes no more than sixty tokens a second. Fewer letters, and the writer sees too few neighbours.
   */
  callLetters: number;
};

/** The three choices, cheapest first. Mirrored for the page in src/config/pricing.js (a test holds the two together). */
export const ENHANCE_CHOICES: Readonly<Record<EnhanceChoice, Readonly<ChoiceProfile>>> = Object.freeze({
  quick: Object.freeze({ model: 'claude-sonnet-5-6', effort: 'medium', readingEffort: 'low', room: Object.freeze({ thesis: 850, texts: 3_200, notes: 2_300, reading: 6_850 }), callLetters: 3_200 }),
  fine: Object.freeze({ model: 'claude-opus-5-6', effort: 'medium', readingEffort: 'low', room: Object.freeze({ thesis: 400, texts: 3_900, notes: 2_050, reading: 4_800 }), callLetters: 3_200 }),
  finest: Object.freeze({ model: 'claude-opus-5-6', effort: 'high', readingEffort: 'low', room: Object.freeze({ thesis: 900, texts: 4_800, notes: 3_400, reading: 4_200 }), callLetters: 2_200 }),
});
export const CHOICE_KEYS = Object.freeze(['quick', 'fine', 'finest'] as const);
export const DEFAULT_CHOICE: EnhanceChoice = 'fine';

/** The choice a request names; anything else, or nothing, is the default. */
export function enhanceChoiceOf(value: unknown): EnhanceChoice {
  return (CHOICE_KEYS as readonly unknown[]).includes(value) ? value as EnhanceChoice : DEFAULT_CHOICE;
}

/** Letters to one token, as the trial measured them on the prompts of a run. */
export const LETTERS_PER_TOKEN = 2.7;
/** A tenth less than measured is counted on, so a prompt richer in tokens than the measured ones is still covered. */
const COUNTED_LETTERS_PER_TOKEN = LETTERS_PER_TOKEN * 0.9;

/** What one credit may cost in the model's bill. */
export const CREDIT_CARRIES_USD = 0.10;
/** The dearest price spend_credits_at (migration 271) takes. */
export const MOST_CREDITS = 80;

export type PlannedCall = {
  kind: CallKind;
  /** The letters of the prompt as it is sent. */
  letters: number;
  /** Of these, the letters before the cache mark that this call is the first to send: written to the cache, at the dearer rate. */
  writtenLetters?: number;
  /** Of these, the letters before the cache mark that an earlier call of the same run has sent and been answered: read from the cache. */
  readLetters?: number;
  /** Tokens of the prompt known as tokens: what earlier calls of the same run may write at most. */
  promptTokens?: number;
  /** The limit of the text this call may write, in tokens; the room to think comes on top. */
  textTokens: number;
};

/** What the provider is told as `max_tokens`: the text and the room to think. */
export function maxTokensOf(choice: EnhanceChoice, kind: CallKind, textTokens: number): number {
  return textTokens + ENHANCE_CHOICES[choice].room[kind];
}

/** How hard a call of this kind thinks. */
export const effortOf = (choice: EnhanceChoice, kind: CallKind) => (kind === 'reading' ? ENHANCE_CHOICES[choice].readingEffort : ENHANCE_CHOICES[choice].effort);

const tokensOf = (letters: number) => Math.ceil(letters / COUNTED_LETTERS_PER_TOKEN);

/** The most one call can cost under the choice, in millionths of a dollar. */
export function mostACallCostsMicros(choice: EnhanceChoice, call: PlannedCall): number {
  const rates = CLAUDE_RATES[ENHANCE_CHOICES[choice].model];
  const { writtenLetters = 0, readLetters = 0 } = call;
  return tokensOf(writtenLetters) * rates.cacheWrite + tokensOf(readLetters) * rates.cacheRead
    + (tokensOf(call.letters - writtenLetters - readLetters) + (call.promptTokens ?? 0)) * rates.input
    + maxTokensOf(choice, call.kind, call.textTokens) * rates.output;
}

/** The most these calls can cost under the choice, in millionths of a dollar (a whole number, rounded up). */
export function mostARunCostsMicros(choice: EnhanceChoice, calls: readonly PlannedCall[]): number {
  return Math.ceil(calls.reduce((sum, call) => sum + mostACallCostsMicros(choice, call), 0));
}

/** The credits for a sum in millionths of a dollar: rounded up, at least one. */
export function creditsForMicros(micros: number): number {
  return Math.max(1, Math.ceil(micros / Math.round(CREDIT_CARRIES_USD * 1_000_000)));
}

/** The price of a run of these calls under the choice, in credits. */
export function enhanceCredits(choice: EnhanceChoice, calls: readonly PlannedCall[]): number {
  return creditsForMicros(mostARunCostsMicros(choice, calls));
}

/** What the provider's own report of one answer comes to, in dollars, six decimals as the ledger of use keeps it. */
export function usdOfUse(
  model: ClaudeModel,
  use: { input: number; cacheWrite: number; cacheRead: number; output: number },
): number {
  const r = CLAUDE_RATES[model];
  return Number(((use.input * r.input + use.cacheWrite * r.cacheWrite + use.cacheRead * r.cacheRead + use.output * r.output) / 1_000_000).toFixed(6));
}
