#!/usr/bin/env node
/**
 * fixes.mjs: THE TABLE OF FIXES (CENSUS 1; the chair's word of 12:45 UTC on 2026-12-19, by Z-11 point 4: the census
 * first, then the fixes, old beside new). Reads the census beside it (data/<page>.json) and writes FIXES.md. It
 * PROPOSES: no file of the product changes; the chair rules each row and the build follows only on that ruling.
 *
 *   node docs/chair/2026-12-18/twenty-third/census/fixes.mjs [--tree <checkout>]
 *
 * Classes in the chair's order: (i) the floors; (ii) one word for one thing; (iii) one case per kind, and spoken names
 * that do not begin with their printed words; (iv) the marks; (v) controls drawn as boxes, and words on controls of
 * more than one kind; (vi) paper layers with no mask at the edge (held, no fix). A row is HELD where a builder at
 * work moves it (EDIT TABS, PAPER, CURES AFTER, TOWN PAGES), until the census runs again after merge 17. The rows that
 * stand OUT (the chair's point 3) are counted, never proposed.
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const TREE = resolve(argv[argv.indexOf('--tree') + 1] && argv.includes('--tree') ? argv[argv.indexOf('--tree') + 1] : join(HERE, '../../../../..'));
const WRITTEN = new Set(['app', 'unsure']);
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, 110);

// ───────── the census, one row a thing seen (as report.mjs counts) ─────────
const states = [];
for (const f of readdirSync(join(HERE, 'data'))) { if (f === 'index.json') continue; states.push(...JSON.parse(readFileSync(join(HERE, 'data', f), 'utf8')).states); }
const all = []; const seen = new Set();
for (const st of states) for (const r of st.rows) {
  const k = `${st.page}@${st.width}|${r.kind}|${r.text ?? `#${r.words}`}|${r.comp}|${r.face}|${r.size}|${r.weight}|${r.ink}|${r.ground}|${r.inDialog || ''}`;
  if (!seen.has(k)) { seen.add(k); all.push({ st, r }); }
}
const isDossier = (st) => st.surface === 'dossier';

// ───────── OUT (the chair's point 3) ─────────
const LEGAL = new Set(['terms', 'privacy', 'refunds']);
const outOf = ({ st, r }) => {
  if (!WRITTEN.has(r.source)) return r.source === 'catalogue' ? 'the catalogue\'s own entries' : 'the town\'s own words (and lines held as unsure)';
  if (LEGAL.has(st.page)) return 'the legal pages';
  if (st.page === 'pricing' && /\$|€|£|\bper (month|year)\b|\/mo\b|renew|credit|charge|refund|cancel/i.test(r.text || '')) return 'prices and the plans\' promises';
  if (/consent|telemetry|cookie|do not track/i.test(r.text || '') || st.page === 'account-data') return 'the consent line';
  if (st.page === 'account-ai' && /provider key|Paste your key|stored encrypted/i.test(r.text || '')) return 'the Account AI lines (the chair, 13:12 UTC: line 1 states what is protected and stays as it stands; lines 2 and 3 are fine)';
  if (st.page === 'landing') return 'the landing\'s lines (the owner ruled the landing\'s strict form, T-49 point 6)';
  if (/^compendium-(a-z|operations)$/.test(st.page) && r.region === 'main' && /^(link|action|prose|label|hint)$/.test(r.kind)) return 'the operation manifest\'s lines (named to the chair, point 4)';
  if (/^compendium-/.test(st.page) && r.region === 'main' && !(r.kind === 'heading' && (r.level || 9) <= 2) && r.kind !== 'field' && r.kind !== 'page title') return 'the catalogue\'s own entries (the rows that list them on the Compendium\'s section and entry pages)';
  return null;
};
const outCounts = new Map();
const live = [];
for (const x of all) { const o = outOf(x); if (o) outCounts.set(o, (outCounts.get(o) || 0) + 1); else live.push(x); }
// the floors also read rows whose words are not written (their look is a fact); only words are kept out of the other classes
const floorRows = all.filter((x) => { const o = outOf(x); return !o || /town|catalogue/.test(o); });

// ───────── who moves a row (the chair's word of 11:36 UTC) ─────────
const heldBy = (st, r) => {
  const m = new Set(); const c = (r && r.comp) || '';
  if (/lk-dr|lk-sl|lk-act|ms-form|sharing|lk-share|data-sharing/i.test(c) || (isDossier(st) && /^(Pages|Preview as reader|Exit preview|Share|Update shared page|Edit|Stop Editing|Mark Canon)$/.test((r && r.text) || ''))) m.add('EDIT TABS 7');
  if (/wash|paper|parchment|sg-sheet/.test(c.split(' < ')[0])) m.add('PAPER 5');
  if (/^compendium/.test(st.page) || /cx-/.test(c)) m.add('CURES AFTER 16');
  if (/townEdit|town-|tp-|adding/i.test(c)) m.add('the town editor\'s lanes');
  return [...m].join(', ');
};
// THE WORDS LANE (WORDS NEW 2, closed at 151d80378df4, joins at merge 18): the lines it changed, old to new, and the files
// whose letters it set; a row on such a line is HELD (words lane) with the line's new words, never TAKEN
const WORDS = new Map([
  ['Priority slider', 'Priority'],
  ['No institution matches this search. Clear it to see them all.', 'No institution matches this search. Clear it to see the list.'],
  ['Canon. Names locked', 'Canon: names locked'],
  ['Sign-in failed. Please try again.', 'Sign-in did not complete. Try again.'],
  ['This account has no security question, so it cannot be reset this way. Sign in with an email link instead.', 'This account has no security question, so it cannot be reset this way. Ask for a sign-in link instead.'],
  ['Remember me on this device', 'Stay signed in on this device'],
  ['Your email address is not confirmed yet. Check your inbox for the confirmation link.', 'Your email is not confirmed. Check your inbox for the confirmation link.'],
  ['That email may already have an account. Try signing in, or reset your password.', 'That email may already have an account. Sign in, or reset your password.'],
  ['Enter a new password to continue.', 'Enter a new password.'],
  ['Enter your email address to continue.', 'Enter your email.'],
  ['Sending the reset link failed. Try again.', 'The reset link was not sent. Try again.'],
  ['The sign-in did not complete. Try again.', 'Sign-in did not complete. Try again.'],
]);
const WORDS_FILES = ['src/components/settlements/SampleCard.jsx', 'src/components/settlements/SampleDashboard.jsx', 'src/components/settlements/SaveQuotaMeter.jsx', 'src/components/auth/AuthPanel.jsx'];
let CUR = 'i';
const stateCell = (st, r, h, opts = {}) => {
  if (opts.notAFix) return 'NOT A FIX';
  const t = (r && r.text) || '';
  if (WORDS.has(t)) return `HELD (words lane: "${WORDS.get(t)}")`;
  if (CUR === 'i' && filesFor(r && r.comp).some((f) => WORDS_FILES.includes(f))) return 'HELD (words lane: it sets this line\'s letters)';
  if (h) return `HELD (${h})`;
  if (isDossier(st) && /^(i|ii|iii|iv)$/.test(CUR)) return 'NOT NOW (a settlement\'s page)';
  return CUR === 'i' || CUR === 'v' ? 'TAKEN (FIXES 1)' : 'TAKEN (FIXES 2)';
};


// ───────── the files that print a component, by its class ─────────
const srcFiles = [];
const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (/\.(jsx?|css)$/.test(n) && !/\.test\./.test(n)) srcFiles.push([relative(TREE, p), readFileSync(p, 'utf8')]); } };
walk(join(TREE, 'src'));
const fileCache = new Map();
const filesFor = (comp) => {
  const classes = [...String(comp || '').matchAll(/\.([A-Za-z][\w-]*)/g)].map((m) => m[1]).filter((c) => !/^(oc-m-press|sf-btn|sf-blot|parchment-bg|page-painted|page-bg|scrim-\w+|is-\w+)$/.test(c));
  for (const c of classes) {
    if (fileCache.has(c)) { if (fileCache.get(c).length) return fileCache.get(c); continue; }
    const re = new RegExp(`(^|[^\\w-])${c.replace(/[-]/g, '\\-')}([^\\w-]|$)`);
    const hits = srcFiles.filter(([, t]) => re.test(t)).map(([p]) => p);
    const pick = [...hits.filter((p) => p.endsWith('.jsx')).slice(0, 2), ...hits.filter((p) => p.endsWith('.css')).slice(0, 1)];
    fileCache.set(c, pick);
    if (pick.length) return pick;
  }
  // no class names a file: the nearest data attribute does
  for (const m of String(comp || '').matchAll(/\[(data-[a-z-]+)(?:=([^\]]+))?/g)) {
    if (/^data-(testid|sf-words|blot-hit|blot-set|more-end)$/.test(m[1]) && !m[2]) continue;
    const a = m[2] && !/value not written/.test(m[2]) ? `${m[1]}="${m[2]}"` : m[1];
    if (fileCache.has(a)) { if (fileCache.get(a).length) return fileCache.get(a); continue; }
    const hits = srcFiles.filter(([p, t]) => /\.jsx?$/.test(p) && t.includes(a.split('=')[0]) && (!a.includes('=') || t.includes(a.split('=')[1].replace(/"/g, '')))).map(([p]) => p).sort((x, y) => (y.endsWith('.jsx') ? 1 : 0) - (x.endsWith('.jsx') ? 1 : 0)).slice(0, 2);
    // an attribute named by a constant: the files that use the constant
    if (hits.length && !hits[0].endsWith('.jsx')) {
      const src0 = srcFiles.find(([p]) => p === hits[0])[1];
      const cm = new RegExp(`export const (\\w+) = '${a.split('=')[0]}'`).exec(src0);
      if (cm) { const users = srcFiles.filter(([p, t]) => p.endsWith('.jsx') && t.includes(cm[1])).map(([p]) => p).slice(0, 2); if (users.length) hits.splice(0, hits.length, ...users); }
    }
    fileCache.set(a, hits);
    if (hits.length) return hits;
  }
  return [];
};
const filesCell = (comp) => { const f = filesFor(comp); return f.length ? f.map((p) => `\`${p}\``).join(' ') : '(the component\'s own inline style: its file is found by the component named, before the build)'; };

// ───────── the house inks (the style guide, section 5) ─────────
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return { r: n >> 16, g: (n >> 8) & 255, b: n & 255 }; };
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
const ratio = (a, b) => { const x = lum(hexRgb(a)), y = lum(hexRgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const HOUSE = ['#6b5340', '#4a3b22', '#2c2210', '#1b1408'];
const inkFor = (ground) => { if (!/^#[0-9a-f]{6}$/.test(ground || '')) return null; for (const h of HOUSE) if (ratio(h, ground) >= 4.5) return h; return null; };

const lines = []; const P = (s = '') => lines.push(s);
const counts = {}; const held = {};
const rowOf = (cls, isHeld) => { counts[cls] = (counts[cls] || 0) + 1; if (isHeld) held[cls] = (held[cls] || 0) + 1; return `${cls}-${counts[cls]}`; };

P('# THE TABLE OF FIXES (CENSUS 1)');
P('');
const HEAD = JSON.parse(readFileSync(join(HERE, 'data', 'index.json'), 'utf8')).head;
P(`From the census of the built tip \`${HEAD}\`, read by \`census.mjs\` and written by \`fixes.mjs\` beside this file from \`data/\`. THE CHAIR'S RULING BY CLASS (12:59 UTC on 2026-12-19, with its word of 13:12 on the Account AI lines and of 13:46 on the builders) is written into each row's STATE: TAKEN (by FIXES 1: classes (i) and (v); by FIXES 2: classes (iii) and (iv); a row of (i) or (v) on the same line as a row of (iii) or (iv) goes to FIXES 2 and says so), NOT NOW (a settlement's page: the owner's order spares it from this pass; its rows kept for the owner's later word), HELD (with the builder at work that moves it: EDIT TABS 7, the bookmark and the Sharing form; CURES AFTER 16, the Compendium's page and its Operations switch; PAPER 5, the paper's style files; the town editor's lanes; the words lane, WORDS NEW 2, closed at \`151d80378df4\` and joining at merge 18, with the line's new words), OUT (counted at the foot, never proposed), NOT A FIX. Every row names the census rows it answers (R section and place, \`page@width\`), the rule it breaks, old, new (the smallest change) and the files it touches. Nothing adds a line, a control or a place; where a fix would need one it says so FOR STRIKING. FOR STRIKING, the census's own reading: the chair named a settlement's page NOT NOW for (i), and for (iii) took the site's own pages; the census reads (ii) and (iv) the same way, so their rows on a settlement's page are NOT NOW too.`);
P('');
P('COUNTS PER CLASS: see the foot of this file.');
P('');

// ───────── (i) THE FLOORS ─────────
CUR = 'i';
P('## (i) THE FLOORS (R3): ink or size only, to the floor');
P('');
P('The rule: the strict pass, F 14, and T-49 point 3 (a): a sentence at 14 px or larger, on a page that is read at 16; a small capitals label at 12 or larger; nothing under 12; the quiet ink at 4.5 to 1 or better on its ground. NEW names the size at the floor, and the lightest of the house\'s inks (the style guide, section 5: #6B5340, #4A3B22, #2C2210, #1B1408) that reaches 4.5 to 1 on the ground measured. A settlement\'s page keeps its own scale (T-49 point 3 (a)): its group is listed for the chair\'s word and marked so. ALREADY RULED, listed by name only: the sign-in dialog\'s two tabs, "Sign in" and "Create account" (on auth-modal, register, reset-password, signin, signin-next).');
P('');
const sentence = /^(prose|hint|state line|error|empty state|field placeholder)$/;
const fl = new Map();
for (const { st, r } of floorRows) {
  if (!r.size || r.offscreen || r.region === 'header' || /^(spoken name|hover note|page title)$/.test(r.kind) || (r.text !== undefined && !/[A-Za-z0-9]/.test(r.text))) continue;
  if (st.page === 'pricing' || LEGAL.has(st.page) || st.page === 'landing') continue;
  if (/sign in|create account/i.test(r.text || '') && /^(auth-modal|register|reset-password|signin|signin-next)$/.test(st.page) && r.kind === 'action' && r.contrast != null && r.contrast < 4.5) continue;
  const caps = r.drawn === 'upper' || r.drawn === 'small-caps';
  let size = null; let why = [];
  if (r.size < 11.99) { size = caps ? 12 : (sentence.test(r.kind) ? (st.surface === 'narrow' && r.kind === 'prose' && r.region === 'main' ? 16 : 14) : 12); why.push('under 12'); }
  else if (sentence.test(r.kind) && !caps && r.size < 13.99) { size = st.surface === 'narrow' && r.kind === 'prose' && r.region === 'main' ? 16 : 14; why.push('a sentence under 14'); }
  else if (st.surface === 'narrow' && r.kind === 'prose' && r.region === 'main' && !caps && r.size < 15.99) { size = 16; why.push('a read page\'s prose under 16'); }
  let ink = null;
  if (r.contrast != null && r.ground !== 'image' && r.contrast < 4.5) { ink = inkFor(r.ground) || 'FOR STRIKING: no house ink reaches 4.5 on this ground'; why.push(`contrast ${r.contrast}`); }
  if (!why.length) continue;
  const k = `${isDossier(st) ? 'D' : 'S'}|${r.kind}|${r.comp.split(' < ')[0]}|${Math.round(r.size * 10) / 10}|${r.ink}|${r.ground}|${size}|${ink}`;
  if (!fl.has(k)) fl.set(k, { st, r, size, ink, why: why.join('; '), places: new Set(), n: 0 });
  const e = fl.get(k); e.n += 1; e.places.add(`${st.page}@${st.width}`);
}
for (const side of ['S', 'D']) {
  const list = [...fl.entries()].filter(([k]) => k.startsWith(side)).sort((a, b) => b[1].n - a[1].n);
  P(`### ${side === 'S' ? 'The site\'s own pages' : 'A settlement\'s page (its own scale: for the chair\'s word, not proposed by the rule)'}: ${list.length} rows`);
  P('');
  P('| row | answers (R3, where) | breaks | old (kind, component, size, ink on ground; example) | new | files | state |'); P('|---|---|---|---|---|---|---|');
  for (const [, e] of list) {
    const h = heldBy(e.st, e.r);
    const id = rowOf('i', !!h);
    const ex = WRITTEN.has(e.r.source) ? `"${cell(e.r.text).slice(0, 50)}"` : '(words not written)';
    const nw = [e.size ? `${e.size} px` : '', e.ink ? `ink ${e.ink}${/^#/.test(e.ink) ? ` (${ratio(e.ink, e.r.ground).toFixed(2)} to 1)` : ''}` : ''].filter(Boolean).join('; ');
    P(`| ${id} | ${e.n} el.: ${cell([...e.places].slice(0, 4).join(', '))}${e.places.size > 4 ? ` +${e.places.size - 4}` : ''} | ${e.why} | ${e.r.kind}, \`${cell(e.r.comp.split(' < ')[0]).slice(0, 60)}\`, ${Math.round(e.r.size * 10) / 10} px, ${e.r.ink} on ${e.r.ground}; ${ex} | ${nw} | ${filesCell(e.r.comp)} | ${stateCell(e.st, e.r, h)} |`);
  }
  P('');
}

// ───────── (ii) ONE WORD FOR ONE THING ─────────
CUR = 'ii';
P('## (ii) ONE WORD FOR ONE THING (R1 a and b), by the one list (T-49 point 4)');
P('');
P('Each hit of a word T-49 point 4 puts out, read in its place. Where the word names another thing than the one the list rules (the seat of power is not a Founder\'s chair; the campaign\'s world is not the settlement), the row says NOT THE LIST\'S THING and proposes nothing.');
P('');
P('| row | answers (R1, where) | breaks | old | new | files | state |'); P('|---|---|---|---|---|---|---|');
const TWO = [
  { where: 'edit@1440, saved@1440 (a settlement\'s page, Summary)', rule: 'T-49 point 4 (a): the act is "Forge"; out: "Generation"', old: 'Generation receipt: coherent', nw: 'Forge receipt: coherent', find: 'Generation receipt', held: '' },
  { where: 'guide@1440 and @390 (the Guide, a step naming a control)', rule: 'T-49 point 4 (e): "Canonize" (out: "Mark Canon"); T-49 point 3 (j): the Guide names a control as its page prints it', old: '"Mark Canon" (in the Guide, and on Edit mode\'s control of the bookmark)', nw: '"Canonize", on the control and in the Guide, moved together (the guard of T-49 point 3 (j) holds the two equal)', find: 'Mark Canon', held: 'EDIT TABS 5 (the bookmark\'s actions)' },
  { where: 'draft, edit, reader-party, reader-public (Systems, Power: "The seat", "Could contest the seat")', rule: 'T-49 point 4 (c): out "seat" for a Founder\'s chair', old: 'The seat: / The seat and its contenders / Could contest the seat', nw: 'NOT THE LIST\'S THING: the seat of power of a town, not a Founder\'s chair. No fix.', find: 'The seat and its contenders', held: '' },
  { where: 'compendium-institutions, compendium-magic-and-religion ("seat of government", "settlement seats")', rule: 'T-49 point 4 (c)', old: 'seat of government / settlement seats', nw: 'NOT THE LIST\'S THING: a seat of government and a god\'s seats. No fix.', find: 'seat of government', held: 'CURES AFTER 15' },
  { where: 'draft, edit, saved and every settlement\'s page (the group of tabs "World")', rule: 'T-49 point 4 (b): out "world" where the settlement is meant', old: 'World (a group of tabs: NPCs, Relationships, Daily life, Traditions, History, Rumors)', nw: 'NOT THE LIST\'S THING: names a group of tabs, not the settlement. No fix.', find: 'World', held: 'EDIT TABS 5' },
  { where: 'forge-basic (the field "Magic in the world?")', rule: 'T-49 point 4 (b)', old: 'Magic in the world?', nw: 'NOT THE LIST\'S THING: the campaign\'s world, not the settlement. No fix.', find: 'Magic in the world', held: '' },
  { where: 'compendium, compendium-living-world, guide ("The world", "Living world")', rule: 'T-49 point 4 (b)', old: 'The world / Living world', nw: 'NOT THE LIST\'S THING: the region the settlement lives in, and a Compendium section\'s name. No fix.', find: 'Living world', held: 'CURES AFTER 15' },
  { where: 'about@1440 and @390 ("A canvas to build on and a world to explore"; "A map-first tool ... ")', rule: 'T-49 point 4 (b)', old: 'A canvas to build on and a world to explore', nw: 'NOT THE LIST\'S THING: the campaign\'s world. No fix.', find: 'a world to explore', held: '' },
  { where: 'about@1440 and @390 ("they guarantee none")', rule: 'T-49 point 4 (f): "Guarantee" out as an act on an institution', old: 'The five priorities make an institution more or less likely; they guarantee none.', nw: 'NOT THE LIST\'S THING: a plain verb, not the name of the act "Force". No fix.', find: 'they guarantee none', held: '' },
  { where: 'edit, saved, sharing (the editing page\'s tool "Clear formatting")', rule: 'T-49 point 4 (b): a draft is discarded, never cleared', old: 'Clear formatting', nw: 'NOT THE LIST\'S THING: a tool of the text, not a draft. No fix.', find: 'Clear formatting', held: '' },
];
for (const t of TWO) {
  const found = all.some(({ r }) => (r.text || '').includes(t.find));
  const files = t.find === 'Generation receipt' || t.find === 'Mark Canon' ? srcFiles.filter(([, s]) => s.includes(t.find === 'Mark Canon' ? "'Mark Canon'" : t.find)).map(([p]) => `\`${p}\``).slice(0, 4).join(' ') : '';
  const id = rowOf('ii', !!t.held && !/^NOT/.test(t.nw));
  P(`| ${id} | ${cell(t.where)}${found ? '' : ' (NOT FOUND in this census run)'} | ${cell(t.rule)} | ${cell(t.old)} | ${cell(t.nw)} | ${files} | ${t.find === 'Generation receipt' ? 'NOT NOW (a settlement\'s page)' : t.find === 'Mark Canon' ? 'HELD (EDIT TABS 7: the control is hidden; its Guide step waits with it)' : 'NOT A FIX'} |`);
}
P('');
P('Groups of R1 (b) with more than one word in use and no row above: each is a word in its own place (an act and a heading, a size\'s word and the thing made), read and not proposed. The words of the operation manifest (Compendium, A to Z and Operations) stand under point 4 and are not fixed here.');
P('');

// ───────── (iii) ONE CASE PER KIND ─────────
CUR = 'iii';
P('## (iii) ONE CASE PER KIND (R1 c, R4 a), and every spoken name that does not begin with its printed words');
P('');
P('The rule: T-48 point 2 (a) and T-49 point 3 (c): sentence case on every heading and control; a small capitals label stays a label; a control\'s spoken name is written as its printed word is. NEW is the line in sentence case, the site\'s own names kept in capitals (Forge, Library, Gallery, Realm, Compendium, Chronicle, Surveyor, Wanderer, Cartographer, Founder, the DM, NPC, AI, SettlementForge, Pantheon, Pulse) and a name of the catalogue kept as the catalogue writes it.');
P('');
const NAMES = /^(Forge|Library|Gallery|Realm|Compendium|Chronicle|Surveyor|Wanderer|Cartographer|Founder|Founders|DM|NPC|NPCs|AI|SettlementForge|Pantheon|Pulse|Discord|Google|PDF|PNG|JPEG|WebP|Foundry|VTT|I|A-Z|Z)$/;
const small = /^(a|an|the|and|or|of|to|in|on|at|by|for|with|from|as|is|vs)$/i;
const isTitle = (t) => { const w = t.split(/\s+/).filter((x) => /^[A-Za-z]/.test(x)); const l = t.replace(/[^A-Za-z]/g, ''); return w.length >= 2 && w.every((x, i) => /^[A-Z]/.test(x) || (i > 0 && small.test(x))) && l !== l.toUpperCase() && w.slice(1).some((x) => /^[A-Z]/.test(x) && !NAMES.test(x.replace(/[^A-Za-z-]/g, ''))); };
const toSentence = (t) => { let first = true; return t.replace(/[A-Za-z][A-Za-z'’-]*/g, (w) => { const out = first ? w : (NAMES.test(w) ? w : (w === w.toUpperCase() && w.length > 1 ? w : w.charAt(0).toLowerCase() + w.slice(1))); first = false; return out; }); };
const tc = new Map();
for (const { st, r } of live) {
  if (!/^(heading|action|section link|link|label|field|state line|empty state|error)$/.test(r.kind) || !r.text || r.drawn === 'upper' || r.drawn === 'small-caps' || r.text.length > 80) continue;
  if (!isTitle(r.text)) continue;
  const k = r.text;
  if (!tc.has(k)) tc.set(k, { st, r, places: new Set(), kinds: new Set() });
  tc.get(k).places.add(`${st.page}@${st.width}`); tc.get(k).kinds.add(r.kind);
}
P(`### Title Case in a kind that is sentence case: ${tc.size} lines`);
P('');
P('| row | answers (R4 a, where) | breaks | old | new | files | state |'); P('|---|---|---|---|---|---|---|');
const unglue = (t) => t.replace(/([a-z])([A-Z])/g, '$1 · $2');
for (const [t, e] of [...tc.entries()].sort()) { const h = heldBy(e.st, e.r); P(`| ${rowOf('iii', !!h)} | ${[...e.kinds].join(', ')}: ${cell([...e.places].slice(0, 3).join(', '))}${e.places.size > 3 ? ` +${e.places.size - 3}` : ''} | T-48 2 (a) | ${cell(unglue(t))} | ${cell(toSentence(unglue(t)))} | ${filesCell(e.r.comp)} | ${stateCell(e.st, e.r, h)} |`); }
P('');
const sp = new Map();
for (const { st, r } of live) {
  if (r.kind !== 'spoken name' || !r.of || r.of.startsWith('(') || r.of === 'img' || r.of === 'svg' || r.of === 'screen-reader text' || !/[A-Za-z]/.test(r.of)) continue;
  const printed = r.of.trim(); const spoken = r.text.trim();
  if (spoken.toLowerCase().startsWith(printed.toLowerCase()) && spoken.slice(0, printed.length) === printed) continue;
  const k = `${printed}|${spoken}`;
  if (!sp.has(k)) sp.set(k, { st, r, printed, spoken, places: new Set() });
  sp.get(k).places.add(`${st.page}@${st.width}`);
}
P('### About\'s machinery words (the chair, 12:59 UTC: they join (iii))');
P('');
P('| row | answers (point 4, where) | breaks | old | new | files | state |'); P('|---|---|---|---|---|---|---|');
for (const { st, r } of live.filter(({ st, r }) => st.page === 'about' && st.width === 1440 && /\b(state|engine|seed|server|registry)\b/i.test(r.text || ''))) P(`| ${rowOf('iii', false)} | about@1440 and @390 | the strict pass C 8 | ${cell(r.text)} | FOR STRIKING: the word is the colophon's motto, not the store's; the census proposes no new words | ${filesCell(r.comp)} | NO FIX PROPOSED |`);
P('');
P(`### Spoken names that do not begin with their printed words: ${sp.size} lines`);
P('');
P('NEW begins the spoken name with the printed words, as printed, and keeps what the old name added. Where the old spoken name holds the printed words in another case, the case is the printed one.');
P('');
P('| row | answers (R1 c, where) | breaks | old (printed / spoken) | new spoken name | files | state |'); P('|---|---|---|---|---|---|---|');
for (const [, e] of [...sp.entries()].sort()) {
  const low = e.spoken.toLowerCase(); const pl = e.printed.toLowerCase();
  let nw;
  if (low.startsWith(pl)) nw = e.printed + e.spoken.slice(e.printed.length);
  else if (low.includes(pl)) { const i = low.indexOf(pl); nw = `${e.printed}${(e.spoken.slice(0, i) + e.spoken.slice(i + e.printed.length)).replace(/\s+/g, ' ').replace(/^\s*/, ', ').replace(/, ,/, ',').replace(/\s+$/, '')}`; }
  else nw = `${e.printed}, ${e.spoken.charAt(0).toLowerCase()}${e.spoken.slice(1)} (FOR STRIKING: the two say different things; the chair picks the word)`;
  const h = heldBy(e.st, e.r);
  P(`| ${rowOf('iii', !!h)} | ${cell([...e.places].slice(0, 3).join(', '))}${e.places.size > 3 ? ` +${e.places.size - 3}` : ''} | T-48 2 (a) | ${cell(e.printed)} / ${cell(e.spoken)} | ${cell(nw)} | ${filesCell(e.r.comp)} | ${stateCell(e.st, e.r, h)} |`);
}
P('');

// ───────── (iv) THE MARKS ─────────
CUR = 'iv';
P('## (iv) THE MARKS (R4)');
P('');
const marksTable = (title, rule, test, fix) => {
  const m = new Map();
  for (const { st, r } of live) { if (!r.text || r.kind === 'page title' || !test(r)) continue; if (!m.has(r.text)) m.set(r.text, { st, r, places: new Set() }); m.get(r.text).places.add(`${st.page}@${st.width}`); }
  P(`### ${title}: ${m.size} lines`); P(''); P(rule); P('');
  if (!m.size) return;
  P('| row | answers (R4, where) | old | new | files | state |'); P('|---|---|---|---|---|---|');
  for (const [t, e] of [...m.entries()].sort()) { const nw = fix(t); if (nw === t) continue; const h = heldBy(e.st, e.r); P(`| ${rowOf('iv', !!h)} | ${e.r.kind}: ${cell([...e.places].slice(0, 3).join(', '))}${e.places.size > 3 ? ` +${e.places.size - 3}` : ''} | ${cell(t)} | ${cell(nw)} | ${filesCell(e.r.comp)} | ${stateCell(e.st, e.r, h)} |`); }
  P('');
};
marksTable('A full stop on a label or an action', 'The rule: T-48 point 3 (a) and T-49 point 3: a control names its act; a label is the name of a thing; neither ends in a stop.', (r) => /^(label|action|section link)$/.test(r.kind) && /[^.]\.$/.test(r.text) && !/\b(pop|etc|approx|vs|no|ft|yrs|mi|km|lb|oz|St|Mr|Mrs|Dr)\.$/.test(r.text) && r.text.split(' ').length <= 8, (t) => t.replace(/\.$/, ''));
marksTable('A colon after a label', 'The rule: a label is the name of a thing (T-49 point 3, the strict pass C 8); the colon is the mark that says a label again. FOR STRIKING: where a label stands in a table row beside its value, the colon may be the chair\'s to keep; every such row is listed.', (r) => r.kind === 'label' && /:\s*$/.test(r.text), (t) => t.replace(/\s*:\s*$/, ''));
{
  let three = 0, one = 0; for (const { r } of live) { if (!r.text) continue; if (/\.\.\./.test(r.text)) three += 1; if (/…/.test(r.text)) one += 1; }
  P(`The ellipsis: three dots in ${three} rows, the mark in ${one} rows. ONE FORM, the more common (${one >= three ? 'the mark' : 'three dots'}), FOR STRIKING:`); P('');
  marksTable('The ellipsis in its other form', 'The rule: one form of a mark across the site (T-48 point 2 (a), read for marks).', (r) => (one >= three ? /\.\.\./ : /…/).test(r.text), (t) => (one >= three ? t.replace(/\.\.\./g, '…') : t.replace(/…/g, '...')));
}
{
  let straight = 0, curly = 0; for (const { r } of live) { if (!r.text) continue; if (/["']/.test(r.text)) straight += 1; if (/[‘’“”]/.test(r.text)) curly += 1; }
  const curlyWins = curly >= straight;
  P(`Quotes and apostrophes: straight in ${straight} rows, curly in ${curly} rows. ONE FORM, the more common (${curlyWins ? 'curly' : 'straight'}), FOR STRIKING:`); P('');
  const toCurly = (t) => t.replace(/(^|[\s(\[])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(\[])'/g, '$1‘').replace(/'/g, '’');
  const toStraight = (t) => t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  marksTable('Quotes in the other form', 'The rule: one form of a mark across the site.', (r) => (curlyWins ? /["']/ : /[‘’“”]/).test(r.text), (t) => (curlyWins ? toCurly(t) : toStraight(t)));
}
const UK = [['colour', 'color'], ['favour', 'favor'], ['honour', 'honor'], ['behaviour', 'behavior'], ['neighbour', 'neighbor'], ['centre', 'center'], ['theatre', 'theater'], ['metre', 'meter'], ['organis', 'organiz'], ['realis', 'realiz'], ['recognis', 'recogniz'], ['catalogue', 'catalog'], ['defence', 'defense'], ['offence', 'offense'], ['licence', 'license'], ['grey', 'gray'], ['travelled', 'traveled'], ['travelling', 'traveling'], ['cancelled', 'canceled'], ['labelled', 'labeled'], ['modelled', 'modeled'], ['armour', 'armor'], ['rumour', 'rumor'], ['harbour', 'harbor'], ['programme', 'program'], ['analys', 'analyz'], ['judgement', 'judgment'], ['whilst', 'while'], ['amongst', 'among'], ['favourite', 'favorite'], ['jewellery', 'jewelry'], ['plough', 'plow'], ['sceptic', 'skeptic'], ['draught', 'draft'], ['apologis', 'apologiz'], ['customis', 'customiz'], ['summaris', 'summariz'], ['prioritis', 'prioritiz'], ['categoris', 'categoriz']];
const ukRe = new RegExp(`(${UK.map((x) => x[0]).join('|')})`, 'i');
marksTable('Spellings that are not the American one', 'The rule: T-49 point 4 (h): one spelling in the app\'s own lines, the American one. A settlement\'s own prose keeps its own (it is not here). A section\'s address (`/compendium/neighbours`) is a place, not a word, and does not change.', (r) => ukRe.test(r.text), (t) => { let s = t; for (const [a, b] of UK) s = s.replace(new RegExp(a, 'g'), b).replace(new RegExp(a.charAt(0).toUpperCase() + a.slice(1), 'g'), b.charAt(0).toUpperCase() + b.slice(1)); return s; });

// ───────── (v) CONTROLS DRAWN AS BOXES ─────────
CUR = 'v';
P('## (v) CONTROLS DRAWN AS BOXES (R5 a and b), and words on controls of more than one kind (R1 d)');
P('');
P('The owner\'s rule (Z-14 point 1 and point 3 (f)): no button shows its box; the area that turns black is the area that reacts. NEW: the control drawn by the site\'s own blot (`sf-blot` on the shared Button), its line and its fill taken off; nothing moves. A tab of a settlement\'s page keeps its three-sided box of lines (the style guide, TABS) and is listed NOT A FIX; so is a field (an underline is the field\'s own rule).');
P('');
P('| row | answers (R5, where) | old (component, what it shows; example) | new | files | state |'); P('|---|---|---|---|---|---|');
const bx = new Map();
for (const { st, r } of all) {
  if (!/^(action|section link)$/.test(r.kind) || r.blot || !r.box || r.offscreen || r.region === 'header') continue;
  const comp = r.comp.split(' < ')[0].replace(/\[.*$/, '');
  const shows = [r.box.line && `line ${r.box.line}`, r.box.shadow && 'shadow', r.box.fill && `fill ${r.box.fill}`].filter(Boolean).join(', ');
  const k = `${comp}|${shows}`;
  if (!bx.has(k)) bx.set(k, { st, r, comp, shows, places: new Set(), n: 0, ex: null });
  const e = bx.get(k); e.n += 1; e.places.add(`${st.page}@${st.width}`); if (!e.ex && WRITTEN.has(r.source)) e.ex = r.text;
}
for (const [, e] of [...bx.entries()].sort((a, b) => b[1].n - a[1].n)) {
  const tab = /lk-tabs__group/.test(e.comp); const skip = /skip-link/.test(e.comp);
  const nw = tab ? 'NOT A FIX: a tab\'s three-sided box of lines (the style guide, TABS)' : skip ? 'NOT A FIX: the keyboard\'s skip link, shown on focus alone' : 'drawn as a blot; line and fill off';
  const h = heldBy(e.st, e.r);
  P(`| ${rowOf('v', !!h && !/^NOT/.test(nw))} | ${e.n} el.: ${cell([...e.places].slice(0, 3).join(', '))}${e.places.size > 3 ? ` +${e.places.size - 3}` : ''} | \`${cell(e.comp)}\`, ${e.shows}; "${cell(e.ex || '(words not written)').slice(0, 40)}" | ${nw} | ${filesCell(e.r.comp)} | ${stateCell(e.st, e.r, h, { notAFix: /^NOT/.test(nw) })} |`);
}
P('');
P('### Words on controls of more than one kind (R1 d)');
P('');
P('The rule: T-48 point 3 (a): one word for one thing; a mark with two meanings is never (the style guide, section 10). Each set of words that stands on two kinds of control (an action and a link, an action and a tab) is listed; where both name the same act or place it is NOT A FIX; where they name two things, FOR STRIKING: the chair names which keeps the word (no new word is proposed by the census).');
P('');
P('| row | words | the controls (kind, component, where) | reading | state |'); P('|---|---|---|---|---|');
const bw = new Map();
for (const { st, r } of live) {
  if (!/^(action|section link|link)$/.test(r.kind) || !r.text || r.text.startsWith('(')) continue;
  const comp = r.comp.split(' < ')[0].replace(/\[.*$/, '');
  if (!bw.has(r.text)) bw.set(r.text, new Map());
  const k = `${r.kind}${r.role === 'tab' ? ' (tab)' : ''} ${comp}`; const m = bw.get(r.text);
  if (!m.has(k)) m.set(k, new Set()); m.get(k).add(st.page);
}
for (const [w, m] of [...bw.entries()].sort()) {
  const kinds = new Set([...m.keys()].map((k) => k.split(' ')[0] + (k.includes('(tab)') ? 'tab' : '')));
  if (kinds.size < 2) continue;
  const navWord = /^(Forge|Library|Compendium|Gallery|About|Realm|Pricing|Guide|Roadmap|Terms|Privacy|Refunds|Sign in|Create account|Home)$/.test(w);
  P(`| ${rowOf('v', false)} | ${cell(w)} | ${cell([...m.entries()].map(([k, p]) => `${k}: ${[...p].slice(0, 2).join(', ')}`).join(' / '))} | ${navWord ? 'NOT A FIX: one place, reached by a link and by the phone\'s bar' : 'FOR STRIKING: the chair reads whether the two name one thing'} | ${navWord ? 'NOT A FIX' : 'NO FIX PROPOSED (no new word is the census\'s)'} |`);
}
P('');

// ───────── (vi) PAPER ─────────
P('## (vi) PAPER LAYERS WITH NO MASK AT THE EDGE (R5 c): HELD for PAPER 5\'s contact sheet, no fix proposed');
P('');
P('| row | paper layer (component) | times | where (first five) | state |'); P('|---|---|---|---|---|');
const pp = new Map();
for (const st of states) for (const p of st.papers || []) { if (p.masked) continue; if (!pp.has(p.id)) pp.set(p.id, { n: 0, places: new Set() }); pp.get(p.id).n += 1; pp.get(p.id).places.add(`${st.page}@${st.width}`); }
for (const [id, e] of [...pp.entries()].sort((a, b) => b[1].n - a[1].n)) P(`| ${rowOf('vi', true)} | \`${cell(id)}\` | ${e.n} | ${cell([...e.places].slice(0, 5).join(', '))}${e.places.size > 5 ? ` +${e.places.size - 5}` : ''} | HELD (PAPER 5: its contact sheet) |`);
P('');

// ───────── point 4 ─────────
P('## NAMED TO THE CHAIR, NOT FIXED: the machinery\'s own names printed to a reader (the chair\'s point 4)');
P('');
const opRows = all.filter(({ st, r }) => /^compendium-(a-z|operations)$/.test(st.page) && r.region === 'main' && WRITTEN.has(r.source));
const opCount = (pg) => new Set(opRows.filter(({ st }) => st.page === pg).map(({ r }) => r.text)).size;
P(`WHAT THE LIST IS. The Compendium's Operations section, and its entries in the A to Z, print THE OPERATION MANIFEST: \`OPERATIONS\` in \`src/store/operationRegistry.js\`, the census of every state-changing action of the app's store (159 entries, with 70 more kept apart as exempt), written for the store's own completeness test (\`tests/store/operationRegistry.walker.test.js\`) and for a future AI lane. Each entry's \`label\` and \`description\` are the store action's own names ("Load state from a save" is \`loadState\`, "Clear dossier entitlements" is \`clearDossierEntitlements\`, "Retry campaign changes that failed to sync" is the campaign outbox's retry). WHERE IT COMES FROM: \`scripts/generate-compendium-data.mjs\` reads \`OPERATIONS\` and writes it into \`src/domain/compendium/generated/compendiumData.generated.js\` (its \`operations\` block); \`src/components/compendium/RegistryHubs.jsx\` draws it (filtered by \`lib/underDevelopmentOperations.js\`), and the A to Z lists the same entries. Distinct lines of the app on those two pages in this census: A to Z ${opCount('compendium-a-z')}, Operations ${opCount('compendium-operations')}. They print the store's words for its own actions (entitlements, sync, state, save as a thing, slice names by class), which T-49 point 3 (e) and point 4 put out; the census proposes nothing for them: whether the list stays, goes or is rewritten is the chair's.`);
P('');
{
  const mach = /\b(engine|seed|pool|slot|tier|deterministic|fork|entitlement|sync|outbox|payload|state|cache|token|api|registry|pipeline|simulator|server|slice|telemetry|id)\b/i;
  const m = new Map();
  for (const { st, r } of live) { if (!r.text || !mach.test(r.text) || r.kind === 'page title') continue; const w = r.text.match(mach)[0].toLowerCase(); if (!m.has(w)) m.set(w, new Map()); const pm = m.get(w); pm.set(st.page, (pm.get(st.page) || 0) + 1); }
  P('The chair (12:59 UTC): account-subscription and checkout-success are money pages, OUT; Account AI\'s lines were read by the chair and stand OUT (its word of 13:12); About\'s word joins (iii).'); P('');
  P('Other pages that print a word of the machinery (the strict pass C 8 names them: engine, seed, pool, chance, id, tier, slot, deterministic, fork; with entitlement, sync, state, registry, server, slice, telemetry, token), by word and page, NOT FIXED (point 4):'); P('');
  P('| word | pages (lines) |'); P('|---|---|');
  for (const [w, pm] of [...m.entries()].sort()) P(`| ${w} | ${cell([...pm.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([p, n]) => `${p} (${n})`).join(', '))} |`);
  P('');
}

// ───────── OUT and the counts ─────────
P('## OUT (the chair\'s point 3), counted, never proposed');
P('');
P('| what stands out | rows of the census (once each) |'); P('|---|---|');
for (const [k, n] of [...outCounts.entries()].sort()) P(`| ${k} | ${n} |`);
P('| every line the owner ruled | not told apart by the script beyond the landing; the chair strikes any row above that the owner ruled |');
P('| rows WORDS NEW\'s table already ruled | none overlap: its ruled part S1 (rows 1 to 19, the forging screen\'s lines, ruled at 11:58 UTC) stands on the wait while a settlement is forged, which the census did not reach (R6) |');
P('');
// ───────── one line, two classes: the builder of (iii) or (iv) takes it ─────────
const cellsOf = (l) => l.slice(1, -1).split(/(?<!\\)\|/).map((x) => x.trim());
const lineKey = (t) => String(t || '').replace(/^"|"$/g, '').replace(/\\\|/g, '|').slice(0, 45).toLowerCase();
const words34 = new Map();
for (const l of lines) {
  const m = /^\| (iii|iv)-(\d+) \|/.exec(l); if (!m) continue;
  const c = cellsOf(l); const state = c[c.length - 1]; if (!/^TAKEN/.test(state)) continue;
  const old = m[1] === 'iv' ? c[2] : c[3];
  for (const part of old.split(' / ')) words34.set(`${lineKey(part)}|${c[c.length - 2]}`, `${m[1]}-${m[2]}`);
}
let shared = 0;
for (let i = 0; i < lines.length; i += 1) {
  const m = /^\| (i|v)-(\d+) \|/.exec(lines[i]); if (!m) continue;
  const c = cellsOf(lines[i]); if (!/^TAKEN \(FIXES 1\)$/.test(c[c.length - 1])) continue;
  const ex = (/"([^"]*)"/.exec(c[m[1] === 'i' ? 3 : 2]) || [])[1]; if (!ex) continue;
  const hit = words34.get(`${lineKey(ex)}|${c[c.length - 2]}`);
  if (hit) { lines[i] = lines[i].replace(/\| TAKEN \(FIXES 1\) \|$/, `| TAKEN (FIXES 2: the same line as ${hit}) |`); shared += 1; }
}

// ───────── the counts, read from the rows as written ─────────
const byState = {}; const classes = ['i', 'ii', 'iii', 'iv', 'v', 'vi'];
for (const l of lines) {
  const m = /^\| (i|ii|iii|iv|v|vi)-\d+ \|/.exec(l); if (!m) continue;
  const c = cellsOf(l); const st = c[c.length - 1];
  const k = /^TAKEN \(FIXES 1/.test(st) ? 'TAKEN (FIXES 1)' : /^TAKEN \(FIXES 2/.test(st) ? 'TAKEN (FIXES 2)' : /^HELD/.test(st) ? 'HELD' : /^NOT NOW/.test(st) ? 'NOT NOW' : /^NOT A FIX/.test(st) ? 'NOT A FIX' : /^NO FIX/.test(st) ? 'NO FIX PROPOSED' : /^OUT/.test(st) ? 'OUT' : 'other';
  byState[m[1]] = byState[m[1]] || {}; byState[m[1]][k] = (byState[m[1]][k] || 0) + 1;
}
const STATES = ['TAKEN (FIXES 1)', 'TAKEN (FIXES 2)', 'HELD', 'NOT NOW', 'NOT A FIX', 'NO FIX PROPOSED', 'OUT'];
P('## COUNTS PER CLASS AND STATE');
P('');
P(`Rows of (i) or (v) that stand on the same line as a row of (iii) or (iv), given to the builder of (iii) and (iv): ${shared}.`);
P('');
P(`| class | rows | ${STATES.join(' | ')} |`); P(`|---|---|${STATES.map(() => '---').join('|')}|`);
const tot = {}; let allRows = 0;
for (const c of classes) { const b = byState[c] || {}; const n = Object.values(b).reduce((x, y) => x + y, 0); allRows += n; for (const k of STATES) tot[k] = (tot[k] || 0) + (b[k] || 0); P(`| (${c}) | ${n} | ${STATES.map((k) => b[k] || 0).join(' | ')} |`); }
P(`| all | ${allRows} | ${STATES.map((k) => tot[k]).join(' | ')} |`);
writeFileSync(join(HERE, 'FIXES.md'), lines.join('\n').replace(/\u2014/g, '{U+2014}') + '\n');
console.log(JSON.stringify({ byState, tot, allRows, shared }));
