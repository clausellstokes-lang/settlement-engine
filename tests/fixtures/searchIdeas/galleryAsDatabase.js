/** galleryAsDatabase.js: the order and the finding of migration 269 under "relevant", over plain rows, for the proof (searchIdeasProof.test.js). */
import { foldSearchText } from '../../../src/domain/dossier/dossierSearchMatch.js';

const SIZES = new Set(['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']);
const read = (/** @type {unknown} */ t) => ` ${foldSearchText(String(t ?? '').replace(/<[^>]*>/g, ' ')).replace(/[^\p{L}\p{N}']+/gu, ' ').trim()} `;
const holds = (/** @type {string} */ text, /** @type {string} */ w) => text.includes(w.length < 4 ? ` ${w} ` : ` ${w}`) || text.includes(` ${w}s `);

/**
 * @param {ReadonlyArray<{ name: string, tier: string, terrain: string, description: string, tags?: string[], votes?: number }>} rows
 * @param {string} typed @param {{ words: string[], related: string[] }} more @returns {{ n: string, r?: 1 }[]}
 */
export function galleryAsDatabase(rows, typed, { words, related }) {
  const said = foldSearchText(typed);
  if (!said) return rows.map((r) => ({ n: r.name }));
  const all = [...words.map((w) => ({ w, only: false })), ...related.map((w) => ({ w, only: true }))].slice(0, 12);
  const found = rows.map((r) => {
    const texts = { name: read(r.name), tags: read([...(r.tags || []), r.tier, r.terrain].join(' | ')), text: read(r.description) };
    const held = all.map(({ w, only }, i) => ({ only, at: 1 - i * 0.05, held: holds(texts.name, w) || holds(texts.tags, w) ? 2 : !SIZES.has(w) && holds(texts.text, w) ? 1 : 0 }));
    const sum = (/** @type {boolean} */ only) => held.reduce((n, h) => n + (h.only === only ? h.at * h.held : 0), 0);
    const words = sum(false);
    const enough = words > 0 || held.reduce((n, h) => n + (h.only ? h.held : 0), 0) >= 3; // one related word in a long text is a chance, and two are still thin
    const has = (/** @type {string} */ t) => foldSearchText(t).includes(said);
    return { r, at: has(r.name) ? 3 : (r.tags || []).some(has) ? 2 : has(r.description) ? 1 : 0, words, related: enough ? sum(true) : 0 };
  });
  const votes = (/** @type {any} */ x) => Math.min((x.r.votes || 0) * 6, 120);
  const strong = found.filter((x) => x.at || x.words).sort((a, b) => b.at - a.at || (b.words + b.related / 2) - (a.words + a.related / 2) || votes(b) - votes(a));
  const weak = found.filter((x) => !x.at && !x.words && x.related).sort((a, b) => b.related - a.related || votes(b) - votes(a)).slice(0, strong.length > 3 ? 0 : 5);
  return [...strong.map((x) => ({ n: x.r.name })), ...weak.map((x) => ({ n: x.r.name, r: /** @type {1} */ (1) }))];
}
