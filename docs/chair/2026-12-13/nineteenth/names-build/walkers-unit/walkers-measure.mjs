// A measure, never committed: both walkers' source arms over a tree, with the registers they read.
// node walkers-measure.mjs <root> [labelOut.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const root = process.argv[2]; const out = process.argv[3];
const imp = (rel) => import(pathToFileURL(join(root, rel)).href);
const PT = await imp('tests/lint/presumedThings.shared.mjs');
const PC = await imp('tests/lint/presumptionClasses.shared.mjs');
const THREE = /^src\/data\/(houseNamesByCulture|houseNameLinesByCulture|houseRoleWordsByCulture)\.js$/;
// presumedThings ARM 1
const reg1 = JSON.parse(readFileSync(join(root, PT.REGISTER_REL), 'utf8'));
const wid = JSON.parse(readFileSync(join(root, PT.WIDENED_REGISTER_REL), 'utf8'));
const all = PT.scanTree(root, { keepAdmitted: true });
const hits = all.filter((h) => !Object.hasOwn(PT.ARM1_INSTRUMENTS, h.file));
const banked = new Set([...PT.bankedKeys(reg1), ...PT.bankedKeys(wid)]);
const found = new Set(hits.map((h) => PT.hitKey(h.file, h.thing, h.text)));
const ptFresh = hits.filter((h) => !banked.has(PT.hitKey(h.file, h.thing, h.text))).map((h) => `${h.file} :: ${h.thing} :: ${h.text}`);
const ptStale = [...banked].filter((k) => !found.has(k));
const ptThree = hits.filter((h) => THREE.test(h.file)).map((h) => `${h.file} :: ${h.thing} :: ${h.text}`);
// presumptionClasses
const reg2 = JSON.parse(readFileSync(join(root, PC.REGISTER_REL), 'utf8'));
const ch = await PC.scanTree(root);
const b2 = PC.bankedKeys(reg2);
const pcFresh = ch.filter((h) => !b2.has(h.key)).map((h) => `${h.file} · ${h.cls}:${h.status} · ${h.text}`);
const f2 = new Set(ch.map((h) => h.key));
const pcStale = [...b2].filter((k) => !f2.has(k));
const pcThree = ch.filter((h) => THREE.test(h.file)).map((h) => `${h.file} · ${h.cls}:${h.status} · ${h.text}`);
const res = { root, presumedThings: { hits: hits.length, fresh: ptFresh, stale: ptStale.length, inThree: ptThree }, presumptionClasses: { hits: ch.length, fresh: pcFresh, stale: pcStale.length, inThree: pcThree } };
if (out) writeFileSync(out, JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1));
