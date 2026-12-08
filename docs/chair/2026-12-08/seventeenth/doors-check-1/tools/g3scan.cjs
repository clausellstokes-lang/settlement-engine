// G3(b): every line on the open pages (doors closed) that names a closed feature, with or without its mark.
const R = require('./g4-out.json');
const RX = /\brealm|world ?map|\bthe map\b|\bmaps?\b|campaign|custom[- ]content|\badvance|living (world|simulation|pantheon|realm|region)|pantheon|chronicle|war layer|\bwars?\b|gallery import|import settlements|party link|homebrew|your own (gods|institutions)|deit(y|ies)|world clock|simulat|cartographer|patron/i;
const seen = new Map();
for (const ident of Object.keys(R)) for (const [p, pg] of Object.entries(R[ident].closed)) {
  if (!pg || pg.err || !pg.lines) continue; if (['/realm', '/compendium/custom', '/gallery#Maps', '/gallery#Campaigns'].includes(p) && pg.doors.length) {}
  const markHosts = pg.marks.map((m) => m.replace(/\s*Under development\s*$/, ''));
  for (const l of pg.lines) { if (!RX.test(l) || l === 'Under development') continue;
    const marked = /Under development/.test(l) || markHosts.some((h) => h && (h.includes(l.slice(0, 40)) || l.includes(h.slice(0, 40))));
    const k = p + ' | ' + l.slice(0, 150); if (!seen.has(k)) seen.set(k, { marked, ids: new Set() }); seen.get(k).ids.add(ident); }
}
const pages = {}; for (const [k, v] of seen) { const [p, l] = k.split(' | '); (pages[p] ||= []).push((v.marked ? 'M ' : '- ') + l + (v.ids.size < 2 ? ' {' + [...v.ids][0] + '}' : '')); }
for (const [p, ls] of Object.entries(pages)) { console.log('## ' + p + ' (' + ls.length + ')'); for (const l of ls.slice(0, Number(process.argv[2] || 40))) console.log('  ' + l); }
