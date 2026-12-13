// sab4-code-equal.cjs (SOUTH ASIAN BUILD 4; a measure): two JS files parse to one tree once comments and positions are stripped.
const espree = require(require.resolve('espree', { paths: [process.cwd()] }));
const fs = require('fs');
const strip = (n) => { if (Array.isArray(n)) return n.map(strip); if (n && typeof n === 'object') { const o = {}; for (const k of Object.keys(n)) if (!['start', 'end', 'range', 'loc', 'comments'].includes(k)) o[k] = strip(n[k]); return o; } return n; };
const ast = (f) => JSON.stringify(strip(espree.parse(fs.readFileSync(f, 'utf8'), { ecmaVersion: 'latest', sourceType: 'module' })));
const [a, b] = process.argv.slice(2); const A = ast(a), B = ast(b);
console.log('code (comments and positions stripped) equal:', A === B, 'length', A.length);
