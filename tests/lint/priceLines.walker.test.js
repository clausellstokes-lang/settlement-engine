/**
 * priceLines.walker.test.js: A SENTENCE THAT STATES A PRICE IS TIED TO THE PRICES THE SETTLEMENT HOLDS.
 *
 * The sentences under src/data, src/generators and src/domain are read off the source. One that says what goods cost against their
 * usual price ("dear", "prices have risen", "costs more every week") is in order where
 *   it is said over on the stored prices (`src/domain/display/priceLines.js :: PRICE_LINES`, the sentence or the clause of it), or
 *   its own row declares a price fact (`dear: bread`, `dear any`, `prices steady`; the state prose's in its marks), or
 *   it stands in ALLOWED below with the reason.
 * An entry of ALLOWED that covers nothing is red, and so is a key of PRICE_LINES that no writer spells.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as acorn from 'acorn';
import { describe, expect, test } from 'vitest';
import { PRICE_LINES } from '../../src/domain/display/priceLines.js';
import { DOSSIER_STATE_PROSE_ECONOMY as ECONOMY } from '../../src/data/dossierStateProse/economy.generated.js';
import { UNMOUNTED_BLOCKS } from '../../src/domain/display/stateProse/dossierMounts.js';
import { parseAtom } from '../../src/domain/facts/factVocabulary.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const HOME = 'src/domain/display/priceLines.js';

const LEVEL = '(?:high|higher|low|lower|up|down|risen|rising|climbed|climbing|climb|doubled|gone|steady|started|moved|every)';
const CLAIM = new RegExp([
  String.raw`\bdear(?:er)?\b(?! (?:to|friend|sir|madam))`,
  String.raw`\b(?:quadrupled?|tripled?)\b`,
  String.raw`\bprices? (?:of [\w{} ]+ )?(?:is|are|has|have|had|was|were|holds?|climbs?|rises?|goe?s?|keeps?) (?:\w+ )?${LEVEL}\b`,
  String.raw`\b(?:high|higher|rising|soaring|steady) prices?\b`,
  String.raw`\bprices? (?:climb|rise|spike)s?\b`,
  String.raw`\bspiked the price\b`,
  String.raw`\bcosts? (?:more|less|double|twice|half) (?:every|each|than (?:usual|it did|they did))`,
  String.raw`\bdoubled in price\b`,
  String.raw`\bpriced beyond\b`,
  String.raw`\bprice is still fair\b`,
  String.raw`\bcannot afford what is on\b`,
].join('|'), 'i');
const PRICE_ATOM = /^(?:no )?(?:very dear: .+|dear: .+|cheap: .+|dear food|dear any|prices steady)$/;

/** Whole files and folders whose sentences a settlement's own page does not say of its prices. */
const ALLOWED_PLACES = Object.freeze({
  'src/domain/worldPulse/': 'the Realm: its own markets',
  'src/domain/certification/': 'the program\'s own books, on no page',
  'src/domain/display/newsVoice': 'the Realm\'s news',
  'src/domain/display/marketPrices.js': 'the Realm\'s markets, off its own stock bands',
  'src/domain/regionalGraph.js': 'the Realm: what a road between two settlements carries',
  'src/domain/display/causeConjunctionRole/': 'the Realm: why a person moved against another; the price is of a favour or a rite',
  'src/data/dossierCausalProse.generated.js': 'the Realm: one settlement\'s news in another',
  'src/data/dossierStateProse/warFaith.generated.js': 'the Realm\'s wars',
  'src/data/readyLines/': 'lines the maker chooses from, said of any settlement',
  'src/domain/search/themes/': 'the word tables of the searches: what a typed word leads to, printed on no page',
});

/** Single sentences, by a piece of their text. */
const ALLOWED_LINES = Object.freeze({
  'what is made from it grows dearer or is no longer sold': 'the rule itself, told in the Compendium of every settlement',
  'Buy almost anything. Price is low.': 'what a fence pays, one house\'s own price',
  'fetch a high price': 'what the best furs are worth in any season',
  'fetches a high price': 'what good fur is worth in any season: the plain line of the same house (2026-12-26)',
  'its upkeep dear': 'what the house costs to keep, not a good',
  'at triple the official price after dark': 'the black market\'s own price; the owner\'s table keeps it',
  'and the price has been rising': 'the price of being smuggled out, not a good',
  'when grain is dear': 'a secret, matched by its text: what the person does in such a season',
  'when flour is dear': 'a secret, matched by its text: what the person does in such a season',
  'sells it dear when the shortage comes': 'a secret, matched by its text: what the person does in such a season',
  'the price goes up before winter': 'how one seller trades, every year',
  'while the price is still fair': 'a want, said over where the good is dear (`generators/settlePriceLines.js`)',
  'the smugglers ask a high price for them': 'the black market\'s own price; the owner\'s table keeps it',
  'is sold to them dear': 'what the army\'s buyers are charged, not the market\'s price',
  'the price of it is going up': 'the price of a gang\'s quiet, not a good',
  // 2026-12-25, the pass over every sentence: eight lines left with the words that named a price; two are allowed
  'are sold in secret at very high prices.': 'the black market\'s own price, told only in a crisis of food',
  'what is made from it grows dearer or is no longer sold.': 'the Compendium tells what taking off an import does; no settlement\'s prices',
  'or what it is made of is dear.': 'the Compendium says what "Dearer" means; no settlement\'s prices',
  'Smugglers become essential': 'the Realm: a power\'s answer to a blockade',
  'Flour prices rise.': 'the Realm: what a thing left alone comes to',
  // what the powers say (src/data/powerSays/)
  'everyone says yes, dear.': 'a word to a person, no price',
  'Their prices go up and it': 'a merchant\'s remark on what the artisans charge, said in any season',
  's always dearer.': 'a merchant\'s remark on one buyer\'s cousin',
  'run out of the dear ones. Nobody wants the cheap ones.': 'a merchant\'s remark on their own cart where people have money',
});

/** The state prose no page draws: the market block (`dossierMounts.js` holds it dark) and the pools of a good's scarcity. */
const DARK = Object.entries(ECONOMY).flatMap(([id, block]) => Object.entries(block.pools || {})
  .filter(([key]) => key.startsWith('SCARCITY: ') || (id === 'DS-ECO-4' && UNMOUNTED_BLOCKS.includes(id))))
  .flatMap(([key, rows]) => [key, ...rows.map((r) => r.text)]);

const files = (dir) => readdirSync(join(ROOT, dir), { withFileTypes: true }).flatMap((e) => {
  const rel = `${dir}/${e.name}`;
  return e.isDirectory() ? files(rel) : e.name.endsWith('.js') ? [rel] : [];
});

const keyOf = (p) => p?.key?.name ?? p?.key?.value;
/** Each sentence of one source text that states a price: `{ text, line, tied }`. */
export function claimsIn(source) {
  if (!CLAIM.test(source)) return [];
  const out = [];
  const walk = (node, tied) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach((n) => walk(n, tied)); return; }
    let held = tied;
    if (node.type === 'ObjectExpression' && node.properties.some((p) => ['needs', 'excludes', 'marks', 'text', 'line'].includes(keyOf(p)))) {
      held = node.properties.filter((p) => ['needs', 'excludes', 'marks'].includes(keyOf(p)))
        .some((p) => (p.value.elements || []).some((e) => typeof e?.value === 'string' && PRICE_ATOM.test(e.value)));
    }
    const text = node.type === 'Literal' && typeof node.value === 'string' ? node.value : node.type === 'TemplateElement' ? node.value.cooked : null;
    if (text && /\s/.test(text) && !PRICE_ATOM.test(text) && text !== 'very dear' && CLAIM.test(text)) out.push({ text, line: node.loc.start.line, tied: held });
    for (const k of Object.keys(node)) if (k !== 'loc' && k !== 'type') walk(node[k], held);
  };
  walk(acorn.parse(source, { ecmaVersion: 'latest', sourceType: 'module', locations: true }), false);
  return out;
}

const KEYS = Object.keys(PRICE_LINES);
const sources = ['src/data', 'src/generators', 'src/domain'].flatMap(files).filter((f) => f !== HOME).map((rel) => ({ rel, source: readFileSync(join(ROOT, rel), 'utf8') }));
const claims = sources.flatMap(({ rel, source }) => claimsIn(source).map((c) => ({ rel, ...c })));
/** The sentence less every clause that is said over: what is left must state no price. */
const leftOver = (text) => KEYS.reduce((t, k) => t.split(k).join(' '), text);

describe('a sentence that states a price', () => {
  test('is said over on the stored prices, declares a price fact, or is allowed with its reason', () => {
    const loose = claims.filter((c) => !c.tied && CLAIM.test(leftOver(c.text))
      && !Object.keys(ALLOWED_PLACES).some((p) => c.rel.startsWith(p)) && !Object.keys(ALLOWED_LINES).some((t) => c.text.includes(t))
      && !DARK.some((t) => t === c.text));
    expect(loose.map((c) => `${c.rel}:${c.line} ${c.text}`)).toEqual([]);
  });

  test('every allowance covers a sentence that needs it', () => {
    const open = claims.filter((c) => !c.tied);
    const unused = [
      ...Object.keys(ALLOWED_PLACES).filter((p) => !open.some((c) => c.rel.startsWith(p))),
      ...Object.keys(ALLOWED_LINES).filter((t) => !open.some((c) => c.text.includes(t))),
    ];
    expect(unused).toEqual([]);
  });

  test('every sentence said over is spelled so by its writer', () => {
    const spelled = sources.map(({ source }) => source.replace(/\\'/g, "'"));
    expect(KEYS.filter((k) => !spelled.some((s) => s.includes(k)))).toEqual([]);
  });

  test('every price fact it asks is a word of the vocabulary, and each sentence ends in a line that always holds', () => {
    for (const [said, lines] of Object.entries(PRICE_LINES)) {
      const last = lines[lines.length - 1];
      expect([last.needs || [], last.excludes || []].flat(), said).toEqual([]);
      for (const atom of lines.flatMap((l) => [...(l.needs || []), ...(l.excludes || [])])) {
        expect(PRICE_ATOM.test(atom), atom).toBe(true);
        expect(parseAtom(atom), atom).toBeTruthy();
      }
    }
  });

  test('no line said in its place calls a good dear, or names a step below the page\'s words', () => {
    const said = Object.values(PRICE_LINES).flat().map((l) => l.text);
    expect(said.filter((t) => /\bdear(?:er)?\b|half as much again|\ba (?:little|bit) more\b|\u2014/i.test(t))).toEqual([]);
  });

  test('the reader sees a loose sentence, and passes one that declares', () => {
    expect(claimsIn("export const A = [{ text: 'Bread is dear here.', needs: ['market'] }];").map((c) => c.tied)).toEqual([false]);
    expect(claimsIn("export const A = [{ text: 'Bread is dear here.', needs: ['market', 'dear: bread'] }];").map((c) => c.tied)).toEqual([true]);
    expect(claimsIn("export const A = 'She is dear to them.';")).toEqual([]);
  });
});
