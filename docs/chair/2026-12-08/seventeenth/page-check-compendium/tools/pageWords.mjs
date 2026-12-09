#!/usr/bin/env node
/**
 * pageWords.mjs: reading 3's word count of one page, base beside tip, read from the DOM (every text node under
 * `main`, each apart, case folded; text a reader hears but the eye does not, `.sr-only`, included), for a page whose printed text the proof tool reads only in part (the base's Institutions
 * page draws its cards lazily). On the tip every fold is opened first, so the same entries' words are compared.
 * Prints the words lost and the words added (case folded), each with its count.
 *
 *   node serveDist.mjs --dist <base work>/e2e --port 4311 &  node serveDist.mjs --dist <tip work>/e2e --port 4312 &
 *   node pageWords.mjs --base http://127.0.0.1:4311 --tip http://127.0.0.1:4312 --path /compendium/institutions [--width 1440]
 */
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { prepare, settle } from '../../../../../../e2e/support/pageProof.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../../..');
const a = {};
for (let i = 2; i < process.argv.length; i += 2) a[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const { chromium } = createRequire(join(ROOT, 'package.json'))('playwright');
const browser = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium' });
const WORD = /[A-Za-z][A-Za-z'’-]*/g;
const read = async (url) => {
  const ctx = await browser.newContext({ viewport: { width: Number(a.width || 1440), height: 900 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await prepare(page, { who: 'anon' }, null, `pw-${url}`);
  await page.goto(url + a.path, { waitUntil: 'load' }); await settle(page); await page.waitForTimeout(800);
  const text = await page.evaluate(() => { document.querySelectorAll('main details').forEach((d) => { d.open = true; }); const tw = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT); const out = []; let n; while ((n = tw.nextNode())) out.push(n.nodeValue); return out.join(' '); });
  await ctx.close();
  const m = new Map(); for (const w of (text.match(WORD) || []).map((x) => x.toLowerCase())) m.set(w, (m.get(w) || 0) + 1);
  return m;
};
const b = await read(a.base); const t = await read(a.tip);
const diff = (x, y) => [...x].map(([w, n]) => [w, n - (y.get(w) || 0)]).filter(([, d]) => d > 0).sort((p, q) => q[1] - p[1]);
const total = (m) => [...m.values()].reduce((s, n) => s + n, 0);
console.log(JSON.stringify({ path: a.path, width: Number(a.width || 1440), wordsBase: total(b), wordsTip: total(t), lost: diff(b, t), added: diff(t, b) }));
await browser.close();
