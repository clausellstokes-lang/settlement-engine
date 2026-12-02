const S = process.argv[2]; const L = (t) => require(`${S}/probe/rows-${t}.json`);
const B = L('base'), U1 = L('u1'), U2 = L('u2'), U4 = L('u4'), T = L('tip');
for (const c of ['golden', 'lit', 'fence', 'x46']) {
  const keys = Object.keys(B[c]); const mv = (X, k) => X[c][k] !== B[c][k];
  const s = { rows: keys.length, u1: 0, u2: 0, u4: 0, both14: 0, tip: 0, tipNotExplained: 0 };
  const both = [];
  for (const k of keys) { const a = mv(U1, k), b = mv(U2, k), d = mv(U4, k), t = mv(T, k);
    s.u1 += a; s.u2 += b; s.u4 += d; s.tip += t; if (a && d) { s.both14++; both.push(k); } if (t && !(a || b || d)) s.tipNotExplained++; }
  console.log(c, JSON.stringify(s), both.length ? 'BOTH: ' + both.slice(0, 12).join(' | ') : '');
}
