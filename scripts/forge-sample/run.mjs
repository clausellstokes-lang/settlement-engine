/**
 * forge-sample/run.mjs: rows by their number, over several processes, in blocks written one by one, so a run that stops goes on where it was.
 *   node scripts/forge-sample/run.mjs --from 0 --to 999 --jobs 4 --out /some/dir     --events also writes what the site would send
 *   node scripts/forge-sample/run.mjs --row 4711                                     one row, with all it says
 *   --print 10: every tenth pair of rows is read as printed; --changes 10: every tenth pair of rows is changed (left out: every one)
 */
import { fork } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const given = process.argv.slice(2); const value = (/** @type {string} */ name, /** @type {any} */ or) => { const i = given.indexOf(`--${name}`); return i < 0 ? or : given[i + 1]; };
const BLOCK = 25; const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const fileOf = (/** @type {string} */ out, /** @type {number} */ from) => join(out, `block-${String(from).padStart(7, '0')}.json`);
const quiet = () => { for (const k of /** @type {const} */ (['log', 'warn', 'info', 'debug'])) console[k] = () => {}; };

if (value('row', null) !== null) {
  const out = console.log.bind(console); quiet(); const [{ openSite }, { runRow }, { counter, empty }] = await Promise.all([import('./site.mjs'), import('./row.mjs'), import('./counts.mjs')]); await openSite(); quiet();
  await runRow(Number(value('row', 0)), counter(empty()), { again: true, tell: (line) => out(line) }); process.exit(0);
} else if (process.send) {
  quiet(); const [{ openSite }, { runRow }, { counter, empty, finished }] = await Promise.all([import('./site.mjs'), import('./row.mjs'), import('./counts.mjs')]); await openSite(); quiet();
  process.on('disconnect', () => process.exit(0));
  process.on('message', async (/** @type {any} */ job) => {
    if (job.stop) process.exit(0);
    const c = empty(); const count = counter(c); /** @type {string[]} */ const sent = [];
    for (let row = job.from; row <= job.to; row += 1) {
      const at = process.cpuUsage();
      try { await runRow(row, count, { again: true, print: job.print, changesEvery: job.changes, events: job.events ? (step, rows) => { for (const e of rows) sent.push(JSON.stringify({ row, step, ...e })); } : undefined }); }
      catch (e) { count.faults([[`the tool itself: ${/** @type {Error} */ (e).message.slice(0, 120)}`, String(/** @type {Error} */ (e).stack).slice(0, 400)]], { row, size: 'none', sample: row % 2 ? 'likely' : 'even', step: 'tool' }); }
      const used = process.cpuUsage(at); count.add('cpu of all, ms', Math.round((used.user + used.system) / 1000)); c.rows += 1;
    }
    if (job.events) writeFileSync(fileOf(job.out, job.from).replace('block-', 'events-').replace('.json', '.jsonl'), sent.join('\n') + (sent.length ? '\n' : ''));
    const file = fileOf(job.out, job.from); writeFileSync(`${file}.part`, JSON.stringify({ from: job.from, to: job.to, ...finished(c) })); renameSync(`${file}.part`, file);
    process.send?.({ done: job.from });
  });
  process.send({ ready: true });
} else {
  const from = Number(value('from', 0)); const to = Number(value('to', 99)); const jobs = Number(value('jobs', 4)); const out = resolve(value('out', ''));
  if (!value('out', '') || out.startsWith(root)) { console.error('--out takes a directory outside the tree'); process.exit(2); }
  mkdirSync(out, { recursive: true });
  const blocks = []; for (let b = from; b <= to; b += BLOCK) if (!existsSync(fileOf(out, b))) blocks.push({ from: b, to: Math.min(to, b + BLOCK - 1), out, print: Number(value('print', 0)), changes: Number(value('changes', 0)), events: given.includes('--events') });
  const all = blocks.length; const began = Date.now(); let left = all; let broken = 0;
  await new Promise((/** @type {(v?: any) => void} */ over) => {
    let living = 0;
    const start = () => {
      living += 1; const child = fork(fileURLToPath(import.meta.url), [], { execArgv: ['--max-old-space-size=3072'] }); /** @type {any} */ let mine = null;
      const next = () => { mine = blocks.shift() ?? null; child.send(mine ?? { stop: true }); };
      child.on('message', (/** @type {any} */ m) => { if (m.done !== undefined) { left -= 1; mine = null; if (left % 10 === 0 || !left) console.log(`${all - left}/${all} blocks, ${Math.round((Date.now() - began) / 1000)} s`); } next(); });
      child.on('exit', (code) => { living -= 1; if (mine && code) { broken += 1; console.error(`a process fell (${code}) in rows ${mine.from} to ${mine.to}`); if ((mine.tries = (mine.tries ?? 0) + 1) < 2) { blocks.push(mine); start(); } } if (!living) over(); });
    };
    if (!all) over(); for (let i = 0; i < Math.min(jobs, all); i += 1) start();
  });
  console.log(`rows ${from} to ${to}: ${left ? `${left} blocks missing` : 'whole'}, ${Math.round((Date.now() - began) / 1000)} s, ${broken} processes fell`);
  process.exit(left ? 1 : 0);
}
