const fs=require('fs'); const f=process.argv[2]; const L=fs.readFileSync(f,'utf8').trim().split('\n').map(JSON.parse);
let rep=0, nf=0, changed=0, keeperInvolved=0; const cls={}; const towns=new Set();
for (const r of L) { towns.add(r.corpus+':'+r.seed); if (r.changed.length) { changed++; console.log('CHANGED', r.corpus, r.seed, r.s, JSON.stringify(r.changed)); } if (!r.repeats.length) continue; rep++;
  if (r.repeats.some(x=>x.who.includes('keeper'))) keeperInvolved++;
  for (const x of r.repeats) { const k=x.cls+'/'+x.who+'/'+(x.forced?'forced':'NOT-FORCED'); cls[k]=(cls[k]||0)+1; if (!x.forced) nf++; if (process.argv[3]==="v" || !x.forced) console.log(x.forced?'F ':'NF', r.corpus, r.seed, r.s, x.cls, x.who, 'holders', x.classHolders, 'rows', x.rows, JSON.stringify(x.line).slice(0,90)); } }
console.log('towns', towns.size, 'rolls', L.length, 'with a repeat', rep, '(keeper involved', keeperInvolved+')', 'not forced', nf, 'rerolls with a keeper changed', changed); console.log(JSON.stringify(cls));
const K = L.map(r=>r.K); console.log('K1', K.filter(k=>k.k1>=0).length, 'K2', K.filter(k=>k.k2>=0).length, 'K3', K.filter(k=>k.k3>=0).length, 'K4', K.filter(k=>k.k4>=0).length, 'K5', K.filter(k=>k.k5>=0).length);
console.log('kept/keptBefore', JSON.stringify(L.reduce((a,r)=>{a[r.kept+'/'+r.keptBefore]=(a[r.kept+'/'+r.keptBefore]||0)+1;return a;},{})), 'added person line', JSON.stringify([...new Set(L.map(r=>r.addedLine))]));
