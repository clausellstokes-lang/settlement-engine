// eachrow.mjs <tree> <file with one test path a line> [write] : each `it.each(TABLE)(title, check)` of a named test file becomes one plain test over everyRow(TABLE, check[, between]);
// `between` = the file's own beforeEach and afterEach, where it has one of each at most and they stand at the file's top level.
import { createRequire } from 'node:module'; import fs from 'node:fs'; import path from 'node:path';
const [, , TREE, LIST, WRITE] = process.argv; const req = createRequire(path.join(TREE, 'package.json')); const acornBase = req('acorn'); const acorn = acornBase.Parser.extend(req('acorn-jsx')()); const MagicString = (req('magic-string').default || req('magic-string'));
const PLACE = /%[sdifjoOcp#$%]|\$[A-Za-z_][\w.]*/g; let files = 0, calls = 0; const skipped = [];
for (const rel of fs.readFileSync(LIST, 'utf8').split('\n').filter(Boolean)) {
  const file = path.join(TREE, rel); const src = fs.readFileSync(file, 'utf8'); let ast;
  try { ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true }); } catch (e) { skipped.push([rel, 'parse ' + e.message]); continue; }
  const s = new MagicString(src); let n = 0; const why = []; let lastImport = null;
  for (const st of ast.body) if (st.type === 'ImportDeclaration') lastImport = st;
  const hooks = {}; let nested = 0; // the file's own hooks: at most one of each, at the top level, without a parameter
  const hookOf = (st) => st.type === 'ExpressionStatement' && st.expression.type === 'CallExpression' && st.expression.callee.type === 'Identifier' && ['beforeEach', 'afterEach'].includes(st.expression.callee.name) ? st.expression : null;
  for (const st of ast.body) { const h = hookOf(st); if (h) { if (hooks[h.callee.name]) why.push('two hooks'); hooks[h.callee.name] = { st, fn: h.arguments[0], more: h.arguments.length > 1 }; } }
  const count = (node) => { if (!node || typeof node !== 'object') return; if (Array.isArray(node)) { node.forEach(count); return; } if (hookOf(node)) nested += 1; for (const k of Object.keys(node)) if (k !== 'loc' && k !== 'range') count(node[k]); }; count(ast.body);
  if (nested > Object.keys(hooks).length) why.push('nested hook'); let third = '';
  const names = {}; for (const [k, h] of Object.entries(hooks)) {
    if (h.more || !h.fn || (h.fn.type !== 'Identifier' && !/Function/.test(h.fn.type)) || (h.fn.params || []).length) { why.push('hook shape'); continue; }
    if (h.fn.type === 'Identifier') { names[k] = h.fn.name; continue; }
    const n1 = k === 'beforeEach' ? 'beforeRow' : 'afterRow'; if (new RegExp(`\\b${n1}\\b`).test(src)) { why.push('name taken'); continue; } names[k] = n1;
  }
  const visit = (node) => {
    if (!node || typeof node !== 'object') return; if (Array.isArray(node)) { node.forEach(visit); return; }
    if (typeof node.type !== 'string') return;
    if (node.type === 'CallExpression' && node.callee.type === 'CallExpression' && node.callee.callee.type === 'MemberExpression' && !node.callee.callee.computed && node.callee.callee.property.name === 'each') {
      const who = node.callee.callee.object; const [table] = node.callee.arguments; const [title, fn, time] = node.arguments;
      if (who.type !== 'Identifier' || !['it', 'test'].includes(who.name)) { why.push('not it or test'); return; }
      if (node.callee.arguments.length !== 1 || !title || !fn || node.arguments.length > 3) { why.push('arguments'); return; }
      if (!(title.type === 'Literal' && typeof title.value === 'string') && !(title.type === 'TemplateLiteral' && title.expressions.length === 0)) { why.push('title'); return; }
      if (time && time.type === 'ObjectExpression') { why.push('options'); return; }
      const bare = String(title.type === 'Literal' ? title.value : title.quasis[0].value.cooked).replace(PLACE, '').replace(/[^A-Za-z]/g, '');
      // it.each(TABLE)(TITLE, FN[, TIME])  ->  it(TITLE, () => everyRow(TABLE, FN)[, TIME])
      const t = src.slice(title.start, title.end), q = t[0]; const said = bare.length ? t : q + 'every row: ' + t.slice(1);
      s.overwrite(who.end, table.start, `(${said}, () => everyRow(`); s.overwrite(table.end, fn.start, ', '); s.appendLeft(fn.end, third ? `, ${third})` : ')'); n += 1; return;
    }
    if (node.type === 'TaggedTemplateExpression' && node.tag.type === 'MemberExpression' && node.tag.property.name === 'each') why.push('tagged');
    for (const k of Object.keys(node)) if (k !== 'loc' && k !== 'range') visit(node[k]);
  };
  third = names.afterEach && names.beforeEach ? 'betweenRows' : names.afterEach || names.beforeEach || '';
  visit(ast.body);
  if (n && !why.length) for (const [k, h] of Object.entries(hooks)) if (h.fn.type !== 'Identifier') { s.overwrite(h.st.start, h.fn.start, `const ${names[k]} = `); s.overwrite(h.fn.end, h.st.end, `;\n${k}(${names[k]});`); }
  if (third === 'betweenRows' && n && !why.length) s.appendLeft(Math.max(hooks.afterEach.st.end, hooks.beforeEach.st.end), `\nconst betweenRows = async () => { await ${names.afterEach}(); await ${names.beforeEach}(); };`);
  if (why.length || !n) { skipped.push([rel, why.join(',') || 'no call']); continue; }
  let up = path.relative(path.dirname(rel), 'tests/helpers/everyRow.js').split(path.sep).join('/'); if (!up.startsWith('.')) up = './' + up;
  s.appendLeft(lastImport.end, `\nimport { everyRow } from '${up}';`); const out = s.toString();
  try { acorn.parse(out, { ecmaVersion: 'latest', sourceType: 'module', allowHashBang: true }); } catch (e) { skipped.push([rel, 'result ' + e.message]); continue; }
  if (WRITE === 'write') fs.writeFileSync(file, out); files += 1; calls += n;
}
console.log(JSON.stringify({ files, calls, skipped }, null, 1));
