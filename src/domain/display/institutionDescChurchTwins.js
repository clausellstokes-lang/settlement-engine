/**
 * domain/display/institutionDescChurchTwins.js — CL-3a / CL-3b (unit CL, the chair's rulings of 2026-12-05 on the owner's
 * word; M1-CULTURE-LEAKS.md S3, narrowed to the house descriptions): A HOUSE'S DESCRIPTION IN A TOWN OF ANOTHER CULTURE.
 *
 * KEYED ON THE POOLS' OWN LINE IDENTITY, NEVER ON A COPY OF THE LINE (the chair's ruling on CL-3: no copied key text in
 * src). An identity names where the stored line lives:
 *   `catalog:<tier>/<Category>/<House>`   the catalogue's description (`data/institutionalCatalog.js`, `.desc`);
 *   `variant:<tier|Category|House>#<i>`   a variant (`data/institutionDescVariants.js :: INSTITUTION_DESC_VARIANTS`);
 *   `late:<identity>#<i>`                 a late sibling of that line (`DESC_LATE_SIBLINGS`, the siege's form);
 *   `plain:<identity>`                    the plain line that takes that line's place where the settlement refuses it (`data/institutionDescNeeds.js`).
 * Each identity holds a DECLARED SET drawn through the door (`drawDeclared.js :: resolveSibling`, in
 * `institutionDescShown.js`), as the pools' own sibling sets are: the culture's line first, naming the thing plainly and
 * declaring what it needs (the church a temple's line names, the shrine, the priest, the guild and the court, and the
 * original's own siege and size atoms); then its own twin, which presumes nothing, for a town that lacks it (the chair's
 * "no synonym dodge": a twin says something else, never the same thing in other words). A town of the five cultures
 * outside the six (`churchWordCultures.js`) prints the set's answer on the final record on the OWNER's page; a READER's
 * (shared) page prints the set's twin that presumes nothing (`twinPresumingNothing`), which reads no fact, so no veil state
 * can move it; the six print the stored line. Every text is a NEW WORDING under the owner's veto (CL-WORDINGS.md). Side-car: generation
 * never imports it; nothing stored moves.
 *
 * @enforced-by tests/domain/display/institutionDescChurchTwins.test.js
 */
import { INSTITUTION_DESC_VARIANTS, DESC_LATE_SIBLINGS } from '../../data/institutionDescVariants.js';
import { institutionalCatalog } from '../../data/institutionalCatalog.js'; import { DESC_NEEDS } from '../../data/institutionDescNeeds.js'; import { asThePoolsSpell } from './poolSpelling.js';

/** The village priest's entry, whose plain twin has the same name. */
const VILLAGE_PRIEST = "catalog:village/Religious/Priest (resident)";
/** @type {Readonly<Record<string, ReadonlyArray<Readonly<{ text: string, twinOf?: string, needs?: ReadonlyArray<string>, excludes?: ReadonlyArray<string>, crisis?: ReadonlyArray<string> }>>>>} */
export const DESC_CHURCH_TWIN_SETS = Object.freeze({
  "catalog:village/Crafts/Woodcarver": Object.freeze([
    Object.freeze({ text: "Carves useful and decorative things from wood: tool handles, religious figures, furniture inlays. Makes sacred images and reliquaries for the temples.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Carves useful and decorative things from wood: tool handles, religious figures, furniture inlays. Makes sacred images and reliquaries.", twinOf: "Carves useful and decorative things from wood: tool handles, religious figures, furniture inlays. Makes sacred images and reliquaries for the temples." }),
  ]),
  "variant:village|Crafts|Woodcarver#0": Object.freeze([
    Object.freeze({ text: "Carves tool handles, holy figures, and inlay for furniture, and makes the sacred images and reliquaries the temples require.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Carves tool handles, holy figures, and inlay for furniture, and makes sacred images and reliquaries.", twinOf: "Carves tool handles, holy figures, and inlay for furniture, and makes the sacred images and reliquaries the temples require." }),
  ]),
  "catalog:village/Religious/Wayside shrine": Object.freeze([
    Object.freeze({ text: "A roadside prayer marker at the edge of the town's lands. No clergy of its own." }),
  ]),
  "variant:village|Religious|Wayside shrine#0": Object.freeze([
    Object.freeze({ text: "A small shrine by the road at the edge of the town's lands. No priest keeps it.", needs: Object.freeze(["sacredHouse"]) }),
    Object.freeze({ text: "A roadside marker at the edge of the town's lands. No priest keeps it.", twinOf: "A small shrine by the road at the edge of the town's lands. No priest keeps it." }),
  ]),
  "variant:village|Religious|Wayside shrine#1": Object.freeze([
    Object.freeze({ text: "A prayer marker set beside the road where the town's lands end, with no clergy of its own." }),
  ]),
  "catalog:metropolis/Religious/Parish churches (50-100+)": Object.freeze([
    Object.freeze({ text: "Scores of temples, from fifty to a hundred and more. The faith reaches every street of the city.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "The faith reaches every street of the city.", twinOf: "Scores of temples, from fifty to a hundred and more. The faith reaches every street of the city." }),
  ]),
  "variant:metropolis|Religious|Parish churches (50-100+)#0": Object.freeze([
    Object.freeze({ text: "Temples by the score, anywhere from fifty to past a hundred, and no street is far from one.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "No street of the city is far from the faith.", twinOf: "Temples by the score, anywhere from fifty to past a hundred, and no street is far from one." }),
  ]),
  "variant:metropolis|Religious|Parish churches (50-100+)#1": Object.freeze([
    Object.freeze({ text: "Every quarter keeps its own temple.", needs: Object.freeze(["church", "tier: ≥ town"]) }),
    Object.freeze({ text: "Faith runs through every part of the city.", twinOf: "Every quarter keeps its own temple." }),
  ]),
  "catalog:town/Religious/Parish burial grounds": Object.freeze([
    Object.freeze({ text: "Each congregation keeps its own burial ground, and one that has filled its ground buries beyond the town's edge instead. The keeper of the grounds holds the register of who lies where, which is the town's longest unbroken record and the one it reaches for in an inheritance dispute. Guilds buy plots together so their members lie among their trade.", needs: Object.freeze(["guild", "court"]) }),
    Object.freeze({ text: "Each congregation keeps its own burial ground, and one that has filled its ground buries beyond the town's edge instead. The keeper of the grounds holds the register of who lies where, the town's longest unbroken record.", twinOf: "Each congregation keeps its own burial ground, and one that has filled its ground buries beyond the town's edge instead. The keeper of the grounds holds the register of who lies where, which is the town's longest unbroken record and the one it reaches for in an inheritance dispute. Guilds buy plots together so their members lie among their trade." }),
  ]),
  "variant:town|Religious|Parish burial grounds#0": Object.freeze([
    Object.freeze({ text: "A ground for each congregation, and burial out beyond the houses where a ground has filled. The grounds keeper's register of who lies where is the town's longest unbroken record." }),
  ]),
  "variant:town|Religious|Parish burial grounds#1": Object.freeze([
    Object.freeze({ text: "Each congregation buries its own, and the keeper of the grounds keeps the roll that inheritance disputes are settled from. Guilds buy plots together so their members lie among their trade.", needs: Object.freeze(["guild", "court"]) }),
    Object.freeze({ text: "Each congregation buries its own, and the keeper of the grounds keeps the roll of who lies where.", twinOf: "Each congregation buries its own, and the keeper of the grounds keeps the roll that inheritance disputes are settled from. Guilds buy plots together so their members lie among their trade." }),
  ]),
  [VILLAGE_PRIEST]: Object.freeze([
    Object.freeze({ text: "Performs the rites and collects the offerings. One of the few here who can read." }),
  ]),
  [`plain:${VILLAGE_PRIEST}`]: Object.freeze([
    Object.freeze({ text: "Performs the rites and receives the offerings." }),
  ]),
  "variant:village|Religious|Priest (resident)#0": Object.freeze([
    Object.freeze({ text: "Performs the rites and gathers the offerings. One of the few here who can read." }),
  ]),
  "variant:village|Religious|Priest (resident)#1": Object.freeze([
    Object.freeze({ text: "Says the rites, takes the offerings. One of the few here who can read." }),
  ]),
  "catalog:city/Religious/Cathedral (10,000+ only)": Object.freeze([
    Object.freeze({ text: "Seat of the region's high priest. Defines major city status.", needs: Object.freeze(["church", "priest"]) }),
    Object.freeze({ text: "Only a great city has one.", twinOf: "Seat of the region's high priest. Defines major city status." }),
  ]),
  "variant:city|Religious|Cathedral (10,000+ only)#0": Object.freeze([
    Object.freeze({ text: "The high priest's seat.", needs: Object.freeze(["church", "priest"]) }),
    Object.freeze({ text: "A great house of worship.", twinOf: "The high priest's seat." }),
  ]),
  "variant:city|Religious|Cathedral (10,000+ only)#1": Object.freeze([
    Object.freeze({ text: "Seat of a high priest, in a city of the first rank.", needs: Object.freeze(["church", "priest"]) }),
    Object.freeze({ text: "It takes a city of the first rank to have one.", twinOf: "Seat of a high priest, in a city of the first rank." }),
  ]),
  "catalog:metropolis/Religious/Great cathedral": Object.freeze([
    Object.freeze({ text: "Great temple of the region. Seat of the highest regional religious authority. Pilgrimage destination.", needs: Object.freeze(["church", "population: ≥ middling"]), excludes: Object.freeze(["crisis: under_siege"]) }),
    Object.freeze({ text: "Seat of the region's highest religious authority.", twinOf: "Great temple of the region. Seat of the highest regional religious authority. Pilgrimage destination." }),
  ]),
  "late:catalog:metropolis/Religious/Great cathedral#1": Object.freeze([
    Object.freeze({ text: "The chief temple of the region, and the seat of its highest religious authority. Its pilgrims cannot reach it while the siege holds.", needs: Object.freeze(["church", "population: ≥ middling"]), crisis: Object.freeze(["under_siege"]) }),
    Object.freeze({ text: "Seat of the region's highest religious authority.", twinOf: "The chief temple of the region, and the seat of its highest religious authority. Its pilgrims cannot reach it while the siege holds." }),
  ]),
  "variant:metropolis|Religious|Great cathedral#0": Object.freeze([
    Object.freeze({ text: "The great temple of the region, seat of its highest priest and a draw for pilgrims.", needs: Object.freeze(["church", "priest"]), excludes: Object.freeze(["crisis: under_siege"]) }),
    Object.freeze({ text: "The seat of the region's highest religious authority.", twinOf: "The great temple of the region, seat of its highest priest and a draw for pilgrims." }),
  ]),
  "late:variant:metropolis|Religious|Great cathedral#0#1": Object.freeze([
    Object.freeze({ text: "The great temple of the region, seat of its highest priest. No pilgrim reaches it while the siege holds the roads.", needs: Object.freeze(["church", "priest", "population: ≥ middling"]), crisis: Object.freeze(["under_siege"]) }),
    Object.freeze({ text: "The seat of the region's highest religious authority.", twinOf: "The great temple of the region, seat of its highest priest. No pilgrim reaches it while the siege holds the roads." }),
  ]),
  "variant:metropolis|Religious|Great cathedral#1": Object.freeze([
    Object.freeze({ text: "The great temple of the metropolis. The region's chief religious authority sits here, and the faithful travel to it.", needs: Object.freeze(["church"]), excludes: Object.freeze(["crisis: under_siege"]) }),
    Object.freeze({ text: "The region's chief religious authority sits here.", twinOf: "The great temple of the metropolis. The region's chief religious authority sits here, and the faithful travel to it." }),
  ]),
  "late:variant:metropolis|Religious|Great cathedral#1#1": Object.freeze([
    Object.freeze({ text: "The great temple of the metropolis. The region's chief religious authority sits here, and the faithful of the city fill it while the siege keeps the rest away.", needs: Object.freeze(["church"]), crisis: Object.freeze(["under_siege"]) }),
    Object.freeze({ text: "The region's chief religious authority sits here.", twinOf: "The great temple of the metropolis. The region's chief religious authority sits here, and the faithful of the city fill it while the siege keeps the rest away." }),
  ]),
  "catalog:town/Religious/Almshouse": Object.freeze([
    Object.freeze({ text: "Charitable house for the destitute poor, aged, and disabled who cannot work. Funded by the faith and wealthy donors. Residents receive food and shelter; in return they pray for their benefactors.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Charitable house for the destitute poor, aged, and disabled who cannot work. Funded by endowment and wealthy donors. Residents receive food and shelter; in return they pray for their benefactors.", twinOf: "Charitable house for the destitute poor, aged, and disabled who cannot work. Funded by the faith and wealthy donors. Residents receive food and shelter; in return they pray for their benefactors." }),
  ]),
  "variant:town|Religious|Almshouse#0": Object.freeze([
    Object.freeze({ text: "A charity house sheltering the destitute poor, the aged, and the disabled who cannot work. The faith and wealthy donors pay for it. Residents get board and lodging, and say prayers for the benefactors.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "A charity house sheltering the destitute poor, the aged, and the disabled who cannot work. Endowment and wealthy donors pay for it. Residents get board and lodging, and say prayers for the benefactors.", twinOf: "A charity house sheltering the destitute poor, the aged, and the disabled who cannot work. The faith and wealthy donors pay for it. Residents get board and lodging, and say prayers for the benefactors." }),
  ]),
  "variant:town|Religious|Almshouse#1": Object.freeze([
    Object.freeze({ text: "Kept for the poor, the old, and the crippled who have no work in them, funded by the faith and rich patrons. It feeds and houses its residents, who repay the kindness in prayer for those who gave it.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Kept for the poor, the old, and the crippled who have no work in them, funded by endowment and rich patrons. It feeds and houses its residents, who repay the kindness in prayer for those who gave it.", twinOf: "Kept for the poor, the old, and the crippled who have no work in them, funded by the faith and rich patrons. It feeds and houses its residents, who repay the kindness in prayer for those who gave it." }),
  ]),
  "catalog:town/Religious/Foundling home": Object.freeze([
    Object.freeze({ text: "Receives abandoned infants and young children, and cares for them until they can be apprenticed or placed with families. Some grow up in the house. Usually run by the clergy. Infants can be left unseen at night, in the wheel in the wall.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Receives abandoned infants and young children, and cares for them until they can be apprenticed or placed with families. Some grow up in the house. Infants can be left unseen at night, in the wheel in the wall.", twinOf: "Receives abandoned infants and young children, and cares for them until they can be apprenticed or placed with families. Some grow up in the house. Usually run by the clergy. Infants can be left unseen at night, in the wheel in the wall." }),
  ]),
  "variant:town|Religious|Foundling home#0": Object.freeze([
    Object.freeze({ text: "Takes in abandoned infants and small children and keeps them in basic care until they are apprenticed, placed with families, or raised on within its walls. The clergy usually run it. A turning wheel set in the wall lets a child be left anonymously after dark.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Takes in abandoned infants and small children and keeps them in basic care until they are apprenticed, placed with families, or raised on within its walls. A turning wheel set in the wall lets a child be left anonymously after dark.", twinOf: "Takes in abandoned infants and small children and keeps them in basic care until they are apprenticed, placed with families, or raised on within its walls. The clergy usually run it. A turning wheel set in the wall lets a child be left anonymously after dark." }),
  ]),
  "variant:town|Religious|Foundling home#1": Object.freeze([
    Object.freeze({ text: "Abandoned babies and young children are received here and given plain care until they are apprenticed or a family takes them, or else they grow up in the house itself. Generally a foundation of the faith. The wheel in the wall admits a child by night, no name asked.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Abandoned babies and young children are received here and given plain care until they are apprenticed or a family takes them, or else they grow up in the house itself. The wheel in the wall admits a child by night, no name asked.", twinOf: "Abandoned babies and young children are received here and given plain care until they are apprenticed or a family takes them, or else they grow up in the house itself. Generally a foundation of the faith. The wheel in the wall admits a child by night, no name asked." }),
  ]),
  "catalog:city/Infrastructure/Multiple courthouses": Object.freeze([
    Object.freeze({ text: "Commercial, criminal, and religious courts.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Commercial and criminal courts.", twinOf: "Commercial, criminal, and religious courts." }),
  ]),
  "variant:city|Infrastructure|Multiple courthouses#0": Object.freeze([
    Object.freeze({ text: "Separate courts for trade, for crime, and for the faith.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Separate courts for trade and for crime.", twinOf: "Separate courts for trade, for crime, and for the faith." }),
  ]),
  "variant:city|Infrastructure|Multiple courthouses#1": Object.freeze([
    Object.freeze({ text: "Commercial, criminal, and religious benches, each in its own house.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Commercial and criminal benches, each in its own house.", twinOf: "Commercial, criminal, and religious benches, each in its own house." }),
  ]),
  "catalog:metropolis/Infrastructure/Multiple court buildings": Object.freeze([
    Object.freeze({ text: "Separate courts for trade, for crime, for appeals, and for matters of faith.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Separate courts for trade, for crime, and for appeals.", twinOf: "Separate courts for trade, for crime, for appeals, and for matters of faith." }),
  ]),
  "variant:metropolis|Infrastructure|Multiple court buildings#0": Object.freeze([
    Object.freeze({ text: "Several courts sitting at once, each to its province: commercial, criminal, appellate, religious.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Several courts sitting at once, each to its province: commercial, criminal, appellate.", twinOf: "Several courts sitting at once, each to its province: commercial, criminal, appellate, religious." }),
  ]),
  "variant:metropolis|Infrastructure|Multiple court buildings#1": Object.freeze([
    Object.freeze({ text: "Commercial, criminal, appellate, and religious courts, all in session at the same time.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Commercial, criminal, and appellate courts, all in session at the same time.", twinOf: "Commercial, criminal, appellate, and religious courts, all in session at the same time." }),
  ]),
  "variant:village|Religious|Graveyard#0": Object.freeze([
    Object.freeze({ text: "Hallowed ground about the temple.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Hallowed ground at the village's edge.", twinOf: "Hallowed ground about the temple." }),
  ]),
  "variant:village|Religious|Graveyard#1": Object.freeze([
    Object.freeze({ text: "Consecrated earth ringing the temple.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Consecrated earth set apart for the dead.", twinOf: "Consecrated earth ringing the temple." }),
  ]),
  "catalog:village/Religious/Parish church": Object.freeze([
    Object.freeze({ text: "Built of stone, at the centre of village life. Offerings are mandatory.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Built of stone, at the centre of village life.", twinOf: "Built of stone, at the centre of village life. Offerings are mandatory." }),
  ]),
  "variant:village|Religious|Parish church#0": Object.freeze([
    Object.freeze({ text: "Built in stone. Most of village life goes on in it or around it, and offerings are compulsory.", needs: Object.freeze(["church"]) }),
    Object.freeze({ text: "Built in stone. Most of village life goes on in it or around it.", twinOf: "Built in stone. Most of village life goes on in it or around it, and offerings are compulsory." }),
  ]),
});

/**
 * The stored line an identity names, or null where the pool holds no such line (a rot the test reds).
 * @param {string} id @returns {string | null}
 */
export function poolLineOf(id) {
  const plain = /^plain:(.+)$/.exec(id);
  if (plain) {
    const base = poolLineOf(plain[1]);
    return DESC_NEEDS.find((row) => base !== null && row.lines.includes(base) && row.plain.length)?.plain[0].text ?? null;
  }
  const late = /^late:(.+)#(\d+)$/.exec(id);
  if (late) {
    const base = poolLineOf(late[1]);
    const set = base == null ? null : /** @type {Record<string, ReadonlyArray<{ text?: unknown }>>} */ (DESC_LATE_SIBLINGS)[base];
    const row = Array.isArray(set) ? set[Number(late[2])] : null;
    return row && typeof row.text === 'string' ? row.text : null;
  }
  const variant = /^variant:(.+)#(\d+)$/.exec(id);
  if (variant) {
    const rows = /** @type {Record<string, ReadonlyArray<unknown>>} */ (INSTITUTION_DESC_VARIANTS)[variant[1]];
    const line = Array.isArray(rows) ? rows[Number(variant[2])] : null;
    return typeof line === 'string' ? line : null;
  }
  const catalog = /^catalog:([^/]+)\/([^/]+)\/(.+)$/.exec(id);
  if (catalog) {
    const house = /** @type {Record<string, Record<string, Record<string, { desc?: unknown } | undefined> | undefined> | undefined>} */ (institutionalCatalog)[catalog[1]]?.[catalog[2]]?.[catalog[3]];
    return typeof house?.desc === 'string' ? house.desc : null;
  }
  return null;
}

/** @type {Map<string, string> | null} the stored line → its identity, built once */
let INDEX = null;
/**
 * The identity of a stored line this table answers, or null. @param {string} line @returns {string | null}
 */
export function twinIdentityOf(line) {
  INDEX ??= new Map(Object.keys(DESC_CHURCH_TWIN_SETS).map((id) => /** @type {[string | null, string]} */ ([poolLineOf(id), id]))
    .filter((/** @type {[string | null, string]} */ e) => e[0] !== null).map((e) => /** @type {[string, string]} */ (e)));
  return INDEX.get(asThePoolsSpell(line)) ?? null;
}

/**
 * The line of an identity's set that presumes nothing (no needs, no excludes, no crisis): what a READER's page prints, read
 * from no fact. Null for an identity the table does not hold. @param {string} id @returns {string | null}
 */
export function twinPresumingNothing(id) {
  const set = Object.prototype.hasOwnProperty.call(DESC_CHURCH_TWIN_SETS, id) ? DESC_CHURCH_TWIN_SETS[id] : null;
  const row = set ? set.find((r) => !r.needs && !r.excludes && !r.crisis) : undefined;
  return row ? row.text : null;
}
