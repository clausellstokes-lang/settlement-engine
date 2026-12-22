/**
 * A town with a government laid on it by the one leaf (`domain/seat/governmentRecord.js`), for the tests of what prints
 * it: forged under the standing law, its council's row folded into the power named here.
 */
import { boxFor, folkBoxFor, governmentOfBox } from '../../src/data/governmentGrid.js';
import { layGovernment } from '../../src/domain/seat/governmentRecord.js';

/** @param {any} town @param {{ power: string, kind: string, way: string, sex?: string|null, why?: any, crisis?: any, officePart?: number }} seat @returns {any} */
export function seatedTown(town, { power, kind, way, sex = null, why = null, crisis = null, officePart = 0.4 }) {
  const tier = town.tier;
  const verdicts = { ruler: 'other', body: way === 'council' || way === 'assembly', office: null, form: {} };
  const box = boxFor({ kind, tier, way });
  if (!box) throw new Error(`no box: ${kind} ${tier} ${way}`);
  const seat = {
    ...governmentOfBox(box, { sex }), verdicts, from: 'born', power, kind, sex, officePart, crisis, standing: null,
    folk: { ...governmentOfBox(folkBoxFor({ tier, way })), verdicts }, why, vacant: false, captureState: null,
  };
  return { ...town, powerStructure: layGovernment(town.powerStructure, seat) };
}
