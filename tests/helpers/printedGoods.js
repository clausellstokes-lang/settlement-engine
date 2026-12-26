/**
 * printedGoods.js: the three lists of goods the Economics chapter of the printed dossier sets under "Trade profile" (the print's new look,
 * 2026-12-26): Exports and Imports side by side, each good a line, a mark behind it where it carries one and the key to the marks under the
 * list; then what is produced locally, in columns.
 */
import { printedLines } from './printedLines.js';

/** Every element whose component bears that name, function components executed. @param {any} node @param {string} name @param {any[]} [out] @returns {any[]} */
function named(node, name, out = []) {
  if (node == null || typeof node !== 'object') return out;
  if (Array.isArray(node)) { for (const n of node) named(n, name, out); return out; }
  if (typeof node.type === 'function') { if (node.type.name === name) out.push(node); return named(node.type(node.props || {}), name, out); }
  return named(node.props?.children, name, out);
}

/**
 * The goods as a reader sees them, without their marks; a list that says in words that it is empty holds none. null where the chapter prints no trade.
 * @param {any} tree the chapter @returns {{ exports: { head: string|null, items: string[] }, imports: { head: string|null, items: string[] }, local: { head: string|null, items: string[] } } | null}
 */
export function printedGoods(tree) {
  const lists = named(tree, 'GoodsList');
  if (!lists.length) return null;
  const listOf = (/** @type {string} */ title) => {
    const node = lists.find((n) => n.props.title === title);
    if (!node) return { head: null, items: [] };
    const [head, ...lines] = printedLines(node);
    return { head, items: node.props.items.length ? lines.filter((l) => !/^[*†‡§] /.test(l)).map((l) => l.replace(/ [†‡§]$/, '')) : [] };
  };
  const all = printedLines(tree); const at = all.indexOf('Produced locally');
  const local = named(tree, 'WordColumns').flatMap((n) => printedLines(n));
  return { exports: listOf('Exports'), imports: listOf('Imports'), local: { head: at > -1 ? all[at] : null, items: local } };
}
