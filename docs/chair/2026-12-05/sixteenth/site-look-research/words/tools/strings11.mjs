// SITE-WORDS 11's extractor. Prints every string a file can print: string literals,
// template quasis, JSX text and JSX attribute strings, one per line, as
//   file:line:kind:text
// Comments and identifiers are never read. Import sources are skipped.
// Run from the repository root:
//   node docs/chair/2026-12-05/sixteenth/site-look-research/words/tools/strings11.mjs < list-of-files > strings.tsv
import { readFileSync } from 'node:fs';
import { parse } from '@babel/parser';

const files = readFileSync(0, 'utf8').split('\n').filter(Boolean);
const out = [];
for (const f of files) {
  let ast;
  const src = readFileSync(f, 'utf8');
  try {
    ast = parse(src, { sourceType: 'module', plugins: ['jsx', 'typescript'], errorRecovery: true });
  } catch (e) { out.push(`${f}:0:PARSE-ERROR:${e.message}`); continue; }
  const walk = (node, parent) => {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'ImportDeclaration' || node.type === 'ExportAllDeclaration') return;
    if (node.type === 'ExportNamedDeclaration' && node.source && !node.declaration) return;
    const push = (kind, text, loc) => {
      const t = String(text).replace(/\s+/g, ' ').trim();
      if (t) out.push(`${f}:${loc.start.line}:${kind}:${t}`);
    };
    if (node.type === 'StringLiteral') {
      const k = parent && parent.type === 'JSXAttribute' ? 'attr' : 'str';
      push(k, node.value, node.loc);
    } else if (node.type === 'TemplateElement') {
      push('tpl', node.value.cooked ?? node.value.raw, node.loc);
    } else if (node.type === 'JSXText') {
      push('jsx', node.value, node.loc);
    }
    for (const key of Object.keys(node)) {
      if (key === 'loc' || key === 'start' || key === 'end' || key === 'leadingComments' || key === 'trailingComments' || key === 'innerComments') continue;
      const v = node[key];
      if (Array.isArray(v)) v.forEach((c) => walk(c, node));
      else if (v && typeof v.type === 'string') walk(v, node);
    }
  };
  walk(ast.program, null);
}
process.stdout.write(out.join('\n') + '\n');
