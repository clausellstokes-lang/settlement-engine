/**
 * enhancementEvents.ts: WHAT THE EVENTS OF AN ENHANCEMENT, OF THE CREDITS AND OF THEIR PDFS MAY SAY.
 *
 * Each of these events is taken with exactly these fields, every one of them, and each value from its closed list: a number is a whole one within
 * its bounds. Any other field, and any other value, refuses the event. So no word of the maker's field, no text and no name can stand in one,
 * whatever a page sends. Pure.
 */

const CHOICES = ['quick', 'fine', 'finest'];
const AGES = ['today', 'week', 'month', 'older'];
/** Whole credits, from 0 to a number no account reaches by buying. */
const CREDITS = { most: 100_000 };
const YES_NO = 'yes_no';
type Rule = readonly string[] | { most: number } | typeof YES_NO;

/** By the event's name: its fields and what each may hold. docs/analytics-event-dictionary.md is made from this table. */
export const ENHANCEMENT_EVENT_FIELDS: Readonly<Record<string, Readonly<Record<string, Rule>>>> = {
  enhancement_page_viewed: { from: ['bookmark', 'page', 'head', 'checkout'], state: ['open', 'closed', 'unsaved'], enhanced: YES_NO },
  // the settlement's own size, and how long its maker waited for the prices
  enhancement_quoted: { outcome: ['ok', 'failed'], size_band: ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'], wait_band: ['under_1s', '1_3s', '3_10s', 'over_10s'] },
  enhancement_choice_changed: { choice: CHOICES },
  // field_band: the letters of the maker's field; own_words_band: how many texts they wrote by hand
  enhancement_order_shown: { choice: CHOICES, credits: CREDITS, enough: YES_NO, field_band: ['none', 'under_200', 'under_1000', 'over_1000'] },
  enhancement_order_closed: { choice: CHOICES, enough: YES_NO },
  enhancement_ordered: {
    choice: CHOICES, credits: CREDITS, again: YES_NO, continues: YES_NO, field_band: ['none', 'under_200', 'under_1000', 'over_1000'], own_words_band: ['none', '1_5', '6_20', 'over_20'],
  },
  enhancement_price_changed: { choice: CHOICES, credits: CREDITS },
  credits_window_shown: { from: ['page', 'order', 'pricing'], balance_band: ['none', '1_9', '10_24', '25_59', 'over_60'] },
  credits_pack_chosen: { pack: ['credits_25', 'credits_60', 'credits_130'] },
  credits_checkout_started: { pack: ['credits_25', 'credits_60', 'credits_130'], from: ['page', 'order', 'pricing'] },
  credits_checkout_returned: { outcome: ['success', 'cancelled'], pack: ['credits_25', 'credits_60', 'credits_130'] },
  enhancement_pdf: { kind: ['full', 'players'], outcome: ['made', 'failed'], age_band: AGES },
  // the kinds of text a maker can write by hand (src/domain/editKit/partFields.js :: PART_KINDS)
  enhancement_text_edited: {
    kind: ['arrival', 'origin', 'pressure', 'character', 'founding', 'event', 'tension', 'power', 'recentConflict', 'powerTie', 'quarrel', 'guard', 'order', 'crimePattern',
      'defenseHook', 'income', 'outlookHook', 'person', 'tie'],
  },
  enhancement_removed: { age_band: AGES },
};

/** Events that stood before and say one thing more; their other fields are theirs. */
const WITH_CHOICE = new Set(['ai_generation_started', 'ai_generation_completed', 'ai_generation_failed']);

const holds = (rule: Rule, v: unknown): boolean =>
  rule === YES_NO ? typeof v === 'boolean'
    : 'most' in rule ? Number.isInteger(v) && (v as number) >= 0 && (v as number) <= rule.most
    : typeof v === 'string' && rule.includes(v);

/** Why an event's fields are refused; null where they may stand, and for every event that is none of these. */
export function fieldsRefused(event: string, props: unknown): 'unknown_field' | 'unknown_value' | null {
  const said = props && typeof props === 'object' && !Array.isArray(props) ? props as Record<string, unknown> : {};
  if (WITH_CHOICE.has(event)) return 'choice' in said && !holds(CHOICES, said.choice) ? 'unknown_value' : null;
  if (!Object.hasOwn(ENHANCEMENT_EVENT_FIELDS, event)) return null;
  const fields = ENHANCEMENT_EVENT_FIELDS[event];
  if (Object.keys(said).some((k) => !Object.hasOwn(fields, k))) return 'unknown_field';
  return Object.entries(fields).every(([k, rule]) => Object.hasOwn(said, k) && holds(rule, said[k])) ? null : 'unknown_value';
}
