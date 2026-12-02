// 127-35 (a)(b): THE RENDER ARM, office AND title-roles. Per town: (1) the office holder (her stored title a minted woman's title):
// every line naming her that prints an office word must print the oracle's form; any "Elder Priest" line = a failure (one holder a
// town); (2) every card of a 127 face whose stored title is 127's form (the title minted, the role the face word, 127-35): a line
// naming her that prints the line's FACE word ("the dean") and not her title = a failure. The oracle is WRITTEN HERE.
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const OFFICE_WORDS = { 'Elder Priest': { 'the priestess': 'Elder Priestess', 'the elder priestess': 'Elder Priestess', 'the senior priestess': 'Elder Priestess', 'the chief priestess': 'Elder Priestess' } };
const FORMS = { 'the dean': ['the senior priest', 'the senior priestess'], 'the bishop': ['the chief priest', 'the chief priestess'], 'the hospitaller': ['the keeper of the sick'], 'the reeve': ['the overseer'], 'the granary reeve': ['the granary keeper'], 'the peat-reeve': ['the peat-master'], 'the priest': ['the priestess'], 'the elder priest': ['the elder priestess'] };
const [PLAN, H, S] = process.argv.slice(2);
const plan = JSON.parse(readFileSync(PLAN, 'utf8'));
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((j) => [j.id, j]));
const HB = rd(H), SB = rd(S);
const flat = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => flat(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => flat(x, out)); return out; };
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
const out = { towns: 0, surfaces: 0, lines: 0, office: { holders: 0, herLines: 0, right: 0, wrong: 0, manLines: 0 }, titles: { people: 0, herLines: 0, right: 0, wrong: 0 }, errors: 0, ex: [] };
for (const row of plan) {
  const t = JSON.parse(gunzipSync(readFileSync(row.file)));
  const h = HB.get(row.id) || {}, s = SB.get(row.id) || {};
  if (h.error) { out.errors++; out.ex.push(`${row.id} harness error`); }
  out.towns++;
  const surfaces = [];
  for (const k of ['views', 'shareViews']) for (const [tab, lines] of Object.entries(h[k] || {})) surfaces.push([`${k}/${tab}`, lines]);
  for (const [k, v] of Object.entries(s)) { if (['id', 'ms'].includes(k)) continue; if (/Err$|^error$/.test(k)) { out.errors++; out.ex.push(`${row.id} ${k}`); continue; } surfaces.push([k, flat(v)]); }
  const holder = (t.npcs || []).find((n) => OFFICE_WORDS[n.role]?.[n.title]);
  const titled = (t.npcs || []).filter((n) => FORMS[n.institution?.title]?.includes(n.title) && n.role === n.institution.title && n.name);
  if (holder) out.office.holders++;
  out.titles.people += titled.length;
  for (const [name, lines] of surfaces) {
    out.surfaces++;
    for (const l of lines) {
      out.lines++;
      if (holder) {
        if (/\bElder Priest\b(?!ess)/.test(l)) { out.office.manLines++; if (out.ex.length < 12) out.ex.push(`${row.id} [${name}] ${l.slice(0, 140)}`); }
        if (l.includes(holder.name) && /\bElder Pries/.test(l)) { out.office.herLines++; if (l.includes(OFFICE_WORDS[holder.role][holder.title])) out.office.right++; else out.office.wrong++; }
      }
      for (const p of titled) {
        if (!l.includes(p.name)) continue;
        const face = new RegExp(`\\b${esc(p.institution.title)}\\b(?![\\w-])`, 'i');
        const hasForm = l.toLowerCase().includes(p.title.toLowerCase());
        if (hasForm) { out.titles.herLines++; out.titles.right++; }
        else if (face.test(l)) { out.titles.herLines++; out.titles.wrong++; if (out.ex.length < 12) out.ex.push(`${row.id} [${name}] ${p.name} (${p.title}): ${l.slice(0, 140)}`); }
      }
    }
  }
}
console.log(JSON.stringify(out, null, 1));
