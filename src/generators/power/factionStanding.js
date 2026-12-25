/**
 * power/factionStanding.js — append relative-standing prose to each faction's
 * description based on its rank and the specific rivalries present (merchant vs
 * craft, thieves vs guard, noble vs merchant, clergy vs arcane, …).
 */

import { bornNameOf } from '../../data/basePowerNames.js'; // POWER LAW 5: a base power's new name reads as its old name
import { powerNameWithArticle, powerSentenceName } from '../../domain/display/powerSentenceName.js'; // NAMES-1 (CN1): a power named in a standing sentence takes its article
import { pluralPowerName } from '../../domain/display/governanceAccount.js';
import { powerLabelOf, seatHolderApartOf, seatHolderLineOf, seatHolderLinesOf, seatHolderRelationLineOf, tieReadsBought } from '../factionDynamics.js'; // SEAT-10 U6 (CS12, W3): the holder apart, and its line; 13G (N97): the relation rows read bought, their one definition beside the rows' builders
import { NOBLE_STILL_AHEAD, seatIsCouncil, withoutSeatAccess } from './claimStanding.js'; // FAITH-CURE AR-13c: the noble rank note, one home
import { STRESS_POWER_FACES } from '../../data/stressPowerFaces.js';
import { isPowerOfACrisis } from '../../data/governmentGrid.js';
import { coupContenders, coupRiskLabel } from '../../domain/rulingPowerCoup.js';
import { inferFactionCategory } from './factionCategories.js';
import { isCriminalPower } from '../../domain/people/allegiance.js';
import { ruledByTheGrid, seatsByHolder } from '../../domain/seat/seatLaw.js';
import { GRID_POWER_OF_ROW } from '../../domain/seat/majorPowers.js'; // the power that rules, by its own row
import { whyTheRecordBears } from '../../domain/seat/whyThisGovernment.js'; // SEAT-10 U6 (E65): the final-record pass reads the record's own law
import { membersByRank } from '../../domain/people/membership.js'; // FAITH-CURE AR-13b: and the form's roster (its own line: F31, no packed lines)
import { defenseFactsOf, forceWordsOf } from '../../domain/defense/defenseFacts.js';

// BAR8-K-POWERS (rule 13g, the audit's C21547; BRIEF-BAR8 K-POWERS 1): THE GUARD AND THE GUILD'S NOTE READS THEIR TIE. Where
// the governing seat is itself a criminal power (a purchased council: "Shadow Senate", "Corrupt Council"), the hall-capture
// state is corrupted or worse by its one writer's own rule (`domain/people/hallCapture.js :: hallCaptureOf`: a criminal
// ruler is corrupted), and the relation rows the page prints say so ("<guild> has bought key people in <seat>", "<guard>
// and <guild> have a working arrangement ... Certain arrests never happen": `factionDynamics.js :: govCriminalRelation`,
// `criminalMilitaryRelation`). There the notes that make the tie a contest of arrests ("A slow war with the guild", "the
// garrison can arrest their people", "enough to keep it down") are not written; the notes of bribes and payrolls stand.
// Read as the hall's writer reads its ruler (`allegiance.js :: isCriminalPower`), on the kind the roster's names give
// (`inferFactionCategory`; stored and inferred agree on every criminal power of the 750), so the power step and the roster's re-settlement (`rosterText.js :: standingsOf`) write the same sentence.
/** @param {ReadonlyArray<{ faction: string, isGoverning?: boolean }>} factions @returns {boolean} the governing seat is a criminal power */
const seatBoughtOf = (factions) => factions.some((f) => f.isGoverning && isCriminalPower({ faction: f.faction, category: inferFactionCategory(f.faction) }));

// BAR4-HISTORY C14176 (the chair's ruling FS2 of 2026-11-16, vetoable by the owner): A POWER THAT COULD TAKE THE SEAT IS NOT
// "TOO FAR BEHIND". The rank-1 line said "behind <seat> by too much to challenge openly" (or "too far behind to lead") beside
// the seat's own coup reading "Contested" (the challenger outweighs the gated incumbent: `rulingPowerCoup.js ::
// coupRiskLabel`). The callers hand the seat's legitimacy; the coup's own reader (`coupContenders`) reads the roster with it;
// the rank-1 power that is its first challenger takes this line. VETOABLE wording (the owner's).
export const SEAT_CONTESTED_STANDING = 'Close enough now to contest the seat, and they know it.';

// BAR2-PEOPLE (PP10, the chair's ruling of 2026-11-15, vetoable by the owner): A POWER SENT IN BY AN OCCUPATION DECIDES. The
// ladder's rank lines say a power below the first bargains, petitions or waits ("Behind <top> by too much to challenge openly,
// so they get their way through petitions and procedure", "in the shadow of", "their support is worth buying"); the occupier
// (stressPowerFaces.js's appointed row) is outnumbered on the roster yet gives the orders (factionDynamics.js: the hall
// "carries out what" it "decides"). Below the first, it takes its own line, which says that one fact.
/** @param {{ faction?: string }} f @returns {boolean} the power is an occupation's appointed one */
const isAppointedOccupier = (f) => STRESS_POWER_FACES.some((row) => row.appointed && row.power === f.faction);
/** @param {{ faction: string } | undefined} gov @returns {string} the occupier's standing line, its hall named as the relation line names it */
const occupierStanding = (gov) => {
  if (!gov) return 'It does not bargain for its way: what it decides is carried out, whatever its numbers.';
  const said = powerNameWithArticle(gov.faction);
  return `It does not bargain for its way: ${said} ${pluralPowerName(said) ? 'carry' : 'carries'} out what it decides, whatever its numbers.`;
};

// TAIL-POWERS batch 2 (the chair's ruling P1 of 2026-11-14): a standing sentence reads the strength of the power it names. A
// craft guild the card prints as Minor or Suppressed is not "close behind, contesting every ... decision" nor "running close
// behind ... in a sustained dispute": it takes the line its ladder already prints for a guild outpaced by the merchants.
/** @param {{ power?: number }} f @returns {boolean} the power's label is Minor or Suppressed */
const isWeakPower = (f) => ['Minor', 'Suppressed'].includes(powerLabelOf(f.power));
// TAIL-POWERS-B-3 batch 7 (row 20053; P1, P3): the faith's card says "The arcane orders have more say" of the FIRST arcane
// power on the roster; where that is a governing Arcane Council, the Arcane Orders may stand behind the clergy (their own card
// says so: 7 of the 17 towns at 4ff449a7b). The line names the rival it read, by its prose form and its number.
/** @param {{ faction: string }} rival @returns {string} */
const arcaneAheadSaid = (rival) => // TAIL-CLOSE-SRC-4 (SR4): named as its card names it, by the one grammar reader, as every power is
  powerNameWithArticle(rival.faction, true) + (pluralPowerName(powerSentenceName(rival.faction)) ? ' have' : ' has');

/** Two powers of one figure, as the page prints it: neither is ahead of the other. @param {{ power?: number }} a @param {{ power?: number }} b @returns {boolean} */
const standLevel = (a, b) => Math.round(Number(a.power)) === Math.round(Number(b.power));
/** Does the governing row's name say a council? @param {ReadonlyArray<{ faction: string, isGoverning?: boolean }>} factions @returns {boolean} */
const namedCouncil = (factions) => seatIsCouncil(factions.find((f) => f.isGoverning)?.faction);
/** Does a council or an assembly govern? The seat's own way says it; where the record has none, the name of the governing row. @param {ReadonlyArray<{ faction: string, isGoverning?: boolean }>} factions @param {{ way?: unknown } | null} seat @returns {boolean} */
const councilSits = (factions, seat) => (seat?.way ? seat.way === 'council' || seat.way === 'assembly' : namedCouncil(factions));
/** The force's word where nobody armed stands (defenseFacts.js :: forceWordsOf): then no guard deals with anybody, and nobody makes an arrest. */
const NOBODY_ARMED = forceWordsOf(defenseFactsOf({ institutions: [] })).body;

// BAR6-POWERS (LAW 10f-weight, the audit's C110252, the chair's 10/c): the nobles' card said "The merchant guilds now have more
// say" of the FIRST power whose name holds "Merchant", which may be the ruling Grand Merchant Oligarchy while the Merchant Guilds
// stand Suppressed beneath the nobles: the clause names the power it weighed, in arcaneAheadSaid's form.
/** @param {{ faction: string }} rival @returns {string} */
const merchantAheadSaid = (rival) => arcaneAheadSaid(rival);

// annotateFactionStanding — enrich faction descriptions with their position in
// the (already normalised and sorted) power ranking (mutates in place).
/** The number of level powers, as the standing line says it (TAIL-POWERS-B-4, P31 (4)); past six, "Many". */
const LEVEL_COUNT_WORDS = Object.freeze(['', '', '', 'Three', 'Four', 'Five', 'Six', 'Many']);

/**
 * THE STANDING LADDER'S RANK LINES (rank 1, rank 2, the last rank), lifted from `annotateFactionStanding` BYTE-IDENTICAL
 * (SEAT-10 U6, the chair's E70 (a)): each row is its sentence's fixed parts, a name or a word between each pair. The ladder
 * writes from them and the final-record pass (`settleSeatHolderToRecord`) reads them (`RANK_STANDINGS`), so the two can
 * never drift: a reworded line is reworded for both. `level` opens on "Three", which the ladder replaces with its count word ("Three"…"Many"), as before.
 * @enforced-by tests/generators/seat/seatHolderLines.test.js (the ladder's totality arm)
 */
export const LADDER = Object.freeze({
  gapNarrow: Object.freeze(['The gap between them and ', ' is narrow. A single shift in patronage, scandal, or armed muscle could swap their positions.']),
  noOneLeads: Object.freeze(['No one clearly leads here; one scandal or one lost ally could change who does.']),
  contested: Object.freeze([SEAT_CONTESTED_STANDING]),
  shadow: Object.freeze(['They operate in the shadow of ', ', close enough to matter and too far behind to lead.']),
  resist: Object.freeze(['They are strong enough to resist those above them, but too far behind to risk an open fight.']),
  behind: Object.freeze(['Behind ', ' by too much to challenge openly, so they get their way through petitions and procedure instead.']),
  settled: Object.freeze(['The order is settled for now; they are busy holding on to second place and make no move on first.']),
  level: Object.freeze(['Three powers stand almost level here, and no one leads; every ', ' has to be bargained for.']),
  atTable: Object.freeze(['They are always at the table, but cannot set their own terms.']),
  worthBuying: Object.freeze(['Close enough to the two above that their support is worth buying; they play ', ' and ', ' against each other when they can.']),
  fewMatters: Object.freeze(['They have a say on only a few matters; on everything else they side with whoever will deal with them that week.']),
});

/** A third power is close to the two above it only within this part of the first: 10 beside 68 is not (SLIPS POWER). */
export const WORTH_BUYING_WITHIN = 2;

/** The rank lines that say how a power gets its way; the others say how near it stands to the first. */
const MANNERS = Object.freeze([LADDER.behind, LADDER.atTable, LADDER.worthBuying, LADDER.fewMatters].map((parts) => parts[0]));
/**
 * ONE OF A CRISIS'S OWN POWERS SAYS ITSELF HOW IT GETS ITS WAY (R123, under the grid's law, whose rows carry `of`): rebels do not
 * petition, the old faith keeps out of sight, and those who hold the food or the debt need not ask. So it takes none of MANNERS.
 * @param {{ faction: string, of?: string }} f @returns {boolean}
 */
const saysItsOwnWay = (f) => !!f.of && isPowerOfACrisis(String(bornNameOf(f.faction)));

/**
 * THE STANDING WRITER. Its inputs: the roster (`factions`, mutated in place), the force's words (`force`), and `seat`, which
 * may carry the seat's `publicLegitimacy` (the coup reading, C14176), its born `config` (the seat law, SEAT-10 U6) and, NEW
 * (13G, the ninth chair's N97, 2026-11-23), `factionRelationships`: the relation rows of the record (or of the served page)
 * the roster stands in. Where those rows read bought (`factionDynamics.js :: tieReadsBought`), the thieves' and
 * the military's war-of-arrests notes are omitted, as where the governing seat is itself criminal (`seatBoughtOf`). The
 * settles after the coherence seam hand the record's rows (`rosterText.js`); a page reader over a served roster (the share
 * veil's) hands the served rows. A caller that passes no rows (the power step's first call, every caller before 13G) gets
 * today's lines, unchanged: the gate is `seatBoughtOf` alone.
 * The grid's law marks a power, whose name says no council: there the seat's own `way` says whether one sits (`councilSits`).
 * `force` says who stands: where nobody armed does (`body` the fallback word) no sentence speaks of a guard or an arrest; where a caller says that
 * nobody of the clergy does (`clergy` false) none says what the clergy do or say.
 * @param {any[]} factions @param {{ body: string, clergy?: boolean, armed?: boolean }} [force] @param {{ publicLegitimacy?: any, config?: any, factionRelationships?: unknown, way?: unknown } | null} [seat]
 */
export const annotateFactionStanding = (factions, force = { body: 'garrison' }, seat = null) => { // F1: `force` is `defenseFacts.js :: forceWordsOf`, the garrison's words by default
      var factionNames = factions.map(function (f) {
          return bornNameOf(f.faction); // POWER LAW 5: a base power's new name reads as its old name
        }),
        hasFaction = function (keyword) {
          return factionNames.some(function (name) {
            return name.toLowerCase().includes(keyword.toLowerCase());
          });
        },
        topFactionName = factions[0] ? factions[0].faction : null,
        // SEAT-1 U4 (CS3): the partial settlement hands the law its seat carries (`seat.config`), or none, and then the coup's
        // reader reads the OLD law (fail closed): under the seat law the power that holds the seat is no challenger of it.
        seatReading = seat ? coupContenders(/** @type {any} */ ({ powerStructure: { factions, publicLegitimacy: seat.publicLegitimacy }, ...(seat.config ? { config: seat.config } : {}) })) : null, // BAR4-HISTORY C14176 (FS2)
        contestedBy = seatReading && coupRiskLabel(seatReading) === 'Contested' ? (seatReading.challengers[0]?.name ?? null) : null;
      // SEAT-10 U6 (CS12, W3): under the seat law, the holder apart from the form says it holds the form's seat, in place of the
      // rank line that sets it below the seat ("in the shadow of", "The gap between them", "Behind"); absent the born config, none
      var apart = seat && seat.config ? seatHolderApartOf(factions, seat.config) : null,
        holderStanding = apart ? seatHolderLineOf('standing', apart) : null;
      // POWERS-16 (the chair's ruling (r2)): a power named in a standing sentence takes its prose form, from one leaf
      var topSaid = topFactionName ? powerNameWithArticle(topFactionName) : null;
      factions[1] && factions[1].faction;
      // TAIL-POWERS-B-4 (the chair's P31 (4), vetoable by the owner): "Three powers stand almost level ... no one leads" reads the
      // roster: the powers level with the first are those within five of it AT ITS OWN RUNG of the ladder (powerLabelOf), so a
      // Significant power over Minor ones is no level, and their number is said (four or five where they stand so)
      var levelCount = factions.filter(function (f) {
        return factions[0] && factions[0].power - f.power <= 5 && powerLabelOf(f.power) === powerLabelOf(factions[0].power);
      }).length;
      var topPower = factions[0] ? factions[0].power : 0,
        secondPower = factions[1] ? factions[1].power : 0,
        topTwoGap = topPower - secondPower,
        hasMerchant = hasFaction('Merchant'),
        hasCraftGuild = hasFaction('Craft Guild'),
        hasThieves = hasFaction('Thieves'),
        hasMilitary = hasFaction('Military') || hasFaction('Guard'),
        hasNobility =
          hasFaction('Manor Household') ||
          hasFaction('Landed Gentry') ||
          hasFaction('Noble Famil') ||
          hasFaction('Great Famil') ||
          hasFaction('Noble House'),
        hasFeudalSteward = hasFaction('Feudal Stewardship') || hasFaction('Feudal Appointee'),
        hasReligious = hasFaction('Religious Authorities'),
        hasArcane = hasFaction('Arcane Orders'),
        // 13G (the ninth chair's N97, 2026-11-23): AND where the record's own relation rows read bought (a hall bought through its
        // people, the agent rung of `hallCapture.js :: hallCaptureOf`; the rows' reading: `factionDynamics.js :: tieReadsBought`), handed by the settles after the coherence seam
        // (`seat.factionRelationships`: `rosterText.js`); the power step's first call hands none, its writes stand
        seatBought = seatBoughtOf(factions) || tieReadsBought(seat?.factionRelationships), // BAR8-K-POWERS (13g)
        armed = force.armed ?? force.body !== NOBODY_ARMED, clergy = force.clergy !== false;
      factions.forEach(function (faction, rank) {
        var power = faction.power,
          factionName = faction.faction,
          nameLower = bornNameOf(factionName).toLowerCase(),
          higherNeighbor = rank > 0 ? factions[rank - 1] : null,
          lowerNeighbor = rank < factions.length - 1 ? factions[rank + 1] : null,
          gapAbove = higherNeighbor ? higherNeighbor.power - power : 0,
          gapBelow = lowerNeighbor ? power - lowerNeighbor.power : 99,
          standing = '', rules = rulesHere(faction); // what is not so of a power that rules is not said on its card
        if (
          (rank === 1 &&
            !faction.isGoverning &&
            (holderStanding && apart && faction === apart.holder
              ? (standing = holderStanding)
              : topTwoGap <= 6
              ? (standing = topFactionName
                  ? LADDER.gapNarrow[0] +
                    (topFactionName && factions[0].isGoverning && topFactionName.toLowerCase().includes('council') ? 'the governing council' : topSaid) +
                    LADDER.gapNarrow[1]
                  : LADDER.noOneLeads[0])
              : contestedBy && factionName === contestedBy && factions[0] && factions[0].isGoverning
                ? (standing = LADDER.contested[0])
              : topTwoGap <= 14
                ? (standing = topFactionName
                    ? LADDER.shadow[0] +
                      (topFactionName && factions[0].isGoverning && topFactionName.toLowerCase().includes('council') ? 'the governing council' : topSaid) +
                      LADDER.shadow[1] // BAR3-POWERS (C45570): no grudge the pair's relation row may deny ("symbiotic, stable")
                    : LADDER.resist[0])
                : (standing = topFactionName
                    ? LADDER.behind[0] +
                      (topFactionName && factions[0].isGoverning && topFactionName.toLowerCase().includes('council') ? 'the governing council' : topSaid) +
                      LADDER.behind[1]
                    : LADDER.settled[0])),
          rank === 2 &&
            (gapAbove <= 5 && gapBelow <= 5
              ? (standing = topTwoGap <= 5 && levelCount >= 3
                  ? `${LADDER.level[0]}${namedCouncil(factions) ? 'council vote' : 'decision'}${LADDER.level[1]}`.replace(/^Three/, LEVEL_COUNT_WORDS[Math.min(levelCount, LEVEL_COUNT_WORDS.length - 1)]) // TAIL-POWERS-B: a vote only where a council sits; TAIL-POWERS-B-4: their number
                  : LADDER.atTable[0])
              : gapAbove <= 10 && power * WORTH_BUYING_WITHIN >= topPower
                ? (standing =
                    LADDER.worthBuying[0] +
                    (higherNeighbor ? powerNameWithArticle(higherNeighbor.faction) : 'the second power') +
                    LADDER.worthBuying[1] +
                    (factions[0] ? powerNameWithArticle(factions[0].faction) : 'the leading power') +
                    LADDER.worthBuying[2])
                : (standing =
                    LADDER.atTable[0])),
          rank === factions.length - 1 &&
            power < 7 &&
            gapAbove >= 5 &&
            (standing =
              LADDER.fewMatters[0]),
          hasMerchant && hasCraftGuild)
        ) {
          if (nameLower.includes('merchant')) {
            var craftGuildRival = factions.find(function (member) {
              return bornNameOf(member.faction).includes('Craft Guild');
            });
            if (craftGuildRival) {
              var craftGuildNote =
                standLevel(craftGuildRival, faction) ? '' : craftGuildRival.power > power
                  ? 'The artisans currently carry more weight than they do, and the merchants are working to change that.'
                  : rulesHere(craftGuildRival) ? '' : craftGuildRival.power > power - 8 && !isWeakPower(craftGuildRival)
                    ? `The artisans are close behind, contesting every pricing and quality-standard decision they try to push through${councilSits(factions, seat) ? ' council' : ''}.`
                    : 'The artisans are present but outpaced; merchants set prices, craft masters object, and merchants win more often than not.';
              if (craftGuildNote) standing = standing ? standing + ' ' + craftGuildNote : craftGuildNote;
            }
          }
          if (nameLower.includes('craft guild')) {
            var merchantRival = factions.find(function (member) {
              return bornNameOf(member.faction).includes('Merchant');
            });
            if (merchantRival) {
              var merchantNote =
                standLevel(merchantRival, faction) || (rules && merchantRival.power > power) ? '' : merchantRival.power > power + 8 || (merchantRival.power > power && isWeakPower(faction))
                  ? 'The merchants consistently outvote them on pricing and labour standards, so craft masters now win what they can by adding their own conditions to each deal.'
                  : merchantRival.power > power && !isWeakPower(faction)
                    ? 'Running close behind the merchants in a sustained dispute over who sets the terms for finished goods.'
                    : 'Ahead of the merchants in current influence: an unusual position they intend to hold.';
              if (merchantNote) standing = standing ? standing + ' ' + merchantNote : merchantNote;
            }
          }
        }
        if (hasThieves && hasMilitary) {
          if (nameLower.includes('thieves')) {
            var guardRival = factions.find(function (member) {
              return bornNameOf(member.faction).toLowerCase().includes('military') || bornNameOf(member.faction).toLowerCase().includes('guard');
            });
            if (guardRival && armed) {
              var thievesGuardNote =
                rules && guardRival.power >= power - 10 ? '' : guardRival.power > power + 10
                  ? `The ${force.body} is far stronger. They survive by bribing the lower ranks and making it costly to arrest the wrong people.`
                  : guardRival.power < power - 10
                    ? 'They have more real pull than the military right now: officers on their payroll, and commanders who know better than to ask questions.'
                    : seatBought ? '' // BAR8-K-POWERS (13g): no contest of arrests where the guild has bought the seat
                    : `They are roughly even with the military: the ${force.body} can arrest their people, and they can make every investigation costly.`;
              if (thievesGuardNote) standing = standing ? standing + ' ' + thievesGuardNote : thievesGuardNote;
            }
          }
          if (nameLower.includes('military') || nameLower.includes('guard')) {
            var thievesRival = factions.find(function (member) {
              return bornNameOf(member.faction).toLowerCase().includes('thieves');
            });
            if (thievesRival && armed) {
              var guardThievesNote =
                thievesRival.power > power + 10
                  ? 'The criminals are stronger than they are. They can only make arrests where it is safe to, and everyone knows it.'
                  : seatBought || rulesHere(thievesRival) ? '' // BAR8-K-POWERS (13g): the relation row says the working arrangement; no war, no keeping it down (nor where the guild rules)
                  : thievesRival.power < power - 10
                    ? 'They are stronger than the criminals, enough to keep them down but not to stamp them out.'
                    : 'A slow war with the criminals: arrests are made, the gangs rebuild, deals are struck and quietly broken.';
              if (guardThievesNote) standing = standing ? standing + ' ' + guardThievesNote : guardThievesNote;
            }
          }
        }
        if (hasMerchant && hasThieves && nameLower.includes('merchant')) {
          var thievesRivalForMerchant = factions.find(function (member) {
            return bornNameOf(member.faction).toLowerCase().includes('thieves');
          });
          if (thievesRivalForMerchant && thievesRivalForMerchant.power > 10) {
            var merchantThievesNote =
              thievesRivalForMerchant.power > power
                ? 'The criminal network reaches further than the merchants right now. Some merchants are paying for protection; others have become silent partners.'
                : "They tolerate the criminals' cut because fighting it costs more than paying it, and nobody says so aloud.";
            standing = standing ? standing + ' ' + merchantThievesNote : merchantThievesNote;
          }
        }
        if (
          hasNobility &&
          hasMerchant &&
          (nameLower.includes('manor') ||
            nameLower.includes('landed gentry') ||
            nameLower.includes('noble famil') ||
            nameLower.includes('great famil') ||
            nameLower.includes('noble house'))
        ) {
          var merchantRivalForNoble = factions.find(function (member) {
            return bornNameOf(member.faction).includes('Merchant');
          });
          if (merchantRivalForNoble) {
            var nobleMerchantNote =
              rules && merchantRivalForNoble.power > power + 12 ? '' : merchantRivalForNoble.power > power + 12
                ? (bornNameOf(merchantRivalForNoble.faction) === 'Merchant Guilds' ? 'The merchants now have more say' : merchantAheadSaid(merchantRivalForNoble) + ' more say now') + ': the noble families keep their titles, their land and their precedence, but the money has moved.' // BAR6-POWERS (10f-weight, C110252): it names the power it weighed (the old words, byte for byte, where that is the Merchant Guilds)
                : merchantRivalForNoble.power > power
                  ? 'The merchants have drawn ahead, and the noble families are using every law and every social tie they have to slow them down.'
                  : merchantRivalForNoble.power === power
                    ? 'The merchants have drawn level, and the noble families are using every law and every social tie they have to slow them down.'
                    : NOBLE_STILL_AHEAD;
            if (nobleMerchantNote) standing = standing ? standing + ' ' + nobleMerchantNote : nobleMerchantNote;
          }
        }
        if (hasFeudalSteward && hasNobility && (nameLower.includes('manor household') || nameLower.includes('landed gentry'))) {
          var stewardRival = factions.find(function (member) {
            return (
              (bornNameOf(member.faction).includes('Feudal Stewardship') || bornNameOf(member.faction).includes('Feudal Appointee')) &&
              member.faction !== faction.faction
            );
          });
          if (stewardRival) {
            var stewardVariant = Math.floor(power * 7 + stewardRival.power * 3) % 3,
              stewardNote =
                stewardRival.power > power + 10
                  ? stewardVariant === 0
                    ? "The steward rules in the lord's name, and the household is where that right comes from, but who signs what has become a tangle."
                    : 'The steward runs things day to day; the household gives the steward the right to. When a petitioner finds one of them more willing than the other, the line between them blurs.'
                  : stewardRival.power < power - 10
                    ? stewardVariant === 0
                      ? 'They hold more direct influence than the steward appointed to govern in their name, which raises questions about why the steward exists at all.'
                      : 'The steward governs in name, but gives way to them more often than was ever intended.'
                    : stewardVariant === 0
                      ? 'They and the steward both claim the same authority, so petitioners go to whichever is likelier to say yes.'
                      : stewardVariant === 1
                        ? 'The steward and the household have worked out who does what, but they bargain it again whenever something important is at stake.'
                        : 'Which one actually governs depends on the day and the question; each would say it does.'; // COHERENCE-POWERS-8 (round three #565): the clause read whole
            standing = standing ? standing + ' ' + stewardNote : stewardNote;
          }
        }
        if (hasReligious && hasArcane) {
          if (nameLower.includes('religious')) {
            var arcaneRival = factions.find(function (member) {
              return bornNameOf(member.faction).toLowerCase().includes('arcane');
            });
            if (arcaneRival) {
              var religiousArcaneNote =
                !clergy || standLevel(arcaneRival, faction) || (arcaneRival.power > power ? rules : rulesHere(arcaneRival)) ? '' : arcaneRival.power > power
                  ? arcaneAheadSaid(arcaneRival) + ' more say right now, and the clergy cannot accept it.'
                  : "The arcane orders are present but operate in the clergy's shadow. Questions of what is sanctioned magic and what is heresy remain deliberately unresolved.";
              if (religiousArcaneNote) standing = standing ? standing + ' ' + religiousArcaneNote : religiousArcaneNote;
            }
          }
          if (nameLower.includes('arcane')) {
            var religiousRival = factions.find(function (member) {
              return bornNameOf(member.faction).toLowerCase().includes('religious');
            });
            if (religiousRival) {
              var arcaneReligiousNote =
                standLevel(religiousRival, faction) || ((rules || !clergy) && religiousRival.power > power) ? '' : religiousRival.power > power
                  ? 'The clergy have more say in public affairs, so the arcane orders work around them and never challenge them openly.'
                  : 'Ahead of the religious authorities in current influence, which they hold carefully: too much visible power invites accusations that they prefer to avoid.';
              if (arcaneReligiousNote) standing = standing ? standing + ' ' + arcaneReligiousNote : arcaneReligiousNote;
            }
          }
        }
        if (hasReligious && hasThieves && clergy && nameLower.includes('religious')) {
          var thievesRivalForReligious = factions.find(function (member) {
            return bornNameOf(member.faction).toLowerCase().includes('thieves');
          });
          if (thievesRivalForReligious && thievesRivalForReligious.power > 10) {
            var religiousThievesNote =
              thievesRivalForReligious.power > power
                ? 'The criminal network is stronger than they are. The clergy preach against it loudly, and few people listen.'
                : 'They denounce the criminals from the pulpit; the criminals give openly to the poor and make the denunciations look selective.' // TAIL-POWERS-B (22709): no charity house the town may not hold;
            standing = standing ? standing + ' ' + religiousThievesNote : religiousThievesNote;
          }
        }
        if (hasMilitary && hasReligious && (nameLower.includes('military') || nameLower.includes('guard'))) {
          var religiousRivalForGuard = factions.find(function (member) {
            return bornNameOf(member.faction).toLowerCase().includes('religious');
          });
          if (religiousRivalForGuard && armed && clergy && Math.abs(religiousRivalForGuard.power - power) < 10) {
            var guardReligiousNote =
              `They and the religious authorities both keep people in line. The ${force.body} deals with bodies and the clergy with minds, and each wishes the other would keep quieter.`;
            standing = standing ? standing + ' ' + guardReligiousNote : guardReligiousNote;
          }
        }
        if (rank > 0 && !faction.isGoverning && isAppointedOccupier(faction)) standing = occupierStanding(factions.find((f) => f.isGoverning)); // BAR2-PEOPLE (PP10)
        if (saysItsOwnWay(faction) && MANNERS.some((line) => standing.startsWith(line))) standing = ''; else if (rules) standing = withoutManner(standing);
        standing && (faction.desc = faction.desc ? faction.desc + ' ' + standing : standing);
      });
};

/**
 * THE RANK LINES the standing ladder above writes (rank 1, rank 2, the last rank), read back on the final record from the
 * ladder's own table (`LADDER`; the chair's E70 (a)): a holder's row says it holds the seat in place of whichever of them it
 * carries (E65 (2): W3 at ANY rank). A name or a word sits between each pair of fixed parts, never across a sentence's end.
 */
const escapeText = (/** @type {string} */ t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** `level` opens on the count word the ladder sets in place of "Three", so its pattern opens on a word; every other slot is a name (no full stop in it). */
export const RANK_STANDINGS = Object.freeze(Object.entries(LADDER).map(([key, parts]) => new RegExp(parts.map(escapeText).join('[^.]+?')
  .replace(key === 'level' ? /^Three/ : /^$/, '\\b\\w+'))));

/**
 * THE FINAL-RECORD PASS (SEAT-10 U6, the chair's E65 of 2026-11-22): where the holder is known only on the final record (R2,
 * the person's first power, cast after the power step), the form<->holder rows take W1 (and W2 on a licensed pair), the
 * holder's row takes W3 in place of its rank line at any rank (one row a seat; appended where it carries none), and its
 * "expect council access" clause is cut. The same gate as the power step (`factionDynamics.js :: seatHolderApartOf`, the
 * record handed): the seat law off the record's own config, the holder apart, not veiled. Under law 1 it returns before it
 * reads anything else. Keyed picks only (`seatHolderLineOf`): it draws nothing from the stream. Mutates in place, as
 * `claimStanding.js :: settleArcaneToPractitioners` beside it does; it runs before `withConflictRelations` reads the rows.
 * A W3 on any other row (a density-law rival's copy of its host) is cut.
 * WHERE THE SEAT STANDS EMPTY (VACANT, CLOSE-3 unit (1), the chair's E131): the gate's `vacant` (`seatHolderApartOf`, read
 * off the record) makes the record's own lines the vacant twins (W3v, W1v: `seatHolderLineOf`), and the power step's line
 * is found in EITHER pool (the step may have drawn the held pool where the final record is vacant, or the reverse): the
 * cut on the other rows cuts a W3 and a W3v, and the holder's written line of either pool gives way to the record's.
 * @param {Record<string, any> | null | undefined} record the final settlement record
 */
export function settleSeatHolderToRecord(record) {
  const ps = record?.powerStructure;
  if (!ps || !Array.isArray(ps.factions) || !seatsByHolder(record)) return;
  // THE GRID'S LAW: the holder is the marked row, so no line sets the two apart; the last share stands here, and a reason of the
  // government that the record as printed denies is struck (the government does not change for it)
  if (ruledByTheGrid(record)) {
    if (ps.seat?.why) ps.seat = { ...ps.seat, why: whyTheRecordBears(record, ps.seat.why) };
    return;
  }
  const apart = seatHolderApartOf(ps.factions, record, record);
  // ONE ROW A SEAT: a W3 the power step wrote on a row that is not the final holder (a density-law rival minted as a copy
  // of its host carries its host's sentence) is cut, never reworded; no word is authored
  const form = ps.factions.find((f) => f?.isGoverning);
  if (form) {
    for (const f of ps.factions) {
      if (!f || f === apart?.holder || typeof f.desc !== 'string') continue;
      for (const line of [...seatHolderLinesOf('standing', { form, holder: f }), ...seatHolderLinesOf('standingVacant', { form, holder: f })]) if (f.desc.includes(line)) f.desc = f.desc.replace(` ${line}`, '').replace(line, '').trim();
    }
  }
  if (!apart) return;
  const seed = record?._seed; // the record's seed: the stream is spent by now, so the key reads the seed the record carries
  const relation = seatHolderRelationLineOf(apart, seed);
  for (const row of Array.isArray(ps.factionRelationships) ? ps.factionRelationships : []) {
    if (row && Array.isArray(row.pair) && row.pair.includes(apart.form.faction) && row.pair.includes(apart.holder.faction)) row.narrative = relation;
  }
  // FAITH-CURE AR-13b: does any of the holder's members sit on the form's roster (`membersByRank`, the ruling three's reader)
  const council = new Set(membersByRank(record.npcs, apart.form.faction));
  const seated = membersByRank(record.npcs, apart.holder.faction).some((card) => council.has(card));
  const own = seatHolderLineOf('standing', apart, seed, { seated });
  const desc = withoutSeatAccess(String(apart.holder.desc || ''));
  // one row a seat: the power step's W3 or W3v (drawn off the step's stream seed) gives way to the record's, else the rank line, else appended
  const written = [...seatHolderLinesOf('standing', apart), ...seatHolderLinesOf('standingVacant', apart)].find((line) => desc.includes(line));
  const rankLine = RANK_STANDINGS.find((re) => re.test(desc));
  apart.holder.desc = written ? desc.replace(written, own) : rankLine ? desc.replace(rankLine, own) : desc ? `${desc} ${own}` : own;
}

/**
 * THE POWER THAT RULES, under the grid's law: there the marked row is a power by its own name (an older settlement marks the government,
 * whose lines stand as they were). Its card says nothing that only a power without the seat has: no manner of getting its way, no rival
 * that outvotes it or has more say; and no other card says that it is outpaced, kept down or in somebody's shadow.
 * @param {{ faction?: unknown, isGoverning?: boolean } | null | undefined} f @returns {boolean}
 */
function rulesHere(f) {
  return f?.isGoverning === true && Object.hasOwn(GRID_POWER_OF_ROW, String(f.faction));
}

/** A ruler's standing without the rank line that opens it: those say how a power beside the seat gets its way, or that no one leads. @param {string} standing @returns {string} */
function withoutManner(standing) {
  const said = RANK_STANDINGS.map((re) => re.exec(standing)).find((found) => found?.index === 0);
  return said ? standing.slice(said[0].length).trim() : standing;
}
