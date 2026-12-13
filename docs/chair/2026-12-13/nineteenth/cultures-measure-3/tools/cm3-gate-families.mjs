/**
 * cm3-gate-families.mjs (CULTURES MEASURE 3; a measure, it changes nothing under src or tests): the word families the
 * gate's measure counts, shared by `cm3-gate.mjs` and `cm3-gate-read.mjs`.
 */
/** THE FAMILIES, by word (the start file's list; the earlier readers' church regex is split by family and widened by the
 * clergy's, the monastery's and the druid's words). A line may carry several. */
export const FAMILIES = [
  ['worship', /\b(church(es|yard|yards)?|chapels?|clergy(man|men)?|clerics?|pulpit|sermons?|preach(er|ers|ing|es|ed)?|congregations?|chaplains?|vicars?|vicarage|curates?|deacons?|parsons?|sexton|steeple|belfr(y|ies)|ecclesiastical|canon law)\b/i],
  ['tithe', /\b(tithes?|tithing)\b/i],
  ['parish', /\b(parish(es)?|parishioners?|parochial)\b/i],
  ['cathedral', /\b(cathedrals?|bishops?|archbishops?|dioceses?|episcopal|popes?|papal)\b/i],
  ['monastery', /\b(monaster(y|ies)|monastic|monks?|nuns?|nunnery|abbots?|abbess(es)?|abbe(y|ys)|friary|friar(ies|s)?|priory|priories|prioress|cloister(s|ed)?|novices?)\b/i],
  ['rites', /\b(sacrament(s|al)?|baptis(m|ms|e|ed|ing|t|try)|christen(ing|ed)?|confession(al|s)?|communion|vespers|matins|Sundays?|sabbath|saints?|saint's|holy water|godparents?|indulgences?|dispensations?|crucifix|(?<!\bthe )Mass(?! [Mm]igration)|(hear|heard|say|said|sing|sung|attend|attended|after|before|at) mass)\b|\bSt\. [A-Z]/],
  ['druid', /\b(arch)?druid(s|ic|ism)?\b/i],
];
