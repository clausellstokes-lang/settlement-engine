// M1 CULTURE LEAKS (HEADLINES, 2026-12-05): the word classes; copied into tests/components/ beside the harness (imports are relative to it).
// M1's word classes. foreignTo(culture) -> RegExp or null. Judgement rows are marked in JUDGEMENT.
import { CULTURE_OFFICE_TITLES, BASE_OFFICE_TITLES } from '../../src/data/cultureOfficeTitles.js';
import { FROZEN_WORD_RE } from '../helpers/cultureTrueWords.js';
const CULTURES = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];
export const EUROPEAN = new Set(['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek']);
const words = (o, acc = new Set()) => { if (o == null) return acc; if (typeof o === 'string') { acc.add(o); return acc; } if (typeof o === 'object') for (const v of Object.values(o)) words(v, acc); return acc; };
const base = words(BASE_OFFICE_TITLES);
const own = Object.fromEntries(CULTURES.map((c) => [c, new Set([...words(CULTURE_OFFICE_TITLES[c])].filter((w) => !base.has(w)))]));
const esc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rx = (list, flags = 'i') => new RegExp(`\\b(?:${list.join('|')})\\b`, flags);
// 1 WORSHIP: the 127 frozen words plus the church words (setting-agnostic law: foreign in every culture); druids outside celtic
const CHURCH = String.raw`church(?:es|yard|yards|man|men)?|parish(?:es|ioners?)?|chapels?|cathedrals?|pulpits?|crusad(?:e|es|er|ers|ing)|sacraments?|sacramental|confessions?|confessed|confessor|saints?|baptism|baptized|baptised|communion|catechism|tithe-?barns?|tithes?`;
const WORSHIP_ALL = new RegExp(`${FROZEN_WORD_RE.source}|\\b(?:${CHURCH})\\b`, 'i');
// 2 FOOD: Old-World domesticates and drinks in a Mesoamerican town; New-World crops outside it
const OLD_WORLD = String.raw`wheat|barley|rye|oats|cattle|cows?|oxen|sheep|wool(?:len)?|goats?|pigs?|swine|pork|bacon|ham|horses?|cavalry|mules?|donkeys?|chickens?|hens?|ale|beer|mead|wine|vineyards?|grapes?|olives?|cheeses?|butter|dairy|milk|apples?|cabbages?|hops|mutton|lamb|beef|veal|stables?|horsemen|plough(?:s|men|man)?|plow`;
const NEW_WORLD = String.raw`maize|potato(?:es)?|tomato(?:es)?|chil(?:e|es|i|ies|li|lies)|cacao|chocolate|turkeys?|llamas?|alpacas?|tobacco|vanilla|avocados?`;
// 3 INSTITUTIONS: the adventurers' guild (the owner's own example) everywhere; a guild outside the European cultures (judgement)
const ADVENTURERS = /adventurers?['’]? guilds?|adventuring guilds?/i;
const GUILD = /\bguild(?:s|hall|halls|master|masters)?\b/i;
// 4 TITLES: another culture's own office word (case-sensitive), and the English civic offices no culture of the product holds
const ENGLISH_CIVIC = ['Alderm[ae]n', 'Sheriffs?', 'Reeves?', 'Ealdorm[ae]n', 'Lord Mayor', 'Lord Burgomaster', 'Thanes?', 'Portreeve'];
const titleRe = (c) => {
  const foreign = new Set();
  for (const d of CULTURES) if (d !== c) for (const w of own[d]) if (!own[c].has(w)) foreign.add(w);
  const list = [...foreign].map(esc);
  if (c !== 'germanic') list.push('Burgomasters?');
  return new RegExp(`\\b(?:${[...list, ...ENGLISH_CIVIC].join('|')})\\b`);
};
// 5 OTHER (judgement): the European feudal and coin words outside the European cultures
const FEUDAL = String.raw`knights?|knighted|barons?|baroness|barony|manors?|manorial|castles?|serfs?|serfdom|squires?|dukes?|duchess|duchy|earls?|shillings?|penny|pennies|florins?|ducats?|vassals?|fiefs?`;
export const CLASSES = {
  worship: { foreignTo: (c) => (c === 'celtic' ? WORSHIP_ALL : new RegExp(`${WORSHIP_ALL.source}|\\bdruid(?:s|ic|ess)?\\b`, 'i')) },
  food: { foreignTo: (c) => (c === 'mesoamerican' ? rx([OLD_WORLD]) : rx([NEW_WORLD])) },
  adventurers: { foreignTo: () => ADVENTURERS },
  guild_nonEuropean: { foreignTo: (c) => (EUROPEAN.has(c) ? null : GUILD) },
  titles: { foreignTo: titleRe },
  feudal_nonEuropean: { foreignTo: (c) => (EUROPEAN.has(c) ? null : rx([FEUDAL])) },
};
export const JUDGEMENT = ['guild_nonEuropean', 'feudal_nonEuropean', 'food (ale/milk/apples etc. as Old-World in Mesoamerica)'];
