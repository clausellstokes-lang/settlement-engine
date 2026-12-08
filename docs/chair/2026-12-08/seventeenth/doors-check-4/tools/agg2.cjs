// Aggregate a g2road file: contexts, workshop reached, per stage what shows, custom-content requests, prices, presses.
const o = require(require('path').resolve(process.argv[2]));
const ws = o.filter((r) => r.workshop);
const st = {};
for (const r of ws) for (const [s, v] of Object.entries(r.stages)) {
  const a = (st[s] ||= { seen: 0, shows: {}, cc: 0, priced: 0, pressed: new Set(), fns: new Set(), doorText: new Set() });
  a.seen += 1; const k = v.door ? 'door:' + v.door : 'body'; a.shows[k] = (a.shows[k] || 0) + 1;
  a.cc += v.ccPosts; if (v.price.length) a.priced += 1; v.pressed.forEach((p) => a.pressed.add(p)); v.fns.forEach((f) => a.fns.add(f)); if (v.doorText) a.doorText.add(v.doorText.slice(0, 60));
}
const opened = {}; for (const r of ws) { const k = r.route + '->' + r.opened + '/' + r.openedShows; opened[k] = (opened[k] || 0) + 1; }
console.log('contexts', o.length, 'workshop', ws.length, 'by', [...new Set(ws.map((r) => r.id))].join(','), 'noTab', [...new Set(o.filter((r) => !r.tab).map((r) => r.id))].join(','), 'ccTotal', o.reduce((n, r) => n + r.ccPostsTotal, 0), 'domSend', o.filter((r) => r.sendDomClick).length, 'errors', o.reduce((n, r) => n + r.errors.length, 0), 'off', o.reduce((n, r) => n + r.off, 0));
console.log('opened', JSON.stringify(opened));
for (const [s, a] of Object.entries(st)) console.log(' ', s, 'seen', a.seen, JSON.stringify(a.shows), 'cc', a.cc, 'priced', a.priced, 'pressed', JSON.stringify([...a.pressed]), 'fns', JSON.stringify([...a.fns]), [...a.doorText].join(' / '));
