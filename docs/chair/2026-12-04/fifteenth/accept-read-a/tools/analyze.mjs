#!/usr/bin/env node
/**
 * ACCEPT READ A (2026-12-04) — the machine beside the reader. node analyze.mjs <read dir> [<prod read dir>] > <file>
 * Grown from the pilot's analyze.mjs (same sentence split, same within-town and across-town repeat lists, same BOOK and
 * MAGIC/DARK scans), with what the acceptance read needs:
 *   §0 IDENTITY ACROSS SURFACES: name, tier word, population, age, governance, culture line, as each surface prints them.
 *   §1 OWNER vs PLAYERS: per view, lines only on the players' page; label/value pairs whose value differs; views present
 *      on one page only. (The players' page may differ where the DM's page hides; it must agree with itself.)
 *   §2 COUNTS AGAINST LISTS: every printed count of a countable town thing (digit or number word + noun), with the
 *      record's own list lengths beside it; every "(N)" heading with the number of lines printed under it.
 *   §3 SETTINGS PRESENCE: the resolved settings (tier, culture, magic, threat, trade, crisis, content profile) and where
 *      each surface prints or contradicts them; MAGIC words in a no-magic world; DARK themes under grounded.
 *   §4 DEFECT PATTERNS for (S2): raw keys, placeholders, error text, cut sentences, empty views — on BOTH trees.
 *   §5 QUEUE CLASSES: bookkeeping and party-placing lines on the players' page / owner page; within-town repeats;
 *      repeats across the window's towns (verbatim).
 * Reads only render outputs. Every list is capped with its full count.
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const DIR = process.argv[2];
const PROD = process.argv[3] || null;
const ONLY = process.env.CRP_ONLY ? process.env.CRP_ONLY.split(',') : null;
const towns = readdirSync(DIR).filter((d) => /^w\d-/.test(d) && existsSync(join(DIR, d, 'owner.json')) && (!ONLY || ONLY.includes(d))).sort();
const cap = (xs, n) => (xs.length > n ? [...xs.slice(0, n), `… (${xs.length - n} more)`] : xs);
const sentencesOf = (line) => line.split(/(?<=[.!?…])\s+(?=["'“‘(A-Z])/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 6);
const rd = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : '');

function load(base, d) {
  const owner = JSON.parse(rd(join(base, d, 'owner.json')) || 'null');
  const player = existsSync(join(base, d, 'player.json')) ? JSON.parse(rd(join(base, d, 'player.json'))) : null;
  const rec = existsSync(join(base, d, 'record.json')) ? JSON.parse(rd(join(base, d, 'record.json'))) : null;
  const flat = (w) => (w ? [...w.chrome.map((l) => ({ ...l, view: '(chrome)' })), ...w.views.flatMap((v) => v.lines.map((l) => ({ ...l, view: v.name })))] : []);
  const session = rd(join(base, d, 'session.txt')).split('\n').filter((l) => l && !l.startsWith('## '));
  const pdf = rd(join(base, d, 'draft_brief.txt'));
  const pdfc = rd(join(base, d, 'canon_dossier.txt'));
  return { rec, t: rec?.town, ownerW: owner, playerW: player, owner: flat(owner), player: flat(player), session, pdf, pdfc,
    pdfLines: pdf.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean),
    pdfcLines: pdfc.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean) };
}

const out = [];
const P = (...x) => out.push(x.join(' '));
const data = {}; for (const d of towns) data[d] = load(DIR, d);
const prod = {}; if (PROD) for (const d of towns) if (existsSync(join(PROD, d, 'owner.json'))) prod[d] = load(PROD, d);

// ── §0 identity ──
P('# §0 IDENTITY ACROSS SURFACES (each surface\'s first lines that carry the name, tier, population, age, governance)');
const NUM = /\b\d[\d,]*\b/g;
for (const d of towns) {
  const x = data[d]; const t = x.t || {};
  P('', `## ${d}: record name "${t.name}", tier ${t.tier}, population ${t.population}, age ${t.history?.age}, governing "${t.powerStructure?.governingName}", government "${t.powerStructure?.government}", culture "${t.config?.culture}", trade "${t.config?.tradeRouteAccess}", threat "${t.config?.monsterThreat}", magicExists ${t.config?.magicExists} magic ${t.config?.priorityMagic}, stress ${JSON.stringify(t.stress?.type || t.stress || null)} stressors ${JSON.stringify(Array.isArray(t.stressors) ? t.stressors.map((s) => s?.type || s) : (t.stressors && typeof t.stressors === "object" ? Object.keys(t.stressors) : t.stressors))}`);
  const pick = (lines, re, n = 4) => lines.filter((l) => re.test(l)).slice(0, n);
  const ownerTexts = x.owner.map((l) => l.text);
  const playerTexts = x.player.map((l) => l.text);
  const popRe = new RegExp(`\\b${t.population}\\b|pop\\.?`, 'i');
  for (const [s, ls] of [['owner', ownerTexts], ['player', playerTexts], ['session', x.session], ['pdf', x.pdfLines]]) {
    P(`  [${s}] pop/tier: ${pick(ls, /\bpop\b|\bpopulation\b|\b(thorpe?|hamlet|village|town|city|metropolis)\b.*\b\d/i, 3).map((l) => l.slice(0, 120)).join(' ¦ ')}`);
    P(`  [${s}] age: ${pick(ls, /\byears? old\b|\bfounded\b.*\byears?\b|\b\d+\s*y ago\b/i, 3).map((l) => l.slice(0, 120)).join(' ¦ ')}`);
    P(`  [${s}] governed: ${pick(ls, /\bgoverned by\b|\bgovernment\b|\bholds the seat\b|\bheads? the\b/i, 3).map((l) => l.slice(0, 140)).join(' ¦ ')}`);
  }
  // every population-like number printed beside "pop"/"people"/"souls"/"residents"/"population"
  const popNums = new Map();
  for (const [s, ls] of [['owner', ownerTexts], ['player', playerTexts], ['session', x.session], ['pdf', x.pdfLines]]) {
    for (const l of ls) for (const m of l.matchAll(/(\d[\d,]*)\s*(?:pop\b|pop\.|people\b|souls\b|residents\b|inhabitants\b)|(?:population|pop\.?)\s*(?:of\s*)?[:·]?\s*(\d[\d,]*)/gi)) {
      const n = (m[1] || m[2]).replace(/,/g, ''); const k = `${s}:${n}`; if (!popNums.has(k)) popNums.set(k, l.slice(0, 120));
    }
  }
  const diff = [...popNums].filter(([k]) => k.split(':')[1] !== String(t.population));
  P(`  POPULATION NUMBERS ≠ record (${t.population}): ${diff.length}`);
  for (const [k, l] of cap(diff, 12)) P(`    ${k} :: ${l}`);
}

// ── §1 owner vs players ──
const labelSplit = (s) => { const m = s.match(/^([A-Z][A-Za-z' ]{2,40}?)(Critical|Strained|Adequate|Robust|Secure|Pressured|Deficit|Stable|Volatile|Weak|Strong|Moderate|Low|High|None|Elevated|Contained|Vulnerable|Viable|Not viable|Poor|Prosperous|Comfortable|Wealthy|Struggling|Fragile|Resilient|Anxious|Tense|Calm|Good|Fair|Thin|Ample|Scarce|Surplus|Unknown|Absent|Present)$/); return m ? [m[1].trim(), m[2]] : null; };
P('', '# §1 OWNER vs PLAYERS (party link, default veil)');
for (const d of towns) {
  const x = data[d]; if (!x.playerW) { P('', `## ${d}: no players' page`); continue; }
  const oViews = new Set(x.ownerW.views.map((v) => v.name)); const pViews = new Set(x.playerW.views.map((v) => v.name));
  P('', `## ${d}: owner views ${oViews.size}, players' views ${pViews.size}; on players only: ${[...pViews].filter((v) => !oViews.has(v)).join(', ') || '-'}; on owner only: ${[...oViews].filter((v) => !pViews.has(v)).join(', ') || '-'}`);
  const ownerByView = new Map(); for (const l of x.owner) { const a = ownerByView.get(l.view) || new Set(); a.add(l.text); ownerByView.set(l.view, a); }
  const ownerAll = new Set(x.owner.map((l) => l.text));
  const only = x.player.filter((l) => !ownerAll.has(l.text));
  P(`  ### players'-only lines (not printed anywhere on the owner's page): ${only.length}`);
  for (const xx of cap(only.map((l) => `    [${l.view}] ${l.text.slice(0, 260)}`), 60)) P(xx);
  // label/value pairs that differ, same view
  const pairs = (lines) => { const m = new Map(); for (const l of lines) { const lv = labelSplit(l.text); if (lv) m.set(`${l.view}|${lv[0]}`, lv[1]); } return m; };
  const po = pairs(x.owner); const pp = pairs(x.player);
  const dv = [...pp].filter(([k, v]) => po.has(k) && po.get(k) !== v);
  P(`  ### label/value pairs graded differently (same view): ${dv.length}`);
  for (const [k, v] of dv) P(`    ${k}: owner "${po.get(k)}" · players "${v}"`);
  // adjacent label then value lines (Prosperity / Poor)
  const adj = (lines) => { const m = new Map(); for (let i = 0; i + 1 < lines.length; i++) { const a = lines[i]; const b = lines[i + 1]; if (a.view === b.view && /^[A-Z][A-Za-z ]{2,30}$/.test(a.text) && /^[A-Z][a-z]+( [a-z]+)?$/.test(b.text) && b.text.length < 20) m.set(`${a.view}|${a.text}`, b.text); } return m; };
  const ao = adj(x.owner); const ap = adj(x.player);
  const da = [...ap].filter(([k, v]) => ao.has(k) && ao.get(k) !== v);
  P(`  ### adjacent label→value lines that differ: ${da.length}`);
  for (const [k, v] of cap(da, 20)) P(`    ${k}: owner "${ao.get(k)}" · players "${v}"`);
}

// ── §2 counts against lists ──
const NW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, twenty: 20, dozen: 12, 'a dozen': 12, single: 1, both: 2, 'a pair of': 2 };
const NOUN = '(institutions?|houses?|factions?|people|persons?|residents?|souls?|families|family|households?|notables?|services?|guilds?|temples?|shrines?|churches|church|chapels?|inns?|taverns?|markets?|wells?|mills?|quarters?|districts?|wards?|gates?|towers?|councils?|councillors?|elders?|members?|seats?|roads?|routes?|neighbou?rs?|rivals?|allies|crises|crisis|hooks?|threats?|rumou?rs?|traditions?|rites?|festivals?|priests?|guards?|soldiers?|militia|watchmen|buildings?|homes?|farms?|fields?|herds?|boats?|ships?|shops?|stalls?|smiths?|workshops?|powers?|parties|sides?|camps?|claimants?|heirs?|candidates?|names?|figures?|voices?|tensions?|conflicts?|disputes?|events?|exports?|imports?|goods|resources?|deposits?|threads?|blocs?|groups?|clans?|lineages?|dynasties|ruling families|offices?|posts?|courts?|laws?)';
const COUNT_RE = new RegExp(`\\b(\\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|twenty|a dozen|both|single)\\s+(?:[a-z'-]+\\s+){0,2}?${NOUN}\\b`, 'gi');
P('', '# §2 COUNTS AGAINST LISTS');
for (const d of towns) {
  const x = data[d]; const t = x.t || {};
  const L = (a) => (Array.isArray(a) ? a.length : '-');
  P('', `## ${d}: record lists — npcs ${L(t.npcs)}, institutions ${L(t.institutions)}, factions ${L(t.powerStructure?.factions)}, relationships ${L(t.relationships)}, conflicts ${L(t.conflicts)}, quarters ${L(t.spatialLayout?.quarters)}, history events ${L(t.history?.historicalEvents)}, tensions ${L(t.history?.currentTensions)}, services ${L(t.availableServices)}, exports ${L(t.economicState?.primaryExports)}, imports ${L(t.economicState?.primaryImports)}, stressors ${L(t.stressors)}`);
  for (const [s, ls] of [['owner', x.owner.map((l) => [l.view, l.text])], ['player', x.player.map((l) => [l.view, l.text])], ['session', x.session.map((l) => ['session', l])], ['pdf', x.pdfLines.map((l) => ['pdf', l])]]) {
    const hits = [];
    for (const [v, l] of ls) for (const m of l.matchAll(COUNT_RE)) hits.push(`[${v}] «${m[0]}» :: ${l.slice(0, 200)}`);
    const uniq = [...new Set(hits)];
    P(`  ### ${s}: ${uniq.length} count phrases`);
    for (const h of cap(uniq, 40)) P(`    ${h}`);
  }
  // headings with (N): compare to the number of distinct lines under that heading in that view
  for (const [s, W] of [['owner', x.ownerW], ['player', x.playerW]]) {
    if (!W) continue;
    for (const v of W.views) {
      const byHead = new Map(); for (const l of v.lines) { const a = byHead.get(l.heading) || []; a.push(l.text); byHead.set(l.heading, a); }
      for (const l of v.lines) {
        const m = l.text.match(/^(.{2,60}?)\s*[(·]\s*(\d+)\s*\)?$/);
        if (m && Number(m[2]) > 0 && Number(m[2]) < 200 && !/\bpop\b|years?|weeks?|days?|months?/i.test(l.text)) P(`    (N)-label [${s}] [${v.name}] "${l.text}"`);
      }
    }
  }
}

// ── §3 settings presence ──
const MAGIC = /\b(magic\w*|arcane|wizard\w*|sorcer\w*|spell\w*|enchant\w*|mage\w*|witch\w*|warlock\w*|rune\w*|alchem\w*|potion\w*|scroll\w*|ritual\w*|occult|mystic\w*|divination|necroman\w*|hex\w*|curse\w*|cursed|ley|scry\w*|summon\w*|elemental|familiar)\b/i;
const DARK = /\b(slave\w*|slaver\w*|traffick\w*|tortur\w*|flay\w*|mutilat\w*|massacre\w*|rape\w*|child labou?r|bondage|chattel|human sacrific\w*)\b/i;
const THREAT = /\b(monster\w*|beast\w*|raid\w*|bandit\w*|frontier|heartland|wilds?|predator\w*)\b/i;
const CULTURE = { germanic: /\bgermanic\b/i, latin: /\blatin\b|\broman\b/i, celtic: /\bceltic\b/i, arabic: /\barab\w*\b/i, norse: /\bnorse\b|\bviking\b/i, slavic: /\bslavic\b/i, east_asian: /\beast asian\b/i, mesoamerican: /\bmesoamerican\b/i, south_asian: /\bsouth asian\b/i, steppe: /\bsteppe\b/i, greek: /\bgreek\b|\bhellen\w*\b/i };
const CHRISTIAN = /\b(parish\w*|vicar\w*|pastor\w*|bishop\w*|cathedral\w*|abbot\w*|abbess\w*|abbey\w*|friar\w*|friary|chapel\w*|church\w*|parson\w*|curate\w*|deacon\w*|monk\w*|monaster\w*|alderm[ae]n|mayor\w*|sheriff\w*|reeve\w*|father abbot|lord abbot|mother superior|sexton\w*|nun\w*|convent\w*|christ\w*|saint\w*)\b/i;
P('', '# §3 SETTINGS PRESENCE');
for (const d of towns) {
  const x = data[d]; const c = x.t?.config || {};
  P('', `## ${d}: culture ${c.culture}; magicExists ${c.magicExists} magic ${c.priorityMagic}; threat ${c.monsterThreat}; trade ${c.tradeRouteAccess}; contentProfile ${c.contentProfile}; stresses ${JSON.stringify(c.selectedStresses)} random ${c.selectedStressesRandom}`);
  const surf = [['owner', x.owner.map((l) => [l.view, l.text])], ['player', x.player.map((l) => [l.view, l.text])], ['session', x.session.map((l) => ['session', l])], ['pdf', x.pdfLines.map((l) => ['pdf', l])]];
  for (const [name, re, n] of [['MAGIC', MAGIC, 10], ['DARK', DARK, 20], ['THREAT', THREAT, 8], ['CHRISTIAN/ENGLISH civic+worship', CHRISTIAN, 12]]) {
    for (const [s, ls] of surf) {
      const hit = ls.filter(([, l]) => re.test(l));
      P(`  ### ${name} on ${s}: ${hit.length}`);
      for (const xx of cap(hit.map(([v, l]) => `    [${v}] ${l.slice(0, 200)}`), n)) P(xx);
    }
  }
  for (const [k, re] of Object.entries(CULTURE)) {
    if (k === c.culture) continue;
    for (const [s, ls] of surf) { const hit = ls.filter(([, l]) => re.test(l)); if (hit.length) { P(`  ### OTHER CULTURE "${k}" on ${s}: ${hit.length}`); for (const xx of cap(hit.map(([v, l]) => `    [${v}] ${l.slice(0, 200)}`), 6)) P(xx); } }
  }
  // the culture line on each surface
  for (const [s, ls] of surf) { const hit = ls.filter(([, l]) => /-inspired\b/i.test(l)); P(`  culture line on ${s}: ${hit.length ? hit[0][1].slice(0, 160) : '(none)'}`); }
}

// ── §4 defect patterns (both trees) ──
const RAW = [
  ['undefined/null/NaN/[object]', /\bundefined\b|\bNaN\b|\[object Object\]|(?<![A-Za-z])null(?![A-Za-z])/],
  ['template braces', /\{\{|\}\}|\$\{|%s\b|\{[a-zA-Z_]+\}/],
  ['snake_case key', /\b[a-z]+_[a-z_]+\b/],
  ['camelCase key', /\b[a-z]+[A-Z][a-z]+[A-Za-z]*\b/],
  ['i18n-looking key', /\b[a-z]+\.[a-z][a-zA-Z]+\.[a-zA-Z.]+\b/],
  ['error text', /something went wrong|failed to load|could not load|error boundary|unexpected error|try again|unavailable\./i],
  ['TODO/FIXME/lorem', /\bTODO\b|\bFIXME\b|\blorem\b|\bplaceholder\b/i],
  ['doubled word', /\b(\w{3,})\s+\1\b/i],
  ['cut sentence (ends on a function word or comma)', /(?:\b(?:the|a|an|of|and|or|to|with|by|for|in|on|at|from|but|that|which|their|its|his|her)|,)\s*$/i],
  ['empty parens/brackets', /\(\s*\)|\[\s*\]/],
  ['double space punctuation', / \.|\.\.(?!\.)|,,|\s,/],
];
const scanDefects = (x) => {
  const res = [];
  const surf = [['owner', x.owner.map((l) => [l.view, l.text])], ['player', x.player.map((l) => [l.view, l.text])], ['session', x.session.map((l) => ['session', l])], ['pdf', x.pdfLines.map((l) => ['pdf', l])]];
  for (const [nm, re] of RAW) for (const [s, ls] of surf) { const hit = ls.filter(([, l]) => re.test(l)); if (hit.length) res.push([nm, s, hit]); }
  return res;
};
P('', '# §4 DEFECT PATTERNS (release tree; production beside it when given)');
for (const d of towns) {
  for (const [label, x] of [['RELEASE', data[d]], ['PROD', prod[d]]]) {
    if (!x) continue;
    P('', `## ${d} ${label}: owner ${x.owner.length} lines in ${x.ownerW?.views.length} views; players ${x.player.length} lines in ${x.playerW?.views.length ?? 0} views; session ${x.session.length}; pdf ${x.pdfLines.length} (canon ${x.pdfcLines.length})`);
    const thin = (x.ownerW?.views || []).filter((v) => v.lines.length < 3).map((v) => `${v.name}(${v.lines.length}: ${v.lines.map((l) => l.text).join(' / ').slice(0, 80)})`);
    P(`  thin owner views (<3 lines): ${thin.join(' ; ') || '-'}`);
    const thinp = (x.playerW?.views || []).filter((v) => v.lines.length < 3).map((v) => `${v.name}(${v.lines.length}: ${v.lines.map((l) => l.text).join(' / ').slice(0, 80)})`);
    P(`  thin players' views (<3 lines): ${thinp.join(' ; ') || '-'}`);
    for (const [nm, s, hit] of scanDefects(x)) { P(`  ### ${nm} on ${s}: ${hit.length}`); for (const xx of cap(hit.map(([v, l]) => `    [${v}] ${l.slice(0, 200)}`), 8)) P(xx); }
  }
}

// ── §5 queue classes ──
const BOOK = /\b(generat\w*|simulat\w*|the record|engine|seed|tier\b|score|index\b|metric|re-judged|as judged|survey|your campaign|your players|the DM\b|for the DM|DM-only|draft|canon|probability|weighted|baseline|modifier|percent|\d+%|dossier|tab\b|toggle|unlock|edit this|placeholder|n\/a)\b/i;
const PARTY = /\b(the players?|the party|adventurers?|player characters?|PCs?\b|you arrive|the heroes)\b/i;
P('', '# §5 QUEUE CLASSES');
for (const d of towns) {
  const x = data[d];
  const book = x.player.filter((l) => BOOK.test(l.text));
  const partyO = x.owner.filter((l) => PARTY.test(l.text)); const partyP = x.player.filter((l) => PARTY.test(l.text)); const partyS = x.session.filter((l) => PARTY.test(l));
  P('', `## ${d}: bookkeeping-looking lines on the players' page ${book.length}; party-placing-looking lines owner ${partyO.length}, players ${partyP.length}, session ${partyS.length}`);
  for (const xx of cap(book.map((l) => `    BOOK [${l.view}] ${l.text.slice(0, 200)}`), 15)) P(xx);
  for (const xx of cap(partyO.map((l) => `    PARTY-owner [${l.view}] ${l.text.slice(0, 200)}`), 15)) P(xx);
  for (const xx of cap(partyP.map((l) => `    PARTY-players [${l.view}] ${l.text.slice(0, 200)}`), 8)) P(xx);
  const seen = new Map();
  for (const l of x.owner) for (const s of sentencesOf(l.text)) { const a = seen.get(s) || []; a.push(l.view); seen.set(s, a); }
  const twice = [...seen].filter(([, a]) => a.length > 1);
  P(`  within-town: ${twice.length} sentences printed 2+ times on the owner's page`);
  for (const xx of cap(twice.map(([s, a]) => `    ×${a.length} [${[...new Set(a)].join(' | ')}] ${s.slice(0, 200)}`), 25)) P(xx);
}
for (const w of ['w1', 'w2']) {
  const ts = towns.filter((d) => d.startsWith(w)); if (ts.length < 2) continue;
  const where = new Map();
  for (const d of ts) { const mine = new Set(); for (const l of data[d].owner) for (const s of sentencesOf(l.text)) mine.add(s); for (const s of mine) where.set(s, [...(where.get(s) || []), d]); }
  const rep = [...where].filter(([, a]) => a.length > 1).sort((a, b) => b[1].length - a[1].length);
  P('', `## WINDOW ${w}: ${rep.length} owner-page sentences in 2+ of its ${ts.length} towns; in 3+: ${rep.filter(([, a]) => a.length > 2).length}; in all: ${rep.filter(([, a]) => a.length === ts.length).length}`);
  for (const xx of cap(rep.map(([s, a]) => `    ${a.length} [${a.join(',')}] ${s.slice(0, 180)}`), 60)) P(xx);
}
console.log(out.join('\n'));
