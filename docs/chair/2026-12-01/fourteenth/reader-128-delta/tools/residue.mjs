// READER 128 DELTA: node residue.mjs <tree root> <rdb run dir | rd run dir> — U4's NAMED RESIDUE (128-S12): a BIRTH's titled
// faces draw their title's own "How they deal" rows with nothing held, so two faces may print one row. Per town: every line
// held by two or more cards, classed TITLE ROW when every holder wears a title whose rows (this tree's
// `people/poolMap.js :: titleLinesFor(title).presentations`) include the line; FORCED when the holders of that title set's rows
// in the town outnumber its rows, else UNFORCED (a row of the set was free). Reads rdb.*.jsonl (cards) or t/*.json.gz (town).
import { readFileSync, readdirSync, existsSync } from 'node:fs'; import { gunzipSync } from 'node:zlib';
const [ROOT, RUN] = process.argv.slice(2);
const { titleLinesFor } = await import(`${ROOT}/src/generators/people/poolMap.js`);
const { NPC_PRESENTATION_MODES } = await import(`${ROOT}/src/data/npcData.js`);
const { DEALING_POOL_OF_FIRST_LINE } = await import(`${ROOT}/src/data/people/dealingLines.js`);
const t = (s) => (typeof s === 'string' ? s.trim() : null);
const rowsOf = (title) => { const tl = title ? titleLinesFor(title) : null; return tl && Array.isArray(tl.presentations) ? tl.presentations.map((p) => t(p.behaviour)) : []; };
const MODE_OF = new Map(); for (const [m, rows] of Object.entries(NPC_PRESENTATION_MODES)) for (const r of rows) MODE_OF.set(t(r.behaviour), m);
const POOL_OF = new Map(); for (const lines of DEALING_POOL_OF_FIRST_LINE.values()) for (const l of lines) POOL_OF.set(t(l), lines.map(t));
// every other repeat classed as rr.probe classes it: the overlay's mode, the trait pool, else other; FORCED by the same rule
const classOf = (line) => (MODE_OF.has(line) ? ['overlay', NPC_PRESENTATION_MODES[MODE_OF.get(line)].map((r) => t(r.behaviour))] : POOL_OF.has(line) ? ['trait', POOL_OF.get(line)] : ['other', [line]]);
const towns = [];
const rdb = readdirSync(RUN).filter((x) => /^rdb\.\d+\.jsonl$/.test(x));
if (rdb.length) for (const f of rdb) for (const l of readFileSync(`${RUN}/${f}`, 'utf8').split('\n').filter(Boolean)) { const j = JSON.parse(l); towns.push({ key: `${j.corpus}-${j.seed}`, cards: j.cards }); }
else for (const f of readdirSync(`${RUN}/t`).filter((x) => x.endsWith('.json.gz'))) { const j = JSON.parse(gunzipSync(readFileSync(`${RUN}/t/${f}`)).toString('utf8')); towns.push({ key: f.replace('.json.gz', ''), cards: (j.town.npcs || []).map((n) => ({ name: n?.name, title: n?.title ?? null, line: n?.presentation?.behaviour ?? null })) }); }
const tally = { towns: towns.length, townsWithARepeat: 0, repeats: 0, titleRow: { forced: 0, unforced: 0, towns: new Set() }, other: 0 }; const ex = [];
for (const { key, cards } of towns) {
  const by = new Map(); cards.forEach((c, i) => { const l = t(c.line); if (!l) return; by.set(l, [...(by.get(l) || []), i]); });
  const reps = [...by].filter(([, g]) => g.length > 1); if (!reps.length) continue; tally.townsWithARepeat++;
  for (const [line, g] of reps) {
    tally.repeats++;
    const holders = g.map((i) => cards[i]);
    if (holders.every((c) => rowsOf(c.title).includes(line))) {
      const set = new Set(holders.flatMap((c) => rowsOf(c.title)));
      const setHolders = cards.filter((c) => set.has(t(c.line))).length;
      const forced = setHolders > set.size;
      tally.titleRow[forced ? 'forced' : 'unforced']++; tally.titleRow.towns.add(key);
      ex.push(`${forced ? 'FORCED  ' : 'UNFORCED'}\t${key}\t${holders.map((c) => `${c.title} ${c.name}`).join(' + ')}\trows ${set.size} holders ${setHolders}\t${line.slice(0, 90)}`);
    } else { const [cls, set] = classOf(line); const setHolders = cards.filter((c) => set.includes(t(c.line))).length; const k = `${cls}/${setHolders > set.length ? 'forced' : 'UNFORCED'}`; tally.other++; tally[k] = (tally[k] || 0) + 1; if (setHolders <= set.length) ex.push(`UNFORCED ${cls}\t${key}\t${holders.map((c) => `${c.title || '-'} ${c.name}`).join(' + ')}\trows ${set.length} holders ${setHolders}\t${line.slice(0, 90)}`); }
  }
}
console.log(JSON.stringify({ ...tally, titleRow: { ...tally.titleRow, towns: tally.titleRow.towns.size } }));
for (const l of ex.sort()) console.log(l);
