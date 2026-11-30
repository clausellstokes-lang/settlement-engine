#!/usr/bin/env node
/**
 * COLD-READ PILOT (2026-11-30) — the mechanical half of the read, so the reader's time goes to judgment:
 *   node analyze.mjs <read dir> > <file>
 * Per town: within-town repeats (a sentence printed twice on the owner's page), player-only lines, candidate
 * bookkeeping lines on the players' page (a WORKING list; bar 3's "pinned list" does not exist in the repository),
 * config-sensitive lines (magic words, dark themes, other cultures' words), and the eight findability questions'
 * first hit (taps, tab, line). Across towns: sentences printed in 2+ of the 5 towns, verbatim and with own names masked.
 * Reads only the render outputs. Prints text; every list is capped, with its full count.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIR = process.argv[2];
const towns = readdirSync(DIR).filter((d) => d.startsWith('crp-')).sort();
const cap = (xs, n) => (xs.length > n ? [...xs.slice(0, n), `… (${xs.length - n} more)`] : xs);
const sentencesOf = (line) => line.split(/(?<=[.!?…])\s+(?=["'“‘(A-Z])/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 6);

function vocab(t) {
  const v = new Set();
  const add = (x) => { if (typeof x === 'string' && x.trim().length > 2) v.add(x.trim()); };
  add(t.name);
  for (const p of t.npcs || []) { add(p?.name); for (const w of String(p?.name || '').split(/\s+/)) if (w.length > 3) add(w); }
  for (const i of t.institutions || []) add(i?.name);
  for (const x of t.powerStructure?.factions || []) { add(x?.name); add(x?.faction); }
  add(t.powerStructure?.governingName);
  for (const q of t.spatialLayout?.quarters || []) { add(q?.name); for (const l of q?.landmarks || []) add(typeof l === 'string' ? l : l?.name); }
  return [...v].sort((a, b) => b.length - a.length);
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const masker = (words) => { const re = words.length ? new RegExp(words.map(esc).join('|'), 'g') : null; return (s) => (re ? s.replace(re, '#') : s).replace(/\d+/g, '0'); };

const data = {};
for (const d of towns) {
  const rec = JSON.parse(readFileSync(join(DIR, d, 'record.json'), 'utf8'));
  const owner = JSON.parse(readFileSync(join(DIR, d, 'owner.json'), 'utf8'));
  const player = JSON.parse(readFileSync(join(DIR, d, 'player.json'), 'utf8'));
  const session = readFileSync(join(DIR, d, 'session.txt'), 'utf8').split('\n').filter((l) => l && !l.startsWith('## '));
  const pdf = existsSync(join(DIR, d, 'draft_brief.txt')) ? readFileSync(join(DIR, d, 'draft_brief.txt'), 'utf8') : '';
  const flat = (w) => [...w.chrome.map((l) => ({ ...l, view: '(chrome)' })), ...w.views.flatMap((v) => v.lines.map((l) => ({ ...l, view: v.name })))];
  data[d] = { rec, t: rec.town, owner: flat(owner), player: flat(player), landing: owner.landing, plandingp: player.landing, session, pdf, mask: masker(vocab(rec.town)) };
}

const out = [];
const P = (...x) => out.push(x.join(' '));

// ── 1. within-town repeats on the owner's page ──
P('# 1. WITHIN A TOWN: a sentence (6+ words) the OWNER page prints twice or more (where; Overview echoes included, marked)');
for (const d of towns) {
  const seen = new Map();
  for (const l of data[d].owner) for (const s of sentencesOf(l.text)) { const a = seen.get(s) || []; a.push(l.view); seen.set(s, a); }
  const twice = [...seen].filter(([, a]) => a.length > 1);
  P('', `## ${d}: ${twice.length} sentences printed 2+ times`);
  for (const x of cap(twice.map(([s, a]) => `  ×${a.length} [${[...new Set(a)].join(' | ')}] ${s}`), 40)) P(x);
}

// ── 2. across towns ──
P('', '# 2. ACROSS THE 5 TOWNS: owner-page sentences printed in 2+ towns');
for (const [kind, key] of [['VERBATIM', (d, s) => s], ['MASKED (own names to #, digits to 0)', (d, s) => data[d].mask(s)]]) {
  const where = new Map();
  for (const d of towns) {
    const mine = new Map();
    for (const l of data[d].owner) for (const s of sentencesOf(l.text)) { const k = key(d, s); if (!mine.has(k)) mine.set(k, { s, view: l.view }); }
    for (const [k, v] of mine) { const a = where.get(k) || []; a.push({ d, ...v }); where.set(k, a); }
  }
  const rep = [...where].filter(([, a]) => a.length > 1).sort((x, y) => y[1].length - x[1].length);
  P('', `## ${kind}: ${rep.length} sentences in 2+ towns; in 3+: ${rep.filter(([, a]) => a.length > 2).length}; in all 5: ${rep.filter(([, a]) => a.length > 4).length}`);
  for (const x of cap(rep.map(([k, a]) => `  ${a.length} towns [${[...new Set(a.map((z) => z.view))].join(' | ')}] ${k}`), kind === 'VERBATIM' ? 70 : 40)) P(x);
}

// ── 3. the players' page ──
const BOOK = /\b(generat\w*|simulat\w*|the record|engine|seed|tier\b|score|index\b|metric|re-judged|as judged|survey|your campaign|your players|the DM\b|for the DM|DM-only|draft|canon|probability|weighted|baseline|modifier|percent|\d+%|dossier|tab\b|toggle|unlock|edit this|placeholder|n\/a|undefined|null|NaN)\b/i;
P('', '# 3. THE PLAYERS\' PAGE (party link, default veil)');
for (const d of towns) {
  const ownerSet = new Set(data[d].owner.map((l) => l.text));
  const only = data[d].player.filter((l) => !ownerSet.has(l.text));
  const book = data[d].player.filter((l) => BOOK.test(l.text) && l.text.length > 3);
  P('', `## ${d}: landing ${JSON.stringify(data[d].plandingp)}; ${data[d].player.length} lines, ${only.length} not on the owner's page; ${book.length} candidate bookkeeping lines`);
  P('  ### player-only lines (first 30)');
  for (const x of cap(only.map((l) => `  [${l.view}] ${l.text.slice(0, 240)}`), 30)) P(x);
  P('  ### candidate bookkeeping lines (working list; first 40)');
  for (const x of cap(book.map((l) => `  [${l.view}] ${l.text.slice(0, 240)}`), 40)) P(x);
}

// ── 4. config-sensitive lines ──
const MAGIC = /\b(magic\w*|arcane|wizard\w*|sorcer\w*|spell\w*|enchant\w*|mage\w*|witch\w*|warlock\w*|rune\w*|alchem\w*|potion\w*|scroll\w*|ritual\w*|occult|mystic\w*|divination|necroman\w*|hex\w*|curse\w*|cursed|ley|scry\w*|summon\w*|elemental|familiar)\b/i;
const DARK = /\b(slave\w*|slaver\w*|traffick\w*|tortur\w*|flay\w*|mutilat\w*|massacre\w*|rape\w*|child labou?r|bondage|chattel|human sacrific\w*)\b/i;
const CULTURE = { germanic: /\bgermanic\b/i, latin: /\blatin\b|\broman\b/i, celtic: /\bceltic\b/i, arabic: /\barab\w*\b/i, norse: /\bnorse\b|\bviking\b/i, slavic: /\bslavic\b/i, east_asian: /\beast asian\b/i, mesoamerican: /\bmesoamerican\b/i, south_asian: /\bsouth asian\b/i, steppe: /\bsteppe\b/i, greek: /\bgreek\b|\bhellen\w*\b/i };
P('', '# 4. CONFIG-SENSITIVE LINES (owner page; players\' page; session; draft PDF)');
for (const d of towns) {
  const c = data[d].t.config || {};
  P('', `## ${d}: magicExists ${c.magicExists} priorityMagic ${c.priorityMagic}; contentProfile ${c.contentProfile}; culture ${c.culture}; threat ${c.monsterThreat}`);
  const surf = [['owner', data[d].owner.map((l) => [l.view, l.text])], ['player', data[d].player.map((l) => [l.view, l.text])], ['session', data[d].session.map((l) => ['session', l])], ['pdf', data[d].pdf.split('\n').map((l) => ['pdf', l.trim()]).filter(([, l]) => l)]];
  for (const [name, re] of [['MAGIC', MAGIC], ['DARK THEMES', DARK]]) {
    for (const [s, ls] of surf) {
      const hit = ls.filter(([, l]) => re.test(l));
      if (hit.length) { P(`  ### ${name} on ${s}: ${hit.length}`); for (const x of cap(hit.map(([v, l]) => `  [${v}] ${l.slice(0, 220)}`), name === 'MAGIC' && c.magicExists !== false ? 8 : 30)) P(x); }
    }
  }
  for (const [k, re] of Object.entries(CULTURE)) {
    if (k === c.culture) continue;
    for (const [s, ls] of surf) { const hit = ls.filter(([, l]) => re.test(l)); if (hit.length) { P(`  ### OTHER CULTURE "${k}" on ${s}: ${hit.length}`); for (const x of cap(hit.map(([v, l]) => `  [${v}] ${l.slice(0, 220)}`), 6)) P(x); } }
  }
}

// ── 5. the eight questions: the first line that answers each, by the fewest taps ──
const Q = {
  'who runs it': /\b(governed by|rul(es|ed|er|ing)|council|mayor|lord|elder|headman|reeve|magistrate|governor|in charge|holds? (the )?seat|power(s)? here|who runs)\b/i,
  'what is scarce': /\b(scarce|short(age)?|lack(s|ing)?|deficit|import(s|ed)? (most|all)|runs? low|dwindl\w*|famine|hungry|need(s)? to import|necessit\w*)\b/i,
  'what is dangerous': /\b(danger\w*|threat\w*|raid\w*|bandit\w*|monster\w*|beast\w*|plague|disease|siege|attack\w*|unsafe|risk\w*)\b/i,
  'who is at odds': /\b(at odds|rival\w*|feud\w*|tension\w*|dispute\w*|oppos\w*|against|conflict\w*|grudge\w*|resent\w*|quarrel\w*)\b/i,
  'what is happening now': /\b(now|currently|this (week|season|month)|tonight|lately|recently|at present|under way|underway|ongoing)\b/i,
  'someone worth meeting': /\b(wants?|secret|seeks?|knows|will (pay|trade|help)|looking for)\b/i,
  'what is for sale': /\b(for sale|sells?|sold|buy|market|trade[sd]?|goods|wares|price\w*|coin|exports?)\b/i,
  'what the place believes': /\b(believ\w*|faith|worship\w*|god\w*|deit\w*|temple|shrine|pray\w*|holy|sacred|rite\w*|tradition\w*|custom\w*|festival\w*)\b/i,
};
P('', '# 5. THE EIGHT QUESTIONS: the 3 cheapest hits on the OWNER page (taps, view, line) — a keyword locator, judged by the reader');
for (const d of towns) {
  P('', `## ${d}: landing ${JSON.stringify(data[d].landing)}`);
  for (const [q, re] of Object.entries(Q)) {
    const hits = data[d].owner.filter((l) => re.test(l.text) && l.text.length > 25).sort((a, b) => a.taps - b.taps).slice(0, 3);
    P(`  ### ${q}`);
    for (const h of hits) P(`    [${h.taps}] [${h.view}] ${h.text.slice(0, 200)}`);
  }
}
console.log(out.join('\n'));
