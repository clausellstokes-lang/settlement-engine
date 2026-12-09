// The doors' tables' rows and the files under src/ that ask the registry or mount the door, counted by the walker's own
// scan (tests/components/doorSites.walker.test.js :: asksOrMounts over commentsOnly), in one tree. usage: node count.mjs <root>
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2];
const { commentsOnly } = await import(pathToFileURL(join(ROOT, 'tests/helpers/codeOnlySource.js')).href);
const asksOrMounts = (src) => /\bdoorClosed\(/.test(src) || /\bcustomContentMayDraw\(/.test(src) || /<UnderDevelopment(Mark)?\b/.test(src);
const walk = (dir, out = []) => { for (const e of readdirSync(dir)) { const p = join(dir, e); if (statSync(p).isDirectory()) walk(p, out); else if (/\.(js|jsx|mjs)$/.test(e)) out.push(relative(ROOT, p).split('\\').join('/')); } return out; };
const T = join(ROOT, 'tests/helpers/doorSites');
const rows = {};
for (const f of readdirSync(T).filter((f) => /\.js$/.test(f)).sort()) rows[f.replace(/\.js$/, '')] = (await import(pathToFileURL(join(T, f)).href)).DOOR_SITES.length;
const asking = walk(join(ROOT, 'src')).filter((rel) => asksOrMounts(commentsOnly(readFileSync(join(ROOT, rel), 'utf8'))));
console.log(JSON.stringify({ root: ROOT, rows, total: Object.values(rows).reduce((a, b) => a + b, 0), asking: asking.length }));
if (process.argv[3]) { const fs = await import('node:fs'); fs.writeFileSync(process.argv[3], asking.sort().join('\n') + '\n'); }
