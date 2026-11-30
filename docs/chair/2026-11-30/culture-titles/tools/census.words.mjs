/**
 * CULTURE-TITLES 127 (2026-11-30) — the census's words, one regex each. A TITLE is matched case-blind (the record holds
 * "the abbot", the page prints "Abbot"), except the words that are also ordinary English ("prior", "dean", "mass",
 * "mother"), which are matched only in their title's form. Imports nothing.
 */
const word = (family, w, flags = 'i') => ({ family, word: w, re: new RegExp(`\\b${w}\\b`, flags) });
const titled = (family, w, re) => ({ family, word: w, re });

const CLERGY = 'A clergy title (Christian)';
const BUILD = 'B building (Christian)';
const CHURCH = 'C the word "church"';
const CIVIC = 'D civic office (English)';
const NATION = 'E another nation\'s word in the neutral base';
const MONASTIC = 'F monastic (cross-faith word; listed, not counted as a leak)';
const CAL = 'G Christian calendar or scripture (outside the brief: a note)';

export const CENSUS_WORDS = Object.freeze([
  ...['Vicar', 'Pastor', 'Reverend', 'Curate', 'Rector', 'Parson', 'Deacon', 'Archdeacon', 'Bishops?', 'Archbishops?', 'Abbots?', 'Abbess(?:es)?',
    'Prioress', 'Friars?', 'Chaplains?', 'Under-Chaplain', 'Cardinal', 'Prelate', 'Canoness', 'Hospitaller', 'Almoner', 'Sexton', 'Verger', 'Patriarch', 'Pope', 'Monsignor'].map((w) => word(CLERGY, w)),
  titled(CLERGY, 'Prior (title)', /\bPrior\b(?! to)/),
  titled(CLERGY, 'Dean (title)', /\b(?:Dean|the dean)\b/),
  titled(CLERGY, 'Father/Mother (honorific before a name)', /\b(?:Father|Mother)(?: Abbot| Abbess)? [A-Z][a-z]/),
  titled(CLERGY, 'Brother/Sister (honorific)', /\b(?:Brother|Sister) (?:Hospitaller|[A-Z][a-z]+ [A-Z])/),
  ...['parish', 'parishes', 'parishioners?', 'cathedrals?', 'chapels?', 'abbeys?', 'priory', 'priories', 'friary', 'friaries', 'nunnery', 'convents?',
    'minster', 'chantry', 'rectory', 'vicarage', 'deanery', 'diocese', 'bishopric', 'cloisters?', 'churchyards?', 'ecclesiastical'].map((w) => word(BUILD, w)),
  word(CHURCH, 'church'), word(CHURCH, 'churches'),
  ...['Aldermen', 'Alderman', 'Reeves?', 'Sheriff', 'Mayor', 'Lord Mayor', 'Burgess(?:es)?', 'Bailiffs?', 'Beadle', 'Squire', 'Yeoman', 'Goodman', 'Goodwife', 'Shire'].map((w) => word(CIVIC, w)),
  ...['Burgomaster', 'Lord Burgomaster', 'Doge'].map((w) => word(NATION, w)),
  ...['monks?', 'nuns?', 'monaster(?:y|ies)', 'monastic'].map((w) => word(MONASTIC, w)),
  titled(CAL, 'Mass (the rite)', /\bMass\b(?! [A-Z])/),
  ...['Easter', 'Christmas', 'Lent', 'Vespers', 'Matins', 'Saint', 'Sabbath', 'Gospel', 'Bible', 'Christ', 'Christian', 'crusades?', 'Inquisition', 'Inquisitor'].map((w) => titled(CAL, w, new RegExp(`\\b${w}\\b`))),
]);
