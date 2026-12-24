/**
 * power/ownLines.js: A POWER'S OWN LINE IS SO WHERE THE POWER STANDS, on the finished figures (the coherence pass of 2026-12-24).
 *
 * The power step writes a power's line from its raw figure and lowers a claim its word denies (claimStanding.js); the houses, the crisis
 * and the unity of its people then move the figure on. So four lines may come out untrue, and a ready line of the power's kind, true
 * wherever a power stands (data/powerDescriptionLines.js), takes their place:
 *   - the ruler's own (seatedRoster.js :: HOLDER_LINES) on a power that does not rule;
 *   - a line of little say on a power whose word is Significant or more;
 *   - the lord's household "though other powers hold more practical influence", where none is stronger;
 *   - the craft guilds, where no guild of a craft stands.
 * Under the grid's law alone. The sentences after the line stay. No draw: the same settlement gives the same power the same line.
 * @enforced-by tests/generators/power/ownLines.test.js
 */
import { POWER_DESCRIPTION_LINES } from '../../data/powerDescriptionLines.js';
import { activeCrisisTypes } from '../../domain/facts/crisisKind.js';
import { liveInstitutions } from '../../domain/institutions/institutionRoster.js';
import { powerOfRow, rowOfKind } from '../../domain/seat/majorPowers.js';
import { ruledByTheGrid } from '../../domain/seat/seatLaw.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { littleSayOf } from './claimStanding.js';
import { HOLDER_LINES } from './seatedRoster.js';

/** @typedef {Record<string, any>} Rec */

/** Each power of the grid -> the ready lines of its kind; the folk are the Elders of a small place and the Officials of a larger one. */
const READY = Object.freeze({
  merchants: 'Merchants', artisans: 'Artisans', mages: 'Arcane', religion: 'Religion', military: 'Military', nobility: 'Nobility', crime: 'Organized Crime',
});
/** The words of strength beside which "little weight" is not so. */
const OF_WEIGHT = new Set(['Significant', 'Strong', 'Dominant']);
const LORDS_HOUSEHOLD = rowOfKind('noble', 'village').desc;
/** "listened to when trouble comes and seldom before": while a crisis stands, trouble has come. */
const WHEN_TROUBLE_COMES = rowOfKind('military', 'town').desc;

/** The artisans' lines that speak of guilds (rulingStructure.js), and whether one of theirs stands. */
const OF_CRAFT_GUILDS = /^(?:Well-organi[sz]ed craft guilds|Craft guilds|Artisan guilds) [^.]*\./;
const craftGuildStands = (/** @type {Rec} */ s) => liveInstitutions(s).some((i) => /\bguilds?\b/i.test(String(i?.name ?? '')) && /craft/i.test(String(i?.category ?? '')));

/** The ready line this settlement gives a power, always the same one; null for a power of no kind. @param {Rec} s @param {Rec} row @returns {string | null} */
function readyLineOf(s, row) {
  const power = powerOfRow(row);
  const kind = power === 'folk' ? (['thorp', 'hamlet', 'village'].includes(String(s.tier)) ? 'Elders' : 'Officials') : power && Object.hasOwn(READY, power) ? READY[/** @type {keyof typeof READY} */ (power)] : null;
  const lines = kind ? POWER_DESCRIPTION_LINES[/** @type {keyof typeof POWER_DESCRIPTION_LINES} */ (kind)] : null;
  return lines ? lines[fnv1a32(`${s._seed ?? s.id ?? s.name ?? ''}:${row.faction}`) % lines.length] : null;
}

/** The line a power's description opens with, where it is not so of a power that stands there beside the ruler. @param {Rec} row @param {Rec[]} rows @param {boolean} trouble does a crisis stand? @param {boolean} guilds does a guild of a craft stand? @returns {string | null} */
function untrueLineOf(row, rows, trouble, guilds) {
  const desc = String(row.desc);
  return Object.values(HOLDER_LINES).find((line) => desc.startsWith(line))
    ?? (OF_WEIGHT.has(String(row.powerLabel)) && !(trouble && desc.startsWith(WHEN_TROUBLE_COMES)) ? littleSayOf(desc) : null)
    ?? (desc.startsWith(LORDS_HOUSEHOLD) && rows.every((r) => r === row || !(Number(r.power) > Number(row.power))) ? LORDS_HOUSEHOLD : null)
    ?? (guilds ? null : OF_CRAFT_GUILDS.exec(desc)?.[0] ?? null);
}

/**
 * The powers' rows, each with an own line that is so; the same row where it was.
 * @param {Rec} s the settlement @param {Rec[]} rows its powers @returns {Rec[]}
 */
export function withTrueOwnLines(s, rows) {
  if (!ruledByTheGrid(s)) return rows;
  const [trouble, guilds] = [activeCrisisTypes(s).length > 0, craftGuildStands(s)];
  return rows.map((row) => {
    if (!row || row.isGoverning === true || typeof row.desc !== 'string') return row;
    const untrue = untrueLineOf(row, rows, trouble, guilds);
    const ready = untrue ? readyLineOf(s, row) : null;
    return untrue && ready ? { ...row, desc: ready + row.desc.slice(untrue.length) } : row;
  });
}
