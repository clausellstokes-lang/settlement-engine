#!/usr/bin/env node
/**
 * fixes.mjs: THE TABLE OF FIXES (CENSUS 2; the chair's word of 02:42 UTC on 2026-12-20, step 3). Reads the census beside it
 * (data/<page>.json) and writes FIXES.md. It PROPOSES by each class's own rule; no file of the product changes; the chair
 * rules each row.
 *
 *   node docs/chair/2026-12-18/twenty-third/census/fixes.mjs --tree <the built tree> [--base c8a56b8eba37]
 *
 * EVERY ROW HAS ONE STATE:
 *   CURED            a row of the old table (the merge 17 table, read from its commit) that the take no longer measures
 *                    (counted by class and by who took it; three per class proved by reading the page's own element)
 *   STILL THERE      a row the old table marks TAKEN that the take still measures (listed first in its class)
 *   PROPOSED         a new row, or an old NOT NOW row, with its fix proposed by its class's own rule
 *   HELD             a row in a file that an open lane has changed (git diff --name-only <base>...origin/<lane>), by name
 *   NOT A FIX / NO FIX PROPOSED / OUT   as before, each with its reason
 *
 * Classes: (i) floors; (ii) one word for one thing; (iii) one case per kind and spoken names; (iv) the marks (N1 British
 * spelling, N2 curly marks: rules.mjs); (v) boxes and words on two kinds of control; (vi) paper with a straight edge;
 * (vii) the look since (N5, N6): blots' outlines, the bookmark's blots, the dark bar, the chosen tab's line, a second
 * search field.
 */
import { execSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { americanIn, hasStraight, toBritish, toCurly } from './rules.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const TREE = resolve(arg('tree', join(HERE, '../../../../..')));
const BASE = arg('base', '2f669b080f53');
const OLD_REF = arg('old', '2d319fe797b4e0ee6cd0c4b9e672cf6c5ea01416');
const REPO = execSync('git rev-parse --show-toplevel', { cwd: HERE }).toString().trim();
const WRITTEN = new Set(['app', 'unsure']);
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, 110);
const cellsOf = (l) => l.slice(1, -1).split(/(?<!\\)\|/).map((x) => x.trim());

// ───────── the census, one row a thing seen (as report.mjs counts) ─────────
const states = [];
for (const f of readdirSync(join(HERE, 'data'))) { if (f === 'index.json') continue; states.push(...JSON.parse(readFileSync(join(HERE, 'data', f), 'utf8')).states); }
const INDEX = JSON.parse(readFileSync(join(HERE, 'data', 'index.json'), 'utf8'));
const all = []; const seen = new Set();
const POP_PAGES = new Set(['palette', 'feedback', 'reader-report', 'account-menu']);
const MADE_ACTIONS = new Set(['Edit', 'Start over', 'Forge again', 'How it was made']);
/** (N7) a pop-up, sheet, drawer or menu but the sign-in's, or the made town's bookmark Actions: its page is tagged `#popup` */
const isPopup = (st, r) => st.page !== 'auth-modal' && (POP_PAGES.has(st.page) || /dialog|paper-pop|sheet|drawer|modal|popover/i.test(r.inDialog || '') || (/^(draft|forge)/.test(st.page) && /lk-dr|lk-act/.test(r.comp) && MADE_ACTIONS.has(r.text || '')));
for (const st0 of states) for (const r of st0.rows) {
  const st = isPopup(st0, r) ? { ...st0, page: `${st0.page}#popup` } : st0;
  const k = `${st.page}@${st.width}|${r.kind}|${r.text ?? `#${r.words}`}|${r.comp}|${r.face}|${r.size}|${r.weight}|${r.ink}|${r.ground}|${r.inDialog || ''}`;
  if (!seen.has(k)) { seen.add(k); all.push({ st, r }); }
}
const isDossier = (st) => st.surface === 'dossier';

// ───────── the open lanes and the files each has changed ─────────
const LANE_LIST = [
  ['FIFTH JOIN (beyond the take)', 'lane/fifth-join-2026-12-13'], ['EDITOR OUT', 'lane/editor-out-2026-12-20'], ['SPELLING', 'lane/fixes-2-2026-12-19'],
  ['TOWN SECOND', 'lane/town-second-2026-12-20'], ['POP-UPS', 'lane/pop-ups-2026-12-20'], ['POWER LAW', 'lane/power-law-2026-12-20'],
  ['INCOME SHARES', 'lane/income-shares-2026-12-20'], ['CURES AFTER', 'lane/cures-after-2026-12-17'], ['NAME FORMS', 'lane/name-forms-build-2026-12-13'],
  ['NAMES 1', 'lane/names-1-2026-12-20'],
];
const LANES = LANE_LIST.flatMap(([name, ref]) => {
  try {
    const files = new Set(execSync(`git diff --name-only ${BASE}...origin/${ref}`, { cwd: REPO, maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }).toString().split('\n').filter(Boolean));
    const tip = execSync(`git rev-parse origin/${ref}`, { cwd: REPO }).toString().trim();
    return [{ name, ref, files, tip }];
  } catch { return []; }
});
const lanesFor = (files) => LANES.filter((l) => files.some((f) => l.files.has(f))).map((l) => l.name);

// ───────── the old table (the merge 17 table, by its commit) ─────────
const OLD = new Map(); // `${cls}|${key}` -> { state, cells, id }
const oldRows = [];
for (const l of execSync(`git show ${OLD_REF}:docs/chair/2026-12-18/twenty-third/census/FIXES.md`, { cwd: REPO, maxBuffer: 1 << 26 }).toString().split('\n')) {
  const m = /^\| (viii|vii|ix|x|iii|ii|iv|vi|v|i)-(\d+) \|/.exec(l); if (!m) continue;
  const c = cellsOf(l); const cls = m[1]; const state = c[c.length - 1];
  if (c.length <= 3) continue; // a proof row of a CURED section, not a row of the table
  let key;
  if (cls === 'i') key = c[3].split('; ')[0];
  else if (cls === 'ii' || cls === 'iii') key = c[3];
  else if (cls === 'iv') key = c[2];
  else if (cls === 'v') key = c.length === 6 ? c[2].split('; "')[0] : c[1];
  else if (cls === 'viii') key = String(c[2]).replace(/^"|"$/g, '');
  else if (cls === 'vii' || cls === 'ix' || cls === 'x') key = `${cls}|${c[1]}|${c[2]}`;
  else key = c[1];
  const row = { cls, key, state, cells: c, id: `${cls}-${m[2]}` };
  OLD.set(`${cls}|${key}`, row); oldRows.push(row);
}
const takenBy = (st) => { const m = /^(?:TAKEN|STILL THERE) \((?:taken by )?(FIXES \d)/.exec(st); return m ? m[1] : null; };

// ───────── OUT ─────────
const LEGAL = new Set(['terms', 'privacy', 'refunds']);
const MONEY = new Set(['pricing', 'account-subscription', 'checkout-success']);
const SIGNIN = new Set(['signin', 'signin-next', 'register', 'reset-password', 'set-new-password', 'verify-email', 'confirm-email', 'auth-modal']);
/** OUT for a row's WORDS (classes ii, iii, iv); a page's look is measured as any page's */
const behindSignin = ({ st, r }) => SIGNIN.has(st.page) && st.page !== 'auth-modal' && r.region === 'main' && /page-wash\[data-wash=home\]|sf-landing|HomeLanding/.test(r.comp);
const wordsOut = ({ st, r }) => {
  if (behindSignin({ st, r })) return 'the landing\'s sample drawn behind the sign-in pages (the landing\'s lines, counted with the landing)';
  if (!WRITTEN.has(r.source)) return r.source === 'catalogue' ? 'the catalogue\'s own entries' : 'the town\'s own words (and lines held as unsure)';
  if (LEGAL.has(st.page)) return 'the legal pages (their words)';
  if (MONEY.has(st.page)) return 'the money pages: the subscription page, the checkout\'s page, the pricing page (their words)';
  if (/consent|telemetry|cookie|do not track/i.test(r.text || '') || st.page === 'account-data') return 'the consent line';
  if (SIGNIN.has(st.page) && /^(error|state line|hint|empty state)$/.test(r.kind)) return 'the words of sign-in messages';
  if (/^account-/.test(st.page) && /^(error|state line|empty state)$/.test(r.kind)) return 'the words of account messages';
  if (st.page === 'account-ai' && /provider key|Paste your key|stored encrypted/i.test(r.text || '')) return 'the Account AI lines (the chair, 13:12 UTC on 2026-12-19: nothing changes)';
  if (st.page === 'landing') return 'the landing\'s lines (the owner ruled the landing\'s strict form, T-49 point 6: NOT NAMED in the 02:42 UTC list, a question to the chair)';
  if (/^compendium-(a-z|operations)$/.test(st.page) && r.region === 'main' && /^(link|action|prose|label|hint)$/.test(r.kind)) return 'the operation manifest\'s lines (hidden by one switch, the chair\'s point 4)';
  if (/^compendium-/.test(st.page) && r.region === 'main' && !(r.kind === 'heading' && (r.level || 9) <= 2) && r.kind !== 'field' && r.kind !== 'page title') return 'the catalogue\'s own entries (the rows that list them on the Compendium\'s section and entry pages)';
  return null;
};
/** OUT for a row's LOOK (floors, boxes, paper): only what is not a page's own look */
const lookOut = ({ st, r }) => {
  if (behindSignin({ st, r })) return 'the landing\'s look behind the sign-in pages';
  if (st.page === 'landing') return 'the landing\'s look (T-49 point 6)';
  if (/^compendium-(a-z|operations)$/.test(st.page) && r.region === 'main' && /^(link|action|prose|label|hint)$/.test(r.kind)) return 'the operation manifest\'s rows';
  if (/^compendium-/.test(st.page) && r.region === 'main' && !(r.kind === 'heading' && (r.level || 9) <= 2) && r.kind !== 'field' && r.kind !== 'page title') return 'the catalogue\'s listing rows';
  return null;
};
// THE CHAIR'S MARK 1 (21:39 UTC): the dark bar is painted #1B1408 (src/components/organic/dossierBar.css, .lk-db: background-color: var(--dark-bar-paint, var(--lk-db-ground))): its text is read on THAT ground, not on the page's paper
const DARK_BAR = '#1b1408';
{ const lumOf = (h) => { const n = parseInt(h.slice(1), 16); const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255); };
  for (const x of all) if (/lk-db(\b|__)|data-dark-bar/.test(x.r.comp) && /^#[0-9a-f]{6}$/.test(x.r.ink || '')) { const a = lumOf(x.r.ink); const b = lumOf(DARK_BAR); x.r = { ...x.r, ground: DARK_BAR, contrast: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100 }; } }
const outCounts = new Map(); const live = []; const lookRows = [];
for (const x of all) { const o = wordsOut(x); if (o) outCounts.set(o, (outCounts.get(o) || 0) + 1); else live.push(x); }
for (const x of all) { if (!lookOut(x)) lookRows.push(x); }

// ───────── the files that print a component ─────────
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
  for (const m of String(comp || '').matchAll(/\[(data-[a-z-]+)(?:=([^\]]+))?/g)) {
    if (/^data-(testid|sf-words|blot-hit|blot-set|more-end)$/.test(m[1]) && !m[2]) continue;
    const a = m[2] && !/value not written/.test(m[2]) ? `${m[1]}="${m[2]}"` : m[1];
    if (fileCache.has(a)) { if (fileCache.get(a).length) return fileCache.get(a); continue; }
    const hits = srcFiles.filter(([p, t]) => /\.jsx?$/.test(p) && t.includes(a.split('=')[0]) && (!a.includes('=') || t.includes(a.split('=')[1].replace(/"/g, '')))).map(([p]) => p).sort((x, y) => (y.endsWith('.jsx') ? 1 : 0) - (x.endsWith('.jsx') ? 1 : 0)).slice(0, 2);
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
/** the files that PRINT a line: the files holding the line as a literal (quoted, or between tags), the print steps first;
 *  a line built from data (a variable) names no file here and falls back to the component's own class */
const printFiles = (t) => {
  const raw = String(t || '').replace(/\\\|/g, '|'); const noColon = raw.replace(/\s*:\s*$/, '');
  const probes = [...new Set([raw, noColon].filter((x) => x.length >= 3))];
  const hit = (re) => srcFiles.filter(([p, s]) => /\.jsx?$/.test(p) && re.test(s)).map(([p]) => p);
  for (const pr of probes) {
    const esc = pr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(['"\`]${esc}['"\`])|(>\\s*${esc}\\s*<)|(\\n\\s*${esc}\\s*\\n)`);
    const h = hit(re);
    if (h.length) return [...h.filter((p) => /\.jsx$/.test(p) && /components/.test(p)), ...h.filter((p) => !/\.jsx$/.test(p) || !/components/.test(p))].slice(0, 3);
  }
  return [];
};

// ───────── the house inks (the style guide, section 5) ─────────
const hexRgb = (h) => { const n = parseInt(h.slice(1), 16); return { r: n >> 16, g: (n >> 8) & 255, b: n & 255 }; };
const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
const ratio = (a, b) => { const x = lum(hexRgb(a)), y = lum(hexRgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const HOUSE = ['#6b5340', '#4a3b22', '#2c2210', '#1b1408'];
const inkFor = (ground) => { if (!/^#[0-9a-f]{6}$/.test(ground || '')) return null; for (const h of HOUSE) if (ratio(h, ground) >= 4.5) return h; return null; };

// ───────── the rows ─────────
const ROWS = [];
const SECTIONS = []; // { id, cls, title, intro: [], cols: [] , showFiles }
const sec = (cls, id, title, intro, cols) => { const s = { cls, id, title, intro, cols }; SECTIONS.push(s); return s; };
const filesCell = (files) => (files.length ? files.map((p) => `\`${p}\``).join(' ') : '(the component\'s own inline style: its file is found by the component named, before the build)');
const phoneAlone = (places) => places.size > 0 && [...places].every((p) => /@390$/.test(p));
const placesCell = (places) => `${cell([...places].slice(0, 4).join(', '))}${places.size > 4 ? ` +${places.size - 4}` : ''}`;

function addRow(s, o) {
  // o: { key, cells (the middle cells), files, places:Set, fixed ('NOT A FIX'|'NO FIX PROPOSED'|string), n, extraLanes, dossier, noteNew }
  const old = OLD.get(`${s.cls}|${o.key}`);
  const files = o.files || [];
  const popOnly = o.places && o.places.size > 0 && [...o.places].every((p) => p.includes('#popup'));
  const lanes = [...new Set([...(o.extraLanes || []), ...(popOnly ? ['POP-UPS'] : []), ...lanesFor(files)])];
  const ruled = ruling(s.cls, o.key, o);
  if (ruled) { o.fixed = ruled.fixed === undefined ? o.fixed : ruled.fixed; if (ruled.cells) o.cells = ruled.cells(o.cells); }
  const who = old ? takenBy(old.state) : null;
  const phone = o.places ? phoneAlone(o.places) : false;
  let state;
  if (o.fixed && /^(NOT A FIX|OUT)/.test(o.fixed)) state = o.fixed;
  else if (o.fixed && /^NO FIX PROPOSED/.test(o.fixed)) state = o.fixed;
  else if (o.fixed && /^HELD/.test(o.fixed)) state = o.fixed;
  else if (who) state = `STILL THERE (taken by ${who}${lanes.length ? `; the file is also changed on ${lanes.join(', ')}` : ''})`;
  else if (lanes.length) state = `HELD (${lanes.join(', ')})`;
  else state = old && /^NOT NOW/.test(old.state) ? 'PROPOSED (again: the old table marked it NOT NOW)' : 'PROPOSED';
  if (phone && /^(PROPOSED|STILL|HELD)/.test(state)) state += ' [PHONE\'S ALONE: the fix touches the phone\'s width alone]';
  const row = { cls: s.cls, sec: s.id, key: o.key, cells: o.cells, files, places: o.places || new Set(), n: o.n || 1, state, old, dossier: !!o.dossier };
  ROWS.push(row);
  return row;
}

// ───────── THE TWENTY-FOURTH CHAIR'S RULINGS OF 2026-12-20 on the rows with no fix proposed (its message after the push 965b3c18) ─────────
const RULE = "the twenty-fourth chair's ruling of 2026-12-20"; const RULE2 = "the chair's mark of 21:39 UTC";
function ruling(cls, key, o) {
  if (cls === 'ii' && /Mark Canon/.test(key)) return { fixed: `NO FIX PROPOSED (as ruled on 2026-12-19, kept by ${RULE}: the control is hidden, its Guide step waits)` };
  if (cls === 'iii') {
    if (/^State, never fate/.test(key)) return { fixed: `NOT A FIX (${RULE}: a motto is not a label of the pass)` };
    if (/^(Aa|A) \/ (Lora|Nunito|Body|Large|Small)/.test(key)) return { fixed: `NOT A FIX (${RULE}: a specimen is drawn, not said)` };
    if (/^(Gallery title Left blank|Go to a page, a settlement or an NPC|Random name \/ Name|Vulnerable \?)/.test(key)) return { fixed: `NOT A FIX (${RULE}: a hint, a placeholder or a question mark beside a spoken name that begins with the label's own words)` };
    if (/^Like \/ Sign in to like/.test(key)) return { fixed: null, cells: (c) => [c[0], `${c[1]} (${RULE2}: REWRITTEN as one whole label)`, c[2], 'Like, sign in to like (0 likes)', c[4]] };
    if (/^Forge \/ Back to Forge/.test(key)) return { fixed: null, cells: (c) => [c[0], `${c[1]} (${RULE2}: REWRITTEN as one whole label)`, c[2], 'Forge, back to Forge', c[4]] };
    if (/^Contested \/ Coup risk/.test(key)) return { fixed: null, cells: (c) => [c[0], `${c[1]} (${RULE2}: REWRITTEN as one whole label)`, c[2], 'Contested, coup risk', c[4]] };
    if (/^No cap \//.test(key)) return { fixed: `OUT (the Account AI lines, ruled at 13:12 UTC on 2026-12-19, kept by ${RULE})` };
    if (/^Plan & credits/.test(key)) return { fixed: `NOT A FIX (${RULE}: and a held word: untouched)` };
    if (/^Search services/.test(key)) return { fixed: `NOT A FIX (${RULE}: the field leaves the page by the owner's order of 2026-12-20, one search bar in the dossier)` };
    if (/^Temple \/ Go to /.test(key)) return { fixed: null, cells: (c) => [c[0], `${c[1]} (${RULE}: A FIX)`, c[2], 'Go to Temple (the spoken name is built from the printed name: "Go to" and then the words the link prints)', c[4]] };
  }
  if (cls === 'v' && o.wordsRow) return { fixed: `NOT A FIX (${RULE}: one thing reached by two roads, or a filter named after what it filters)` };
  return null;
}
const rank = (st) => (/^STILL THERE/.test(st) ? 0 : /^PROPOSED/.test(st) ? 1 : /^HELD/.test(st) ? 2 : /^NO FIX/.test(st) ? 3 : 4);

// ───────── (i) THE FLOORS ─────────
const SI = sec('i', 'i-site', 'The site\'s own pages', ['The rule: the strict pass, F 14, and T-49 point 3 (a): a sentence at 14 px or larger, on a page that is read at 16; a small capitals label at 12 or larger; nothing under 12; the quiet ink at 4.5 to 1 or better on its ground. NEW names the size at the floor, and the lightest of the house\'s inks (#6B5340, #4A3B22, #2C2210, #1B1408) that reaches 4.5 to 1 on the ground measured. The money pages and the legal pages are measured as any page is: their look is in, their words are out.'], ['row', 'answers (R3, where)', 'breaks', 'old (kind, component, size, ink on ground; example)', 'new', 'files', 'state']);
const SD = sec('i', 'i-dossier', 'A settlement\'s page (N3: in, for the app\'s own words; the rule above applied; the page keeps its own rows\' scale where the chair rules it so)', [], SI.cols);
const sentence = /^(prose|hint|state line|error|empty state|field placeholder)$/;
const fl = new Map();
for (const { st, r } of lookRows) {
  if (!r.size || r.offscreen || r.region === 'header' || /^(spoken name|hover note|page title)$/.test(r.kind) || (r.text !== undefined && !/[A-Za-z0-9]/.test(r.text))) continue;
  if (/sign in|create account/i.test(r.text || '') && /^(auth-modal|register|reset-password|signin|signin-next)$/.test(st.page) && r.kind === 'action' && r.contrast != null && r.contrast < 4.5) continue;
  const caps = r.drawn === 'upper' || r.drawn === 'small-caps';
  let size = null; const why = [];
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
for (const [k, e] of fl) {
  const s = k.startsWith('D') ? SD : SI;
  const key = `${e.r.kind}, \`${cell(e.r.comp.split(' < ')[0]).slice(0, 60)}\`, ${Math.round(e.r.size * 10) / 10} px, ${e.r.ink} on ${e.r.ground}`;
  const ex = WRITTEN.has(e.r.source) ? `"${cell(e.r.text).slice(0, 50)}"` : '(words not written)';
  const nw = [e.size ? `${e.size} px` : '', e.ink ? `ink ${e.ink}${/^#/.test(e.ink) ? ` (${ratio(e.ink, e.r.ground).toFixed(2)} to 1)` : ''}` : ''].filter(Boolean).join('; ');
  const files = filesFor(e.r.comp);
  addRow(s, { key, files, places: e.places, n: e.n, dossier: isDossier(e.st), fixed: [...e.places].every((p) => /^map@/.test(p)) ? "HELD (the chair's mark: the map's loading screen; measure the true ground first)" : undefined, cells: [`${e.n} el.: ${placesCell(e.places)}`, e.why, `${key}; ${ex}`, nw, filesCell(files)] });
}

// ───────── (ii) ONE WORD FOR ONE THING ─────────
const S2 = sec('ii', 'ii', 'One word for one thing (R1 a and b), by the one list (T-49 point 4)', ['Each hit of a word T-49 point 4 puts out, read in its place. Where the word names another thing than the one the list rules (the seat of power is not a Founder\'s chair; the campaign\'s world is not the settlement), the row says NOT THE LIST\'S THING and proposes nothing.'], ['row', 'answers (R1, where)', 'breaks', 'old', 'new', 'files', 'state']);
const TWO = [
  { where: 'edit@1440, saved@1440 (a settlement\'s page, Summary)', rule: 'T-49 point 4 (a): the act is "Forge"; out: "Generation"', old: 'Generation receipt: coherent', nw: 'Forge receipt: coherent', find: 'Generation receipt', fixed: null },
  { where: 'guide@1440 and @390 (the Guide, a step naming a control)', rule: 'T-49 point 4 (e): "Canonize" (out: "Mark Canon"); T-49 point 3 (j)', old: '"Mark Canon" (in the Guide, and on Edit mode\'s control of the bookmark)', nw: '"Canonize", on the control and in the Guide, moved together', find: 'Mark Canon', fixed: 'NO FIX PROPOSED (the chair\'s ruling of 12:59 UTC on 2026-12-19: the control is hidden and its Guide step waits with it)' },
  { where: 'draft, edit, reader-party, reader-public (Systems, Power: "The seat", "Could contest the seat")', rule: 'T-49 point 4 (c)', old: 'The seat: / The seat and its contenders / Could contest the seat', nw: 'NOT THE LIST\'S THING: the seat of power of a town, not a Founder\'s chair. No fix.', find: 'The seat and its contenders', fixed: 'NOT A FIX' },
  { where: 'compendium-institutions, compendium-magic-and-religion ("seat of government", "settlement seats")', rule: 'T-49 point 4 (c)', old: 'seat of government / settlement seats', nw: 'NOT THE LIST\'S THING: a seat of government and a god\'s seats. No fix.', find: 'seat of government', fixed: 'NOT A FIX' },
  { where: 'every settlement\'s page (the group of tabs "World")', rule: 'T-49 point 4 (b)', old: 'World (a group of tabs)', nw: 'NOT THE LIST\'S THING: names a group of tabs, not the settlement. No fix.', find: 'World', fixed: 'NOT A FIX' },
  { where: 'forge-basic (the field "Magic in the world?")', rule: 'T-49 point 4 (b)', old: 'Magic in the world?', nw: 'NOT THE LIST\'S THING: the campaign\'s world. No fix.', find: 'Magic in the world', fixed: 'NOT A FIX' },
  { where: 'compendium, compendium-living-world, guide ("The world", "Living world")', rule: 'T-49 point 4 (b)', old: 'The world / Living world', nw: 'NOT THE LIST\'S THING: the region the settlement lives in, and a Compendium section\'s name. No fix.', find: 'Living world', fixed: 'NOT A FIX' },
  { where: 'about@1440 and @390 ("A canvas to build on and a world to explore")', rule: 'T-49 point 4 (b)', old: 'A canvas to build on and a world to explore', nw: 'NOT THE LIST\'S THING: the campaign\'s world. No fix.', find: 'a world to explore', fixed: 'NOT A FIX' },
  { where: 'about@1440 and @390 ("they guarantee none")', rule: 'T-49 point 4 (f)', old: 'The five priorities make an institution more or less likely; they guarantee none.', nw: 'NOT THE LIST\'S THING: a plain verb. No fix.', find: 'they guarantee none', fixed: 'NOT A FIX' },
  { where: 'edit, saved, sharing (the editing page\'s tool "Clear formatting")', rule: 'T-49 point 4 (b)', old: 'Clear formatting', nw: 'NOT THE LIST\'S THING: a tool of the text, not a draft. No fix.', find: 'Clear formatting', fixed: 'NOT A FIX' },
];
for (const t of TWO) {
  const hits = all.filter(({ r }) => (r.text || '').includes(t.find));
  const files = t.find === 'Generation receipt' || t.find === 'Mark Canon' ? srcFiles.filter(([, s]) => s.includes(t.find === 'Mark Canon' ? '\'Mark Canon\'' : t.find)).map(([p]) => p).slice(0, 4) : [];
  const places = new Set(hits.map(({ st }) => `${st.page}@${st.width}`));
  // the row stays a row of the table whether the take still finds the word; where it does not, the row says so
  const key = cell(t.old);
  if (t.fixed === null && !hits.length) continue; // a line that is gone from the take is CURED (the cure list below reads the old row)
  addRow(S2, { key, files, places, dossier: true, fixed: t.fixed, cells: [`${cell(t.where)}${hits.length ? '' : ' (NOT FOUND in this take)'}`, cell(t.rule), cell(t.old), cell(t.nw), filesCell(files)] });
}

// ───────── (iii) ONE CASE PER KIND ─────────
const NAMES = /^(Forge|Library|Gallery|Realm|Compendium|Chronicle|Surveyor|Wanderer|Cartographer|Founder|Founders|DM|NPC|NPCs|AI|SettlementForge|Pantheon|Pulse|Discord|Google|PDF|PNG|JPEG|WebP|Foundry|VTT|I|A-Z|Z)$/;
const small = /^(a|an|the|and|or|of|to|in|on|at|by|for|with|from|as|is|vs)$/i;
const isTitle = (t) => { const w = t.split(/\s+/).filter((x) => /^[A-Za-z]/.test(x)); const l = t.replace(/[^A-Za-z]/g, ''); return w.length >= 2 && w.every((x, i) => /^[A-Z]/.test(x) || (i > 0 && small.test(x))) && l !== l.toUpperCase() && w.slice(1).some((x) => /^[A-Z]/.test(x) && !NAMES.test(x.replace(/[^A-Za-z-]/g, ''))); };
const toSentence = (t) => { let first = true; return t.replace(/[A-Za-z][A-Za-z'’-]*/g, (w) => { const out = first ? w : (NAMES.test(w) ? w : (w === w.toUpperCase() && w.length > 1 ? w : w.charAt(0).toLowerCase() + w.slice(1))); first = false; return out; }); };
const unglue = (t) => t.replace(/([a-z])([A-Z])/g, '$1 · $2');
const S3a = sec('iii', 'iii-title', 'Title Case in a kind that is sentence case', ['The rule: T-48 point 2 (a) and T-49 point 3 (c): sentence case on every heading and control; a small capitals label stays a label. NEW is the line in sentence case, the site\'s own names kept in capitals (Forge, Library, Gallery, Realm, Compendium, Chronicle, Surveyor, Wanderer, Cartographer, Founder, the DM, NPC, AI, SettlementForge, Pantheon, Pulse) and a name of the catalogue kept as the catalogue writes it.'], ['row', 'answers (R4 a, where)', 'breaks', 'old', 'new', 'files', 'state']);
const tc = new Map();
for (const { st, r } of live) {
  if (!/^(heading|action|section link|link|label|field|state line|empty state|error)$/.test(r.kind) || !r.text || r.drawn === 'upper' || r.drawn === 'small-caps' || r.text.length > 80) continue;
  if (!isTitle(r.text)) continue;
  if (/^The (First Hundred|Founders.? (Covenant|Hall))$/.test(r.text)) continue; // the chair's mark 7: names keep their capitals
  if (!tc.has(r.text)) tc.set(r.text, { st, r, places: new Set(), kinds: new Set() });
  tc.get(r.text).places.add(`${st.page}@${st.width}`); tc.get(r.text).kinds.add(r.kind);
}
for (const [t, e] of [...tc.entries()].sort()) {
  const files = filesFor(e.r.comp);
  addRow(S3a, { key: cell(unglue(t)), files, places: e.places, dossier: isDossier(e.st), cells: [`${[...e.kinds].join(', ')}: ${placesCell(e.places)}`, 'T-48 2 (a)', cell(unglue(t)), cell(toSentence(unglue(t))), filesCell(files)] });
}
const S3b = sec('iii', 'iii-machinery', 'About\'s machinery words (the chair, 12:59 UTC on 2026-12-19: they join (iii))', [], ['row', 'answers (point 4, where)', 'breaks', 'old', 'new', 'files', 'state']);
for (const { st, r } of live.filter(({ st, r }) => st.page === 'about' && st.width === 1440 && /\b(state|engine|seed|server|registry)\b/i.test(r.text || ''))) {
  const files = filesFor(r.comp);
  addRow(S3b, { key: cell(r.text), files, places: new Set(['about@1440']), fixed: 'NO FIX PROPOSED (the word is the colophon\'s motto, not the store\'s: is it a word of the pass? the chair rules)', cells: ['about@1440 and @390', 'the strict pass C 8', cell(r.text), 'no new words are the census\'s', filesCell(files)] });
}
const S3c = sec('iii', 'iii-spoken', 'Spoken names that do not begin with their printed words', ['NEW begins the spoken name with the printed words, as printed, and keeps what the old name added. Where the old spoken name holds the printed words in another case, the case is the printed one.'], ['row', 'answers (R1 c, where)', 'breaks', 'old (printed / spoken)', 'new spoken name', 'files', 'state']);
const sp = new Map();
for (const { st, r } of live) {
  if (r.kind !== 'spoken name' || !r.of || r.of.startsWith('(') || r.of === 'img' || r.of === 'svg' || r.of === 'screen-reader text' || !/[A-Za-z]/.test(r.of)) continue;
  const printed = r.of.trim(); const spoken = r.text.trim();
  if (spoken.toLowerCase().startsWith(printed.toLowerCase()) && spoken.slice(0, printed.length) === printed) continue;
  const k = `${printed}|${spoken}`;
  if (!sp.has(k)) sp.set(k, { st, r, printed, spoken, places: new Set() });
  sp.get(k).places.add(`${st.page}@${st.width}`);
}
for (const [, e] of [...sp.entries()].sort()) {
  const low = e.spoken.toLowerCase(); const pl = e.printed.toLowerCase();
  let nw;
  if (low.startsWith(pl)) nw = e.printed + e.spoken.slice(e.printed.length);
  else if (low.includes(pl)) { const i = low.indexOf(pl); nw = `${e.printed}${(e.spoken.slice(0, i) + e.spoken.slice(i + e.printed.length)).replace(/\s+/g, ' ').replace(/^\s*/, ', ').replace(/, ,/, ',').replace(/\s+$/, '')}`; }
  else if (/^Go to /.test(e.spoken)) nw = `Go to ${e.printed}`;
  else nw = null;
  const files = filesFor(e.r.comp);
  addRow(S3c, { key: `${cell(e.printed)} / ${cell(e.spoken)}`, files, places: e.places, dossier: isDossier(e.st), fixed: e.spoken.toLowerCase() === `go to ${e.printed.toLowerCase()}` ? `NOT A FIX (${RULE}: the spoken name is "Go to" and then the words the link prints)` : nw === null || e.printed.replace(/[^A-Za-z]/g, '').length < 3 ? 'NO FIX PROPOSED (the printed words and the spoken name say different things: which keeps the word? the chair rules)' : null, cells: [placesCell(e.places), 'T-48 2 (a)', `${cell(e.printed)} / ${cell(e.spoken)}`, nw === null ? '(none by the rule)' : cell(nw), filesCell(files)] });
}

// ───────── (iv) THE MARKS ─────────
const marks = (id, title, intro, test, fix, extra) => {
  const s = sec('iv', id, title, intro, ['row', 'answers (R4, where)', 'old', 'new', 'files', 'state']);
  const m = new Map();
  for (const { st, r } of live) { if (!r.text || !test(r)) continue; if (!m.has(r.text)) m.set(r.text, { st, r, places: new Set() }); m.get(r.text).places.add(`${st.page}@${st.width}`); }
  for (const [t, e] of [...m.entries()].sort()) {
    const nw = fix(t); if (nw === t) continue;
    const files = printFiles(t).length ? printFiles(t) : filesFor(e.r.comp);
    addRow(s, { key: cell(t), files, places: e.places, dossier: isDossier(e.st), cells: [`${e.r.kind}: ${placesCell(e.places)}`, cell(t), cell(nw) + (extra || ''), filesCell(files)] });
  }
};
marks('iv-stop', 'A full stop on a label or an action', ['The rule: T-48 point 3 (a) and T-49 point 3: a control names its act; a label is the name of a thing; neither ends in a stop.'], (r) => /^(label|action|section link)$/.test(r.kind) && /[^.]\.$/.test(r.text) && !/\b(pop|etc|approx|vs|no|ft|yrs|mi|km|lb|oz|St|Mr|Mrs|Dr)\.$/.test(r.text) && r.text.split(' ').length <= 8, (t) => t.replace(/\.$/, ''));
marks('iv-colon', 'A colon after a label', ['The rule: a label is the name of a thing (T-49 point 3, the strict pass C 8); the colon is the mark that says a label again. FOR STRIKING: where a label stands in a table row beside its value, the colon may be the chair\'s to keep; every such row is listed.'], (r) => r.kind === 'label' && /:\s*$/.test(r.text), (t) => t.replace(/\s*:\s*$/, ''));
{
  let three = 0, one = 0; for (const { r } of live) { if (!r.text) continue; if (/\.\.\./.test(r.text)) three += 1; if (/…/.test(r.text)) one += 1; }
  marks('iv-ellipsis', 'The ellipsis in its other form', [`The ellipsis: three dots in ${three} rows, the mark in ${one} rows. ONE FORM, the more common (${one >= three ? 'the mark' : 'three dots'}), FOR STRIKING.`], (r) => (one >= three ? /\.\.\./ : /…/).test(r.text), (t) => (one >= three ? t.replace(/\.\.\./g, '…') : t.replace(/…/g, '...')));
}
{
  let straight = 0, curly = 0; for (const { r } of live) { if (!r.text) continue; if (hasStraight(r.text)) straight += 1; if (/[‘’“”]/.test(r.text)) curly += 1; }
  marks('iv-quotes', 'A straight quote or apostrophe in a line a person reads (N2)', [`THE RULE (N2, the twenty-third chair's Z-28 point 2): the marks of writing take the curly form, and a straight quote or apostrophe in a line a person reads is a row. In the take: straight in ${straight} rows, curly in ${curly} rows (the form that stands). A spoken name and a hover note are lines a person hears or reads: they are in. A key, a selector or a value the code compares is not a printed line and is not here.`], (r) => hasStraight(r.text), toCurly);
}
marks('iv-spelling', 'An American spelling printed (N1)', ['THE RULE (N1, the owner\'s word of 2026-12-19, turning over R4\'s spelling rule): one spelling, the British one, for every word a person reads, the -ize forms kept. A STORED word (a key, a saved town\'s own word, a string compared or matched) is never a row: only its print is, and the fix is at the PRINT STEP (a map from the stored word to the printed one, as SPELLING 2 built `printedGroupingOf` for "Defense"), never in the stored word. SPELLING 3 is seated on this class at `lane/fixes-2-2026-12-19`: a row whose file that lane has changed is HELD.'], (r) => americanIn(r.text).length > 0, toBritish, ' (at the print step; the stored word stays letter for letter)');

{ // THE CHAIR'S ADD (21:39 UTC): the map's "Exit customization" becomes "Exit customisation" (British spelling)
  const hit = live.find(({ r }) => /^Exit [Cc]ustomi[sz]ation$/.test(r.text || ''));
  const sx = SECTIONS.find((x) => x.id === 'iv-spelling');
  if (hit && /ustomization/i.test(hit.r.text)) addRow(sx, { key: cell(hit.r.text), files: printFiles(hit.r.text), places: new Set([`${hit.st.page}@${hit.st.width}`]), cells: [`${hit.r.kind}: ${hit.st.page}@${hit.st.width}`, cell(hit.r.text), `Exit customisation (${RULE2}: ADDED, British spelling)`, filesCell(printFiles(hit.r.text))] });
}

// ───────── (v) CONTROLS DRAWN AS BOXES ─────────
const SV = sec('v', 'v-boxes', 'Controls drawn as boxes (R5 a and b)', ['The owner\'s rule (Z-14 point 1 and point 3 (f)): no button shows its box; the area that turns black is the area that reacts. NEW: the control drawn by the site\'s own blot (`sf-blot` on the shared Button), its line and its fill taken off; nothing moves. A tab of a settlement\'s page keeps its three-sided box of lines (the style guide, TABS) and is listed NOT A FIX; so is a field (an underline is the field\'s own rule). THE SIGN-IN POP-UP IS THE ONE PLACE ALLOWED TO BE GEOMETRIC, with boxes and regular buttons by the owner\'s word (N5, Z-34): its boxes are NOT A FIX.'], ['row', 'answers (R5, where)', 'old (component, what it shows; example)', 'new', 'files', 'state']);
const bx = new Map();
for (const { st, r } of lookRows) {
  if (!/^(action|section link)$/.test(r.kind) || r.blot || !r.box || r.offscreen || r.region === 'header') continue;
  const comp = r.comp.split(' < ')[0].replace(/\[.*$/, '');
  const shows = [r.box.line && `line ${r.box.line}`, r.box.shadow && 'shadow', r.box.fill && `fill ${r.box.fill}`].filter(Boolean).join(', ');
  const popup = st.page === 'auth-modal';
  const k = `${comp}|${shows}|${popup ? 'popup' : ''}`;
  if (!bx.has(k)) bx.set(k, { st, r, comp, shows, popup, places: new Set(), n: 0, ex: null });
  const e = bx.get(k); e.n += 1; e.places.add(`${st.page}@${st.width}`); if (!e.ex && WRITTEN.has(r.source) && !wordsOut({ st, r })) e.ex = r.text;
}
for (const [, e] of [...bx.entries()].sort((a, b) => b[1].n - a[1].n)) {
  const tab = /lk-tabs__group/.test(e.comp); const skip = /skip-link/.test(e.comp);
  const authFiles = filesFor(e.r.comp).some((p) => /components\/auth\/|AuthModal|signinSheet/.test(p));
  const fixed = tab ? 'NOT A FIX' : skip ? 'NOT A FIX' : e.popup ? 'NOT A FIX' : authFiles ? "NOT A FIX (the chair's mark: the sign-in keeps its boxes and regular buttons by the owner's ruling)" : null;
  const nw = tab ? 'NOT A FIX: a tab\'s three-sided box of lines (the style guide, TABS)' : skip ? 'NOT A FIX: the keyboard\'s skip link, shown on focus alone' : e.popup ? 'NOT A FIX: the sign-in pop-up is the one place allowed to be geometric (N5, Z-34)' : 'drawn as a blot; line and fill off';
  const files = filesFor(e.r.comp);
  addRow(SV, { key: `\`${cell(e.comp)}\`, ${e.shows}`, files, places: e.places, n: e.n, dossier: isDossier(e.st), fixed, cells: [`${e.n} el.: ${placesCell(e.places)}`, `\`${cell(e.comp)}\`, ${e.shows}; "${cell(e.ex || '(words not written)').slice(0, 40)}"`, nw, filesCell(files)] });
}
const SW = sec('v', 'v-words', 'Words on controls of more than one kind (R1 d)', ['The rule: T-48 point 3 (a): one word for one thing; a mark with two meanings is never (the style guide, section 10). Each set of words that stands on two kinds of control (an action and a link, an action and a tab) is listed; where both name the same act or place it is NOT A FIX; where they name two things, NO FIX PROPOSED: the chair names which keeps the word.'], ['row', 'words', 'the controls (kind, component, where)', 'reading', 'state']);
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
  const places = new Set([...m.values()].flatMap((p) => [...p].map((x) => `${x}@1440`)));
  addRow(SW, { key: cell(w), files: [], places, wordsRow: true, fixed: navWord ? 'NOT A FIX' : 'NO FIX PROPOSED (the chair reads whether the two name one thing)', cells: [cell(w), cell([...m.entries()].map(([k, p]) => `${k}: ${[...p].slice(0, 2).join(', ')}`).join(' / ')), navWord ? 'NOT A FIX: one place, reached by a link and by the phone\'s bar' : 'FOR STRIKING: the chair reads whether the two name one thing'] });
}

// ───────── (vi) PAPER ─────────
const SP = sec('vi', 'vi', 'Paper layers with no mask at the edge (R5 c): no paper has a straight edge (N5, Z-14)', ['A layer whose edge wears no mask. PAPER 8 is seated on the edges (`lane/paper-2026-12-19`): a layer whose file it has changed is HELD. The fix by the class\'s rule: the layer takes the paper\'s own edge.'], ['row', 'paper layer (component)', 'times', 'where (first five)', 'files', 'state']);
const pp = new Map();
for (const st of states) for (const p of st.papers || []) { if (p.masked) continue; if (!pp.has(p.id)) pp.set(p.id, { n: 0, places: new Set(), st }); pp.get(p.id).n += 1; pp.get(p.id).places.add(`${st.page}@${st.width}`); }
const washFiles = (id) => { const m = /data-wash=([\w-]+)/.exec(id); const nm = m ? m[1] : null; const cls = (id.match(/\.([A-Za-z][\w-]*)/g) || []).map((x) => x.slice(1)).filter((c) => !/^(parchment-bg|page-painted|page-bg|scrim-\w+|is-\w+|page-wash)$/.test(c)); const css = srcFiles.filter(([p, t]) => p.endsWith('.css') && ((nm && new RegExp(`data-wash[="'~|\\^$*]*\\s*"?${nm}"?\\]`).test(t)) || cls.some((c) => new RegExp(`\\.${c.replace(/-/g, '\\-')}([^\\w-]|$)`).test(t)))).map(([p]) => p); return css.slice(0, 4); };
for (const [id, e] of [...pp.entries()].sort((a, b) => b[1].n - a[1].n)) {
  const files = washFiles(id);
  addRow(SP, { key: `\`${cell(id)}\``, files, places: e.places, n: e.n, dossier: isDossier(e.st), cells: [`\`${cell(id)}\``, e.n, `${cell([...e.places].slice(0, 5).join(', '))}${e.places.size > 5 ? ` +${e.places.size - 5}` : ''}`, filesCell(files)] });
}

// ───────── (vii) THE LOOK SINCE (N5, N6) ─────────
const S7 = sec('vii', 'vii', 'The look since (N5, N6), measured on merge 21', ['Each is a thing the owner ruled after the old table; each is measured in the take and none is invented. A thing built on another lane and not on merge 21 is HELD for that lane by name.'], ['row', 'answers (where)', 'what the take measures', 'new (the owner\'s rule)', 'files', 'state']);
{
  // (a) every ink blot wears its own outline
  const nob = new Map();
  let blots = 0; const outlines = {};
  for (const { st, r } of lookRows) {
    if (!r.blot) continue; blots += 1; const o = String(r.blot.outline); const kind = o.split(':')[0]; outlines[kind] = (outlines[kind] || 0) + 1;
    if (/^own:/.test(o)) continue;
    const comp = r.comp.split(' < ')[0].replace(/\[.*$/, '');
    const k = `${comp}|${kind}`;
    if (!nob.has(k)) nob.set(k, { st, r, comp, kind, places: new Set(), n: 0 });
    const e = nob.get(k); e.n += 1; e.places.add(`${st.page}@${st.width}`);
  }
  for (const [, e] of [...nob.entries()].sort((a, b) => b[1].n - a[1].n)) {
    const files = filesFor(e.r.comp);
    addRow(S7, { key: `blot outline ${e.comp}|${e.kind}`, files, places: e.places, n: e.n, dossier: isDossier(e.st), cells: [`${e.n} el.: ${placesCell(e.places)}`, `an ink blot (\`${cell(e.comp)}\`) whose outline is "${cell(e.kind)}", not its own`, 'every ink blot wears its own outline (N5)', filesCell(files)] });
  }
  S7.intro.push(`Ink blots read in the take: ${blots}; by outline: ${Object.entries(outlines).map(([k, n]) => `${k} ${n}`).join(', ')}.`);
  // (b) no ink blot in the bookmark at all
  const bm = new Map();
  for (const { st, r } of lookRows) {
    if (!r.blot || !/lk-dr/.test(r.comp)) continue;
    const comp = r.comp.split(' < ')[0].replace(/\[.*$/, '');
    if (!bm.has(comp)) bm.set(comp, { st, r, comp, places: new Set(), n: 0, ex: null });
    const e = bm.get(comp); e.n += 1; e.places.add(`${st.page}@${st.width}`); if (!e.ex && WRITTEN.has(r.source)) e.ex = r.text;
  }
  for (const [, e] of [...bm.entries()].sort((a, b) => b[1].n - a[1].n)) {
    const files = filesFor(e.r.comp);
    addRow(S7, { key: `bookmark blot ${e.comp}`, files, places: e.places, n: e.n, dossier: true, cells: [`${e.n} el.: ${placesCell(e.places)}`, `an ink blot (\`${cell(e.comp)}\`; "${cell(e.ex || '(words not written)').slice(0, 30)}") stands in the bookmark`, 'no ink blot stands in the bookmark at all (Z-33; the current section link keeps its bold, AA-4 point 5)', filesCell(files)] });
  }
  { const inBm = lookRows.filter(({ r }) => /^(action|section link)$/.test(r.kind) && /lk-dr/.test(r.comp)); S7.intro.push(`The bookmark (\`.lk-dr\`): ${inBm.length} controls read, ${inBm.filter(({ r }) => r.blot).length} of them ink blots.`); }
  // (c) the dark bar: one row at the desk and on the tablet, two lines on a phone where a date shows
  const bar = new Map();
  for (const st of states) {
    if (!isDossier(st)) continue;
    const rs = st.rows.filter((r) => /lk-db\b|lk-db__|dark-bar/.test(r.comp) && r.rect && !r.offscreen);
    if (!rs.length) continue;
    const top = Math.min(...rs.map((r) => r.rect.y)); const bottom = Math.max(...rs.map((r) => r.rect.y + r.rect.h));
    const k = `${st.page}@${st.width}`; const lines = new Set(rs.map((r) => Math.round(r.rect.y / 12)));
    if (!bar.has(k) || bar.get(k).h < bottom - top) bar.set(k, { h: Math.round(bottom - top), lines: lines.size, page: st.page, width: st.width, small: Math.min(...rs.filter((r) => r.size).map((r) => r.size)) });
  }
  const byW = new Map();
  for (const [, v] of bar) { const k = `${v.width}`; if (!byW.has(k)) byW.set(k, { hs: [], places: new Set(), small: 99, raw: false }); const e = byW.get(k); e.hs.push(v.h); e.places.add(`${v.page}@${v.width}`); e.small = Math.min(e.small, v.small); }
  for (const st of states) { if (!isDossier(st)) continue; if (st.rows.some((r) => /lk-db/.test(r.comp) && r.text === 'Raw') && byW.has(`${st.width}`)) byW.get(`${st.width}`).raw = true; }
  for (const [w, e] of byW) {
    const min = Math.min(...e.hs); const max = Math.max(...e.hs);
    const fault = e.raw || (Number(w) >= 640 && (max > 56 || e.small < 14));
    S7.intro.push(`The dark bar at ${w}: text rows span ${min} to ${max} px, smallest type ${e.small} px, "Raw" ${e.raw ? 'printed' : 'not printed'}: ${fault ? 'a fault' : 'as the owner ruled (AA-2 point 8 (c)); no row'}.`);
    if (!fault) continue;
    addRow(S7, { key: `dark bar @${w}`, files: ['src/components/organic/DossierBar.jsx', 'src/components/organic/dossierBar.css'], places: new Set([...e.places].map(() => `dossier@${w}`)), dossier: true, cells: [`the dossier's dark bar at ${w}: ${e.places.size} pages`, `the text rows that stand in \`.lk-db\` span ${min} to ${max} px tall (the bar's own box stands taller: the chair measured 86 px at 1440, AA-2 point 8 (c)); its smallest type ${e.small} px; ${e.raw ? '"Raw" is still printed in the bar' : '"Raw" is not printed in the bar'}`, `ONE ROW at the desk and on the tablet (56 px at most; the phase's chip 14 px); TWO LINES on a phone where a date shows (AA-2 point 8 (c), the owner's word of 23:46 UTC)`, filesCell(['src/components/organic/DossierBar.jsx', 'src/components/organic/dossierBar.css'])] });
  }
  // (d) the chosen main tab carries no line under it
  const ct = new Map();
  for (const { st, r } of lookRows) {
    if (!isDossier(st) || r.role !== 'tab' || !r.selected || !/lk-tabs__group/.test(r.comp) || !r.box) continue;
    const k = `${r.box.line}`; if (!ct.has(k)) ct.set(k, { st, r, places: new Set(), n: 0 });
    const e = ct.get(k); e.n += 1; e.places.add(`${st.page}@${st.width}`);
  }
  for (const [line, e] of ct) {
    const files = filesFor(e.r.comp);
    addRow(S7, { key: `chosen main tab line ${line}`, files, places: e.places, n: e.n, dossier: true, extraLanes: ['FIXES 6'], cells: [`${e.n} el.: ${placesCell(e.places)}`, `the chosen main tab (\`lk-tabs__group\`) draws its own box with sides "${line}" (L left, T top, R right, B bottom). THE ROW'S RULE under the tab is not an element the census reads; the lane's case \`e2e/chosen-tab-no-rule.spec.js\` holds it`, 'the chosen main tab carries no line under it (AA-2 point 8 (h): the row\'s rule does not run between the chosen tab\'s two side lines): built on the FIXES 6 lane, so HELD', filesCell(files)] });
  }
  // (e) the dossier holds one search field, at its top: the two other fields the chair measured (AA-6 point 6)
  const sf = new Map();
  for (const { st, r } of lookRows) {
    if (!isDossier(st) || !/^(field|field placeholder)$/.test(r.kind)) continue;
    const m = /lk-(services|people)-search/.exec(r.comp); if (!m) continue;
    const name = m[1] === 'services' ? 'the Services page\'s "Search services"' : 'the People page\'s filter "Filter by name, role, or power" (its words are held as unsure on a settlement\'s page; the component names it)';
    if (!sf.has(name)) sf.set(name, { st, r, places: new Set(), n: 0 });
    const e = sf.get(name); e.n += 1; e.places.add(`${st.page}@${st.width}`);
  }
  for (const [name, e] of sf) {
    const files = filesFor(e.r.comp);
    addRow(S7, { key: `second search field ${name}`, files, places: e.places, n: e.n, dossier: true, extraLanes: ['SEARCH 2'], cells: [`${e.n} el.: ${placesCell(e.places)}`, `a second search field stands in the dossier: ${cell(name)}`, 'the dossier holds one search field, at its top (N6); the lane builds it (SO), so the row is HELD for SEARCH 2', filesCell(files)] });
  }
}



// ───────── WHAT A CONTAINER CANNOT RENDER: READ FROM THE COPY'S SOURCE (the chair's word of 2026-12-20) ─────────
const SOURCE_READ = [
  ['The report dialog on a reader\'s page, at a phone\'s width', ['src/components/gallery/GalleryReportDialog.jsx'], false],
  ['The session-evicted banner', ['src/components/SessionEvictedBanner.jsx'], false],
  ['The campaign-sync banner', ['src/components/CampaignSyncBanner.jsx'], false],
  ['The purchase dialog (money: its words are OUT, counted only)', srcFiles.map(([p]) => p).filter((p) => /^src\/components\/(PurchaseModal\.jsx|purchase\/)/.test(p) && p.endsWith('.jsx')), true],
];
const SRC_NOTE = [];
const SS = sec('iv', 'iv-source', 'Lines read from the copy\'s source (what a container cannot render), by the rules of this class', ['READ FROM SOURCE, NOT FROM A PAGE: the string literals that a file prints (text between tags, and aria-label, title, placeholder and alt attributes) are read; a line kept in the copy file and called by key is counted and not read. A purchase file\'s words are OUT (money): counted. A held word is left out as it stands.'], ['row', 'answers (where)', 'old', 'new', 'files', 'state']);
for (const [what, files, out] of SOURCE_READ) {
  let lit = 0; let keyed = 0;
  for (const f of files) {
    const t = (srcFiles.find(([p]) => p === f) || [, ''])[1];
    keyed += (t.match(/\bt\(\s*['"`][\w.]+['"`]/g) || []).length;
    const found = new Set();
    for (const m of t.matchAll(/>\s*([A-Za-z][^<>{}\n]{2,160}?)\s*</g)) found.add(m[1].trim());
    for (const m of t.matchAll(/\b(?:aria-label|title|placeholder|alt)="([^"{}]{3,160})"/g)) found.add(m[1].trim());
    for (const l of found) {
      lit += 1;
      if (out) continue;
      const reasons = [];
      if (americanIn(l).length) reasons.push(['spelling', toBritish(l)]);
      if (hasStraight(l)) reasons.push(['quote', toCurly(l)]);
      for (const [why, nw] of reasons) addRow(SS, { key: `source ${f}|${why}|${cell(l)}`, files: [f], places: new Set([`source-read:${f.split('/').pop().replace('.jsx', '')}@390`]), cells: [`${cell(what)} (${why})`, cell(l), cell(nw), filesCell([f])] });
    }
  }
  SRC_NOTE.push(`${what}: ${files.length} file(s), ${lit} literal line(s) read, ${keyed} line(s) kept by key in the copy file and not read${out ? '; its words are OUT' : ''}`);
}
SS.intro.push(`Counted: ${SRC_NOTE.join('; ')}.`);

// ───────── (viii) NO HAND-HOLDING (N8) ─────────
const S8 = sec('viii', 'viii', 'No hand-holding (N8, the owner\'s word of 05:19 on 2026-12-20)', ['THE RULE: "many websites simply leave it to the users to explore and find their own way. Too much handholding is typically frowned upon." A hint, instruction or explaining line that says what a control\'s own label or the page\'s layout already shows is a row, and its fix is to CUT it (N11: a fix never adds a line). A line that states what the user cannot see (what a choice changes, what is lost) is not hand-holding. THE CENSUS reads no layout: a hint that names a control, a place on the page or an act of the hand (click, tap, press, above, below, here, button, tab) is PROPOSED to be cut; every other hint is NO FIX PROPOSED with the question whether it states what the user cannot see.'], ['row', 'answers (where)', 'the line now', 'new', 'files', 'state']);
{
  const hh = new Map();
  for (const { st, r } of live) {
    if (!(r.kind === 'hint' || (r.kind === 'prose' && /^(Click|Tap|Press|Select|Choose|Use the|Pick|Drag|Enter|Type)\b/.test(r.text || ''))) || !r.text || r.text.startsWith('(')) continue;
    if (!hh.has(r.text)) hh.set(r.text, { st, r, places: new Set() });
    hh.get(r.text).places.add(`${st.page}@${st.width}`);
  }
  for (const [t, e] of [...hh.entries()].sort()) {
    if ([...e.places].every((p) => /^guide@/.test(p))) continue; // the chair's mark 6: the Guide's two instruction lines are KEPT, no row
    const echo = /\b(click|tap|press|select|above|below|here|button|tab|drag|menu|list|field|form|this page|this screen)\b/i.test(t);
    const files = printFiles(t).length ? printFiles(t) : filesFor(e.r.comp);
    addRow(S8, { key: cell(t), files, places: e.places, dossier: isDossier(e.st), fixed: echo ? null : 'NO FIX PROPOSED (does the line state what the user cannot see, what a choice changes or what is lost? the chair rules)', cells: [`${e.r.kind}: ${placesCell(e.places)}`, `"${cell(t)}"`, echo ? 'cut' : '(none by the rule)', filesCell(files)] });
  }
}

// ───────── (ix) SEARCH FIELDS (N9) ─────────
const S9 = sec('ix', 'ix', 'A search field shows example text in a lighter ink (N9, the owner at 05:29 and 05:38)', ['THE RULE: every search field shows example text in a lighter ink, in the form "Search this <thing>, e.g. <example>". A field without it is a row; the fix is the form (the example is the owner\'s or the chair\'s to name, the census names none). On a settlement\'s page a field\'s own words are held as unsure: the field is named by its component and its literal is read from the source.'], ['row', 'answers (where)', 'the placeholder now', 'new', 'files', 'state']);
{
  const fld = new Map();
  for (const { st, r } of lookRows) {
    if (!/^(field|field placeholder)$/.test(r.kind)) continue;
    const blob = `${r.placeholder || ''} ${r.fieldLabel || ''} ${r.text || ''}`;
    const isSearch = !/^(select|textarea)/.test(r.comp) && (r.type === 'search' || r.role === 'searchbox' || /lk-search|lk-services-search|lk-people-search|gx-find|lk-chrome-search|-search\b/.test(r.comp));
    if (!isSearch || st.page === 'landing' || behindSignin({ st, r })) continue;
    const comp = r.comp.split(' < ')[0].replace(/\[.*$/, '');
    const ph = WRITTEN.has(r.source) && !wordsOut({ st, r }) ? (r.placeholder || r.text || '') : '';
    const files = filesFor(r.comp);
    // the literal, read from the files that print the component when the page holds the words as unsure
    let lit = /^\(not written/.test(ph) ? '' : ph;
    const heldOk = !lit && files.some((f) => /Search[^\n]{0,80}e\.g\./.test((srcFiles.find(([p]) => p === f) || [, ''])[1]));
    if (!lit) for (const f of files) { const t = (srcFiles.find(([p]) => p === f) || [, ''])[1]; const m = /placeholder=(?:\{?['"`])([^'"`]{3,120})/.exec(t); if (m && /search|filter|find/i.test(m[1])) { lit = m[1]; break; } }
    if (/^Search this .+, e\.g\. ./.test(lit) || heldOk) continue;
    const key = `${comp}|${lit}`;
    if (!fld.has(key)) fld.set(key, { st, r, comp, lit, places: new Set(), files });
    fld.get(key).places.add(`${st.page}@${st.width}`);
  }
  for (const [, e] of fld) addRow(S9, { key: `search field ${e.comp}|${e.lit}`, files: e.files, places: e.places, dossier: isDossier(e.st), cells: [placesCell(e.places), `\`${cell(e.comp)}\``, e.lit ? `"${cell(e.lit)}"` : '(its words are held; the component names it)', 'the form "Search this <thing>, e.g. <example>", the example in a lighter ink', filesCell(e.files)] });
}

// ───────── (x) THE PHONE IS FOR READING (N10) ─────────
const S10 = sec('x', 'x', 'The phone is for reading (N10, the owner at 05:19): an editing control or edit instruction at a phone\'s width', ['THE RULE: an editing control or an edit instruction at a phone\'s width is a row, and it is the phone\'s alone: its fix cuts it at 390 and touches no other width. The census reads every control and line of Edit mode\'s pages, the adding pages, a person\'s page and the bookmark\'s Edit at 390.'], ['row', 'answers (where)', 'the control or line now', 'new', 'files', 'state']);
S10.intro.push('HOW THE WALK REACHED THE EDITOR AT 390 BY 844 (a finding about reach, not words): it did NOT reach Edit mode or the editor. It opens the maker\'s saved page by its route (`/settlements/proof-save-1`, signed in by the mock as a Wanderer) and looks for the bookmark\'s "Edit" (in the bookmark\'s menu at a phone); none stands there, so the state `edit@390` reads the saved page with Edit mode NOT entered, and `edit-town@390` finds no adding action. The [x] rows are therefore the saved page\'s own controls and lines at 390, not an editing page: every one is HELD by the chair\'s mark.');
{
  const ed = new Map();
  for (const { st, r } of lookRows) {
    if (String(st.width) !== '390' || !WRITTEN.has(r.source) || wordsOut({ st, r })) continue;
    const onEditPage = /^(edit|editing|adding|person)/.test(st.page.replace('#popup', ''));
    const editWord = isDossier(st) && /^(Edit|Stop Editing|Stop editing)$/.test(r.text || '') && /^(action|section link)$/.test(r.kind);
    if (!(onEditPage || editWord) || !/^(action|field|hint|label|section link|state line|empty state|link)$/.test(r.kind) || !r.text || r.offscreen) continue;
    if (onEditPage && r.region !== 'main' && !editWord) continue;
    const comp = r.comp.split(' < ')[0].replace(/\[.*$/, '');
    const key = `${r.kind}|${r.text}`;
    if (!ed.has(key)) ed.set(key, { st, r, comp, places: new Set() });
    ed.get(key).places.add(`${st.page}@${st.width}`);
  }
  for (const [, e] of ed) {
    const files = printFiles(e.r.text).length ? printFiles(e.r.text) : filesFor(e.r.comp);
    addRow(S10, { key: `phone edit ${e.r.kind}|${e.r.text}`, files, places: e.places, dossier: true, fixed: "HELD (the chair's mark: the owner ruled that the phone views and does not edit; how the walk reached the editor at 390 is a finding about reach, in STATE)", cells: [`${e.r.kind}: ${placesCell(e.places)}`, `"${cell(e.r.text)}"`, 'cut at the phone\'s width (390 alone)', filesCell(files)] });
  }
}

// ───────── numbering and rendering ─────────
const counters = {};
const lines = []; const P = (s = '') => lines.push(s);
const STATE_KEYS = ['STILL THERE', 'PROPOSED', 'HELD', 'NOT A FIX', 'NO FIX PROPOSED', 'OUT'];
const stKey = (st) => (/^STILL THERE/.test(st) ? 'STILL THERE' : /^PROPOSED/.test(st) ? 'PROPOSED' : /^HELD/.test(st) ? 'HELD' : /^NOT A FIX/.test(st) ? 'NOT A FIX' : /^NO FIX/.test(st) ? 'NO FIX PROPOSED' : /^OUT/.test(st) ? 'OUT' : 'other');
const CLASS_TITLE = { i: '(i) THE FLOORS (R3): ink or size only, to the floor', ii: '(ii) ONE WORD FOR ONE THING (R1 a and b)', iii: '(iii) ONE CASE PER KIND (R1 c, R4 a), and every spoken name that does not begin with its printed words', iv: '(iv) THE MARKS (R4): the stops, the ellipsis, THE CURLY FORM (N2), THE BRITISH SPELLING (N1)', v: '(v) CONTROLS DRAWN AS BOXES (R5 a and b), and words on controls of more than one kind (R1 d)', vi: '(vi) PAPER (R5 c): no paper has a straight edge', vii: '(vii) THE LOOK SINCE (N5, N6)', viii: '(viii) NO HAND-HOLDING (N8)', ix: '(ix) SEARCH FIELDS (N9)', x: '(x) THE PHONE IS FOR READING (N10)' };
const CLASSES = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];

// the cured rows of the old table: a row of the old table not matched by a row of the take
const newKeys = new Set(ROWS.map((r) => `${r.cls}|${r.key}`));
const CURED = oldRows.filter((o) => !newKeys.has(`${o.cls}|${o.key}`) && !/^(NOT A FIX|NO FIX|OUT)/.test(o.state) && !/^(vii|ix|x)$/.test(o.cls)); // classes vii, ix, x carry no stable key: not compared
// proof by the page's own element
const pagesOf = (o) => [...new Set([...o.cells.join(' ').matchAll(/([a-z][a-z0-9~-]*)@(\d+)/g)].map((m) => m[1]))];
const findNow = (pred, pages) => all.filter(({ st, r }) => (!pages.length || pages.includes(st.page)) && pred(r, st));
const around = (a, b) => { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i += 1; const f = (x) => `${i > 12 ? '…' : ''}${x.slice(Math.max(0, i - 12), i + 40)}`; return `was "${f(a)}", now reads "${f(b)}"`; };
/** { cured: 'proof text' } where the page's own element shows the cure; { same: true } where the same element still stands as the old row described it (the row is gone by an OUT rule, not cured); {} where the element cannot be found */
function proofOf(o) {
  const c = o.cells; const pages = pagesOf(o);
  try {
    if (o.cls === 'i') {
      const m = /^([a-z ]+), `([^`]*)`, ([\d.]+) px, (#[0-9a-f]{6}|[a-z]+) on (.+)$/.exec(o.key); if (!m) return {};
      const ex = (/"([^"]*)"/.exec(c[3]) || [])[1];
      const comp = m[2].replace(/\.\.\.$/, '');
      if (!ex && !/[.\[]/.test(comp)) return {}; // a bare tag and no words: no element can be told from another
      const same = findNow((r) => r.kind === m[1] && r.comp.split(' < ')[0].startsWith(comp) && (!ex || r.text === ex), pages);
      if (!same.length) return {};
      const wantSize = parseFloat((/^([\d.]+) px/.exec(c[4]) || [])[1]); const wantInk = /ink (#[0-9a-f]{6})/.exec(c[4]);
      const still = same.filter(({ r }) => (Number.isFinite(wantSize) && r.size < wantSize - 0.01) || (wantInk && r.contrast != null && r.contrast < 4.5 && r.ground !== 'image'));
      if (still.length === same.length) return { same: true };
      const f = same.find((x) => !still.includes(x));
      return { cured: `${f.st.page}@${f.st.width}, \`${cell(comp).slice(0, 40)}\`${ex ? ` "${cell(ex).slice(0, 30)}"` : ''}: was ${m[3]} px ${m[4]} on ${m[5]}; the element now reads ${Math.round(f.r.size * 10) / 10} px ${f.r.ink} on ${f.r.ground} (${f.r.contrast}:1)` };
    }
    if (o.cls === 'ii') return {};
    if (o.cls === 'iii' || o.cls === 'iv') {
      const oldLine = String(o.cls === 'iii' ? c[3] : c[2]).split(' / ')[0].replace(/\\\|/g, '|'); const nwLine = String(o.cls === 'iii' ? c[4] : c[3]).replace(/\\\|/g, '|').replace(/ \(at the print step.*$/, '');
      const still = findNow((r) => r.text === oldLine, pages);
      if (still.length) return { same: true };
      const now = findNow((r) => r.text === nwLine || (r.text || '').toLowerCase() === oldLine.toLowerCase(), pages).slice(0, 1)[0];
      if (now) return { cured: `${now.st.page}@${now.st.width}: ${around(oldLine, now.r.text)}` };
      return {};
    }
    if (o.cls === 'v') {
      const m = /^`([^`]*)`/.exec(o.key); if (!m) return {};
      const ex = (/; "([^"]*)"/.exec(c[2]) || [])[1];
      const comp = m[1].replace(/\.\.\.$/, '');
      const exOk = ex && !/words not written/.test(ex) ? ex.replace(/\.\.\.$/, '') : null;
      if (!exOk && !/[.\[]/.test(comp)) return {};
      let same = findNow((r) => /^(action|section link)$/.test(r.kind) && r.comp.split(' < ')[0].replace(/\[.*$/, '').startsWith(comp) && (!exOk || (r.text || '').startsWith(exOk)), pages);
      if (!same.length && exOk) same = findNow((r) => /^(action|section link)$/.test(r.kind) && (r.text || '').toLowerCase() === exOk.toLowerCase(), pages);
      if (!same.length) return {};
      const boxed = same.filter(({ r }) => !r.blot && r.box);
      if (boxed.length === same.length) return { same: true };
      const f = same.find((x) => !boxed.includes(x));
      return { cured: `${f.st.page}@${f.st.width}, \`${cell(comp).slice(0, 40)}\`${exOk ? ` "${cell(exOk).slice(0, 24)}"` : ''}: was ${o.key.split('`, ')[1] || 'a box'}; the element now ${f.r.blot ? `is a blot (outline ${String(f.r.blot.outline).split(':')[0]})` : `shows no box (box ${f.r.box ? JSON.stringify(f.r.box) : 'none'})`}` };
    }
    if (o.cls === 'vi') {
      const id = o.key.replace(/^`|`$/g, ''); const base = id.replace(/\[.*$/, '').replace(/\.\.\.$/, '');
      for (const st of states) { if (pages.length && !pages.includes(st.page)) continue; if ((st.papers || []).some((p) => !p.masked && p.id.replace(/\[.*$/, '').startsWith(base))) return { same: true }; }
      const toks = (base.match(/\.([A-Za-z][\w-]*)/g) || []).map((x) => x.slice(1)).filter((x) => !/^(oc-surface|lk-page|parchment-bg|page-painted|page-bg|scrim-\w+|is-\w+|page-wash)$/.test(x));
      const tok = toks[toks.length - 1];
      if (tok) for (const st of states) { if (pages.length && !pages.includes(st.page)) continue; const r = st.rows.find((x) => x.comp.includes(tok) && x.paper); if (r) return { cured: `${st.page}@${st.width}: the page's own rows (inside \`${tok}\`) stand on \`${cell(r.paper.id).slice(0, 60)}\` (masked ${r.paper.masked}); the layer \`${cell(base).slice(0, 50)}\` is no longer listed as a paper in the take` }; }
    }
  } catch { return {}; }
  return {};
}
const curedBy = {}; const goneOut = {};
for (const cls of CLASSES) { curedBy[cls] = { 'FIXES 1': 0, 'FIXES 2': 0, 'FIXES 7': 0, proposed: 0, other: 0, proved: [], absent: 0 }; goneOut[cls] = []; }
const CURED_ALL = [];
for (const o of CURED) {
  const p = proofOf(o);
  if (p.same) { goneOut[o.cls].push(o); continue; }
  const who = takenBy(o.state) || (/^PROPOSED/.test(o.state) ? 'proposed' : 'other'); curedBy[o.cls][who] = (curedBy[o.cls][who] || 0) + 1; o.proof = p.cured || null; CURED_ALL.push(o);
  if (o.proof) curedBy[o.cls].proved.push(o); else curedBy[o.cls].absent += 1;
}

// head
const HEAD = INDEX.head;
P('# THE TABLE OF FIXES (CENSUS 2, the take of the later merge)');
P('');
P(`From the census of the built tip \`${HEAD}\` (a tip of \`lane/fifth-join-2026-12-13\`), taken and read by \`census.mjs\`, \`report.mjs\` and written here by \`fixes.mjs\` from \`data/\`. It PROPOSES by each class's own rule; nothing of the product changes; the chair rules each row. THE OLD TABLE is the merge 21 table at \`${OLD_REF.slice(0, 12)}\` on this lane, read by identity: a row is the same row when its class and its "old" cell (component, look, line) are the same.`);
P('');
P('EVERY ROW HAS ONE STATE. CURED: a row of the old table that the take no longer measures (listed in its own section, counted by class and by who took it). STILL THERE: a row the old table marks TAKEN that the take still measures (listed first in its class). PROPOSED: a new row, or an old NOT NOW row, with its fix by its class\'s rule. HELD: a row in a file that an open lane has changed (`git diff --name-only ' + BASE + '...origin/<lane>` after a fetch by name; the lane named). NOT A FIX and NO FIX PROPOSED: each with its reason. OUT (counted, never rows): the legal pages, the money pages, the sign-in, account and purchase messages and the consent line for their WORDS (their look is measured as any page\'s); the Account AI lines; the town\'s own words and the catalogue\'s entries.');
P('');
P('THE RULES SINCE CENSUS 1, as `rules.mjs` and this script hold them: (N1) the British spelling for every printed word, a stored word never a row; (N2) the curly form of the marks of writing; (N3) a settlement\'s page is in for the app\'s own words, the town\'s prose out and counted; (N4) a row at 390 alone is marked PHONE\'S ALONE and its fix touches the phone\'s width alone; (N5) every ink blot its own outline, no blot in the bookmark, no straight paper edge, the sign-in pop-up the one geometric place (its boxes NOT A FIX), the dark bar, the chosen tab; (N6) one search field in the dossier (a second one is HELD for SEARCH 2).');
P('');
P('THE OPEN LANES, each with the tip read and the count of files it changed against its merge base with the take (three dots; a lane already inside the take gives none; a lane that does not exist yet is not listed):');
P('');
P('| lane | branch | tip | files changed (all, under src) |'); P('|---|---|---|---|');
for (const l of LANES) P(`| ${l.name} | \`${l.ref}\` | \`${l.tip.slice(0, 12)}\` | ${l.files.size}, ${[...l.files].filter((f) => f.startsWith('src/')).length} under src |`);
P('');
P('The three town lanes have not joined merge 21: their changed files are read against their own merge base with it (three dots), so that a file the lane has not changed is not held by it.');
P('');

for (const cls of CLASSES) {
  P(`## ${CLASS_TITLE[cls]}`);
  P('');
  for (const s of SECTIONS.filter((x) => x.cls === cls)) {
    const rows = ROWS.filter((r) => r.sec === s.id).sort((a, b) => rank(a.state) - rank(b.state) || b.n - a.n);
    P(`### ${s.title}: ${rows.length} rows`);
    P('');
    for (const t of s.intro) { P(t); P(''); }
    if (!rows.length) { P('(none in this take)'); P(''); continue; }
    P(`| ${s.cols.join(' | ')} |`); P(`|${s.cols.map(() => '---').join('|')}|`);
    for (const r of rows) { counters[cls] = (counters[cls] || 0) + 1; r.id = `${cls}-${counters[cls]}`; P(`| ${r.id} | ${r.cells.join(' | ')} | ${r.state} |`); }
    P('');
  }
  // the cured of this class
  const cured = CURED_ALL.filter((o) => o.cls === cls); const gone = goneOut[cls];
  P(`### CURED in class (${cls}): ${cured.length} rows of the old table that the take no longer measures`);
  P('');
  const cb = curedBy[cls];
  P(`Taken by FIXES 1: ${cb['FIXES 1']}; by FIXES 2: ${cb['FIXES 2']}; PROPOSED in the old table and gone since (cured by a builder or a merge): ${cb.proposed}; marked otherwise (HELD, NO FIX) and gone: ${cb.other}. Proved by reading the page's own element: ${cb.proved.length}; by the row's absence alone: ${cb.absent}. NOT COUNTED AS CURED: ${gone.length} old rows whose element still stands as the old row described it and which this take's OUT rules no longer list (the landing behind the sign-in pages; the legal, money and sign-in WORDS; the Compendium's listing rows), counted in the OUT table below.`);
  P('');
  P(`Cured rows without a proof by an element (by absence alone): ${cured.filter((o) => !o.proof).map((o) => `${o.id} (${takenBy(o.state) || 'other'})`).join(', ') || 'none'}.`);
  P('');
  const three = cb.proved.slice(0, 3);
  P(`THREE PROVED (the page's own element read in this take, not the row's absence): ${three.length ? three.map((o) => o.id).join(', ') : 'none could be proved by an element'}.`);
  P('');
  if (three.length) { P('| old row | taken by | proof: the page\'s own element, read now |'); P('|---|---|---|'); for (const o of three) P(`| ${o.id} | ${takenBy(o.state) || `${cell(o.state).slice(0, 40)}`} | ${String(o.proof).replace(/\|/g, "\\|").slice(0, 280)} |`); P(''); }
}

// the notes carried from the old table
P('## NAMED TO THE CHAIR, NOT FIXED: the machinery\'s own names printed to a reader (the chair\'s point 4, unchanged)');
P('');
{
  const mach = /\b(engine|seed|pool|slot|tier|deterministic|fork|entitlement|sync|outbox|payload|state|cache|token|api|registry|pipeline|simulator|server|slice|telemetry|id)\b/i;
  const m = new Map();
  for (const { st, r } of live) { if (!r.text || !mach.test(r.text) || r.kind === 'page title') continue; const w = r.text.match(mach)[0].toLowerCase(); if (!m.has(w)) m.set(w, new Map()); const pm = m.get(w); pm.set(st.page, (pm.get(st.page) || 0) + 1); }
  P('Pages that print a word of the machinery, by word and page, NOT FIXED (point 4); the Compendium\'s Operations section and its A to Z entries are hidden by one switch, FOR STRIKING, the fix list\'s next builder builds it:'); P('');
  P('| word | pages (lines) |'); P('|---|---|');
  for (const [w, pm] of [...m.entries()].sort()) P(`| ${w} | ${cell([...pm.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([p, n]) => `${p} (${n})`).join(', '))} |`);
  P('');
}
P('## OUT, counted, never proposed');
P('');
P('| what stands out | rows of the census (once each) |'); P('|---|---|');
for (const [k, n] of [...outCounts.entries()].sort()) P(`| ${k} | ${n} |`);
P(`| old rows now OUT by this take's rules (the element still stands as the old row described it): ${CLASSES.map((c) => `(${c}) ${goneOut[c].length}`).join(', ')} | ${CLASSES.reduce((a, c) => a + goneOut[c].length, 0)} |`);
P('');

// ───────── the counts ─────────
const cnt = {};
for (const r of ROWS) { const k = stKey(r.state); cnt[r.cls] = cnt[r.cls] || {}; cnt[r.cls][k] = (cnt[r.cls][k] || 0) + 1; }
P('## COUNTS PER CLASS AND STATE');
P('');
const COLS = [...STATE_KEYS, 'CURED (taken by FIXES 1)', 'CURED (taken by FIXES 2)', 'CURED (was PROPOSED)', 'CURED (other)'];
P(`| class | rows now | ${COLS.join(' | ')} |`); P(`|---|---|${COLS.map(() => '---').join('|')}|`);
const tot = {}; let allRows = 0;
for (const c of CLASSES) {
  const b = cnt[c] || {}; const n = Object.values(b).reduce((x, y) => x + y, 0); allRows += n;
  const cells = [...STATE_KEYS.map((k) => b[k] || 0), curedBy[c]['FIXES 1'], curedBy[c]['FIXES 2'], curedBy[c].proposed, curedBy[c].other];
  cells.forEach((v, i) => { tot[COLS[i]] = (tot[COLS[i]] || 0) + v; });
  P(`| (${c}) | ${n} | ${cells.join(' | ')} |`);
}
P(`| all | ${allRows} | ${COLS.map((k) => tot[k] || 0).join(' | ')} |`);
P('');
P('A row marked STILL THERE whose file an open lane has also changed says so in its state; it counts as STILL THERE. HELD rows are those the lanes may cure; the lanes\' own cases decide.');
P('');

// ───────── the second table: surface by surface ─────────
const famOf = (page0) => {
  const popup = page0.includes('#popup'); const page = page0.replace('#popup', '');
  if (popup) return 'Pop-ups, sheets and menus (leaving: lane POP-UPS)';
  if (page === 'landing') return 'The landing';
  if (/^forge/.test(page)) return 'Forge';
  if (/^library/.test(page)) return 'The Library';
  if (page === 'screen') return 'The DM Screen';
  if (/^(realm|map|workshop)$/.test(page)) return 'The closed doors (Realm, map, Workshop)';
  if (/^compendium/.test(page)) return 'The Compendium';
  if (/^gallery/.test(page)) return 'The Gallery';
  if (/^(pricing|checkout-success)$/.test(page)) return 'Pricing and checkout';
  if (SIGNIN.has(page)) return 'Sign-in (pages and pop-up)';
  if (/^account/.test(page)) return 'Account';
  if (/^(about|guide|founders|first-hundred|roadmap)$/.test(page)) return 'About, Guide, Founders\' Hall, Roadmap';
  if (LEGAL.has(page)) return 'The legal pages';
  if (/^(palette|feedback|reader-report)$/.test(page)) return 'Dialogs (palette, feedback, report)';
  if (/^(admin-refusal|not-found)$/.test(page)) return 'The refusal and the dead address';
  if (page === 'edit-town') return 'A settlement\'s page: the town editor\'s adding pages and a person\'s page';
  if (/^(edit|sharing)$/.test(page)) return 'A settlement\'s page: Edit mode and Sharing (maker)';
  if (/^reader-/.test(page)) return 'A settlement\'s page: a reader';
  if (/^(draft|saved)/.test(page) && true) return 'A settlement\'s page: its maker (draft, saved, search, dock)';
  if (page === 'dossier') return 'A settlement\'s page: the dark bar';
  return page;
};
const famsOfRow = (r) => { const f = new Set([...r.places].map((p) => famOf(p.replace(/@.*$/, '').replace(/~.*$/, '')))); if (!f.size) f.add('(no page: words on two kinds of control)'); return f; };
const bySurf = new Map();
for (const r of ROWS) {
  if (!/^(PROPOSED|STILL THERE)/.test(r.state)) continue;
  for (const f of famsOfRow(r)) {
    if (!bySurf.has(f)) bySurf.set(f, { rows: 0, cls: {}, files: new Set(), proposed: 0, still: 0, phone: 0 });
    const e = bySurf.get(f); e.rows += 1; e.cls[r.cls] = e.cls[r.cls] || { p: 0, s: 0 }; if (/^STILL/.test(r.state)) { e.cls[r.cls].s += 1; e.still += 1; } else { e.cls[r.cls].p += 1; e.proposed += 1; }
    if (/PHONE'S ALONE/.test(r.state)) e.phone += 1;
    for (const x of r.files) e.files.add(x);
  }
}
P('## THE SECOND TABLE: SURFACE BY SURFACE (for the chair to cut the pass into seats whose files do not meet)');
P('');
P('For each page or family of pages: the PROPOSED rows and the STILL THERE rows per class (`P/S`: proposed / still there), by the page the row stands on (a row that stands on pages of two families counts in both; the last row says how many rows count once), and the files those rows touch. HELD, NOT A FIX and NO FIX PROPOSED rows are not in it.');
P('');
P(`| surface | PROPOSED | STILL THERE | ${CLASSES.map((c) => `(${c}) P/S`).join(' | ')} | of them the phone's alone | files touched |`); P(`|---|---|---|${CLASSES.map(() => '---').join('|')}|---|---|`);
for (const [f, e] of [...bySurf.entries()].sort((a, b) => (b[1].proposed + b[1].still) - (a[1].proposed + a[1].still))) P(`| ${cell(f)} | ${e.proposed} | ${e.still} | ${CLASSES.map((c) => `${(e.cls[c] || { p: 0 }).p}/${(e.cls[c] || { s: 0 }).s}`).join(' | ')} | ${e.phone} | ${e.files.size} |`);
const once = ROWS.filter((r) => /^(PROPOSED|STILL THERE)/.test(r.state));
P(`| ALL (each row once) | ${once.filter((r) => /^PROPOSED/.test(r.state)).length} | ${once.filter((r) => /^STILL/.test(r.state)).length} | ${CLASSES.map((c) => `${once.filter((r) => r.cls === c && /^PROPOSED/.test(r.state)).length}/${once.filter((r) => r.cls === c && /^STILL/.test(r.state)).length}`).join(' | ')} | ${once.filter((r) => /PHONE'S ALONE/.test(r.state)).length} | ${new Set(once.flatMap((r) => r.files)).size} |`);
P('');
P('### The files each surface\'s rows touch (the rows PROPOSED or STILL THERE)');
P('');
P('| surface | files (a file marked * is touched by another surface too: those surfaces cannot be seated side by side) |'); P('|---|---|');
const fileSurf = new Map();
for (const [f, e] of bySurf) for (const x of e.files) { if (!fileSurf.has(x)) fileSurf.set(x, new Set()); fileSurf.get(x).add(f); }
for (const [f, e] of [...bySurf.entries()].sort((a, b) => b[1].files.size - a[1].files.size)) P(`| ${cell(f)} | ${[...e.files].sort().map((x) => `\`${x}\`${fileSurf.get(x).size > 1 ? '*' : ''}`).join(' ') || '(none: the component\'s own inline style)'} |`);
P('');
P('### The files that two or more surfaces touch');
P('');
P('| file | surfaces | rows |'); P('|---|---|---|');
for (const [x, s] of [...fileSurf.entries()].filter(([, s]) => s.size > 1).sort((a, b) => b[1].size - a[1].size).slice(0, 80)) P(`| \`${x}\` | ${cell([...s].join('; '))} | ${once.filter((r) => r.files.includes(x)).length} |`);
P('');
P(`Rows whose file the census could not name (an inline style, its file found by the component named): ${once.filter((r) => !r.files.length).length}.`);
P('');

// ───────── THE OWNER'S SHEET (OWNER-SHEET.md) ─────────
{
  const sl = []; const Q = (x = '') => sl.push(x);
  const live2 = ROWS.filter((r) => /^(PROPOSED|STILL THERE)/.test(r.state));
  const quoted = (t) => (/"([^"]*)"/.exec(String(t)) || [])[1];
  const norm = (t) => String(t).replace(/\\\|/g, '|').replace(/`/g, '').trim();
  const nowNew = (r) => {
    const c = r.cells;
    switch (r.cls) {
      case 'i': { const m = /^([a-z ]+), ([^,]*), ([\d.]+) px, (#[0-9a-f]{6}|[a-z]+) on ([^;]+)(?:; (.*))?$/.exec(norm(c[2])); const ex = m && m[6] && !/words not written/.test(m[6]) ? m[6] : null; return [`${ex ? `the line ${ex}` : `a ${m ? m[1] : 'line'}`} at ${m ? m[3] : '?'} px, ink ${m ? m[4] : '?'}`, norm(c[3])]; }
      case 'ii': return [norm(c[3]), norm(c[4])];
      case 'iii': return [norm(c[2]), norm(c[3])];
      case 'iv': return [norm(c[1]), norm(c[2])];
      case 'v': { const q = quoted(c[1]); return [`${q && !/words not written/.test(q) ? `the control "${q}"` : 'a control'} drawn with a box (${norm(c[1]).split(', ').slice(1).join(', ').replace(/;.*$/, '')})`, 'no box: drawn as a blot, line and fill off']; }
      case 'vi': return ['a paper whose edge is straight', 'the paper\'s own edge'];
      case 'vii': return [norm(c[1]), norm(c[2])];
      case 'viii': return [norm(c[1]), 'cut'];
      case 'ix': return [`a search field, ${norm(c[2])}`, norm(c[3])];
      default: return [norm(c[1]), norm(c[2])];
    }
  };
  const byFam = new Map();
  for (const r of live2) { const f = [...famsOfRow(r)][0]; if (!byFam.has(f)) byFam.set(f, []); byFam.get(f).push(r); }
  Q('# THE OWNER\'S SHEET (CENSUS 2)'); Q('');
  Q(`The take: \`${HEAD}\`, a tip of \`lane/fifth-join-2026-12-13\`. These are the rows PROPOSED or STILL THERE that are neither HELD nor OUT: ${live2.length} of ${ROWS.length} rows now. Each line: the page, the words now, the words proposed (or "cut"). The app\'s own words only; a town\'s words and anything a reader\'s page withholds are never here. The full table, with files and reasons, is FIXES.md.`);
  Q('');
  const oldAll = (execSync(`git show ${OLD_REF}:docs/chair/2026-12-18/twenty-third/census/FIXES.md`, { cwd: REPO, maxBuffer: 1 << 26 }).toString().split('\n').filter((l) => /^\| all \|/.test(l)).pop() || '').split('|').map((x) => x.trim());
  const nowK = (k) => ROWS.filter((r) => stKey(r.state) === k).length;
  Q(`WHAT CHANGED SINCE TAKE 2 (\`${OLD_REF.slice(0, 8)}\`, tip \`1658498e\`): the tip is now \`${HEAD.slice(0, 8)}\`; rows ${oldAll[2] || '?'} -> ${ROWS.length}; STILL THERE ${oldAll[3] || '?'} -> ${nowK('STILL THERE')}; PROPOSED ${oldAll[4] || '?'} -> ${nowK('PROPOSED')}; HELD ${oldAll[5] || '?'} -> ${nowK('HELD')}; and the chair's marks of 21:39 UTC below are applied, the tool reading each text on its true ground.`); Q('');
  Q('THE CHAIR\'S MARKS, each one line (the owner may strike any):'); Q('');
  for (const m of ['1 DROPPED: the rows that turn the black band\'s gold or pale text brown: the band is painted #1B1408 (`dossierBar.css`), brown reads worse there; the tool now reads that ground.', '2 HELD: the map\'s loading screen gold lines: their true ground is to be measured first.', '3 HELD: the phone rows of Edit mode: the owner ruled that the phone views and does not edit (the walk did not reach the editor at 390; see FIXES.md class x).', '4 DROPPED: the sign-in buttons\' rows: the sign-in keeps its boxes and regular buttons by the owner\'s ruling.', '5 REWRITTEN: three read-aloud labels as whole labels (Like; Forge; Contested).', '6 KEPT, no row: the Guide\'s two instruction lines.', '7 KEPT: "The First Hundred", "The Founders\' Covenant" and "The Founders\' Hall" keep their capitals: they are names.', '8 DROPPED: a select (Affiliation) and a naming field (Manual snapshot) are not search fields; the example text applies to search inputs only.', 'ADDED: the map\'s "Exit customization" becomes "Exit customisation".']) Q(`- ${m}`);
  Q('');
  Q('Counts by state: ' + STATE_KEYS.map((k) => `${k} ${ROWS.filter((r) => stKey(r.state) === k).length}`).join(', ') + '.'); Q('');
  Q('HELD, one line for each open lane (a row in a file the lane has changed, or a thing the lane is taking out):'); Q('');
  const WHY = { 'POP-UPS': 'every pop-up, sheet and drawer but the sign-in is leaving, and so are the made town\'s Actions Edit, Start over, Forge again and How it was made (N7)', 'POWER LAW': 'the base powers get simpler names (N12)', SPELLING: 'the British spelling at the print steps (N1)', 'EDITOR OUT': 'the editor\'s pages are being taken out', 'TOWN SECOND': 'the town editor\'s second round', 'FIFTH JOIN (beyond the take)': 'merges made after the take', 'INCOME SHARES': 'the income shares', 'CURES AFTER': 'the list to fix afterwards', 'NAME FORMS': 'the forms of names', 'NAMES 1': 'the names' };
  for (const l of LANES) Q(`- ${l.name} (\`${l.ref}\`, tip \`${l.tip.slice(0, 8)}\`): ${WHY[l.name] || 'its changed files'}; ${l.files.size} files changed; ${ROWS.filter((r) => /^HELD/.test(r.state) && r.state.includes(l.name)).length} rows held by it.`);
  Q(''); Q('---'); Q('');
  for (const [f, rows] of [...byFam.entries()].sort((a, b) => b[1].length - a[1].length)) {
    Q(`## ${f} (${rows.length})`); Q('');
    for (const r of rows.sort((a, b) => a.cls.localeCompare(b.cls) || b.n - a.n)) {
      const [a, b] = nowNew(r); const pg = [...r.places][0] || '';
      Q(`- ${pg.replace('#popup', '')}${r.places.size > 1 ? ` (+${r.places.size - 1})` : ''} [${r.cls}]: ${a.slice(0, 170)} -> ${b.slice(0, 170)}${/PHONE'S ALONE/.test(r.state) ? ' (phone only)' : ''}${/^STILL THERE/.test(r.state) ? ' (still there)' : ''}`);
    }
    Q('');
  }
  writeFileSync(join(HERE, 'OWNER-SHEET.md'), sl.join('\n').replace(/\u2014/g, '-') + '\n');
}

writeFileSync(join(HERE, 'FIXES.md'), lines.join('\n').replace(/\u2014/g, '-') + '\n');
console.log(JSON.stringify({ cnt, curedBy: Object.fromEntries(CLASSES.map((c) => [c, { f1: curedBy[c]['FIXES 1'], f2: curedBy[c]['FIXES 2'], other: curedBy[c].other, proved: curedBy[c].proved.length }])), allRows, tot }));
