import { readFileSync, writeFileSync } from 'node:fs';
const idx = JSON.parse(readFileSync('/home/user/scratch/tip-index.json', 'utf8'));
const B = '/home/user/scratch/births';
const GOV = new Set(JSON.parse(readFileSync('/home/user/scratch/q1-diff3.json', 'utf8')).holdsGov);
const key = (r) => `${r.corpus}/${r.seed}`;
// GOV plan: tip record vs its old-name twin (tip code)
const SWAP = [['High Temple Council', 'Ecclesiastical Council'], ['Temple Council', 'Church Council'], ['Council of Notables', 'Council of Aldermen'], ['high temple council', 'ecclesiastical council'], ['temple council', 'church council'], ['council of notables', 'council of aldermen'], ['high_temple_council', 'ecclesiastical_council'], ['temple_council', 'church_council'], ['council_of_notables', 'council_of_aldermen']];
const gov = idx.filter((r) => GOV.has(key(r)));
const govPlan = gov.flatMap((r) => [{ id: `new/${key(r)}`, file: `${B}/tip/${key(r)}.json.gz` }, { id: `old/${key(r)}`, file: `${B}/tip/${key(r)}.json.gz`, swap: SWAP }]);
writeFileSync('/home/user/scratch/render/plan-gov.json', JSON.stringify(govPlan));
// TITLE plan: 60 non-gov towns, the tip record and the base record (a town saved at the base), both on tip code
const pool = idx.filter((r) => !GOV.has(key(r)));
const chosen = new Map();
const take = (pred, n) => { for (const r of pool) { if (n <= 0) break; if (!chosen.has(key(r)) && pred(r)) { chosen.set(key(r), r); n--; } } };
const has = (r, k) => Object.keys(r.faces).some((f) => f.startsWith(k));
take((r) => has(r, 'the headman|female'), 7);
take((r) => has(r, 'the hospitaller|female'), 2); take((r) => has(r, 'the hospitaller|male'), 2);
take((r) => has(r, 'the reeve|female'), 2); take((r) => has(r, 'the reeve|male'), 2);
take((r) => has(r, 'the peat-reeve'), 3); take((r) => has(r, 'the granary reeve|female'), 2); take((r) => has(r, 'the granary reeve|male'), 1);
take((r) => has(r, 'the priest|female'), 3); take((r) => has(r, 'the eldest householder'), 2); take((r) => has(r, 'the midwife|male'), 2);
take((r) => has(r, 'the bishop|female'), 2); take((r) => has(r, 'the senior abbot|female'), 1); take((r) => has(r, 'the abbot|female'), 1);
// fill: one per culture x size where possible, alternating corpora
const cultures = [...new Set(idx.map((r) => r.culture))]; const sizes = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
outer: for (const s of ['town', 'city', 'village', 'metropolis', 'hamlet', 'thorp']) for (const c of cultures) { if (chosen.size >= 60) break outer; if ([...chosen.values()].some((r) => r.culture === c && r.size === s)) continue; take((r) => r.culture === c && r.size === s && r.corpus === (chosen.size % 2 ? 'V' : 'C'), 1); }
const sel = [...chosen.values()].slice(0, 60);
writeFileSync('/home/user/scratch/render/sel60.json', JSON.stringify(sel));
const titlePlan = sel.flatMap((r) => [{ id: `tip/${key(r)}`, file: `${B}/tip/${key(r)}.json.gz` }, { id: `base/${key(r)}`, file: `${B}/base/${key(r)}.json.gz` }]);
writeFileSync('/home/user/scratch/render/plan-title.json', JSON.stringify(titlePlan));
const cc = {}; const ss = {}; for (const r of sel) { cc[r.culture] = (cc[r.culture] || 0) + 1; ss[r.size] = (ss[r.size] || 0) + 1; }
console.log('gov', gov.length, 'renders', govPlan.length, '| title towns', sel.length, JSON.stringify(cc), JSON.stringify(ss));
