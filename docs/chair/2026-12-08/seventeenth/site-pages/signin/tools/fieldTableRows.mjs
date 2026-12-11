// The rows of record (E-19 point 4 (a)): each section of a table beside the base file, through the tool's own --compare.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const [tool, baseF, tipF] = process.argv.slice(2);
const base = JSON.parse(readFileSync(baseF, 'utf8')); const tip = JSON.parse(readFileSync(tipF, 'utf8'));
const dir = mkdtempSync(join(process.env.TMPDIR || '/tmp', 'rows-'));
const sections = [['pages', 'modal', 'controls'], ['pages', 'modal', 'tabOrder'], ['presses', 'modal'], ['signinWays'], ['signinLeads'],
  ['pages', 'set-new-password'], ['pages', 'verify-email'], ['pages', 'confirm-email'],
  ['presses', 'set-new-password'], ['presses', 'verify-email'], ['presses', 'confirm-email']];
const pick = (o, p) => { const out = {}; let s = out; let v = o; for (let i = 0; i < p.length; i++) { v = v?.[p[i]]; if (i === p.length - 1) s[p[i]] = v; else { s[p[i]] = {}; s = s[p[i]]; } } return out; };
for (const p of sections) {
  const a = join(dir, 'a.json'); const b = join(dir, 'b.json');
  // the tab order's wrap rides on its region: carry the region's mark with it
  const pa = pick(base, p); const pb = pick(tip, p);
  if (p[2] === 'tabOrder') { pa.pages.modal.tabWrapped = base.pages.modal.tabWrapped; pb.pages.modal.tabWrapped = tip.pages.modal.tabWrapped; }
  writeFileSync(a, JSON.stringify(pa)); writeFileSync(b, JSON.stringify(pb));
  let out; let eq = true;
  try { out = execFileSync('node', [tool, '--compare', a, b], { encoding: 'utf8' }); } catch (e) { out = e.stdout; eq = false; }
  const n = (out.match(/\((\d+) lines\)/) || [])[1];
  console.log(`${eq ? 'EQUAL ' : 'DIFFER'} ${p.join('.')}${n ? ` (${n} lines)` : ''}`);
}
