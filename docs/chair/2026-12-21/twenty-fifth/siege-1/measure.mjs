// SIEGE 1, THE MEASURE: 240 places of all sizes, each forged twice from one seed, in peace and under a siege.
//   node docs/chair/2026-12-21/twenty-fifth/siege-1/measure.mjs run <out.json> <part> <parts>
//   node docs/chair/2026-12-21/twenty-fifth/siege-1/measure.mjs read <out.json> [<out.json> ...]
// Points of the order: (1) the take never less than in peace; (2) smuggling houses earn, and more; (3) no smuggling
// house, service, chain or line reads "Stopped by the siege."; (4) a criminal power of peace stands under the siege;
// (5) the rung never falls below the rung of peace; (6) the people in the criminals' pay do not fall. A third
// forging of every place, on a road cut off, measures the smuggling houses there.
import { resolve } from 'node:path';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const [mode, out, ...rest] = process.argv.slice(2);
const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const RUNGS = ['none', 'adversarial', 'equilibrium', 'corrupted', 'capture'];
if (mode === 'run') {
  const [part, parts] = rest.map(Number);
  const imp = (p) => import(resolve(process.cwd(), p));
  const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
  const { criminalTakeOf } = await imp('src/generators/economy/incomeShares.js');
  const { criminalCaptureOf } = await imp('src/generators/economy/criminalCapture.js');
  const { criminalPowersOf, allegianceOf } = await imp('src/domain/people/allegiance.js');
  const { crisisStoppedRowOf } = await imp('src/domain/display/crisisStoppedRow.js').catch(() => ({}));
  const read = (s) => {
    const houses = criminalCaptureOf(s, { take: criminalTakeOf(s) }).houses.filter((h) => h.criminal);
    const smug = (s.institutions || []).filter((i) => /smuggl/i.test(String(i?.name)) && i?.status !== 'ruined').map((i) => String(i.name));
    const text = JSON.stringify(s);
    return {
      types: [s.config?.stressTypes || []].flat(), route: s.config?.tradeRouteAccess,
      opening: Number(s.economicState?.safetyProfile?.blackMarketCapture) || 0, take: criminalTakeOf(s),
      line: (s.economicState?.incomeSources || []).filter((r) => r.isCriminal).reduce((a, r) => a + r.percentage, 0),
      crim: [...new Set(houses.map((h) => h.name))], roster: (s.institutions || []).length, smug,
      smugEarns: houses.filter((h) => smug.includes(h.name)).reduce((a, h) => a + h.counted, 0),
      powers: criminalPowersOf(s).map((p) => [String(p.faction), p.power, !!p.isGoverning]),
      rung: s.powerStructure?.criminalCaptureState || 'none', agents: (s.npcs || []).filter((n) => allegianceOf(n)).length,
      people: (s.npcs || []).length, gov: s.powerStructure?.government,
      stoppedChains: (s.economicState?.activeChains || []).filter((c) => /smuggl|contraband|black.?market/i.test(JSON.stringify([c.chainId, c.label, c.processingInstitutions])) && ['impaired', 'broken'].includes(c.status)).map((c) => `${c.chainId}:${c.status}`),
      hash: createHash('sha256').update(text).digest('hex').slice(0, 16),
    };
  };
  void crisisStoppedRowOf;
  const rows = [];
  let k = 0;
  for (const tier of TIERS) for (let n = 0; n < 40; n += 1) {
    if ((k++) % parts !== part) continue;
    // every fourth place as the dials fall; the others with crime raised, so that every size holds criminal houses
    const dials = n % 4 === 0 ? {} : { priorityCriminal: [0, 60, 78, 92][n % 4], priorityMilitary: [0, 45, 35, 25][n % 4] };
    const seed = `siege1-${tier}-${n}`;
    const forge = (extra) => { try { return read(generateSettlementPipeline({ settType: tier, selectedStressesRandom: false, selectedStresses: [], ...dials, ...extra }, null, { seed, customContent: {} })); } catch (e) { return { error: String(e?.message || e) }; } };
    rows.push({ seed, tier, dials, peace: forge({}), siege: forge({ selectedStresses: ['under_siege'] }), cut: forge({ tradeRouteAccess: 'isolated' }) });
  }
  writeFileSync(out, JSON.stringify(rows));
} else {
  const rows = [out, ...rest].flatMap((f) => JSON.parse(readFileSync(f, 'utf8')));
  const mid = (xs) => { const v = xs.slice().sort((a, b) => a - b); return v.length ? v[Math.floor(v.length / 2)] : '-'; };
  const lead = (r) => r.powers.filter((p) => !p[2]);
  const ok = rows.filter((r) => !r.peace.error && !r.siege.error && r.siege.types.includes('under_siege'));
  console.log(`places ${rows.length}; read ${ok.length}; failed ${rows.length - ok.length}`);
  console.log('| size | places | opening p/s | take p/s | agents p/s |\n|---|---|---|---|---|');
  for (const t of TIERS) { const x = ok.filter((r) => r.tier === t); const m = (f) => `${mid(x.map((r) => f(r.peace)))} / ${mid(x.map((r) => f(r.siege)))}`; console.log(`| ${t} | ${x.length} | ${m((r) => r.opening)} | ${m((r) => r.take)} | ${m((r) => r.agents)} |`); }
  const show = (name, bad, of) => console.log(`${bad.length ? 'FAILS' : 'holds'} ${name}: ${bad.length} of ${of}${bad.length ? '  ' + bad.slice(0, 40).map((r) => `${r.seed}(${r.why})`).join(' ') : ''}`);
  const w = (list, f) => list.map((r) => ({ ...r, why: f(r) }));
  show('(1) the take falls', w(ok.filter((r) => r.siege.take < r.peace.take), (r) => `${r.peace.take}>${r.siege.take}`), ok.length);
  show('(1) the take does not grow though the opening does', w(ok.filter((r) => r.peace.take > 0 && r.siege.opening > r.peace.opening && r.siege.take <= r.peace.take), (r) => `${r.peace.take}>${r.siege.take}`), ok.filter((r) => r.peace.take > 0 && r.siege.opening > r.peace.opening).length);
  const sm = ok.filter((r) => r.siege.smug.length);
  show('(2) a smuggling house earns nothing under a siege', w(sm.filter((r) => r.siege.opening > 0 && !(r.siege.smugEarns > 0)), (r) => r.siege.smug.join('+')), sm.length);
  const both = ok.filter((r) => r.siege.smug.length && r.peace.smug.length);
  show('(2) the smuggling houses earn less than in peace', w(both.filter((r) => r.siege.smugEarns < r.peace.smugEarns - 1e-9), (r) => `${r.peace.smugEarns.toFixed(1)}>${r.siege.smugEarns.toFixed(1)}`), both.length);
  show('(2) smugglers of peace not on the roster', w(ok.filter((r) => r.peace.smug.length && !r.siege.smug.length), (r) => r.peace.smug.join('+')), ok.filter((r) => r.peace.smug.length).length);
  show('(3) a smuggling chain stopped', w(ok.filter((r) => r.siege.stoppedChains.length), (r) => r.siege.stoppedChains.join('+')), ok.length);
  show('(4) the criminal power leaves', w(ok.filter((r) => r.peace.powers.length && !r.siege.powers.length), (r) => JSON.stringify(r.peace.powers)), ok.filter((r) => r.peace.powers.length).length);
  show('(4) its share falls', w(ok.filter((r) => lead(r.peace).length && lead(r.siege).length && lead(r.siege)[0][1] < lead(r.peace)[0][1]), (r) => `${lead(r.peace)[0][1]}>${lead(r.siege)[0][1]}`), ok.filter((r) => lead(r.peace).length).length);
  show('(5) the rung falls', w(ok.filter((r) => RUNGS.indexOf(r.siege.rung) < RUNGS.indexOf(r.peace.rung)), (r) => `${r.peace.rung}>${r.siege.rung}`), ok.length);
  show('(6) the people in their pay fall', w(ok.filter((r) => r.siege.agents < r.peace.agents), (r) => `${r.peace.agents}>${r.siege.agents}`), ok.length);
  const cut = rows.filter((r) => !r.cut.error && r.cut.smug.length && r.cut.opening > 0);
  show('(cut off) a smuggling house earns nothing', w(cut.filter((r) => !(r.cut.smugEarns > 0)), (r) => r.cut.route), cut.length);
  console.log('peace, all records:', createHash('sha256').update(rows.map((r) => r.seed + r.peace.hash).sort().join()).digest('hex').slice(0, 16));
}
