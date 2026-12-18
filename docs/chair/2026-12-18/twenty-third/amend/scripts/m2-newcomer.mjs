// AMEND 1, (M2): what the layer's add-npc mint puts on the roster, and what a pinned run moves. Run from the repository root: node docs/chair/2026-12-18/twenty-third/amend/scripts/m2-newcomer.mjs
const R=process.cwd()+'/';
const { generateSettlementPipeline:g } = await import(R+'src/generators/generateSettlementPipeline.js');
const { getStepMeta } = await import(R+'src/generators/pipeline.js');
const { rederive, applyEdit, mintDmId, pinsFrom } = await import(R+'src/domain/edit/dmLayer.js');
const D = await import(R+'src/domain/edit/fieldDeclarations.js');
const DECL={isEditableCard:D.isEditableCard,declarationsFor:D.declarationsFor};
const E={run:(c,n,o)=>g(c,n,{...o,customContent:{}}),getStepMeta};
const cfg={settType:'hamlet',terrainOverride:'forest',tradeRouteAccess:'isolated',culture:'germanic',monsterThreat:'moderate'};
const base=g(cfg,null,{seed:'amend-m2-1',customContent:{}});
const id=mintDmId('amend-m2-1','minted',0);
const m=applyEdit(undefined,{type:'add-npc',target:{kind:'npc',id},payload:{name:'Amend Newcomer',role:'a ferryman',status:'active'}},DECL);
const {pins}=pinsFrom(base,m.layer,DECL,E);
console.log('pinned keys:',Object.keys(pins).join(' '));
const {record}=rederive(base,base._config,m.layer,E,DECL);
const n=record.npcs.find(x=>x.name==='Amend Newcomer');console.log('newcomer:',JSON.stringify(n));
console.log('ties naming newcomer:',record.relationships.filter(r=>r.from===n.id||r.to===n.id).length);
const ctl=E.run(base._config,null,{seed:base._seed,pins:structuredClone(pins)});
for(const x of base.npcs){const y=record.npcs.find(z=>z.id===x.id);if(JSON.stringify(x.institution)!==JSON.stringify(y?.institution))console.log('moved institution:',x.id,JSON.stringify(x.institution),'->',JSON.stringify(y?.institution));}
