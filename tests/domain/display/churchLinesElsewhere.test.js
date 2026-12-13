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
import { churchLineShown, churchTagsShown, houseNameShownIn, titleShownIn, CHURCH_PHRASES_ELSEWHERE, HOUSE_NAMES_BY_CULTURE } from '../../../src/domain/display/churchLinesElsewhere.js';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { honorificOfTitle } from '../../../src/data/faceHonorifics.js';
import { STAKE_REASONS } from '../../../src/domain/crisis/crisisCast.js';
import { STRESS_TYPE_MAP } from '../../../src/data/stressTypes.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { INSTITUTION_FAMILIES } from '../../../src/data/institutionalCatalog.js';
import { institutionDisplayName, institutionHouseLabel } from '../../../src/domain/display/institutionDisplayName.js';

const FIVE = ['arabic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe'];
const SIX = ['germanic', 'latin', 'celtic', 'norse', 'slavic', 'greek'];
const town = (culture) => ({ config: { culture } });

/** The family the measure counted (sa-leaks.mjs's church list), with the druid's words (E-150). */
const CHURCH_WORD = /\b(church(es)?|parish(es|ioners?)?|cathedrals?|abbots?|abbess(es)?|bishops?|tithes?|confess(ion|ed)|godparents?|pulpit|chaplains?|indulgences?|sacrament(s|al)?|druid(s|ic)?|archdruid)\b/i;

/** Each writer's stored line (its template's names filled as a birth fills them). */
const STORED = Object.freeze([
  'Tithes, offerings, and fees for burial and sacramental services collected by resident clergy.', // economicState.js:247
  'Temple Tithes', // the label incomeDisplayName.js prints for "Church Tithes"
  'Temple Tithes & Rents',
  'Mandatory tithes, and rents from land the faith owns.',
  'A grand temple keeps the faith in the city. Tithes are collected. Devotion runs deep.', // faithReading.js:487 among its kin
  INSTITUTION_SERVICES['Parish churches (10-30)']['Full religious coverage'].desc,
  INSTITUTION_SERVICES['Access to parish church']['Last rites'].desc,
  'Formal church forgiveness, delivered by clergy with flexible interpretations of canon.', // servicesGenerator.js:262
  'Druidic consultation', // the grove council's service, by name
  `Religious Authorities gains · ${STAKE_REASONS.gainsChurch}`,
  'Church institutions hold direct temporal power; tithes, land, and courts are all ecclesiastical. They govern through the High Temple Council.', // rulingStructure.js
  "Church holds substantial temporal power; tithes fund civic works and the clergy's opinion on appointments carries decisive weight. They are always at odds.",
  'They denounce the guild from the pulpit; the guild gives openly to the poor and makes the denunciations look selective.', // factionStanding.js:362
  "Asha Rao is godparent to Vikram Iyer's eldest child. The tie was made before their careers set them against each other.", // npcData.js:2385
  "Asha Rao hears Vikram Iyer's confession each week and keeps Vikram Iyer's accounts each month. Neither duty is written down.", // npcData.js:1958
  'A parishioner confessed something to them three months ago. The information is dangerous. They cannot act on it.', // npcData.js:1226
  'The Merchant Guilds now have more money than the Religious Authorities have sway. Merchants pay for churches, charities and indulgences, and they set the terms.', // factionDynamics.js:774
  STRESS_TYPE_MAP.religious_conversion.viabilityNote,
  "The tithe is split, and the old house's property has no clear owner.",
  'The road climbs. A stone cathedral anchors the high ground.', // structuralValidator.js:291 inside its scene
  'The cathedral bell tower is the first thing visible from this direction.',
  "The church's moral authority provides cover for sophisticated fraud. Fake relics, forged dispensations, and corrupt clergy who treat their position as a commercial opportunity.", // safetyProfile.js:474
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
  // SOUTH ASIAN BUILD 4, U1c (a): the writers no ruling named (their own test: churchLinesU1c.test.js)
  "The great cathedral's spire is the tallest thing for miles.", // structuralValidator.js:285
  'A cathedral dominates the skyline. Larger than anything else in the settlement, which may say something about what matters here.',
  'Church authority is the formal source of governing legitimacy here; clergy hold both spiritual and temporal jurisdiction.', // rulingStructure.js:589
  'Church institutions are well-embedded in civic life; their opinion on appointments, taxation, and law is sought and usually influential.',
  'Clergy and church institutions exercise meaningful civic influence through moral authority, land ownership, and popular trust.',
  'The priest has summoned someone before the church court. The village is divided on whether they deserved it.', // governanceNarrative.js:447
  'The breakaway side in the religious schism. Claims doctrinal legitimacy and holds parallel services. Legal standing of its records and sacraments is disputed by the established institution.', // stressFactions.js:397
  'The tithe in Purihalli is split two ways, and trade between the faithful of each grows harder.', // crisisSummaryVantage.js:366
  'Has no say over the church or its clergy; whatever the seat wants from the faith, it must ask for.', // npcStructureVariants.js:145
  "The church's roof and the poor box both want coin, and there is not enough for both.", // npcStructureVariants.js:238
  'Tithe and dues', // institutionServices.js:47
  'Collects the dues owed and the tithe',
  'Great river city: bridge quarter, merchant districts, church hill above the flood line', // spatialGenerator.js:282
  'Compact settlement around a central well and its church', // spatialGenerator.js:358
  'Close-built stone houses below the church, a single defended gate', // spatialGenerator.js:361
]);

/** The cultures of the six that left the druid's list alone (N-19 point 6 (a), N-31 point 2 (d)), and the culture that left
 * the church's list too (N-31 point 2 (e)). */
const DRUID_LEFT = ['germanic', 'slavic', 'greek'];
const CHURCH_LEFT = ['norse', 'latin']; // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6), the Latin-inspired leaving, of the class signed in advance (N-41 point 6 (c))
/** The druid's six lines of STORED as a culture the druid's list left prints them. */
const GROVE_WORDS = Object.freeze({
  'Druidic consultation': 'Counsel on the land',
  "A council of senior druids who govern their circle's relationship with the settlement around it.": "A council of senior grove keepers who govern their circle's relationship with the settlement around it.",
  'Druids gathered in a circle and rooted to the country around them.': 'Grove keepers gathered in a circle and rooted to the country around them.',
  "Naresh Dutta still keeps Dharmaraj Acharya's hours and the archdruid's ledger format.": "Naresh Dutta still keeps Dharmaraj Acharya's hours and the grove keeper's ledger format.",
  'Druidic cultivation supplements depleted farmland': 'The grove keepers\' cultivation supplements depleted farmland',
  druidic: 'grove',
});

describe('U1: every traced line prints its plain word in a town of the five, and as stored in the six', () => {
  test('each line holds a church or druid word as stored (the measure is not vacuous)', () => {
    expect(STORED.filter((l) => !CHURCH_WORD.test(l))).toEqual([]);
  });
  test.each(FIVE)('%s: no line prints a church or druid word', (culture) => {
    expect(STORED.map((l) => churchLineShown(l, town(culture))).filter((l) => CHURCH_WORD.test(l))).toEqual([]);
  });
  // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6), each to the line the tip prints: the cultures the druid's list left print
  // its six lines in the grove words (signed, N-39 point 3 (c)); the Norse-inspired, which left both lists, prints every line
  // as a town of the five prints it (signed, N-39 point 3 (c) and N-41 point 6 (b)); the Celtic-inspired prints as stored.
  test('celtic: every line prints as stored', () => {
    expect(STORED.map((l) => churchLineShown(l, town('celtic')))).toEqual([...STORED]);
  });
  test.each(DRUID_LEFT)('%s: every line prints as stored, save the druid\'s, which print the grove words', (culture) => {
    expect(STORED.map((l) => churchLineShown(l, town(culture)))).toEqual(STORED.map((l) => GROVE_WORDS[l] ?? l));
  });
  test.each(CHURCH_LEFT)('%s: every line prints as a town of the five prints it', (culture) => {
    expect(STORED.map((l) => churchLineShown(l, town(culture)))).toEqual(STORED.map((l) => churchLineShown(l, town('south_asian'))));
  });
  test('a record that names no culture prints as stored; a template keeps its names', () => {
    expect(STORED.map((l) => churchLineShown(l, {}))).toEqual([...STORED]);
    expect(churchLineShown(STORED[13], town('south_asian'))).toBe("Asha Rao stood witness at the naming of Vikram Iyer's eldest child. The tie was made before their careers set them against each other.");
  });
  test('U1b (2), the confession tie (E-157 point 4 (a)): the one who hears keeps the other\'s secrets', () => {
    for (const culture of FIVE) {
      expect(churchLineShown(STORED[14], town(culture))).toBe("Asha Rao hears Vikram Iyer's troubles each week and keeps Vikram Iyer's accounts each month. Neither duty is written down.");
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
      other: [{ name: 'Druidic consultation', desc: 'Advise city authorities on ecological matters.', institution: 'Elder Grove Council' }] },
  }, { audience: 'owner' });
  // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6) to the line the tip prints: the Germanic-inspired left the druid's list
  // (signed, N-39 point 3 (c)), so its service prints the grove words; its church's words stand.
  test('the services leaf: a South Asian town prints the plain words; a Germanic town keeps the church\'s words, the druid\'s in the grove words', () => {
    const sa = /** @type {Record<string, Array<{ name: string, desc: string }>>} */ (services('south_asian'));
    expect(sa.religious[0].desc).toBe('Every quarter served. Religious observance accessible to all.');
    expect(sa.other[0].name).toBe('Counsel on the land');
    const de = /** @type {Record<string, Array<{ name: string, desc: string }>>} */ (services('germanic'));
    expect(de.religious[0].desc).toBe('Every parish served. Religious observance accessible to all.');
    expect(de.other[0].name).toBe('Counsel on the land');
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
    expect(titleShownIn('the senior abbess', town('latin'), 'female')).toBe('the head nun'); // PINNED AGAIN 2026-12-13 (SOUTH ASIAN BUILD 6), the Latin-inspired leaving, of the class signed in advance (N-41 point 6 (c))
    expect(titleShownIn('the senior abbess', town('germanic'), 'female')).toBe('the senior abbess');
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
  test('the house\'s name as the town prints it: "Grove Circle" in the five, the seam\'s label in the six and with no culture', () => {
    for (const culture of FIVE) expect(houseNameShownIn('Druid Circle', town(culture))).toBe('Grove Circle');
    for (const culture of SIX) expect(houseNameShownIn({ name: 'Druid Circle' }, town(culture))).toBe('Druid Circle');
    expect(houseNameShownIn('Druid Circle', {})).toBe('Druid Circle');
    expect(houseNameShownIn('Merchant guilds (15-40)', sa)).toBe('Merchant guilds'); // the seam's own label stands
  });
});

describe('THE DOOR (N-8 point 4, N-11 point 2): one table keyed by the stored name and the culture, with the blend\'s plain column', () => {
  test('a blend prints the plain column; a culture with no cell, the six and a record with no culture print the seam\'s label', () => {
    expect(houseNameShownIn('Druid Circle', town('mixed'))).toBe('Grove Circle');
    expect(houseNameShownIn('Merchant guilds (15-40)', town('mixed'))).toBe('Merchant guilds');
    expect(houseNameShownIn({ name: 'Druid Circle', id: 'x' }, town('south_asian'))).toBe('Grove Circle');
    expect(HOUSE_NAMES_BY_CULTURE['Druid Circle']).toEqual({ plain: 'Grove Circle', arabic: 'Grove Circle', east_asian: 'Grove Circle', mesoamerican: 'Grove Circle', south_asian: 'Grove Circle', steppe: 'Grove Circle' });
  });
  test('N-8 point 4 (c): a printed name is never another house\'s key, label or service row, and two rows never print one name in one culture', () => {
    const names = new Set(); const walk = (v) => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (typeof v.name === 'string') names.add(v.name); Object.values(v).forEach(walk); } };
    walk(INSTITUTION_FAMILIES);
    const services = new Set(Object.values(INSTITUTION_SERVICES).flatMap((m) => Object.keys(m)));
    const clashes = []; const seen = new Map();
    for (const [stored, row] of Object.entries(HOUSE_NAMES_BY_CULTURE)) {
      expect(names.has(stored), `${stored} is a catalogue house`).toBe(true);
      for (const [culture, printed] of Object.entries(row)) {
        for (const other of names) if (other !== stored && [other, institutionHouseLabel(other), institutionDisplayName(other)].includes(printed)) clashes.push(`${culture}: ${stored} prints ${other}'s name`);
        if (services.has(printed)) clashes.push(`${culture}: ${stored} prints a service row`);
        const k = `${culture}|${printed}`; if (seen.has(k)) clashes.push(`${culture}: ${stored} and ${seen.get(k)} print ${printed}`); seen.set(k, stored);
      }
    }
    expect(clashes).toEqual([]);
  });
});
