/**
 * sourceReading.js - what the walkers of the reports read of the source: every file parsed once, with the function each piece stands in.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import * as espree from 'espree';

const ROOT = process.cwd();

/** @param {string} dir @returns {string[]} the source files under it, from the root */
export function sourcesUnder(dir) {
  return readdirSync(join(ROOT, dir), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.jsx?$/.test(entry.name))
    .map((entry) => relative(ROOT, join(entry.parentPath, entry.name)).split('\\').join('/')).sort();
}

/** @param {string} source @returns {any} */
export const parsed = (source) => espree.parse(source, { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true }, loc: true, range: true });

/** @param {string} file */
export const sourceOf = (file) => readFileSync(join(ROOT, file), 'utf8');

/**
 * Every node of a tree, with the nodes it stands in, nearest last.
 * @param {any} node @param {(node: any, above: any[]) => void} visit @param {any[]} [above]
 */
export function walk(node, visit, above = []) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { for (const one of node) walk(one, visit, above); return; }
  if (typeof node.type !== 'string') return;
  visit(node, above);
  const inside = [...above, node];
  for (const key of Object.keys(node)) if (key !== 'loc' && key !== 'range') walk(node[key], visit, inside);
}

/** The name a function goes by: its own, or of what it is kept in. @param {any[]} above @returns {string} */
export function namedIn(above) {
  for (let i = above.length - 1; i >= 0; i -= 1) {
    const node = above[i];
    if (!/Function/.test(node.type)) continue;
    if (node.id?.name) return node.id.name;
    for (let j = i - 1; j >= 0 && j >= i - 3; j -= 1) {
      const holder = above[j];
      if (holder.type === 'VariableDeclarator' && holder.id.name) return holder.id.name;
      if (holder.type === 'Property' && holder.key.name) return holder.key.name;
      if (holder.type === 'MethodDefinition' && holder.key.name) return holder.key.name;
    }
  }
  return 'the file';
}
