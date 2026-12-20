#!/usr/bin/env node
/**
 * report.mjs: THE CENSUS'S REPORT (CENSUS 1). Reads a run of census.mjs and writes CENSUS.md (R1 to R6) and the run's
 * whole output as JSON beside it, one file a page (data/<page>.json), every state of that page in it.
 *
 *   node docs/chair/2026-12-18/twenty-third/census/report.mjs --run <run dir> --out <census dir> [--parts P1,P2,P3]
 *
 * It states facts of the built pages. It judges nothing against the owner's guide, which the census does not hold. The
 * rules it counts against are the record's: T-49 point 3 and point 4 of the twentieth chair's file, the strict pass's
 * F 14, the words rules, the style guide, and Z-14 point 5 of the twenty-third chair's file. A town's words and the
 * catalogue's are counted and never written; the run itself already left them out.
 */
import { americanIn, hasStraight } from './rules.mjs';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => { if (a.startsWith('--')) acc.push([a.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]); return acc; }, []));
const run = resolve(args.run); const out = resolve(args.out); mkdirSync(out, { recursive: true });
const parts = args.parts ? new Set(String(args.parts).split(',')) : null;
const index = JSON.parse(readFileSync(join(run, 'index.json'), 'utf8'));
const states = readdirSync(join(run, 'states')).filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(join(run, 'states', f), 'utf8'))).filter((s) => !parts || parts.has(s.part));
states.sort((a, b) => (a.page + a.state + a.width).localeCompare(b.page + b.state + b.width));

const WRITTEN = new Set(['app', 'unsure']);
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, 90);
const place = (st, r) => `${st.state}@${st.width}`;
const isDossier = (st) => st.surface === 'dossier';
const moved = (st, r) => {
  return '';
  // eslint-disable-next-line no-unreachable
  const m = new Set();
  const c = (r && r.comp) || '';
  if (/lk-dr|lk-sl|lk-act|sharing|lk-share/i.test(c) || (isDossier(st) && r && /^(Pages|Preview as reader|Exit preview|Share|Update shared page|Edit)$/.test(r.text || ''))) m.add('EDIT TABS 7');
  if (r && /wash|paper|parchment/.test(c.split(' < ')[0])) m.add('PAPER 5');
  if (/^(compendium|gallery)/.test(st.page) || /lk-secfold|cx-/.test(c)) m.add('CURES AFTER 16');
  if (/town|ek-|adding/i.test(c) && st.part === 'P3') m.add('the town editor\'s lanes');
  for (const x of st.moves || []) if (!r) m.add(x);
  return [...m].join(', ');
};
// ONE ROW A THING SEEN: a row that stands the same on several states of one page at one width (the header on every tab,
// the bookmark on every tab) counts once in R1 to R5; R6 counts every state whole.
const raw = []; const all = []; const seen = new Set();
for (const st of states) for (const r of st.rows) {
  raw.push({ st, r });
  const k = `${st.page}@${st.width}|${r.kind}|${r.text ?? `#${r.words}`}|${r.comp}|${r.face}|${r.size}|${r.weight}|${r.ink}|${r.ground}|${r.inDialog || ''}`;
  if (seen.has(k)) continue; seen.add(k); all.push({ st, r });
}
const lines = [];
const P = (s = '') => lines.push(s);

// ───────── head ─────────
const total = raw.length;
const written = raw.filter(({ r }) => WRITTEN.has(r.source)).length;
const counted = { town: 0, catalogue: 0, unsureHeld: 0 }; const countedWords = { town: 0, catalogue: 0, unsureHeld: 0 };
for (const st of states) for (const k of Object.keys(counted)) { counted[k] += st.counted[k].rows; countedWords[k] += st.counted[k].words; }
P('# THE CENSUS OF THE SITE\'S LOOK AND WORDS (CENSUS 2, the later merge)');
P('');
P(`The built site at \`${index.head}\` (a tip of the combined copy \`lane/fifth-join-2026-12-13\`: merge 21), two production builds in mode e2e served locally, read by \`census.mjs\` beside this file from ${index.startedUtc} to ${index.endedUtc} (UTC). Parts in this report: ${parts ? [...parts].join(', ') : 'all'}. A MEASURE: it reports what stands and proposes nothing; the chair judges. No word on a screen is the census's.`);
P('');
P(`STATES ${states.length} (pages ${new Set(states.map((s) => s.page)).size}, at 1440 and 390). ELEMENTS ${total} over all states (${all.length} once each, a row repeated on the states of one page at one width counted once: R1 to R5 count these): written ${written}; counted and never written: the town's ${counted.town} (${countedWords.town} words), the catalogue's ${counted.catalogue} (${countedWords.catalogue} words), unsure and held on a settlement's page or the landing ${counted.unsureHeld} (${countedWords.unsureHeld} words). Unreached: ${index.unreached.length} (R6).`);
P('');
P('HOW TO READ IT. A place is `state@width`; the states are listed in R6. THE RULES SINCE CENSUS 1 stand in `rules.mjs` and are read here: (N1) a printed word of the app\'s own in the American spelling is a row (R4 e), a stored word never; (N2) a straight quote or apostrophe in a line a person reads is a row (R4 d); (N3) a settlement\'s page is in, for the app\'s own words, and the town\'s own prose is counted and never listed; (N4) a row at 390 alone is a phone\'s alone; since 02:42 UTC: (N7) the sign-in is the only pop-up the site keeps, every other is HELD for its lane; (N8) a hint or instruction that says what the label or layout already shows is a row, its fix is to cut it; (N9) every search field shows example text in the form "Search this <thing>, e.g. <example>"; (N10) an editing control or edit instruction at 390 is a row, the phone\'s alone; (N11) a fix never adds a line; (N12) the base powers\' simpler names are HELD for POWER LAW (these are read by `fixes.mjs`). The column "Moved by" of the CENSUS 1 report is left empty: which open lane holds a row is read by `fixes.mjs` from each lane\'s changed files (FIXES.md, HELD). The source of a string (app, unsure) is told by where the string stands in the tree (census.mjs head). The JSON beside this file (`data/<page>.json`) holds every row with its style.');
P('');

// ───────── R1 ─────────
P('## R1 THE ONE LIST');
P('');
P('Against T-49 point 4 of the twentieth chair\'s file and the owner\'s words since. The app\'s own words only (source app or unsure). (a) every word T-49 point 4 puts OUT, where it stands; (b) every group of words the site uses for one thing, each word with its count and where it stands; (c) one set of words drawn in more than one case, or spoken in words other than printed; (d) one set of words on controls of different kinds (a word that may name more than one thing).');
P('');
const OUT = [
  ['Generate (for Forge)', /\bGenerat(e|es|ed|ing|ion)\b/i], ['Forge a draft', /\bForge a draft\b/i], ['world (for settlement)', /\bworlds?\b/i],
  ['save / saves as a thing', /\b(your|a|the|my|no|of) saves?\b|\bsaves\b/i], ['slot', /\bslots?\b/i], ['tier', /\btiers?\b/i], ['PREMIUM / Premium', /\bpremium\b/i],
  ['seat (for chair)', /\bseats?\b/i], ['Founder Charter', /\bFounder Charter\b/i], ['The Voice', /\bThe Voice\b/], ['Narrative Layer', /\bNarrative Layer\b/i], ['narrative credits', /\bnarrative credits?\b/i],
  ['Log in / Log out / Sign up', /\b(log ?in|log ?out|sign ?up)\b/i], ['Forgot password', /\bforgot\b/i], ['Customer Support', /\bCustomer Support\b/i], ['Building (for Under development)', /^Building\b/],
  ['Mark Canon (for Canonize)', /\bMark Canon\b/i], ['fork / take one / gallery import', /\b(fork(ed|s)?|take one|gallery import)\b/i], ['Visit (for Open)', /\bVisit\b/], ['Guarantee / forbid (for Force / Exclude)', /\b(guarantee|forbid)\b/i],
  ['Refresh (for Reload)', /\brefresh\b/i], ['Retry (for Try again)', /\bretry\b/i], ['cleared (a draft is discarded)', /\bclear(ed)?\b/i], ['Vote / votes (for Like)', /\bvotes?\b|\bupvote|\bdownvote/i],
];
P('### (a) Words put out by T-49 point 4');
P('');
P('| word put out | count | places (first ten) and the words they stand in |'); P('|---|---|---|');
for (const [name, re] of OUT) {
  const hits = all.filter(({ r }) => WRITTEN.has(r.source) && r.text && re.test(r.text));
  if (!hits.length) { P(`| ${cell(name)} | 0 | |`); continue; }
  const uniq = new Map(); for (const h of hits) { const mm = re.exec(h.r.text); const at = mm ? Math.max(0, mm.index - 25) : 0; const k = `${h.r.kind}: "${at ? '...' : ''}${h.r.text.slice(at, at + 60)}"`; if (!uniq.has(k)) uniq.set(k, new Set()); uniq.get(k).add(h.st.page); }
  P(`| ${cell(name)} | ${hits.length} | ${cell([...uniq.entries()].slice(0, 10).map(([k, v]) => `${k} (${[...v].slice(0, 3).join(', ')}${v.size > 3 ? ` +${v.size - 3}` : ''})`).join('; '))} |`);
}
P('');
const GROUPS = [
  ['the act of making', ['Forge', 'Generate', 'Create', 'Make', 'Build']], ['the thing made', ['settlement', 'town', 'dossier', 'world', 'draft']],
  ['the account\'s door', ['Sign in', 'Log in', 'Sign out', 'Log out', 'Create account', 'Register', 'Sign up']],
  ['taking out', ['Delete', 'Remove', 'Discard', 'Clear']], ['bringing in a copy', ['Copy', 'Duplicate', 'Fork', 'Import']], ['opening', ['Open', 'View', 'Visit', 'Go to']],
  ['again', ['Try again', 'Retry', 'Reload', 'Refresh']], ['leaving a dialog', ['Close', 'Cancel', 'Dismiss', 'Done', 'Back']], ['editing', ['Edit', 'Stop Editing', 'Exit edit', 'Done editing', 'Full editor', 'Edit dossier']],
  ['sharing', ['Share', 'Publish', 'List', 'Update shared page', 'Unpublish', 'Unlist']], ['a plan', ['plan', 'tier', 'Premium', 'Free', 'Wanderer', 'Cartographer', 'Founder']],
  ['the Library', ['Library', 'Your library', 'My settlements', 'Saved settlements', 'Collection']], ['the bookmark', ['Pages', 'Jump to', 'Actions', 'Top']], ['the preview', ['Preview as reader', 'Exit preview', 'Preview']],
  ['the AI', ['Surveyor', 'AI', 'Narrate', 'Narrative', 'The Voice']], ['a like', ['Like', 'Vote', 'Upvote']],
];
P('### (b) Groups of words for one thing');
P('');
P('Each word counted where it stands as a whole word in the app\'s own written rows (any kind), with its kinds and its first places. A group with more than one word in use is the fact the chair reads against the one list.');
P('');
P('| thing | word | count | kinds | places (first six) |'); P('|---|---|---|---|---|');
for (const [thing, words] of GROUPS) {
  for (const w of words) {
    const re = new RegExp(`(^|[^A-Za-z])${w.replace(/ /g, '\\s+')}([^A-Za-z]|$)`, /^[A-Z]/.test(w) && w.length > 3 ? '' : 'i');
    const hits = all.filter(({ r }) => WRITTEN.has(r.source) && r.text && r.kind !== 'page title' && re.test(r.text));
    if (!hits.length) continue;
    const kinds = {}; for (const h of hits) kinds[h.r.kind] = (kinds[h.r.kind] || 0) + 1;
    const pages = [...new Set(hits.map((h) => h.st.page))];
    P(`| ${thing} | ${w} | ${hits.length} | ${cell(Object.entries(kinds).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(', '))} | ${cell(pages.slice(0, 6).join(', ') + (pages.length > 6 ? ` +${pages.length - 6}` : ''))} |`);
  }
}
P('');
P('### (c) One set of words, more than one case; a spoken name other than the printed words');
P('');
const byLower = new Map();
for (const { st, r } of all) {
  if (!WRITTEN.has(r.source) || !r.text || !/^(action|section link|link|heading|label|field)$/.test(r.kind) || r.text.length > 60 || r.text.startsWith('(')) continue;
  const k = r.text.toLowerCase();
  if (!byLower.has(k)) byLower.set(k, new Map());
  const v = `${r.text} [drawn ${r.drawn}]`;
  if (!byLower.get(k).has(v)) byLower.get(k).set(v, new Set());
  byLower.get(k).get(v).add(`${r.kind} ${st.page}`);
}
P('| words | as written and drawn, each with where |'); P('|---|---|');
let nCase = 0;
for (const [k, m] of [...byLower.entries()].sort()) {
  if (m.size < 2) continue; nCase += 1;
  P(`| ${cell(k)} | ${cell([...m.entries()].map(([v, w]) => `${v}: ${[...w].slice(0, 3).join(', ')}${w.size > 3 ? ` +${w.size - 3}` : ''}`).join(' / '))} |`);
}
P(''); P(`${nCase} sets of words stand in more than one case.`); P('');
const spoken = all.filter(({ r }) => r.kind === 'spoken name' && WRITTEN.has(r.source) && r.of && r.matchesPrinted === false && r.of !== 'img' && r.of !== 'svg' && !r.of.startsWith('('));
const caseOnly = all.filter(({ r }) => r.kind === 'spoken name' && r.matchesPrinted === true && r.caseMatchesPrinted === false);
P(`Spoken names that differ from the printed words of their own control: ${spoken.length} rows; that differ in case alone: ${caseOnly.length} rows.`);
P('');
P('| printed | spoken | component | places |'); P('|---|---|---|---|');
const spokenU = new Map(); for (const { st, r } of [...spoken, ...caseOnly]) { const k = `${r.of}|${r.text}`; if (!spokenU.has(k)) spokenU.set(k, { r, p: new Set() }); spokenU.get(k).p.add(st.page); }
for (const [, { r, p }] of [...spokenU.entries()].slice(0, 120)) P(`| ${cell(r.of)} | ${cell(r.text)} | ${cell(r.comp.split(' < ')[0])} | ${cell([...p].slice(0, 4).join(', '))}${p.size > 4 ? ` +${p.size - 4}` : ''} |`);
if (spokenU.size > 120) P(`| ... | ${spokenU.size - 120} more in the JSON | | |`);
P('');
P('### (d) One set of words on controls of different kinds');
P('');
const byWords = new Map();
for (const { st, r } of all) {
  if (!WRITTEN.has(r.source) || !r.text || !/^(action|section link|link)$/.test(r.kind) || r.text.startsWith('(')) continue;
  const comp = r.comp.split(' < ')[0].replace(/\[.*$/, '');
  if (!byWords.has(r.text)) byWords.set(r.text, new Map());
  const m = byWords.get(r.text); const k = `${r.kind} ${comp}`;
  if (!m.has(k)) m.set(k, new Set()); m.get(k).add(st.page);
}
P('| words | controls (kind and component) and where |'); P('|---|---|');
for (const [w, m] of [...byWords.entries()].sort()) {
  const kinds = new Set([...m.keys()].map((k) => k.split(' ')[0] + (k.includes('section') ? ' link' : '')));
  if (kinds.size < 2) continue;
  P(`| ${cell(w)} | ${cell([...m.entries()].map(([k, p]) => `${k}: ${[...p].slice(0, 3).join(', ')}`).join(' / '))} |`);
}
P('');

// ───────── R2 ─────────
P('## R2 ONE KIND, ONE LOOK');
P('');
P('For each kind of element, every distinct look (face, size to the half pixel, weight, case as drawn, letter spacing, ink), the most common first, then every other with its places. The site\'s own pages and a settlement\'s page are counted apart (a settlement\'s page keeps its own scale). Every row counts, the town\'s included (its look is a fact; its words are not written). A section link is counted by its role (a tab, or a link of the bookmark).');
P('');
const lookOf = (r) => `${r.face} ${Math.round(r.size * 2) / 2}px ${r.weight}${r.style === 'italic' ? ' italic' : ''} ${r.drawn} sp ${r.spacing} ${r.ink}`;
for (const side of ['site', 'dossier']) {
  P(`### ${side === 'site' ? 'The site\'s own pages' : 'A settlement\'s page (maker, reader, Edit mode, preview)'}`);
  P('');
  const kinds = new Map();
  for (const { st, r } of all) {
    if (r.kind === 'page title' || r.kind === 'spoken name' || r.kind === 'hover note' || r.offscreen || !r.face) continue;
    if ((side === 'dossier') !== isDossier(st)) continue;
    const k = r.kind === 'section link' ? `section link (${r.role === 'tab' ? 'tab' : 'link'})` : r.kind;
    if (!kinds.has(k)) kinds.set(k, new Map());
    const L = lookOf(r);
    if (!kinds.get(k).has(L)) kinds.get(k).set(L, { n: 0, pages: new Set(), ex: null, comps: new Set() });
    const e = kinds.get(k).get(L); e.n += 1; e.pages.add(st.page); e.comps.add(r.comp.split(' < ')[0].replace(/\[.*$/, ''));
    if (!e.ex && WRITTEN.has(r.source) && r.text) e.ex = r.text;
  }
  for (const [k, m] of [...kinds.entries()].sort()) {
    const looks = [...m.entries()].sort((a, b) => b[1].n - a[1].n);
    P(`**${k}**: ${looks.length} looks over ${looks.reduce((a, l) => a + l[1].n, 0)} elements.`);
    P('');
    P('| look | elements | example (app\'s words) | components (first three) | pages (first five) |'); P('|---|---|---|---|---|');
    for (const [L, e] of looks.slice(0, 25)) P(`| ${cell(L)} | ${e.n} | ${cell(e.ex || '(not written)')} | ${cell([...e.comps].slice(0, 3).join(' '))} | ${cell([...e.pages].slice(0, 5).join(', '))}${e.pages.size > 5 ? ` +${e.pages.size - 5}` : ''} |`);
    if (looks.length > 25) P(`| ${looks.length - 25} more looks, ${looks.slice(25).reduce((a, l) => a + l[1].n, 0)} elements, in the JSON | | | | |`);
    P('');
  }
}

// ───────── R3 ─────────
P('## R3 THE FLOORS (the strict pass, F 14)');
P('');
P('A sentence at 14 px or larger, and on a page that is read (a narrow page, Z-14 point 5) at 16; a small capitals label at 12 or larger; nothing under 12; the ink at 4.5 to 1 or better on its ground. Measured on what the browser paints. Not measured: words on a painting, a picture or a gradient (the painted header, a scene, a dark band), light words read over a light ground (a painted or masked ground stands behind them that the script cannot read: no contrast figure is given), marks with no letter or figure, and words parked off the page; a ground the script took as white because nothing was painted behind is marked "assumed". A settlement\'s page is listed apart: listed, not judged.');
P('');
const sentenceKinds = /^(prose|hint|state line|error|empty state|field placeholder)$/;
const breaches = [];
for (const { st, r } of all) {
  if (!r.size || r.offscreen || r.region === 'header' || r.kind === 'spoken name' || r.kind === 'hover note' || r.kind === 'page title' || (r.text !== undefined && !/[A-Za-z0-9]/.test(r.text))) continue;
  const caps = r.drawn === 'upper' || r.drawn === 'small-caps';
  const why = [];
  if (r.size < 12 - 0.01) why.push(`under 12 (${Math.round(r.size * 10) / 10})`);
  else if (sentenceKinds.test(r.kind) && !caps && r.size < 14 - 0.01) why.push(`a sentence under 14 (${Math.round(r.size * 10) / 10})`);
  else if (st.surface === 'narrow' && r.kind === 'prose' && !caps && r.size < 16 - 0.01) why.push(`a read page's prose under 16 (${Math.round(r.size * 10) / 10})`);
  if (r.contrast != null && r.ground !== 'image' && r.contrast < 4.5) why.push(`contrast ${r.contrast}${r.groundAssumed ? ' (ground assumed)' : ''}`);
  if (why.length) breaches.push({ st, r, why: why.join('; ') });
}
for (const side of ['site', 'dossier']) {
  const list = breaches.filter((b) => (side === 'dossier') === isDossier(b.st));
  const agg = new Map();
  for (const b of list) {
    const k = `${b.r.kind}|${b.r.comp.split(' < ')[0]}|${b.why.replace(/\d+(\.\d+)?/g, (x) => x)}|${b.r.ink}|${b.r.ground}`;
    if (!agg.has(k)) agg.set(k, { b, n: 0, pages: new Set() });
    const e = agg.get(k); e.n += 1; e.pages.add(`${b.st.page}@${b.st.width}`);
  }
  P(`### ${side === 'site' ? 'The site\'s own pages' : 'A settlement\'s page, listed apart'}: ${list.length} elements under a floor, in ${agg.size} groups`);
  P('');
  P('| kind | component | under the floor | ink on ground | example (app\'s words) | elements | where (first four) | moved by |'); P('|---|---|---|---|---|---|---|---|');
  for (const [, e] of [...agg.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, side === 'site' ? 150 : 80)) {
    P(`| ${e.b.r.kind} | ${cell(e.b.r.comp.split(' < ')[0])} | ${cell(e.b.why)} | ${e.b.r.ink} on ${e.b.r.ground} | ${cell(WRITTEN.has(e.b.r.source) ? e.b.r.text : '(not written)')} | ${e.n} | ${cell([...e.pages].slice(0, 4).join(', '))}${e.pages.size > 4 ? ` +${e.pages.size - 4}` : ''} | ${moved(e.b.st, e.b.r)} |`);
  }
  if (agg.size > (side === 'site' ? 150 : 80)) P(`| ${agg.size - (side === 'site' ? 150 : 80)} more groups in the JSON | | | | | | | |`);
  P('');
}

// ───────── R4 ─────────
P('## R4 CASE AND MARKS');
P('');
P('The app\'s own words only. (a) Title Case beside sentence case within one kind; (b) a full stop on a label or an action; a colon after a label; (c) the ellipsis; (d) THE MARKS OF WRITING TAKE THE CURLY FORM (N2, the twenty-third chair\'s Z-28 point 2): a straight quote or apostrophe in a line a person reads is a row; (e) THE BRITISH SPELLING (N1, the owner\'s word of 2026-12-19, R4\'s spelling rule turned over): a printed word of the app\'s own in the American spelling is a row, the -ize forms kept; a STORED word (a key, a saved town\'s own word, a string compared or matched) is never a row, only its print is.');
P('');
P('### (a) Case by kind (two or more words; the case as the source writes it and as it is drawn)');
P('');
P('| kind | sentence | Title | upper (drawn) | small capitals (drawn) | other | Title Case examples (first twelve, with a page) |'); P('|---|---|---|---|---|---|---|');
for (const k of ['heading', 'action', 'section link', 'link', 'label', 'field', 'state line', 'hint', 'error', 'empty state', 'page title', 'spoken name']) {
  const rows = all.filter(({ r }) => r.kind === k && WRITTEN.has(r.source) && r.text && r.text.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).length >= 2);
  if (!rows.length) continue;
  const c = { sentence: 0, title: 0, upper: 0, 'small-caps': 0, other: 0 };
  const titles = new Map();
  for (const { st, r } of rows) {
    const src = r.text;
    const letters = src.replace(/[^A-Za-z]/g, '');
    const words = src.split(/\s+/).filter((w) => /^[A-Za-z]/.test(w));
    const small = /^(a|an|the|and|or|of|to|in|on|at|by|for|with|from|as|is|vs)$/i;
    const isTitle = words.length >= 2 && words.every((w, i) => /^[A-Z]/.test(w) || (i > 0 && small.test(w))) && letters !== letters.toUpperCase();
    if (r.drawn === 'upper') c.upper += 1; else if (r.drawn === 'small-caps') c['small-caps'] += 1;
    else if (isTitle) { c.title += 1; if (!titles.has(src)) titles.set(src, st.page); }
    else if (/^[^A-Za-z]*[A-Z]/.test(src)) c.sentence += 1; else c.other += 1;
  }
  P(`| ${k} | ${c.sentence} | ${c.title} | ${c.upper} | ${c['small-caps']} | ${c.other} | ${cell([...titles.entries()].slice(0, 12).map(([t, p]) => `"${t}" (${p})`).join('; '))} |`);
}
P('');
const marks = (name, test) => {
  const hits = all.filter(({ r }) => WRITTEN.has(r.source) && r.text && test(r));
  const u = new Map(); for (const { st, r } of hits) { const k = `${r.kind}: "${r.text.slice(0, 70)}"`; if (!u.has(k)) u.set(k, new Set()); u.get(k).add(st.page); }
  P(`**${name}**: ${hits.length} rows, ${u.size} distinct.`); P('');
  if (u.size) { P('| row | pages |'); P('|---|---|'); for (const [k, p] of [...u.entries()].slice(0, 60)) P(`| ${cell(k)} | ${cell([...p].slice(0, 4).join(', '))}${p.size > 4 ? ` +${p.size - 4}` : ''} |`); if (u.size > 60) P(`| ${u.size - 60} more in the JSON | |`); P(''); }
};
P('### (b) Full stops and colons');
P('');
marks('A full stop on a label or an action', (r) => /^(label|action|section link)$/.test(r.kind) && /[^.]\.$/.test(r.text) && r.text.split(' ').length <= 8);
marks('A colon after a label', (r) => r.kind === 'label' && /:\s*$/.test(r.text));
P('### (c) The ellipsis');
P('');
marks('Three dots', (r) => /\.\.\./.test(r.text));
marks('The ellipsis mark', (r) => /…/.test(r.text));
P('### (d) Quotes');
P('');
marks('Straight quotes or apostrophes (each is a ROW, N2)', (r) => hasStraight(r.text));
marks('Curly quotes or apostrophes (the form that stands)', (r) => /[‘’“”]/.test(r.text));
P('### (e) American spellings in a printed line (each is a ROW, N1; British forms are the form that stands)');
P('');
marks('American forms printed', (r) => americanIn(r.text).length > 0);
marks('British forms printed (the form that stands)', (r) => /colour|favour|honour|behaviour|neighbour|centre|theatre|defence|offence|catalogue|\bgrey\b|travelled|cancelled|labelled|armour|rumour|harbour|judgement|ageing|jewellery|plough|sceptic/i.test(r.text));

// ───────── R5 ─────────
P('## R5 THE PARTS');
P('');
P('(a) every control not drawn as an ink blot, by component, with what it shows (a line, a shadow, a fill); (b) every box still drawn around a control; (c) every paper layer whose edge wears no mask (a candidate for a straight edge: the mask is the site\'s way to dissolve an edge; the pixel measure of the paper\'s own case is not run here); (d) every page\'s width at 1440 against the rule of narrow and wide pages (Z-14 point 5; the style guide: reading 666 px, working 1040 px). A tab of a settlement\'s page keeps its three-sided box of lines (the style guide, Controls, TABS): it is listed and marked so.');
P('');
const ctl = all.filter(({ r }) => /^(action|section link)$/.test(r.kind) && !r.offscreen && r.region !== 'header');
const agg5 = new Map();
for (const { st, r } of ctl) {
  const part = r.blot ? 'blot' : (r.box ? `box (${[r.box.line && `line ${r.box.line}`, r.box.shadow && 'shadow', r.box.fill && `fill ${r.box.fill}`].filter(Boolean).join(', ')})` : 'bare words');
  const k = `${r.comp.split(' < ')[0].replace(/\[.*$/, '')}|${part}`;
  if (!agg5.has(k)) agg5.set(k, { n: 0, pages: new Set(), ex: null, r, st, part });
  const e = agg5.get(k); e.n += 1; e.pages.add(st.page); if (!e.ex && WRITTEN.has(r.source)) e.ex = r.text;
}
const blots = ctl.filter(({ r }) => r.blot).length;
P(`### (a) and (b) Controls: ${ctl.length} (blots ${blots}; boxes ${ctl.filter(({ r }) => !r.blot && r.box).length}; bare words ${ctl.filter(({ r }) => !r.blot && !r.box).length}), the header's painted controls left out`);
P('');
P('| component | drawn as | elements | example (app\'s words) | pages (first four) | moved by |'); P('|---|---|---|---|---|---|');
for (const [k, e] of [...agg5.entries()].filter(([, e]) => e.part !== 'blot').sort((a, b) => b[1].n - a[1].n).slice(0, 120)) P(`| ${cell(k.split('|')[0])} | ${cell(e.part)}${/lk-tabs__group/.test(k) ? ' (a tab\'s box of lines: the style guide)' : ''} | ${e.n} | ${cell(e.ex || '(not written)')} | ${cell([...e.pages].slice(0, 4).join(', '))}${e.pages.size > 4 ? ` +${e.pages.size - 4}` : ''} | ${moved(e.st, e.r)} |`);
P('');
const outl = new Map(); for (const { st, r } of ctl) if (r.blot) { const k = r.blot.outline; if (!outl.has(k)) outl.set(k, new Set()); outl.get(k).add(`${st.state}@${st.width}`); }
const shared = [...outl.entries()].filter(([k, s]) => s.size > 1 && !k.startsWith('own:'));
P(`Blots: ${blots}; distinct outlines ${outl.size}; outlines from the generated set (not a control's own) ${[...outl.keys()].filter((k) => !k.startsWith('own:')).length}, of which seen on more than one state ${shared.length}.`);
P('');
const papers = []; for (const st of states) for (const p of st.papers || []) papers.push({ st, p });
const bare = papers.filter(({ p }) => !p.masked);
const aggP = new Map(); for (const { st, p } of bare) { const k = p.id; if (!aggP.has(k)) aggP.set(k, { n: 0, pages: new Set(), st }); aggP.get(k).n += 1; aggP.get(k).pages.add(`${st.page}@${st.width}`); }
P(`### (c) Paper layers: ${papers.length} seen (200 by 120 px or larger); with no mask at the edge ${bare.length}, in ${aggP.size} components`);
P('');
P('| paper layer | times | where (first five) | moved by |'); P('|---|---|---|---|');
for (const [k, e] of [...aggP.entries()].sort((a, b) => b[1].n - a[1].n).slice(0, 80)) P(`| ${cell(k)} | ${e.n} | ${cell([...e.pages].slice(0, 5).join(', '))}${e.pages.size > 5 ? ` +${e.pages.size - 5}` : ''} | PAPER 5 |`);
P('');
P('### (d) Widths at 1440 (the first state of each page)');
P('');
P('| page | kind by the rule | main (x, width) | words (left to right, span) | widest paper layer | the style guide\'s width |'); P('|---|---|---|---|---|---|');
const firsts = new Map(); for (const st of states) if (st.width === 1440 && !firsts.has(st.page)) firsts.set(st.page, st);
for (const [pg, st] of firsts) {
  const wp = (st.papers || []).sort((a, b) => b.rect.w - a.rect.w)[0];
  const lw = st.layout.words; const span = lw ? lw.right - lw.left : null;
  const guide = st.surface === 'narrow' ? 666 : st.surface === 'wide' ? 1040 : '(its own)';
  P(`| ${pg} | ${st.surface} | ${st.layout.main ? `${st.layout.main.x}, ${st.layout.main.w}` : ''} | ${lw ? `${lw.left} to ${lw.right}, ${span}` : ''} | ${wp ? `${wp.rect.w} (${cell(wp.id)})` : ''} | ${guide} |`);
}
P('');

// ───────── R6 ─────────
P('## R6 THE COUNTS');
P('');
const kindsAll = [...new Set(all.map(({ r }) => r.kind))].sort();
P('### By kind and part');
P('');
P('Once each (as R1 to R5 count).'); P('');
P(`| kind | ${['P1', 'P2', 'P3'].join(' | ')} | all |`); P(`|---|---|---|---|---|`);
for (const k of kindsAll) { const n = (pt) => all.filter(({ st, r }) => r.kind === k && st.part === pt).length; P(`| ${k} | ${n('P1')} | ${n('P2')} | ${n('P3')} | ${all.filter(({ r }) => r.kind === k).length} |`); }
P('');
P('### By page and state');
P('');
P('| state | width | who | elements | written | town (words) | catalogue (words) | held (words) | moved by |'); P('|---|---|---|---|---|---|---|---|---|');
for (const st of states) P(`| ${st.state} | ${st.width} | ${st.who} | ${st.rows.length} | ${st.rows.filter((r) => WRITTEN.has(r.source)).length} | ${st.counted.town.rows} (${st.counted.town.words}) | ${st.counted.catalogue.rows} (${st.counted.catalogue.words}) | ${st.counted.unsureHeld.rows} (${st.counted.unsureHeld.words}) | ${(st.moves || []).join(', ')} |`);
P('');
P(`### What the script could not reach: ${index.unreached.length}`);
P('');
P('| place | what | reason |'); P('|---|---|---|');
for (const u of index.unreached) P(`| ${u.page ? `${u.page}@${u.width}` : '(all)'} | ${cell(u.name)} | ${cell(u.reason)} |`);
P('');
P('## LIMITS OF THE MEASURE');
P('');
P('- The kind of an element is read from its role, tag and class (collect.js): a heading by its tag or role; an action, a link, a field by what it is; a label, a hint, a state line, an error, an empty state by its role or by a class that names it; every other run of words is prose. An element the classes do not name is prose, never guessed into another kind.');
P('- The source of a string is read by where it stands in the tree (census.mjs head). A line the app builds from pieces at run time may read "unsure"; on a settlement\'s page and the landing an unsure line longer than six words, or of the prose, is held and counted, never written. A line that holds any name of the settlement\'s record is held, even inside the app\'s own frame.');
P('- The ground behind words is the first solid colour painted behind them; words on a painting, a picture or a gradient carry no contrast figure.');
P('- A paper\'s straight edge is not measured in pixels here: R5 (c) lists the paper layers whose edge wears no mask; the paper lane\'s own case measures straightness.');
P('- What a reader\'s page shows beside the maker\'s is not compared in this file: any such finding goes to the chair by message alone (the start file).');
// no long dash stands in a pushed file (COMMON point 6): a long dash of the site's own words is written as its code point
writeFileSync(join(out, 'CENSUS.md'), lines.join('\n').replace(/\u2014/g, '{U+2014}') + '\n');

// ───────── the JSON, one file a page ─────────
const dataDir = join(out, 'data');
if (existsSync(dataDir) && !parts) rmSync(dataDir, { recursive: true, force: true });
mkdirSync(dataDir, { recursive: true });
const byPage = new Map(); for (const st of states) { if (!byPage.has(st.page)) byPage.set(st.page, []); byPage.get(st.page).push(st); }
for (const [pg, list] of byPage) writeFileSync(join(dataDir, `${pg}.json`), JSON.stringify({ head: index.head, page: pg, states: list }).replace(/\u2014/g, '\\u2014') + '\n');
writeFileSync(join(dataDir, 'index.json'), JSON.stringify(index, null, 1).replace(/\u2014/g, '\\u2014') + '\n');
console.log(`CENSUS.md: ${lines.length} lines; ${byPage.size} page files; ${states.length} states; ${total} elements`);
