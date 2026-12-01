// READER 128: node rd-u2.mjs <run dir> [n=20] — U2 read on the RENDERED pages of a run. For every town: the owner's and the
// players' social-trust grade (score, band, contributors) and the Foundations row each PAGE prints; whether the owner's record
// holds a veiled house or a veiled membership (the default veil). Reports: towns whose players' score / band / printed row
// differs from the owner's; and, for `n` towns with veiled houses (the first in plan order, C then V) plus every town whose
// players' score differs, the trust row on both pages and every players'-page line that names a leader or a seat.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [dir, n0] = process.argv.slice(2); const N = Number(n0 || 20);
const files = readdirSync(`${dir}/t`).filter((x) => x.endsWith('.json.gz')).sort();
const trustRow = (page) => Object.entries(page.full).flatMap(([v, ls]) => ls.filter((l) => /^Social trust/.test(l)).map((l) => `${v}: ${l}`));
const leaderLines = (page) => Object.entries(page.full).flatMap(([v, ls]) => ls.filter((l) => /Standing first|The seat|leads|leader|head of/i.test(l)).map((l) => `${v}: ${l.slice(0, 160)}`));
const veiledOf = (town) => (town.npcs || []).filter((c) => c?.institution?.veiled === true || (c?.memberships || []).some((m) => m?.veiled === true)).length;
let towns = 0; const diffScore = []; const diffBand = []; const diffRow = []; const veiled = []; const withMinus4 = { owner: 0, players: 0 };
for (const f of files) {
  const j = JSON.parse(gunzipSync(readFileSync(`${dir}/t/${f}`)).toString('utf8')); towns++;
  const k = `${j.summary.corpus}:${j.summary.seed}`;
  const o = j.summary.grades.owner.social_trust; const p = j.summary.grades.players.social_trust;
  if (o.c.some((c) => c.startsWith('npcs:'))) withMinus4.owner++;
  if (p.c.some((c) => c.startsWith('npcs:'))) withMinus4.players++;
  const ro = trustRow(j.owner); const rp = trustRow(j.player);
  if (o.s !== p.s) diffScore.push({ k, o, p, ro, rp, lead: leaderLines(j.player) });
  if (o.b !== p.b) diffBand.push(k);
  if (JSON.stringify(ro.map((x) => x.split(': ').slice(1).join(': '))) !== JSON.stringify(rp.map((x) => x.split(': ').slice(1).join(': ')))) diffRow.push({ k, ro, rp });
  const v = veiledOf(j.town);
  if (v > 0) veiled.push({ k, v, o, p, ro, rp, lead: leaderLines(j.player).slice(0, 4) });
}
console.log(JSON.stringify({ towns, ownerTakesMinus4: withMinus4.owner, playersTakeMinus4: withMinus4.players, playersScoreDiffers: diffScore.length, playersBandDiffers: diffBand.length, printedTrustRowDiffers: diffRow.length, townsWithVeiledCards: veiled.length }));
console.log('\n== players\' score differs from the owner\'s ==');
for (const d of diffScore) console.log(JSON.stringify(d));
console.log('\n== printed trust row differs between the two pages ==');
for (const d of diffRow.slice(0, 40)) console.log(JSON.stringify(d));
console.log(`\n== ${N} towns with veiled cards (of ${veiled.length}) ==`);
for (const d of veiled.slice(0, N)) console.log(JSON.stringify(d));
