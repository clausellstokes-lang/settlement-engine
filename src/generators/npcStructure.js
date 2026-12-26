/**
 * npcStructure.js
 *
 * Derives structural position, active goal, and active constraint for
 * significant NPCs from the live settlement state.
 *
 * Two template axes:
 *   - condition: the most salient settlement pressure (6 states)
 *   - rank: whether this NPC HEADS a dominant power or stands below one
 *     (prevents all government NPCs getting identical text in one settlement)
 *
 * THE PEOPLE CAR (PEOPLE-2 CAST-DERIVED, 2026-11-07; the chair's ruling of the day): a card's
 * power is no longer its `factionAffiliation` (the shim's, removed by PEOPLE-5) but its
 * FIRST-RANK power — its best standing among its `memberships` (domain/people/membership.js).
 * `structuralRank` is a real field, written on EVERY card from that standing: rank 1 = 'head',
 * 2–3 = 'inner_circle', a member ranked nowhere = 'member', no membership = 'unaffiliated'. The
 * template's rank axis reads the same standing: 'dominant' where the card HEADS its first-rank
 * power and that power leads its category within reach of the governing power (the old power
 * test, unchanged); 'subordinate' otherwise.
 *
 * activeGoal replaces the existing goal.short field on enriched NPCs so
 * the DM sees one coherent goal derived from the current situation.
 */
import { cardRowShown, LIMITS_OF_THE_FIRST, limitsThatHold, OTHER_PLACE_LINES } from '../domain/people/cardPlaceShown.js'; import { lineOfTheForce, PAID_AND_VOLUNTEERS } from '../domain/people/linesOfVolunteers.js'; import { LINES_SAID_ANEW } from '../domain/display/linesSaidAnew.js';
import { resolveDeclared, lineText, filterDeclared } from '../domain/facts/drawDeclared.js';
import { factsOf } from '../domain/facts/factsOf.js';
import { declarationAdmits, declarationOf } from '../domain/facts/factVocabulary.js';
import { notePresumption, withPresumptionLedger } from '../domain/facts/presumptionLedger.js';
import { pickVariantMixed } from '../kernel/proseHash.js';
import { CONSTRAINT_VARIANTS, POSITION_VARIANTS, POSITION_POOL_OF } from '../data/npcStructureVariants.js';
import { fillLine, houseFill, resourceFill } from './people/goals.js';
import { liveInstitutions } from '../domain/institutions/institutionRoster.js';
import { partitionDefenseInstitutions } from '../domain/institutions/defenseInstitutionBuckets.js';

import { heldByOthers } from './hookVariety.js';
import { powerOrderOf, structuralStandingOf, STANDING } from '../domain/people/membership.js';
import { seatCandidatesOf } from '../domain/dossier/seatHolder.js';
import { isSeatVacant } from '../domain/people/seatKeeper.js';
import { cardOfficeOf } from '../domain/people/cardPowers.js';
import { CLAIMANT_FACE } from '../data/stressPowerFaces.js';
import { raisedByCrisis } from '../data/blocNames.js';
import { LINES_SAID_BEFORE } from '../data/people/linesSaidBefore.js';
import { cultureTrueFaceOfRole } from '../data/holderTitleForms.js'; // CULTURE-TRUE 127 (U3 (i))
import { ownWeightOf } from '../domain/seat/governmentRecord.js'; // GOVERNMENT ONE 11

// Shared phrases hoisted once (train EM-T16's worker buy-back, judgment 214c): each is spelled here and referenced below; every emitted value is byte-identical.
const GOVERNANCE_FRACTURED = 'governance_fractured';
const OTHER_STABLE_DOMINANT = 'other__stable__dominant'; const CALM_ONLY = Object.freeze(['no crisis']); // CENSUS-4b (Appendix B item 3): the stable entries claim calm — the ledger's `excludes: crisis` (docs/census/declarations/npcStructure.T.json; R-F 4); the T lookup is CENSUS-1d's to wire (resolveDeclared, tagged)
function getPrimaryCondition(settlement) {
  const leg     = settlement.powerStructure?.publicLegitimacy;
  const crimCap = settlement.powerStructure?.criminalCaptureState || 'none';
  const food    = settlement.economicState?.foodSecurity;
  const pros    = (settlement.economicState?.prosperity || '').toLowerCase();

  if (leg?.governanceFractured)                         return GOVERNANCE_FRACTURED;
  if (crimCap === 'corrupted' || crimCap === 'capture') return 'corruption';
  const fl = (food?.label || '').toLowerCase();
  if (fl.includes('famine') || fl.includes('deficit'))  return 'food_crisis';
  if (pros.includes('struggling') || pros.includes('poor') || pros.includes('subsist')) return 'economic_stress';
  if (leg?.isContested)                                 return 'contested';
  return 'stable';
}

// rank: 'dominant' if the NPC HEADS its first-rank power and that power is the highest-power
//       power of its type, within reach of the governing power
//       (GOVERNMENT ONE 11: `bar` is the governing power's OWN weight, without its office: another power's own is measured by it)
//       'subordinate' otherwise (a lower rank, or another power of its category has more power)
function getRank(standing, allFactions, bar) {
  if (standing.standing !== STANDING.head) return 'subordinate';
  const myFac  = allFactions.find(f => f.faction === standing.power);
  if (!myFac) return 'subordinate';
  const myCat  = myFac.category || 'other';
  const sameCategory = allFactions.filter(f => (f.category || 'other') === myCat);
  const isTop  = sameCategory.every(f => (f.power || 0) <= (myFac.power || 0));
  const govFac = allFactions.find(f => f.isGoverning);
  const isDominantOverall = myFac.faction === govFac?.faction ||
                            (myFac.power || 0) >= bar * 0.85;
  return (isTop && isDominantOverall) ? 'dominant' : 'subordinate';
}

/**
 * COHERENCE-POWERS-7: the card categories whose subordinate rows place the card "behind the leading one" of its own kind,
 * and the power categories that are that kind: the trade's houses (economy) and the old families (the noble bodies).
 * @type {Readonly<Record<string, readonly string[]>>}
 */
const HOUSE_KINDS = Object.freeze({ economy: Object.freeze(['economy']), other: Object.freeze(['noble']) });

/**
 * COHERENCE-POWERS-8 (round three #723 #725 #1398): the card categories whose subordinate rows place the card UNDER its own
 * body's leaders ("Serves the faith under its leaders", "Holds a place under the crew's boss", "Works spells under the
 * senior casters"), and the power categories that are that body. Such a row is false of the card that HEADS its power: the
 * head of the strongest power of its kind reads its kind's head row; the head of a lesser one reads neither (the refusal's
 * rule: it keeps its own goal and claims no position), since it leads its own body and is not the kind's leader.
 * POWERS-9 (pf#636 #797 #831): the armed rows join them: "Leads a squad ..." is false of the garrison commander who heads
 * the force; the head of the strongest armed power reads "Commands those under arms ...", the head of a lesser one no row.
 * @type {Readonly<Record<string, readonly string[]>>}
 */
const UNDER_KINDS = Object.freeze({ religious: Object.freeze(['religious']), criminal: Object.freeze(['criminal']), magic: Object.freeze(['magic']), military: Object.freeze(['military']) });

/**
 * POWERS-9 (ROUND-3-CUT-INCREMENT pf#65 #77 #105 #246 #491 #530 #595 #596 #662 #663 #799): the card categories whose rows,
 * at either rank, speak of the card's OWN BODY ("Heads an old family", "Belongs to a lesser old family", "Holds an office
 * whose purse shrinks", "Works spells under the senior casters", "Holds a place under the crew's boss", "Serves the faith
 * under its leaders"), and the power categories that are that body. Such a row is true only of a card whose first-rank
 * power IS that body: a smith heading the Grain Holders is no old family's head, the occupier's governor (a military
 * power) holds no office of the seat, a lone outlaw in no power has no boss. A card whose first-rank power is another
 * kind, or none, reads no row (the refusal's rule: it keeps its own goal and claims no position). The government's body
 * is the governing power or a power of its category. (The trade's rows speak of the card's own house, and the armed
 * rows of the card's own squad: both stand where the card's power is another's.)
 * @type {Readonly<Record<string, readonly string[]>>}
 */
const BODY_KINDS = Object.freeze({ government: Object.freeze(['government']), other: Object.freeze(['noble']), religious: UNDER_KINDS.religious, criminal: UNDER_KINDS.criminal, magic: UNDER_KINDS.magic });

/**
 * Whether the card's first-rank power is of its category's own body (BODY_KINDS); true for a category with no body.
 * @param {string} cat @param {{ power?: string | null }} standing @param {Array<Record<string, any>>} factions @returns {boolean}
 */
function inItsBody(cat, standing, factions) {
  const kinds = BODY_KINDS[cat];
  if (!kinds) return true;
  const mine = standing.power ? factions.find((f) => f.faction === standing.power) : null;
  return !!mine && (kinds.includes(mine.category) || (cat === 'government' && !!mine.isGoverning));
}

/**
 * Whether the card heads the strongest power of its own kind (so no house of its kind stands ahead of it).
 * @param {{ standing: string, power?: string | null }} standing @param {Array<Record<string, any>>} factions
 * @param {readonly string[] | undefined} kinds @returns {boolean}
 */
/**
 * TAIL-TIES-3 (the chair's ruling (T11) of 2026-11-15, vetoable by the owner): the trade's and the old families' subordinate
 * rows place the card's house BEHIND THE LEADING ONE of its kind ("Runs a smaller house behind the leading one", "the bigger
 * houses take more of the trade"); where the town holds NO power of that kind (a hamlet whose only trade is a salt works, its
 * master a member of the elders), there is no leading house and no bigger one, and the row is false: the card reads no row
 * (the refusal's rule: it keeps its own goal and claims no position). @param {string} cat
 * @param {Array<Record<string, any>>} factions @returns {boolean}
 */
function noHouseOfItsKind(cat, factions) {
  const kinds = HOUSE_KINDS[cat];
  return !!kinds && !factions.some((f) => kinds.includes(f.category));
}

function headsItsKind(standing, factions, kinds) {
  if (!kinds || standing.standing !== STANDING.head) return false;
  const mine = factions.find((f) => f.faction === standing.power);
  if (!mine || !kinds.includes(mine.category)) return false;
  return factions.filter((f) => kinds.includes(f.category)).every((f) => (f.power || 0) <= (mine.power || 0));
}

// ── Template library: category × condition × rank ─────────────────────────────
// Each entry: { position, goal, constraint }
// position / constraint: abstract structural language only — no world facts.
// goal (lane R11, the chair's ruling 2026-11-04): printed after "Wants to" on the Tonight sheet,
// the Quick Guide and the NPC card, so it is written in the HOUSE REGISTER — the same intention as
// a thing the person would do tonight, at most eighteen words, concrete, and it presumes nothing
// the record may lack (no walls, watch, market, temple, river, guild hall, tier noun) beyond what
// its condition key guarantees. `tonightSheet.js :: isVoiceableWant` is the rule; every one of the
// 76 reads voiceable (tests/generators/npcStructureWantsVoiceable.test.js). Old → new, all 76:
// docs/READER_R11_TONIGHT_WANTS_2026-11-04.md §4.

const T = {};

// helper: register both ranks from a dominant template + a subordinate override
function reg(cat, cond, dom, sub) {
  T[`${cat}__${cond}__dominant`]    = dom;
  T[`${cat}__${cond}__subordinate`] = sub || {
    position:   dom.position.replace('Holds governing authority', 'Occupies a civic position')
                             .replace('Controls the primary', 'Manages a secondary')
                             .replace('Holds institutional', 'Represents an institutional'),
    goal:       dom.goal, ...(dom.tags ? { tags: dom.tags } : {}), // R11: a subordinate with no override wants what the dominant wants (dead today: every entry passes one); CENSUS-4b: its tags with it
    constraint: dom.constraint,
  };
}

// ── government ────────────────────────────────────────────────────────────────
// SW-6 CRISIS-SURFACES (STYLE-RULINGS-2 B10(b); STYLE-2-SURFACES §7·F F1/F2): the seat-holders' position and
// constraint in plain words — what a visitor would see and what binds the holder — the "Formal title … not the
// same thing" coda struck. The goals are untouched (retired by car 4's A9; dead text until a post-deploy packet).
reg('government',GOVERNANCE_FRACTURED,
  { position:  'Holds the seat in name, but fewer people come when called, and some orders go unanswered.',
    goal:      'Get the seat obeyed again before the week is out, or find a quiet way out of it.',
    constraint:'Cannot put things right without exposing the private deals that keep the place running.' },
  { position:  'Holds an office that counts for less now that fewer people obey the seat.',
    goal:      'Keep their office through the collapse without being seen with the failing seat or its rivals.',
    constraint:'Any move to protect the office looks like a grab for the seat.' }
);
reg('government','corruption',
  { position:  'Holds the seat, but criminals pay people close to it, and some of the orders that matter are decided elsewhere.',
    goal:      'Keep the seat running and stay on good terms with the criminals who pay for it.',
    constraint:'Cannot move against the criminals without cutting off the payments the seat now runs on.' },
  { position:  'Holds an office, takes no bribes, and works beside officials who do.',
    goal:      'Show their own books are clean while the people above them take payments.',
    constraint:'Any honest inquiry needs the help of officials who are themselves on the take.' }
);
reg('government','food_crisis',
  { position:  'Holds the seat, but may not keep it if the food stays short.',
    goal:      'Get food to every door before a rival for the seat does.',
    constraint:'Cannot say how little food is left without frightening people even more.' },
  { position:  'Holds an office that is blamed for the shortage but has little say over the food.',
    goal:      'Be seen handing out what little there is, and let the blame for the rest go upward.',
    constraint:'However hard it works, the office is blamed for as long as the food is short.' }
);
reg('government','economic_stress',
  { position:  'Holds the seat, and is blamed for everything it can no longer pay for.',
    goal:      'Win the people back with things that cost nothing: fair hearings and quick answers.',
    constraint:'Cannot pay for all the repairs and relief that people are asking for.' },
  { position:  'Holds an office whose purse shrinks with everyone else\'s.',
    goal:      'Become the one person who signs off on every coin the seat still spends.',
    constraint:'Every office is after the same few coins, so whatever this one gets, another loses.' }
);
reg('government','contested',
  { position:  'Holds the seat, though many still doubt its right to rule.',
    goal:      'Win the doubters back before they start refusing orders.',
    constraint:'Any harsh order gives the doubters another reason to refuse.' },
  { position:  'Holds an office that hangs on a seat many people doubt.',
    goal:      'Say nothing about the seat until people have made up their minds.',
    constraint:'Neither the seat nor its doubters will give any thanks for keeping quiet.' }
);
reg('government','stable',
  { tags: CALM_ONLY, position:  'Holds the seat, and people bring their business to it.',
    goal:      "Find and mend the seat's weak spot before a rival finds it.", // W3 POW (the owner's style law of 2026-11-07; STYLE-AUDIT #211): the CLAIMS 'current stability' row re-anchored
    constraint:'Few will pay to mend a thing before it breaks.' },
  { tags: CALM_ONLY, position:  'Holds an office with the same work to do every day.',
    goal:      'Do every task the seat hands them so well that the seat cannot do without them.',
    constraint:'Nobody notices the work until something goes wrong.' }
);

// ── military ──────────────────────────────────────────────────────────────────
// SW-6 second seat (B10(b)): the armed seat-holders in plain words, the machinery struck; the goals untouched.
reg('military',GOVERNANCE_FRACTURED,
  { position:  'Commands those under arms, and whoever holds the seat next will want them.',
    goal:      'Keep the people under their command together, whoever ends up giving the orders.',
    constraint:'Cannot keep order without being said to take a side in the fight over the seat.' },
  { position:  'Leads a squad that now takes orders from more than one master.',
    goal:      'Stop any power buying their squad away from them.',
    constraint:'Keeping the squad in hand takes quiet favours that no one can be told about.' }
);
reg('military','corruption',
  { position:  'Commands those under arms, some of whom are paid by criminals.',
    goal:      'Find out which of their own officers are on the take, before the payers notice.',
    constraint:'Anyone sent to look into the payments is offered the same coin.' },
  { position:  'Leads a squad in a force where some officers are known to take bribes.',
    goal:      'Take no bribes, and stay out of sight of the bribers and the inquiry.',
    constraint:'Refusing a bribe gets the squad noticed, and so does taking one.' }
);
reg('military','food_crisis',
  { position:  'Keeps order while the food runs short and any crowd may riot.',
    goal:      'Keep the hungry from rioting without striking anyone the crowd will remember.',
    constraint:'Stopping one riot by force could start the next.' },
  { position:  'Leads a squad that keeps order among people who are going hungry.',
    goal:      'Hold their patch quiet with too few hands and without a fight.',
    constraint:'Has too few hands for the work, and is judged as though it had enough.' }
);
reg('military','economic_stress',
  { position:  'Keeps order on less pay than before, and there is more trouble to stop.',
    goal:      'Be seen enough to stop trouble, and not so much that people start to hate them.',
    constraint:'Cannot ask much of people whose pay has been cut.' },
  { position:  'Leads a squad that is short of pay, gear and hands.',
    goal:      'Hide how short of pay and gear their squad has become before someone tests it.',
    constraint:'Cannot ask for help without showing how thin the squad has worn.' }
);
reg('military','contested',
  { position:  'Commands those under arms, and both the seat and its doubters want to know whose side they are on.',
    goal:      'Keep everyone under their command out of the arguments over the seat until they are settled.',
    constraint:'Cannot admit in public how hard it is to keep those under arms out of it.' },
  { position:  'Leads a squad that cannot agree whether the seat should be obeyed.',
    goal:      'Stop their squad splitting into two camps over the seat.',
    constraint:'Some of the squad have loyalties of their own.' }
);
reg('military','stable',
  { tags: CALM_ONLY, position:  'Commands those under arms, whose work is keeping trouble from starting.',
    goal:      'Keep the drills, the patrols and the pay going, and the old hands in charge of them.',
    constraint:'Cannot get the coin or the say that worse trouble would call for.' }, // BAR2-PEOPLE (PP7): no 'nothing threatening' beside a constant monster threat (15 of 74 towns)
  { tags: CALM_ONLY, position:  'Leads a squad on routine work.',
    goal:      'Get their squad noticed for doing the dull work well, and earn a patron by it.',
    constraint:'Nobody gets ahead here without a crisis or a patron.' }
);

// ── economy / crafts ──────────────────────────────────────────────────────────
for (const cat of ['economy','crafts']) {
// SW-6 second seat (B10(b)): the trade's seat-holders in plain words, the machinery struck; the goals untouched.
reg(cat,GOVERNANCE_FRACTURED,
  { position:  'Heads the leading house in the trade, and still does business though the seat is failing.',
    goal:      'Get their trade\'s new freedoms written down before whoever takes the seat next takes them back.',
    constraint:'The house will look like a threat if it takes its new freedoms too openly.' },
  { position:  'Runs a smaller house behind the leading one in the trade while the seat fails.',
    goal:      'Take customers from the biggest house in the trade while the seat is too weak to care.',
    constraint:'Whatever the house wins in the disorder it can lose again just as fast.' }
);
reg(cat,'corruption',
  { position:  'Heads the leading house in a trade where honest business and protected business are hard to tell apart.',
    goal:      'Keep trading without paying the gangs, and without needing their protection either.',
    constraint:'Some of the trade\'s own deals depend on bought officials too.' },
  { position:  'Runs a smaller house in a trade where many pay the criminals to be left alone.',
    goal:      'Be known as the honest dealer without the crooks deciding to make an example of them.',
    constraint:'The crooks soon notice a house that keeps apart from them.' }
);
reg(cat,'food_crisis',
  { position:  'Heads the leading house in the trade. While food is short, people watch what it sells and to whom.',
    goal:      'Sell the food they have at a price nobody will resent after the shortage.',
    constraint:'Whatever price it sets during the shortage, people think it has taken a side.' },
  { position:  'Runs a smaller house in the trade, and has no say in who gets the food.',
    goal:      'Find something else to sell while the big dealers hold what food there is.',
    constraint:'What people will still buy in a shortage can change overnight.' }
);
reg(cat,'economic_stress',
  { position:  'Heads the leading house in the trade, which has stopped growing now that money is short.',
    goal:      'Work out which buyers will still pay next year, and drop the rest.',
    constraint:'Rivals notice every buyer the house drops.' },
  { position:  'Runs a smaller house, and is losing trade to the bigger ones.',
    goal:      'Find the small trade the big houses will not bother to fight them for.',
    constraint:'The work the big houses leave alone is the work that pays least.' }
);
reg(cat,'contested',
  { position:  'Heads the leading house in the trade. Many doubt the seat\'s right, but it could still make or ruin the house.',
    goal:      'Lend to the seat and to its doubters alike, so whoever wins the argument owes them.',
    constraint:'The house has friends on both sides, and neither fully trusts it.' },
  { position:  'Runs a smaller house that sells to the seat\'s people and to those who doubt it.',
    goal:      'Keep selling to every power without belonging to any of them.',
    constraint:'To both sides, staying out of it looks like fear or scheming.' }
);
reg(cat,'stable',
  { tags: CALM_ONLY, position:  'Heads the leading house in the trade, and has a real say here.',
    goal:      'Turn their hold on the trade into a charter, a monopoly or a say in government.',
    constraint:'The seat notices every new privilege the house gains, and so do its rivals.' },
  { tags: CALM_ONLY, position:  'Runs a smaller house behind the leading one.',
    goal:      'Win more custom without treading on the biggest house in the trade.',
    constraint:'The leading house will not let a smaller one grow into its trade.' }
);
}

// ── religious ─────────────────────────────────────────────────────────────────
// SW-6 second seat (B10(b)): the faith's seat-holders in plain words, the machinery struck; the goals untouched.
reg('religious',GOVERNANCE_FRACTURED,
  { position:  'Leads the faith. People bring it the quarrels that the seat no longer settles.',
    goal:      'Settle the disputes the seat has stopped settling, in the faith\'s name, and keep doing it afterwards.',
    constraint:'The next holder of the seat may want these duties back.' },
  { position:  'Serves the faith under its leaders, whatever becomes of the seat.',
    goal:      'Go on marrying, burying and comforting their flock, seat or no seat.',
    constraint:'Has the flock\'s trust, but no say once someone holds the seat firmly again.' }
);
reg('religious','corruption',
  { position:  'Leads the faith, whose good name depends on keeping clear of bribed officials.',
    goal:      'Make sure no one can say the faith takes payments like every other office.',
    constraint:'Still needs those same officials for the faith\'s lands and rights.' },
  { position:  'Serves the faith among people who know their officials take bribes.',
    goal:      'Earn the trust that people no longer give the crooked seat.',
    constraint:'People may trust the faith less again once the officials are honest.' }
);
reg('religious','food_crisis',
  { position:  'Leads the faith, whose alms people cannot do without while food is short.',
    goal:      'Feed the hungry from the faith\'s stores, and make sure everyone knows who fed them.',
    constraint:'The faith\'s stores will run out, and people will see who was fed first.' },
  { position:  'Serves the faith, and has little of its own to give the hungry.',
    goal:      'Get their own flock a share of whatever relief there is.',
    constraint:'Will be blamed too if the relief fails.' }
);
reg('religious','economic_stress',
  { position:  'Leads the faith, and has lands and alms that others would like to have.',
    goal:      'Keep the faith\'s lands and coin intact without looking rich while the people go short.',
    constraint:'People who go short can see what the faith still owns.' },
  { position:  'Serves the faith on shrinking alms while money is short.',
    goal:      'Keep their small charge going on half the alms and none of the help.',
    constraint:'With so little to give, the post may not last.' }
);
reg('religious','contested',
  { position:  'Leads the faith. The seat wants its blessing now that many doubt the seat\'s right.',
    goal:      'Give the seat no blessing until it is plain the people will stand behind it.',
    constraint:'A blessing that comes late will not be worth much.' },
  { position:  'Serves the faith under its leaders while many doubt the seat\'s right.',
    goal:      'Follow their superiors\' word on the seat, and be seen to have waited for it.',
    constraint:'Must follow the leaders\' choice, right or wrong.' }
);
reg('religious','stable',
  { tags: CALM_ONLY, position:  'Leads the faith here, whether or not it agrees with the seat.', // BAR2-PEOPLE (PP7): no peace with the seat the faith may contest (20 of 75 towns)
    goal:      'See to every naming, wedding and burial, and stay out of the seat\'s quarrels.',
    constraint:'Those who come to pray do not always do as they are told.' },
  { tags: CALM_ONLY, position:  'Serves the faith under its leaders.',
    goal:      'Serve their flock so faithfully that their superiors cannot pass them over again.',
    constraint:'Gets into trouble for doing the work any way but the leaders\'.' }
);

// ── criminal ──────────────────────────────────────────────────────────────────
// SW-6 second seat (B10(b)): the crews' seat-holders in plain words, the machinery struck; the goals untouched.
reg('criminal',GOVERNANCE_FRACTURED,
  { position:  'Heads the leading crew, which has little to fear from the failing seat.',
    goal:      'Take over whatever the seat has stopped watching, and dig in before it recovers.',
    constraint:'Once the seat recovers, the crew that has grown most will be the first it goes after.' },
  { position:  'Holds a place under the crew\'s boss while the seat fails.',
    goal:      'Climb over the boss\'s other lieutenants while nobody is enforcing anything.',
    constraint:'The boss keeps an eye on anyone who climbs too fast.' }
);
reg('criminal','corruption',
  { position:  'Heads the crew that has bought some of those who keep order.',
    goal:      'Keep the bribed officials paid and quiet, and keep proof of every payment in case they turn.',
    constraint:'Too many people know about the payments.' },
  { position:  'Holds a place in a crew that has bought protection, but had no part in arranging it.',
    goal:      'Use the bought protection while it lasts, and have a way out when it ends.',
    constraint:'The crew may not let anyone live off the protection and keep clear of how it was bought.' }
);
reg('criminal','food_crisis',
  { position:  'Heads the crew that moves goods on the side, and the shortage pays well.',
    goal:      'Sell food on the side at hungry prices, without becoming the face of the shortage.',
    constraint:'If the crew profits too openly from the hunger, even bought officials will have to act.' },
  { position:  'Holds a place in a crew that is moving into the black-market food trade.',
    goal:      'Get a cut of the black-market food before the boss shuts everyone else out.',
    constraint:'The boss gives no share to anyone who brings nothing.' }
);
reg('criminal','economic_stress',
  { position:  'Heads the crew at a time when desperate people are easy to recruit.',
    goal:      'Sign up the desperate while they are cheap, and keep them once times get better.',
    constraint:'Many of the new people will leave when times get better.' },
  { position:  'Holds a place in a crew while money is short.',
    goal:      'Make themselves worth keeping, so the crew does not drop them when times get better.',
    constraint:'Hard times leave few chances to show what one is worth.' }
);
reg('criminal','contested',
  { position:  'Heads the crew while those who keep order are busy with the doubts about the seat.',
    goal:      'Move into new rackets while the seat is busy holding on to its own people.',
    constraint:'The seat may turn on the crew at any time to show that it can still keep order.' },
  { position:  'Holds a place in a crew that is pushing into new ground while the seat is in doubt.',
    goal:      'Grab their own share of the crew\'s new ground, so they keep it if the push fails.',
    constraint:'If the push fails, the new ground is the first the crew will give up.' }
);
reg('criminal','stable',
  { tags: CALM_ONLY, position:  'Heads the crew, which works only where those who keep order choose not to look.',
    goal:      'Keep the rackets small and steady, so that the law never takes an interest.',
    constraint:'A crew that is seldom caught makes some people curious.' },
  { tags: CALM_ONLY, position:  'Holds a place in a crew that must be careful about who is watching.',
    goal:      'Prove to the boss they can be trusted with more, without the law learning their name.',
    constraint:'Cannot show the boss much without being noticed by the law.' }
);

// ── magic ─────────────────────────────────────────────────────────────────────
// SW-6 second seat (B10(b)): the casters' seat-holders in plain words, the machinery struck; the goals untouched.
reg('magic',GOVERNANCE_FRACTURED,
  { position:  'Heads the casters, whose spells the failing seat now has to ask for.',
    goal:      'Make the seat pay for their spells with rights it cannot take back.',
    constraint:'Rights granted by a weak seat may not last.' },
  { position:  'Works spells under the senior casters while the seat fails.',
    goal:      'Work spells for anyone who pays, and be counted on no side.',
    constraint:'A caster who takes no side looks cold while others suffer.' }
);
reg('magic','corruption',
  { position:  'Heads the casters, who win favours from crooked officials with spells that hide things.',
    goal:      'Stop casting spells that hide the crooks\' dealings, while they still can.',
    constraint:'Those whose dealings they have hidden will not let them go.' },
  { position:  'Works spells under the senior casters, among officials who take bribes.',
    goal:      'Take the spellwork their seniors turn down, and ask no questions.',
    constraint:'The seniors usually have a reason for turning work down.' }
);
reg('magic','food_crisis',
  { position:  'Heads the casters at a time when any spell that grows or keeps food is worth a great deal.',
    goal:      'Save what food magic can save, in return for rights from the seat.',
    constraint:'People fed by spells once will expect it again.' },
  { position:  'Works spells that could help with the shortage, but cannot use them without the seniors\' leave.',
    goal:      'Offer their spells against the shortage without letting their seniors take the credit.',
    constraint:'The seniors decide which spells are used, and take the credit.' }
);
reg('magic','economic_stress',
  { position:  'Heads the casters, and sells fewer spells now that money is short.',
    goal:      'Stop offering spells that nobody pays for any more.',
    constraint:'Spells cast too often soon sell for less.' },
  { position:  'Works spells under the senior casters, and has fewer patrons than before.',
    goal:      'Offer plain spells that people need even when they buy little else.',
    constraint:'The plain spells that still sell bring in very little.' }
);
reg('magic','contested',
  { position:  'Heads the casters, and the seat keeps asking for their spells.',
    goal:      'Refuse the seat\'s calls on their spells, so no one can call them its tools.',
    constraint:'The seat will remember who refused it.' },
  { position:  'Works spells under the senior casters while many doubt the seat\'s right.',
    goal:      'Be useful to the seat without being seen as its creature, and promise nothing yet.',
    constraint:'Can do only small work for the seat before people say they have taken sides.' }
);
reg('magic','stable',
  { tags: CALM_ONLY, position:  'Heads the casters, whose spells are wanted here.',
    goal:      'Sell more spells to the seat, and to everyone else.',
    constraint:'The seat keeps making new rules for casters.' },
  { tags: CALM_ONLY, position:  'Works spells under the senior casters.',
    goal:      'Become the caster people ask for by name, whatever their seniors think of them.',
    constraint:'Others decide who may cast, however skilled the caster is.' }
);

// ── other (noble, etc.) ───────────────────────────────────────────────────────
// SW-6 second seat (B10(b)): the old families' seat-holders in plain words, the machinery struck; the goals untouched. The stable rows also serve the four conditions below, so they claim no calm of their own.
reg('other',GOVERNANCE_FRACTURED,
  { position:  'Heads an old family. Its name counts for more now that the seat is failing.',
    goal:      'Take back the old family rights that the seat stripped away.',
    constraint:'Everyone fears a grab at power now, and an old claim looks like one.' },
  { position:  'Belongs to a lesser family behind the leading one while the seat fails.',
    goal:      'Catch up with the greater family while the seat is too busy to stop them.',
    constraint:'If they get ahead now, people will say they used the seat\'s weakness.' }
);
reg('other','stable',
  { tags: CALM_ONLY, position:  'Heads an old family, whose old duties are passing to the seat\'s offices.',
    goal:      'Keep the family\'s name honoured at every feast while the new offices take its old work.',
    constraint:'Each year fewer people wait for the family\'s word.' },
  { tags: CALM_ONLY, position:  'Belongs to a lesser old family, behind the leading one.',
    goal:      'Marry, lend or befriend their way into the offices that now run things.',
    constraint:'The offices give the family a say only when it suits them.' }
);
// Fill remaining conditions for 'other' with stable variants
for (const cond of ['corruption','food_crisis','economic_stress','contested']) {
  if (!T[`other__${cond}__dominant`]) {
    T[`other__${cond}__dominant`]    = T[OTHER_STABLE_DOMINANT];
    T[`other__${cond}__subordinate`] = T['other__stable__subordinate'];
  }
}

// ── Score NPCs by power relevance ─────────────────────────────────────────────
// The people car (PEOPLE-2 CAST-DERIVED): the significant NPCs are the powers' own people, the
// heads first, then the inner circles, each by their first-rank power's figure — so the TOP_N who
// carry a structural template are the heads of the strongest powers, not whichever members of the
// strongest power the roster lists first (every member of a power shares its figure).
const STANDING_WEIGHT = Object.freeze({ [STANDING.head]: 1000, [STANDING.inner]: 500 });
function npcRelevanceScore(npc, powerFactions, standing) {
  const fac = powerFactions.find(f => f.faction === standing.power);
  let score = (STANDING_WEIGHT[standing.standing] || 0) + (fac?.power || 0);
  const role = String(cultureTrueFaceOfRole(npc) || '').toLowerCase(); // CULTURE-TRUE 127 (U3 (i), the thirteenth chair's 127-3): a face's printed words are its holder's FORM; a matcher reads the FACE KEY (cultureTrueFaceOfRole/cultureTrueFaceOfTitle, TAIL-TITLES K-C's law), today's answers kept
  if (role.includes('mayor') || role.includes('governor') || role.includes('elder')) score += 25;
  if (role.includes('captain') || role.includes('commander'))                        score += 15;
  if (role.includes('merchant') || role.includes('guild master'))                    score += 12;
  if (role.includes('priest') || role.includes('bishop'))                            score += 10;
  return score;
}

// ── THE SEAT-HOLDER (COHERENCE-POWERS-5, N1; REVIEW-POWERS-2 at e86d069be) ─────────────────────
// The owner: whoever leads the town is "elevated yet still tied to an institution". The person the seat's own home names
// (domain/dossier/seatHolder.js :: seatCandidatesOf, the first the Power tab's seat row prints; none while the seat stands
// empty, seatKeeper.js) reads the SEAT's row for the record's condition — the government × condition × dominant entry,
// "Holds the seat …" — whatever house they come from, and is always enriched (never left to the TOP_N cut). A dual-hat
// holder's house follows, second, in the words the seat row already prints for it (powerStrata.js's "X, the boat-headman
// and Elder"): "Still the boat-headman as well." It reads the card's own `title`. Draw-free.

/**
 * The card the seat's home names, among `npcs` (the cast being enriched); null where the seat stands empty or no one holds it.
 * @param {Array<Record<string, any>>} npcs @param {Record<string, any>} settlement
 * @returns {Record<string, any> | null}
 */
function seatHolderAmong(npcs, settlement) {
  if (isSeatVacant(settlement)) return null;
  return /** @type {Record<string, any> | undefined} */ (seatCandidatesOf({ ...settlement, npcs }).find((c) => !(/** @type {any} */ (c)).ousted)) || null;
}

/** The seat row's own fact, for the holder whose condition row the record's facts refuse. */
const HOLDS_THE_SEAT = 'Holds the seat.';
/** The seat rows' opening (government × condition × dominant): the holder's words, no one else's (N3). */
const HOLDS_A_SEAT = /^Holds the seat\b/;

// ── A HEAD'S SECURE HOLD READS ITS OWN STANDING (BAR5-POWERS, LAW 1c-npc; the audit's C35627: 41 towns of the 720, 15 of the
// fresh 300) ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
// The stable head rows are keyed on the town's calm and the house's rank; the same card prints the person's standing from
// `npc.influence` (`npcInteriorityRead.js` INFLUENCE_WORD: low → "Standing marginal"). A row that says the hold is secure
// and the say real is false beside "Standing marginal": for a head of low influence it takes its twin, which keeps the
// rank (the leading house, the casters' head) and claims no say. Draw-free; the slot never empties.
/** @type {Readonly<Record<string, string>>} */
const LOW_STANDING_TWIN = Object.freeze({
  'Heads the leading house in the trade, and has a real say here.':
    'Heads the leading house in the trade, though its word counts for little beyond the trade.',
  'Heads the casters, whose spells are wanted here.':
    'Heads the casters, whose spells are in demand but whose word counts for little beyond them.',
});
/** The card's position as its standing bears it. @param {Record<string, any>} npc @param {unknown} position */
const positionForStanding = (npc, position) => (npc?.influence === 'low' && typeof position === 'string' && LOW_STANDING_TWIN[position]) || position;

/** The holder's house, second: the dual-hat holder's house title, as the seat row prints it; '' for a one-hat holder. @param {Record<string, any>} npc */
function holderHouseLineOf(npc) {
  const title = String(npc?.title || '').trim();
  return cardOfficeOf(npc) && title ? `Still ${title} as well.` : '';
}

// ── A MINTED LORD PUSHES NO LINE OFF A CARD (COHERENCE-POWERS-6, item 3; REVIEW-POWERS-2 at 313c67e2b, section 6) ──────
// A lord minted for a claim or for a noble body (people/castPowers.js, data/stressPowerFaces.js :: CLAIMANT_FACE's row) is a
// card the cast gained after its people were dealt; counted in the cut it moved the cut, and a card that read its line lost
// it. The cut is taken over the cast less those lords (each card's place among the others); a lord keeps the lines it reads
// within the whole cast's cut, as before. Draw-free.
// ── THE PLACE IN THE ORDER, POOLED (PEOPLE-1 B1, 2026-11-20; the chair's ruling of 16:41 UTC on PROPOSAL-structuralPosition.md) ─
// A row's position was one line, so the calm rows printed alike in most towns of a size. The row's pool
// (`data/npcStructureVariants.js`, keyed by the `T` key) holds wordings read from what the record holds, after index 0, the
// row's own line (composed by `pooledLineOf` from the `T` row itself: PEOPLE-1 B1c); each is resolved against the record's facts (`filterDeclared`, the card as `ctx.npc`) and the card's wording is
// chosen among the admitted ones whose slots fill by `pickVariantMixed` (the chair's ruling of 17:18 UTC: the hash mixed
// before the modulo), keyed `<_seed>::npcStructure.<field>::<card id>`. No roll; a seedless call, or a card with no id,
// prints index 0. The ledger notes the chosen wording only (the quiet gate of `people/goals.js`): index 0 is already noted
// with its row.

/**
 * A list entry that is a service, a right, a trade or a work, not a good that goes out or is bought in ("Transit trade", "Ship
 * passage", "Ship construction", "Spellcasting (minor)"). Widened (PEOPLE-1 B1b, the integrator's 2026-11-20 unit) by the export
 * and import names their data homes can hand over (`supplyChainData.js` chain outputs and dependencies, `resourceData.js`
 * tradeGoods, `computeActiveChains.js`'s service export labels and import labels, `economicState.js`'s stage-5 labels): each
 * that names a service or a work. A contraband or forged good is refused too (a crime fact, the chair's (e)).
 * Spelled as two alternations tested together (PEOPLE-1 B1c, the integrator's word): the spellwork names in their own, so no
 * one alternation mixes them with any other name (the arcane-spelling census reads a line at a time); the same names refused.
 */
const NOT_A_GOOD_SPELLWORK = /\b(?:warding|divination|scrying|spellcasting|teleportation|enchantments?)\b/i;
const NOT_A_GOOD_WORK = /\b(?:trade|passage|rights?|services?|intelligence|maps|logistics|access|tolls?|labou?r|transport|hire|escort(?:ed)?|assay|resupply|handling|disputes|minting|killing|trials|tourism|revenue|servants|clearance|education|ferries|gambling|games|combat|storage|protection|hiring|hospitality|bypass|brokerage|lodging|messages|entertainment|identification|market|taxes|meals|care|training|treatment|relay|extraction|levy|exhibitions|music|song|news|information|performances|pilgrim(?:age)?|relief|proclamations|publishing|quarantine|keeping|research|safe houses|sanctuary|construction|stabling|control|surgery|maintenance|contraband|forged|fencing|stolen)\b/i;
/** The one predicate: a name either alternation refuses is not a good. */
const NOT_A_GOOD = Object.freeze({ test: (/** @type {string} */ name) => NOT_A_GOOD_SPELLWORK.test(name) || NOT_A_GOOD_WORK.test(name) });
/** @param {unknown} name @returns {string} the name filled as a `{resource}` (`people/goals.js :: resourceFill`), '' unless it names a good */
const goodOf = (name) => (typeof name === 'string' && !NOT_A_GOOD.test(name) ? resourceFill(name) : '');
/** The first good of the export list (a name, or a record's `name`). @param {unknown} list */
const firstExportOf = (list) => {
  for (const x of Array.isArray(list) ? list : []) {
    const good = goodOf(typeof x === 'string' ? x : /** @type {{ name?: unknown } | null} */ (x)?.name);
    if (good) return good;
  }
  return '';
};
/** The first good of the import list (its items are names). @param {unknown} list */
const firstImportOf = (list) => {
  for (const x of Array.isArray(list) ? list : []) {
    const good = goodOf(x);
    if (good) return good;
  }
  return '';
};

// PEOPLE-1 B1b (the chair's ruling of 16:51 UTC on PROPOSAL-activeConstraint.md, (c)): a `{house}` row names the kind of house
// it fits, and the card's own house fills it only where the house's own home reads it of that kind, never by its words here:
// 'people', a body of people under arms: the defence partition's force buckets (`institutions/defenseInstitutionBuckets.js`:
// a garrison, a watch, a militia, a hired company; never the walls); 'building', a house that stands in repair: a house the
// catalogue shelves as the faith's (`category`). A kind with no home ('family') fits no house.
/** @type {Readonly<Record<string, ReadonlyArray<string>>>} */
const FORCE_BUCKETS_OF = Object.freeze({ people: Object.freeze(['garrison', 'watch', 'militia', 'mercenary']), watch: Object.freeze(['watch']) });
/** The card's own house, as the live roster holds it. @param {Record<string, any>} npc @param {Record<string, any>} settlement */
const ownHouseRecordOf = (npc, settlement) => {
  const inst = npc?.institution;
  if (inst?.kind !== 'house' || typeof inst.key !== 'string') return null;
  return (/** @type {Array<Record<string, any>>} */ (liveInstitutions(/** @type {any} */ (settlement)) || [])).find((r) => r?.name === inst.key) || null;
};
/** Is the house in one of the force buckets of `kind`? @param {Record<string, any> | null} rec @param {string} kind */
const inForce = (rec, kind) => {
  if (!rec) return false;
  const b = /** @type {Record<string, Array<unknown>>} */ (/** @type {unknown} */ (partitionDefenseInstitutions(/** @type {never} */ ([rec]))));
  return (FORCE_BUCKETS_OF[kind] || []).some((k) => (b[k] || []).length > 0);
};
/** @type {Readonly<Record<string, (rec: Record<string, any> | null) => boolean>>} */
const HOUSE_KINDS_FIT = Object.freeze({
  people: (rec) => inForce(rec, 'people'),
  building: (rec) => !!rec && rec.category === 'Religious',
  family: () => false,
});

/**
 * PEOPLE-1 B1b (the chair's (b)): the constraint rows whose condition no atom states, each refused where the record says
 * otherwise. `<pool key>#<index>` → true where the row may print.
 * @type {Readonly<Record<string, (npc: Record<string, any>, settlement: Record<string, any>) => boolean>>}
 */
const CONSTRAINT_ROW_GATES = Object.freeze({
  // the holder must deal with the guild: never where the trade's own power holds the seat (the governing power's own
  // category is the trade's: a guild that governs is one)
  'government__stable__dominant#2': (_npc, settlement) => !(settlement?.powerStructure?.factions || []).some((/** @type {any} */ f) => f?.isGoverning && (f?.category === 'economy' || f?.category === 'crafts')),
  // the armed head shares the coin with the paid watch: never where its own house IS the watch (the defence partition's)
  'military__stable__dominant#9': (npc, settlement) => !inForce(ownHouseRecordOf(npc, settlement), 'watch'),
});

/**
 * The card's line among its row's pooled wordings; the row's own line where the row has no pool, the call no seed or the
 * card no id, or nothing else is admitted. ONE HOME FOR EVERY INDEX 0 (PEOPLE-1 B1c, the chair's ruling of 20:30 UTC): the
 * data pool holds the siblings only, and the pool resolved here is [the `T` row's own line, ...the data pool], for every key.
 * @param {Readonly<Record<string, ReadonlyArray<Readonly<{ text: string, needs: ReadonlyArray<string>, excludes: ReadonlyArray<string>, house?: string }>>>>} pools
 * @param {string} field the record field (`structuralPosition`) @param {string} looked the `T` key
 * @param {string | Readonly<{ text: string }>} line the `T` row's own line, as the row declares it (index 0)
 * @param {Record<string, any>} npc @param {Record<string, any>} settlement @param {ReturnType<typeof factsOf>} facts
 * @param {Readonly<Record<string, (npc: Record<string, any>, settlement: Record<string, any>) => boolean>>} [gates] rows the record refuses
 * @param {Set<string>} [said] the lines of this field the cards before have: one of them is taken only where every other is
 * @returns {string}
 */
function pooledLineOf(pools, field, looked, line, npc, settlement, facts, gates = {}, said = new Set()) {
  const canonical = /** @type {string} */ (lineText(line));
  const seed = settlement?._seed;
  if (!pools[POSITION_POOL_OF[looked] || looked] || !seed || npc?.id == null || npc.id === '') return canonical;
  const { candidates, notes, slotsOf } = pooledRowsOf(pools, looked, line, npc, settlement, facts, gates);
  if (candidates.length < 2) return canonical;
  /** @typedef {{ row: Readonly<{ text: string, house?: string }>, at: number }} Chosen */
  const drawn = /** @type {Chosen} */ (pickVariantMixed(candidates, `${seed}::npcStructure.${field}::${npc.id}`));
  const textOf = (/** @type {Chosen} */ c) => (c.at === 0 ? canonical : String(fillLine(c.row.text, slotsOf(c.row))));
  const from = candidates.indexOf(drawn);
  const chosen = /** @type {Chosen} */ (candidates.map((_, k) => candidates[(from + k) % candidates.length]).find((c) => !said.has(textOf(/** @type {Chosen} */ (c)))) ?? drawn);
  said.add(textOf(chosen));
  if (chosen.at === 0) return canonical;
  for (const n of notes) if (n.lineId === chosen.at) notePresumption(/** @type {any} */ (n));
  return textOf(chosen);
}

/**
 * The rows the card's line is chosen among: the `T` row's own line first, then each pooled row the record admits and whose slots fill.
 * @param {Parameters<typeof pooledLineOf>[0]} pools @param {string} looked @param {Parameters<typeof pooledLineOf>[3]} line
 * @param {Record<string, any>} npc @param {Record<string, any>} settlement @param {ReturnType<typeof factsOf>} facts @param {Parameters<typeof pooledLineOf>[7]} [gates]
 */
function pooledRowsOf(pools, looked, line, npc, settlement, facts, gates = {}) {
  const poolKey = POSITION_POOL_OF[looked] || looked;
  const siblings = pools[poolKey] || [];
  /** @type {ReadonlyArray<any>} */ const pool = [line, ...siblings];
  /** @type {Array<Record<string, any>>} */ const notes = [];
  const { result: admitted } = withPresumptionLedger(() => filterDeclared(pool, { facts, ctx: { npc }, poolId: `NPC_STRUCTURE.${looked}`, surface: 'npcs', drawKind: 'H' }), /** @type {any} */ (notes));
  const inst = npc?.institution;
  // a house of a hideable kind (criminal, clandestine: stamped `veiled` at birth) is never named (the chair's 17:13 UTC (e))
  const house = inst?.kind === 'house' && inst.veiled === false ? houseFill(inst.key) : '';
  const goods = { export: firstExportOf(facts.exports), import: firstImportOf(facts.imports) };
  /** the slots a row fills: its own house only where the house is of the row's kind (B1b (c)) @param {{ house?: string }} row */
  const rec = house ? ownHouseRecordOf(npc, settlement) : null;
  const slotsOf = (row) => ({ ...goods, house: house && (!row.house || HOUSE_KINDS_FIT[row.house]?.(rec)) ? house : '' });
  /** @type {Array<{ row: Readonly<{ text: string, house?: string }>, at: number }>} */ const candidates = [{ row: pool[0], at: 0 }];
  for (const row of admitted) {
    const at = pool.indexOf(row);
    const gate = gates[`${poolKey}#${at}`];
    if (at > 0 && (!gate || gate(npc, settlement)) && fillLine(row.text, slotsOf(row)) !== null) candidates.push({ row, at });
  }
  return { candidates, notes, slotsOf };
}

/** @param {Record<string, any>} npc */
const isMintedLord = (npc) => npc?.institution?.kind === 'power' && (npc?.institution?.title ?? npc?.title) === CLAIMANT_FACE.title; // TAIL-TITLES K-C: the face, not the holder's form
/** The enrichment cut over a cast of `n`. @param {number} n */
const cutOf = (n) => Math.min(5, Math.max(2, Math.floor(n * 0.45)));

/**
 * THE POST A CARD STANDS IN, as its lines are read: its kind (`cat`), the `T` key looked up and that row as the record admits it (`tmpl`,
 * null where the facts refuse it); null where the card takes no row. The enrichment and the page's list of limits (`constraintLinesOf`)
 * read the one rule here.
 * @param {Record<string, any>} npc @param {ReturnType<typeof structuralStandingOf>} standing @param {boolean} isHolder @param {string} condition
 * @param {Record<string, any>} settlement @param {() => ReturnType<typeof factsOf>} factsNow
 */
function postRowOf(npc, standing, isHolder, condition, settlement, factsNow) {
  const powerFactions = settlement.powerStructure?.factions || [];
  const cat  = isHolder ? 'government' : npc.category || 'other';
  // POWERS-9: a row that speaks of the card's own body is not the card's where its first-rank power is another kind
  if (!isHolder && !inItsBody(cat, standing, powerFactions)) return null;
  if (!isHolder && raisedByCrisis(standing.power)) return null; // R123: the one who speaks for a power a crisis raised heads no house of the trade
  // COHERENCE-POWERS-7 (the chair's R1): the trade's and the old families' subordinate rows say the card stands "behind the
  // leading one" of its kind; the head of the strongest power of its own kind is that leading one, whatever its weight
  // beside the ruler, and reads its kind's head row ("Heads the leading house in the trade", "Heads an old family")
  const rank = isHolder ? 'dominant' : headsItsKind(standing, powerFactions, HOUSE_KINDS[cat] || UNDER_KINDS[cat]) ? 'dominant' : getRank(standing, powerFactions, ownWeightOf(settlement.powerStructure));
  // COHERENCE-POWERS-8: a card that heads its power is never "under" its own body's leaders; a lesser body's head takes no row
  if (!isHolder && UNDER_KINDS[cat] && standing.standing === STANDING.head && rank === 'subordinate') return null;
  if (!isHolder && rank === 'subordinate' && noHouseOfItsKind(cat, powerFactions)) return null; // TAIL-TIES-3 (T11)
  const key  = `${cat}__${condition}__${rank}`;
  const looked = T[key] ? key : T[`${cat}__stable__${rank}`] ? `${cat}__stable__${rank}` : OTHER_STABLE_DOMINANT;
  // ⭐ CENSUS-1d unit 2 (the chair's R-A ruling of 2026-11-05 02:30; Appendix B item 3, kind T):
  // the registry entry is resolved through `resolveDeclared` against the record's `factsOf`
  // (CENSUS-4b's `tags`: the stable entries are CALM_ONLY, `no crisis`). A refused entry is
  // not applied: the NPC keeps its own role goal and carries no structural position that claims
  // a calm the record denies (4b's measurement: the slot never empties, so no twin is owed).
  const tmpl = T[looked]
    ? resolveDeclared(T[looked], { facts: factsNow(), tagged: true, poolId: `NPC_STRUCTURE.${looked}`, surface: 'npcs' }).line
    : null;
  return { cat, looked, tmpl };
}

// ── Main export ────────────────────────────────────────────────────────────────
export { NOT_A_GOOD }; // after the census extractor's slice (`census4-extract-pools.mjs` evaluates the file up to the line above)
export function enrichNPCsWithStructure(npcs, settlement) {
  if (!npcs?.length) return npcs;

  const powerFactions   = settlement.powerStructure?.factions || [];
  const condition       = getPrimaryCondition(settlement);
  const TOP_N           = cutOf(npcs.length);
  const TOP_N_UNMINTED  = cutOf(npcs.filter((n) => !isMintedLord(n)).length); // item 3: the cut among the cards the cast was dealt
  /** @type {ReturnType<typeof factsOf> | null} */
  let facts = null;

  const powerOrder      = powerOrderOf(settlement);
  // the card's standing in its first-rank power (the people car): every card carries it
  const scored = npcs.map(n => {
    const standing = structuralStandingOf(n, powerOrder);
    return { npc: n, standing, score: npcRelevanceScore(n, powerFactions, standing) };
  }).sort((a,b) => b.score - a.score);
  // REVIEW-INTAKE-4: the roster's goals as they stand (in scored order). A template goal another
  // figure already carries is refused and the figure keeps its own goal; its structural position
  // and constraint are still its situation's. Draw-free.
  const goalsNow = scored.map(({ npc }) => npc?.goal?.short);
  const holder = seatHolderAmong(npcs, settlement); // COHERENCE-POWERS-5 (N1): the seat's row is the holder's, office first

  const said = { position: new Set(), constraint: new Set() }; // a line of either field stands on two cards only where every other true one is used
  let unminted = 0; // item 3: each card's place among the cards the cast was dealt
  return scored.map(({ npc, standing }, idx) => {
    const isHolder = npc === holder;
    const within = isMintedLord(npc) ? idx < TOP_N : unminted++ < TOP_N_UNMINTED;
    if (!within && !isHolder) return { ...npc, structuralRank: standing.standing };

    const post = postRowOf(npc, standing, isHolder, condition, settlement, () => (facts ??= factsOf(settlement)));
    if (!post) return { ...npc, structuralRank: standing.standing };
    const { cat, looked, tmpl } = post;

    // COHERENCE-POWERS-5 (N1): where the record's facts refuse the seat's calm row (a crisis the condition does not name),
    // the holder still holds the seat on the card — the bare fact the seat row prints, the house second; no constraint
    // and no goal are claimed for it (the refusal's rule for every other card)
    if (!tmpl && isHolder) {
      return { ...npc, structuralPosition: [HOLDS_THE_SEAT, holderHouseLineOf(npc)].filter(Boolean).join(' '), settlementCondition: condition, structuralRank: standing.standing };
    }
    if (!tmpl) return { ...npc, structuralRank: standing.standing };
    // COHERENCE-POWERS-5 (N3): "Holds the seat …" is the holder's alone — any other card whose key reaches a seat row (the
    // occupier's governor, a fractured realm's bloc speaker, the keeper of an empty seat) takes no structural line, the
    // refusal's rule: it keeps its own goal and claims no position
    if (!isHolder && HOLDS_A_SEAT.test(String(lineText(tmpl.position) ?? ''))) return { ...npc, structuralRank: standing.standing };

    // activeGoal replaces goal.short on enriched NPCs so the DM sees one coherent goal.
    // The settlement-derived goal is more specific than the generic role goal.
    const held = heldByOthers(goalsNow, idx).has(String(lineText(tmpl.goal) ?? '').trim()); // REVIEW-INTAKE-4 + MERGE-R2: the held test reads the text the record stores
    const updatedGoal = held
      ? npc.goal
      : npc.goal
        ? { ...npc.goal, short: lineText(tmpl.goal) }
        : { short: lineText(tmpl.goal), long: lineText(tmpl.goal) }; // CENSUS-1e: a field may become `{ text, … }` (R-C); the record stores the text
    goalsNow[idx] = updatedGoal?.short;
    const position = pooledLineOf(POSITION_VARIANTS, 'structuralPosition', looked, tmpl.position, npc, settlement, /** @type {ReturnType<typeof factsOf>} */ (facts), {}, said.position); // PEOPLE-1 B1: the row's pool; index 0 is the row's own line

    return {
      ...npc,
      goal:               updatedGoal,
      structuralPosition: isHolder && holderHouseLineOf(npc) ? `${position} ${holderHouseLineOf(npc)}` : positionForStanding(npc, position), // BAR5-POWERS (1c-npc): the low-standing twin maps index 0 alone
      // PEOPLE-1 B1b: the row's constraint pool, keyed apart from the position; the old families' wordings only on a card whose
      // category IS `other` (the chair's (d)): a card that falls to that row keeps index 0
      activeConstraint:   looked === OTHER_STABLE_DOMINANT && cat !== 'other' ? lineText(tmpl.constraint) : pooledLineOf(CONSTRAINT_VARIANTS, 'activeConstraint', looked, tmpl.constraint, npc, settlement, /** @type {ReturnType<typeof factsOf>} */ (facts), CONSTRAINT_ROW_GATES, said.constraint),
      settlementCondition: condition,
      structuralRank:     standing.standing,
    };
  });
}

/**
 * THE LIMITS OF A CARD'S POST THAT MAY STAND (REMOVING 1, (z); the page of one person): every wording the birth would choose the card's
 * `activeConstraint` among in the town as it stands, filled as it fills them, the row's own line first. Nothing is drawn. None where the
 * card takes no row, or the record's facts refuse it.
 * @param {Record<string, any>} npc a card of the roster @param {Record<string, any>} settlement @returns {string[]}
 */
export function constraintLinesOf(npc, settlement) {
  const isHolder = npc === seatHolderAmong(settlement.npcs || [], settlement);
  const facts = factsOf(settlement);
  const post = postRowOf(npc, structuralStandingOf(npc, powerOrderOf(settlement)), isHolder, getPrimaryCondition(settlement), settlement, () => facts);
  if (!post?.tmpl || (!isHolder && HOLDS_A_SEAT.test(String(lineText(post.tmpl.position) ?? '')))) return [];
  const own = String(lineText(post.tmpl.constraint) ?? '');
  if (post.looked === OTHER_STABLE_DOMINANT && post.cat !== 'other') return own ? [own] : [];
  const { candidates, slotsOf } = pooledRowsOf(CONSTRAINT_VARIANTS, post.looked, post.tmpl.constraint, npc, settlement, facts, CONSTRAINT_ROW_GATES);
  return limitsThatHold([...new Set(candidates.map(({ row, at }) => (at === 0 ? own : String(fillLine(row.text, slotsOf(row)) ?? ''))).filter(Boolean))].map((line) => lineOfTheForce(line, settlement)), npc, settlement); // ROUND 2, force (8): by who bears the arms
}

/** The pooled wordings that hold a condition and name no thing of the town, by their text. */
const CONDITIONED = new Map(Object.values(CONSTRAINT_VARIANTS).flat().filter((row) => !row.text.includes('{') && (row.needs.length || row.excludes.length)).map((row) => [row.text, row]));

/**
 * A CARD'S LIMIT ON THE FINISHED RECORD: the cast's lines are chosen before the last moves of the powers' shares, so a wording that
 * says how the seat stands beside the others ("the seat leads, but not alone") is asked again there; one the record now refuses gives
 * way to its row's own line. In place; draw-free; where nothing is refused, nothing is written.
 * @param {any} settlement
 */
export function settleConstraintsToRecord(settlement) {
  const cards = /** @type {any[]} */ (settlement?.npcs || []);
  if (!cards.some((c) => CONDITIONED.has(c?.activeConstraint))) return;
  const facts = factsOf(settlement);
  const refused = cards.filter((c) => { const row = CONDITIONED.get(c?.activeConstraint); return row && !declarationAdmits(declarationOf(row), facts, { ctx: { npc: c } }).admitted; });
  if (!refused.length) return;
  settlement.npcs = cards.map((c) => { const [own] = refused.includes(c) ? constraintLinesOf(c, settlement) : []; return own ? { ...c, activeConstraint: own } : c; });
}

/**
 * EVERY CARD'S PLACE ON THE FINISHED RECORD (SLIPS POWER), and with it the limit and the want of the same row: as `people/cardPlaceShown.js` reads it beside the last shares, the last
 * ties and the ruler's place. In place; draw-free; where no line is denied, nothing is written.
 * @param {any} settlement
 */
export function settleCardPlacesToRecord(settlement) {
  const cards = /** @type {any[]} */ (settlement?.npcs || []);
  const placed = cards.map((c) => {
    if (!c?.structuralPosition) return c;
    const { place, limit, want } = cardRowShown(c, settlement);
    if (place === c.structuralPosition && limit === c.activeConstraint && want === c.goal?.short) return c;
    const goal = want === c.goal?.short ? c.goal : { ...c.goal, short: want, ...(c.goal?.long === c.goal?.short ? { long: want } : {}) };
    return { ...c, structuralPosition: place, ...(limit === c.activeConstraint ? {} : { activeConstraint: limit }), ...(goal === c.goal ? {} : { goal }) };
  });
  if (placed.some((c, i) => c !== cards[i])) settlement.npcs = placed;
}

/**
 * THE POST OF A CARD TODAY, AND ITS LINES (round 2, class 1): what the enrichment above reads for one card alone, on the record as it stands. A card
 * is asked for its lines again after a change by the door (townEdit/linesToday.js), and at a birth's end (`settleCardLinesToRecord`). No draw.
 * @param {Record<string, any>} npc a card of the roster @param {Record<string, any>} settlement @param {ReturnType<typeof factsOf>} facts
 */
function postToday(npc, settlement, facts) {
  const isHolder = npc === seatHolderAmong(settlement.npcs || [], settlement);
  const condition = getPrimaryCondition(settlement);
  const post = postRowOf(npc, structuralStandingOf(npc, powerOrderOf(settlement)), isHolder, condition, settlement, () => facts);
  // the line as the card prints it: the holder's house after it, and the twin of one whose word counts for little
  const said = (/** @type {string} */ line) => (isHolder && holderHouseLineOf(npc) ? `${line} ${holderHouseLineOf(npc)}` : String(positionForStanding(npc, line)));
  const own = post?.tmpl ? String(lineText(post.tmpl.position) ?? '') : '';
  const none = !post || (!post.tmpl && !isHolder) || (!isHolder && HOLDS_A_SEAT.test(own));
  return { isHolder, condition, post: none ? null : post, said, own };
}

/** Every line a list has, or had, for a card's place and for its limit, each as a pattern of the sentence it makes. @type {{ position: RegExp[], constraint: RegExp[] } | null} */
let ALL_CARD_LINES = null;
/**
 * WHETHER A LINE IS ONE OF THE LISTS', today's or an older one (round 2, class 1): a place or a limit that stands in none is its maker's own words, on a
 * settlement saved before the card kept a mark of them. @param {'position' | 'constraint'} field @param {string} line @returns {boolean}
 */
export function isListedCardLine(field, line) {
  if (!ALL_CARD_LINES) {
    const pattern = (/** @type {string} */ text) => new RegExp(`^${text.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{\w+\}/g, '.+')}(?: Still .+ as well\\.)?$`);
    const both = [...LINES_SAID_ANEW.flat(), ...PAID_AND_VOLUNTEERS.flat(), ...Object.entries(LINES_SAID_BEFORE.withoutAGuild).flat(), 'Must keep {force} fed and paid on what the seat allows.', 'Must keep {force} fed and armed on what the seat allows.'];
    const rows = (/** @type {'position' | 'constraint'} */ key) => Object.values(T).map((row) => String(lineText(/** @type {any} */ (row)[key]) ?? '')).filter(Boolean);
    const pooled = (/** @type {Readonly<Record<string, ReadonlyArray<{ text: string }>>>} */ pools) => Object.values(pools).flat().map((row) => row.text);
    ALL_CARD_LINES = {
      position: [...rows('position'), ...pooled(POSITION_VARIANTS), ...Object.entries(LOW_STANDING_TWIN).flat(), HOLDS_THE_SEAT, ...OTHER_PLACE_LINES, ...both].map(pattern),
      constraint: [...rows('constraint'), ...pooled(CONSTRAINT_VARIANTS), ...LIMITS_OF_THE_FIRST, ...both].map(pattern),
    };
  }
  return ALL_CARD_LINES[field].some((re) => re.test(line));
}

/** Whether this card is the one who holds the seat. @param {Record<string, any>} npc @param {Record<string, any>} settlement */
export const holdsTheSeatNow = (npc, settlement) => npc === seatHolderAmong(settlement.npcs || [], settlement);

/**
 * Every wording the record of today gives a card for its place in the order and for its limit; null where its post has no row.
 * @param {Record<string, any>} npc a card of the roster @param {Record<string, any>} settlement @param {ReturnType<typeof factsOf>} [facts]
 * @returns {{ positions: string[], constraints: string[] } | null}
 */
export function cardLinesOf(npc, settlement, facts = factsOf(settlement)) {
  const { post, said, own } = postToday(npc, settlement, facts);
  if (!post) return null;
  if (!post.tmpl) return { positions: [said(HOLDS_THE_SEAT)], constraints: [] };
  const { candidates, slotsOf } = pooledRowsOf(POSITION_VARIANTS, post.looked, post.tmpl.position, npc, settlement, facts);
  const positions = candidates.map(({ row, at }) => said(at === 0 ? own : String(fillLine(row.text, slotsOf(row)) ?? '')));
  return { positions: withoutAGuildToo(positions), constraints: withoutAGuildToo(constraintLinesOf(npc, settlement)) };
}

/** The lines, and beside a line that names a guild the one a place without a guild says instead (people/linesThatFit.js). @param {string[]} lines */
const withoutAGuildToo = (lines) => [...new Set(lines.flatMap((line) => [line, LINES_SAID_BEFORE.withoutAGuild[line]].filter(Boolean)))];

/**
 * The lines dealt to one card anew, as the enrichment would deal them to it today; an empty record where its post has no row.
 * @param {Record<string, any>} npc a card of the roster @param {Record<string, any>} settlement @param {ReturnType<typeof factsOf>} facts
 * @param {{ position: Set<string>, constraint: Set<string> }} said the lines the other cards have @returns {Record<string, any>}
 */
export function cardLinesDealt(npc, settlement, facts, said) {
  const { post, condition, said: asSaid } = postToday(npc, settlement, facts);
  if (!post) return {};
  if (!post.tmpl) return { structuralPosition: asSaid(HOLDS_THE_SEAT), settlementCondition: condition };
  return {
    structuralPosition: asSaid(pooledLineOf(POSITION_VARIANTS, 'structuralPosition', post.looked, post.tmpl.position, npc, settlement, facts, {}, said.position)),
    activeConstraint: post.looked === OTHER_STABLE_DOMINANT && post.cat !== 'other' ? lineText(post.tmpl.constraint)
      : pooledLineOf(CONSTRAINT_VARIANTS, 'activeConstraint', post.looked, post.tmpl.constraint, npc, settlement, facts, CONSTRAINT_ROW_GATES, said.constraint),
    settlementCondition: condition,
  };
}

/**
 * A BIRTH'S LINES ON ITS FINISHED RECORD (round 2, class 1): the place and the limit are dealt before the last moves of the shares and of the ruler's
 * place, so a line may speak of a calm seat that the record then calls contested. One the finished record does not give is dealt again as it
 * would be today. In place; no draw; where nothing is refused, nothing is written.
 * @param {any} settlement
 */
export function settleCardLinesToRecord(settlement) {
  const cards = /** @type {any[]} */ (settlement?.npcs || []);
  const facts = factsOf(settlement);
  const refused = cards.filter((c) => {
    if (!c?.structuralPosition) return false;
    const lines = cardLinesOf(c, settlement, facts);
    return !lines || !lines.positions.includes(c.structuralPosition) || (!!c.activeConstraint && !lines.constraints.includes(c.activeConstraint));
  });
  if (!refused.length) return;
  const stay = cards.filter((c) => !refused.includes(c));
  const said = { position: new Set(stay.map((c) => c.structuralPosition).filter(Boolean)), constraint: new Set(stay.map((c) => c.activeConstraint).filter(Boolean)) };
  settlement.npcs = cards.map((c) => {
    if (!refused.includes(c)) return c;
    const { structuralPosition: _place, activeConstraint: _limit, settlementCondition: _condition, ...card } = c;
    return { ...card, ...cardLinesDealt(c, settlement, facts, said) };
  });
}
