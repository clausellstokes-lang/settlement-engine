// node an-pages.mjs <corpus C|V> [readSheet.txt]
// The RENDERED pages of the sample, tip against base: the DOM against the plan, the caps, the shares, the lines outside the
// slots, every printed quote that differs (with the commit of the delta that moved it, from the plan probe's detail), and
// my own checks of who signs (never the plan's word alone).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [CORPUS, SHEET] = process.argv.slice(2);
const dir = '/home/user/rv2/out';
const load = (label) => readdirSync(dir).filter((f) => new RegExp(`^pages-${label}${CORPUS}\\.\\d+\\.jsonl$`).test(f))
  .flatMap((f) => readFileSync(`${dir}/${f}`, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l)));
const TIP_LABEL = process.env.RV2_TIP_LABEL || 'tip';
const tip = new Map(load(TIP_LABEL).map((r) => [r.seed, r])); const base = new Map(load('base').map((r) => [r.seed, r]));
const detail = JSON.parse(readFileSync(`${dir}/${process.env.RV2_DETAIL || 'detail'}-${CORPUS}.json`, 'utf8'));
const RULING = { '732fd8451..13f7757cc': 'V-6', '13f7757cc..a7e761584': 'A3+B3 import', 'bed10c709..5bb61bdec': 'V-7 (13) re-wording', 'e4f0024b9..90a0774db': 'V-8 (7)',
  'f29c9bb6b..d9fcec972': 'form (C)', 'd9fcec972..d4e37aa97': 'V-9 (1)', 'd4e37aa97..67aa65f8d': 'V-9 (2)', '67aa65f8d..0644fa715': 'V-9 (3)', '0644fa715..fb28eb1f8': 'V-9 (4)',
  ...JSON.parse(process.env.RV2_RULINGS_EXTRA || '{}') };
const movedAt = (seed, k) => Object.entries(detail).filter(([pair]) => RULING[pair]).filter(([, list]) => list.some((t) => t.seed === seed && [...t.appeared, ...t.gone, ...t.speaker, ...t.line, ...t.words].includes(k))).map(([pair]) => RULING[pair]);
const errs = [...tip.values(), ...base.values()].filter((r) => r.error);
console.log(`${CORPUS}: tip pages ${tip.size}, base pages ${base.size}, errors ${errs.length}`);
for (const e of errs.slice(0, 4)) console.log('ERR', e.seed, e.error.slice(0, 400));
const sig = (q) => ` — ${q.name}${q.role ? `, ${q.role}` : ''}`;
const norm = (t) => String(t || '').replace(/\s+/g, ' ').trim();
const T = { towns: 0, planQuotes: 0, domVoices: 0, missing: [], extra: [], twice: [], boxed: [], stray: 0, overCap: [], shareVoices: 0, shareHits: [], dmHits: [], printedBad: [], notOwner: 0, pubOwner: 0,
  liar: 0, liarDm: 0, speakerTwice: [], lineTwice: [], textTwice: [], seatDoubt: [], tensionNamed: [], excluded: [], recordWritten: 0 };
const B = { towns: 0, record: 0, stamp: 0, pub: 0, pubDm: 0, ownerLines: [], pshareLines: [], dshareLines: [], quotesBase: 0, quotesTip: 0, moved: [], unexplained: [] };
const sheet = [];
for (const [seed, r] of tip) {
  if (r.error) continue;
  T.towns += 1;
  if (r.after !== r.stampHash) T.recordWritten += 1;
  const voices = r.owner.voices; T.domVoices += voices.length; T.planQuotes += r.plan.quotes.length; T.stray += r.owner.stray.length;
  const used = new Set();
  for (const q of r.plan.quotes) {
    const kind = q.k.split(':')[0];
    const hit = voices.filter((v) => v.kind === kind && v.line === q.line && v.q === `“${q.text}”` && v.by === norm(sig(q)).replace(/^— /, '— '));
    if (hit.length !== 1) T.missing.push(`${seed} ${q.k} ${q.line} (${hit.length} in the DOM)`);
    for (const h of hit) { used.add(h); if (h.max !== 1) T.twice.push(`${seed} ${q.k}`); if (h.inBox !== 1) T.boxed.push(`${seed} ${q.k} inBox ${h.inBox}`); }
    if (q.liar) { T.liar += 1; if (hit[0] && hit[0].dm === `DM In truth, ${q.liar}.`) T.liarDm += 1; else T.dmHits.push(`${seed}: the liar's DM note is not as planned: ${hit[0]?.dm}`); }
    else if (hit[0] && hit[0].dm) T.dmHits.push(`${seed} ${q.k}: a DM note on an honest quote`);
    // the printed map (the PDF's) is the plan less the liar
    const p = r.printed[q.k];
    if (q.liar ? !!p : !(p && p.text === q.text && p.name === q.name && p.role === q.role)) T.printedBad.push(`${seed} ${q.k}`);
  }
  if (Object.keys(r.printed).length !== r.plan.quotes.filter((q) => !q.liar).length) T.printedBad.push(`${seed} size`);
  for (const v of voices) if (!used.has(v)) T.extra.push(`${seed} ${v.view} ${v.kind} ${v.line} ${v.q}`);
  const byView = new Map(); for (const v of voices) byView.set(v.view, (byView.get(v.view) || 0) + 1);
  for (const [view, n] of byView) if (n > 3) T.overCap.push(`${seed} ${view} ${n}`);
  // the page rules, read off the printed quotes
  const cnt = (xs) => { const m = new Map(); for (const x of xs) m.set(x, (m.get(x) || 0) + 1); return [...m].filter(([, n]) => n > 1).map(([x]) => x); };
  for (const x of cnt(r.plan.quotes.map((q) => q.sp))) T.speakerTwice.push(`${seed} ${x}`);
  for (const x of cnt(r.plan.quotes.map((q) => q.line))) T.lineTwice.push(`${seed} ${x}`);
  for (const x of cnt(r.plan.quotes.map((q) => q.text))) T.textTwice.push(`${seed} ${x}`);
  // the shares and the player view: no voice element, no quote's words, no signature, no DM note
  for (const mode of ['pshare', 'dshare', 'pview', 'vshare', 'vdshare'].filter((m) => r[m])) {
    const m = r[mode]; if (!m) continue;
    T.shareVoices += m.voices.length + m.stray.length;
    const text = Object.values(m.views).flat().join('\n');
    for (const q of r.plan.quotes) {
      if (q.text.length >= 12 && text.includes(q.text)) T.shareHits.push(`${seed} ${mode}: the words of ${q.k}: ${q.text}`);
      if (text.includes(sig(q).trim())) T.shareHits.push(`${seed} ${mode}: the signature of ${q.k}`);
      if (q.liar && text.includes(q.liar)) T.shareHits.push(`${seed} ${mode}: the DM's note`);
    }
    if (/\bDM In truth\b/.test(text)) T.shareHits.push(`${seed} ${mode}: "DM In truth"`);
  }
  T.notOwner += r.planNotOwner.reduce((a, b) => a + b, 0);
  T.pubOwner += r.pubPlanOwnerSize || 0;
  // MY OWN READING of who signs, from the saved record (not the plan's cards)
  const rec = JSON.parse(gunzipSync(readFileSync(`${dir}/records-${CORPUS}/${seed}.json.gz`)).toString('utf8'));
  const npc = new Map((rec.npcs || []).map((n) => [String(n.id), n]));
  const memberOf = (n, p) => (n?.memberships || []).some((m) => (m.power || m.faction || m.name || m) === p);
  for (const q of r.plan.quotes) {
    const who = npc.get(q.sp); const rd = r.read.find((x) => x.k === q.k) || {};
    if (!who) { T.excluded.push(`${seed} ${q.k}: the signer ${q.sp} is not a person of the record`); continue; }
    if (who.ousted || ['dead', 'exiled', 'jailed', 'removed', 'missing'].includes(who.status)) T.excluded.push(`${seed} ${q.k}: ${who.name} is ${who.status || 'ousted'}`);
    if ((rd.pools || []).includes('crisis.seat') && r.seat && memberOf(who, r.seat)) T.seatDoubt.push(`${seed} ${q.k}: ${who.name} is of the seat ${r.seat}: "${q.text}"`);
    if (q.k.startsWith('tension:')) {
      const t = (rec.history?.currentTensions || []).find((x) => `tension:${x.type}` === q.k);
      const named = (t?.factions || []).map(String);
      if (named.some((p) => memberOf(who, p))) T.tensionNamed.push(`${seed} ${q.k}: ${who.name} is of ${named.join(', ')}`);
    }
  }
  // base against tip
  const b = base.get(seed);
  if (b && !b.error) {
    B.towns += 1;
    if (b.recordHash !== r.recordHash) B.record += 1;
    if (b.stampHash !== r.stampHash) B.stamp += 1;
    if (b.pubHash !== r.pubHash) B.pub += 1;
    if (b.pubDmHash !== r.pubDmHash) B.pubDm += 1;
    const diffViews = (x, y) => { const names = new Set([...Object.keys(x), ...Object.keys(y)]); return [...names].filter((n) => JSON.stringify(x[n]) !== JSON.stringify(y[n])); };
    for (const [mode, acc] of [['owner', B.ownerLines], ['pshare', B.pshareLines], ['dshare', B.dshareLines]]) { const d = diffViews(b[mode].views, r[mode].views); if (d.length) acc.push(`${seed}: ${d.join(', ')}`); }
    // the printed quotes (the DOM's), keyed by card through the plan (DOM = plan is shown above, on both)
    const qb = new Map(b.plan.quotes.map((q) => [q.k, q])); const qt = new Map(r.plan.quotes.map((q) => [q.k, q]));
    B.quotesBase += qb.size; B.quotesTip += qt.size;
    for (const k of new Set([...qb.keys(), ...qt.keys()])) {
      const x = qb.get(k); const y = qt.get(k);
      if (x && y && x.text === y.text && x.sp === y.sp && x.line === y.line) continue;
      const why = movedAt(seed, k);
      const row = { seed, k, was: x ? `"${x.text}" — ${x.name}` : '(silent)', now: y ? `"${y.text}" — ${y.name}` : '(silent)', why };
      B.moved.push(row); if (!why.length) B.unexplained.push(row);
    }
    // the base's own DOM against its own plan
    for (const q of b.plan.quotes) { const kind = q.k.split(':')[0]; const hit = b.owner.voices.filter((v) => v.kind === kind && v.line === q.line && v.q === `“${q.text}”`); if (hit.length !== 1) T.missing.push(`BASE ${seed} ${q.k} (${hit.length})`); }
    if (b.owner.voices.length !== b.plan.quotes.length) T.extra.push(`BASE ${seed}: ${b.owner.voices.length} voices, ${b.plan.quotes.length} planned`);
    for (const mode of ['pshare', 'dshare']) T.shareVoices += b[mode].voices.length + b[mode].stray.length;
  }
  // the read sheet
  const bq = b && !b.error ? new Map(b.plan.quotes.map((q) => [q.k, q])) : new Map();
  sheet.push(`\n=== ${CORPUS} ${seed} · ${r.name} (${r.tier}) · crises: ${r.crises.map((c) => c.type).join(', ') || 'none'} · the seat: ${r.seat || '-'}`);
  for (const q of r.plan.quotes) {
    const v = voices.find((x) => x.line === q.line && x.q === `“${q.text}”`) || {}; const rd = r.read.find((x) => x.k === q.k) || {};
    const x = bq.get(q.k);
    const flag = !b ? (movedAt(seed, q.k).length ? ` [MOVED by ${movedAt(seed, q.k).join(' + ')}]` : '') : !x ? ' [NEW]' : x.sp !== q.sp ? ` [SPEAKER was ${x.name}]` : x.line !== q.line ? ` [LINE was "${x.text}"]` : x.text !== q.text ? ` [WORDS was "${x.text}"]` : '';
    sheet.push(`  ${v.view || '?'} · ${q.k} [${rd.state}; ${rd.weight}]${flag}${b && movedAt(seed, q.k).length ? ` {${movedAt(seed, q.k).join(' + ')}}` : ''}\n     card: ${String(v.ctx || '').slice(0, 170)}\n     “${q.text}” — ${q.name}, ${q.role} (${q.temper}; ${q.line}${q.liar ? `; LIE, in truth ${q.liar}` : ''})\n     signer: house ${rd.house || '-'}; powers ${(rd.memberships || []).map((m) => { try { const o = JSON.parse(m); return `${o.power}#${o.rank}`; } catch { return m; } }).join(', ') || '-'}; tier ${rd.tierOfSpeaker}${rd.ofSeat ? '; OF THE SEAT' : ''}${rd.occupier ? '; OCCUPIER' : ''}`);
  }
}
const show = (name, list, n = 6) => console.log(`${name}: ${list.length}${list.length ? `\n   ${list.slice(0, n).join('\n   ')}` : ''}`);
console.log(`TIP: towns ${T.towns}; planned quotes ${T.planQuotes}; card-voice elements on the owner's tabs ${T.domVoices}; stray (outside a tab panel) ${T.stray}; the record written into by the page ${T.recordWritten}`);
show('planned and not printed once', T.missing); show('printed and not planned', T.extra); show('one quote twice in one snapshot', T.twice); show('two slots in one card box', T.boxed);
show('a tab over three', T.overCap); show('a person twice', T.speakerTwice); show('a line twice', T.lineTwice); show('the same words twice', T.textTwice);
console.log(`liar quotes ${T.liar}, each with its DM note as planned ${T.liarDm}`); show('DM note faults', T.dmHits);
show('the PDF map differs from the plan less the liar', T.printedBad);
console.log(`voice elements on player share + DM share + player view (tip and base) ${T.shareVoices}; the plan's size for five reader audiences, summed ${T.notOwner}; the SHARED record planned as an owner would print ${T.pubOwner} quotes (never asked)`);
show('quote words, signatures or DM notes on a share or the player view', T.shareHits);
show('a seat crisis quote signed by a member of the seat (V-2)', T.seatDoubt); show('a tension quote signed by a member of a power it names (ruling 3)', T.tensionNamed); show('a signer not in town', T.excluded);
console.log(`BASE AGAINST TIP: towns ${B.towns}; born record differs ${B.record}; stamped record ${B.stamp}; the served share projection ${B.pub}; the DM share's ${B.pubDm}`);
show("towns whose OWNER lines outside the slots differ", B.ownerLines); show('PLAYER SHARE lines differ', B.pshareLines); show('DM SHARE lines differ', B.dshareLines);
const by = {}; for (const m of B.moved) { const key = m.why.join(' + ') || 'UNEXPLAINED'; by[key] = (by[key] || 0) + 1; }
console.log(`printed quotes: base ${B.quotesBase}, tip ${B.quotesTip}; cards whose printed quote differs ${B.moved.length} in ${new Set(B.moved.map((m) => m.seed)).size} towns; by the commit that moved them: ${JSON.stringify(by)}`);
show('MOVED WITH NO RULING', B.unexplained.map((m) => JSON.stringify(m)), 20);
if (SHEET) { writeFileSync(SHEET, sheet.join('\n')); writeFileSync(SHEET.replace(/\.txt$/, '.moved.json'), JSON.stringify(B.moved, null, 1)); }
