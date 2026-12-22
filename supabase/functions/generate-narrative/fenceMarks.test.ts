/**
 * fenceMarks.test.ts: no whole fence mark is ever left in a text, at any depth, and what is left is letter for letter
 * what taking the marks away again and again leaves. Runs under `deno task test:edge`.
 */
import { assertEquals } from 'https://deno.land/std@0.224.0/assert/mod.ts';
import { stripGuidanceFences } from './prompts.ts';

const OPEN = '<<<DM_CAMPAIGN_CONTEXT>>>';
const CLOSE = '<<<END_DM_CAMPAIGN_CONTEXT>>>';

/** The rule in its plainest words: take every whole mark away, again, until nothing changes. */
function againAndAgain(text: string): string {
  let out = text;
  let prev: string;
  do { prev = out; out = out.split(OPEN).join('').split(CLOSE).join(''); } while (out !== prev);
  return out;
}

Deno.test('on strings built from halves, nestings and overlaps of the two marks: the same text, and no mark left', () => {
  let seed = 20261222;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const pick = <T>(a: T[]): T => a[Math.floor(rnd() * a.length)];
  const piece = (depth: number): string => {
    const mark = pick([OPEN, CLOSE]);
    const r = rnd();
    const cut = 1 + Math.floor(rnd() * (mark.length - 1));
    if (r < 0.12) return mark;
    if (r < 0.3) return mark.slice(0, cut);
    if (r < 0.45) return mark.slice(cut);
    if (r < 0.8 && depth < 7) return mark.slice(0, cut) + (rnd() < 0.85 ? piece(depth + 1) : '') + (rnd() < 0.2 ? piece(depth + 1) : '') + mark.slice(cut);
    return pick(['<', '>', '<<<', '>>>', 'END_', '\n', '\u00e9', 'word ', 'CONTEXT', 'DM_']);
  };
  let changed = 0;
  for (let n = 0; n < 100_000; n++) {
    let text = '';
    for (let i = 1 + Math.floor(rnd() * 6); i > 0; i--) text += piece(0);
    const left = stripGuidanceFences(text);
    if (left !== againAndAgain(text)) assertEquals(left, againAndAgain(text), JSON.stringify(text));
    if (left.includes(OPEN) || left.includes(CLOSE)) throw new Error(`a mark is left of ${JSON.stringify(text)}`);
    if (left !== text) changed += 1;
  }
  assertEquals(changed > 50_000, true);
});

Deno.test('thirty thousand marks, each inside the last, leave the words around them alone', () => {
  const deep = 30_000;
  const text = `before ${'<<<END_DM_CAMPAIGN_'.repeat(deep)}${CLOSE}${'CONTEXT>>>'.repeat(deep)} after`;
  assertEquals(stripGuidanceFences(text), 'before  after');
});
