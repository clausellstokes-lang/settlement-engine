// The same count as powerEconomyFreshness.test.js :: createPrngSites, per file, over a tree.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
const root = process.argv[2];
const per = {};
const walk = (dir) => { for (const e of readdirSync(dir)) { const f = join(dir, e); if (statSync(f).isDirectory()) walk(f); else if (/\.(js|jsx)$/.test(e)) { const n = (readFileSync(f, 'utf-8').match(/createPRNG\(/g) || []).length; if (n) per[relative(root, f)] = n; } } };
walk(join(root, 'src'));
const sum = (p) => Object.entries(per).filter(([k]) => k.startsWith(p)).reduce((s, [, v]) => s + v, 0);
console.log(JSON.stringify({ 'src/domain': sum('src/domain/'), src: sum('src/'), per }));
