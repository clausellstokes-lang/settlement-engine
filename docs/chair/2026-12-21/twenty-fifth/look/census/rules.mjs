/**
 * rules.mjs: THE RULES OF THE OWNER'S WORDS SINCE CENSUS 1 (CENSUS 2; the chair's word of 02:42 UTC on 2026-12-20), shared
 * by report.mjs (R4) and fixes.mjs (the table), so that the two cannot differ.
 *
 *  (N1) BRITISH SPELLING for every word a person reads: a printed word of the app's own in the American spelling is a row.
 *       The -ize forms stay (organize, realize, recognize are the British forms this site keeps). A STORED word (a key, a
 *       saved town's own word, a string that is compared or matched) is never a row, only its print is: the census reads
 *       print alone, and a row's fix is always "at the print step".
 *  (N2) THE MARKS OF WRITING TAKE THE CURLY FORM: a straight quote or apostrophe in a line a person reads is a row.
 */

/** [American form (a stem; the word's ending is kept), the British form]. Only forms that differ; -ize stays. */
const PAIRS = [
  ['color', 'colour'], ['favor', 'favour'], ['honor', 'honour'], ['behavior', 'behaviour'], ['neighbor', 'neighbour'],
  ['harbor', 'harbour'], ['rumor', 'rumour'], ['armor', 'armour'], ['vigor', 'vigour'], ['humor', 'humour'], ['labor', 'labour'],
  ['flavor', 'flavour'], ['savior', 'saviour'], ['odor', 'odour'], ['valor', 'valour'], ['rigor', 'rigour'], ['endeavor', 'endeavour'],
  ['parlor', 'parlour'], ['splendor', 'splendour'], ['vapor', 'vapour'], ['candor', 'candour'], ['clamor', 'clamour'], ['fervor', 'fervour'],
  ['glamor', 'glamour'], ['ardor', 'ardour'], ['demeanor', 'demeanour'], ['tumor', 'tumour'], ['center', 'centre'], ['theater', 'theatre'],
  ['fiber', 'fibre'], ['caliber', 'calibre'], ['somber', 'sombre'], ['maneuver', 'manoeuvre'], ['meager', 'meagre'], ['saber', 'sabre'],
  ['defense', 'defence'], ['offense', 'offence'], ['pretense', 'pretence'], ['catalog', 'catalogue'], ['gray', 'grey'],
  ['traveled', 'travelled'], ['traveling', 'travelling'], ['traveler', 'traveller'], ['canceled', 'cancelled'], ['canceling', 'cancelling'],
  ['labeled', 'labelled'], ['labeling', 'labelling'], ['modeled', 'modelled'], ['modeling', 'modelling'], ['leveled', 'levelled'],
  ['leveling', 'levelling'], ['fueled', 'fuelled'], ['signaled', 'signalled'], ['counselor', 'counsellor'], ['jeweler', 'jeweller'],
  ['jewelry', 'jewellery'], ['fulfill', 'fulfil'], ['enroll', 'enrol'], ['skillful', 'skilful'], ['installment', 'instalment'],
  ['mold', 'mould'], ['plow', 'plough'], ['skeptic', 'sceptic'], ['aluminum', 'aluminium'], ['sulfur', 'sulphur'], ['cozy', 'cosy'],
  ['analyze', 'analyse'], ['analyzing', 'analysing'], ['paralyze', 'paralyse'], ['judgment', 'judgement'], ['acknowledgment', 'acknowledgement'],
  ['aging', 'ageing'], ['airplane', 'aeroplane'], ['esthetic', 'aesthetic'], ['encyclopedia', 'encyclopaedia'], ['archeolog', 'archaeolog'],
  ['paleo', 'palaeo'], ['dialog', 'dialogue'], ['peddler', 'pedlar'], ['woolen', 'woollen'], ['gaol', 'gaol'],
].filter(([a, b]) => a !== b);
const SUFFIX = '(s|ed|ing|ful|ous|able|ite|ites|ist|ists|y|ies|less|ly|ism|er|ers)?';
const AMERICAN = PAIRS.map(([a, b]) => [new RegExp(`(^|[^A-Za-z])(${a})${SUFFIX}(?![A-Za-z])`, 'gi'), b, a]);

/** the American forms a line prints (stem list), or [] */
export const americanIn = (t) => {
  const out = [];
  for (const [re, , a] of AMERICAN) { re.lastIndex = 0; if (re.test(t)) out.push(a); }
  return out;
};
/** the line with each American form turned British (the print step is the place to do it; a stored word is never turned) */
export const toBritish = (t) => {
  let s = t;
  for (const [re, b] of AMERICAN) {
    re.lastIndex = 0;
    s = s.replace(re, (m, pre, stem, suf) => {
      const out = stem[0] === stem[0].toUpperCase() ? b.charAt(0).toUpperCase() + b.slice(1) : b;
      return `${pre}${stem === stem.toUpperCase() && stem.length > 1 ? out.toUpperCase() : out}${suf || ''}`;
    });
  }
  return s;
};

export const hasStraight = (t) => /["']/.test(t);
/** the line with its straight quotes and apostrophes made curly */
export const toCurly = (t) => t
  .replace(/(^|[\s(\[\u2014\u2013-])"/g, '$1\u201C').replace(/"/g, '\u201D')
  .replace(/(^|[\s(\[\u2014\u2013-])'/g, '$1\u2018').replace(/'/g, '\u2019');
