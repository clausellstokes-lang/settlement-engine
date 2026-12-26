import { forge, imp, row, change, rulerChoicesOf } from './h.mjs';
const { CARD_KINDS } = await imp('src/domain/display/galleryVeil.js'); const idOf=(c)=>String(CARD_KINDS.conflict.idOf(c));
const P={thorp:60,hamlet:200,village:700,town:2400,city:9000}; let n1=0,b1=0; const t0=Date.now();
const Q=(s)=>s.conflicts||[]; const say=(c)=>`${c.parties.join(' v ')}: ${c.issue}`;
// 1. words on a conflict, another size
for(let i=0;i<14;i++){ const z=['village','town','hamlet','city'][i%4]; const s=forge({settType:z},`cc-${i}`); for(const c of Q(s)) for(const size of ['village','city','town','hamlet'].filter((x)=>x!==z)){ const e=[{part:`card:conflict:${idOf(c)}`,field:['desc'],html:'<p>My own words.</p>',forged:c.desc}]; const r=change({id:'x',settlement:s,dossier_edits:e},{kind:'change-place',size,population:P[size]}); if(!r.ok)continue; n1++;
  const now=Q(r.town.settlement).filter((x)=>x.issue===c.issue); const stands=new Set(r.town.settlement.powerStructure.factions.map((f)=>f.faction)); const ghost=now.filter((x)=>!x.parties.every((p)=>stands.has(p)));
  const words=(r.town.dossier_edits||[]).some((d)=>now.some((x)=>d.part===`card:conflict:${idOf(x)}`)); if(now.length>1||ghost.length||(now.length===1&&!words)){b1++; if(b1<5)console.log('1',z,'to',size,say(c),'=>',now.map(say),'words on it:',words);} } }
console.log('1: asked',n1,'bad',b1,Date.now()-t0);
// 2. a kept conflict comes back though its ground is gone
let n2=0,b2=0; const walls=/wall|palisade|gate/i;
for(let i=0;i<70;i++){ const z=['town','city','village'][i%3]; const s=forge({settType:z},`cw-${i}`); const w=Q(s).filter((c)=>/\bwalls?\b/i.test(c.issue)); if(!w.length)continue; const a=change(row(s),{kind:'add-crisis',type:'famine'}); if(!a.ok)continue; let t=a.town; for(const h of s.institutions.filter((x)=>walls.test(x.name))){const r=change(t,{kind:'remove-institution',name:h.name}); if(r.ok)t=r.town;} const d=change(t,{kind:'remove-crisis',type:'famine'}); if(!d.ok)continue; n2++; const S=d.town.settlement; if(Q(S).some((c)=>/\bwalls?\b/i.test(c.issue))){b2++; console.log('2',z,`cw-${i}`,Q(S).filter((c)=>/\bwalls?\b/i.test(c.issue)).map(say),'houses:',S.institutions.filter((x)=>walls.test(x.name)).map((x)=>x.name));} }
console.log('2: asked',n2,'bad',b2,Date.now()-t0);
// 2b. born under siege, another ruler, siege lifted, first ruler back
let n3=0,b3=0; for(let i=0;i<8;i++){ const s=forge({settType:['town','city'][i%2],stress:'under_siege',tradeRouteAccess:'port',terrainOverride:'coastal'},`cs-${i}`); const ch=rulerChoicesOf(s); const on=ch.find((x)=>x.on), o=ch.filter((x)=>!x.on)[0]; if(!on||!o)continue; let t=row(s); let ok=true; for(const c of [{kind:'choose-ruler',power:o.id},{kind:'remove-crisis',type:'under_siege'},{kind:'choose-ruler',power:on.id}]){const r=change(t,c); if(!r.ok){ok=false;break;} t=r.town;} if(!ok)continue; n3++; const hit=(JSON.stringify(t.settlement.npcs.map((x)=>x.plotHooks)).match(/[^"]*(water closed|besieg|siege)[^"]*/gi)||[]).concat((JSON.stringify(Q(t.settlement)).match(/[^"]*(water closed|besieg|siege)[^"]*/gi)||[])); if(hit.length){b3++; console.log('2b',i,hit.slice(0,2));} }
console.log('2b: asked',n3,'bad',b3,Date.now()-t0);
