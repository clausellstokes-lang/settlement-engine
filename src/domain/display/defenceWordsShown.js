/**
 * domain/display/defenceWordsShown.js: the Defence page's printed words for values that stay as stored.
 *
 * PRINT STEPS ONLY (sheet 10, rows 1109 to 1113, 1117, 1121 and 1140). A capability row's label and status are keys the
 * row predicates, the drawn prose's pools and the folds read; a criminal house's and a kind of crime's names are stored
 * and matched; a made town's lines spell the word as they were written. Every one of them keeps its bytes, and the page,
 * its print and the journal say them through these readers. Pure: no clock, no draw, no write, and no import.
 */

/** @type {Readonly<Record<string, string>>} */
const CAPABILITY_NAMES = Object.freeze({
  'Arcane Support': 'Arcane support',
  'Legal Infrastructure': 'Legal infrastructure',
  'Medical Readiness': 'Medical readiness',
  'Naval Defence': 'Naval defence',
});

/** @type {Readonly<Record<string, string>>} */
const MEDICAL_WORDS = Object.freeze({ 'Hospital present': 'Hospital', 'Clergy care': 'Clergy' });

/** @param {unknown} label @returns {string} */
export const capabilityNameShown = (label) => CAPABILITY_NAMES[String(label)] ?? String(label ?? '');

/**
 * The word beside a capability's name, or '' where the page prints none: a practitioner who stands with the defence is
 * said by the band beside the row ("Arcane support Strong").
 * @param {{ label?: unknown, status?: unknown } | null | undefined} cap @returns {string}
 */
export function capabilityStatusShown(cap) {
  const status = String(cap?.status ?? '');
  if (cap?.label === 'Arcane Support' && status === 'Present') return '';
  if (cap?.label === 'Legal Infrastructure') {
    return status === 'Court + Prison' ? 'Court and prison' : status.replace(/ \+ Prison$/, ' and prison');
  }
  if (cap?.label === 'Medical Readiness') return MEDICAL_WORDS[status] ?? status;
  return status;
}

/** The houses the safety profile lists, as it stores their names, each with its one capital. */
/** @type {Readonly<Record<string, string>>} */
const CRIMINAL_HOUSE_NAMES = Object.freeze({
  "Thieves' Guild Chapter": "Thieves' guild chapter",
  "Thieves' Guild (Powerful)": "Thieves' guild (powerful)",
  "Thieves' Guild": "Thieves' guild",
  "Assassins' Guild": "Assassins' guild",
  'Rival Gangs': 'Rival gangs',
  'Black Market': 'Black market',
  'Black Market Bazaar': 'Black market bazaar',
  'Smuggling Operation': 'Smuggling operation',
  'Smuggling Network': 'Smuggling network',
  'Street Gang': 'Street gang',
  'Front Businesses': 'Front businesses',
  'Underground City': 'Underground city',
  'Gambling Den': 'Gambling den',
  'Gambling Halls': 'Gambling halls',
  'Gambling District': 'Gambling district',
  'Red Light District': 'Red light district',
});

/** A house as listed under the criminal institutions; a name of its own (a renamed or authored house) as written.
 * @param {unknown} name @returns {string} */
export const criminalHouseShown = (name) => CRIMINAL_HOUSE_NAMES[String(name)] ?? String(name ?? '');

/** A kind of crime as a heading: its first letter raised, the rest as written. @param {unknown} kind @returns {string} */
export function crimeKindShown(kind) {
  const s = String(kind ?? '');
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Whether a criminal power has a name of its own (never the general one, never the guild, which is a house).
 * @param {unknown} name @returns {boolean} */
export function criminalPowerNamed(name) {
  const n = String(name ?? '').trim().replace(/\u2019/g, "'").toLowerCase();
  return !!n && n !== "thieves' guild" && n !== 'organized crime' && n !== 'organised crime';
}

/** The one spelling of one word, as a stored or drawn line is printed: "organized". Never a person's own line.
 * @param {unknown} line @returns {unknown} */
export function organizedShown(line) {
  return typeof line === 'string' ? line.replace(/\b([Oo])rganis(?=e|ing|ation)/g, '$1rganiz') : line;
}
