/**
 * THE JUDGE OF THE PLAYER'S WORDS (the lane SEARCH WORDS of 2026-12-25): what of one settlement answers each word of playersWords.js,
 * read off the dossier's own list of things by the row's hand-written pattern, never off what the search found. One reading for the
 * proof (docs/chair/2026-12-25/search-words/proof.mjs) and for the test (tests/domain/dossier/dossierSearchPlayers.test.js).
 */
import { PLAYERS_WORDS, SEAT } from './playersWords.js';

/** The families whose own noun is a right answer to a word that asks for the family. */
const ASKED_BY_NOUN = new Set(['rumour', 'hook', 'tradition', 'crisis', 'tension', 'conflict', 'event']);
const patterns = new Map();
/** The row's pattern, from the start of a word. @param {RegExp} p */
const begins = (p) => { if (!patterns.has(p)) patterns.set(p, new RegExp(`(?<![a-z0-9])(?:${p.source})`)); return patterns.get(p); };

/**
 * The right answers of one row among a settlement's things, by their keys.
 * @param {{ named: RegExp | 'SEAT', text?: RegExp }} row @param {any[]} things @param {(o: any) => { names: string[], kinds: string[], nouns: string[], text: string }} foldedOf
 */
export function rightAnswers(row, things, foldedOf) {
  const seat = things.find((o) => o.type === 'seat');
  return new Set(things.filter((o) => {
    if (row.named === SEAT) return o === seat || (o.type === 'npc' && o.names.includes(seat?.meta.holder)) || (o.type === 'faction' && o.names.includes(seat?.meta.power));
    const f = foldedOf(o);
    const label = [...f.names.map((n) => n.replace(/^(?:the|a) /, '')), ...f.kinds, ...(ASKED_BY_NOUN.has(o.type) ? f.nouns : [])].join(' \u0001 ');
    // the past and a plot hook only mention a thing, but where the row asks for the past or for work
    const mentions = (o.type === 'event' && !/histor|\bwar\\b|plague|famine/.test(row.named.source)) || (o.type === 'hook' && !/plot hook/.test(row.named.source));
    return (!mentions && begins(row.named).test(label)) || (!!row.text && begins(row.text).test(f.text));
  }).map((o) => o.key));
}

/**
 * Every word asked of one settlement: 'not there', 'NOTHING' (it is there and no result at all), 'MISSED' (results, and no right one),
 * 'WRONG FIRST' (a right one, and another thing before it) or 'right'.
 * @param {any[]} things @param {(o: any) => any} foldedOf @param {(word: string) => any[]} ask  the results of one word, best first
 * @returns {Array<{ word: string, verdict: string, hits: any[], right: Set<string> }>}
 */
export function judge(things, foldedOf, ask) {
  return PLAYERS_WORDS.flatMap((row) => {
    const right = rightAnswers(row, things, foldedOf);
    return row.words.map((word) => {
      const hits = ask(word);
      const verdict = !right.size ? 'not there' : !hits.length ? 'NOTHING' : !hits.some((o) => right.has(o.key)) ? 'MISSED' : !right.has(hits[0].key) ? 'WRONG FIRST' : 'right';
      return { word, verdict, hits, right };
    });
  });
}
