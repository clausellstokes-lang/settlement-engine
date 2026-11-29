// prototype of the widened walker: forms F1 (the K3 shapes, NAME widened), F2 (equality with a literal), F3 (a called
// word helper), F4 (a name bound to a variable, then tested against words)
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { codeOnly } from '/home/user/settlement-engine/tests/helpers/codeOnlySource.js';
const ROOT = process.argv[2] || '/home/user/settlement-engine';
const NAME = String.raw`(?:\.faction\b|\.government\b|\.governingName\b|\bnameOf\(|\bfactionName\(|\bnameOfRow\(|\bfactionLabel\(|\b(?:f|faction|power|governing|gov|seat|rival|holder)\??\.name\b)`;
const shapes = (N) => [
  new RegExp(String.raw`\.(?:test|exec|has|includes)\(\s*[^;]{0,80}?` + N),
  new RegExp(N + String.raw`[^;=]{0,40}?\)?\s*\.(?:match|search|startsWith|endsWith)\(`),
  new RegExp(String.raw`(?:\.get\(|\b(?:formKindOf|officeKeysOfForm|catalogIdForName|seatRowOf|bareForm)\()\s*(?:String\()?\s*[\w$]*` + N),
  new RegExp(String.raw`[\w$)\]]\[\s*(?:String\()?\s*[\w$]*` + N),
];
const F1 = shapes(NAME);
const NOTYPEOF = (l, m) => !/typeof\s*[^=&|]*$/.test(l.slice(0, m.index + m[0].length).replace(/[!=]==?\s*['"`][^]*$/, ''));
const F2 = [new RegExp(NAME + String.raw`[\w$.?()\]]*\s*[!=]==?\s*['"\x60]`), new RegExp(String.raw`['"\x60]\s*[!=]==?\s*[\w$.?(]*` + NAME)];
const TITLE = String.raw`'[A-Z][\w']*(?: (?:of |the )?[A-Z][\w']*)+'`;
const F2B = new RegExp(String.raw`\b[\w$\]]+\??\.name\s*[!=]==?\s*${TITLE}|${TITLE}\s*[!=]==?\s*[\w$]+\??\.name\b`);
const WORDTEST = (v) => [
  new RegExp(String.raw`(?:\/[gimsuy]*|\b[A-Z][A-Z0-9_]{2,}|\b(?:re|rx|regex|pattern))\.(?:test|exec|has|includes)\(\s*(?:String\()?\s*${v}\b`),
  new RegExp(String.raw`\b${v}\b\s*\)?\s*\.(?:match|search|startsWith|endsWith|includes)\(\s*(?:\/|['"]|[A-Z][A-Z0-9_]{2,})`),
  new RegExp(String.raw`(?<!typeof\s+(?:[\w$]+\.)*)\b${v}\s*[!=]==?\s*['"] |['"] [^'"]*['"]\s*[!=]==?\s*${v}\b`),
  new RegExp(String.raw`\b[A-Z][A-Z0-9_]{2,}\[\s*${v}\s*\]`),
];
const files = []; const walk = (d) => { for (const e of readdirSync(d)) { const p = join(d, e); if (statSync(p).isDirectory()) walk(p); else if (/\.(?:js|jsx|mjs)$/.test(e)) files.push(p); } }; walk(join(ROOT, 'src'));
const code = new Map(files.map((f) => [f, codeOnly(readFileSync(f, 'utf8'))]));
// F3: a helper whose first parameter is tested against words (a regex, a CONSTANT table, a literal), in its own body
const helpers = new Set(); const local = new Map(); const exported = new Set();
for (const [file, c] of code) { const L = c.split('\n'); const mine = new Set(); local.set(file, mine);
  L.forEach((l, i) => { let m = /^\s*(?:export\s+)?(?:const|let)\s+([\w$]+)\s*=\s*\(?\s*([\w$]+)\s*(?:,[^)]*)?\)?\s*=>(.*)$/.exec(l); let body = null; let fn; let p;
    if (m) { fn = m[1]; p = m[2]; body = m[3]; let k = i; while (!/;\s*$/.test(L[k]) && k < i + 8) { k++; body += `\n${L[k] || ''}`; } }
    else { m = /^(\s*)(?:export\s+)?function\s+([\w$]+)\s*\(\s*([\w$]+)/.exec(l); if (m) { fn = m[2]; p = m[3]; const ind = m[1]; let k = i + 1; body = ''; while (k < L.length && !new RegExp(`^${ind}\\}`).test(L[k])) { body += `\n${L[k]}`; k++; } } }
    if (!fn || !p || p.length < 2 || !body) return;
    if (WORDTEST(p).some((r) => r.test(body))) { helpers.add(fn); mine.add(fn); if (/^\s*export\b/.test(l)) exported.add(fn); } }); }
let F3src = '';
const f3For = (file, c) => { const inScope = new Set(local.get(file)); for (const m of c.matchAll(/import\s*\{([^}]*)\}/g)) for (const id of m[1].split(',')) { const n = id.trim().split(/\s+as\s+/).pop(); if (exported.has(id.trim().split(/\s+as\s+/)[0])) inScope.add(n); } F3src = [...inScope].join('|'); return inScope.size ? new RegExp(String.raw`(?<![.\w$])(?:${[...inScope].join('|')})\(\s*(?:String\()?\s*[^;,)]{0,40}?` + NAME) : null; };
const res = {}; const out = [];
for (const [abs, c] of code) { const rel = relative(ROOT, abs).split('\\').join('/'); if (rel === 'src/domain/facts/powerKind.js') continue;
  const L = c.split('\n'); const raw = readFileSync(abs, 'utf8').split('\n'); const F3 = f3For(abs, readFileSync(abs, 'utf8'));
  const bound = []; // [line index, var]
  L.forEach((l, i) => { const m = new RegExp(String.raw`\b(?:const|let)\s+([\w$]+)\s*=\s*(?:String\(|text\(|str\(|clean\w*\()?\s*[\w$?.]*${NAME}`).exec(l); if (m) bound.push([i, m[1]]); });
  L.forEach((l, i) => { const forms = [];
    if (F1.some((r) => r.test(l))) forms.push('F1');
    for (const r of F2) { const m = r.exec(l); if (m && NOTYPEOF(l, m)) { forms.push('F2'); break; } }
    if (!forms.includes('F2') && F2B.test(raw[i] || '') && !/typeof/.test(l)) forms.push('F2');
    if (F3 && F3.test(l)) forms.push('F3');
    for (const [at, v] of bound) if (i > at && i <= at + 60 && (WORDTEST(v).some((r) => r.test(l)) || new RegExp(String.raw`\b(?:formKindOf|officeKeysOfForm|catalogIdForName|seatRowOf|bareForm|isCrownedForm|officeFamilyOfForm|faceRowsOfName${F3src ? '|' + F3src : ''})\(\s*(?:String\()?\s*${v}\b`).test(l))) { forms.push('F4'); break; }
    if (/\bfunction\s+[\w$]+\s*\(/.test(l)) forms.length = 0; if (!forms.length) return; (res[rel] ||= []).push(i + 1); out.push(`${forms.join('+')} ${rel}:${i + 1} ${(raw[i] || '').trim().slice(0, 140)}`); }); }
console.log('helpers', helpers.size);
console.log('files', Object.keys(res).length, 'lines', Object.values(res).reduce((a, b) => a + b.length, 0));
console.log(out.join('\n'));
