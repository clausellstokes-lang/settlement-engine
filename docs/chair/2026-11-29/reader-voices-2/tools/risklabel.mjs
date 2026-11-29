// node risklabel.mjs <path to power.generated.js of a tree> <pages label, e.g. tip> : on my rendered owner pages, the page's own
// coup-risk prose (which of the four `riskLabel:` pools' sentences the Power tab prints) against the plan's seat state and the
// quote on the seat's card.
import { readFileSync, readdirSync } from 'node:fs';
const [MOD, LABEL] = process.argv.slice(2);
const { DOSSIER_STATE_PROSE_POWER: P } = await import(MOD);
const block = Object.values(P).find((b) => b.pools && Object.keys(b.pools).some((k) => k.startsWith('riskLabel: ')));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const pats = [];
for (const [key, vs] of Object.entries(block.pools)) for (const v of vs) pats.push({ key, re: new RegExp(esc(v.text).replace(/\\\{[a-z_]+\\\}/g, '.{1,80}?')), text: v.text });
const dir = '/home/user/rv2/out';
for (const K of ['C', 'V']) {
  const rows = readdirSync(dir).filter((f) => new RegExp(`^pages-${LABEL}${K}\\.\\d+\\.jsonl$`).test(f)).flatMap((f) => readFileSync(`${dir}/${f}`, 'utf8').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))).filter((r) => !r.error);
  const tab = {}; const ex = [];
  for (const r of rows) {
    const k = Object.keys(r.owner.views).find((x) => /Power/.test(x)); const text = r.owner.views[k].join('\n');
    const hit = pats.filter((p) => p.re.test(text)); const labels = [...new Set(hit.map((h) => h.key.replace('riskLabel: ', '')))];
    const seatV = r.owner.voices.find((v) => v.kind === 'power' && /^SAID\.power\.seat-/.test(v.line || ''));
    const anySeatState = (r.read || []).find((q) => /^power:/.test(q.k) && /^seat-/.test(q.state || ''));
    const state = seatV ? seatV.line.replace(/^SAID\.power\./, '').replace(/\.\d+$/, '') : '(seat card not quoted)';
    const key = `${labels.join(' + ') || '(no risk sentence found)'} | ${state}`;
    tab[key] = (tab[key] || 0) + 1;
    if (seatV && state === 'seat-contested' && labels.includes('Holding') && ex.length < 14) ex.push(`${K} ${r.seed} ${r.name}: PAGE "${hit.find((h) => h.key.endsWith('Holding')).re.exec(text)[0].slice(0, 170)}" | CARD ${seatV.q} ${seatV.by}`);
  }
  console.log(K, rows.length, 'pages');
  for (const [k, n] of Object.entries(tab).sort()) console.log(`   ${String(n).padStart(3)}  ${k}`);
  for (const e of ex) console.log('     ', e.slice(0, 400));
}
process.exit(0);
