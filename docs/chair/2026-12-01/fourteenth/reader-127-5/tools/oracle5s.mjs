// READER 127-5 (3): THE STORED-RECORD CLASS, my table. For every person of 127's faces and the office in a SAVED record rendered on
// another tree's code, per page/surface, the set of 127's words printed in the window around her name. MODE:
//  saved-line : a town saved at the LINE opened at the tip: her title is the face word (no sex): only the line's words may print
//               (the face, its old honorific, the base office); a 127 form or new honorific beside her = derived from nothing she
//               holds (a fault).
//  saved-last : a town saved at 61c58ed56 opened at the tip: her stored role and title hold her form: she prints her form; the man's
//               form or the line's word beside her = a fault.
//  rollback   : a town saved at the TIP opened at the LINE: what the line prints; a page showing her face word AND her form = two words.
// usage: node oracle5s.mjs <MODE> <rows.json> <pages.jsonl|-> <surf.jsonl|-> <out.json>
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [MODE, ROWS, PAGES, SURF, OUT] = process.argv.slice(2);
const V = {
  'the dean': { face: ['the dean'], oldH: ['Dean'], m: ['the senior priest'], w: ['the senior priestess'], hm: ['Senior Priest'], hw: ['Senior Priestess'] },
  'the bishop': { face: ['the bishop'], oldH: ['Bishop', 'Lord Bishop'], m: ['the chief priest'], w: ['the chief priestess'], hm: ['Chief Priest'], hw: ['Chief Priestess'] },
  'the priest': { face: ['the priest'], oldH: ['Vicar', 'Pastor', 'Reverend', 'Priest'], m: [], w: ['the priestess'], hm: [], hw: ['Priestess'] },
  'the hospitaller': { face: ['the hospitaller'], oldH: ['Hospitaller'], m: ['the keeper of the sick'], w: ['the keeper of the sick'], hm: ['Infirmarian'], hw: ['Infirmarian'] },
  'the reeve': { face: ['the reeve'], oldH: ['Reeve'], m: ['the overseer'], w: ['the overseer'], hm: ['Overseer'], hw: ['Overseer'] },
  'the granary reeve': { face: ['the granary reeve'], oldH: ['Granary Reeve'], m: ['the granary keeper'], w: ['the granary keeper'], hm: ['Granary Keeper'], hw: ['Granary Keeper'] },
  'the peat-reeve': { face: ['the peat-reeve'], oldH: ['Peat-Reeve'], m: ['the peat-master'], w: ['the peat-master'], hm: ['Peat-Master'], hw: ['Peat-Master'] },
};
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
const has = (txt, w, cs) => new RegExp(`(?<![\\w-])${esc(w)}(?!ess)(?![\\w-])`, cs ? '' : 'i').test(txt);
const flat = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => flat(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => flat(x, out)); return out; };
const rd = (f) => (f === '-' || !existsSync(f) ? new Map() : new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [j.id, j])));
const rows = JSON.parse(readFileSync(ROWS, 'utf8')); const P = rd(PAGES), S = rd(SURF);
const res = { mode: MODE, towns: 0, people: 0, pagesNamed: 0, faults: 0, faultEx: [], twoWordPages: 0, twoWordEx: [], tokens: {}, errors: [] }; const twoP = new Set(), twoT = new Set(), twoBy = {};
for (const row of rows) {
  const t = JSON.parse(gunzipSync(readFileSync(row.file)).toString('utf8')); res.towns++;
  const p = P.get(row.id) || {}; const s = S.get(row.id) || {};
  if (p.error) res.errors.push(`${row.id} pages`); if (s.error) res.errors.push(`${row.id} surf`);
  const pages = [];
  for (const k of ['views', 'shareViews', 'dmShareViews']) if (p[k]) pages.push([k, Object.values(p[k]).flat()]);
  for (const [k, v] of Object.entries(s)) if (!['id', 'ms'].includes(k) && !/Err$|^error$/.test(k)) pages.push([k, flat(v)]);
  for (const c of t.npcs || []) {
    const face = c.institution?.title; const office = /^Elder Priest/.test(String(c.role || ''));
    if (!V[face] && !office) continue; if (!c.name) continue;
    const base = String(c.name).replace(/ \([^)]*\)$/, ''); const F = V[face] || V['the priest']; res.people++;
    const woman = c.gender === 'female';
    for (const [pg, lines] of pages) {
      const toks = new Set();
      for (const l of lines) { let at = String(l).indexOf(base); while (at >= 0) { let b0 = Math.max(0, at - 40); while (b0 > 0 && /[\w-]/.test(l[b0 - 1])) b0--; let a1 = Math.min(l.length, at + base.length + 70); while (a1 < l.length && /[\w-]/.test(l[a1])) a1++; const win = `${l.slice(b0, at)}\u0001${l.slice(at + base.length, a1)}`;
        for (const w of [...F.face, ...F.m, ...F.w]) if (has(win, w)) toks.add(w);
        for (const w of [...F.oldH, ...F.hm, ...F.hw]) if (has(win, w, true)) toks.add(`H:${w}`);
        if (/Elder Priestess/.test(win)) toks.add('Elder Priestess'); else if (/Elder Priest(?!ess)/.test(win)) toks.add('Elder Priest');
        at = String(l).indexOf(base, at + 1); } }
      if (!toks.size) continue; res.pagesNamed++;
      const key = `${MODE}|${woman ? 'w' : 'm'}|${face}|${[...toks].sort().join(',')}`; res.tokens[key] = (res.tokens[key] || 0) + 1;
      let bad = [];
      if (MODE === 'saved-line') { for (const w of [...F.m, ...F.w].filter((x) => !F.face.includes(x))) if (toks.has(w)) bad.push(w); for (const w of [...F.hm, ...F.hw].filter((x) => !F.oldH.includes(x))) if (toks.has(`H:${w}`)) bad.push(`H:${w}`); if (toks.has('Elder Priestess')) bad.push('Elder Priestess'); }
      if (MODE === 'saved-last' && woman) { for (const w of [...F.face, ...F.m].filter((x) => !F.w.includes(x))) if (toks.has(w)) bad.push(w); for (const w of F.hm.filter((x) => !F.hw.includes(x))) if (toks.has(`H:${w}`)) bad.push(`H:${w}`); if (office && toks.has('Elder Priest')) bad.push('Elder Priest'); }
      if (MODE === 'rollback') { const faceW = F.face.some((w) => toks.has(w)) || toks.has('Elder Priest'); const formW = [...F.w, ...F.m].filter((x) => !F.face.includes(x)).some((w) => toks.has(w)); if (faceW && formW) { res.twoWordPages++; twoP.add(`${row.id}|${c.name}`); twoT.add(row.id); const kk = `${woman ? 'w' : 'm'}|${office ? 'office' : face}`; twoBy[kk] = (twoBy[kk] || 0) + 1; if (res.twoWordEx.length < 12) res.twoWordEx.push(`${row.id} [${pg}] ${c.name} (${c.gender}; title "${c.title}"; role "${c.role}"): ${[...toks].join(', ')}`); } }
      if (bad.length) { res.faults++; if (res.faultEx.length < 20) res.faultEx.push(`${row.id} [${pg}] ${c.name} (${c.gender}; title "${c.title}"; role "${c.role}"): ${bad.join(', ')} :: {${[...toks].join(', ')}}`); }
    }
  }
}
res.twoWordPeople = twoP.size; res.twoWordTowns = twoT.size; res.twoWordBy = twoBy;
res.tokens = Object.fromEntries(Object.entries(res.tokens).sort((a, b) => b[1] - a[1]).slice(0, 40));
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ mode: res.mode, towns: res.towns, people: res.people, pagesNamed: res.pagesNamed, faults: res.faults, twoWordPages: res.twoWordPages, twoWordPeople: res.twoWordPeople, twoWordTowns: res.twoWordTowns, twoWordBy: res.twoWordBy, errors: res.errors.length }));
