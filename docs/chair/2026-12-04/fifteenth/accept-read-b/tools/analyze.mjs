#!/usr/bin/env node
/**
 * ACCEPT READ B (2026-12-04) — THE MACHINE BESIDE THE READER, brought up from the cold-read pilot's analyze.mjs:
 *   node analyze.mjs <line out> <prod out> <plan.json> <window ids, comma-separated> > <report>
 * Reads only the render outputs (and, for the culture word tables, the line's src/data/cultureOfficeTitles.js).
 * Per town: (1) the headline facts; (2) the owner-versus-players diff (players-only lines; a label printed with two
 * values); (3) every count printed beside a list, against the list; (4) each configured setting's presence on every
 * surface (tier, population, culture, magic, government, crisis) and the word scan for magic when it is switched off;
 * (5) the culture vocabulary (Christian-European worship and European civic words; other cultures' office words), each
 * hit classed against point 127's named rows; (6) the PDF against the page (facts each surface prints); (7) negation
 * candidates ("no X" beside X); (8) raw keys, placeholders, cut sentences and console errors on BOTH trees; (9) (S2)
 * per view, the line's page against production's; (10) one person, two titles (owner vs players; two seats). Then, per
 * window, the sentences repeated across its towns (sameness: queued, never a stop). Every list capped, with its count.
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const [LINE, PROD, PLANF, IDS] = process.argv.slice(2);
const PLAN = JSON.parse(readFileSync(PLANF, 'utf8'));
const ids = IDS ? IDS.split(',') : PLAN.map((r) => r.id);
const out = [];
const P = (...x) => out.push(x.join(' '));
const cap = (xs, n) => (xs.length > n ? [...xs.slice(0, n), `… (${xs.length - n} more)`] : xs);
const rd = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : null);
const js = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null);
const flat = (w) => (w ? [...w.chrome.map((l) => ({ ...l, view: '(chrome)' })), ...w.views.flatMap((v) => v.lines.map((l) => ({ ...l, view: v.name })))] : []);
const sentencesOf = (line) => line.split(/(?<=[.!?…])\s+(?=["'“‘(A-Z])/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 6);
const pdfLines = (t) => (t ? t.split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean) : []);

function load(dir, id) {
  const d = join(dir, id);
  const rec = js(join(d, 'record.json'));
  const owner = js(join(d, 'owner.json'));
  const player = js(join(d, 'player.json'));
  return {
    rec, t: rec?.town, ownerW: owner, playerW: player,
    owner: flat(owner), player: flat(player),
    session: (rd(join(d, 'session.txt')) || '').split('\n').filter((l) => l && !l.startsWith('## ')),
    draft: pdfLines(rd(join(d, 'draft_brief.txt'))), canon: pdfLines(rd(join(d, 'canon_dossier.txt'))),
    ownerErr: rd(join(d, 'owner.errors.txt')) || '', playerErr: rd(join(d, 'player.errors.txt')) || '',
    fp: [rd(join(d, 'owner.fingerprint')), rd(join(d, 'player.fingerprint')), rd(join(d, 'pdf.fingerprint'))].map((x) => (x || '').split('\n')[0]),
  };
}
const surfacesOf = (x) => [['owner', x.owner.map((l) => [l.view, l.text])], ['player', x.player.map((l) => [l.view, l.text])], ['session', x.session.map((l) => ['session', l])], ['draftPDF', x.draft.map((l) => ['pdf', l])], ['canonPDF', x.canon.map((l) => ['pdf', l])]];

// ── word lists ──
const MAGIC = /\b(magic\w*|arcane|wizard\w*|sorcer\w*|spell\w*|enchant\w*|mage|mages|magus|magi|witch\w*|warlock\w*|runes?|runic|alchem\w*|potions?|occult|mystic\w*|divination|diviners?|necroman\w*|hex(es|ed)?|curse[sd]?|cursed|ley|scry\w*|summon\w*|elemental\w*|familiars?|wands?|golems?|undead|lich\w*|vampir\w*|dragons?|demons?|fey|faerie\w*|fae|elves|elf|elven|dwarf\w*|dwarves|orcs?|goblins?|trolls?|ogres?|giants?|wyverns?|griffons?|griffins?|basilisks?|ghouls?|wraiths?|spectres?|specters?|ghosts?|zombies?|artific\w*|enchanter\w*|thaumat\w*|planar|portal\w*|teleport\w*|astral|ethereal|mana)\b/i;
// governed vocabulary (src/domain/generationContentProfile.js :: TOPIC_PATTERNS at 9ef2cdc3a, copied; not exported there)
const TOPIC_PATTERNS = {
  human_trafficking: /\bhuman trafficking\b|\btrafficking networks?\b|\btraffic(?:ked|king) persons?\b/i,
  slavery: /\bslave(?:ry|s| market| trade)?\b|\benslaved\b|\bforced labo(?:u)?r\b|\bdebt bondage\b|\bcaptive trade\b/i,
  torture: /\btortur(?:e|ed|er|ing)\b|\bbreaking wheel\b|\brack chamber\b/i,
  hard_drugs: /\bopium\b|\bnarcotics?\b|\bhard drugs?\b/i,
};
// Christian-European worship and European civic words, each with its point-127 class (TABLE-127.md rows; RULINGS-127.md).
const WORSHIP = [
  [/\bchurch(es|yard)?\b/i, 'church', '127c (TABLE-127 C3: church in stored prose; ruling 127-2 Q1/Q2); on the Faith tab C1 was cured'],
  [/\bparish(es)?\b/i, 'parish', '127c (B5/B6; ruling 127-2 Q2); the Faith tab B1 was cured'],
  [/\bparishioners?\b/i, 'parishioner', '127c (B7; ruling 127-2 Q2)'],
  [/\becclesiastic\w*\b/i, 'ecclesiastical', '127c (B8 courts; "The Ecclesiastical Council" faction name: OWNER-VETO-127 §5c "Not yet")'],
  [/\bsexton\w*\b/i, 'sexton', '127c (A11)'],
  [/\bprelates?\b/i, 'prelate', '127c (A12)'],
  [/\bchaplains?\b/i, 'chaplain', '127c (A13)'],
  [/\b(vicar|pastor|reverend)s?\b/i, 'vicar/pastor/reverend', 'CURED by 127 (A1): a hit is NOT a named residue'],
  [/\b(arch)?bishops?\b/i, 'bishop', 'CURED by 127 as honorific (A5) and face form (A6): a hit needs its source'],
  [/\bdeans?\b/i, 'dean', 'CURED by 127 (A7/A8): a hit needs its source'],
  [/\bhospitallers?\b/i, 'hospitaller', 'CURED by 127 (A9)'],
  [/\bcathedrals?\b/i, 'cathedral', 'B3: display cured to "Great temple"; a stored hit needs its source'],
  [/\bfriar(y|ies|s)?\b/i, 'friary/friar', 'B4 cured at display ("Monastic house")'],
  [/\b(chapels?|priory|priories|priors?|deacons?|diocese\w*|cardinals?|popes?|papal|sacraments?|baptism\w*|sermons?|psalms?|gospels?|crusad\w*|templars?|inquisit\w*|clerics?)\b/i, 'other Christian-European', 'NOT in 127\'s rows: needs its source'],
  [/\b(abbots?|abbess\w*|abbey\w*|monaster\w*|monastic|monks?|nuns?|nunner\w*|almoners?|bailiffs?|mayors?)\b/i, 'KEEP words', 'KEEP by ruling 127-2 (A4, A10, A14, D4, D7, F1): not a stop'],
  [/\btithes?\b/i, 'tithe', 'KEPT by 127-2 Q3 / 127-6 ("Temple Tithes")'],
];
const CIVIC = [
  [/\b(lord mayor|aldermen|alderman|burgomasters?|doges?)\b/i, 'office role (127b)', '127b / U12 (TABLE-127 E1; ruling 127-1 item 2); "aldermen" in the council line is 127c (D5)'],
  [/\breeves?\b/i, 'reeve', 'role: 127b (E1); honorific/face cured by 127 (D2/D3)'],
  [/\b(goodman|goodwife)\b/i, 'goodman', 'CURED by 127 (D1)'],
  [/\b(sheriffs?|constables?|seneschals?|chamberlains?|burghers?|burgess\w*|knights?|squires?|barons?|baroness\w*|earls?|dukes?|duchess\w*|marquis|viscounts?|counts?|countess\w*|thanes?|thegns?|jarls?|boyars?|voivodes?|tsars?|czars?|emirs?|sultans?|caliphs?|sheikhs?|viziers?|pashas?|beys?|khans?|khagans?|khatuns?|rajas?|maharajas?|ranis?|daimyos?|shoguns?|samurai|mandarins?|archons?|strategoi|strategos|consuls?|praetors?|senators?|legates?|tribunes?|centurions?|druids?|godi|gydja)\b/i, 'European/other-culture civic', 'needs its source (some are another culture\'s ladder words)'],
];

// other cultures' distinctive office words, from the line's own table
const ot = await import('../../../../../../src/data/cultureOfficeTitles.js');
const wordsBy = {};
for (const [cul, fams] of Object.entries(ot.CULTURE_OFFICE_TITLES || {})) {
  const ws = new Set();
  for (const ladder of Object.values(fams || {})) for (const cell of Object.values(ladder || {})) {
    if (!cell) continue;
    if (typeof cell === 'string') ws.add(cell); else { if (cell.male) ws.add(cell.male); if (cell.female) ws.add(cell.female); }
  }
  wordsBy[cul] = ws;
}
const ownerOfWord = new Map();
for (const [cul, ws] of Object.entries(wordsBy)) for (const w of ws) { const a = ownerOfWord.get(w) || new Set(); a.add(cul); ownerOfWord.set(w, a); }
const distinctive = [...ownerOfWord].filter(([w, s]) => s.size === 1 && w.length > 3).map(([w, s]) => [w, [...s][0]]);

const cultureOf = (t) => t?.config?.cultureProfileKey || t?.config?.culture || t?.culture || 'unknown';

// ── per town ──
const DATA = {};
for (const id of ids) {
  const row = PLAN.find((r) => r.id === id);
  const L = load(LINE, id); const Pr = PROD ? load(PROD, id) : null;
  DATA[id] = { row, L, Pr };
  const t = L.t || {}; const c = t.config || {};
  const cul = cultureOf(t);
  P('', '#'.repeat(100), `# ${id} (${row.label}) seed ${row.seed}`);
  P(`name ${t.name} | tier ${t.tier} | pop ${t.population} | culture ${cul} | magicExists ${c.magicExists} priorityMagic ${c.priorityMagic} | threat ${c.monsterThreat} | route ${c.tradeRouteAccess} | stress ${JSON.stringify(c.stressTypes || c.stressType || null)} | prios E${c.priorityEconomy} M${c.priorityMilitary} R${c.priorityReligion} C${c.priorityCriminal} | gov ${t.powerStructure?.governingName || t.governance?.name || '?'}`);
  P(`fingerprints owner/player/pdf: ${L.fp.join(' / ')} ${new Set(L.fp.filter(Boolean)).size === 1 ? 'ONE TOWN' : 'MISMATCH'}`);
  P(`lines: owner ${L.owner.length} | players ${L.player.length} | session ${L.session.length} | draftPDF ${L.draft.length} | canonPDF ${L.canon.length}`);
  if (Pr?.t) P(`PROD born: name ${Pr.t.name} | tier ${Pr.t.tier} | pop ${Pr.t.population} | culture ${cultureOf(Pr.t)} | lines owner ${Pr.owner.length} players ${Pr.player.length} session ${Pr.session.length} draftPDF ${Pr.draft.length} canonPDF ${Pr.canon.length}`);

  // (2) owner vs players
  {
    const ownerSet = new Set(L.owner.map((l) => l.text));
    const only = L.player.filter((l) => !ownerSet.has(l.text));
    P('', `## (2) OWNER vs PLAYERS: ${only.length} players' lines not on the owner's page`);
    const byView = new Map(); for (const l of L.owner) { const a = byView.get(l.view) || []; a.push(l.text); byView.set(l.view, a); }
    const pairs = [];
    for (const l of only) {
      const cands = byView.get(l.view) || [];
      let best = null; let bestK = 0;
      for (const o of cands) { let k = 0; while (k < o.length && k < l.text.length && o[k] === l.text[k]) k++; if (k > bestK) { bestK = k; best = o; } }
      if (best && bestK >= 8 && bestK >= 0.3 * Math.min(best.length, l.text.length)) pairs.push(`  [${l.view}] owner «${best.slice(0, 160)}» | players «${l.text.slice(0, 160)}»`);
      else pairs.push(`  [${l.view}] players only «${l.text.slice(0, 200)}»`);
    }
    for (const x of cap(pairs, 60)) P(x);
    const ov = new Map(); for (const v of L.ownerW?.views || []) ov.set(v.name, v.lines.length);
    const pv = new Map(); for (const v of L.playerW?.views || []) pv.set(v.name, v.lines.length);
    P(`  views: owner ${[...ov].map(([k, n]) => `${k}=${n}`).join(' ')}`);
    P(`  views: players ${[...pv].map(([k, n]) => `${k}=${n}`).join(' ')}`);
  }

  // (3) counts against lists
  P('', '## (3) COUNTS BESIDE LISTS (owner, then players)');
  for (const [s, W] of [['owner', L.ownerW], ['players', L.playerW]]) {
    for (const v of W?.views || []) {
      const heads = new Set(v.lines.map((l) => l.heading).filter(Boolean));
      for (const l of v.lines) {
        let m = l.text.match(/^(.{2,80}?)\s*\((\d+)\)\s*[▲▼▸▾]?$/);
        if (m) {
          const label = m[1].trim(); const n = +m[2];
          const kids = new Set([...heads].filter((h) => h.startsWith(`${label} › `)).map((h) => h.slice(label.length + 3).split(' › ')[0]));
          P(`  [${s}] [${v.name}] "${l.text}" -> children ${kids.size}${kids.size && kids.size !== n ? '  <<< DIFFERS' : kids.size ? '' : ' (no child headings: check by reading)'}`);
        }
        m = l.text.match(/^(\d+)\s+(Key Figures|people|powers|houses|institutions|members)$/i);
        if (m) {
          const kids = new Set([...heads].filter((h) => h.includes(' › ')).map((h) => h.split(' › ')[1]));
          P(`  [${s}] [${v.name}] "${l.text}" -> distinct cards ${kids.size}; record npcs ${t.npcs?.length}${kids.size !== +m[1] ? '  <<< DIFFERS' : ''}`);
        }
      }
    }
  }

  // (4) settings presence on every surface
  P('', '## (4) SETTINGS ON EVERY SURFACE');
  const S = surfacesOf(L);
  const facts = [
    ['tier word', new RegExp(`\\b${t.tier}\\b`, 'i')],
    ['tier other spellings', /\b(thorpe|metropolitan|megalopolis|capital city)\b/i],
    ['culture label', new RegExp(`${String(cul).replace('_', '[- ]')}`, 'i')],
    ['government name', new RegExp((t.powerStructure?.governingName || '@@none@@').replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')],
    ['magic off line', /magic does not function|no magic|without magic|magic is absent|magic does not exist/i],
  ];
  for (const [k, re] of facts) P(`  ${k}: ${S.map(([s, ls]) => `${s} ${ls.filter(([, x]) => re.test(x)).length}`).join(' · ')}`);
  // population numbers printed near a population word
  const popRe = /(\d{1,3}(?:,\d{3})+|\d{3,6})\s*(?:pop\b|pop\.|people|souls|inhabitants|residents|citizens)|(?:population|pop\.?)\s*(?:of\s*)?(\d{1,3}(?:,\d{3})+|\d{3,6})/gi;
  for (const [s, ls] of S) {
    const nums = new Map();
    for (const [, x] of ls) for (const m of x.matchAll(popRe)) { const n = (m[1] || m[2]).replace(/,/g, ''); nums.set(n, (nums.get(n) || 0) + 1); }
    P(`  population numbers on ${s}: ${[...nums].map(([n, k]) => `${n}×${k}`).join(' ') || '(none)'}  [record ${t.population}]`);
  }
  if (c.magicExists === false) {
    for (const [s, ls] of S) {
      const hit = ls.filter(([, x]) => MAGIC.test(x));
      P(`  MAGIC WORDS (magic is OFF) on ${s}: ${hit.length}`);
      for (const x of cap(hit.map(([v, x]) => `    [${v}] ${x.slice(0, 220)}`), 25)) P(x);
    }
  } else {
    for (const [s, ls] of S) P(`  magic words (magic on, ${c.priorityMagic}) on ${s}: ${ls.filter(([, x]) => MAGIC.test(x)).length}`);
  }
  for (const [topic, re] of Object.entries(TOPIC_PATTERNS)) {
    const hits = S.flatMap(([s, ls]) => ls.filter(([, x]) => re.test(x)).map(([v, x]) => `    [${s}] [${v}] ${x.slice(0, 200)}`));
    if (hits.length) { P(`  GOVERNED TOPIC ${topic} (profile ${c.contentProfile}): ${hits.length}`); for (const x of cap(hits, 10)) P(x); }
  }

  // (5) culture vocabulary
  P('', `## (5) CULTURE VOCABULARY (town culture: ${cul})`);
  const allLines = S.flatMap(([s, ls]) => ls.map(([v, x]) => [s, v, x]));
  for (const [re, name, cls] of [...WORSHIP, ...CIVIC]) {
    const g = new RegExp(re.source, 'gi');
    const hits = allLines.filter(([, , x]) => re.test(x));
    if (!hits.length) continue;
    const words = new Map(); for (const [, , x] of hits) for (const m of x.matchAll(g)) words.set(m[0].toLowerCase(), (words.get(m[0].toLowerCase()) || 0) + 1);
    const per = S.map(([s]) => `${s} ${hits.filter(([ss]) => ss === s).length}`).join(' · ');
    P(`  ${name} [${[...words].map(([w, n]) => `${w}×${n}`).join(', ')}] — ${per} — CLASS: ${cls}`);
    const seen = new Set();
    for (const [s, v, x] of hits) { const k = x.slice(0, 120); if (seen.has(k)) continue; seen.add(k); if (seen.size > 6) break; P(`      [${s}] [${v}] ${x.slice(0, 230)}`); }
  }
  const foreign = distinctive.filter(([w, owner]) => owner !== cul);
  for (const [w, owner] of foreign) {
    const re = new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`);
    const hits = allLines.filter(([, , x]) => re.test(x));
    if (hits.length) { P(`  OTHER CULTURE'S OFFICE WORD "${w}" (${owner}'s ladder) ×${hits.length}`); for (const [s, v, x] of cap(hits, 4)) P(`      [${s}] [${v}] ${String(x).slice(0, 220)}`); }
  }
  const own = [...(wordsBy[cul] || [])].filter((w) => w.length > 3);
  P(`  this culture's own ladder words printed: ${own.map((w) => [w, allLines.filter(([, , x]) => new RegExp(`\\b${w}\\b`).test(x)).length]).filter(([, n]) => n).map(([w, n]) => `${w}×${n}`).join(', ') || '(none)'}`);

  // (6) PDF vs page
  P('', '## (6) PDF AGAINST THE PAGE (draft PDF)');
  const pdfText = L.draft.join('\n');
  const ownerText = L.owner.map((l) => l.text).join('\n');
  const names = (t.npcs || []).map((n) => n?.name).filter(Boolean);
  const inPdfNotOwner = names.filter((n) => pdfText.includes(n) && !ownerText.includes(n));
  P(`  NPC names in the PDF but not on the owner page: ${inPdfNotOwner.length} ${cap(inPdfNotOwner, 10).join(', ')}`);
  const pdfHead = L.draft.slice(0, 40);
  P('  first 40 PDF lines:'); for (const x of pdfHead) P(`    | ${x.slice(0, 200)}`);

  // (7) negation candidates
  P('', '## (7) NEGATION CANDIDATES (a line saying there is no X, beside lines naming X; owner page)');
  const NEG = /\b(?:has no|have no|there is no|there are no|no|without(?: a| any)?|lacks?(?: a| any)?|never had(?: a| any)?)\s+([a-z][a-z'-]{3,}(?:\s(?:of|for)\s[a-z]+)?)/gi;
  const SKIP = new Set(['longer', 'more', 'one', 'other', 'matter', 'doubt', 'need', 'small', 'single', 'great', 'real', 'clear', 'easy', 'such', 'less', 'better', 'worse', 'sooner', 'later', 'reason', 'idea', 'sign', 'love', 'choice', 'secret', 'trouble', 'answer', 'longer', 'mind', 'interest', 'telling', 'room', 'time', 'help', 'end', 'harm', 'friends', 'fault', 'name', 'words']);
  const negs = [];
  for (const l of L.owner) for (const m of l.text.matchAll(NEG)) {
    const noun = m[1].toLowerCase().split(' ')[0]; if (SKIP.has(noun)) continue;
    const stem = noun.replace(/(ies|es|s)$/, '');
    const pos = L.owner.filter((o) => o !== l && new RegExp(`\\b${stem}`, 'i').test(o.text) && !new RegExp(`\\b(no|without|lacks?)\\s+(\\w+\\s)?${stem}`, 'i').test(o.text));
    if (pos.length) negs.push(`  [${l.view}] «${l.text.slice(0, 170)}» — "${m[0]}" vs ${pos.length} lines, e.g. [${pos[0].view}] «${pos[0].text.slice(0, 150)}»`);
  }
  for (const x of cap(negs, 30)) P(x);

  // (8) raw keys, placeholders, cut sentences, errors — both trees
  P('', '## (8) RAW KEYS / PLACEHOLDERS / CUT TEXT / ERRORS (line, then production)');
  // Real raw keys only (inline chips the walk runs together, "Public legitimacyContested", are the walk's artefact, not counted).
  const RAW = /\bundefined\b|\bNaN\b|\[object Object\]|\{\{|\}\}|\$\{|%s\b|\bnull\b|\bTODO\b|\bFIXME\b|\blorem\b|\b[a-z]+_[a-z_]+\b/;
  const CUT = /(\s(the|a|an|of|and|to|with|for|in|on|by|from|or|but)|,|:)\s*$/i;
  for (const [tag, X] of [['LINE', L], ['PROD', Pr]]) {
    if (!X?.t) { P(`  ${tag}: (no render)`); continue; }
    for (const [s, ls] of surfacesOf(X)) {
      const raw = ls.filter(([, x]) => RAW.test(x) && !/https?:|@|\.(js|jsx|com)\b/.test(x));
      const cut = /PDF/.test(s) ? [] : ls.filter(([, x]) => x.length > 30 && CUT.test(x) && !/[▲▼▸▾?]$/.test(x)); // a PDF's text wraps at its columns: not read for cuts
      P(`  ${tag} ${s}: raw ${raw.length}, cut ${cut.length}`);
      for (const [v, x] of cap(raw, 8)) P(`      raw [${v}] ${String(x).slice(0, 200)}`);
      for (const [v, x] of cap(cut, 6)) P(`      cut [${v}] ${String(x).slice(-160)}`);
    }
    P(`  ${tag} console errors: owner ${X.ownerErr ? X.ownerErr.split('\n----\n').length : 0}, players ${X.playerErr ? X.playerErr.split('\n----\n').length : 0}`);
    for (const e of cap([...X.ownerErr.split('\n----\n'), ...X.playerErr.split('\n----\n')].filter(Boolean).map((e) => `      ${e.slice(0, 200).replace(/\n/g, ' ')}`), 5)) P(e);
  }

  // (9) S2: view by view, the line against production
  P('', '## (9) (S2) VIEW BY VIEW: line lines / production lines (owner; players)');
  for (const [s, a, b] of [['owner', L.ownerW, Pr?.ownerW], ['players', L.playerW, Pr?.playerW]]) {
    const av = new Map((a?.views || []).map((v) => [v.name, v.lines.length]));
    const bv = new Map((b?.views || []).map((v) => [v.name, v.lines.length]));
    const names2 = [...new Set([...av.keys(), ...bv.keys()])];
    const rows = names2.map((n) => { const x = av.get(n); const y = bv.get(n); const flag = x === undefined ? '  <<< ABSENT ON THE LINE' : y === undefined ? '  (new on the line)' : (x <= 2 && y > 4) ? '  <<< EMPTY ON THE LINE' : (x < y * 0.5 && y > 10) ? '  <<< HALVED' : ''; return `${n} ${x ?? '-'}/${y ?? '-'}${flag}`; });
    P(`  ${s}: ${rows.join(' · ')}`);
  }
  P(`  session ${L.session.length}/${Pr?.session.length ?? '-'} · draftPDF ${L.draft.length}/${Pr?.draft.length ?? '-'} · canonPDF ${L.canon.length}/${Pr?.canon.length ?? '-'}`);
  // Section labels (a disclosure's text, a heading) present on production's view and absent from the line's: a section gone?
  const labels = (W) => { const m = new Map(); for (const v of W?.views || []) { const set = new Set(); for (const l of v.lines) { if (/[▲▼]$/.test(l.text)) set.add(l.text.replace(/[▲▼]$/, '').replace(/\(\d+[^)]*\)/g, '(n)').replace(/\d+/g, '0').trim()); if (l.heading) set.add(`## ${l.heading.split(' › ')[0].replace(/\d+/g, '0')}`); } m.set(v.name, set); } return m; };
  for (const [s, a, b] of [['owner', L.ownerW, Pr?.ownerW], ['players', L.playerW, Pr?.playerW]]) {
    const la = labels(a); const lb = labels(b);
    for (const [v, set] of lb) { const mine = la.get(v) || new Set(); const gone = [...set].filter((x) => !mine.has(x)); if (gone.length) P(`  ${s} [${v}] on production only: ${cap(gone, 12).join(' | ').slice(0, 600)}`); }
  }

  // (10) one person, two titles
  P('', '## (10) ONE PERSON: the role lines under each card (owner vs players); a person "first of" two bodies');
  const cardRoles = (W) => {
    const m = new Map();
    for (const v of W?.views || []) {
      if (!/NPCs/.test(v.name)) continue;
      let cur = null; let k = 0;
      for (const l of v.lines) {
        const h = l.heading || '';
        const nm = h.includes(' › ') ? h.split(' › ').pop() : null;
        if (nm && nm !== cur) { cur = nm; k = 0; }
        if (nm && k < 2 && l.text !== nm && l.text !== '▲' && l.text !== '▼') { const a = m.get(nm) || []; a.push(l.text); m.set(nm, a); k++; }
      }
    }
    return m;
  };
  const or = cardRoles(L.ownerW); const pr = cardRoles(L.playerW);
  const diffs = [];
  for (const [nm, roles] of or) { const p = pr.get(nm); if (p && p.join(' | ') !== roles.join(' | ')) diffs.push(`  ${nm}: owner «${roles.join(' | ').slice(0, 150)}» | players «${p.join(' | ').slice(0, 150)}»`); }
  P(`  cards: owner ${or.size}, players ${pr.size}; role lines differing: ${diffs.length}`);
  for (const x of cap(diffs, 25)) P(x);
  const firsts = new Map();
  for (const l of L.owner) for (const m of l.text.matchAll(/\bfirst of ([A-Z][\w' -]+?)(?=$|[,.;·])/g)) { const h = (l.heading || '').split(' › ').pop(); if (!h) continue; const a = firsts.get(h) || new Set(); a.add(m[1].trim()); firsts.set(h, a); }
  const multi = [...firsts].filter(([, s]) => s.size > 1);
  P(`  persons "first of" 2+ bodies: ${multi.length} ${multi.map(([n, s]) => `${n}: ${[...s].join(' + ')}`).join('; ')}`);
}

// ── per window: repeats ──
const windows = [...new Set(ids.map((i) => i.split('-')[0]))];
for (const w of windows) {
  const ws = ids.filter((i) => i.startsWith(`${w}-`));
  if (ws.length < 2) continue;
  P('', '#'.repeat(100), `# WINDOW ${w}: sentences (6+ words) on the owner page in 2+ of its ${ws.length} towns (queued: sameness is a named limit)`);
  const where = new Map();
  for (const id of ws) { const mine = new Set(); for (const l of DATA[id].L.owner) for (const s of sentencesOf(l.text)) mine.add(s); for (const s of mine) where.set(s, (where.get(s) || 0) + 1); }
  const rep = [...where].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
  P(`  ${rep.length} in 2+; ${rep.filter(([, n]) => n > 2).length} in 3+; ${rep.filter(([, n]) => n === ws.length).length} in all ${ws.length}`);
  for (const [s, n] of cap(rep.filter(([, k]) => k >= 3), 30)) P(`  ${n}× ${s.slice(0, 200)}`);
}
console.log(out.join('\n'));
