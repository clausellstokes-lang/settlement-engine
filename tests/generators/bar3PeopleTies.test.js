/**
 * bar3PeopleTies.test.js — BAR3-PEOPLE batch 1 (REVIEW-BAR-3 and the wide read, the TIES worklists; the chair's directions
 * P1 and P5 of 2026-11-15, vetoable by the owner), on births:
 *   A VOTE IS CAST ONLY FROM A SEAT (P5: C36622, C27108, C46504): a tie line that gives a card a vote (or the two a vote in
 *   one body) prints only where the roster seats that card (any membership of a power) or seats the two in one power
 *   (`sharedPower.js :: sharesPower`); elsewhere THE LINE TAKES ITS TWIN, the same beat with no vote. A TRADE TAUGHT IS A
 *   TRADE SHARED (C22325): the mentor's "taught them the trade" lines take their twin where the pair shares no trade. THE
 *   CREDITOR MAY HOLD THE SEAT (P1: C31676, C44190): no ruin claimed. THE COUNT AND THE FRIENDSHIP (C13310, C25432): the
 *   tie's one state. UNDER A SIEGE (P1: C4099, C0062, C21976): no carts on the roads, no imports, no coaches leave
 *   (declarations; the 720 hold no siege town that prints them). THE DRAW IS NOT MOVED: the same index for the same pair.
 * RED AT THE BASE (59185b62a): every refused pair; KEEP pairs green before and after.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../src/data/npcData.js';
import { TITLE_LINE_DECLARATIONS } from '../../src/data/people/titleSecretsPresentations.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** the census's 720 shape (r2r-) @param {string} seed */
function born(seed) {
  const m = seed.match(/^r2r-(\w+)-\d+$/);
  if (!m) throw new Error(`no shape for ${seed}`);
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] }), null, { seed, customContent: {} });
}

/** [town, the line that must not print, what prints in its place] */
const ROWS = /** @type {Array<[string, string, string]>} */ ([
  ['r2r-hamlet-10', 'Antonia Nero has asked Macer Varro for a vote against', "Antonia Nero has asked Macer Varro for a favour against his own interests. It is the first payment Antonia Nero has asked for."], // NAMES-1 (CN2): the second mention a pronoun,
  // RE-PICKED BY THE PREMISE (2026-12-14, NAME FORMS BUILD 9, as N-127 point 2 (d) signed this file's two other rows): under the
  // Norse-inspired row (N-132 point 1) r2r-village-0's pair draws another line of the tie, so neither the refused claim nor its twin
  // stands there; r2r-village-4 is the lowest r2r-village whose tie prints the twin, the row's own predicate (was r2r-village-0, Mord
  // Bjarnarson and Dag Magnusson)
  ['r2r-village-4', 'Genji Xiao and Tae Zhou sit on opposite sides of most questions and vote together', 'Genji Xiao and Tae Zhou take opposite sides of most questions and stand together on the few that touch their shared interests.'],
  // RE-PINNED 2026-12-14 (NAME FORMS C 3, the Arabic-inspired row): the same tie between the same two cards (npc_carpenter_part_time,
  // npc_charcoal_burner), the same kind and variant, prints the same twin under the pair's new names (was Ghalia al-Jabbar and Ziyad al-Hassan)
  ['r2r-hamlet-36', 'Samira bint Harun voted against Harun ibn Hasan on a small matter', 'Samira bint Harun spoke against Harun ibn Hasan on a small matter last week.'],
  // RE-KEYED BY THE WRITTEN ORDER (PDF-CURE AR-24, 3079fdeecc, the chair's ruling (a'): a mentor tie is written elder first):
  // Chan Chan (mid-fifties) is the elder of the pair, so both the refused trade line and its twin name Chan Chan first; the
  // pair still shares no trade and the trade claim is still refused (was "Muluc Balam took Chan Chan …", the drawn order)
  // RE-PICKED BY THE PREMISE (2026-12-14, NAME FORMS D 4): under the Mesoamerican-inspired row r2r-hamlet-14's mentor pair draws another
  // line of the tie, so neither the refused claim nor its twin stands there; r2r-hamlet-65 (Ravenpol, slavic, a culture no lane wires)
  // is the lowest r2r-hamlet of those cultures whose mentor tie prints the twin, the row's own predicate (was r2r-hamlet-14, Chan Chan
  // and Muluc Balam)
  // RE-PICKED BY THE PREMISE AGAIN (2026-12-14, NAME FORMS MEET 2, the fourth lane met; T-16 point 1 (d)): under the Slavic-inspired
  // row r2r-hamlet-65's mentor pair (the same cards by id) draws another line of the tie; r2r-hamlet-16 (Oxteha, mesoamerican) is the
  // lowest r2r-hamlet of any culture but the East-Asian-inspired whose mentor tie prints the twin (was r2r-hamlet-65, Stepan Ivanov
  // and Karolina Morozov)
  ['r2r-hamlet-16', 'Thirteen Crocodile took Ten Grass in as an apprentice and taught them the trade', 'Thirteen Crocodile took Ten Grass under their wing early and taught them the customs, the clients, and the names worth knowing.'],
  ['r2r-hamlet-3', 'Guta Müller has fallen on hard times', "Guta Müller has begun to count the debt Sabine Schröder owes among the boat-master's assets, and has had it written down before witnesses."], // NAMES-1 (CN2): two women, the role,
  // RE-PICKED BY THE PREMISE (2026-12-14, NAME FORMS D 4): under the Mesoamerican-inspired row r2r-thorp-0's pair draws another line of
  // the tie, so neither the refused claim nor its twin stands there; r2r-thorp-599 (Inverburn, celtic, a culture no lane wires) is the
  // lowest r2r-thorp of those cultures whose tie prints the asking with its clause, the row's own predicate (was r2r-thorp-0, Cuauhtli
  // Ahau and Cosij Chan; there the second mention was the role, here the pronoun)
  // RE-PICKED BY THE PREMISE AGAIN (2026-12-14, NAME FORMS MEET 2, the fourth lane met; T-16 point 1 (d)): under the Celtic-inspired
  // row r2r-thorp-599's pair (the same cards by id) draws another line of the tie; r2r-thorp-160 (Pratopagus, latin) is the lowest
  // r2r-thorp of any culture but the East-Asian-inspired whose tie prints the asking with its clause (was r2r-thorp-599, Cael
  // MacCarthy and Fionnuala O'Connor)
  ['r2r-thorp-160', 'Zosimus has asked Tertia for a second favour before repaying the first.', 'Zosimus has asked Tertia for a second favour before repaying the first, which would put him two favours ahead.'], // NAMES-1 (CN2): two people, the pronoun,
  // RE-PICKED BY THE PREMISE (2026-12-14, NAME FORMS BUILD 8, SIGNED BY THE CHAIR, N-127 point 2 (d) on N-57 point 4 (a) (2)'s
  // ground): under the signed Greek-inspired lists r2r-hamlet-12's alliance draws another line, so neither the refused claim nor
  // its twin stands there; r2r-hamlet-2 is the lowest r2r-hamlet whose alliance prints the twin, the row's own predicate
  // (was r2r-hamlet-12, Tornikes Dalassenos and Glykeria Doukas)
  // RE-PICKED BY THE PREMISE AGAIN (2026-12-14, NAME FORMS D 4): under the Mesoamerican-inspired row r2r-hamlet-2's alliance draws
  // another line; r2r-hamlet-56 (Polavich, slavic, a culture no lane wires) is the lowest r2r-hamlet of those cultures whose alliance
  // prints the twin (was r2r-hamlet-2, Zipna Caan and Kan Cohuoh)
  // RE-PICKED BY THE PREMISE AGAIN (2026-12-14, NAME FORMS MEET 2, the fourth lane met; T-16 point 1 (d)): under the Slavic-inspired
  // row r2r-hamlet-56's alliance (the same cards by id) draws another line; r2r-hamlet-34 (Zoltandavan, steppe) is the lowest
  // r2r-hamlet of any culture but the East-Asian-inspired whose alliance prints the twin (was r2r-hamlet-56, Jiri Lebedev and Slavica
  // Alexeyev)
  // RE-PICKED BY THE PREMISE AGAIN (2026-12-15, NAME FORMS MEET 3, the last meeting, the third lane met; the chair's ruling of 05:45
  // UTC, point 4): under the Steppe-inspired row r2r-hamlet-34's alliance (the same cards by id, tie_npc_seat) draws another line;
  // r2r-hamlet-83 (norse) is the lowest r2r-hamlet of any culture but the East-Asian-inspired whose alliance prints the twin and
  // nowhere the refused claim (was r2r-hamlet-34, Vangchug Jadaran and Günji Barlas)
  ['r2r-hamlet-83', 'The friendship is warm and public', 'Ogmund and Ketil the Merry are allies because each has reckoned what the other would cost as an enemy. The friendship is courteous, and it lasts only while that reckoning holds.'],
]);
/** KEEP: [town, a true line that must still print] */
const KEEP = /** @type {Array<[string, string]>} */ ([
  ['r2r-hamlet-42', "Ai Li has asked Rong Liu for a vote against the head shepherd's own interests."], // the voter is seated; NAMES-1 (CN2): the role
  // RE-PICKED BY THE PREMISE (2026-12-14, NAME FORMS B 2, signed by the seat under N-96, as N-127 point 2 (d) signed its
  // siblings): under the Slavic-inspired name forms r2r-hamlet-26's pair draws another line; r2r-hamlet-58 is the lowest
  // r2r-hamlet where the vote line prints, the pair seated in one power (was r2r-hamlet-26, Anastasia Borisov and Egor Petrov)
  // RE-PICKED AGAIN (2026-12-15, NAME FORMS MEET 3, the last meeting, the third lane met; the chair's ruling of 05:45 UTC, point 4):
  // under the Steppe-inspired row r2r-hamlet-58's pair (the same cards by id, tie_npc_peat_cutter) draws another line; r2r-hamlet-8
  // (arabic) is the lowest r2r-hamlet of any culture but the East-Asian-inspired where the vote line prints (was r2r-hamlet-58,
  // Burmaa Jalayir and Ügedei Jalayir)
  ['r2r-hamlet-8', 'Abu Sharif Amir and Amir ibn Harun sit on opposite sides of most questions and vote together'], // one power in common
  // RE-PICKED BY THE PREMISE (2026-12-14, NAME FORMS BUILD 8, SIGNED BY THE CHAIR, N-127 point 2 (d) on N-57 point 4 (a) (2)'s
  // ground): under the signed Greek-inspired lists the vote line no longer prints in r2r-hamlet-5; r2r-hamlet-21 is the lowest
  // r2r-hamlet where it prints, the pair seated in one power (was r2r-hamlet-5, Panteleimon Akropolites and Dionysios Chomatenos)
  // RE-PICKED AGAIN (2026-12-14, NAME FORMS B 2, signed by the seat under N-96): under the Slavic-inspired name forms the line
  // no longer prints in r2r-hamlet-21; r2r-hamlet-25 is the lowest r2r-hamlet where it prints (was r2r-hamlet-21, Lubomír Borisov)
  ['r2r-hamlet-25', 'Petrissa Rudolfs voted against Liutgar Krüger on a small matter last week.'], // one power in common
  // RE-PICKED BY THE PREMISE (the flip, 2026-11-23, CLOSE-5 F-SEAT, CLOSE-5's ruling: a PREMISE): r2r-town-14's mentor tie
  // draws its pool's #5 lit, so no trade line stands there; r2r-town-34 is the lowest r2r-town of 200 lit holding the case by
  // its own predicate (a mentor tie drawn at the trade line's index, #3 `sharedTrade`, on a pair whose trades are known and
  // shared: `npcData.js :: pairTradeKnown`, `pairSharesTrade`), never the line's words (was r2r-town-14, Hassan al-Basri and Badr ibn Khaldun)
  // RE-KEYED BY THE WRITTEN ORDER (PDF-CURE AR-24, 3079fdeecc): the same tie and the same trade line, written elder first
  // (Hildegard Goldstein, late forties, taught Norbert Meyer, mid-twenties; was "Norbert Meyer took Hildegard Goldstein …")
  // RE-PICKED BY THE PREMISE AGAIN (2026-12-14, NAME FORMS BUILD 6, the nineteenth chair's N-57 point 4 (a) (2)): under the
  // Germanic-inspired name forms r2r-town-34's mentor pair prints the twin, so no trade line stands there; r2r-town-20 is the
  // lowest r2r-town holding the case by the same predicate (the trade line printed on a pair whose trades are known and
  // shared, `pairTradeKnown` and `pairSharesTrade`: both of the military category) (was r2r-town-34, Hildegard Goldstein)
  // RE-PICKED BY THE PREMISE AGAIN (2026-12-14, NAME FORMS C 5, the twentieth chair's start file C-5 point 2 (a)): under the
  // Steppe-inspired row r2r-town-20's mentor pair draws another line by name, so no trade line stands there; r2r-town-110 is the
  // lowest r2r-town of 0 to 199 of the Germanic-, Norse- or Latin-inspired holding the case by the same predicate (was
  // r2r-town-20, Maghan Urgench and Toghan Tayichi'ud)
  ['r2r-town-110', 'Ragnfrid Haraldsdottir took Alfhild Vifilsdottir in as an apprentice and taught them the trade'], // the pair shares a trade
]);

/** @type {Record<string, string>} */
const towns = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set([...ROWS.map((r) => r[0]), ...KEEP.map((r) => r[0])])) {
    const s = born(seed);
    towns[seed] = JSON.stringify({ relationships: s.relationships, rumour: s.prominentRelationship ?? null });
  }
}, 600000);

/** a pool line by its text @param {any} kind @param {'desc'|'tension'} part @param {string} text */
const lineOf = (kind, part, text) => kind[part].lines.find((/** @type {any} */ l) => typeof l === 'object' && String(l.line).includes(text));

describe('BAR3-PEOPLE · a vote from a seat, a trade taught shared, the tie\'s one state (P1, P5)', () => {
  for (const [seed, refused, instead] of ROWS) {
    it(`${seed}: not "${refused.slice(0, 48)}…"; what prints instead`, () => {
      expectAbsentWithAnchor(towns[seed], refused, instead, `${seed}: the refused claim; its twin in the same slot`);
      expect(towns[seed]).toContain(instead);
    });
  }
  for (const [seed, kept] of KEEP) {
    it(`KEEP ${seed}: "${kept.slice(0, 48)}…" still prints`, () => {
      expect(towns[seed]).toContain(kept);
    });
  }
  it('under a siege: the carts, the imports, the seasons and the coaches are refused by declaration (P1)', () => {
    const blur = STRESS_ECONOMIC_EFFECTS.econ_crim_blur;
    for (const [part, text] of /** @type {Array<['desc'|'tension', string]>} */ ([['desc', 'carts moving on roads'], ['desc', 'signs the import papers'], ['tension', 'The seasons keep being profitable']])) {
      expect(lineOf(blur, part, text)?.excludes, text).toContain('crisis: under_siege');
    }
    for (const text of ['Tells a band on the road which coaches carry money and when they leave', 'Changes tired horses for fresh ones and sells the good ones on, giving travellers the worst of the stable']) {
      expect(TITLE_LINE_DECLARATIONS.secret[text]?.excludes, text).toContain('crisis: under_siege');
    }
    // the coaching-inn keeper keeps one secret a siege admits
    expect(TITLE_LINE_DECLARATIONS.secret['Keeps a room for a guest who never signs the book and whose visitors come and go at night']).toBeUndefined();
  });
});
