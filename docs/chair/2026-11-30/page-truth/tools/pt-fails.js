// node fails.js <json> <tree-name> <out>
const j=require(process.argv[2]);const t=process.argv[3];const out=[];
for(const f of j.testResults){const n=f.name.replace(new RegExp('.*scratchpad/'+t+'/'),'');
 if(f.status==='failed'&&f.assertionResults.every(a=>a.status!=='failed'))out.push(n+' :: <file failed: '+(f.message||'').split('\n')[0].slice(0,160)+'>');
 for(const a of f.assertionResults){if(a.status==='failed')out.push(n+' :: '+a.fullName)}}
require('fs').writeFileSync(process.argv[4],out.sort().join('\n')+'\n');console.log(out.length);
