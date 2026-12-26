/**
 * printedLines.js: the lines a chapter of the printed dossier holds. The chapters' components use no hook, so the tree is
 * walked by calling each as a function; a Text is one line, the runs inside it joined.
 */

/** @param {any} node @param {string[]} [out] @returns {string[]} */
export function printedLines(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const child of node) printedLines(child, out); return out; }
  if (typeof node.type === 'function') return printedLines(node.type(node.props || {}), out);
  /** @type {string[]} */
  const inside = [];
  printedLines(node.props?.children, inside);
  if (node.type === 'TEXT') out.push(inside.join(''));
  else out.push(...inside);
  return out;
}

/**
 * The same lines, each label joined with its words: an entry of the printed dossier sets the label in a column of its own, so the two are two
 * Texts beside each other (the print's new look, 2026-12-26). @param {string[]} lines @returns {string[]}
 */
export function labelledLines(lines) {
  /** @type {string[]} */
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (/^[^:]+:$/.test(lines[i]) && i + 1 < lines.length) { out.push(`${lines[i]} ${lines[i + 1]}`); i += 1; } else out.push(lines[i]);
  }
  return out;
}
