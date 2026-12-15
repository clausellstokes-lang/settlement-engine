// A measure, never committed: for each twin of the names' lines file, the stored lines its regex rewrites.
// node twin-binding.mjs <root>
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.argv[2];
const imp = (rel) => import(pathToFileURL(join(root, rel)).href);
const { HOUSE_NAME_LINES_BY_CULTURE } = await imp('src/data/houseNameLinesByCulture.js');
const { institutionalCatalog, INSTITUTION_TIERS } = await imp('src/data/institutionalCatalog.js');
const { literals } = await imp('tests/lint/presumptionClasses.shared.mjs');
const shelvesOf = (n) => INSTITUTION_TIERS.filter((t) => Object.values(institutionalCatalog[t] || {}).some((c) => c && Object.hasOwn(c, n)));
// every string literal under src (crude: quoted runs), by file
const lits = [];
const walk = (d) => { for (const e of readdirSync(join(root, d))) { const p = `${d}/${e}`; if (statSync(join(root, p)).isDirectory()) walk(p); else if (/\.(js|jsx|mjs)$/.test(e) && !/houseNameLinesByCulture|houseNamesByCulture|houseRoleWordsByCulture|churchLinesElsewhere/.test(e)) { const s = readFileSync(join(root, p), 'utf8'); for (const l of literals(s)) lits.push([p, l.text.replace(/\\'/g, "'")]); } } };
walk('src');
const src = readFileSync(join(root, 'src/data/houseNameLinesByCulture.js'), 'utf8');
for (const [culture, set] of Object.entries(HOUSE_NAME_LINES_BY_CULTURE)) for (const e of set) {
  const text = e.lines[0].text;
  const at = src.indexOf(JSON.stringify(text).slice(1, -1)) >= 0 ? src.indexOf(text.replace(/'/g, "\\'")) : -1;
  const before = src.slice(0, at >= 0 ? at : 0).split('\n'); let comment = null;
  for (let k = before.length - 1; k >= 0; k--) { const m = before[k].match(/^\s*\/\/\s*(.+?)\s*$/); if (m) { comment = m[1]; break; } }
  const hits = lits.filter(([, t]) => { e.re.lastIndex = 0; return e.re.test(t); });
  const files = [...new Set(hits.map(([p]) => p))];
  console.log(`${culture} | ${comment} [${comment ? shelvesOf(comment).join(',') : '-'}] | ${text} | ${hits.length} literal(s) in ${files.join(', ')}`);
}
