/**
 * @vitest-environment jsdom
 *
 * mapStandaloneGate.test.js — the vendored map editor runs only as the product's own frame
 * (point 129, ruling 129-S12 (A)).
 *
 * THE BAR (the owner, 2026-12-02): no easily accessible manual way, on the website, to put a
 * seed in and generate. Opened at its bare address the map editor was a public generator that
 * takes a seed (a "Map seed" field, `?seed=`, a dropped `.map` file). It now runs only when it is
 * framed, the handshake names a product origin, and the browser's own report of the embedding
 * ancestor equals that handshake; every other case shows one sentence and generates nothing.
 *
 * In the idiom of mapForkXssChain.test.js the fork's functions are sliced out of its plain-script
 * source and run here against real inputs.
 */
import { describe, expect, test, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const read = (rel) => readFileSync(resolve(process.cwd(), rel), 'utf8');
const ORIGIN_SRC = read('public/map/sf-origin.js');
const MAIN_SRC = read('public/map/main.js');

/** The source of one top-level `function name(...) {...}`, brace-matched. */
function sliceFunction(src, name) {
  const start = src.indexOf(`function ${name}(`);
  expect(start, `anchor: ${name} is defined in the fork source`).toBeGreaterThan(-1);
  let depth = 0;
  for (let i = src.indexOf('{', start); i < src.length; i += 1) {
    if (src[i] === '{') depth += 1;
    else if (src[i] === '}') { depth -= 1; if (depth === 0) return src.slice(start, i + 1); }
  }
  throw new Error(`unbalanced ${name}`);
}

const productList = ORIGIN_SRC.match(/var SF_PRODUCT_ORIGINS = \[[^\]]*\];/)?.[0];
 
const verdict = new Function(`${productList}\n${sliceFunction(ORIGIN_SRC, 'sfMapFrameVerdict')}\nreturn sfMapFrameVerdict;`)();

const MAP = 'https://map.settlementforge.com';
const env = (over) => ({ framed: true, parentOrigin: null, selfOrigin: MAP, ancestorOrigin: null, referrer: '', ...over });

describe('the verdict: the product\'s frame, and nothing else', () => {
  test('anchor: the product origins are the production pair', () => {
    expect(productList).toContain("'https://settlementforge.com'");
    expect(productList).toContain("'https://www.settlementforge.com'");
  });

  test('the product\'s own frames run', () => {
    expect(verdict(env({ parentOrigin: 'https://settlementforge.com', ancestorOrigin: 'https://settlementforge.com' }))).toBe(true);
    expect(verdict(env({ parentOrigin: 'https://www.settlementforge.com', ancestorOrigin: 'https://www.settlementforge.com' }))).toBe(true);
    // the browsers that report no ancestor list fall back to the referrer's origin
    expect(verdict(env({ parentOrigin: 'https://settlementforge.com', referrer: 'https://settlementforge.com/' }))).toBe(true);
    // local development: the frame on the app's own origin, and a loopback parent
    expect(verdict(env({ selfOrigin: 'http://localhost:5173', parentOrigin: 'http://localhost:5173', ancestorOrigin: 'http://localhost:5173' }))).toBe(true);
    expect(verdict(env({ selfOrigin: 'http://127.0.0.1:4173', parentOrigin: 'http://localhost:5173', ancestorOrigin: 'http://localhost:5173' }))).toBe(true);
  });

  test('a visit to the bare address is refused, whatever the query string says', () => {
    expect(verdict(env({ framed: false, parentOrigin: 'https://settlementforge.com', ancestorOrigin: null }))).toBe(false);
    expect(verdict(env({ framed: false, parentOrigin: null }))).toBe(false);
  });

  test('a stranger\'s frame is refused: naming his own origin, or naming the product\'s', () => {
    expect(verdict(env({ parentOrigin: 'https://stranger.example', ancestorOrigin: 'https://stranger.example' }))).toBe(false);
    expect(verdict(env({ parentOrigin: 'https://settlementforge.com', ancestorOrigin: 'https://stranger.example' }))).toBe(false);
    expect(verdict(env({ parentOrigin: 'https://settlementforge.com', referrer: 'https://stranger.example/page' }))).toBe(false);
  });

  test('a frame whose ancestor cannot be read is refused (fails closed)', () => {
    expect(verdict(env({ parentOrigin: 'https://settlementforge.com', ancestorOrigin: null, referrer: '' }))).toBe(false);
    expect(verdict(env({ parentOrigin: 'not a url', ancestorOrigin: 'not a url' }))).toBe(false);
  });
});

describe('the handshake script, run whole at a bare address', () => {
  test('a top-level visit with a product handshake and a seed in the query is not the product\'s frame', () => {
    const dom = new JSDOM('<!doctype html><body></body>', {
      url: `${MAP}/map/index.html?parentOrigin=https%3A%2F%2Fsettlementforge.com&seed=123456789`,
      runScripts: 'outside-only',
    });
    dom.window.eval(ORIGIN_SRC);
    const contract = dom.window.__sfBridgeOrigin;
    expect(contract, 'anchor: the handshake ran').toBeTruthy();
    expect(contract.productFrame).toBe(false);
    expect(contract.parentOrigin, 'the bridge is handed no parent to talk to').toBeNull();
  });
});

describe('the editor\'s start-up and file drop ask the verdict first', () => {
   
  const build = new Function('window', 'document', 'handleKeydown', 'handleKeyup', `${sliceFunction(MAIN_SRC, 'sfIsProductFrame')}\n${sliceFunction(MAIN_SRC, 'sfRefuseOutsideProductFrame')}\nreturn sfRefuseOutsideProductFrame;`);

  test('outside the product\'s frame the editor is replaced by one sentence and the hotkeys are detached', () => {
    document.body.innerHTML = '<div id="optionsContainer"><input id="optionsSeed"></div>';
    const removed = vi.spyOn(document, 'removeEventListener');
    const keydown = () => {}; const keyup = () => {};
    const refuse = build({ __sfBridgeOrigin: { productFrame: false } }, document, keydown, keyup);
    expect(refuse()).toBe(true);
    expect(document.getElementById('optionsSeed')).toBeNull();
    expect(document.getElementById('sfRefusal')?.textContent).toBe('The map editor opens from inside SettlementForge.');
    expect(removed).toHaveBeenCalledWith('keydown', keydown);
    expect(removed).toHaveBeenCalledWith('keyup', keyup);
    removed.mockRestore();
  });

  test('inside the product\'s frame nothing is touched', () => {
    document.body.innerHTML = '<div id="optionsContainer"><input id="optionsSeed"></div>';
    const refuse = build({ __sfBridgeOrigin: { productFrame: true } }, document, () => {}, () => {});
    expect(refuse()).toBe(false);
    expect(document.getElementById('optionsSeed'), 'anchor: the editor is still there').not.toBeNull();
    expect(document.getElementById('sfRefusal')).toBeNull();
  });

  test('the start-up handler refuses before anything else, and the file drop asks the verdict', () => {
    const startUp = MAIN_SRC.slice(MAIN_SRC.indexOf('document.addEventListener("DOMContentLoaded", async () => {'));
    expect(startUp.length, 'anchor: the start-up handler was found').toBeGreaterThan(100);
    const firstStatement = startUp.split('\n')[1].trim();
    expect(firstStatement).toBe('if (sfRefuseOutsideProductFrame()) return;');
    const drop = MAIN_SRC.slice(MAIN_SRC.indexOf('document.addEventListener("drop", function (e) {'));
    expect(drop.length, 'anchor: the drop handler was found').toBeGreaterThan(100);
    expect(drop.split('\n').slice(1, 5).map((l) => l.trim())).toContain('if (!sfIsProductFrame()) return; // point 129 (129-S12 (A)): no file loads outside the product\'s frame');
  });

  test('inside the product\'s frame a dropped FILE never loads (it set the editor\'s seed from the file)', () => {
    const start = MAIN_SRC.indexOf('document.addEventListener("drop", function (e) {');
    const end = MAIN_SRC.indexOf('})();', start);
    const handler = MAIN_SRC.slice(start, end);
    expect(handler.includes("getData('application/settlementforge')"), 'anchor: the palette drop is still handled').toBe(true);
    expect(handler.includes('getAsFile(')).toBe(false);
    expect(handler.includes('uploadMap(')).toBe(false);
  });
});
