/**
 * THE TOWN'S WORDS: THE SORTS AND THE CLASSING (PLAIN MEASURE 2, unit 2). Read by `town-words.mjs`; see its head.
 *
 * Each sort is a rule over one printed line of a town's content. A line may carry several sorts. THE RULES ARE
 * HEURISTICS: a sort's count is the count of lines its rule meets, and its head examples are read by hand in
 * TOWN-WORDS.md, where a rule that meets lines of plain English is said so.
 */
import fs from 'node:fs';
import path from 'node:path';

/** [id, name, test]. The test returns the matched span (a string) or null. */
const m = (re) => (t) => { const x = t.match(re); return x ? x[0] : null; };
export const SORTS = [
  ['K1', 'a raw key: a lower_snake token', m(/\b[a-z][a-z0-9]*_[a-z0-9_]+\b/)],
  ['K2', 'a raw key: a camelCase token', m(/\b[a-z]{2,}[A-Z][a-z]+[A-Za-z]*\b/)],
  ['K3', 'a raw key: an UPPER_SNAKE token or an enum in capitals', m(/\b[A-Z]{2,}(?:_[A-Z0-9]+)+\b|\b(?!(?:DM|NPC|NPCs|AI|PC|GM|HP|AC|XP|OK|II|III|IV|VI|VII|VIII|IX|XI|XII)\b)[A-Z]{4,}\b/)],
  ['K4', 'a raw id: a word and a number joined (npc-12, house_3) or a long hex', m(/\b[a-z]+[-_]\d+\b|\b[0-9a-f]{10,}\b/)],
  ['U1', 'an underscore', m(/_/)],
  ['S1', 'a slash between two words', m(/(?<![\w:/.])\p{L}{2,}\/\p{L}{2,}(?![\w/.])/u)],
  ['B1', 'a bracketed cause or condition after an entry\'s name', m(/\p{L}\s*\((?=[^)]*\p{L})[^()]{2,80}\)(?=\s*$|\s*[,;·]|\s+\p{Lu})/u)],
  ['B2', 'a count in brackets after a name', m(/\p{L}\s*\(\d+\)/u)],
  ['C1', 'a label and a colon where a sentence belongs (a label of one to three words)', m(/^\p{Lu}[\p{L}’'/-]*(?: [\p{L}’'/-]+){0,2}:\s+\S/u)],
  ['C2', 'two or more labelled fields run into one line', (t) => { const x = t.match(/(?:^|\s)\p{Lu}[\p{L}’' ]{0,24}:\s/gu); return x && x.length >= 2 ? x.join('|') : null; }],
  ['C3', 'a label with a colon and nothing after it', m(/^[\p{Lu}][\p{L} ]{1,30}:$/u)],
  ['O1', 'an office printed as a membership', m(/\bmembers? of (?:the )?\p{Lu}[\p{L} ]{2,40}/u)],
  ['D1', 'a middle dot joining a name and a state', m(/\S\s*·\s*\S/)],
  ['A1', 'an arrow standing for a word', m(/[→⟶⇒↦]/)],
  ['A2', 'a control\'s glyph printed in a line (▲ ▼ ▸ ▾ ↳ ↑ ↓)', m(/[▲▼▸▾▴▶◀↳↑↓]/)],
  ['M1', 'the machinery named (simulation, generator, seed, engine, pipeline, algorithm, reroll, modifier, threshold)', m(/\b(?:simulat\w*|generator|generated|seeds?|engine|pipeline|algorithm|slider|re-?roll\w*|RNG|modifier|multiplier|baseline|threshold|config\w*|parameter|metric|variable|the model)\b/i)],
  ['M2', 'the machinery\'s judgment words (survey, judged, assessed, re-run, recorded, computed)', m(/\b(?:first survey|judged|assessed|re-run|not re-run|recorded for|computed|calculated|derived|estimated at)\b/i)],
  ['V1', 'the app speaks to the reader (you, your, yours)', m(/\b(?:you|your|yours)\b/i)],
  ['V2', 'the DM or the players named in a town\'s line', m(/\b(?:the DM|DMs?|GM|players?|player view|the party|PCs?)\b/)],
  ['V3', 'a part of the screen named (a tab, section, panel, button, badge, pill, drawer, bar, this page)', m(/\b(?:the [\p{L} ]{1,20} tab|tabs?|section|panel|button|badge|pill|drawer|each bar|a longer bar|this page|this list|click|tap)\b/iu)],
  ['N1', 'a figure with more places than a person would say', m(/\b\d+\.\d{2,}\b/)],
  ['N2', 'a large figure without its comma', m(/(?<![\d,.])\d{5,}(?![\d,.])/)],
  ['N3', 'a score out of a total (58/100)', m(/\b\d+\s?\/\s?\d+\b/)],
  ['N4', 'a signed modifier (+2, -15%)', m(/(?:^|[\s(])[+\-−]\d+(?:\.\d+)?%?(?=[\s),]|$)(?!\s+more\b)/)],
  ['N5', 'a line that is only a figure', m(/^[+\-−]?\d[\d,]*(?:\.\d+)?%?$/)],
  ['P1', 'a placeholder for a missing value (a dash, none, unknown, n/a, ?)', m(/^(?:[-\u2013\u2014]|n\/a|N\/A|none|None|unknown|Unknown|TBD|\?)$/)],
  ['P2', 'a leak: undefined, null, NaN, [object Object]', m(/\bundefined\b|\bnull\b|\bNaN\b|\[object Object\]|\bInfinity\b/)],
  ['P3', 'an unfilled template ({x}, ${x}, [x], <x>)', m(/\{[^}]{1,40}\}|\$\{|\[[a-z_]{2,30}\]|<[a-z]+>/)],
  ['L1', 'a line that starts in lower case (a key humanized, or a fragment)', m(/^[a-z]\S*/)],
  ['G1', 'a built seam: a space before a stop or comma', m(/\S\s+[,.;:!?](?=\s|$)/)],
  ['G2', 'a built seam: a word doubled', m(/\b(\p{L}{2,})\s+\1\b/iu)],
  ['G3', 'a built seam: "a" before a vowel sound', m(/\b[Aa] (?!(?:one|once|uni|use|usu|uto|eu|ewe|ubi|u-))[aeiouAEIOU]\p{L}*/u)],
  ['G4', 'a built seam: a plural against one (1 houses, (s))', m(/\b1 (?!(?:of|in|per|or|to|and)\b)\p{L}+s\b|\(s\)/u)],
  ['T1', 'a list cut short with "+N more"', m(/\+\d+ more\b/)],
  ['N6', 'a unit cut short (18y ago, 16 pop., 3d)', m(/\b\d+\s?(?:y|yr|yrs|d|mo|wk|h)\b(?!['’])|\bpop\.(?=\s|$)/)],
];

const MIXED = /^(DATA|DOMAIN-DISPLAY|NOT-IN-APP)/;
const norm = (s) => s.replace(/\{long-dash\}/g, '\u2014').replace(/\{en-dash\}/g, '\u2013').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase();

function appMatcher(HERE) {
  const rows = JSON.parse(fs.readFileSync(path.join(HERE, 'census.json'), 'utf8'));
  const exact = new Map();
  const templates = [];
  const catalog = new Set();
  for (const r of rows) {
    if (MIXED.test(r.surface) || r.kind === 'NOT-PRINTED') { if (/^(DATA|DOMAIN-DISPLAY)/.test(r.surface) && r.text) catalog.add(norm(r.text)); continue; }
    const t = norm(r.text || '');
    if (!t) continue;
    if (t.includes('{·}') || /\{\w+\}/.test(t)) {
      const lit = t.split(/\{·\}|\{\w+\}/);
      const letters = lit.join('').replace(/[^a-z]/g, '').length;
      if (letters >= 6) templates.push([new RegExp('^' + lit.map((p) => p.replace(/[.*+?^$()|[\]\\{}]/g, '\\$&')).join('.{1,60}?') + '$'), r, letters]);
    } else if (!exact.has(t)) exact.set(t, r);
  }
  const labels = new Set([...exact].filter(([k, r]) => r.kind === 'LABEL' && k.length >= 2 && k.split(' ').length <= 4 && /^[a-z]/.test(k)).map(([k]) => k));
  const isApp = (line) => {
    const t = norm(line);
    if (exact.has(t)) return ['APP-EXACT', exact.get(t)];
    for (const [re, r, letters] of templates) if (letters >= t.replace(/[^a-z]/g, '').length * 0.5 && re.test(t)) return ['APP-TEMPLATE', r];
    return null;
  };
  return { isApp, labels, catalog };
}

/** F1, built from the census: a line that opens with one of the app's own labels (one to four words) and runs on into
 * the town's words with no stop between them: a new capital follows, or a short value (three words or fewer). A line
 * that is itself a row of the town's catalog (a power's name) is not one. */
function labelRunOn(labels, catalog) {
  return (t) => {
    if (catalog.has(norm(t))) return null;
    const w = t.split(' ');
    for (let k = Math.min(4, w.length - 1); k >= 1; k--) {
      const head = w.slice(0, k).join(' ');
      if (/[:.!?]$/.test(head)) return null;
      if (labels.has(norm(head)) && (/^[\p{Lu}"“‘']/u.test(w[k]) || (w.length - k <= 3 && /^\p{L}/u.test(w[k])))) return head + ' ' + w[k];
    }
    return null;
  };
}

/** A long dash or an en dash is written as the census writes it: no long dash stands in a pushed file. */
const dash = (t) => String(t).replace(/\u2014/g, '{long-dash}').replace(/\u2013/g, '{en-dash}');
const short = (t, span) => {
  if (t.length <= 170) return t;
  const i = Math.max(0, t.indexOf(span) - 60);
  return (i > 0 ? '…' : '') + t.slice(i, i + 170) + (i + 170 < t.length ? '…' : '');
};

export function classAll({ OUT, HERE, TREE, SHARDS }) {
  const { isApp, labels, catalog } = appMatcher(HERE);
  const SORTS_ALL = [...SORTS, ['F1', 'an app label run into the town\'s line with no stop (How they deal Gives…)', labelRunOn(labels, catalog)]];
  const appMemo = new Map();
  const app = (l) => { if (!appMemo.has(l)) appMemo.set(l, isApp(l)); return appMemo.get(l); };
  let towns = 0; const failed = [];
  const errors = new Map(); // where -> towns
  const lineTotals = { app: 0, town: 0, chrome: 0 };
  const townLines = new Set(); // every distinct line of the town's content, normalized
  const whereTotals = new Map(); // where -> town lines
  // per sort: towns Set, lines count, texts Map(text -> {towns:Set, where:Map, span})
  const S = new Map(SORTS_ALL.map(([id]) => [id, { towns: new Set(), lines: 0, texts: new Map(), where: new Map() }]));
  const files = fs.readdirSync(OUT).filter((f) => /^lines-\d+\.jsonl$/.test(f)).sort();
  for (const f of files) {
    for (const raw of fs.readFileSync(path.join(OUT, f), 'utf8').split('\n')) {
      if (!raw.trim()) continue;
      const rec = JSON.parse(raw);
      if (rec.error) { failed.push(`${rec.key}: ${rec.error}`); continue; }
      towns++;
      for (const [whereFull, text] of rec.lines) {
        const where = whereFull.replace(/#title$/, ' (title)');
        if (text.startsWith('!ERROR')) { const e = errors.get(where) || new Set(); e.add(rec.key); errors.set(where, e); continue; }
        // a toggle's glyph at a line's edge is the screen's chrome; a line of chrome alone is set apart
        const bare = text.replace(/^[▲▼▸▾▴▶◀\s]+|[▲▼▸▾▴▶◀\s]+$/gu, '');
        if (!/[\p{L}\p{N}]/u.test(bare) && !/^[-\u2013\u2014]$/.test(bare)) { lineTotals.chrome++; continue; }
        if (app(bare)) { lineTotals.app++; continue; }
        lineTotals.town++;
        townLines.add(norm(bare));
        whereTotals.set(where, (whereTotals.get(where) || 0) + 1);
        for (const [id, , test] of SORTS_ALL) {
          const span = test(bare);
          if (!span) continue;
          const s = S.get(id);
          s.towns.add(rec.key); s.lines++;
          s.where.set(where, (s.where.get(where) || 0) + 1);
          let x = s.texts.get(bare);
          if (!x) { x = { towns: new Set(), where: new Map(), span }; s.texts.set(bare, x); }
          x.towns.add(rec.key); x.where.set(where, (x.where.get(where) || 0) + 1);
        }
      }
    }
  }
  const ranked = SORTS_ALL.map(([id, name]) => ({ id, name, ...S.get(id) })).sort((a, b) => b.towns.size - a.towns.size || b.lines - a.lines);
  const topWhere = (mp, n) => [...mp].sort((a, b) => b[1] - a[1]).slice(0, n);

  // town-words.tsv: per sort, its 60 most met texts (by towns), each with its places
  const tsv = ['sort\tname\ttowns\twheres\ttext'];
  for (const r of ranked) {
    const texts = [...r.texts].sort((a, b) => b[1].towns.size - a[1].towns.size || a[0].localeCompare(b[0])).slice(0, 60);
    for (const [t, x] of texts) tsv.push([r.id, r.name, x.towns.size, topWhere(x.where, 3).map(([w, c]) => `${w}:${c}`).join(' '), short(t, x.span).replace(/\t/g, ' ')].join('\t'));
  }
  fs.writeFileSync(path.join(HERE, 'town-words.tsv'), dash(tsv.join('\n')) + '\n');

  // the whole table, every text, to the out directory (not committed)
  const full = ['sort\ttowns\twheres\ttext'];
  for (const r of ranked) for (const [t, x] of r.texts) full.push([r.id, x.towns.size, topWhere(x.where, 5).map(([w, c]) => `${w}:${c}`).join(' '), t.replace(/\t/g, ' ')].join('\t'));
  fs.writeFileSync(path.join(OUT, 'town-words-full.tsv'), full.join('\n') + '\n');

  const md = [];
  md.push('# The town\'s words: counts by sort (by rule)', '');
  md.push(`Tree: ${TREE}. Towns read: ${towns} of the golden master's 525 (${SHARDS} shards); failed to generate: ${failed.length}.`);
  md.push(`Lines read (each printed line once per town and place): ${lineTotals.app + lineTotals.town + lineTotals.chrome}; a control's glyph alone (chrome, set apart): ${lineTotals.chrome}; the app's own words (a census row of the app's surfaces, set apart, not classed): ${lineTotals.app}; THE TOWN'S CONTENT: ${lineTotals.town}.`, '');
  md.push('## By sort, most towns first', '', '| rank | sort | what | towns | lines | distinct texts | where it prints most (lines) |', '|---|---|---|---|---|---|---|');
  ranked.forEach((r, i) => md.push(`| ${i + 1} | ${r.id} | ${r.name} | ${r.towns.size} | ${r.lines} | ${r.texts.size} | ${topWhere(r.where, 4).map(([w, c]) => `${w} ${c}`).join('; ')} |`));
  md.push('', '## Three examples of each sort, as printed (the texts met in most towns)', '');
  for (const r of ranked) {
    const ex = [...r.texts].sort((a, b) => b[1].towns.size - a[1].towns.size || a[0].localeCompare(b[0])).slice(0, 3);
    md.push(`- **${r.id}** (${r.towns.size} towns): ` + (ex.map(([t, x]) => `"${short(t, x.span).replace(/\|/g, '\\|')}" (${x.towns.size} towns; ${topWhere(x.where, 1)[0][0]})`).join('; ') || 'none'));
  }
  // THE WHOLE TABLE: every sort met at least once, by every place it prints (lines)
  const live = ranked.filter((r) => r.lines);
  const places = [...whereTotals].sort((a, b) => b[1] - a[1]).map(([w]) => w);
  md.push('', '## The whole table: lines by sort and place', '', `| place | ${live.map((r) => r.id).join(' | ')} |`, `|---|${live.map(() => '---').join('|')}|`);
  for (const w of places) md.push(`| ${w} | ${live.map((r) => r.where.get(w) || 0).join(' | ')} |`);
  md.push('', '## Where the town\'s content prints (lines)', '', '| where | lines |', '|---|---|');
  for (const [w, c] of [...whereTotals].sort((a, b) => b[1] - a[1])) md.push(`| ${w} | ${c} |`);
  md.push('', '## Places that failed to render (towns)', '');
  if (!errors.size) md.push('None.');
  for (const [w, set] of errors) md.push(`- ${w}: ${set.size} towns`);
  if (failed.length) md.push('', '## Towns that failed to generate', '', ...failed.map((f) => `- ${f}`));
  fs.writeFileSync(path.join(HERE, 'town-words-counts.md'), dash(md.join('\n')) + '\n');
  splitMixed({ HERE, OUT, TREE, townLines, towns });
  console.log(`town-words: ${towns} towns; town lines ${lineTotals.town}; app lines ${lineTotals.app}; ${ranked.slice(0, 5).map((r) => `${r.id} ${r.towns.size}`).join(', ')}`);
}

/**
 * THE CENSUS'S TWO MIXED SURFACES SPLIT (DATA, DOMAIN-DISPLAY). A row is PRINTED-IN-A-TOWN when its text is a line of
 * the town's content as printed in at least one town read, or stands inside one (a row of twelve letters or more; a
 * row with built parts by its longest plain part of twelve or more). Every other row is NOT-SEEN in these towns: the
 * app's own words of those files, or the town's catalog that these towns did not draw, or a view not read (a player's
 * view, a free account, an edit). Writes `census-mixed-split.tsv` (census id, surface, kind by rule, split, file, line)
 * and the counts into `town-words-counts.md`'s tail.
 */
function splitMixed({ HERE, OUT, TREE, townLines, towns }) {
  const rows = JSON.parse(fs.readFileSync(path.join(HERE, 'census.json'), 'utf8')).filter((r) => /^(DATA|DOMAIN-DISPLAY)/.test(r.surface));
  const big = '\n' + [...townLines].join('\n') + '\n';
  const out = ['id\tsurface\tkind\tsplit\tfile\tline'];
  const tally = new Map();
  for (const r of rows) {
    const t = norm(r.text || '');
    let split = 'NOT-SEEN';
    if (t && townLines.has(t)) split = 'PRINTED-IN-A-TOWN';
    else if (t) {
      const parts = t.split(/\{·\}|\{\w+\}/).map((x) => x.trim()).filter((x) => x.replace(/[^a-z]/g, '').length >= 12).sort((a, b) => b.length - a.length);
      if (parts.length && big.includes(parts[0])) split = 'PRINTED-IN-A-TOWN';
    }
    const surf = r.surface.split('(')[0];
    const k = `${surf}\t${r.kind}\t${split}`;
    tally.set(k, (tally.get(k) || 0) + 1);
    out.push([r.id, surf, r.kind, split, r.file, r.line].join('\t'));
  }
  fs.writeFileSync(path.join(HERE, 'census-mixed-split.tsv'), out.join('\n') + '\n');
  const md = ['', '## The census\'s two mixed surfaces, split by what the towns print', '',
    `Tree: ${TREE}; ${towns} towns. A row is PRINTED-IN-A-TOWN when its text is printed as a town's content in at least one town (exactly, or standing inside a printed line); NOT-SEEN otherwise (the app's own words of those files, or catalog these towns did not draw, or a view not read). Kind is the census's, by rule. Rows: \`census-mixed-split.tsv\`.`, '',
    '| surface | kind | printed in a town | not seen | all |', '|---|---|---|---|---|'];
  const keys = [...new Set([...tally.keys()].map((k) => k.split('\t').slice(0, 2).join('\t')))].sort();
  const sum = { p: 0, n: 0 };
  for (const k of keys) {
    const p = tally.get(`${k}\tPRINTED-IN-A-TOWN`) || 0; const n = tally.get(`${k}\tNOT-SEEN`) || 0;
    sum.p += p; sum.n += n;
    md.push(`| ${k.split('\t')[0]} | ${k.split('\t')[1]} | ${p} | ${n} | ${p + n} |`);
  }
  md.push(`| ALL | | ${sum.p} | ${sum.n} | ${sum.p + sum.n} |`);
  fs.appendFileSync(path.join(HERE, 'town-words-counts.md'), md.join('\n') + '\n');
}
