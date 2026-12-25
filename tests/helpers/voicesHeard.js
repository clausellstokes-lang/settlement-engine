/**
 * voicesHeard.js: every line the townspeople's voices print of a record (domain/voices/voicePlan.js), as plain text, for the tests that ask who is heard
 * and who is named in them (SAMPLE WORDS I, 2026-12-25).
 */

/**
 * @param {any} settlement @param {{ OWNER_AUDIENCE: string, voicePlanOf: Function, rootsLineOf: Function, bondLineOf: Function }} voices
 * @param {boolean} [shared] whether the page is one its maker shared
 * @returns {{ quotes: string[], speakers: string[], keys: string[], lines: string[] }} `keys`: the cards that have a quote; `lines`: everything printed
 */
export function linesHeard(settlement, { OWNER_AUDIENCE, voicePlanOf, rootsLineOf, bondLineOf }, shared = true) {
  const plan = voicePlanOf(settlement, { audience: OWNER_AUDIENCE, shared });
  const quotes = [...plan.quotes.values()];
  return {
    quotes: quotes.map((q) => `${q.kind}:${q.id} ${q.text}`),
    speakers: quotes.map((q) => String(q.speaker.id)),
    keys: quotes.map((q) => `${q.kind}:${q.id}`),
    lines: [
      ...quotes.flatMap((q) => [q.text, `${q.speaker.name}, ${q.speaker.role}`, ...(q.liar ? [q.liar.inTruth] : [])]),
      ...(settlement.npcs || []).flatMap((/** @type {any} */ n) => [rootsLineOf(settlement, n), bondLineOf(settlement, n)].filter(Boolean)),
    ].map(String),
  };
}

/** The words by which this person alone is named: the whole name, and each part of it that nobody else of the settlement has. @param {any} npc @param {any} town */
export function wordsOfName(npc, town) {
  const others = town.npcs.filter((/** @type {any} */ n) => n.id !== npc.id).flatMap((/** @type {any} */ n) => String(n.name).split(/\s+/));
  const parts = String(npc.name).split(/\s+/).filter((w) => w.length > 3 && /^\p{Lu}/u.test(w) && !others.includes(w) && w !== town.name);
  return [String(npc.name), ...parts];
}

/** The lines that hold one of these words, whole. @param {string[]} lines @param {string[]} words */
export const namedIn = (lines, words) => lines.filter((l) => words.some((w) => new RegExp(`(?<!\\p{L})${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\p{L})`, 'u').test(l)));
