// node reach.mjs <root> <changed list>: for each changed src file, whether the BIRTH entry (generateSettlementPipeline.js)
// and the PRINT roots (the dossier, the session view, the players' page, the PDF exporter, the frozen card) reach it by
// static and dynamic imports.
import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
const ROOT = process.argv[2]; const changed = readFileSync(process.argv[3], 'utf8').trim().split('\n');
const RE = /(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]|import\(\s*['"`]([^'"`$]+)['"`]\s*\)/g;
const res = (from, spec) => { if (!spec.startsWith('.')) return null; const b = resolve(dirname(from), spec); for (const c of [b, b + '.js', b + '.jsx', b + '.mjs', b + '/index.js']) if (existsSync(c) && statSync(c).isFile()) return c; return null; };
const closure = (roots) => { const seen = new Set(); const q = roots.map((r) => resolve(ROOT, r)); while (q.length) { const f = q.pop(); if (seen.has(f)) continue; seen.add(f); let s; try { s = readFileSync(f, 'utf8'); } catch { continue; } for (const m of s.matchAll(RE)) { const t = res(f, m[1] || m[2] || m[3]); if (t && !seen.has(t)) q.push(t); } } return seen; };
const BIRTH = closure(['src/generators/generateSettlementPipeline.js']);
const PRINT = closure(['src/components/OutputContainer.jsx', 'src/components/session/SessionMode.jsx', 'src/components/PartyLinkView.jsx', 'src/utils/generateSettlementPDF.js', 'src/pdf/SettlementPDF.jsx', 'src/components/settlements/SettlementCard.jsx', 'src/domain/summary/settlementQuickGuide.js']);
for (const c of changed) { const f = resolve(ROOT, c); console.log([c, BIRTH.has(f) ? 'birth' : '-', PRINT.has(f) ? 'print' : '-'].join('\t')); }
