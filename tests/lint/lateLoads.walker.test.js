/**
 * lateLoads.walker.test.js - @enforcement-walker: A FILE THAT DID NOT ARRIVE IS ASKED FOR AGAIN.
 *
 * Two ways a lost connection used to stand for the whole visit: a rejected `import()` kept by its loader, and a rejected part kept by React.lazy.
 *   1. a promise of an `import()` that is kept outside its function lets go of a rejection (lib/loadOnce.js, or a catch that empties it);
 *   2. a part of a page is made late by lib/lazyAgain.js or createRetryableLazy, never by React.lazy itself.
 */
import { describe, expect, test } from 'vitest';
import { parsed, sourceOf, sourcesUnder, walk } from '../helpers/sourceReading.js';

const SOURCES = sourcesUnder('src').filter((file) => !file.endsWith('.generated.js') && !file.startsWith('src/data/'));

/** The kept promises of an import that nothing empties again. @param {string} source @returns {string[]} */
function keptForGood(source) {
  if (!source.includes('import(')) return [];
  /** @type {string[]} */
  const kept = [];
  walk(parsed(source), (node, above) => {
    if (node.type !== 'AssignmentExpression' || node.left.type !== 'Identifier' || !above.some((n) => /Function/.test(n.type))) return;
    const text = source.slice(...node.right.range);
    if (!/^\s*(?:Promise\.all\(\s*\[\s*)?import\(/.test(text) && !/^\(async \(\) => \{[\s\S]*\bimport\(/.test(text)) return;
    const name = node.left.name;
    // kept outside the function that asks: declared at the head of the file or of a maker of loaders
    if (above.some((n) => n.type === 'BlockStatement' && n.body.some((/** @type {any} */ s) => s.type === 'VariableDeclaration'
      && s.declarations.some((/** @type {any} */ d) => d.id.name === name)))) return;
    if (!new RegExp(`\\b${name} = null`).test(text)) kept.push(`${name}:${node.loc.start.line}`);
  });
  return kept;
}

describe('a file that did not arrive is asked for again', () => {
  test('no loader keeps a rejected import', () => {
    const found = SOURCES.flatMap((file) => keptForGood(sourceOf(file)).map((at) => `${file} ${at}`));
    expect(found).toEqual([]);
  });

  test('no part of a page is made late by React.lazy itself', () => {
    const own = ['src/lib/lazyAgain.js', 'src/store/campaignRuntimeView.js'];
    const found = SOURCES.filter((file) => !own.includes(file) && /import (?:React, )?\{[^}]*\blazy\b[^}]*\} from 'react'|\bReact\.lazy\(/.test(sourceOf(file)
      .replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')));
    expect(found).toEqual([]);
    // the form that stands in its place is really used
    expect(SOURCES.filter((file) => sourceOf(file).includes('lazyAgain as lazy')).length).toBeGreaterThan(30);
  });

  test('the walker sees each form', () => {
    expect(keptForGood("let p = null; function a() { return (p ||= import('./x.js')); }")).toEqual(['p:1']);
    expect(keptForGood("let p; const a = () => { if (!p) p = import('./x.js').then((m) => m.y); return p; };")).toEqual(['p:1']);
    expect(keptForGood("let p = null; function a() { return (p ||= import('./x.js').catch((e) => { p = null; throw e; })); }")).toEqual([]);
    expect(keptForGood("async function a() { let p; p = import('./x.js'); return p; }")).toEqual([]);
  });
});
