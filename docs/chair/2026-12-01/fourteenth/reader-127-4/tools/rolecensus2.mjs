// READER 127-4: THE ROLE CENSUS BY SYNTAX TREE (not by grep). For every file under <tree>/src, every read of a person's
// `role` (member `.role` / `['role']` / `?.role`, a destructured `role`, the tie copies `npc1Role` / `npc2Role`, and every
// other `*Role` property) is followed up its parent chain through value-preserving wrappers (String(), `|| ''`, `?? ''`,
// .trim(), .toLowerCase(), casts, parentheses) and through local aliases (babel scope bindings, two hops), and the FIRST
// consumer that does something other than carry the value is classified:
//   DOOR (a 127 door: cultureTrueFaceOfRole, faceOfRole, officeKeyOf, titleWordKey, roleHandedTo, ...), EQ (=== / !== / ==),
//   REGEX (re.test(x), x.match(re), x.search, x.replace(re ...)), STRM (x.includes / startsWith / endsWith / indexOf / split /
//   localeCompare / slice ...), LOOKUP (T[x], set.has(x), map.get(x), arr.includes(x), switch(x)), TRUTHY (a presence test),
//   PRINT (a template literal, a JSX child, string +), COPY (an object/array literal value: followed by key name by hand),
//   ARG (an argument of a function that is not a door: the callee is listed), RETURN, WRITE (an assignment target), OTHER.
// usage: node rolecensus.mjs <tree> <out.jsonl>
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createRequire } from 'node:module';
const TREE = process.argv[2]; const OUT = process.argv[3];
const require = createRequire(join(TREE, 'package.json'));
const { parse } = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const DOORS = new Set(['cultureTrueFaceOfRole', 'faceOfRole', 'officeKeyOf', 'titleWordKey', 'roleHandedTo', 'faceOfTitle', 'cultureTrueFaceOfTitle', 'officeForHolder']);
const WRAP_CALLS = new Set(['String', 'str', 'lc', 'lower', 'norm', 'clean', 'trimmed']);
const WRAP_METHODS = new Set(['trim', 'toLowerCase', 'toUpperCase', 'toString', 'valueOf', 'normalize', 'trimStart', 'trimEnd']);
const STR_TESTS = new Set(['includes', 'startsWith', 'endsWith', 'indexOf', 'lastIndexOf', 'split', 'localeCompare', 'slice', 'substring', 'substr', 'charAt', 'at', 'padEnd', 'padStart', 'codePointAt', 'charCodeAt']);
const REGEX_METHODS = new Set(['match', 'matchAll', 'search', 'replace', 'replaceAll']);
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); const st = statSync(p); if (st.isDirectory()) walk(p); else if (/\.(m?jsx?|tsx?)$/.test(f) && !/\.d\.ts$/.test(f)) files.push(p); } })(join(TREE, 'src'));
const rows = [];
function symbolOf(path) {
  const names = []; let p = path;
  while (p) {
    const n = p.node;
    if (n.type === 'FunctionDeclaration' && n.id) names.push(n.id.name);
    else if ((n.type === 'ArrowFunctionExpression' || n.type === 'FunctionExpression') && p.parentPath) {
      const q = p.parentPath.node;
      if (q.type === 'VariableDeclarator' && q.id?.name) names.push(q.id.name);
      else if (q.type === 'ObjectProperty' && (q.key?.name || q.key?.value)) names.push(q.key.name || q.key.value);
      else if (q.type === 'AssignmentExpression') names.push('(assign)');
      else if (q.type === 'CallExpression') names.push(`cb:${q.callee?.property?.name || q.callee?.name || '?'}`);
    } else if ((n.type === 'ObjectMethod' || n.type === 'ClassMethod') && n.key) names.push(n.key.name || n.key.value);
    p = p.parentPath;
  }
  const named = names.filter((x) => !x.startsWith('cb:') && x !== '(assign)');
  return named.length ? named[named.length - 1] + (named.length > 1 ? ` > ${named[0]}` : '') : '(module)';
}
const isRoleKey = (name) => typeof name === 'string' && (name === 'role' || /Role$/.test(name));
const propName = (n) => (n.computed ? (n.property.type === 'StringLiteral' ? n.property.value : null) : n.property.name);
function classify(path, depth, origin, src) {
  // climb value-preserving wrappers
  let p = path;
  for (let guard = 0; guard < 12; guard++) {
    const par = p.parentPath; if (!par) break; const n = par.node;
    if (n.type === 'ParenthesizedExpression' || n.type === 'TSAsExpression' || n.type === 'TSNonNullExpression' || n.type === 'TypeCastExpression') { p = par; continue; }
    if ((n.type === 'LogicalExpression' && (n.operator === '||' || n.operator === '??') && n.left === p.node)) { p = par; continue; }
    if (n.type === 'CallExpression' && n.arguments.length === 1 && n.arguments[0] === p.node && n.callee.type === 'Identifier' && WRAP_CALLS.has(n.callee.name)) { p = par; continue; }
    if ((n.type === 'MemberExpression' || n.type === 'OptionalMemberExpression') && n.object === p.node && !n.computed && WRAP_METHODS.has(n.property.name) && (par.parentPath.node.type === 'CallExpression' || par.parentPath.node.type === 'OptionalCallExpression') && par.parentPath.node.callee === n) { p = par.parentPath; continue; }
    break;
  }
  const par = p.parentPath; const n = par?.node; const t = n?.type;
  const out = (cls, extra = '') => ({ cls, extra, consumer: src.slice(n?.start ?? p.node.start, Math.min((n?.end ?? p.node.end), (n?.start ?? p.node.start) + 220)).replace(/\s+/g, ' ') });
  if (!n) return out('OTHER');
  if (t === 'AssignmentExpression' && n.left === p.node) return out('WRITE');
  if (t === 'UpdateExpression') return out('WRITE');
  if (t === 'CallExpression' || t === 'OptionalCallExpression') {
    if (n.callee === p.node) return out('OTHER', 'called');
    const cal = n.callee; const cname = cal.type === 'Identifier' ? cal.name : (cal.type === 'MemberExpression' || cal.type === 'OptionalMemberExpression') ? (cal.property?.name || '?') : '?';
    if (DOORS.has(cname)) return out('DOOR', cname);
    if ((cal.type === 'MemberExpression' || cal.type === 'OptionalMemberExpression') && cal.property?.name === 'test') return out('REGEX', 'test');
    if ((cal.type === 'MemberExpression' || cal.type === 'OptionalMemberExpression') && ['has', 'get', 'includes', 'indexOf', 'find', 'some', 'every'].includes(cal.property?.name)) return out('LOOKUP', cal.property.name);
    if (/hash|fnv|sha|seed|prng|rng|Hash/.test(cname)) return out('DRAW', cname);
    return out('ARG', cname);
  }
  if ((t === 'MemberExpression' || t === 'OptionalMemberExpression') && n.object === p.node) {
    const m = n.computed ? null : n.property.name;
    const call = par.parentPath?.node; const isCall = call && (call.type === 'CallExpression' || call.type === 'OptionalCallExpression') && call.callee === n;
    if (m && isCall && STR_TESTS.has(m)) return out('STRM', m);
    if (m && isCall && REGEX_METHODS.has(m)) return out('REGEX', m);
    if (m === 'length') return out('STRM', 'length');
    return out('OTHER', `member ${m}`);
  }
  if ((t === 'MemberExpression' || t === 'OptionalMemberExpression') && n.property === p.node && n.computed) return out('LOOKUP', 'index');
  if (t === 'BinaryExpression') { if (['===', '!==', '==', '!='].includes(n.operator)) return out('EQ', n.operator); if (n.operator === '+') return out('PRINT', 'concat'); if (n.operator === 'in') return out('LOOKUP', 'in'); return out('OTHER', n.operator); }
  if (t === 'SwitchStatement') return out('LOOKUP', 'switch');
  if (t === 'TemplateLiteral') return out('PRINT', 'template');
  if (t === 'JSXExpressionContainer') return out('PRINT', 'jsx');
  if (t === 'IfStatement' || t === 'ConditionalExpression' && n.test === p.node || t === 'UnaryExpression' && n.operator === '!' || t === 'LogicalExpression' && n.operator === '&&' || t === 'WhileStatement') return out('TRUTHY');
  if (t === 'ConditionalExpression') return out('COPY', 'ternary-branch');
  if (t === 'LogicalExpression') return out('COPY', `logical-${n.operator}-right`);
  if (t === 'ObjectProperty') return out('COPY', `key ${n.key?.name ?? n.key?.value ?? '?'}`);
  if (t === 'ArrayExpression' || t === 'SpreadElement') return out('COPY', 'array');
  if (t === 'ReturnStatement' || t === 'ArrowFunctionExpression') return out('RETURN');
  if (t === 'VariableDeclarator' && n.init === p.node && n.id.type === 'Identifier' && depth < 2) {
    const b = par.scope.getBinding(n.id.name);
    if (b) return { cls: 'ALIAS', extra: n.id.name, consumer: '', follow: b.referencePaths.map((r) => ({ path: r })) };
  }
  if (t === 'VariableDeclarator') return out('ALIAS', 'unfollowed');
  if (t === 'ExpressionStatement') return out('OTHER', 'statement');
  return out('OTHER', t);
}
for (const f of files) {
  const src = readFileSync(f, 'utf8'); const rel = relative(TREE, f);
  let ast; try { ast = parse(src, { sourceType: 'module', plugins: ['jsx', ...(/\.tsx?$/.test(f) ? ['typescript'] : []), 'importMeta', 'topLevelAwait'], errorRecovery: true }); } catch (e) { rows.push({ file: rel, line: 0, cls: 'PARSE-ERROR', extra: String(e).slice(0, 200) }); continue; }
  const emit = (path, key, origin) => {
    const line = path.node.loc?.start.line ?? 0; const r = classify(path, 0, origin, src);
    const fn = symbolOf(path); const recv = path.node.object ? src.slice(path.node.object.start, path.node.object.end).slice(0, 60) : '(destructured)';
    if (r.cls === 'ALIAS' && r.follow) {
      if (!r.follow.length) rows.push({ file: rel, line, key, origin, cls: 'ALIAS-UNUSED', extra: r.extra, consumer: '' });
      for (const fp of r.follow) { const r2 = classify(fp.path, 1, origin, src); rows.push({ file: rel, line, key, origin, via: `${r.extra}@${fp.path.node.loc?.start.line}`, cls: r2.cls, extra: r2.extra, consumer: r2.consumer, fn, recv }); }
    } else rows.push({ file: rel, line, key, origin, cls: r.cls, extra: r.extra, consumer: r.consumer, fn, recv });
  };
  traverse(ast, {
    'MemberExpression|OptionalMemberExpression'(path) { const k = propName(path.node); if (isRoleKey(k)) emit(path, k, 'member'); },
    ObjectPattern(path) {
      for (const prop of path.node.properties) {
        if (prop.type !== 'ObjectProperty') continue; const k = prop.key?.name ?? prop.key?.value; if (!isRoleKey(k)) continue;
        const v = prop.value.type === 'AssignmentPattern' ? prop.value.left : prop.value; if (v.type !== 'Identifier') { rows.push({ file: rel, line: prop.loc.start.line, key: k, origin: 'destructure', cls: 'OTHER', extra: 'nested pattern', consumer: '' }); continue; }
        const b = path.scope.getBinding(v.name);
        if (!b) { rows.push({ file: rel, line: prop.loc.start.line, key: k, origin: 'destructure', cls: 'OTHER', extra: 'no binding', consumer: '' }); continue; }
        if (!b.referencePaths.length) rows.push({ file: rel, line: prop.loc.start.line, key: k, origin: 'destructure', cls: 'ALIAS-UNUSED', extra: v.name, consumer: '' });
        for (const r of b.referencePaths) { const c = classify(r, 1, 'destructure', src); rows.push({ file: rel, line: prop.loc.start.line, key: k, origin: 'destructure', via: `${v.name}@${r.node.loc?.start.line}`, cls: c.cls, extra: c.extra, consumer: c.consumer, fn: symbolOf(path), recv: src.slice(path.parentPath?.node?.init?.start ?? 0, path.parentPath?.node?.init?.end ?? 0).slice(0, 60) || '(param)' }); }
      }
    },
  });
}
writeFileSync(OUT, rows.map((r) => JSON.stringify(r)).join('\n') + '\n');
const by = {}; for (const r of rows) { const k = `${r.key === 'role' ? 'role' : r.key}`; by[r.cls] = (by[r.cls] || 0) + 1; }
console.log(JSON.stringify({ files: files.length, rows: rows.length, byClass: by }));
