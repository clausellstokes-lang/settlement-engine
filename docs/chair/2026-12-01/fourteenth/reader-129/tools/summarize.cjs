const fs = require('fs');
const f = process.argv[2]; const j = JSON.parse(fs.readFileSync(f, 'utf8'));
const s = j.summary; console.log(JSON.stringify(s));
const labels = new Map(); for (const h of j.hits) { const k = h.label.replace(/town\d+|realm\d+/g, 'N').replace(/member \S+/, 'member') + ' | ' + h.kind; labels.set(k, (labels.get(k) || 0) + 1); }
console.log('HITS by surface|kind:', JSON.stringify([...labels].slice(0, 40)));
const fk = j.files.map((x) => x.name.replace(/[0-9a-f]{6}\.zip$/, '<id>.zip')); const kinds = {}; for (const n of fk) { const e = n.split('.').pop(); kinds[e] = (kinds[e] || 0) + 1; }
console.log('FILES by ext:', JSON.stringify(kinds), 'with hits:', j.files.filter((x) => x.found.length).length, 'total text chars:', j.files.reduce((a, x) => a + x.textChars, 0));
console.log('ERRORS:', j.errors.length, JSON.stringify(j.errors.slice(0, 8)));
