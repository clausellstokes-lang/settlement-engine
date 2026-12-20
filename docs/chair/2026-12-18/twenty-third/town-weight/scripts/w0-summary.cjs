// TOWN WEIGHT 1, (W0): the summary of w0-measure.mjs. Run: node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w0-summary.cjs <out.json>
const o=require(require('node:path').resolve(process.argv[2]||'w0.json'));
const agg={};
for(const t of o.towns){for(const c of t.changes){
 const k=c.kind; const a=agg[k]||(agg[k]={n:0,placed:0,pm:0,max:0,newPower:0,im:0,imax:0,newInc:0,pros:0,gov:0,shifts:[]});
 if(k==='siege'||k==='no crisis'||k==='isolated'){}
 a.n++; if(c.placed!==false)a.placed++;
 const d=c.diff; if(d.powersMoved.length)a.pm++; a.max=Math.max(a.max,d.powerMaxShift); if(d.powersAdded.length)a.newPower++;
 if(d.incomeMoved.length)a.im++; a.imax=Math.max(a.imax,d.incomeMaxShift); if(d.incomeAdded.length)a.newInc++;
 if(d.prosperity)a.pros++; if(d.governing)a.gov++; a.shifts.push(d.powerMaxShift);
}}
for(const [k,a] of Object.entries(agg)){const s=a.shifts.sort((x,y)=>x-y);console.log(k.padEnd(10),'n',a.n,'placed',a.placed,'powersMoved',a.pm,'median',s[Math.floor(s.length/2)],'max',a.max,'newPower',a.newPower,'incMoved',a.im,'incMax',a.imax,'newInc',a.newInc,'pros',a.pros,'gov',a.gov)}
// siege vs no crisis
for(const t of o.towns){const s=t.changes.find(c=>c.kind==='siege').after,n=t.changes.find(c=>c.kind==='no crisis').after,i=t.changes.find(c=>c.kind==='isolated').after;
 console.log('\n'+t.label,'\n nocrisis',JSON.stringify(n.powers),JSON.stringify(n.income),n.prosperity,'\n siege   ',JSON.stringify(s.powers),JSON.stringify(s.income),s.prosperity,JSON.stringify(s.stresses),'\n isolated',JSON.stringify(i.powers),JSON.stringify(i.income),i.prosperity, 'deps base',t.base.deps.length,'iso',i.deps.join(','))}
