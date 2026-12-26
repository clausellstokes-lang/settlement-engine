/**
 * domain/display/stabilityWords.js: THE WORDS AFTER "STABILITY" AS THEY ARE PRINTED (row 1100 of sheet 10, approved by the
 * owner's word of 2026-12-22). A made settlement stores nine of them with their reason after a long dash, and one with a second
 * capital; every other stands with its reason in brackets. Here each is printed the one way. Nothing stored moves: readers of
 * the stored word go by its start (governanceNarrative.js). A crisis is called as the pages call it, not as the machine does (ROUND 3, crises, 29). Pure.
 * @enforced-by tests/domain/display/stabilityWords.test.js
 */

import { crisisOf } from '../facts/crisisKind.js';
import { stabilityAsItStands } from '../facts/stabilityUnderLegitimacy.js';
import { defenceAsManned } from '../facts/worksManned.js';

/** The dash of a stored word; no page prints it. */
const DASH = String.fromCodePoint(0x2014);
const DASHED = /^([^\u2014();]+?) \u2014 ([^\u2014();]+)(;.*)?$/;

/**
 * @template T @param {T} stored the record's word @returns {T | string} the word as printed; anything but text as it is
 */
export function stabilityPrinted(stored) {
  if (typeof stored !== 'string') return stored;
  return stored.replace(' (monster pressure from surrounding region)', ' (beasts and raiders in the country around)').replace(DASHED, (_whole, word, reason, rest = '') => `${word} (${reason})${rest}`).replace(/^Enforced Order\b/, 'Enforced order');
}

/** The word of a strong armed force, whole or with its reason taken off for a reader, and what country with many creatures puts after it. */
const STRONG_FORCE = /^Ordered(?: \(strong military presence\))?(; monsters on the roads)?$/;
/** The badges beside which it may not stand (`governanceNarrative.js :: EXPOSED_READINESS_LABELS`). */
const EXPOSED = Object.freeze(['Undefended', 'Lightly Defended', 'Vulnerable']);

/**
 * THE WORD ON ORDER AS THE PLACE BEARS IT (ROUND 2, force, 2026-12-26): the writer never says "strong military presence" beside a badge that
 * says the place lies open, but it reads the stored badge, and the page prints a lower one where too few people live here to man the works
 * (`facts/worksManned.js`). There the word is what the writer says without that arm: "Stable", or what stands in for it. Every surface that
 * prints the word, or picks a line by it, reads it here; the record's own word stays.
 * @param {any} record a settlement @returns {any} the word as stored, or the one that stands beside the badge printed
 */
export function stabilityShown(record) {
  const ps = record?.powerStructure;
  const said = typeof ps?.stability === 'string' ? STRONG_FORCE.exec(ps.stability.trim()) : null;
  if (!said || !EXPOSED.includes(String(defenceAsManned(record)?.readiness?.label ?? ''))) return ps?.stability;
  if (crisisOf(record).has('infiltrated')) return `Vulnerable (decisions shaped from outside)${said[1] ?? ''}`;
  return said[1] ? `Tense ${DASH} regional monster threat` : stabilityAsItStands('Stable', ps);
}
