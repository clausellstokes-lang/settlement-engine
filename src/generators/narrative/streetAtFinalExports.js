/**
 * generators/narrative/streetAtFinalExports.js: THE STREET BESIDE THE FINISHED EXPORTS (ROUND 2, wealth). The way in is written before the last goods
 * join the exports, so "none of it is going anywhere" could stand where the finished list sells cloth as the settlement's own. A line that denies a good
 * is sold (`excludes: 'exported: <good>'`) is asked once more on the finished record: where the Exports print that good, less what only passes through,
 * and no siege holds the roads, the line of the same pool that shows it leaving takes its place, or else the first line there that is true. No draw;
 * where the line holds, nothing is written.
 * @enforced-by tests/domain/coherence/round2WealthChanges.test.js
 */
import { ARRIVAL_SENSES } from '../../data/arrivalProse.js';
import { WORKING_CHAIN_STATUSES } from '../../domain/facts/chainWorking.js';
import { atomHolds, declarationAdmits } from '../../domain/facts/factVocabulary.js';
import { factsOf } from '../../domain/facts/factsOf.js';
import { EXPORTED_GOODS } from '../../domain/facts/goodExported.js';

/** @typedef {{ text: (name: string) => string, needs?: string[], excludes?: string[], crisis?: string[], twinOf?: string }} StreetLine */
const DENIED = /^exported: (.+)$/;
/** Every line that denies a good is sold, with its good and its pool. @type {ReadonlyArray<{ line: StreetLine, good: string, pool: StreetLine[] }>} */
const DENYING = ARRIVAL_SENSES.flatMap((sense) => [sense.lines, sense.dominant].flatMap((rows) => {
  const pool = /** @type {StreetLine[]} */ (/** @type {unknown[]} */ (rows ?? []).filter((l) => !!l && typeof l === 'object'));
  return pool.flatMap((line) => (line.excludes ?? []).flatMap((atom) => { const good = DENIED.exec(atom)?.[1]; return good ? [{ line, good, pool }] : []; }));
}));

/** @param {any} settlement the finished record (written) @returns {void} */
export function settleStreetToExports(settlement) {
  const scene = settlement?.arrivalScene, name = String(settlement?.name ?? '');
  if (typeof scene !== 'string') return;
  const hit = DENYING.find(({ line }) => scene.includes(line.text(name)));
  if (!hit) return;
  const words = /** @type {Record<string, RegExp>} */ (EXPORTED_GOODS)[hit.good], facts = factsOf(settlement);
  // a good that passes through is sold as the settlement's own where a chain at work here makes it (`tradeListDisplay.js` prints it so)
  const eco = settlement.economicState ?? {}, bare = (/** @type {string} */ x) => x.replace(/\s*\([^)]*\)/g, '').trim().toLowerCase();
  const made = new Set((eco.activeChains ?? []).filter((/** @type {any} */ c) => WORKING_CHAIN_STATUSES.includes(String(c?.status)) && !c.entrepot).flatMap((/** @type {any} */ c) => (c.outputs ?? []).map(String).map(bare)));
  const sold = (eco.primaryExports ?? []).map(String).some((/** @type {string} */ x) => words.test(x) && (!/\(transit\)/i.test(x) || made.has(bare(x))));
  if (!sold || atomHolds('crisis: under_siege', facts) === true) return;
  const holds = (/** @type {StreetLine} */ line) => declarationAdmits({ needs: line.needs ?? [], excludes: line.excludes ?? [], crisis: line.crisis }, facts, { crisisScoped: true }).admitted;
  const others = hit.pool.filter((line) => line !== hit.line && !line.excludes?.includes(`exported: ${hit.good}`) && !scene.includes(line.text(name)) && holds(line));
  const said = others.find((line) => line.needs?.includes(`exported: ${hit.good}`)) ?? others[0];
  if (said) settlement.arrivalScene = scene.replace(hit.line.text(name), said.text(name));
}
