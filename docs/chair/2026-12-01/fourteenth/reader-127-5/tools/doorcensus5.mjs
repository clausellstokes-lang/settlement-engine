// READER 127-5: THE DOOR CENSUS BY SYNTAX TREE. Every call of the print door (officeAsHeld, copiedRoleAsHeld, roleSearchWordsOf)
// and every lookup of 127's keyed tables (FACES_127, PAIRS_127, WOMAN_TITLES, OFFICE_HOLDER_FORMS) in <tree>/src: the enclosing
// symbol, and the FIRST consumer of the value up the parent chain through value-preserving wrappers (|| ?? String() .trim()
// .toLowerCase() casts parens) and local aliases (one hop): JSX (a JSX child or attribute), TPL (a template literal: then the
// template's own consumer), PROP:<key> (an object literal value: then the object's consumer), EQ / STRM / REGEX / LOOKUP (a
// comparison: a RULE reads it), ARG:<callee>, RETURN, ASSIGN:<target>, OTHER.
// usage: node doorcensus5.mjs <tree> <out.jsonl>
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createRequire } from 'node:module';
const [TREE, OUT] = process.argv.slice(2);
const require = createRequire(join(TREE, 'package.json'));
const { parse } = require('@babel/parser'); const traverse = require('@babel/traverse').default;
const DOOR = new Set(['officeAsHeld', 'copiedRoleAsHeld', 'roleSearchWordsOf']);
const TABLES = new Set(['FACES_127', 'PAIRS_127', 'WOMAN_TITLES', 'OFFICE_HOLDER_FORMS']);
const WRAP = new Set(['String', 'str', 'text', 'clean', 'cleanText', 'trimmed']); const WRAPM = new Set(['trim', 'toLowerCase', 'toUpperCase', 'toString']);
const files = []; (function w(d) { for (const f of readdirSync(d)) { const p = join(d, f); const st = statSync(p); if (st.isDirectory()) w(p); else if (/\.(m?jsx?)$/.test(f)) files.push(p); } })(join(TREE, 'src'));
const sym = (path) => { const out = []; let p = path; while (p) { const n = p.node; if (n.type === 'FunctionDeclaration' && n.id) out.push(n.id.name); else if ((n.type === 'ArrowFunctionExpression' || n.type === 'FunctionExpression') && p.parentPath) { const q = p.parentPath.node; if (q.type === 'VariableDeclarator' && q.id?.name) out.push(q.id.name); else if (q.type === 'ObjectProperty') out.push(q.key?.name || q.key?.value || '?'); else if (q.type === 'CallExpression') out.push(`cb:${q.callee?.property?.name || q.callee?.name || '?'}`); } else if (n.type === 'ObjectMethod' && n.key) out.push(n.key.name || n.key.value); p = p.parentPath; } return out.reverse().join(' > '); };
function consumer(path, depth = 0) {
  let p = path;
  for (;;) {
    const parent = p.parentPath; if (!parent) return 'TOP'; const n = parent.node;
    if (n.type === 'LogicalExpression' || n.type === 'ParenthesizedExpression' || n.type === 'TSAsExpression' || (n.type === 'ConditionalExpression' && p.key !== 'test')) { p = parent; continue; }
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && WRAP.has(n.callee.name)) { p = parent; continue; }
    if (n.type === 'MemberExpression' && p.key === 'object' && WRAPM.has(n.property?.name) && parent.parentPath?.node.type === 'CallExpression') { p = parent.parentPath; continue; }
    if (n.type === 'MemberExpression' && p.key === 'object') { const m = n.property?.name; if (['includes', 'startsWith', 'endsWith', 'indexOf', 'some', 'every', 'find', 'filter', 'map'].includes(m)) return `STRM:.${m}`; if (['match', 'test', 'replace', 'search'].includes(m)) return `REGEX:.${m}`; return `MEMBER:.${m}`; }
    if (n.type === 'BinaryExpression') return ['===', '!==', '==', '!='].includes(n.operator) ? `EQ:${n.operator}` : `BIN:${n.operator}`;
    if (n.type === 'TemplateLiteral') { const up = depth < 3 ? consumer(parent, depth + 1) : '?'; return `TPL>${up}`; }
    if (n.type === 'JSXExpressionContainer') return 'JSX';
    if (n.type === 'ObjectProperty' && p.key === 'value') { const up = depth < 3 ? consumer(parent.parentPath, depth + 1) : '?'; return `PROP:${n.key?.name || n.key?.value}>${up}`; }
    if (n.type === 'ArrayExpression') { const up = depth < 3 ? consumer(parent, depth + 1) : '?'; return `ARR>${up}`; }
    if (n.type === 'CallExpression') { const c = n.callee; const name = c.type === 'Identifier' ? c.name : c.type === 'MemberExpression' ? `.${c.property?.name}` : '?'; if (name === '.test' || name === '.match') return `REGEX:${name}`; if (name === '.has' || name === '.get') return `LOOKUP:${name}`; if (name === '.includes') return 'STRM:.includes(arg)'; if (name === '.push') return 'PUSH'; return `ARG:${name}`; }
    if (n.type === 'ReturnStatement' || (n.type === 'ArrowFunctionExpression' && p.key === 'body')) return 'RETURN';
    if (n.type === 'VariableDeclarator') { const id = n.id?.name; const b = id && parent.scope.getBinding(id); if (b && depth < 2) return `VAR:${id}{${b.referencePaths.map((r) => consumer(r, depth + 1)).join(' | ')}}`; return `VAR:${id}`; }
    if (n.type === 'AssignmentExpression') { const t = n.left; return `ASSIGN:${t.type === 'MemberExpression' ? `.${t.property?.name}` : t.name}`; }
    if (n.type === 'SpreadElement') { p = parent; continue; }
    if (n.type === 'NewExpression') return `NEW:${n.callee?.name}`;
    return `OTHER:${n.type}`;
  }
}
const rows = [];
for (const f of files) {
  const src = readFileSync(f, 'utf8'); if (![...DOOR, ...TABLES].some((d) => src.includes(d))) continue;
  let ast; try { ast = parse(src, { sourceType: 'module', plugins: ['jsx'], errorRecovery: true }); } catch (e) { rows.push({ file: relative(TREE, f), error: String(e).slice(0, 100) }); continue; }
  traverse(ast, {
    CallExpression(path) { const c = path.node.callee; if (c.type === 'Identifier' && DOOR.has(c.name)) rows.push({ file: relative(TREE, f), line: path.node.loc.start.line, kind: c.name, symbol: sym(path), consumer: consumer(path) }); },
    Identifier(path) { if (TABLES.has(path.node.name) && !path.parentPath.isImportSpecifier() && !path.parentPath.isExportSpecifier() && !(path.parentPath.isVariableDeclarator() && path.key === 'id')) rows.push({ file: relative(TREE, f), line: path.node.loc.start.line, kind: path.node.name, symbol: sym(path), consumer: consumer(path.parentPath.isMemberExpression() ? path.parentPath : path) }); },
  });
}
writeFileSync(OUT, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
const by = {}; for (const r of rows) by[r.kind] = (by[r.kind] || 0) + 1; console.log(JSON.stringify({ rows: rows.length, by }));
