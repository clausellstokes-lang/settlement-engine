// node seatlines.mjs <plans bundle> <tree key> : every line of the four seat pools, its speaker rule and its four versions.
const [BUNDLE, KEY] = process.argv.slice(2);
const E = await import(BUNDLE); const T = E.TREES[KEY];
for (const pool of ['power.seat-secure', 'power.seat-contested', 'power.seat-doubted', 'power.seat-captured']) {
  console.log(`\n== ${pool}`);
  for (const l of T.SAID[pool]) {
    console.log(`${l.id.split('.').pop().padStart(2)} [${(l.speaker || []).join('+')}]${l.slots ? ` slots ${l.slots.join(',')}` : ''}${l.words ? ` words ${JSON.stringify(l.words)}` : ''}`);
    for (const [t, v] of Object.entries(l.versions)) console.log(`      ${t[0].toUpperCase()}  ${v.text}`);
  }
}
process.exit(0);
