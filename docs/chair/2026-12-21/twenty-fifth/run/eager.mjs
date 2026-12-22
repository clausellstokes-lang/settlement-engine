// eager.mjs <tree> [target ...] : the first load's static import graph from src/main.jsx; prints its size, and for each target the shortest road to it
import { readFileSync, existsSync, statSync } from 'node:fs'; import { resolve, dirname, relative } from 'node:path'; import { createRequire } from 'node:module';
const tree=resolve(process.argv[2]); const cut=new Set((process.env.CUT||'').split(',').filter(Boolean)); const targets=process.argv.slice(3); const req=createRequire(tree+'/package.json');
let init,parse; try{({init,parse}=await import(req.resolve('es-module-lexer')));}catch{ ({init,parse}=await import(tree+'/node_modules/es-module-lexer/dist/lexer.js')); }
await init; const esbuild=req('esbuild');
const ext=['','.js','.jsx','.ts','.tsx','.mjs','.json','/index.js','/index.jsx'];
const res=(from,s)=>{ if(!s.startsWith('.')&&!s.startsWith('/')) return null; const b=s.startsWith('/')?tree+s:resolve(dirname(from),s.split('?')[0]); for(const e of ext){const p=b+e; if(existsSync(p)&&statSync(p).isFile()) return p;} return null; };
const imports=f=>{ if(!/\.(jsx?|tsx?|mjs)$/.test(f)) return []; const src=esbuild.transformSync(readFileSync(f,'utf8'),{loader:/x$/.test(f)?f.split('.').pop():(f.endsWith('.ts')?'ts':'jsx'),format:'esm',jsx:'automatic'}).code; const [im]=parse(src); return im.filter(i=>i.d===-1&&i.n).map(i=>res(f,i.n)).filter(Boolean); };
const entry=['src/main.jsx','src/main.js'].map(p=>tree+'/'+p).find(existsSync); const from=new Map([[entry,null]]); const q=[entry]; const importers=new Map();
while(q.length){ const f=q.shift(); for(const g of imports(f)){ if(cut.has(relative(tree,f)+'>'+relative(tree,g))) continue; if(!importers.has(g)) importers.set(g,[]); importers.get(g).push(f); if(!from.has(g)){from.set(g,f); q.push(g);} } }
const r=f=>relative(tree,f); let bytes=0; for(const f of from.keys()) bytes+=statSync(f).size; console.log('first load:',from.size,'files,',Math.round(bytes/1024),'KB of source');
for(const t of targets){ const f=tree+'/'+t; if(!from.has(f)){console.log('-- not in the first load:',t); continue;} const road=[]; for(let x=f;x;x=from.get(x)) road.push(r(x)); console.log('-- road to',t+':\n   '+road.reverse().join('\n   ')); console.log('   imported in the first load by:',importers.get(f).map(r).join(', ')); }
