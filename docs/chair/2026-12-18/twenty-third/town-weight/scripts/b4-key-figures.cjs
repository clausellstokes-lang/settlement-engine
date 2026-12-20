// TOWN WEIGHT 2, (b4): the first-paint closure (dist/index.html's module script through every static import) and the
// named chunks of each built dist given. Run: node docs/chair/2026-12-18/twenty-third/town-weight/scripts/b4-key-figures.cjs <dist> [<dist> ...]
const z=require('zlib'),fs=require('fs'),p=require('path');
for (const root of process.argv.slice(2)) {
  const A=p.join(root,'assets'); const files=fs.readdirSync(A);
  const html=fs.readFileSync(p.join(root,'index.html'),'utf8'); const entry=[...html.matchAll(/<script type="module"[^>]*src="\/?([^"]+)"/g)].map(m=>m[1]);
  const seen=new Set(),st=[...entry];
  while(st.length){const f=st.pop();if(seen.has(f))continue;seen.add(f);const s=fs.readFileSync(p.join(root,f),'utf8');for(const m of s.matchAll(/(?:import|export)\s*(?:[^"'();]*?from\s*)?["'](\.\/[^"']+\.js)["']/g))st.push(p.normalize(p.join(p.dirname(f),m[1])));}
  let raw=0,gz=0,br=0;for(const f of seen){const b=fs.readFileSync(p.join(root,f));raw+=b.length;gz+=z.gzipSync(b,{level:9}).length;br+=z.brotliCompressSync(b).length;}
  const sz=(re)=>files.filter(f=>re.test(f)).map(f=>f.replace(/-[\w-]{8}\.js$/,'')+' '+fs.statSync(p.join(A,f)).size).join(', ');
  console.log(root.replace(/.*\/(wt-base|settlement-engine)\/.*/,'$1'), '| first paint', seen.size, 'files raw', raw, 'gzip', gz, 'brotli', br, '|', sz(/^(engine|engine-core|generation\.worker|town-weight|coherence-lazy)-[\w-]{8}\.js$/));
}
