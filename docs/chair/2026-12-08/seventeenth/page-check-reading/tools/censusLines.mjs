#!/usr/bin/env node
// censusLines.mjs: one controls.mjs JSON to lines a `diff` reads: "where | role | name | state | href target | field".
//   node censusLines.mjs <census.json> [--text main|body]   (--text: the printed text's lines instead)
import { readFileSync } from 'node:fs';
const [f, k, which] = process.argv.slice(2);
const j = JSON.parse(readFileSync(f, 'utf8'));
if (k === '--text') { process.stdout.write((j.text[which || 'main'] || '').split('\n').map((l) => l.trim()).filter(Boolean).join('\n') + '\n'); process.exit(0); }
for (const r of j.rows) {
  const field = r.type || r.fieldName || r.autocomplete ? ` | field type=${r.type ?? ''} name=${r.fieldName ?? ''} autocomplete=${r.autocomplete ?? ''}` : '';
  console.log(`${r.where} | ${r.role} | ${r.name} | ${r.state} | ${r.href ?? ''} ${r.target ?? ''}${r.controls ? ' controls=' + r.controls : ''}${r.visible === false ? ' HIDDEN' : ''}${field}`);
}
