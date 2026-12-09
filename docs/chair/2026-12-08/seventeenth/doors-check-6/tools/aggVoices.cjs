// Summarise the voices' cells: per tree, door and library, the town's fingerprint, what the selector gave, the plan's
// tradition quotes, the rite's card and quote, and whether the rite or its quote shows on the rendered tab.
const fs = require('fs');
const D = '/tmp/claude-0/s/914913779936/scratchpad/dc6/c/';
const tag = process.argv[2];
const rows = [];
for (const tree of ['plant', 'base']) for (const mode of ['closed', 'opened']) for (const lib of ['0', '1']) {
  const f = D + `cell-${tag}-${tree}-${mode}-${lib}.json`;
  if (!fs.existsSync(f)) { console.log('missing', f); continue; }
  const o = JSON.parse(fs.readFileSync(f, 'utf8'));
  const v = (r) => r && `sel=${JSON.stringify(r.selector)} planTrad=${JSON.stringify(r.planTradQuotes)} kinds=${r.planKinds.join(',')} riteCard=${r.riteCard} outcome=${r.riteOutcome} riteQuoted=${!!r.riteQuote} tabNamesRite=${r.tabNamesRite} riteQuoteShown=${r.riteQuoteShown} voicesOnTab=${r.voicesOnTab.length}`;
  console.log(`== ${tree === 'plant' ? 'join(tip)' : 'base'} ${mode} lib=${lib}: fp ${o.fp} mirror ${o.mirror}`);
  console.log('   made:   ' + v(o.made));
  if (o.record) { console.log('   record(none): ' + v(o.record.none)); console.log('   record(lib):  ' + v(o.record.lib)); }
  rows.push({ tree, mode, lib, o });
}
const fps = new Set(rows.map((r) => r.o.fp)); console.log('fingerprints across cells:', [...fps].join(', '));
const q = (r) => JSON.stringify({ plan: r.planTradQuotes, rite: r.riteQuote, shown: r.voicesOnTab.map((x) => x.text) });
const get = (tree, mode, lib) => rows.find((r) => r.tree === tree && r.mode === mode && r.lib === lib);
const pairs = [['plant', 'opened', 'base', 'opened'], ['base', 'closed', 'base', 'opened'], ['plant', 'closed', 'plant', 'opened']];
for (const lib of ['0', '1']) for (const [a, m, b, n] of pairs) { const A = get(a, m, lib), B = get(b, n, lib); if (A && B) console.log(`made lib=${lib}: ${a} ${m} vs ${b} ${n}: ${q(A.o.made) === q(B.o.made) ? 'EQUAL' : 'DIFFER'}`); }
const A0 = get('plant', 'closed', '0'), A1 = get('plant', 'closed', '1'); if (A0 && A1) console.log(`join closed, without vs with the library: ${q(A0.o.made) === q(A1.o.made) ? 'EQUAL' : 'DIFFER'}`);
const recs = rows.filter((r) => r.o.record).flatMap((r) => [r.o.record.none, r.o.record.lib]);
console.log(`record town, every tree/state/library: ${new Set(recs.map(q)).size} distinct read(s) of ${recs.length}`);
