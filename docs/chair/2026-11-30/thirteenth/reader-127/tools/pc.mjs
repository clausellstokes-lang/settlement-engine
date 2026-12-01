// the presumption-classes walker's own scanner over governanceNarrative.js on each tree: every hit, its key, banked or not
import { readFileSync } from 'node:fs';
for (const T of ['line', 'e0b8', 'tip']) {
  const R = `/home/user/w-${T}`;
  const S = await import(`${R}/tests/lint/presumptionClasses.shared.mjs`);
  const rel = 'src/generators/power/governanceNarrative.js';
  const hits = S.hitsOf(S.scanSource(rel, readFileSync(`${R}/${rel}`, 'utf8')));
  const reg = JSON.parse(readFileSync(`${R}/tests/lint/presumptionClasses.register.json`, 'utf8'));
  const banked = S.bankedKeys(reg);
  const mine = [...banked].filter((k) => k.startsWith(rel));
  console.log(`== ${T}: hits ${hits.length}; register rows for the file: ${mine.join(' ; ')}`);
  for (const h of hits) console.log(`   ${banked.has(h.key) ? 'BANKED' : 'NEW   '} ${h.key.replace(/\t/g, ' | ')} :: ${h.cls}:${h.status} :: ${JSON.stringify(String(h.text).slice(0, 400))}`);
}
