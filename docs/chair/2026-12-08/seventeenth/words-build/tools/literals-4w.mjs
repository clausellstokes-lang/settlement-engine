// WORDS-BUILD A3, T-40 (2)'s measure: every string literal, template quasi and JSX text of four words or more in one
// file, with its line and the function (component) that holds it. Run from the repository root:
//   node docs/chair/2026-12-08/seventeenth/words-build/tools/literals-4w.mjs src/components/GenerateWizard.jsx
import { readFileSync } from 'node:fs';
import { parse } from '@babel/parser';
const file = process.argv[2];
const ast = parse(readFileSync(file, 'utf8'), { sourceType: 'module', plugins: ['jsx'] });
const out = [];
const walk = (n, fn) => {
  if (!n || typeof n.type !== 'string') return;
  let here = fn;
  if ((n.type === 'FunctionDeclaration' && n.id) ) here = n.id.name;
  if (n.type === 'VariableDeclarator' && n.id?.name && /Function|Arrow/.test(n.init?.type || '')) here = n.id.name;
  let text = null;
  if (n.type === 'StringLiteral') text = n.value;
  if (n.type === 'TemplateElement') text = n.value.cooked;
  if (n.type === 'JSXText') text = n.value;
  if (text) { const t = text.replace(/\s+/g, ' ').trim(); if (t.split(' ').filter(Boolean).length >= 4) out.push(`${n.loc.start.line}\t${here || '(module)'}\t${t.slice(0, 140)}`); }
  for (const k of Object.keys(n)) { if (k === 'loc') continue; const v = n[k]; if (Array.isArray(v)) v.forEach((c) => walk(c, here)); else if (v && typeof v === 'object') walk(v, here); }
};
walk(ast.program, null);
console.log(out.join('\n')); console.log(`count: ${out.length}`);
