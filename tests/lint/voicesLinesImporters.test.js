/**
 * tests/lint/voicesLinesImporters.test.js — A SAID LINE NEVER PRINTS AS THE SURVEYOR'S (S-G1; the chair's ruling G1-2 (3),
 * the guard that pays for the voice scope of the presumption-classes walker; V-4 (G): the voices' files are named once).
 *
 * The voices' lines are quoted speech: they print only inside the one quote slot, signed. So the voices' data modules, the
 * files NAMED in `scripts/gen-voices-lines.mjs :: VOICES_FILES` (the one list the walker's speaker exemption and the slot
 * test read too), are imported by the voices plan ALONE (`src/domain/voices/voicePlan.js`): no other file under `src/`
 * imports any module under `src/data/voices/`, statically or by a dynamic import, and the plan imports only named ones. A
 * new file under `src/data/voices/` reds this guard until it is named. Every import specifier is RESOLVED against its
 * file, so a path spelled from inside `src/data/` (`./voices/…`) is read as one spelled from anywhere else.
 * (Its twin, a render test that every printed said text sits inside the slot with its signature, is
 * `tests/components/voicesOnlyInTheSlot.test.jsx`.)
 */
import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, posix } from 'node:path';
import { fileURLToPath } from 'node:url';
import { VOICES_FILES, VOICES_ROOT_REL, unnamedVoicesFiles } from '../../scripts/gen-voices-lines.mjs';

// the repository found from this file, never the working directory (tests/lint/moduleScopeCwdRatchet.test.js, A4)
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = join(ROOT, 'src');
const PLAN = 'src/domain/voices/voicePlan.js';

/** @param {string} dir @param {string[]} [out] @returns {string[]} */
function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(js|jsx|mjs|ts|tsx)$/.test(e)) out.push(p);
  }
  return out;
}

const SPECIFIER = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)['"]([^'"]+)['"]/g;
/** The modules under the voices' root a file imports, resolved. @param {string} rel @param {string} src @returns {string[]} */
function voicesImportsOf(rel, src) {
  const out = [];
  for (const m of src.matchAll(SPECIFIER)) {
    const spec = m[1];
    if (!spec.startsWith('.')) continue;
    let to = posix.normalize(posix.join(posix.dirname(rel), spec));
    if (!/\.\w+$/.test(to)) to += '.js';
    if (to.startsWith(VOICES_ROOT_REL)) out.push(to);
  }
  return out;
}

/**
 * Every breach of the rule over a tree: a file under the root not named; a file outside the named ones importing the root
 * when it is not the plan; the plan importing a file not named.
 * @param {Record<string, string>} tree rel → source
 */
function breachesOf(tree) {
  const rels = Object.keys(tree);
  const out = unnamedVoicesFiles(rels).map((f) => `unnamed: ${f}`);
  for (const rel of rels) {
    if (VOICES_FILES.includes(rel)) continue;
    for (const to of voicesImportsOf(rel, tree[rel])) {
      if (rel !== PLAN) out.push(`${rel} imports ${to}`);
      else if (!VOICES_FILES.includes(to)) out.push(`the plan imports ${to}, not named`);
    }
  }
  return out;
}

describe('the voices\' lines are read by the plan alone', () => {
  const files = walk(SRC).map((f) => relative(ROOT, f).replace(/\\/g, '/'));
  /** @type {Record<string, string>} */ const tree = Object.fromEntries(files.map((f) => [f, readFileSync(join(ROOT, f), 'utf8')]));

  it('guard-the-guard: the walk read src/, found every named file, and the plan importing them', () => {
    expect(files.length).toBeGreaterThan(500);
    for (const f of VOICES_FILES) expect(files, f).toContain(f);
    expect(voicesImportsOf(PLAN, tree[PLAN]).sort()).toEqual([...VOICES_FILES].sort());
  });

  it('no file under src/ but the plan imports a voices module; the plan imports only named ones; every file there is named', () => {
    expect(breachesOf(tree)).toEqual([]);
  });

  it('V-4 (G), THE READER\'S PLANT: a new file under src/data/voices/ reds until it is named, wherever it is imported from', () => {
    const NEW = 'src/data/voices/moreLines.js';
    const planted = { ...tree, [NEW]: 'export const MORE = [];\n' };
    expect(breachesOf(planted)).toEqual([`unnamed: ${NEW}`]);
    expect(breachesOf({ ...planted, 'src/components/Planted.jsx': "import { MORE } from '../data/voices/moreLines.js';\n" }))
      .toEqual([`unnamed: ${NEW}`, `src/components/Planted.jsx imports ${NEW}`]);
    expect(breachesOf({ ...planted, 'src/data/planted.js': "const m = await import('./voices/moreLines');\n" }))
      .toEqual([`unnamed: ${NEW}`, `src/data/planted.js imports ${NEW}`]);
    expect(breachesOf({ ...planted, [PLAN]: `${tree[PLAN]}\nimport { MORE } from '../../data/voices/moreLines.js';\n` }))
      .toEqual([`unnamed: ${NEW}`, `the plan imports ${NEW}, not named`]);
    expect(breachesOf({ ...tree, 'src/components/Planted.jsx': "import { SAID_LINES } from '../data/voices/saidLines.js';\n" }))
      .toEqual(['src/components/Planted.jsx imports src/data/voices/saidLines.js']);
  });
});
