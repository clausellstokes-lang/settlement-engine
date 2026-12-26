/**
 * domain/display/streetBesideExports.js: THE STREET BESIDE THE EXPORTS THE PAGE PRINTS (ROUND 2, wealth). The way in is written once, before the last goods
 * join the exports and before a crisis or a change takes some off the page, so its two sentences about a good that leaves (or stays) are asked again where
 * they are printed: a line that shows the good going out (`needs: 'exported: <good>'`) and a line that says it stays (`excludes: 'exported: <good>'`).
 * Asked is the list the Economics page prints as Exports, less what only passes through; under a siege nothing goes out. Where the line does not hold, the
 * other of the pair takes its place, or else the first line of the same pool that is true; where none is, the line stands as it is.
 * Pure: no randomness, no clock, no write. A scene its maker wrote never comes here (`arrivalSceneShown.js`).
 * @enforced-by tests/domain/coherence/round2WealthChanges.test.js
 */
import { ARRIVAL_SENSES } from '../../data/arrivalProse.js';
import { atomHolds, declarationAdmits } from '../facts/factVocabulary.js';
import { factsOf } from '../facts/factsOf.js';
import { EXPORTED_GOODS } from '../facts/goodExported.js';
import { exportsAsPrinted } from './tradeListDisplay.js';

/** @typedef {{ text: (name: string) => string, needs?: string[], excludes?: string[], crisis?: string[], twinOf?: string }} StreetLine */
const OF_GOOD = /^exported: (.+)$/;
const goodIn = (/** @type {ReadonlyArray<string> | undefined} */ atoms) => (atoms ?? []).map((atom) => OF_GOOD.exec(atom)?.[1]).find(Boolean) ?? null;
/** Every line that says a good leaves or stays, with the good and the pool. @type {ReadonlyArray<{ line: StreetLine, good: string, leaves: boolean, pool: StreetLine[] }>} */
const ABOUT_A_GOOD = ARRIVAL_SENSES.flatMap((sense) => [sense.lines, sense.dominant].flatMap((rows) => {
  const pool = /** @type {StreetLine[]} */ (/** @type {unknown[]} */ (rows ?? []).filter((l) => !!l && typeof l === 'object'));
  return pool.flatMap((line) => {
    const [leaving, staying] = [goodIn(line.needs), goodIn(line.excludes)], good = leaving ?? staying;
    return good ? [{ line, good, leaves: leaving !== null, pool }] : [];
  });
}));

/** @param {string} scene the scene as the page has it @param {unknown} settlement the settlement's record @returns {string} */
export function streetBesideExports(scene, settlement) {
  const s = /** @type {{ name?: unknown, economicState?: { primaryExports?: unknown } | null } | null} */ (settlement);
  if (!Array.isArray(s?.economicState?.primaryExports)) return scene;
  const name = String(s?.name ?? ''), hit = ABOUT_A_GOOD.find(({ line }) => scene.includes(line.text(name)));
  if (!hit) return scene;
  const facts = /** @type {any} */ (factsOf(/** @type {any} */ (settlement))), words = /** @type {Record<string, RegExp>} */ (EXPORTED_GOODS)[hit.good];
  const goes = atomHolds('crisis: under_siege', facts) !== true
    && exportsAsPrinted(/** @type {Parameters<typeof exportsAsPrinted>[0]} */ (settlement), { audience: 'owner' }).some((x) => !/\(transit\)/i.test(x) && words.test(x));
  if (goes === hit.leaves) return scene;
  // the two marks on this good are answered by the printed list, every other mark by the record
  const others = (/** @type {string[] | undefined} */ atoms) => (atoms ?? []).filter((atom) => OF_GOOD.exec(atom)?.[1] !== hit.good);
  const holds = (/** @type {StreetLine} */ line) => (goodIn(line.needs) !== hit.good || goes) && (goodIn(line.excludes) !== hit.good || !goes)
    && declarationAdmits({ needs: others(line.needs), excludes: others(line.excludes), crisis: line.crisis ?? [] }, facts, { crisisScoped: true }).admitted;
  const own = hit.line.text(name), fit = hit.pool.filter((line) => line !== hit.line && !scene.includes(line.text(name)) && holds(line));
  const pair = fit.find((line) => (hit.leaves ? goodIn(line.excludes) : goodIn(line.needs)) === hit.good) ?? fit.find((line) => line.twinOf === own) ?? fit[0];
  return pair ? scene.replace(own, () => pair.text(name)) : scene;
}
