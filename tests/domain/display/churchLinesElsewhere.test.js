/**
 * churchLinesElsewhere.test.js - SOUTH ASIAN BUILD 1, U1 (the chair's ruling E-150 point 3 (b)): THE CHURCH'S AND THE
 * DRUID'S WORDS IN A TOWN OF THE FIVE CULTURES OUTSIDE THE SIX, READ AT PRINT.
 *
 * REDS WHEN: a writer the measure traced (SOUTH ASIAN MEASURE 1's REPORT (2), its church rows) prints a church or druid
 * word in a town of the five, read through its print leaf; or a line moves in a town of the six or in a record that names
 * no culture; or the print's bare "Church" tag, a card's printed title, or the abbot's honorific prints the church's word
 * in a town of the five.
 *
 * The lines are each writer's own, read from its module where the module exports it, else as the writer stores it.
 */
import { describe, expect, test } from 'vitest';
import { churchLineShown, churchTagsShown, constraintShown, houseNameShownIn, titleShownIn, CHURCH_PHRASES_ELSEWHERE, HOUSE_NAMES_BY_CULTURE } from '../../../src/domain/display/churchLinesElsewhere.js';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { honorificOfTitle } from '../../../src/data/faceHonorifics.js';
import { STAKE_REASONS } from '../../../src/domain/crisis/crisisCast.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { INSTITUTION_FAMILIES, INSTITUTION_TIERS, familyNamesByTier, institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { institutionDisplayName, institutionHouseLabel } from '../../../src/domain/display/institutionDisplayName.js';

const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
const SIX = ['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek'];
/** The cultures of the six whose "Druid Circle" row is built (N-39 point 3 (e): five of the six, not the Celtic-inspired; one
 * culture a commit, NAMES ROWS BUILD 6). */
const GROVE_BUILT_IN_SIX = ['latin', 'germanic', 'slavic', 'greek', 'norse'];
const town = (culture) => ({ config: { culture } });

/** The family the measure counted (sa-leaks.mjs's church list), with the druid's words (E-150). */
const CHURCH_WORD = /\b(church(es)?|parish(es|ioners?)?|cathedrals?|abbots?|abbess(es)?|bishops?|tithes?|confess(ion|ed)|godparents?|pulpit|chaplains?|indulgences?|sacrament(s|al)?|druid(s|ic)?|archdruid)\b/i;

/** Each writer's stored line (its template's names filled as a birth fills them). */
const STORED = Object.freeze([
  'Tithes, offerings, and fees for burials and sacraments, taken by the clergy here.', // economicState.js:247
  'Temple tithes', // the label incomeDisplayName.js prints for "Church Tithes"
  'Temple tithes and rents',
  'Mandatory tithes, and rents from land the faith owns.',
  'A grand temple keeps the faith in the city. Tithes are collected. Devotion runs deep.', // faithReading.js:487 among its kin
  INSTITUTION_SERVICES['Parish churches (10-30)']['Full religious coverage'].desc,
  INSTITUTION_SERVICES['Access to parish church']['Last rites'].desc,
  'Formal church forgiveness, sold by clergy who read their canon loosely.', // servicesGenerator.js:262
  'Druidic consultation', // the grove council's service, by name
  `Religious Authorities gains · ${STAKE_REASONS.gainsChurch}`,
  'Church institutions hold direct temporal power; tithes, land, and courts are all ecclesiastical. They govern through the High Temple Council.', // rulingStructure.js
  "Church holds substantial temporal power; tithes fund civic works and the clergy's opinion on appointments carries decisive weight. They are always at odds.",
  'They denounce the guild from the pulpit; the guild gives openly to the poor and makes the denunciations look selective.', // a record made before 2026-12-24
  'They denounce the criminals from the pulpit; the criminals give openly to the poor and make the denunciations look selective.', // factionStanding.js
  "Asha Rao is godparent to Vikram Iyer's eldest child. The tie was made before their careers set them against each other.", // npcData.js:2385
  "Asha Rao hears Vikram Iyer's confession each week and keeps Vikram Iyer's accounts each month. Neither duty is written down.", // npcData.js:1958
  'A parishioner confessed something to them three months ago. It is dangerous to know, and they cannot act on it.', // npcData.js:1226
  'The Merchant Guilds now have more money than the Religious Authorities have sway. Merchants pay for churches, charities and indulgences, and they set the terms.', // factionDynamics.js:774
  STRESS_TYPE_MAP.religious_conversion.viabilityNote,
  "The tithe is split, and the old house's property has no clear owner.",
  'The road climbs. A stone cathedral stands on the high ground.', // structuralValidator.js:291 inside its scene
  'The cathedral bell tower is the first thing visible from this direction.',
  "People's trust in the church is cover for fraud: fake relics, forged dispensations, and corrupt clergy who are in it for the money.", // safetyProfile.js:474
  'The garrison chaplain and the commander are the same person, who is authorizing military action for reasons that sound theological.',
  "The settlement's chaplain also leads its armed men, and is authorizing military action for reasons that sound theological.",
  'The church is demanding veto power over council appointments. The council has not yet refused publicly.', // governanceNarrative.js:488
  "A council of senior druids who govern their circle's relationship with the settlement around it.", // the grove council's description
  'Druids gathered in a circle and rooted to the country around them.',
  // SOUTH ASIAN BUILD 2, U1b (3): U1's residue (E-157 point 4 (b); the tie sentences ruled in, N-6)
  'Murugan Subramanian controls a vote Rajesh Bhat needs, and the senior abbot controls a supply the warehouse factor needs.', // a tie's sentence
  'The senior abbess made Kavya Varma\'s career, and rarely says so.',
  'The abbot owes the abbess a favour.',
  "Naresh Dutta still keeps Dharmaraj Acharya's hours and the archdruid's ledger format.",
  'Druidic cultivation supplements depleted farmland', // chainMagicSubstitution.js
  'druidic', // the food record's channel word ("druidic provision")
  'Clustered around church and green, fields radiating out in open strips', // spatialGenerator.js
  'Church and green above the tideline, a harbour lane leading down to the water',
  'A clearing settlement: church, green, and dwellings ringed by managed woodland',
  'church sway', // governingModifierWords.js
  'church guidance',
  'Indulgences and dispensations', // servicesGenerator.js
  "The Merchant Guilds and the Religious Authorities want the same households' money: tithes on one side, debts and contracts on the other. Church land exemptions and the church's rules on lending are a standing grievance with the merchants.", // factionDynamics.js
  // the lines the slips about the place traced on the pages (2026-12-25)
  'There are clergy here, but the church has little say in how the place is run; organized crime has pushed it aside.', // generators/power/factionStanding.js
  'Major church institutions hold structural influence.',
  'Clergy and church institutions exercise meaningful civic influence.',
  'Has no say over the church or its clergy, and can only ask.', // data/npcStructureVariants.js
  "There is not enough coin for both the church's roof and the poor box.",
  "The great cathedral's spire is the tallest thing for miles.", // generators/structuralValidator.js
  'A cathedral stands over the settlement, larger than anything else in it.',
]);

/** RE-AIMED 2026-12-25: the two ties' lines are found by their words, not by their place in the list, which moved when a line joined it (1eff59dd9). */
const storedLine = (/** @type {string} */ opens) => String(STORED.find((l) => l.startsWith(opens)));
// SET TO THE NEW TRUTH 2026-12-25 (the slips about the place): in every culture the cathedral's own row prints "Great temple" ("Great sanctuary" in the Celtic-inspired), so no line beside it says
// "cathedral"; and in four of the six the house of worship prints by another word (a basilica, a stave hall, a temple), so no line beside it says "church".
/** @type {Readonly<Record<string, string>>} */
const NO_CATHEDRAL = Object.freeze({
  "The great cathedral's spire is the tallest thing for miles.": "The great temple's spire is the tallest thing for miles.",
  'A cathedral stands over the settlement, larger than anything else in it.': 'A great temple stands over the settlement, larger than anything else in it.',
  'The road climbs. A stone cathedral stands on the high ground.': 'The road climbs. The high ground is built up in stone.',
  'The cathedral bell tower is the first thing visible from this direction.': 'A tower is the first thing visible from this direction.',
});
/** @type {Readonly<Record<string, string>>} */
const NO_CHURCH = Object.freeze({
  'There are clergy here, but the church has little say in how the place is run; organized crime has pushed it aside.': 'There are clergy here, but they have little say in how the place is run; organized crime has pushed it aside.',
  'Major church institutions hold structural influence.': 'The great houses of the faith hold structural influence.',
  'Clergy and church institutions exercise meaningful civic influence.': 'The clergy and the houses of the faith exercise meaningful civic influence.',
  'Has no say over the church or its clergy, and can only ask.': 'Has no say over the clergy, and can only ask.',
  "There is not enough coin for both the church's roof and the poor box.": "There is not enough coin for both the temple's roof and the poor box.",
  'Every parish served. The rites are open to all.': 'Every quarter served. The rites are open to all.',
  'Funeral rites, said by the parish priest, who comes or is sent for.': 'Funeral rites, said by an officiant, who comes or is sent for.',
  'Formal church forgiveness, sold by clergy who read their canon loosely.': 'Formal absolution, sold on a loose reading of the sacred law.',
  'Religious Authorities gains · the church gains while the seat struggles': 'Religious Authorities gains · the faith gains while the seat struggles',
  'Church institutions hold direct temporal power; tithes, land, and courts are all ecclesiastical. They govern through the High Temple Council.': 'The faith holds direct temporal power; offerings and land are its own. They govern through the High Temple Council.',
  'Church holds substantial temporal power; tithes fund civic works and the clergy\'s opinion on appointments carries decisive weight. They are always at odds.': 'The faith holds substantial temporal power; offerings fund civic works and its opinion on appointments carries decisive weight. They are always at odds.',
  'They denounce the guild from the pulpit; the guild gives openly to the poor and makes the denunciations look selective.': 'They denounce the guild in public; the guild gives openly to the poor and makes the denunciations look selective.',
  'They denounce the criminals from the pulpit; the criminals give openly to the poor and make the denunciations look selective.': 'They denounce the criminals in public; the criminals give openly to the poor and make the denunciations look selective.',
  'A parishioner confessed something to them three months ago. It is dangerous to know, and they cannot act on it.': 'A worshipper confided something to them three months ago. It is dangerous to know, and they cannot act on it.',
  'The Merchant Guilds now have more money than the Religious Authorities have sway. Merchants pay for churches, charities and indulgences, and they set the terms.': 'The Merchant Guilds now have more money than the Religious Authorities have sway. Merchants pay for charities and festivals, and they set the terms.',
  'People\'s trust in the church is cover for fraud: fake relics, forged dispensations, and corrupt clergy who are in it for the money.': 'People\'s faith is cover for fraud: fake relics, forged grants, and sellers of blessings who are in it for the money.',
  'The church is demanding veto power over council appointments. The council has not yet refused publicly.': 'The faith\'s leaders are demanding veto power over council appointments. The council has not yet refused publicly.',
  'Clustered around church and green, fields radiating out in open strips': 'Clustered around the green, fields radiating out in open strips',
  'Church and green above the tideline, a harbour lane leading down to the water': 'A green above the tideline, a harbour lane leading down to the water',
  'A clearing settlement: church, green, and dwellings ringed by managed woodland': 'A clearing settlement: a green, and dwellings ringed by managed woodland',
  'church sway': 'faith sway',
  'church guidance': 'faith guidance',
  'The Merchant Guilds and the Religious Authorities want the same households\' money: tithes on one side, debts and contracts on the other. Church land exemptions and the church\'s rules on lending are a standing grievance with the merchants.': 'The Merchant Guilds and the Religious Authorities want the same households\' money: offerings on one side, debts and contracts on the other. The faith\'s land exemptions and its rules on lending are a standing grievance with the merchants.',
});
const NO_CHURCH_IN = Object.freeze(['latin', 'celtic', 'norse', 'greek']);
/** The Celtic-inspired say the enclosure and the sanctuary, as their houses do. @type {Readonly<Record<string, string>>} */
const CELTIC_WORDS = Object.freeze({
  "There is not enough coin for both the church's roof and the poor box.": "There is not enough coin for both the sacred enclosure's upkeep and the poor box.",
  "The great cathedral's spire is the tallest thing for miles.": "The great sanctuary's spire is the tallest thing for miles.",
  'A cathedral stands over the settlement, larger than anything else in it.': 'A great sanctuary stands over the settlement, larger than anything else in it.',
});

describe('U1: every traced line prints its plain word in a town of the five, and as stored in the six', () => {
  test('each line holds a church or druid word as stored (the measure is not vacuous)', () => {
    expect(STORED.filter((l) => !CHURCH_WORD.test(l))).toEqual([]);
  });
  test.each(FIVE)('%s: no line prints a church or druid word', (culture) => {
    expect(STORED.map((l) => churchLineShown(l, town(culture))).filter((l) => CHURCH_WORD.test(l))).toEqual([]);
  });
  // RE-AIMED 2026-12-14 by NAMES ROWS BUILD 6 (COMMON point 16 (a), N-96): in a culture of the six whose "Druid Circle" row is
  // built (N-39 point 3 (e)), that house's own line prints as the five print it, in the ruled word (N-19 point 6 (a)).
  test.each(SIX)('%s: every line prints as stored, save a built house\'s own line, the cathedral\'s, and the church\'s where no church stands', (culture) => {
    /** @type {Record<string, string>} */ const built = { ...NO_CATHEDRAL, ...(NO_CHURCH_IN.includes(culture) ? NO_CHURCH : {}), ...(culture === 'celtic' ? CELTIC_WORDS : {}), ...(GROVE_BUILT_IN_SIX.includes(culture) ? { 'Druids gathered in a circle and rooted to the country around them.': 'Grove keepers gathered in a circle and rooted to the country around them.' } : {}) };
    expect(STORED.map((l) => churchLineShown(l, town(culture)))).toEqual(STORED.map((l) => (Object.hasOwn(built, l) ? built[l] : l)));
  });
  test('a record that names no culture prints as stored; a template keeps its names', () => {
    expect(STORED.map((l) => churchLineShown(l, {}))).toEqual([...STORED]);
    expect(churchLineShown(storedLine('Asha Rao is godparent'), town('south_asian'))).toBe("Asha Rao stood witness at the naming of Vikram Iyer's eldest child. The tie was made before their careers set them against each other.");
  });
  test('U1b (2), the confession tie (E-157 point 4 (a)): the one who hears keeps the other\'s secrets', () => {
    for (const culture of FIVE) {
      expect(churchLineShown(storedLine('Asha Rao hears'), town(culture))).toBe("Asha Rao hears Vikram Iyer's troubles each week and keeps Vikram Iyer's accounts each month. Neither duty is written down.");
    }
  });
  test('every phrase of the table is used by a traced line (no phrase stands for nothing)', () => {
    const unused = CHURCH_PHRASES_ELSEWHERE.filter(({ re }) => !STORED.some((l) => { re.lastIndex = 0; return re.test(l); }));
    expect(unused.map(({ re }) => String(re))).toEqual([]);
  });
});

describe('U1: the print leaves', () => {
  const services = (culture) => servicesShownOf({
    config: { culture },
    availableServices: { religious: [{ name: 'Full religious coverage', desc: INSTITUTION_SERVICES['Parish churches (10-30)']['Full religious coverage'].desc, institution: 'Parish churches (10-30)' }],
      other: [{ name: 'Druidic consultation', desc: 'Advise the city authorities on the woods and the wild.', institution: 'Elder Grove Council' }] },
  }, { audience: 'owner' });
  test('the services leaf: a South Asian town prints the plain words; a Germanic town as stored', () => {
    const sa = /** @type {Record<string, Array<{ name: string, desc: string }>>} */ (services('south_asian'));
    expect(sa.religious[0].desc).toBe('Every quarter served. The rites are open to all.');
    expect(sa.other[0].name).toBe('Counsel on the land');
    const de = /** @type {Record<string, Array<{ name: string, desc: string }>>} */ (services('germanic'));
    expect(de.religious[0].desc).toBe('Every parish served. The rites are open to all.');
    expect(de.other[0].name).toBe('Druidic consultation');
  });
  test('the print\'s bare "Church" tag: not printed in a town of the five, printed in the six', () => {
    expect(churchTagsShown(['religious', 'church'], town('south_asian'))).toEqual(['religious']);
    expect(churchTagsShown(['religious', 'church'], town('germanic'))).toEqual(['religious', 'church']);
  });
  test('the printed title and the honorific: Head Monk and Head Nun, Chief Priest, Grove Keeper in the five', () => {
    expect(titleShownIn('the senior abbess', town('south_asian'), 'female')).toBe('the head nun');
    expect(titleShownIn('the abbot', town('steppe'), 'male')).toBe('the head monk');
    expect(['the chief priestess', 'the head of the faith']).toContain(titleShownIn('the bishop', town('arabic'), 'female')); // the declared set: the town's clergy decides
    expect(titleShownIn('the archdruid', town('mesoamerican'), 'male')).toBe('the grove keeper');
    expect(titleShownIn('the senior abbess', town('latin'), 'female')).toBe('the senior abbess');
    for (const culture of FIVE) {
      expect(honorificOfTitle('the abbot', 'female', 's', { culture })).toBe('Head Nun');
      expect(honorificOfTitle('the senior abbot', 'male', 's', { culture })).toBe('Head Monk');
      expect(honorificOfTitle('the archdruid', 'male', 's', { culture })).toBe('Grove Keeper');
      expect(honorificOfTitle('the grove elder', 'male', 's', { culture })).toBe('Elder');
    }
    expect(honorificOfTitle('the abbot', 'female', 's', { culture: 'germanic' })).toBe('Abbess');
  });
});

describe('U1b (3): U1\'s residue in its words (SOUTH ASIAN BUILD 2; E-157 point 4 (b), N-6)', () => {
  const sa = town('south_asian');
  test('the role word in a tie\'s sentence, its case kept; the druid\'s food words; the service; the chip', () => {
    expect(churchLineShown('Murugan Subramanian controls a vote Rajesh Bhat needs, and the senior abbot controls a supply the warehouse factor needs.', sa)).toBe('Murugan Subramanian controls a vote Rajesh Bhat needs, and the head monk controls a supply the warehouse factor needs.');
    expect(churchLineShown('The senior abbess made Kavya Varma\'s career, and rarely says so.', sa)).toBe('The head nun made Kavya Varma\'s career, and rarely says so.');
    expect(churchLineShown("Naresh Dutta still keeps Dharmaraj Acharya's hours and the archdruid's ledger format.", sa)).toBe("Naresh Dutta still keeps Dharmaraj Acharya's hours and the grove keeper's ledger format.");
    expect(churchLineShown('The abbot owes the abbess a favour.', sa)).toBe('The head monk owes the head nun a favour.');
    expect(churchLineShown('Druidic cultivation supplements depleted farmland', sa)).toBe('The grove keepers\' cultivation supplements depleted farmland');
    expect(`by ${churchLineShown('druidic', sa)} provision`).toBe('by grove provision');
    expect(churchLineShown('Indulgences and dispensations', sa)).toBe('Absolutions and grants');
    expect(['temple sway', 'faith sway']).toContain(churchLineShown('church sway', sa)); // the declared set: the town's house of worship decides
    expect(churchLineShown('druidic', town('celtic'))).toBe('druidic');
  });
  test('the layout lines: the temple\'s word, or the twin that presumes nothing', () => {
    expect(['Clustered around temple and green, fields radiating out in open strips', 'Clustered around the green, fields radiating out in open strips'])
      .toContain(churchLineShown('Clustered around church and green, fields radiating out in open strips', sa));
  });
  // RE-AIMED 2026-12-14 by NAMES ROWS BUILD 6 (COMMON point 16 (a), N-96: a pin re-aimed to the chair's ruling, N-39 point 3
  // (e): "Druid Circle" prints "Grove Circle" in five of the six, a row of each culture's commit): a culture of the six whose
  // row is built prints "Grove Circle"; one not yet built, and the Celtic-inspired, print the seam's label.
  test('the house\'s name as the town prints it: "Grove Circle" in the five and in a culture of the six whose row is built, the seam\'s label in the rest of the six and with no culture', () => {
    for (const culture of FIVE) expect(houseNameShownIn('Druid Circle', town(culture))).toBe('Grove circle');
    for (const culture of SIX) expect(houseNameShownIn({ name: 'Druid Circle' }, town(culture))).toBe(GROVE_BUILT_IN_SIX.includes(culture) ? 'Grove circle' : 'Druid circle');
    expect(houseNameShownIn('Druid Circle', {})).toBe('Druid circle');
    expect(houseNameShownIn('Merchant guilds (15-40)', sa)).toBe('Merchant guilds'); // the seam's own label stands
  });
});

describe('THE DOOR (N-8 point 4, N-11 point 2): one table keyed by the stored name and the culture, with the blend\'s plain column', () => {
  test('a limit that names the holder\'s own house says it by the name the town prints, and every other limit stays to the letter', () => {
    const town = (culture, name) => ({ config: { culture }, institutions: [{ name, category: 'Religious' }] });
    const alms = (house) => `Keeping the ${house} in repair takes alms, and alms come slowly.`;
    const purse = (house) => `Keeping the ${house} in repair and feeding the poor draw on the same thin purse.`;
    for (const say of [alms, purse]) {
      expect(constraintShown(say('druid circle'), town('south_asian', 'Druid Circle'))).toBe(say('grove circle'));
      expect(constraintShown(say('house of worship'), town('arabic', 'Parish church'))).toBe(say('prayer hall'));
      expect(constraintShown(say('druid circle'), town('celtic', 'Druid Circle'))).toBe(say('druid circle'));
      expect(constraintShown(say('old mill'), town('south_asian', 'Druid Circle')), 'no house of that name stands here').toBe(say('old mill'));
    }
    expect(constraintShown('Has the druid circle to answer to.', town('south_asian', 'Druid Circle')), 'typed on the page').toBe('Has the druid circle to answer to.');
  });

  test('a blend prints the plain column; a culture with no cell, the six and a record with no culture print the seam\'s label', () => {
    expect(houseNameShownIn('Druid Circle', town('mixed'))).toBe('Grove circle');
    expect(houseNameShownIn('Merchant guilds (15-40)', town('mixed'))).toBe('Merchant guilds');
    expect(houseNameShownIn({ name: 'Druid Circle', id: 'x' }, town('south_asian'))).toBe('Grove circle');
    expect(HOUSE_NAMES_BY_CULTURE['Druid Circle']).toEqual({ plain: 'Grove circle', arabic: 'Grove circle', east_asian: 'Grove circle', mesoamerican: 'Grove circle', south_asian: 'Grove circle', steppe: 'Grove circle', west_african: 'Grove circle', east_african: 'Grove circle', ...Object.fromEntries(GROVE_BUILT_IN_SIX.map((c) => [c, 'Grove circle'])) }); // RE-AIMED 2026-12-14, N-39 point 3 (e) (NAMES ROWS BUILD 6); RE-AIMED (CULTURES WIRE 1): the West- and East-African-inspired cells
  });
  // NARROWED 2026-12-13 by NAMES ROWS BUILD 2, as the chair's N-26 point 3 rules and signs (a case narrowed, no expected value
  // of the product moved): two rows print one name in one culture only where they are rungs of one catalogue family
  // (`INSTITUTION_FAMILIES`) and no tier's shelf holds both, as the seam already prints one label for a family's rungs. The
  // case's first half stands whole: a printed name is never another house's key, label or service row.
  test('N-8 point 4 (c): a printed name is never another house\'s key, label or service row, and two rows print one name in one culture only as rungs of one family that no shelf holds both (N-26 point 3)', () => {
    const names = new Set(); const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (typeof v.name === 'string') names.add(v.name); Object.values(v).forEach(walk); } };
    walk(INSTITUTION_FAMILIES);
    const services = new Set(Object.values(INSTITUTION_SERVICES).flatMap((m) => Object.keys(m)));
    const familiesOf = (name) => INSTITUTION_FAMILIES.filter((fm) => familyNamesByTier(fm).some((e) => e.name === name));
    const oneShelfHolds = (a, b) => INSTITUTION_TIERS.some((tier) => Object.values(institutionalCatalog[tier] || {}).some((block) => block && block[a] && block[b]));
    const rungsOfOneFamily = (a, b) => familiesOf(a).some((fm) => familiesOf(b).includes(fm)) && !oneShelfHolds(a, b);
    const clashes = []; const seen = new Map();
    for (const [stored, row] of Object.entries(HOUSE_NAMES_BY_CULTURE)) {
      expect(names.has(stored), `${stored} is a catalogue house`).toBe(true);
      for (const [culture, printed] of Object.entries(row)) {
        for (const other of names) if (other !== stored && [other, institutionHouseLabel(other), institutionDisplayName(other)].includes(printed)) clashes.push(`${culture}: ${stored} prints ${other}'s name`);
        if (services.has(printed)) clashes.push(`${culture}: ${stored} prints a service row`);
        const k = `${culture}|${printed}`;
        for (const other of seen.get(k) || []) if (!rungsOfOneFamily(stored, other)) clashes.push(`${culture}: ${stored} and ${other} print ${printed}`);
        seen.set(k, [...(seen.get(k) || []), stored]);
      }
    }
    expect(clashes).toEqual([]);
  });
});
