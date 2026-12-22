#!/usr/bin/env node
/*
> HISTORICAL (a closed seat's record of its day): its file and line addresses are of the tree it read, not of today's.
*/
// wordsTable.mjs: the Gallery's words table (fragment beside product), part 0.
//
// Reads the two accepted fragments (listed, empty), the product's printed text (part0/text-{L,E,F}-{1440,390}.txt),
// the product's gallery keys in src/copy/en.js and Create's sample data, and writes part0/WORDS-F.md: one row per
// visible fragment string (filter value lists collapsed to one row per group, card strings paired as kinds), with
// ONE MARK each, then the product's printed lines no fragment string accounts for (GONE).
//
// The pairing is a small hand-written map (PAIR below: fragment kind -> product string, its source, a ruling row).
// The marks are computed from that map: a ruling row -> RULED; no product string -> SAMPLE-NEW; identical (for card
// kinds: the same kind of line, declared in the map) -> SAME; else THE PRODUCT'S. GONE rows are the product text
// lines that no paired fragment string consumes, plus a short hand list of card lines the capture's stubs do not show.
//
// Run from the repository's root (no build, no browser):
//   node docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/wordsTable.mjs
// Options: --samples <dir with gallery-new.html, gallery-empty-new.html>  --out <file>  (--out - prints to stdout)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../../../../..');
const PART0 = path.resolve(HERE, '../part0');
const arg = (name, dflt) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : dflt; };
const SAMPLES = arg('--samples', '/home/user/chair/docs/chair/2026-12-05/sixteenth/site-look-research/samples/gallery');
const OUT = arg('--out', path.join(PART0, 'WORDS-F.md'));
const COMMAND = 'node docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/wordsTable.mjs';
const rel = (p) => path.relative(ROOT, p) || p;

// ── a small HTML reader (the fragments are plain, hand-written markup) ──────────────────────────────────────────
const VOID = new Set(['img', 'input', 'br', 'hr', 'meta', 'link', 'source', 'wbr']);
const decode = (s) => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
  .replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
function parseHtml(html) {
  const root = { tag: '#root', attrs: {}, children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<!--')) continue;
    if (m[5] !== undefined) { stack.at(-1).children.push({ text: decode(m[5]) }); continue; }
    const tag = m[2].toLowerCase();
    if (m[1]) { const i = stack.map((n) => n.tag).lastIndexOf(tag); if (i > 0) stack.length = i; continue; }
    const attrs = {};
    for (const a of m[3].matchAll(/([^\s=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? '');
    const node = { tag, attrs, children: [] };
    stack.at(-1).children.push(node);
    if (!VOID.has(tag) && !m[4]) stack.push(node);
  }
  return root;
}
const ws = (s) => s.replace(/\s+/g, ' ').trim();
const textOf = (n) => ws(n.text !== undefined ? n.text : n.children.map(textOf).join(' '));
const cls = (n) => (n.attrs?.class || '').split(/\s+/);
const has = (n, c) => cls(n).includes(c);
const kids = (n, tag) => (n.children || []).filter((c) => c.tag === tag);
const all = (n, pred, out = []) => { for (const c of n.children || []) { if (c.tag && pred(c)) out.push(c); if (c.tag) all(c, pred, out); } return out; };

// Every visible string of one fragment, top to bottom, as {key, text|values, note}.
function extract(html) {
  const items = [];
  const emit = (key, text, extra = {}) => items.push({ key, text, ...extra });
  const walk = (node, anc) => {
    if (!node.tag) return;
    if (has(node, 'sg-filters')) { // one row per filter group: its summary and its values
      for (const d of kids(node, 'details')) {
        const head = textOf(kids(d, 'summary')[0]);
        const lis = all(d, (n) => n.tag === 'li');
        emit(`group:${head}`, head, { values: lis.map(textOf), checked: lis.filter((li) => all(li, (n) => n.tag === 'input' && 'checked' in n.attrs).length).map(textOf) });
      }
      return;
    }
    if (node.tag === 'li' && has(node, 'sg-card')) {
      const p = anc.some((a) => has(a, 'gx-fw')) ? 'fw' : 'card';
      for (const img of all(node, (n) => n.tag === 'img')) emit(`${p}:alt`, img.attrs.alt);
      for (const el of all(node, (n) => ['h3', 'p'].includes(n.tag))) {
        if (el.tag === 'h3') emit(`${p}:name`, textOf(el));
        else if (has(el, 'sg-card-meta')) emit(`${p}:meta`, textOf(el));
        else if (has(el, 'gx-foot')) {
          for (const s of kids(el, 'span')) emit(`${p}:figures`, textOf(s));
          for (const a of kids(el, 'a')) emit(/^Visit /.test(textOf(a)) ? `${p}:visit` : `${p}:share`, textOf(a));
        } else if (has(el, 'gx-line')) emit(/^by /.test(textOf(el)) ? `${p}:maker` : `${p}:facts`, textOf(el));
        else emit(`${p}:teaser`, textOf(el));
      }
      emit(`${p}:#card`, '');
      return;
    }
    if (node.tag === 'select') { emit('sortOptions', kids(node, 'option').map(textOf).join('; '), { values: kids(node, 'option').map(textOf) }); return; }
    if (node.attrs['aria-label']) emit(node.tag === 'nav' ? 'tabsLabel' : node.tag === 'aside' ? 'sideLabel' : `aria:${node.tag}`, node.attrs['aria-label'], { how: 'aria-label' });
    if (node.attrs.placeholder) emit('searchPlaceholder', node.attrs.placeholder, { how: 'placeholder' });
    if (node.tag === 'img') emit('alt', node.attrs.alt, { how: 'alt' });
    const here = [...anc, node];
    for (const c of node.children) {
      if (c.tag) { walk(c, here); continue; }
      const t = ws(c.text);
      if (!t) continue;
      const P = node, inFw = here.some((a) => has(a, 'gx-fw'));
      let key = `unmapped:${P.tag}`;
      if (P.tag === 'h1') key = 'h1';
      else if (has(P, 'sg-deck')) key = 'deck';
      else if (P.tag === 'a' && has(P, 'sg-btn--main')) key = 'headAction';
      else if (P.tag === 'a' && anc.some((a) => a.tag === 'nav')) key = `tab:${t}`;
      else if (P.tag === 'label' && P.attrs.for === 'gx-q') key = 'searchLabel';
      else if (P.tag === 'label' && P.attrs.for === 'gx-sort') key = 'sortLabel';
      else if (P.tag === 'summary' && here.some((a) => has(a, 'gx-phonefilters'))) key = 'phoneFilters';
      else if (P.tag === 'span' && anc.some((a) => has(a, 'sg-applied'))) key = 'applied';
      else if (P.tag === 'button' && anc.some((a) => has(a, 'sg-applied'))) key = 'clearAll';
      else if (has(P, 'gx-count')) key = 'count';
      else if (has(P, 'sg-notice')) key = 'emptyLead';
      else if (P.tag === 'h2' && inFw) key = 'fw:h2';
      else if (P.tag === 'p' && inFw) key = 'fw:prose';
      emit(key, t, { how: P.tag === 'label' ? 'visually hidden label' : undefined });
    }
  };
  walk(parseHtml(html), []);
  return items;
}

// ── the product: printed text, en.js keys, Create's sample data ─────────────────────────────────────────────────
const read = (p) => fs.readFileSync(p, 'utf8');
const enSrc = read(path.join(ROOT, 'src/copy/en.js'));
const galleryBlock = enSrc.slice(enSrc.indexOf('\n  gallery: {'), enSrc.indexOf('\n  },', enSrc.indexOf('\n  gallery: {')));
const EN = Object.fromEntries([...galleryBlock.matchAll(/^\s+(\w+):\s*'((?:[^'\\]|\\.)*)'/gm)].map((m) => [m[1], m[2].replace(/\\'/g, "'")]));
const galleryStartLine = enSrc.slice(0, enSrc.indexOf('\n  gallery: {') + 1).split('\n').length;
const enLine = (key) => enSrc.split('\n').findIndex((l, i) => i >= galleryStartLine && new RegExp(`^\\s+${key}:\\s*'`).test(l)) + 1;
const en = (key) => ({ text: EN[key], src: `en.js:${enLine(key)} gallery.${key}` });
const samplesSrc = read(path.join(ROOT, 'src/data/sampleSettlements.js'));
const createTeasers = [...samplesSrc.matchAll(/teaser:\s*'((?:[^'\\]|\\.)*)'/g)].map((m) => m[1]);
const fwSrc = read(path.join(ROOT, 'src/components/generate/FoundingWorlds.jsx'));

const STATES = ['L', 'E', 'F'];
const WIDTHS = ['1440', '390'];
const TEXT = {};
for (const s of STATES) for (const w of WIDTHS) TEXT[`${s}${w}`] = read(path.join(PART0, `text-${s}-${w}.txt`)).split('\n').map(ws).filter(Boolean);

const VOTE = /^\d+ votes?$/, META = /^.+ \/ [\d.,k]+ pop\. \/ .+$/i, VIEWS = /^[\d.,km]+ views$/, COMMENTS = /^[\d.,km]+ comments$/;
const DATE = /^[A-Z][a-z]{2} \d{1,2}, \d{4}$/, CAPS = /^[A-Z][A-Z -]*[A-Z]$/;
// Label every printed line with its kind: card parts, filter heads and values, sort options, or a plain line.
function kinds(lines) {
  const out = lines.map((line) => ({ line, kind: 'line' }));
  let head = null, inSort = false;
  for (let i = 0; i < out.length; i++) {
    const { line } = out[i];
    if (VOTE.test(line) && META.test(lines[i + 2] || '')) { // a card: badge, name, meta, tags…, vote, views, comments, Share, date
      head = null;
      out[i].kind = 'c:badgeVote'; out[i + 1].kind = 'c:name'; out[i + 2].kind = 'c:meta';
      let j = i + 3;
      for (; j < out.length && !VOTE.test(lines[j]); j++) out[j].kind = 'c:tag';
      if (j < out.length) out[j].kind = 'c:voteButton';
      for (j++; j < out.length && !(VOTE.test(lines[j]) && META.test(lines[j + 2] || '')); j++) {
        out[j].kind = VIEWS.test(lines[j]) ? 'c:views' : COMMENTS.test(lines[j]) ? 'c:comments' : lines[j] === 'Share' ? 'c:share' : DATE.test(lines[j]) ? 'c:date' : 'line';
      }
      i = j - 1; continue;
    }
    if (line === 'Campaigns') { inSort = true; continue; }
    if (/public settlements?$/.test(line)) { inSort = false; out[i].kind = 'count'; continue; }
    if (inSort) { out[i].kind = 'sort'; continue; }
    if (CAPS.test(line) && line.length > 2 && i > 0 && out.slice(0, i).some((o) => o.line === 'Filters')) { head = line; out[i].kind = `head:${line}`; continue; }
    if (head && !/[.!?]$/.test(line) && line !== '×' && line !== 'Forge your own' && line !== 'Clear filters') out[i].kind = `val:${head}`;
    else head = null;
  }
  return out;
}
const KIND = Object.fromEntries(Object.entries(TEXT).map(([k, lines]) => [k, kinds(lines)]));
const printedIn = (pred) => Object.entries(KIND).filter(([, ls]) => ls.some(pred)).map(([k]) => k);
const printedNote = (pred) => { const p = printedIn(pred); return p.length ? `printed ${p.join(', ')}` : 'not in the capture'; };
const productGroups = {}; // from the listed capture at 1440
for (const { line, kind } of KIND.L1440) {
  if (kind.startsWith('head:')) productGroups[line] = [];
  else if (kind.startsWith('val:')) productGroups[kind.slice(4)].push(line);
}
const productHeadOrder = Object.keys(productGroups);
const productSort = KIND.L1440.filter((o) => o.kind === 'sort').map((o) => o.line);
const title = (s) => s.charAt(0) + s.slice(1).toLowerCase();

// ── THE HAND-WRITTEN PAIRING MAP: fragment string (by kind) -> the product's string, source and ruling row ────────
const exact = (...ls) => ({ line }) => ls.includes(line);
const isKind = (...ks) => ({ kind }) => ks.includes(kind);
const SIZE_ROW = 'RULED-10 §2 "The size", S1-S6 ("Size" on … the Gallery\'s filter)';
const GROUP_MAP = { Size: 'SIZE', Terrain: 'TERRAIN', 'Cultural tradition': 'CULTURE', Magic: 'MAGIC', Prosperity: 'PROSPERITY', Surface: 'SURFACE' };
const PAIR = {
  h1: { product: en('pageTitle'), consumes: exact(EN.pageTitle) },
  deck: { product: en('pageSubtitle'), row: 'RULED-1 G1', consumes: exact(EN.pageSubtitle),
    note: 'the ruled words are the product\'s line; the fragment still prints the old one ("Browse for inspiration; … the full dossier")' },
  headAction: { product: en('forgeYourOwn'), consumes: exact(EN.forgeYourOwn), note: 'GalleryPage.jsx:42-48' },
  tabsLabel: { product: { text: 'Gallery view', src: 'role=group aria-label, GalleryPage.jsx:175-184; Segmented.jsx:36-37' },
    note: 'UNRULED DIFFERENCE, not newer: fragment `nav aria-label="Gallery"`, product `role=group aria-label="Gallery view"` (e2e pageProof.js:304-305 selects by it)' },
  'tab:Settlements': { product: { text: 'Settlements', src: 'GalleryPage.jsx:175-205' }, consumes: exact('Settlements') },
  'tab:Maps': { product: { text: 'Maps', src: 'GalleryPage.jsx:175-205' }, consumes: exact('Maps') },
  'tab:Campaigns': { product: { text: 'Campaigns', src: 'GalleryPage.jsx:175-205' }, consumes: exact('Campaigns') },
  searchLabel: { product: { text: 'Search settlements', src: 'aria-label, GalleryTopbar.jsx:38-61 (its `<label>` has no text)' } },
  searchPlaceholder: { product: { text: 'Search settlements', src: 'placeholder, GalleryTopbar.jsx:38-61' } },
  sortLabel: { product: { text: 'Sort settlements', src: 'aria-label, GalleryTopbar.jsx:63-79' } },
  sortOptions: { product: { text: productSort.join('; '), src: 'lib/gallery.js:30-42 (read from the capture)' }, consumes: isKind('sort'),
    same: (it) => it.values.join('|') === productSort.join('|') },
  phoneFilters: { product: { text: 'Filters', src: 'BottomSheet trigger + count badge, GalleryFilterShell.jsx:79-100' }, consumes: exact('Filters'),
    note: 'phone only in both' },
  sideLabel: { product: { text: 'Filters', src: 'desk h2, GalleryFilterShell.jsx:113-115' }, consumes: exact('Filters'),
    note: 'the product\'s visible desk heading becomes the column\'s landmark name (`aside aria-label`) in the fragment' },
  applied: { product: null, row: 'RULED-1 G6',
    note: 'ruled: "Filters: Town, with \\"Clear all\\" as its own button"; the fragment prints that form. The product prints no such line' },
  clearAll: { product: { text: 'Clear', src: 'ghost Button, shown only when a filter is on, GalleryFilterShell.jsx:86-95,116-125; phone aria-label "Clear all N active filters"' },
    row: 'RULED-1 G6', consumes: exact('Clear'), note: 'the ruled words "Clear all" hold; the product prints "Clear"' },
  count: { product: { text: 'N public settlements / 1 public settlement', src: 'GalleryTopbar.jsx:98' }, consumes: isKind('count'), kind: true, same: () => true },
  'card:alt': { product: en('stockImageAlt'), kind: true, same: () => true, note: 'GalleryImage.jsx:19-50; the product\'s picture is a `<button>` "Open <name>"' },
  'card:name': { product: { text: '<name> (h3 in a ghost Button)', src: 'GalleryCard.jsx:141-166' }, consumes: isKind('c:name'), kind: true, same: () => true,
    note: 'fragment: a link `<a href>`; product: a button (no card control is an `<a>`)' },
  'card:meta': { product: { text: 'Town / 2,392 pop. / Riverside (capture: "Town / 141 pop. / River")', src: 'GalleryCard.jsx:43-47,167-173' },
    row: 'RULED-1 G3', consumes: isKind('c:meta'),
    note: 'ruled "Town, River Valley"; the fragment still prints the mid dot. TERRAIN PRINTS TWO WAYS in the product: the card prints human(item.terrain) ("Riverside", "Plains", "Hills"; GalleryCard.jsx:46,167), the filter prints "River Valley", "Plains / Farmland", "Rolling Hills" (SOURCE g4). The fragment uses the filter\'s word on the card. The population figure is GONE (below)' },
  'card:facts': { product: { text: 'tags, each its own chip: e.g. "Elder Council" "High Magic" "Camel Herds"', src: 'governmentType, "<magic> magic", stability, primaryResource, tags[] (≤5), GalleryCard.jsx:48-54,191-207' },
    consumes: isKind('c:tag'), kind: true, same: () => true, note: 'same items; the fragment joins them with commas on one line' },
  'card:maker': { product: null, note: '(b) printed by another tab: "by {author_name}", GalleryCampaigns.jsx:272. The product\'s list card names no maker' },
  'card:figures': { product: { text: '"N votes" (vote button) · "N views" · "N comments"', src: 'VoteButton.jsx:29; GalleryCard.jsx:211-230; galleryUtils.js:129-132' },
    consumes: isKind('c:voteButton', 'c:views', 'c:comments'), kind: true, same: () => true,
    note: 'VOTES PRINT TWICE in the product: the gold badge over the picture (GalleryCard.jsx:101) and the vote button\'s text; the fragment prints them once, as text in one comma line, with no vote control. Views/comments have no singular ("1 views")' },
  'card:share': { product: { text: 'Share', src: 'ghost Button, title "Share this dossier"; "Copied" after, GalleryCard.jsx:39-42,219-226' }, consumes: isKind('c:share') },
  emptyLead: { product: null, note: `the key exists, never printed: ${en('emptyTitle').src} "${EN.emptyTitle}" (SOURCE h)` },
  'fw:h2': { product: null, note: '(b) printed by Create: FoundingWorlds.jsx:130' },
  'fw:prose': { product: null, row: 'RULED-1 G4 (as L10)',
    note: `ruled "Fork one of these curated settlements into your own draft, all deterministic from their seed."; the fragment prints the old line. Create ${fwSrc.includes('Fork one of these curated settlements into your own draft, all deterministic from their seed.') ? 'already prints the ruled words (FoundingWorlds.jsx:133)' : 'does NOT print the ruled words'}` },
  'fw:alt': { product: null, note: '(b) Create: SampleCard.jsx:37 "A {tier} of the kind {name} is"' },
  'fw:name': { product: null, note: '(b) Create: data/sampleSettlements.js' },
  'fw:meta': { product: null, row: 'RULED-1 G3 (by its form)', note: 'the same "Tier · Terrain" form G3 rules to "Village, Mountain"' },
  'fw:teaser': { product: null, note: '(b) Create: data/sampleSettlements.js teasers' },
  'fw:visit': { product: null, note: '(b) Create: SampleCard.jsx:91 "Visit {name}" ("Visiting…" while it forks)' },
};
for (const [head, PH] of Object.entries(GROUP_MAP)) {
  PAIR[`group:${head}`] = {
    product: { text: `${title(PH)}: ${(productGroups[PH] || []).join(', ')}`, src: `${head === 'Surface' ? 'literals GallerySidebar.jsx:98-103' : 'GallerySidebar.jsx:21-42,80-95; labels SOURCE g4'}; head uppercase by CSS` },
    row: head === 'Size' ? SIZE_ROW : undefined,
    consumes: ({ line, kind }) => kind === `head:${PH}` || kind === `val:${PH}`,
    same: (it) => it.text.toLowerCase() === PH.toLowerCase() && [...it.values].sort().join('|') === [...(productGroups[PH] || [])].sort().join('|'),
    group: PH,
  };
}

// ── pair the fragments ──────────────────────────────────────────────────────────────────────────────────────────
const FRAGS = { L: 'gallery-new.html', E: 'gallery-empty-new.html' };
const rows = new Map(); // key -> merged row, in first-seen order (L first, then E)
const fragItems = {};
for (const [state, file] of Object.entries(FRAGS)) {
  fragItems[state] = extract(read(path.join(SAMPLES, file)));
  for (const it of fragItems[state]) {
    const k = it.key.endsWith(':#card') ? null : it.key;
    if (!k) continue;
    const r = rows.get(k) || { key: k, texts: [], states: new Set(), values: it.values, checked: new Set(), how: it.how, first: it };
    if (!r.texts.includes(it.text)) r.texts.push(it.text);
    r.states.add(state);
    for (const c of it.checked || []) r.checked.add(`${c} (${state})`);
    rows.set(k, r);
  }
}
// cards per fragment, for the maker note
const cardCount = (st, p) => fragItems[st].filter((i) => i.key === `${p}:#card`).length;

const norm = (s) => ws(String(s)).toLowerCase();
function markOf(r, P) {
  if (!P) return '?';
  if (P.row) return 'RULED';
  if (!P.product) return 'SAMPLE-NEW';
  if (P.same) return P.same({ text: r.texts[0], values: r.values }) ? 'SAME' : "THE PRODUCT'S";
  return norm(r.texts[0]) === norm(P.product.text) ? 'SAME' : "THE PRODUCT'S";
}
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const tableRows = [];
for (const r of rows.values()) {
  const P = PAIR[r.key];
  const mark = markOf(r, P);
  let frag = r.key.startsWith('group:') ? `${r.texts[0]}: ${r.values.join(', ')}` : r.texts.join(' / ');
  if (r.how) frag += ` _(${r.how})_`;
  if (/^(card|fw):/.test(r.key)) frag = `${r.key.split(':')[1].toUpperCase()}: ${frag}`;
  const notes = [];
  if (P?.row) notes.push(P.row);
  if (P?.product?.src) notes.push(P.product.src);
  if (P?.consumes) notes.push(printedNote(P.consumes)); else if (P?.product) notes.push('not in the capture (spoken name, placeholder or alt)');
  if (P?.note) notes.push(P.note);
  if (r.key.startsWith('group:')) {
    const PH = P?.group, fv = r.values, pv = productGroups[PH] || [];
    if (P && norm(r.texts[0]) !== norm(PH)) notes.push(`UNRULED DIFFERENCE in the head, not newer: the fragment takes Create's label ("${r.texts[0]}", samples/gallery/WORDS.md kind b), the product prints "${title(PH)}"`);
    if (fv.join('|') !== pv.join('|') && [...fv].sort().join('|') === [...pv].sort().join('|')) notes.push('same words, ORDER DIFFERS (the fragment takes Create\'s order)');
    const fi = Object.keys(GROUP_MAP).indexOf(r.texts[0]), pi = productHeadOrder.indexOf(PH);
    if (fi !== pi) notes.push(`group position: fragment ${fi + 1}, product ${pi + 1}`);
    if (PH === 'MAGIC') notes.push('the product\'s DOM text is lowercase ("none", "low"), capitalised by CSS (SOURCE g4)');
    if (r.checked.size) notes.push(`ticked in the drawing: ${[...r.checked].join(', ')}`);
    notes.push('drawn twice in each fragment (phone fold, side column): one row');
  }
  if (r.key === 'card:maker') notes.push(`${cardCount('L', 'card')} cards drawn, ${r.texts.length} with a maker line (the other stands for a maker with no public name)`);
  if (r.key === 'fw:teaser') notes.push(r.texts.every((t) => createTeasers.includes(t)) ? 'each the same as Create\'s teaser' : 'DIFFERS from Create\'s teasers');
  if (/^card:/.test(r.key) || r.key === 'fw:name' || r.key === 'fw:alt') notes.push('stand-in data: paired as a kind, not by value');
  const prodText = P?.product ? P.product.text : '(nothing)';
  tableRows.push(`| [${[...r.states].join(' ')}] ${esc(frag)} | ${esc(prodText)} | ${mark} | ${esc(notes.join('; '))} |`);
}

// ── GONE: product lines no fragment string consumes (F is read against the listed drawing: it is the filtered page) ──
const consumerState = { L: 'L', E: 'E', F: 'L' };
const GONE_MAP = [
  { test: (l) => l === EN.eyebrow.toUpperCase(), label: 'FROM THE COMMUNITY', base: EN.eyebrow, src: `${en('eyebrow').src}; uppercase by CSS`, note: 'the eyebrow; no ruling row' },
  { test: (l, k) => k === 'c:badgeVote', label: 'N votes (gold badge over the picture)', base: '"N votes"', src: 'GalleryCard.jsx:101', note: 'the first of the vote count\'s two printings' },
  { test: (l, k) => k === 'c:date', label: 'Nov 1, 2026 (card date)', base: 'updatedAt || publishedAt, e.g. "Dec 8, 2026"', src: 'GalleryCard.jsx:211-230' },
  { test: (l) => l === EN.emptyBody, label: EN.emptyBody, base: EN.emptyBody, src: `${en('emptyBody').src}`, note: 'RULED-4 GL1 ruled these very words; the drawing drops the line' },
  { test: (l) => l === '×', label: '×', base: '× (aria-label "Dismiss the gallery invitation")', src: 'GalleryList.jsx:178-182' },
  { test: (l) => /^\d+ public settlements?$/.test(l), label: '0 public settlements (empty page)', base: 'N public settlements', src: 'GalleryTopbar.jsx:98', note: 'the empty drawing cuts the count' },
  { test: (l) => l === EN.emptyFilteredBody, label: EN.emptyFilteredBody, base: EN.emptyFilteredBody, src: en('emptyFilteredBody').src, note: 'state not drawn (filtered, nothing found)' },
  { test: (l) => l === EN.clearFilters, label: EN.clearFilters, base: EN.clearFilters, src: `${en('clearFilters').src}; GalleryList.jsx:186-193`, note: 'state not drawn (filtered, nothing found)' },
];
const gone = new Map();
for (const key of Object.keys(KIND)) {
  const st = key[0], cs = consumerState[st];
  const preds = [...rows.values()].filter((r) => r.states.has(cs)).map((r) => PAIR[r.key]?.consumes).filter(Boolean);
  for (const { line, kind } of KIND[key]) {
    if (preds.some((p) => p({ line, kind }))) continue;
    const g = GONE_MAP.find((x) => x.test(line, kind)) || { label: line, base: line, src: '', note: 'NO PAIRING in the map' };
    const e = gone.get(g.label) || { ...g, in: new Set() };
    e.in.add(key); gone.set(g.label, e);
  }
}
// "Forge your own" prints twice on the empty page; the head's printing pairs with the fragment's one.
const forgeE = KIND.E1440.filter((o) => o.line === EN.forgeYourOwn).length;
if (forgeE > 1) gone.set('forge2', { label: 'Forge your own (second printing, in the invitation box)', base: EN.forgeYourOwn, src: 'primary Button, GalleryList.jsx:195-201', note: 'the drawing keeps one gold action, in the head', in: new Set(['E1440', 'E390']) });
// card lines the capture's stub listings do not carry (SOURCE, the card table)
const GONE_EXTRA = [
  { label: '141 pop. (population in the card meta)', base: 'Town / 2,392 pop. / Riverside', src: 'GalleryCard.jsx:43-47', note: 'printed by the capture; the drawing\'s meta has no population', in: printedIn(isKind('c:meta')) },
  { label: '(description, 2-line clamp)', base: 'item.description', src: 'GalleryCard.jsx:174-190', note: 'when the listing has one; the capture\'s stubs have none' },
  { label: '(reactions, top 3 with a count)', base: 'e.g. "Worth exploring" 3', src: 'GalleryReactionChips.jsx:63-92; data/galleryReactionVocab.js:22-27', note: 'when a listing has reactions; RULED-1 G2 rules the names' },
  { label: '(Living world N)', base: '"Living world 72"', src: 'AlivenessBadge.jsx at the base, lines 66 to 92', note: 'only when stamped' },
];
const inList = (g) => [...(g.in || [])];
const goneRows = [...gone.values(), ...GONE_EXTRA].map((g) =>
  `| _(not in the fragment)_ | ${esc(g.label === g.base ? g.base : `${g.base} [${g.label}]`)} | GONE | ${esc([g.src, inList(g).length ? `printed ${inList(g).join(', ')}` : 'not in the capture', g.note].filter(Boolean).join('; '))} |`);

// ── write ───────────────────────────────────────────────────────────────────────────────────────────────────────
const lists = (mark) => [...rows.values()].filter((r) => markOf(r, PAIR[r.key]) === mark);
const sampleNew = lists('SAMPLE-NEW').map((r) => `- [${[...r.states].join(' ')}] ${r.key.includes(':') && !r.key.startsWith('tab:') ? `${r.key}: ` : ''}${r.texts.join(' / ')}`);
const goneList = [...gone.values(), ...GONE_EXTRA].map((g) => `- ${g.label} (${inList(g).length ? inList(g).join(', ') : 'conditional; not in the capture'})`);
const counts = {};
for (const r of rows.values()) { const m = markOf(r, PAIR[r.key]); counts[m] = (counts[m] || 0) + 1; }
counts.GONE = goneRows.length;

const md = `# The Gallery's words: the fragment beside the product (part 0)

Written by \`${COMMAND}\` (run from the repository's root; no build, no browser). Do not edit by hand: change the
script's map and run it again.

Inputs: the fragments \`${SAMPLES}/${FRAGS.L}\` ([L], listed, filter Town on) and \`${FRAGS.E}\` ([E], empty); the
product's printed text \`${rel(PART0)}/text-{L,E,F}-{1440,390}.txt\`; \`src/copy/en.js\` gallery keys; \`src/data/sampleSettlements.js\`;
\`src/components/generate/FoundingWorlds.jsx\`. Sources and line numbers otherwise from \`part0/SOURCE.md\` (tables g, h and the card
table). Rulings: \`words/RULED-1.md\` to \`RULED-10.md\` (rows that name the Gallery: RULED-1 G1, G3, G4 (as L10), G6, G2 for
the reactions; RULED-4 GL1; RULED-10 S1-S6 for "Size"). G5 (the footer) is in neither the fragments nor the capture.

How it pairs: the script reads every visible string of each fragment top to bottom (text, option, summary, button,
placeholder, alt, aria-label); each filter group is one row (its head and its values; each fragment draws the groups
twice, phone fold and side column); card strings are stand-in data and pair as KINDS (alt, name, meta, facts, maker,
figures, Share), not by value. The pairing is a small HAND-WRITTEN MAP in the script (\`PAIR\`: fragment kind -> product
string, source, ruling row). The mark is computed from it: a ruling row governs -> RULED (the ruled words hold, whatever
either side prints); no product string -> SAMPLE-NEW; identical (for a card kind: the same kind of line) -> SAME; else
THE PRODUCT'S. GONE = a product line in the capture that no paired fragment string accounts for (F, the filtered page
with nothing found, is read against the listed drawing, which is the filtered page with results), plus four card lines
from SOURCE's card table that the capture's stubs do not show. The product's strings are the source's (base) words;
the capture prints the group heads and the eyebrow in capitals by CSS.

Two notes the table carries: the product's CARD prints terrain differently from its FILTER ("Riverside" / "River" on
the card, "River Valley" on the filter; SOURCE g4), and it prints the VOTE COUNT TWICE (badge over the picture, and
the vote button). Two rows are marked THE PRODUCT'S though the product's line is not newer, only different and unruled
(the head "Cultural tradition" against "Culture"; the tabs' spoken name): they are flagged UNRULED DIFFERENCE.

Marks: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ')}.

| Fragment string | Product string (base) | Mark | Row/source |
|---|---|---|---|
${tableRows.join('\n')}
${goneRows.join('\n')}

## SAMPLE-NEW rows

${sampleNew.join('\n')}

## GONE rows

${goneList.join('\n')}
`;
if (OUT === '-') process.stdout.write(md); else { fs.writeFileSync(OUT, md); console.log(`wrote ${rel(OUT)}: ${Object.entries(counts).map(([k, v]) => `${k} ${v}`).join(', ')}`); }
