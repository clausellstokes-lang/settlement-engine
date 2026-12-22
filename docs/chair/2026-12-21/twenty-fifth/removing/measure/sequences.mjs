import {forge,copy} from './one.mjs'; import fs from 'node:fs';
const R=new URL('../../../../../../src/', import.meta.url).href;
const {applyTownChange}=await import(R+'domain/townEdit/door.js');const {recordBatteryFindings}=await import(R+'generators/recordBatteryFindings.js');const {recordInvariants}=await import(R+'domain/edit/recordInvariants.js');const {seatCandidatesOf}=await import(R+'domain/dossier/seatHolder.js');const {rulerChoicesOf}=await import(R+'domain/townEdit/rulerChoose.js');
const k=Number(process.argv[2]);const T=['hamlet','village','town','city','metropolis','thorp'];let steps=0;const bad=[];const end=Date.now()+70000;
for(let i=k;i<200&&Date.now()<end;i+=4){const t=T[i%6];const s0=forge(t,20+i);let s=s0;const f0=new Set(recordBatteryFindings(s).map(f=>f.path+f.detail));const path=[];
 const iv=(x)=>{try{const r=recordInvariants(x);return JSON.stringify(r?.findings??r?.violations??r??[]).slice(0,200)}catch(e){return 'ERR '+e.message}};
 const iv0=iv(s);
 const opts=rulerChoicesOf(s).filter(c=>!c.on);if(i%3===0&&opts.length)path.push({kind:'choose-ruler',power:opts[i%opts.length].id});
 for(let n=0;n<7;n++)path.push(n);
 const did=[];
 for(const p of path){let c=p;if(typeof p==='number'){const h=s.institutions,e=s.economicState;const st=[s.stress].flat().filter(Boolean);
   c=[()=>({kind:'remove-person',id:(seatCandidatesOf(s)[0]||s.npcs[0])?.id}),()=>st[0]&&({kind:'remove-crisis',type:st[0].type}),()=>h.length&&({kind:'remove-institution',name:h[(i*5+3)%h.length].name}),()=>({kind:'remove-person',id:(seatCandidatesOf(s)[0]||s.npcs[0])?.id}),()=>e.primaryExports?.[0]&&({kind:'remove-export',label:e.primaryExports[0]}),()=>h.length&&({kind:'remove-institution',name:h[(i*3+1)%h.length].name}),()=>e.primaryImports?.[0]&&({kind:'remove-import',label:e.primaryImports[0]})][p]();if(!c||(c.kind==='remove-person'&&!c.id))continue;}
   const govBefore=s.powerStructure.governingName,occ=s.powerStructure.seat?.standing;const r=applyTownChange({id:'x',settlement:copy(s)},c);did.push(c.kind+':'+(c.name||c.type||c.id||c.label||c.power));steps++;
   if(!r.ok){bad.push([t,i,did.join(' > '),r.code,r.detail]);break;}
   const a=r.town.settlement;const m=a.powerStructure.factions.filter(f=>f.isGoverning).map(f=>f.faction);
   if(m.length!==1||m[0]!==a.powerStructure.governingName)bad.push([t,i,did.at(-1),'MARK',m,a.powerStructure.governingName]);
   if(c.kind.startsWith('remove')&&!occ&&a.powerStructure.governingName!==govBefore)bad.push([t,i,did.at(-1),'MOVED',govBefore,a.powerStructure.governingName]);
   const sum=a.powerStructure.factions.reduce((x,f)=>x+f.power,0);if(Math.round(sum)!==100)bad.push([t,i,did.at(-1),'SUM',sum]);
   s=a;}
 const fresh=recordBatteryFindings(s).filter(f=>!f0.has(f.path+f.detail)&&!/seat_unfilled/.test(f.detail));if(fresh.length)bad.push([t,i,did.join(' > '),'BAT',JSON.stringify(fresh).slice(0,300)]);
 if(iv(s)!==iv0)bad.push([t,i,'INV',iv0,iv(s)]);}
fs.writeFileSync('seq'+k+'.json',JSON.stringify({steps,bad}));
