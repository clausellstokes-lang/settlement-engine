/**
 * government-measure.mjs: THE MEASURE OF THE GOVERNMENTS (GOVERNMENT TWO 11). It forges places through the real road under the
 * grid's law (`_seatLawVersion: 3`), in parts that run side by side, and reads the parts together:
 *
 *   node scripts/audit/government-measure.mjs --part 0 --of 4 --places 1440 --out part-0.json     (one part of four)
 *   node scripts/audit/government-measure.mjs --read part-0.json part-1.json part-2.json part-3.json
 *
 * The places: every size in turn, every route and land in turn; half on the default form and half with the five sliders at
 * random; in each half the crisis left to the forge for one place and one of the fifteen forced for the next. The seeds are
 * fixed, so two runs of one build read the same.
 *
 * WHAT IT SAYS: who holds the seat, how they rule and under which name, by size; whether the ruler is the strongest power; every
 * box of the grid no place reached; every closed box a place wore (a fault); a government past one place in three of its
 * size; the magic a Wizard's crown stood on; what the Mages hold where an arcane house stands (R-16); every record that breaks
 * the law of one marked row. It exits 1 where a fault stands.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { CLOSED_BOXES, GOVERNMENT_BOXES, gridBandOf, gridPowerOf } from '../../src/data/governmentGrid.js';

const args = process.argv.slice(2);
/** @param {string} name @param {string} [fallback] */
const flag = (name, fallback) => { const i = args.indexOf(`--${name}`); return i < 0 ? fallback : args[i + 1]; };

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const ROUTES = ['road', 'river', 'crossroads', 'port', 'isolated'];
const LANDS = ['plains', 'forest', 'hills', 'coastal', 'riverside', 'mountain', 'desert'];
const CRISES = ['under_siege', 'famine', 'occupied', 'politically_fractured', 'indebted', 'recently_betrayed', 'infiltrated', 'plague_onset',
  'succession_void', 'monster_pressure', 'insurgency', 'mass_migration', 'wartime', 'religious_conversion', 'slave_revolt'];
const SLIDERS = ['priorityEconomy', 'priorityMilitary', 'priorityMagic', 'priorityReligion', 'priorityCriminal'];
const ARCANE_HOUSE = /mage|wizard|alchem|arcane|academy of magic|enchant/i;

async function forgePart() {
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
  const { createPRNG } = await import('../../src/kernel/prng.js');
  await loadGenerationLawPayloads();
  /** @param {number} i */
  const configOf = (i) => {
    const rng = createPRNG(`government-measure-config-${i}`);
    const at = Math.floor(i / 4);
    return {
      ...DEFAULT_CONFIG, settType: TIERS[at % 6], tradeRouteAccess: ROUTES[Math.floor(at / 6) % 5], terrainOverride: LANDS[Math.floor(at / 6) % 7],
      ...(i % 4 >= 2 ? Object.fromEntries(SLIDERS.map((k) => [k, rng.randInt(0, 100)])) : {}),
      ...(i % 2 === 1 ? { selectedStresses: [CRISES[at % 15]], selectedStressesRandom: false } : {}),
    };
  };
  const rows = [];
  for (let i = Number(flag('part', '0')); i < Number(flag('places', '1440')); i += Number(flag('of', '1'))) {
    const config = { ...birthConfig(configOf(i)), _seatLawVersion: 3 };
    /** @type {any} */ let s;
    try { s = generateSettlementPipeline(config, null, { seed: `government-measure-${i}`, customContent: {} }); } catch (e) { rows.push({ i, threw: String(e?.stack).split('\n').slice(0, 3).join(' | ') }); continue; }
    const { seat, government, governingName, factions, publicLegitimacy } = s.powerStructure;
    const standing = seat.standing ?? { kind: seat.kind, power: governingName, government: seat };
    rows.push({
      i, tier: s.tier, form: i % 4 >= 2 ? 'sliders' : 'default', free: i % 2 === 0, government, governingName, kind: seat.kind,
      standing: { kind: standing.kind, power: standing.power, way: standing.government.way, name: standing.government.name, box: standing.government.box },
      why: seat.why, crisis: seat.crisis?.kind ?? null, score: publicLegitimacy?.score,
      magic: s.config?.priorityMagic ?? null, arcaneHouse: s.institutions.some((h) => ARCANE_HOUSE.test(h.name)),
      powers: factions.map((f) => [f.faction, f.power, f.isGoverning === true]),
      swapped: (s.simulationTrace || []).some((t) => t.result === 'gave_way'),
    });
  }
  writeFileSync(String(flag('out', 'part.json')), JSON.stringify(rows));
  console.log(`${rows.length} places`);
}

/** @param {any[]} rows @param {(r: any) => unknown} of @returns {Array<[string, number]>} */
const tally = (rows, of) => { const m = new Map(); for (const r of rows) m.set(of(r), (m.get(of(r)) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); };
/** @param {any[]} rows @param {(r: any) => unknown} of */
const shares = (rows, of) => tally(rows, of).map(([k, n]) => `${k} ${((100 * n) / rows.length).toFixed(1)}`).join(', ');
/** The powers a place holds, blocs and movements aside. */
const POWERS = new Set(['Merchants', 'Nobility', 'Gentry', 'Manor', 'Military', 'Religion', 'Artisans', 'Arcane', 'Organized Crime', 'Elders', 'Officials']);
/** @param {any} r */
const powersOf = (r) => r.powers.filter((p) => POWERS.has(p[0]));
/** A place where the question can be asked: more than one power, and no occupier. @param {any} r */
const contested = (r) => r.kind !== 'occupation' && powersOf(r).length > 1;
/** Is no other power's printed figure above the ruler's? @param {any} r */
const ruledByTheFirst = (r) => { const own = r.powers.find((p) => p[2])?.[1] ?? 0; return powersOf(r).every((p) => p[1] <= own); };
/** @param {any[]} rows */
const firstOf = (rows) => { const at = rows.filter(contested); return at.length ? `${((100 * at.filter(ruledByTheFirst).length) / at.length).toFixed(1)} of ${at.length}` : 'none'; };

function readParts() {
  const rows = args.slice(args.indexOf('--read') + 1).flatMap((f) => JSON.parse(readFileSync(f, 'utf8')));
  const threw = rows.filter((r) => r.threw);
  const born = rows.filter((r) => !r.threw);
  /** @type {string[]} */ const faults = [];
  if (threw.length) faults.push(`${threw.length} places threw: ${tally(threw, (r) => r.threw).map(([k, n]) => `${n}x ${k}`).join(' ; ')}`);
  const broken = born.filter((r) => r.powers.filter((p) => p[2]).length !== 1 || r.powers.reduce((a, p) => a + p[1], 0) !== 100 || r.powers.some((p) => p[0] === r.government) || !r.government);
  if (broken.length) faults.push(`${broken.length} records break the law of one marked row: ${broken.slice(0, 8).map((r) => r.i)}`);
  for (const [name, set] of [['ALL', born], ['DEFAULT FORM, NO CRISIS FORCED', born.filter((r) => r.form === 'default' && r.free)], ['RANDOM SLIDERS, NO CRISIS FORCED', born.filter((r) => r.form === 'sliders' && r.free)], ['A CRISIS FORCED', born.filter((r) => !r.free)]]) {
    console.log(`\n${name}: ${set.length} places | holder ${shares(set, (r) => r.standing.kind)} | the strongest power rules in ${firstOf(set)}`);
    for (const tier of TIERS) {
      const at = set.filter((r) => r.tier === tier);
      if (!at.length) continue;
      console.log(`  ${tier} ${at.length} | strongest rules ${firstOf(at)} | holder ${shares(at, (r) => r.standing.kind)}\n    ways ${shares(at, (r) => r.standing.way)}\n    ${shares(at, (r) => r.standing.name)}`);
      const most = tally(at, (r) => r.standing.name)[0];
      if (most[1] * 3 > at.length) console.log(`    PAST ONE IN THREE: ${most[0]} ${((100 * most[1]) / at.length).toFixed(1)}`);
    }
  }
  for (const form of ['default', 'sliders']) {
    const at = born.filter((r) => r.form === form && r.free && contested(r));
    const share = (100 * at.filter(ruledByTheFirst).length) / at.length;
    if (at.length > 200 && (share < 55 || share > 65)) faults.push(`the strongest power rules in ${share.toFixed(1)} of a hundred (${form}), outside 55 to 65`);
  }
  const reached = new Set(born.map((r) => `${gridPowerOf(r.standing.kind)}|${r.tier}|${r.standing.way}|${r.standing.name.replace('Lady', 'Lord').replace('Queen', 'King').replace('Priestess', 'Priest').replace('Headwoman', 'Headman')}`));
  const unborn = GOVERNMENT_BOXES.filter((b) => b.power !== 'occupiers').flatMap((b) => b.tiers.filter((t) => !reached.has(`${b.power}|${t}|${b.way}|${b.name}`)).map((t) => `${b.power} ${t} ${b.way}: ${b.name}`));
  console.log(`\nBOXES NO PLACE REACHED, by size: ${unborn.length}\n  ${unborn.join('\n  ')}`);
  const closed = born.filter((r) => CLOSED_BOXES[`${gridPowerOf(r.standing.kind)}.${gridBandOf(r.tier)}.${r.standing.way}`]);
  if (closed.length) faults.push(`${closed.length} places wear a closed box: ${closed.slice(0, 8).map((r) => r.i)}`);
  const wizards = born.filter((r) => /^Wizard/.test(r.standing.name));
  console.log(`\nWIZARD CROWNS: ${wizards.length}; ${wizards.map((r) => `${r.tier} at magic ${r.magic}`).join(', ')}`);
  const early = wizards.filter((r) => /King|Queen/.test(r.standing.name) && Number(r.magic) <= 65);
  if (early.length) faults.push(`${early.length} Wizard Kings or Queens where magic is 65 or less`);
  for (const tier of ['village', 'town']) for (const [word, from, to] of [['low', 0, 40], ['middle', 41, 80], ['high', 81, 100]]) {
    const at = born.filter((r) => r.tier === tier && r.arcaneHouse && Number(r.magic) >= from && Number(r.magic) <= to);
    console.log(`  THE MAGES IN A ${tier.toUpperCase()} with an arcane house, magic ${word}: ${at.filter((r) => r.standing.kind === 'arcane').length} of ${at.length}`);
  }
  console.log(`\nSEAT, WHY: ${shares(born, (r) => r.why?.seat)}\nCRISIS IN FRONT: ${shares(born, (r) => r.crisis ?? (r.kind === 'occupation' ? 'occupied' : 'none'))}\nA HOUSE GAVE WAY: ${((100 * born.filter((r) => r.swapped).length) / born.length).toFixed(1)}`);
  console.log(faults.length ? `\nFAULTS\n  ${faults.join('\n  ')}` : '\nNO FAULT');
  process.exitCode = faults.length ? 1 : 0;
}

if (args.includes('--read')) readParts(); else await forgePart();
