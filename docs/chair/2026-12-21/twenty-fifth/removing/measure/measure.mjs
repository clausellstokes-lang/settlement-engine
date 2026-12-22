const R=new URL('../../../../../../src/', import.meta.url).href;
const [,, shard, of, out, per='10'] = process.argv;
const { generateSettlementPipeline } = await import(R+'generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import(R+'domain/density/densityCreateBoundary.js');
const { applyTownChange } = await import(R+'domain/townEdit/door.js');
const { recordBatteryFindings } = await import(R+'generators/recordBatteryFindings.js');
const { seatCandidatesOf } = await import(R+'domain/dossier/seatHolder.js');
const { crisesOf } = await import(R+'domain/townEdit/houseCrisis.js');
const fs = await import('node:fs'); const {namesStanding}=await import(R+'domain/townEdit/namesStanding.js');
await loadGenerationLawPayloads();
const T=['thorp','hamlet','village','town','city','metropolis'];
const CR=[null,'under_siege','occupied','slave_revolt','succession_void','plague_onset','famine','indebted','wartime','mass_migration','politically_fractured','infiltrated'];
const C=['germanic','norse','latin','east_asian','celtic','slavic','greek','arabic','south_asian','mesoamerican'];
const copy=(x)=>JSON.parse(JSON.stringify(x));
const res=[];
const SKIP=new Set(['simulationTrace','generationCoherenceReceipt','goneInstitutions','_userEdits']);
const walk=(v,at,t,o)=>{ if(typeof v==='string'){ if(t.test(v)) o.push(at+' :: '+v.slice(0,160)); } else if(Array.isArray(v)) v.forEach((x,i)=>walk(x,`${at}[]`,t,o)); else if(v&&typeof v==='object') for(const [k,x] of Object.entries(v)){ if(SKIP.has(k)&&at==='') continue; if(t.test(k)) o.push(at+'.{key}'+' :: '+k); walk(x,at?`${at}.${k}`:k,t,o);} return o; };
const esc=(s)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
let n=-1;
for(let i=0;i<Number(per);i++) for(const t of T){ n++; if(n%Number(of)!==Number(shard)) continue;
  const cr=CR[(i+T.indexOf(t))%CR.length];
  const seed=`rm-${t}-${i}`;
  let s; try { s=copy(generateSettlementPipeline({...birthConfig({settType:t,culture:C[i%C.length],...(cr?{selectedStresses:[cr],selectedStressesRandom:false}:{})}),_seatLawVersion:3},null,{seed,customContent:{}})); } catch(e){ res.push({seed,forge:String(e)}); continue; }
  const ruler=seatCandidatesOf(s)[0];
  const ps=s.powerStructure;
  const housed=s.institutions.filter(h=>s.npcs.some(p=>p.institution?.kind==='house'&&p.institution.key===h.name));
  const eco=s.economicState;
  const ch=[ruler&&['person',{kind:'remove-person',id:ruler.id},ruler.name.replace(/\s*\(.*\)$/,'')],
    housed.length&&['institution',{kind:'remove-institution',name:housed[(i*7)%housed.length].name},housed[(i*7)%housed.length].name],
    crisesOf(s.stress)[0]&&['crisis',{kind:'remove-crisis',type:crisesOf(s.stress)[0].type},crisesOf(s.stress)[0].label],
    eco.primaryExports?.length&&['export',{kind:'remove-export',label:String(eco.primaryExports[i%eco.primaryExports.length])},String(eco.primaryExports[i%eco.primaryExports.length])],
    eco.primaryImports?.length&&['import',{kind:'remove-import',label:String(eco.primaryImports[i%eco.primaryImports.length])},String(eco.primaryImports[i%eco.primaryImports.length])]].filter(Boolean);
  const before=new Set(recordBatteryFindings(s).map(f=>JSON.stringify(f)));
  for(const [k,c,name] of ch){
    const save={id:'x',name:s.name,settlement:copy(s)};
    const t0=performance.now(); const r=applyTownChange(save,c); const ms=performance.now()-t0;
    const row={seed,cr,k,name,c,ms:Math.round(ms),ok:r.ok,code:r.code,detail:r.detail};
    if(r.ok){ const a=r.town.settlement; const p2=a.powerStructure;
      const at=seatCandidatesOf(a)[0];
      Object.assign(row,{ruler:ruler?.name,gov:[ps.governingName,ps.seat?.kind,ps.seat?.way,ps.government,ps.seat?.crisis?.government?.name??null,ps.seat?.standing?.power??null],gov2:[p2.governingName,p2.seat?.kind,p2.seat?.way,p2.government,p2.seat?.crisis?.government?.name??null,p2.seat?.standing?.power??null],ruler2:at?.name??null,
       pw:ps.factions.map(f=>[f.faction,f.power]),pw2:p2.factions.map(f=>[f.faction,f.power]),
       bat:recordBatteryFindings(a).filter(f=>!before.has(JSON.stringify(f))),left:r.left,
       gone:s.npcs.filter(p=>!a.npcs.some(q=>q.id===p.id)).map(p=>p.name),
       names:walk(a,'',new RegExp(`(?<![\\p{L}\\p{N}])${esc(name)}(?![\\p{L}\\p{N}])`,k==='crisis'||k==='export'||k==='import'?'iu':'u'),[])});
      row.stand=namesStanding(a,name,{anyCase:['crisis','export','import'].includes(k)}).parts;row.first=k==='person'?namesStanding(a,name.split(' ')[0]).parts:[];row.goneNames={}; if(k!=='person') for(const g of row.gone){ const w=walk(a,'',new RegExp(`(?<![\\p{L}\\p{N}])${esc(g)}(?![\\p{L}\\p{N}])`,'u'),[]); if(w.length) row.goneNames[g]=w; }
    }
    res.push(row);
  }
  fs.writeFileSync(out,JSON.stringify(res));
}
