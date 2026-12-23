/**
 * generators/economy/criminalCapture.js: THE CAPTURE, ONE PURE SUM (CRIME 1, step (i); the owner's words of 2026-12-21,
 * 06:20 UTC: criminal power "scales with economic advantage", and "economic capture comes from both criminal
 * institutions and from the percentage of contributions of influence they get from legitimate institutions"; the
 * design the owner approved, the chair's record AB-5 point 4 (b)). READ BY NOTHING YET.
 *
 * Over the WORKING houses' income, in points of the town's income (the income rows' hundred):
 * (1) A CRIMINAL HOUSE COUNTS WHOLE. The criminal line is the working criminal houses' own, shared among them by their
 *     sizes against the town and how far each works; a criminal house's part of a lawful line it helps make (a
 *     thieves' guild among the guilds) counts whole too.
 * (2) A LAWFUL HOUSE COUNTS BY THE SHARE OF ITS BACKING THAT GOES TO THE CRIMINAL POWER (`houseBacksOf`, the one
 *     reading of whom a house backs): its part of its line, times that share.
 * ONLY WORKING HOUSES COUNT: a house that is not live, or works at nought (`houseStateFactor`, the one built rule),
 * earns no part of a line; a line no working house makes is money nearby, not money commanded, and is not counted.
 * A house's part of a line is reckoned as the income lines' own rule reckons a line's houses (`incomeShares.js`: the
 * houses of a line, their sizes, their working).
 *
 * THE CRIMINAL HOUSE is the one detector's (`domain/corruption.js :: isCriminalInstitution`); THE CRIMINAL POWER is the
 * criminal powers that do not hold the seat (`domain/people/allegiance.js :: criminalPowersOf`).
 *
 * Pure: no draw, no store, no write.
 */
import { INCOME_LINE_HOUSES } from '../../domain/townEdit/weightIncomeLines.js';
import { houseStateFactor } from '../../domain/institutions/houseState.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { catalogIdForName } from '../../data/institutionalCatalog.js';
import { houseBacksOf } from '../../domain/dossier/powerSupport.js';
import { isCriminalInstitution } from '../../domain/corruption.js';
import { criminalPowersOf } from '../../domain/people/allegiance.js';
import { INCOME_SHARE_SETTINGS, chainGrade, criminalHouseWorking, incomeLineKind, sizeCount } from './incomeShares.js';
import { markIsThePower, weighedRecord } from '../../domain/seat/governmentRecord.js'; // GOVERNMENT ONE 11

/**
 * @typedef {{ name: string, line: string | null, criminal: boolean, income: number, share: number, counted: number }} CaptureHouse
 *   one working house's part of one line: `line` is null for the criminal line; `income` its part of the line in points
 *   of the town's income; `share` the share of its backing that goes to the criminal power (1 for a criminal house);
 *   `counted` what it adds to the capture
 */

/**
 * THE CAPTURE of a settled record (read only).
 * @param {any} town
 * @param {{ take?: number, backs?: ReturnType<typeof houseBacksOf> }} [given] `take`: the criminal line's share to count, in place of the share the record stores; `backs`: this record's backings, where the caller has read them
 * @returns {{ capture: number, own: number, backed: number, power: string | null, houses: CaptureHouse[] }}
 *   `own`: the criminal houses' part; `backed`: the lawful houses' part; `power`: the first criminal power, or null
 */
export function criminalCaptureOf(town, given = {}) {
  town = weighedRecord(town); // a place saved before the government left the list of powers is weighed as it was born
  const s = INCOME_SHARE_SETTINGS;
  const tier = String(town?.tier || '');
  const rows = /** @type {any[]} */ (town?.economicState?.incomeSources || []);
  const live = liveInstitutions(town);
  // a criminal power in the seat is the power itself, and its houses' money is its own; an old criminal council was its government
  const seated = markIsThePower(town?.powerStructure);
  const powers = criminalPowersOf(town).filter((p) => seated || p.isGoverning !== true).map((p) => String(p.faction ?? p.name ?? ''));
  const backs = given.backs ?? houseBacksOf(town);
  /** The share of a house's backing that goes to the criminal power. @param {string} name */
  const toCrime = (name) => Math.min(1, (backs.get(name) || []).filter((b) => powers.includes(String(b.faction))).reduce((a, b) => a + (Number(b.share) || 0), 0));
  /** A house's count on a line: its size against the town times how far it works. @param {any} inst */
  const countOf = (inst) => sizeCount(String(inst.name), tier, s) * houseStateFactor(inst, town);
  /** @type {CaptureHouse[]} */
  const houses = [];
  /** A criminal house's count on the criminal line: how far it works in that trade (SIEGE 1, the take's own rule). @param {any} inst */
  const crimeCountOf = (inst) => sizeCount(String(inst.name), tier, s) * criminalHouseWorking(inst, town);
  /** A line's points shared among its working houses. @param {string | null} line @param {number} points @param {any[]} made */
  const share = (line, points, made) => {
    const counts = made.map(line === null ? crimeCountOf : countOf);
    const sum = counts.reduce((a, v) => a + v, 0);
    if (!(sum > 0) || !(points > 0)) return;
    made.forEach((inst, k) => {
      if (!(counts[k] > 0)) return;
      const criminal = isCriminalInstitution(inst);
      const income = (points * counts[k]) / sum;
      const part = criminal ? 1 : toCrime(String(inst.name));
      houses.push({ name: String(inst.name), line, criminal, income, share: part, counted: income * part });
    });
  };
  const stored = rows.filter((r) => r?.isCriminal).reduce((a, r) => a + (Number(r.percentage) || 0), 0);
  const take = Math.max(0, Math.min(100, given.take ?? stored));
  // the lawful rows share what the take leaves, in their own proportions (the sharer's rule: the criminal row is held)
  const lawfulScale = stored < 100 ? (100 - take) / (100 - stored) : 0;
  share(null, take, live.filter((i) => isCriminalInstitution(/** @type {any} */ (i))));
  for (const r of rows) {
    if (!r || r.isCriminal) continue;
    const source = String(r.source);
    const kind = incomeLineKind(source);
    /** @type {any[]} */
    let made = [];
    if (kind === 'houses') {
      const ids = INCOME_LINE_HOUSES[/** @type {keyof typeof INCOME_LINE_HOUSES} */ (source)];
      made = live.filter((i) => ids.includes(String(catalogIdForName(i?.name) || /** @type {any} */ (i)?.catalogId || '')));
    } else if (kind === 'goods') {
      const names = chainGrade(source, town).houses || [];
      made = live.filter((i) => names.includes(String(i?.name)));
    }
    share(source, (Number(r.percentage) || 0) * lawfulScale, made);
  }
  const own = houses.filter((h) => h.criminal).reduce((a, h) => a + h.counted, 0);
  const backed = houses.filter((h) => !h.criminal).reduce((a, h) => a + h.counted, 0);
  return { capture: own + backed, own, backed, power: powers[0] || null, houses };
}
