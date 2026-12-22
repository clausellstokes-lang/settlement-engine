/**
 * floored-suites.mjs <source file ...>: prints every test file that imports one of the given source files itself, one a line.
 *
 * WHAT IT IS FOR: the CI job `coverage-floors` (money and saves). It ran `vitest related <the seven>`, which follows the
 * import graph through the store that nearly every page test loads: on 2026-12-22 that was cut at 60 minutes with 298 test
 * files done and no floor ever reported. A test that imports a floored file by name is a test written against it, and
 * fewer tests can only LOWER a percentage, never raise it (the denominators are the file's own counts), so floors that
 * hold over this set hold over the whole suite. The set also makes the ratchet sharper: a money test that is deleted can no
 * longer be covered up by a page that happens to touch the same lines.
 *
 * A file that only MOCKS a floored file (`vi.mock`) never loads it and is left out. A source file that no test imports is
 * an error, never an empty line: an empty list would turn the job into a run of nothing.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEST_FILE = /\.test\.(?:js|jsx|ts|tsx)$/;
// what loads a module: `from '...'`, a bare `import '...'`, `import('...')`, `importActual('...')`; a mock's own line does not
const SPECIFIER = /(vi\.(?:do)?(?:un)?mock\s*\(\s*(?:import\s*\(\s*)?|from\s*|import\s*\(\s*|importActual(?:<[^>]*>)?\s*\(\s*|import\s+)(['"])(\.[^'"]+)\2/gi;

/** @param {string} dir @returns {string[]} */
function testFilesIn(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return testFilesIn(full);
    return TEST_FILE.test(entry.name) ? [full] : [];
  });
}

/**
 * The test files that import each source file themselves.
 * @param {readonly string[]} sources repository paths, as the coverage floors name them
 * @returns {Map<string, string[]>} source -> its test files, sorted
 */
export function suitesOf(sources) {
  const found = new Map(sources.map((source) => [source, /** @type {string[]} */ ([])]));
  for (const file of testFilesIn(path.join(ROOT, 'tests'))) {
    const own = path.relative(ROOT, file).split(path.sep).join('/');
    const loads = new Set();
    for (const [, how, , specifier] of readFileSync(file, 'utf8').matchAll(SPECIFIER)) {
      if (/^vi\./i.test(how)) continue;
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(own), specifier));
      loads.add(target).add(`${target}.js`);
    }
    for (const source of sources) if (loads.has(source)) found.get(source)?.push(own);
  }
  for (const list of found.values()) list.sort();
  return found;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sources = process.argv.slice(2);
  const found = suitesOf(sources);
  const bare = sources.filter((source) => !found.get(source)?.length);
  if (!sources.length || bare.length) {
    console.error(`floored-suites: ${sources.length ? `no test imports ${bare.join(', ')}` : 'name at least one source file'}`);
    process.exit(1);
  }
  console.log([...new Set([...found.values()].flat())].sort().join('\n'));
}
