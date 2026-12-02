// READER 128 DELTA: node f5-words.mjs <run dir> [towns.json] — F5's words as PRINTED, counted on every page of a corpus run
// (rd.measure's t/*.json.gz: the stamped town, the owner's page walked whole, the session screen, the players' page).
// THE OCCUPATION HOOK: every printed line holding "A resistance cell needs outside help"; the hook's own text is cut from it
// (from that opening to the end of the line); its FORM is read against the town's cast: with a collaborator PERSON in the
// stress entry's cast, exactly "<base> The occupation's local collaborators include <name>." with <name> a card of the town;
// with none, exactly "<base>" (no "include", no double space, no "..", no " .", no trailing space, no lower-case sentence
// start). THE SUCCESSION: every printed line holding "would-be successors", counted a page a town (the clause the tension
// prints and the hook's own), and the hook's text. Prints the counts and every line that breaks a rule. Changes nothing.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [RUN, ONLY] = process.argv.slice(2);
const only = ONLY ? new Set(JSON.parse(readFileSync(ONLY, 'utf8')).map(([c, s]) => `${c}:${s}`)) : null;
const BASE = "A resistance cell needs outside help: people who aren't known faces.";
const OPEN = 'A resistance cell needs outside help';
const SUCC = /would-be successors/i;
const st = { towns: 0, occupied: 0, cast: 0, noCast: 0, printed: { owner: 0, session: 0, players: 0 }, bad: [], succTowns: 0, succMaxPerPage: 0, succPerPage: {}, succHook: new Map(), castRows: [] };
const rule = (h) => [[/\s{2}/, 'double space'], [/\.\./, 'double full stop'], [/\s\./, 'space before a stop'], [/\s$/, 'trailing space'], [/\.\s+[a-z]/, 'lower-case sentence start']].filter(([re]) => re.test(h)).map(([, w]) => w);
for (const f of readdirSync(`${RUN}/t`).filter((x) => x.endsWith('.json.gz'))) {
  let j; try { j = JSON.parse(gunzipSync(readFileSync(`${RUN}/t/${f}`)).toString('utf8')); } catch { continue; }
  const key = `${j.summary.corpus}:${j.summary.seed}`;
  if (only && !only.has(key)) continue;
  st.towns++;
  const town = j.town;
  const pages = { owner: Object.entries(j.owner.full).flatMap(([v, ls]) => ls.map((l) => [v, String(l).replace(/^\[acc\] /, '')])), session: (j.session || []).map((l) => ['session', String(l)]), players: Object.entries(j.player.full).flatMap(([v, ls]) => ls.map((l) => [v, String(l).replace(/^\[acc\] /, '')])) };
  const stress = [town.stress].flat().filter(Boolean);
  const occ = stress.find((e) => e?.type === 'occupied');
  if (occ) {
    st.occupied++;
    const effective = (occ._userEdits?.castRoles ? null : occ.cast) || occ.cast;
    const row = (effective?.roles || []).find((r) => r.role === 'collaborator' && r.kind === 'npc' && String(r.name || '').trim());
    if (row) st.cast++; else st.noCast++;
    const card = row ? (town.npcs || []).find((n) => n?.name === row.name || String(n?.id) === String(row.id)) : null;
    if (row) st.castRows.push({ key, name: row.name, reason: row.reason, card: card ? { name: card.name, role: card.role, importance: card.importance } : null });
    const want = row ? `${BASE} The occupation's local collaborators include ${row.name}.` : BASE;
    for (const [page, lines] of Object.entries(pages)) {
      for (const [view, l] of lines) {
        const at = l.indexOf(OPEN); if (at < 0) continue;
        st.printed[page]++;
        const hook = l.slice(at);
        const why = [];
        if (!hook.startsWith(want)) why.push(`not the ${row ? 'cast' : 'no-cast'} form`);
        if (!row && /\binclude/i.test(hook)) why.push('an include clause without a name');
        if (row && !card) why.push('the named person is no card of the town');
        why.push(...rule(hook.slice(0, want.length + 1)));
        if (why.length) st.bad.push({ key, page, view, why, hook: hook.slice(0, 260) });
      }
    }
  }
  let anySucc = false;
  for (const [page, lines] of Object.entries(pages)) {
    const n = lines.filter(([, l]) => SUCC.test(l)).length;
    if (n) { anySucc = true; st.succPerPage[`${page}:${n}`] = (st.succPerPage[`${page}:${n}`] || 0) + 1; st.succMaxPerPage = Math.max(st.succMaxPerPage, n); }
    for (const [, l] of lines) { const m = /The would-be successors[^.]*\.[^.]*\./.exec(l); if (m) st.succHook.set(m[0], (st.succHook.get(m[0]) || 0) + 1); }
  }
  if (anySucc) st.succTowns++;
}
console.log(JSON.stringify({ towns: st.towns, occupied: st.occupied, withCollaborator: st.cast, noCollaborator: st.noCast, hookLinesPrinted: st.printed, broken: st.bad.length,
  successionClause: { towns: st.succTowns, maxLinesOnOnePage: st.succMaxPerPage, byPageAndCount: st.succPerPage } }, null, 1));
console.log('THE COLLABORATORS NAMED:'); for (const r of st.castRows) console.log(`  ${r.key}\t${r.name}\treason ${r.reason}\tcard ${JSON.stringify(r.card)}`);
console.log('THE SUCCESSION HOOK AS PRINTED:'); for (const [h, n] of st.succHook) console.log(`  ${n}\t${h}`);
console.log('BROKEN:'); for (const b of st.bad.slice(0, 40)) console.log(`  ${b.key}\t${b.page}\t${b.view}\t${b.why.join('; ')}\t${b.hook}`);
