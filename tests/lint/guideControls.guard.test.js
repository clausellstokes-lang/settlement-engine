/**
 * guideControls.guard.test.js: THE GUIDE NAMES A CONTROL EXACTLY AS ITS PAGE PRINTS IT (T-48 point 3 (h); T-49 point 3
 * (j) and point 10 (g); STRICT I 1, the strict pass's unit I, 2026-12-16).
 *
 * The Guide (`src/components/HowToUse.jsx`) puts every control it names in quotation marks through its `<Q>` part, and
 * names every Compendium section it links in `COMPENDIUM_TABS`. Each such word is a key of `GUIDE_CONTROLS` (or the
 * Compendium's file below), which names the ONE file that prints it; this guard finds the word there as a literal of
 * that file's source (a string or JSX text, quoted or between tags).
 *
 * A WORD ANOTHER LANE PRINTS AND THIS TREE DOES NOT YET stands in ONE SHRINK-ONLY REGISTER
 * (`guideControls.register.json`) with that lane, until the join; the register is empty at the join.
 *
 * THIS FILE REDS WHEN: the Guide quotes a word `GUIDE_CONTROLS` does not hold; a word is not printed by its file and
 * is not a row of the register; a row of the register is printed by its file now (the row leaves: the register only
 * shrinks); the register grows past its ceiling; a row names no lane; the reader of `<Q>` finds nothing (anti-vacuity).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';
import { GUIDE_CONTROLS, COMPENDIUM_TABS } from '../../src/components/HowToUse.jsx';
import { t } from '../../src/copy/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (rel) => readFileSync(join(ROOT, rel), 'utf8');
const REGISTER = JSON.parse(read('tests/lint/guideControls.register.json'));

/** THE CEILING: the register's rows. It only falls: 10 at its first push, 0 since the seventh merge (the join). */
const CEILING = 0;

/** The file that prints the Compendium's section names (its tiles and its pages' heads). */
const COMPENDIUM_FILE = 'src/domain/compendium/sectionLists.js'; // RE-AIMED at the join: the sections' names moved there (new-words-18)

/** Every word the Guide's source puts in `<Q>`, an entity decoded (`&amp;` is `&`). */
function quotedWords(src) {
  return [...src.matchAll(/<Q>([^<{}]+)<\/Q>/g)].map((m) => m[1].replace(/&amp;/g, '&').trim());
}

/**
 * An entry names one source or several, each of which must print the word: a path (the word a literal of that file), or
 * `{ file, key }` (that file renders the copy key `t('<key>')`, and the key reads the word: the chair's order of 14:42 UTC on
 * 2026-12-16, after a template's string stood in the copy file while no page read it any more), or `{ file, template, key }`
 * (that file holds the template, a word with a copy key's words at its end, in small letters, and the two together read the word).
 */
const sourcesOf = (e) => [].concat(e);
const fileOf = (e) => sourcesOf(e).map((x) => (typeof x === 'string' ? x : x.file));
const rendersKey = (src, key) => new RegExp(`\\bt\\(\\s*['"\`]${key.replace(/\./g, '\\.')}['"\`]`).test(src);

/** Does an entry of the two object forms print `word`? */
const formPrints = (x, word) => (x.template
  ? read(x.file).includes(x.template) && x.template.replace(/\$\{.*\}$/, t(x.key).toLowerCase()) === word
  : rendersKey(read(x.file), x.key) && t(x.key) === word);

/** Is `word` printed by the source `src`: a string literal of it, or JSX text that is exactly it. */
function prints(src, word) {
  const esc = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const jsxWord = esc.replace(/&/g, '(?:&|&amp;)');
  return new RegExp(`['"\`]${esc}['"\`]`).test(src) || new RegExp(`>\\s*${jsxWord}\\s*<`).test(src);
}

const guideSrc = read('src/components/HowToUse.jsx');
const QUOTED = quotedWords(guideSrc);
/** The Compendium's custom content section, linked by the Guide while its door is open (the chair's X-12 2 (j)). */
const CUSTOM_LINK = guideSrc.match(/href="\/compendium\?mode=custom">([^<]+)<\/a>/)?.[1];
const NAMED = [
  ...new Set(QUOTED).values(),
].map((word) => ({ word, entry: GUIDE_CONTROLS[word], file: GUIDE_CONTROLS[word] && fileOf(GUIDE_CONTROLS[word])[0] }))
  .concat(COMPENDIUM_TABS.map(([, word]) => ({ word, file: COMPENDIUM_FILE })))
  .concat(CUSTOM_LINK ? [{ word: CUSTOM_LINK, file: COMPENDIUM_FILE }] : []);
const registered = (word, file) => REGISTER.rows.find((r) => r.word === word && r.file === file);

describe('the Guide names every control exactly as its page prints it', () => {
  test('the reader is live: it finds the quoted controls and the Compendium links (anti-vacuity)', () => {
    expect(QUOTED.length).toBeGreaterThan(20);
    expect(COMPENDIUM_TABS.length).toBeGreaterThan(5);
    expect(CUSTOM_LINK, 'the custom content link (behind its door) is read').toBeTruthy();
  });

  test('every quoted word is a key of GUIDE_CONTROLS, which names its file', () => {
    const missing = [...new Set(QUOTED)].filter((w) => !GUIDE_CONTROLS[w]);
    expect(missing, 'quoted in the Guide with no printing file named').toEqual([]);
  });

  test('THE FIRST STEP\'S BUTTON IS THE SIGNED-OUT BUTTON: its quoted word is the word that button renders', () => {
    const step = guideSrc.match(/<Step>Open <Q>Forge<\/Q> and press <Q>([^<]+)<\/Q>/);
    expect(step, 'the first step names the signed-out forge').toBeTruthy();
    const hero = read('src/components/HomeHero.jsx');
    expect(rendersKey(hero, 'hero.v2.headline'), 'the signed-out title button renders hero.v2.headline').toBe(true);
    expect(step[1]).toBe(t('hero.v2.headline'));
  });

  test('every key of GUIDE_CONTROLS is quoted by the Guide (no stale key)', () => {
    const stale = Object.keys(GUIDE_CONTROLS).filter((w) => !QUOTED.includes(w));
    expect(stale, 'named in GUIDE_CONTROLS and quoted nowhere').toEqual([]);
  });

  test('each word is printed by its file, or stands in the register with its lane', () => {
    const wrong = NAMED.filter(({ word, file, entry }) => {
      if (!entry) return !prints(read(file), word) && !registered(word, file);
      return sourcesOf(entry).some((x) => (typeof x === 'string'
        ? !prints(read(x), word) && !registered(word, x)
        : !formPrints(x, word)));
    })
      .map(({ word, file }) => `${word} (${file})`);
    expect(wrong, 'a word the Guide names that its file does not print').toEqual([]);
  });
});

describe('the register: shrink-only, empty at the join', () => {
  test('every row names a lane, a file and a word the Guide names', () => {
    for (const r of REGISTER.rows) {
      expect(r.lane, r.word).toMatch(/^lane\//);
      expect(NAMED.some((n) => n.word === r.word && n.file === r.file), `${r.word}: not named by the Guide`).toBe(true);
    }
  });

  test('no row is printed by its file now (when its lane joins, the row leaves)', () => {
    const met = REGISTER.rows.filter((r) => prints(read(r.file), r.word)).map((r) => `${r.word} (${r.file})`);
    expect(met, 'printed now: take the row out').toEqual([]);
  });

  test(`the register holds at most ${CEILING} rows (the ceiling only falls)`, () => {
    expect(REGISTER.rows.length).toBeLessThanOrEqual(CEILING);
  });

  test('the check itself: a word its file prints passes, a word it does not print fails (in memory)', () => {
    expect(prints("{ label: 'Export PDF' }", 'Export PDF')).toBe(true);
    expect(prints('<b>Save &amp; verify</b>', 'Save & verify')).toBe(true);
    expect(rendersKey("{t('hero.v2.headline')}", 'hero.v2.headline')).toBe(true);
    expect(rendersKey("{t('hero.v2.headlineX')}", 'hero.v2.headline')).toBe(false);
    expect(prints("{ label: 'Export PDFs' }", 'Export PDF')).toBe(false);
    expect(prints('<b>Trade Route</b>', 'Trade route')).toBe(false);
  });
});
