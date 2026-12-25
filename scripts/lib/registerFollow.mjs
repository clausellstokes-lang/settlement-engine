/**
 * scripts/lib/registerFollow.mjs: HOW A REGISTER OF BANKED LINES FOLLOWS ITS WORDS. Read by the two doors
 * `presumption-classes-door.mjs` and `presumed-things-door.mjs` (their `--follow`), and by nothing else.
 *
 * THE RULING (the chair's, 2026-12-25, vetoable by the owner): a banked line that was reworded in its place is the same
 * debt and is banked again under its new words. The base moves for exactly those rows, and the ceiling only falls.
 *
 * Two lists stand beside each other in one folder, one row a line, with a head row:
 *   CARRIED.tsv  register · file · thing or class · old row's hash · new row's hash · proof · old words · new words
 *   NAMED.tsv    register · file · thing or class · row's hash · since (`pass` | `before`) · words · why it stands
 * A proof is `pair` (the same slot of the diff), `read` (read in the diff) or `earlier:<commit>` (reworded before the
 * pass, by that commit) or `again` (reworded once more after the pass, by the chair's word: the old words stood at the
 * pass's last commit, and the new ones are read in the tree by the walker itself). A row of NAMED.tsv is a line without a banked old form: it says why the line may stand.
 *
 * NOTHING IS TAKEN ON TRUST: `checkFollow` proves each row over the sources and refuses the whole list on one fault.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

/** The pass of 2026-12-25: the last commit before it and its last commit, the base of the carried rows. */
export const PASS_FROM = 'e604dbd5d4';
export const PASS_BASE = 'a923510b5d';

const rowsOf = (/** @type {string} */ path) => readFileSync(path, 'utf8').split('\n').slice(1).filter(Boolean).map((l) => l.split('\t'));

/** @param {string} folder @param {'classes' | 'things'} register */
export function readFollow(folder, register) {
  return {
    carried: rowsOf(join(folder, 'CARRIED.tsv')).filter((r) => r[0] === register)
      .map(([, file, id, old, now, proof]) => ({ file, id, oldKey: `${file}\t${id}\t${old}`, newKey: `${file}\t${id}\t${now}`, proof })),
    named: rowsOf(join(folder, 'NAMED.tsv')).filter((r) => r[0] === register)
      .map(([, file, id, hash, since, , why]) => ({ file, id, key: `${file}\t${id}\t${hash}`, since, why })),
  };
}

// a literal against its source: escapes decoded and runs of white space folded on both sides
const fold = (/** @type {string} */ x) => x.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\[nrt]/g, ' ').replace(/\\(.)/g, '$1').replace(/\s+/g, ' ');
/** @type {Map<string, string>} */ const cache = new Map();
const srcAt = (/** @type {string} */ rev, /** @type {string} */ file) => {
  const k = `${rev}:${file}`;
  if (!cache.has(k)) { let s = ''; try { s = execFileSync('git', ['show', k], { encoding: 'utf8', maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { /* absent there */ } cache.set(k, fold(s)); }
  return /** @type {string} */ (cache.get(k));
};
/** Did these words stand in the file there? A pattern kept as a string escapes its marks twice, so it is folded once more. */
export const stoodAt = (/** @type {string} */ rev, /** @type {string} */ file, /** @type {string} */ words) => {
  const said = fold(words).trim(); const src = srcAt(rev, file);
  return src.includes(said) || fold(src).includes(said);
};

/**
 * Every fault of the two lists against the register and the tree; an empty list lets the door write.
 * @param {ReturnType<typeof readFollow>} lists
 * @param {{ banked: Map<string, string>, hits: Map<string, string> }} at `banked`: a row's key to its first 120
 *   characters; `hits`: a hit's key to its whole text, as the walker finds it today
 */
export function checkFollow({ carried, named }, { banked, hits }) {
  /** @type {string[]} */ const faults = [];
  const old = new Set(); const now = new Set();
  for (const c of carried) {
    if (old.has(c.oldKey)) faults.push(`two rows from one old row: ${c.oldKey}`);
    if (now.has(c.newKey)) faults.push(`two rows for one line: ${c.newKey}`);
    old.add(c.oldKey); now.add(c.newKey);
    const was = banked.get(c.oldKey); const is = hits.get(c.newKey);
    if (was === undefined) { faults.push(`the old row is not banked: ${c.oldKey}`); continue; }
    if (hits.has(c.oldKey)) faults.push(`the old line still stands: ${c.oldKey}`);
    if (is === undefined) { faults.push(`no such line today: ${c.newKey}`); continue; }
    if (banked.has(c.newKey)) faults.push(`the new line is banked already: ${c.newKey}`);
    const from = /^earlier:([0-9a-f]{7,12})$/.exec(c.proof);
    if (!from && !['pair', 'read', 'again'].includes(c.proof)) faults.push(`no proof named: ${c.newKey}`);
    if (!stoodAt(from ? `${from[1]}^` : c.proof === 'again' ? PASS_BASE : PASS_FROM, c.file, was)) faults.push(`the old words did not stand where the proof says (${c.proof}): ${c.oldKey}`);
    if (c.proof !== 'again' && !stoodAt(PASS_BASE, c.file, is)) faults.push(`the new words do not stand at ${PASS_BASE}: ${c.newKey}`);
  }
  for (const n of named) {
    if (now.has(n.key)) faults.push(`two rows for one line: ${n.key}`);
    now.add(n.key);
    const is = hits.get(n.key);
    if (is === undefined) { faults.push(`no such line today: ${n.key}`); continue; }
    if (banked.has(n.key)) faults.push(`the line is banked already: ${n.key}`);
    if (!n.why || !['pass', 'before'].includes(n.since)) faults.push(`no reason named: ${n.key}`);
    if (!stoodAt(PASS_BASE, n.file, is)) faults.push(`the words do not stand at ${PASS_BASE}: ${n.key}`);
  }
  return faults;
}
