#!/usr/bin/env node
/**
 * scripts/close/oldRedsLists.mjs: THE SMALL HANDS OF THE CLOSE, for the registers that have no door of their own.
 *
 * Run by scripts/close/oldRedsLists.sh, in its order, at the close and on the chair's word. Each verb REPORTS; it writes
 * only with `--write`, and it refuses whole when a move has no cause written down. Nothing here raises a ceiling in a test:
 * where one must move, the verb prints the figure and the script stops for the hand that may do it.
 *
 *   growth           tests/lint/.tuning-register.json :: declaredGrowth, one row for each file of the tuning inventory that
 *                    grew (the causes: oldRedsLists.data.mjs; the sites: measured now)
 *   reason <text>    tests/lint/presumedThings.widened.register.json :: reasons, the reason `after-base: join-2026-12-25`
 *   prose-bytes      scripts/.prose-byte-baseline.json, each leaf at its bytes, and a declared row where one
 *                    passes the end of its chain
 *   prose-numerics   tests/lint/.prose-numerics-baseline.json by its own scanner; refuses a NEW row
 *   mutation         scripts/mutation-coverage-manifest.json, a rationale for each guard without one; stale rows leave
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const [verb, ...rest] = process.argv.slice(2);
const write = rest.includes('--write');
/** @param {string} rel */
const text = (rel) => readFileSync(join(ROOT, rel), 'utf8');
/** @param {string} rel */
const json = (rel) => JSON.parse(text(rel));
/** @param {string} rel @param {any} value */
const put = (rel, value) => { if (write) writeFileSync(join(ROOT, rel), `${JSON.stringify(value, null, 2)}\n`); console.log(`${write ? 'written' : 'not written (no --write)'}: ${rel}`); };
/** @param {...string} args */
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28 }).trim();
/** @param {string[]} lines */
const refuse = (lines) => { console.error(`REFUSED, nothing written:\n${lines.join('\n')}`); process.exit(1); };

const VERBS = {
  async growth() {
    const { measureTree, loadTuningRegister } = await import('../lib/tuning-inventory.mjs');
    const { GROWTH } = await import('./oldRedsLists.data.mjs');
    const REL = 'tests/lint/.tuning-register.json';
    const register = json(REL); const before = json('tests/lint/.tuning-inventory.json');
    const live = measureTree(ROOT, loadTuningRegister(ROOT));
    const uncaused = [];
    register.declaredGrowth ??= {};
    for (const population of ['unregisteredNamed', 'bareDecimals']) {
      for (const [file, count] of Object.entries(live[population] ?? {})) {
        const grew = count - (before[population]?.[file] ?? 0);
        if (grew <= 0) continue;
        const rows = (register.declaredGrowth[population] ??= {});
        const cause = GROWTH.find(([p, f]) => p === population && f === file);
        if (cause) rows[file] = { sites: grew, introducedAt: cause[2], cause: cause[3] };
        else if (!(Number(rows[file]?.sites) >= grew)) { uncaused.push(`  ${population} ${file} +${grew}: no cause stands in oldRedsLists.data.mjs`); continue; }
        console.log(`  ${population} ${file} +${grew}`);
      }
    }
    if (uncaused.length) refuse(uncaused);
    const declared = Object.values(register.declaredGrowth).reduce((n, rows) => n + Object.keys(rows).length, 0);
    console.log(`the chair's ceilings in tests/lint/tuningRegister.walker.test.js must read at least: BARE_DECIMAL_CEILING ${live.totals.bareDecimals}, UNREGISTERED_NAMED_CEILING ${live.totals.unregisteredNamed}, DECLARED_GROWTH_CEILING ${declared}`);
    put(REL, register);
  },

  async reason() {
    const REL = 'tests/lint/presumedThings.widened.register.json';
    const raw = text(REL); const register = JSON.parse(raw); const key = 'after-base: join-2026-12-25';
    if (register.reasons[key]) { console.log(`the reason stands: ${key}`); return; }
    const why = rest.find((a) => !a.startsWith('--'));
    if (!why || why.length < 60) refuse(['  reason needs its sentence, sixty characters or more']);
    // the file has its own layout (its door writes it), so the one line is set in beside its fellows and nothing else moves
    const last = Object.keys(register.reasons).at(-1); const line = `${JSON.stringify(last)}: ${JSON.stringify(register.reasons[last])}`;
    if (raw.split(line).length !== 2) refuse([`  the last reason is not found once in ${REL}`]);
    const indent = raw.slice(raw.lastIndexOf('\n', raw.indexOf(line)) + 1, raw.indexOf(line));
    const next = raw.replace(line, () => `${line},\n${indent}${JSON.stringify(key)}: ${JSON.stringify(why)}`);
    if (JSON.parse(next).reasons[key] !== why) refuse(['  the line did not land']);
    if (write) writeFileSync(join(ROOT, REL), next);
    console.log(`${write ? 'written' : 'not written (no --write)'}: ${key}`);
  },

  async 'prose-bytes'() {
    const REL = 'scripts/.prose-byte-baseline.json'; const base = json(REL);
    let moved = 0;
    for (const [leaf, row] of Object.entries(base.leaves)) {
      const bytes = readFileSync(join(ROOT, leaf)); const raw = bytes.length; const gzip = gzipSync(bytes, { level: 9 }).length;
      if (raw === row.raw) continue;
      moved += 1; console.log(`  ${leaf} raw ${row.raw} -> ${raw}, gzip ${row.gzip} -> ${gzip} (ceiling ${row.ceilingRaw})`);
      if (raw > row.ceilingRaw || gzip > row.ceilingGzip) refuse([`  ${leaf} passes its own ceiling: the chair's`]);
      // the declared chain of a leaf may end above its bytes (a shrink needs no row): only what passes its end is declared
      const end = base.declared.filter((/** @type {any} */ r) => r.leaf === leaf).at(-1)?.toRaw ?? base.genesis[leaf].raw;
      if (raw > end) {
        const commits = git('log', '--format=%h', `${git('log', '-1', '--format=%H', '--', REL)}..HEAD`, '--', leaf).split('\n').filter(Boolean);
        base.declared.push({ car: 'the close of 2026-12', leaf, fromRaw: end, toRaw: raw, gzipAfter: gzip, reason: `The words of this leaf were bettered in place by ${commits.join(', ') || 'the joined lanes'}; no pool and no line joined it.` });
      }
      Object.assign(row, { raw, gzip });
    }
    if (moved) put(REL, base); else console.log('every leaf stands at its bytes');
  },

  async 'prose-numerics'() {
    const REL = 'tests/lint/.prose-numerics-baseline.json';
    const { scanProseNumericsSource } = await import('../../tests/helpers/proseNumericsWalk.js');
    /** @param {string} dir @param {string[]} out @returns {string[]} */
    const walk = (dir, out = []) => {
      for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        if (statSync(path).isDirectory()) walk(path, out); else if (/\.jsx?$/.test(name)) out.push(relative(ROOT, path).replace(/\\/g, '/'));
      }
      return out;
    };
    // the words the test itself lets stand as words (its WORDS_READ_AS_NUMBERS) are no rows: they are read out of the test
    const block = /const WORDS_READ_AS_NUMBERS = Object\.freeze\(\[([\s\S]*?)\n\]\);/.exec(text('tests/lint/proseNumerics.test.js'));
    if (!block) refuse(['  WORDS_READ_AS_NUMBERS is not found in the test']);
    const words = /** @type {string} */ (block?.[1]);
    const shape = (/** @type {any} */ r) => ({ path: r.path, line: r.line, category: r.category, snippet: r.snippet });
    const live = walk(join(ROOT, 'src')).sort((a, b) => (a < b ? -1 : 1)).filter((p) => p !== 'src/components/home/landingFixture.js')
      .flatMap((path) => scanProseNumericsSource({ source: text(path), path }).hits.map(shape))
      .filter((r) => !(words.includes(`'${r.path}'`) && words.includes(r.snippet)));
    const key = (/** @type {any} */ r) => `${r.path} | ${r.category} | ${r.snippet}`;
    const tally = (/** @type {any[]} */ rows) => rows.reduce((m, r) => m.set(key(r), (m.get(key(r)) ?? 0) + 1), new Map());
    const old = json(REL); const A = tally(old); const B = tally(live);
    const fresh = [...B].filter(([k, n]) => (A.get(k) ?? 0) < n).map(([k]) => `  NEW   ${k}`);
    for (const [k, n] of A) if ((B.get(k) ?? 0) < n) console.log(`  GONE  ${k}`);
    if (fresh.length) refuse([...fresh, '  a new figure in prose is a finding: cure the line, or the chair reviews the row by hand']);
    const by = live.reduce((m, r) => ({ ...m, [r.category]: (m[r.category] ?? 0) + 1 }), /** @type {Record<string, number>} */ ({}));
    console.log(`rows ${old.length} -> ${live.length}; the ceilings in tests/lint/proseNumerics.test.js follow down to ${live.length}, by kind ${JSON.stringify(by)}`);
    put(REL, live);
  },

  async mutation() {
    const { enumerateInvariants } = await import('../../tests/lint/mutationCoverage.shared.mjs');
    // the file holds rows in two layouts, so rows are set in and taken out as text and no other row moves
    const REL = 'scripts/mutation-coverage-manifest.json'; let raw = text(REL); const manifest = JSON.parse(raw); const files = new Set(enumerateInvariants(ROOT));
    for (const rel of Object.keys(manifest.invariants)) if (!files.has(rel) || !existsSync(join(ROOT, rel))) {
      const at = raw.indexOf(`\n    ${JSON.stringify(rel)}: {`); const end = raw.indexOf('\n    }', at);
      if (at < 0 || end < 0) refuse([`  ${rel}: its row is not found as text; take it out by hand`]);
      raw = raw.slice(0, at) + raw.slice(raw[end + 6] === ',' ? end + 7 : end + 6); console.log(`  LEAVES ${rel}`); delete manifest.invariants[rel];
    }
    const MARK = '\n    }\n  },\n  "meta": {';
    if (raw.split(MARK).length !== 2) refuse(['  the end of the invariants is not found once']);
    const joined = [];
    for (const rel of [...files].filter((f) => !(f in manifest.invariants)).sort()) {
      const source = text(rel);
      const head = /^\s*\/\*\*([\s\S]*?)\*\//.exec(source)?.[1] ?? '';
      const said = head.split('\n').map((l) => l.replace(/^\s*\*?\s?/, '').trim()).join(' ').replace(/\s+/g, ' ').trim();
      const about = said.length > 20 ? said : `${rel}: ${/describe\(\s*(['"`])(.+?)\1\s*,/.exec(source)?.[2] ?? 'a guard of the joined copy'}.`;
      const first = /^(.{20,600}?\.)(?= [A-Z"'(`]|$)/.exec(about)?.[1] ?? `${about.slice(0, 400)}.`;
      const [sha, date, subject] = (git('log', '--diff-filter=A', '--format=%h\t%ad\t%s', '--date=short', '--', rel).split('\n').at(-1) ?? '').split('\t');
      const why = /\.pglite\./.test(rel) ? 'it runs the whole chain of migrations under PGlite and reads what the database answers'
        : /\.jsx$/.test(rel) ? 'it draws the real page and reads what is drawn'
          : /\.walker\./.test(rel) ? 'it reads the sources themselves' : 'it reads the real tables or real forged settlements';
      manifest.invariants[rel] = { kind: 'rationale', rationale: `${first} Introduced by commit ${sha} (${date}: "${subject}"). WHY RATIONALE, NOT kind:'mutation': ${why}; no standing plant for it stands in the sweep. Row written at the close, where the whole copy was found without one.` };
      joined.push(`${JSON.stringify(rel)}: ${JSON.stringify(manifest.invariants[rel], null, 2).replace(/\n/g, '\n    ')}`);
      console.log(`  JOINS ${rel}\n        ${manifest.invariants[rel].rationale.slice(0, 260)}`);
    }
    if (joined.length) raw = raw.replace(MARK, () => `\n    },\n    ${joined.join(',\n    ')}${MARK.slice(6)}`);
    if (JSON.stringify(JSON.parse(raw)) !== JSON.stringify(manifest)) refuse(['  the text and the rows do not say the same']);
    if (write) writeFileSync(join(ROOT, REL), raw);
    console.log(`${write ? 'written' : 'not written (no --write)'}: ${REL}`);
  },
};

const run = VERBS[/** @type {keyof typeof VERBS} */ (verb)];
if (!run) { console.error(`usage: node scripts/close/oldRedsLists.mjs <${Object.keys(VERBS).join('|')}> [--write]`); process.exit(2); }
await run();
