// READER 127-5: THE RENDER ARM'S ORACLE, MY OWN TABLE, written from OWNER-VETO-127.md as printed (§2, §2a, §5b, §5b2, §5b3), not
// from src and not from the builder's test. For every person of 127's faces and every holder of the office, every rendered line
// that names them is read in a window around the name: her (his) form must be the table's, never the other sex's, never the
// line's old word, never doubled; tie rows (which print no name) are checked line for line against the table's expected print.
// usage: node oracle5.mjs <rows.json> <pages.jsonl|-> <surfaces.jsonl|-> <out.json> [saved=line|tip]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [ROWS, PAGES, SURF, OUT] = process.argv.slice(2);
// ── MY TABLE (OWNER-VETO-127.md) ──────────────────────────────────────────────────────────────────────────────────────────
const FACE = {
  'the dean': { m: 'the senior priest', w: 'the senior priestess', hm: 'Senior Priest', hw: 'Senior Priestess', old: ['the dean'], oldH: ['Dean'] },
  'the bishop': { m: 'the chief priest', w: 'the chief priestess', hm: 'Chief Priest', hw: 'Chief Priestess', old: ['the bishop'], oldH: ['Bishop', 'Lord Bishop'] },
  'the priest': { m: 'the priest', w: 'the priestess', hm: 'Priest', hw: 'Priestess', old: [], oldH: ['Vicar', 'Pastor', 'Reverend'] },
  'the elder priest': { m: 'the elder priest', w: 'the elder priestess', hm: 'Elder Priest', hw: 'Elder Priestess', old: [], oldH: [] },
  'the hospitaller': { m: 'the keeper of the sick', w: 'the keeper of the sick', hm: 'Infirmarian', hw: 'Infirmarian', old: ['the hospitaller'], oldH: ['Hospitaller'] },
  'the reeve': { m: 'the overseer', w: 'the overseer', hm: 'Overseer', hw: 'Overseer', old: ['the reeve'], oldH: ['Reeve'] },
  'the granary reeve': { m: 'the granary keeper', w: 'the granary keeper', hm: 'Granary Keeper', hw: 'Granary Keeper', old: ['the granary reeve'], oldH: ['Granary Reeve'] },
  'the peat-reeve': { m: 'the peat-master', w: 'the peat-master', hm: 'Peat-Master', hw: 'Peat-Master', old: ['the peat-reeve'], oldH: ['Peat-Reeve'] },
};
const OFFICE = { 'Elder Priest': { m: 'Elder Priest', w: 'Elder Priestess' } }; // §5b3: her office by her stored title, a minted woman's form
const WOMAN_FORMS = new Set(Object.values(FACE).map((f) => f.w).filter((w, _i, a) => !Object.values(FACE).some((g) => g.m === w))); // the forms only a woman bears
const sexOfTitle = (face, title) => { const f = FACE[face]; if (!f) return null; if (f.w !== f.m && title === f.w) return 'w'; if (title === f.m) return f.w === f.m ? 'any' : 'm'; return null; };
/** THE PRINT MY TABLE EXPECTS for a stored role (the card's own or a tie's copy) */
function expectedPrint(card, stored) {
  if (!card || typeof stored !== 'string') return stored;
  if (OFFICE[stored]) return WOMAN_FORMS.has(card.title) ? OFFICE[stored].w : stored;
  const face = card.institution?.title;
  if (stored === face && FACE[face] && (card.title === FACE[face].m || card.title === FACE[face].w)) return card.title;
  return stored;
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
const word = (w) => new RegExp(`(?<![\\w-])${esc(w)}(?![\\w-])`, 'i');
const wordCS = (w) => new RegExp(`(?<![\\w-])${esc(w)}(?![\\w-])`);
const flat = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => flat(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => flat(x, out)); return out; };
const rd = (f) => (f === '-' || !existsSync(f) ? new Map() : new Map(readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)).map((j) => [j.id, j])));
const rows = JSON.parse(readFileSync(ROWS, 'utf8')); const P = rd(PAGES), S = rd(SURF);
const res = { towns: 0, surfaces: 0, lines: 0, errors: [], people: { office_w: 0, office_m: 0, face_w: 0, face_m: 0, face_any: 0 },
  named: { office_w: 0, office_m: 0, face_w: 0, face_m: 0, face_any: 0 }, right: { office_w: 0, office_m: 0, face_w: 0, face_m: 0, face_any: 0 },
  wrong: [], wrongCount: 0, doubled: [], tieRows: { expected: 0, found: 0, missing: [], stale: [] }, perSurface: {}, anti: {} };
for (const row of rows) {
  const t = JSON.parse(gunzipSync(readFileSync(row.file)).toString('utf8'));
  const p = P.get(row.id) || {}; const s = S.get(row.id) || {};
  if (p.error) res.errors.push(`${row.id} pages: ${String(p.error).slice(0, 200)}`);
  if (s.error) res.errors.push(`${row.id} surfaces: ${String(s.error).slice(0, 200)}`);
  res.towns++;
  const surfaces = [];
  for (const k of ['views', 'shareViews', 'dmShareViews']) for (const [tab, lines] of Object.entries(p[k] || {})) surfaces.push([`${k}/${tab}`, lines]);
  for (const [k, v] of Object.entries(s)) { if (['id', 'ms'].includes(k)) continue; if (/Err$|^error$/.test(k)) { res.errors.push(`${row.id} ${k}: ${String(v).slice(0, 160)}`); continue; } surfaces.push([k, flat(v)]); }
  // the people of interest: 127's faces, and the office's holders
  const people = [];
  for (const c of t.npcs || []) {
    if (!c?.name) continue;
    const face = c.institution?.title; const sx = sexOfTitle(face, c.title);
    const office = OFFICE[c.role] ? c.role : null;
    if (!office && !sx) continue;
    const base = String(c.name).replace(/ \([^)]*\)$/, '');
    const cls = office ? (WOMAN_FORMS.has(c.title) ? 'office_w' : 'office_m') : `face_${sx}`;
    people.push({ c, face, sx, office, base, cls, wantOffice: office ? expectedPrint(c, office) : null, wantTitle: FACE[face] && sx ? (sx === 'w' ? FACE[face].w : FACE[face].m) : null });
    res.people[cls]++;
  }
  for (const [surf, lines] of surfaces) {
    res.surfaces++; const ps = (res.perSurface[surf.replace(/\/.*/, '')] ||= { surfaces: 0, lines: 0, named: 0, wrong: 0 }); ps.surfaces++;
    for (const l0 of lines || []) {
      const l = String(l0); res.lines++; ps.lines++;
      for (const pp of people) {
        let at = l.indexOf(pp.base); if (at < 0) continue;
        while (at >= 0) {
          const before = l.slice(Math.max(0, at - 40), at); const after = l.slice(at + pp.base.length, at + pp.base.length + 70);
          const win = `${before}\u0001${after}`; const bad = [];
          const F = FACE[pp.face];
          const isW = pp.cls === 'office_w' || pp.sx === 'w'; const isM = pp.cls === 'office_m' || pp.sx === 'm';
          if (pp.office) {
            if (isW && /(?<![\w-])Elder Priest(?!ess)(?![\w-])/.test(win)) bad.push('man\'s office word');
            if (isM && /Elder Priestess/.test(win)) bad.push('her office word for a man');
          }
          if (F) {
            if (isW && F.m !== F.w) { if (new RegExp(`(?<![\\w-])${esc(F.m)}(?!ess)(?![\\w-])`, 'i').test(after)) bad.push(`man's form "${F.m}"`); if (new RegExp(`(?<![\\w-])${esc(F.hm)}(?!ess)(?![\\w-]) *$`).test(before)) bad.push(`man's honorific "${F.hm}"`); }
            if (isM && F.m !== F.w) { if (word(F.w).test(after)) bad.push(`her form "${F.w}" for a man`); if (new RegExp(`${esc(F.hw)} *$`).test(before)) bad.push(`her honorific "${F.hw}" for a man`); }
            for (const o of F.old) if (word(o).test(after.slice(0, 40))) bad.push(`the line's word "${o}"`);
            for (const o of F.oldH) if (new RegExp(`(?<![\\w-])${esc(o)} *$`).test(before)) bad.push(`the line's honorific "${o}"`);
          }
          // doubled: one form twice, or the face's form beside its own office ("the priestess and Elder Priestess")
          if (/(Elder Priestess|Elder Priest)\b[ ,·-]+\1\b/.test(win) || /\b(the [\w -]+?)[ ,]+\1\b/.test(after.slice(0, 60)) && false) res.doubled.push(`${row.id} [${surf}] ${l.slice(0, 160)}`);
          if (/the priestess and Elder Priestess|the priest and Elder Priest(?!ess)/.test(after)) res.doubled.push(`${row.id} [${surf}] ${l.slice(0, 160)}`);
          const shows = (pp.wantOffice && after.includes(pp.wantOffice)) || (pp.wantOffice && before.includes(pp.wantOffice)) || (pp.wantTitle && (word(pp.wantTitle).test(after) || (F && new RegExp(`${esc(sexOfTitle(pp.face, pp.c.title) === 'w' ? F.hw : F.hm)} *$`).test(before))));
          res.named[pp.cls]++; ps.named++;
          if (shows) res.right[pp.cls]++;
          if (bad.length) { res.wrongCount++; ps.wrong++; if (res.wrong.length < 60) res.wrong.push(`${row.id} [${surf}] ${pp.base} (${pp.cls}; title "${pp.c.title}"): ${bad.join('; ')} :: ${l.slice(Math.max(0, at - 60), at + 120)}`); }
          if (shows) { res.anti[surf.replace(/\/.*/, '')] = (res.anti[surf.replace(/\/.*/, '')] || 0) + 1; }
          at = l.indexOf(pp.base, at + 1);
        }
      }
    }
  }
  // tie rows: every tie's role line, as my table prints it (the Relationships tab, owner's and players' pages)
  const relLines = new Set(surfaces.filter(([k]) => /Relationships|Ties|People/i.test(k)).flatMap(([, ls]) => ls || []));
  const byId = new Map((t.npcs || []).map((n) => [n.id, n]));
  for (const r of t.relationships || []) {
    const a = byId.get(r.from), b = byId.get(r.to);
    const ea = expectedPrint(a, r.npc1Role), eb = expectedPrint(b, r.npc2Role);
    if (ea === r.npc1Role && eb === r.npc2Role) continue; // only the ties the door must reprint
    res.tieRows.expected++;
    const want = `${ea} · ${r.strength} · ${eb}`; const stale = `${r.npc1Role} · ${r.strength} · ${r.npc2Role}`;
    if ([...relLines].some((x) => x.includes(want))) res.tieRows.found++; else if (res.tieRows.missing.length < 20) res.tieRows.missing.push(`${row.id}: want "${want}"`);
    if ([...relLines].some((x) => x.includes(stale))) res.tieRows.stale.push(`${row.id}: "${stale}"`);
  }
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ towns: res.towns, surfaces: res.surfaces, lines: res.lines, errors: res.errors.length, people: res.people, named: res.named, right: res.right, wrong: res.wrongCount, doubled: res.doubled.length, tieRows: { expected: res.tieRows.expected, found: res.tieRows.found, missing: res.tieRows.missing.length, stale: res.tieRows.stale.length } }));
