// SITE-WORDS 11's key resolver for src/copy/en.js. For each string line asked for, prints
//   line <TAB> key.path <TAB> consumers
// where consumers are the files and lines in src (outside src/copy/en.js) that name the key
// exactly ('key.path' or "key.path"), comment lines skipped, or, failing that, a dynamic prefix
// (`parent.${...}`) ending at the key's parent; "NONE" when nothing names it. Run from the repository root:
//   node docs/chair/2026-12-05/sixteenth/site-look-research/words/tools/enKeys11.mjs 83 160 161 ...
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { parse } from '@babel/parser';

const src = readFileSync('src/copy/en.js', 'utf8');
const ast = parse(src, { sourceType: 'module', plugins: ['jsx'] });
const byLine = new Map();
const walk = (node, path) => {
  if (!node || typeof node.type !== 'string') return;
  if (node.type === 'ObjectExpression') {
    for (const p of node.properties) {
      if (p.type !== 'ObjectProperty') continue;
      const k = p.key.type === 'Identifier' ? p.key.name : p.key.value;
      walk(p.value, [...path, k]);
    }
    return;
  }
  if (node.type === 'StringLiteral' || node.type === 'TemplateLiteral') {
    const l = node.loc.start.line;
    if (!byLine.has(l)) byLine.set(l, []);
    byLine.get(l).push(path.join('.'));
    return;
  }
  if (node.type === 'ArrayExpression') { node.elements.forEach((e, i) => walk(e, [...path, String(i)])); return; }
  for (const key of Object.keys(node)) {
    if (['loc', 'start', 'end'].includes(key)) continue;
    const v = node[key];
    if (Array.isArray(v)) v.forEach((c) => walk(c, path));
    else if (v && typeof v.type === 'string') walk(v, path);
  }
};
walk(ast.program, []);
const strip = (k) => k.replace(/^en\./, '');
const grep = (pat) => {
  try {
    return execFileSync('git', ['grep', '-n', '-F', pat, '--', 'src', ':!src/copy/en.js'], { encoding: 'utf8' })
      .split('\n').filter(Boolean)
      .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l.split(':').slice(2).join(':')))
      .map((l) => l.split(':').slice(0, 2).join(':'));
  } catch { return []; }
};
for (const arg of process.argv.slice(2)) {
  const line = Number(arg);
  for (const full of byLine.get(line) || ['?']) {
    const k = strip(full);
    let hits = [...grep(`'${k}'`), ...grep(`"${k}"`), ...grep('`' + k + '`')];
    if (!hits.length) {
      const parent = k.split('.').slice(0, -1).join('.');
      if (parent) hits = grep('`' + parent + '.${').map((h) => 'dyn ' + h);
    }
    console.log(`${line}\t${k}\t${hits.length ? [...new Set(hits)].join(' ') : 'NONE'}`);
  }
}
