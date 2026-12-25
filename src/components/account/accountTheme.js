import { INK, FS as SIZES, SP, sans } from '../theme.js';

/**
 * accountTheme.js — the forms Account's sections share (the name of a part, the line to write on, where a press
 * without a blot begins), and the translucent surface tint the Account surfaces need
 * that the shared theme.js does not (yet) export as a named token.
 *
 * It mirrors the value THEIRS carries as `SEM.tintGoldSurface`. They live here, in the account fence, rather than being
 * added to the shared theme so the account transplant is self-contained.
 *
 * The danger/success CALLOUT borders (#e8b0b0 / #b0d8b0) are NOT declared here:
 * the repo's no-forked-color-const lint rule forbids re-declaring a token hex as
 * a local const, and those two are inlined at their `border:` shorthand usages
 * (the sanctioned pattern, matching SettlementDetail.jsx / tabConstants.js).
 */

/**
 * THE SIZES OF ACCOUNT'S WORDS: the theme's, but that the 14 px its lines are written in grow with the paper, as every page's running text
 * does (THE LAW OF SPACE, styles/siteGrammar.css): 14 px to a small desk, 15 at 1440, 18 at 2560. Never under 14.
 * @type {typeof SIZES}
 */
export const FS = { ...SIZES, 14: /** @type {any} */ ('max(14px, calc(0.875 * var(--sg-text, 16px)))') };
/** A SHORT ANSWER'S FIELD (a name, a password, a code) is as wide as what it holds needs, never the whole paper: 460 px (layout.form). */
export const SHORT_FIELD = Object.freeze({ maxWidth: '28.75rem' });
/** Translucent gold surface tint (pills, referral chip background). */
export const TINT_GOLD = 'rgba(201,162,76,0.12)';
/** THE NAME OF A PART inside a section, one form everywhere (NEW WORDS 13, row 1002): that of "Password". */
export const PART_NAME = { fontSize: FS['14'], fontWeight: 700, color: INK };
/** EVERY FIELD of Account is the line to write on (row 1005), as "AI model" is. */
export const LINE_FIELD = {
  padding: `${SP.sm}px 0`, border: 0, borderBottom: '1px solid var(--oc-btn-border)', borderRadius: 0,
  background: 'transparent', color: INK, fontFamily: sans, fontSize: FS['14'], boxSizing: 'border-box',
};
/** A press without a blot begins where the words above it begin (row 1008): its line is drawn back by its own padding. */
export const GHOST_LINE = { sm: { marginLeft: -(SP.sm + 1) }, md: { marginLeft: -(SP.md + 1) } };
/** A blot stands clear of what is beside it, and above or under it once wrapped, by its own soft edge (row 1006; styles/blot-inks.css, 17 and 10 px). */
export const BLOT_CLEAR = `${SP.md}px ${SP.xxl}px`;
