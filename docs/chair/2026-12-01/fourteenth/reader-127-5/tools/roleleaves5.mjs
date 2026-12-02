// READER 127-5: MY OWN ROLE-LEAF DIFF (a different road from the builder's index-paired roleleaves.mjs and the fourth seat's
// whole-record leafdiff4.mjs). Every leaf whose KEY ends in "role" (case-insensitive: role, npc1Role, npc2Role, npcRole,
// partnerRole, outgoingRole, topNPCRole, ...) anywhere in the stored record, its path keyed by IDENTITY (an array element with a
// string `id` is `[id=..]`, a tie `[from>to#n]`), so a reordering is not a difference and a person is compared with herself.
// usage: node roleleaves5.mjs <dirA> <dirB> <corpus subdirs comma> <out.json>
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B, SUBS, OUT] = process.argv.slice(2);
const GOV_OLD = /Church Council|Ecclesiastical Council|Council of Aldermen/; const GOV_NEW = /Temple Council|Council of Notables/;
const load = (f) => JSON.parse(gunzipSync(readFileSync(f)).toString('utf8'));
function collect(v, path, out) {
  if (Array.isArray(v)) {
    const seen = new Map();
    v.forEach((x, i) => {
      let key = `[${i}]`;
      if (x && typeof x === 'object' && !Array.isArray(x)) {
        if (typeof x.from === 'string' && typeof x.to === 'string') { const k = `${x.from}>${x.to}`; const n = seen.get(k) || 0; seen.set(k, n + 1); key = `[${k}#${n}]`; }
        else if (typeof x.id === 'string' && x.id) { const k = `id=${x.id}`; const n = seen.get(k) || 0; seen.set(k, n + 1); key = `[${k}#${n}]`; }
      }
      collect(x, `${path}${key}`, out);
    });
    return;
  }
  if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) { const p = `${path}.${k}`; if (/role$/i.test(k) && (typeof x === 'string' || x === null)) out.set(p, x); else collect(x, p, out); } }
}
const res = { towns: 0, missing: 0, leavesA: 0, leavesB: 0, differ: 0, onlyA: 0, onlyB: 0, townsDiffer: 0, govTowns: 0, govTownsDiffer: 0, nonGovTownsDiffer: 0, byKey: {}, pairs: {}, nonGovEx: [], govList: [], perTownNonGov: {} };
for (const sub of SUBS.split(',')) {
  const da = `${A}/${sub}`; if (!existsSync(da)) continue;
  for (const f of readdirSync(da).filter((x) => x.endsWith('.json.gz')).sort()) {
    const fb = `${B}/${sub}/${f}`; res.towns++;
    if (!existsSync(fb)) { res.missing++; continue; }
    const ra = readFileSync(`${da}/${f}`), rb = readFileSync(fb);
    const sa = gunzipSync(ra).toString('utf8'), sb = gunzipSync(rb).toString('utf8');
    const a = JSON.parse(sa), b = JSON.parse(sb);
    const gov = GOV_OLD.test(sa) || GOV_OLD.test(sb) || GOV_NEW.test(sa) || GOV_NEW.test(sb);
    if (gov) { res.govTowns++; res.govList.push(`${sub}/${f.replace('.json.gz', '')}`); }
    const ma = new Map(), mb = new Map(); collect(a, '', ma); collect(b, '', mb);
    res.leavesA += ma.size; res.leavesB += mb.size;
    let d = 0;
    for (const [p, x] of ma) {
      const key = p.slice(p.lastIndexOf('.') + 1); res.byKey[key] ||= { leaves: 0, differ: 0 }; res.byKey[key].leaves++;
      if (!mb.has(p)) { res.onlyA++; d++; res.byKey[key].differ++; if (!gov && res.nonGovEx.length < 30) res.nonGovEx.push(`${sub}/${f} ${p}: ${x} -> <absent>`); continue; }
      const y = mb.get(p);
      if (x !== y) { res.differ++; d++; res.byKey[key].differ++; const pk = `${x} -> ${y}`; res.pairs[pk] = (res.pairs[pk] || 0) + 1; if (!gov && res.nonGovEx.length < 30) res.nonGovEx.push(`${sub}/${f} ${p}: ${pk}`); }
    }
    for (const p of mb.keys()) if (!ma.has(p)) { res.onlyB++; d++; if (!gov && res.nonGovEx.length < 30) res.nonGovEx.push(`${sub}/${f} ${p}: <absent> -> ${mb.get(p)}`); }
    if (d) { res.townsDiffer++; if (gov) res.govTownsDiffer++; else { res.nonGovTownsDiffer++; res.perTownNonGov[`${sub}/${f}`] = d; } }
  }
}
res.pairs = Object.fromEntries(Object.entries(res.pairs).sort((p, q) => q[1] - p[1]).slice(0, 40));
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, missing: res.missing, leavesA: res.leavesA, leavesB: res.leavesB, differ: res.differ, onlyA: res.onlyA, onlyB: res.onlyB, townsDiffer: res.townsDiffer, govTowns: res.govTowns, govTownsDiffer: res.govTownsDiffer, nonGovTownsDiffer: res.nonGovTownsDiffer, byKey: res.byKey }));
