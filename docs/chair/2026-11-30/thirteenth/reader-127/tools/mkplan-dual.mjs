// the render plan: every town holding a dual-hat card whose title is a holder's form (face != title), on each tree
import { readFileSync, writeFileSync } from 'node:fs';
const tip = JSON.parse(readFileSync('/home/user/scratch/d/dualhat-tip.json', 'utf8')).rows;
const towns = [...new Set(tip.filter((r) => r.face && r.title && r.face !== r.title).map((r) => r.town))].sort();
for (const T of ['line', 'e0b8', 'tip']) writeFileSync(`/home/user/scratch/render/plan-dual-${T}.json`, JSON.stringify(towns.map((k) => ({ id: `${T}/${k}`, file: `/home/user/scratch/births/${T}/${k}.json.gz` }))));
console.log('towns', towns.length);
