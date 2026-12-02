// READER 127-5: the office's holders from MY births on the tip (stored role "Elder Priest", the base word under 127-33), every
// corpus; woman = her stored title a minted woman's form (my table: the priestess, the elder priestess, the senior priestess,
// the chief priestess), checked against her drawn gender. Writes holders5.json with each tree's file.
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const S = '/home/user/s5/births';
const WT = new Set(['the priestess', 'the elder priestess', 'the senior priestess', 'the chief priestess']);
const out = []; const stats = {};
for (const sub of ['C', 'V', 'S', 'H']) {
  const d = `${S}/tip/${sub}`; if (!existsSync(d)) continue;
  for (const f of readdirSync(d).filter((x) => x.endsWith('.json.gz')).sort()) {
    const t = JSON.parse(gunzipSync(readFileSync(`${d}/${f}`)).toString());
    for (const n of t.npcs || []) {
      if (n.role !== 'Elder Priest' && n.role !== 'Elder Priestess') continue;
      const w = WT.has(n.title);
      const k = `${sub}|${w ? 'w' : 'm'}|${n.gender}`; stats[k] = (stats[k] || 0) + 1;
      out.push({ id: `${sub}/${f.replace('.json.gz', '')}`, holderId: n.id, gender: n.gender, title: n.title, role: n.role, woman: w, culture: t.culturalIdentity?.key ?? t.culture ?? null, tier: t.tier ?? t.settType ?? null,
        files: Object.fromEntries(['line', 'tip', 'off', 'last'].map((tr) => [tr, `${S}/${tr}/${sub}/${f}`])) });
    }
  }
}
writeFileSync('/home/user/s5/holders5.json', JSON.stringify(out));
console.log(JSON.stringify({ holders: out.length, women: out.filter((h) => h.woman).length, men: out.filter((h) => !h.woman).length, stats, rolesNotBase: out.filter((h) => h.role !== 'Elder Priest').length }));
