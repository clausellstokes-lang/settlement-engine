// Summarise g4-out.json: base vs every-door-open; closed vs open; each door alone.
const R = require('./g4-out.json'); const { diff } = require('./reader.cjs');
const which = process.argv[2] || 'base-open'; const cap = (a, n = 8) => a.slice(0, n).map((s) => s.slice(0, 120));
for (const [ident, C] of Object.entries(R)) {
  const pages = Object.keys(C.open);
  for (const p of pages) {
    const o = C.open[p], bse = C.base[p], cl = C.closed[p];
    if (!o || o.err || !bse || bse.err) { if (which === 'base-open') console.log(ident, p, 'ERR', (o && o.err) || (bse && bse.err) || 'missing'); continue; }
    if (which === 'base-open') {
      const L = diff(bse.lines, o.lines), K = diff(bse.ctl, o.ctl);
      const hd = bse.head.title !== o.head.title || bse.head.desc !== o.head.desc ? { base: bse.head, open: o.head } : null;
      if (L.onlyA.length || L.onlyB.length || K.onlyA.length || K.onlyB.length || hd || o.marks.length || o.doors.length)
        console.log(JSON.stringify({ ident, p, linesBaseOnly: cap(L.onlyA), linesOpenOnly: cap(L.onlyB), ctlBaseOnly: cap(K.onlyA), ctlOpenOnly: cap(K.onlyB), head: hd, openMarks: o.marks.length, openDoors: o.doors }));
    }
    if (which === 'closed-open' && cl && !cl.err) {
      const K = diff(cl.ctl, o.ctl), L = diff(cl.lines, o.lines);
      if (cl.marks.length || cl.doors.length || K.onlyB.length || K.onlyA.length)
        console.log(JSON.stringify({ ident, p, doors: cl.doors, marks: cap(cl.marks, 30), withheldCtl: cap(K.onlyB, 12), closedOnlyCtl: cap(K.onlyA, 6), withheldLines: cap(L.onlyB.filter((x) => x !== 'Under development'), 10), closedOnlyLines: cap(L.onlyA.filter((x) => !/Under development/.test(x)), 6) }));
    }
    if (which === 'one' && cl && !cl.err) {
      for (const d of ['realm', 'custom-content', 'share-maps', 'share-campaign']) {
        const one = C['only:' + d][p]; if (!one || one.err) continue;
        const K = diff(cl.ctl, one.ctl), M = diff(cl.marks, one.marks), allK = diff(cl.ctl, o.ctl);
        const foreign = K.onlyB.filter((x) => !allK.onlyB.includes(x));
        if (K.onlyB.length || M.onlyA.length || one.doors.length !== cl.doors.length || foreign.length)
          console.log(JSON.stringify({ ident, p, open: d, ctlReturned: cap(K.onlyB, 8), ctlLost: cap(K.onlyA, 4), marksRemoved: cap(M.onlyA, 12), marksLeft: one.marks.length, doorsLeft: one.doors, notInAllOpen: cap(foreign, 4) }));
      }
    }
  }
}
