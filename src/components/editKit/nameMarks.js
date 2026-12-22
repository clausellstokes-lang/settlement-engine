import { linkMentions } from '../../domain/dossier/linkMentions.js';

/**
 * editKit/nameMarks.js: A NAME IN A FIELD WEARS THE LINK'S LINE (the owner's words of 2026-12-22, about 16:01 UTC: a press on a name at the
 * right "simply inserts the text (with link and formatting) into the field where # started"). The names that will be links on the
 * settlement's page (MakerWords.jsx: the first time each stands in its paragraph, none inside a link of the maker's own) carry the same thin
 * line while one still writes. The browser draws it over ranges of the text (editKitPage.css, `::highlight(ek-name)`): no element goes into
 * the field, so nothing is stored and the writing mark never meets one. A browser without that drawing shows the words alone.
 */
const NAME = 'ek-name';
const PARAGRAPH = new Set(['P', 'LI', 'H3', 'H4', 'DIV']);

/** @param {HTMLElement} area @param {object|null} index the names' index, its houses by their printed names too @returns {Range[]} */
export function nameRanges(area, index) {
  /** @type {Range[]} */
  const out = [];
  /** @param {Node} node @param {Set<string>} seen */
  const walk = (node, seen) => {
    if (node.nodeType === 3) {
      let at = 0;
      for (const seg of linkMentions(node.nodeValue || '', index)) {
        const from = at;
        at += seg.value.length;
        if (seg.type !== 'link' || seen.has(String(seg.id))) continue;
        seen.add(String(seg.id));
        const range = document.createRange();
        range.setStart(node, from);
        range.setEnd(node, at);
        out.push(range);
      }
      return;
    }
    if (node.nodeType !== 1 || /** @type {Element} */ (node).tagName === 'A') return;
    const run = PARAGRAPH.has(/** @type {Element} */ (node).tagName) ? new Set() : seen;
    for (const child of node.childNodes) walk(child, run);
  };
  const top = new Set();
  for (const child of area.childNodes) walk(child, top);
  return out;
}

/**
 * Draws the line anew under one field's names, and takes away the one it drew before.
 * @param {HTMLElement|null} area null where the field leaves @param {object|null} index @param {Range[]} before what this field drew last
 * @returns {Range[]} what it draws now
 */
export function markNames(area, index, before) {
  const kept = typeof CSS === 'undefined' ? null : /** @type {any} */ (CSS).highlights;
  const Drawn = /** @type {any} */ (globalThis).Highlight;
  if (!kept || !Drawn) return [];
  const drawn = kept.get(NAME) || new Drawn();
  kept.set(NAME, drawn);
  for (const range of before) drawn.delete(range);
  const now = area && index ? nameRanges(area, index) : [];
  for (const range of now) drawn.add(range);
  return now;
}
