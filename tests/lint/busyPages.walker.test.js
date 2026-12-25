/**
 * busyPages.walker.test.js - @enforcement-walker: A PAGE THAT SAYS "WORKING" IS FREE AGAIN WHATEVER HAPPENED.
 *
 * An editing page used to switch its "working" off on the line after the await: anything that threw left every button of the page dead until it was loaded
 * again. So, in every component and hook: what is awaited while such a switch is on stands in a `try` that switches it off - in its `finally`, in its
 * `catch`, or on the road after a `catch` that lets nothing out - or carries a `.catch` of its own.
 */
import { describe, expect, test } from 'vitest';
import { parsed, sourceOf, sourcesUnder, walk } from '../helpers/sourceReading.js';

const SWITCH = /^set(?:Working|Busy|Saving|Exporting|Pressing|Running|Sending|Pending|Removing|Moving|Sharing)$/;
/** Is this the switch's call, and does it switch off? @param {any} node @returns {{ name: string, off: boolean } | null} */
function switched(node) {
  if (node?.type !== 'CallExpression' || node.callee.type !== 'Identifier' || !SWITCH.test(node.callee.name)) return null;
  const said = node.arguments[0];
  return { name: node.callee.name, off: !said || (said.type === 'Literal' && !said.value) };
}
/** Does a stretch of the source switch it off, itself or by a helper of this file that does? */
function switchesOff(/** @type {any} */ part, /** @type {string} */ name, /** @type {Set<string>} */ helpers) {
  let off = false;
  walk(part, (node) => {
    const own = switched(node);
    if (own?.off && own.name === name) off = true;
    if (node.type === 'CallExpression' && node.callee.type === 'Identifier' && helpers.has(node.callee.name)) off = true;
  });
  return off;
}

/** The awaits that can leave a page "working" for good. @param {string} source @returns {string[]} */
function leftWorking(source) {
  if (!/\bset(?:Working|Busy|Saving|Exporting|Pressing|Running|Sending|Pending|Removing|Moving|Sharing)\(/.test(source) || !source.includes('await')) return [];
  const tree = parsed(source);
  /** @type {Set<string>} */ const found = new Set();
  walk(tree, (fn) => {
    if (!/Function/.test(fn.type) || !fn.async) return;
    /** @type {any[]} */ const on = [];
    /** @type {any[]} */ const offs = [];
    /** @type {{ node: any, above: any[] }[]} */ const awaits = [];
    walk(fn.body, (node, above) => {
      if (above.some((n) => /Function/.test(n.type))) return; // a function inside it is judged by itself
      const own = switched(node);
      if (own) (own.off ? offs : on).push({ ...own, at: node.range[0], block: above.findLast((n) => n.type === 'BlockStatement') ?? fn.body });
      if (node.type === 'AwaitExpression') awaits.push({ node, above: [...above, node] });
    });
    for (const { name, at, block } of on) {
      /** @type {Set<string>} */ const helpers = new Set();
      walk(tree, (node) => {
        if (node.type === 'VariableDeclarator' && node.init && node.id.name && /Function|CallExpression/.test(node.init.type)
          && !node.init.async && !node.init.arguments?.[0]?.async && switchesOff(node.init, name, new Set())) helpers.add(node.id.name);
      });
      for (const { node, above } of awaits) {
        if (node.range[0] < at) continue;
        const own = source.slice(...node.argument.range);
        // switched off again on the way, in the stretch it was switched on in; or what is awaited switches it off itself; or lets nothing out
        if (offs.some((o) => o.name === name && o.at > at && o.at < node.range[0] && o.block === block) || /\bfinally\b/.test(own) && switchesOff(node.argument, name, helpers)) continue;
        if (/^Promise\.allSettled\(/.test(own)) continue;
        if (/\.catch\((?:[^()]|\([^()]*\))*\)$/.test(own)) continue;
        const safe = above.some((outer, i) => {
          if (outer.type !== 'TryStatement' || above[i + 1] !== outer.block) return false;
          if (outer.finalizer && switchesOff(outer.finalizer, name, helpers)) return true;
          if (!outer.handler) return false;
          if (switchesOff(outer.handler, name, helpers)) return true;
          let after = false;
          walk(fn.body, (n) => { const s = switched(n); if (s?.off && s.name === name && n.range[0] > outer.range[1]) after = true; });
          return after;
        });
        if (!safe) found.add(`${name}:${node.loc.start.line}`);
      }
    }
  });
  return [...found];
}

describe('a page that says "working" is free again', () => {
  test('nothing that is awaited can leave it so', () => {
    // the account, the staff and the founders' pages hold no dossier; the two calls awaited there answer a failure and never throw one
    const files = [...sourcesUnder('src/components').filter((file) => !/\/(?:account|admin|founders)\//.test(file)), ...sourcesUnder('src/hooks')];
    const found = files.flatMap((file) => leftWorking(sourceOf(file)).map((at) => `${file} ${at}`));
    // the right is read inside its own try (store/authSlice.js, refreshDossierEntitlement): it answers false
    expect(found).toEqual(['src/components/dossier/ExportUnlockDialog.jsx setBusy:67']);
  });

  test('the walker sees each form', () => {
    const page = (/** @type {string} */ body) => `function P() { const go = async () => { setWorking(true); ${body} }; }`;
    expect(leftWorking(page('const a = await ask(); setWorking(false); say(a);'))).toEqual(['setWorking:1']);
    expect(leftWorking(page('try { await ask(); } finally { say(); }'))).toEqual(['setWorking:1']);
    expect(leftWorking(page('try { await ask(); } catch { say(); }'))).toEqual(['setWorking:1']);
    expect(leftWorking(page('if (a) { await ask(); setWorking(false); } try { await ask(); } finally { setWorking(false); }'))).toEqual(['setWorking:1']);
    expect(leftWorking(page('try { await ask(); } finally { setWorking(false); }'))).toEqual([]);
    expect(leftWorking(page('try { ask(); } finally { setWorking(false); } setWorking(false); await more();'))).toEqual([]);
    expect(leftWorking(page('try { await ask(); } catch { say(); } setWorking(false);'))).toEqual([]);
    expect(leftWorking(page('const a = await ask().catch(() => null); setWorking(false);'))).toEqual([]);
  });
});
