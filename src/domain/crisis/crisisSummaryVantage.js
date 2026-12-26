/**
 * domain/crisis/crisisSummaryVantage.js — THE CRISIS SUMMARY BY SURFACE, FOUR VANTAGES PER SURFACE
 * (W4 PEOPLE, second seat, 2026-11-07; STYLE-RULINGS §1(c), WAVE-RULINGS item 2; SW-5
 * CRISIS-VANTAGES, 2026-11-09, STYLE-RULINGS-2 A4; the owner's style law, WIRING-RULINGS §5-§8).
 *
 * THE DEFECT IT ENDED FIRST. A crisis's summary (`stress[].summary`, written once by
 * `stressNarrative.js :: renderStressSummary`) printed word for word on every surface that names
 * the crisis: four times in one PDF (the cover, the Overview, the crisis page, Defence), twice in
 * the Foundry journal and once more on the Defence tab — STYLE-AUDIT §2a #29, "duplicate-surface".
 * ONE surface keeps the full text: the crisis section (the Crisis tab, the PDF's crisis page, the
 * Foundry crisis page), which reads `entry.summary` untouched. Every other surface prints a
 * vantage of the same circumstance from this table.
 *
 * THE DEFECT IT ENDS NOW (the §8 floor). The first cut held ONE line per surface, so every town
 * under the same crisis printed the same cover, Overview, Defence and Tonight frame. Each surface
 * now holds a POOL of four lines, each from a different vantage of §8's vocabulary (the traveller,
 * the official, the local, the newcomer, the trade, the watch). The pools are laid out as a Latin
 * square (SURFACE_VANTAGE_COLUMNS): one seed-chosen column gives every surface of one town a
 * DIFFERENT vantage, so the four surfaces never print one line twice (#29 stays cured by
 * construction), and column 0 is #29's own assignment (cover = traveller, Overview = local,
 * Defence = watch, Tonight = official). The seed is the town's name and the crisis kind
 * (`kernel/proseHash.js :: fnv1a32`, zero draws): one town prints the same lines forever, a sibling
 * town under the same crisis prints another column.
 *
 * Variants differ in vantage, never in fact: every line states only what its crisis kind (and,
 * for a migration, its declared direction) guarantees — the facts the stored summary and the
 * kind's own catalogue text (`data/stressTypes.js`) presume. No line names a garrison, soldiers,
 * walls or a hospital (those are facts of their own), no figure, no tier noun, and a war line holds
 * for a town that profits from the war and one that pays for it (the summary's roll is not kept).
 * Nor a body that keeps order or keeps the place safe (only an occupation's occupiers are the kind's own force), a merchant
 * (the market's fact) or a street (a thorp has none): the call sites pass the entry and the name
 * and no roster, so a line says "those who answer for", "those who sell", "out of doors" (R3-CODE-C-5).
 *
 * A kind this table does not know (an authored custom crisis) keeps its stored summary on every
 * surface: a line written for another crisis is worse than a repeat.
 *
 * Pure; no randomness, no clock. Every line is FOR THE OWNER'S VETO
 * (docs/chair/2026-11-09/STYLE-2-CRISIS-VANTAGES-2026-11-09.md).
 */
import { migrationDirectionOf } from './migrationDirection.js';
import { fnv1a32 } from '../../kernel/proseHash.js';
import { atomHolds } from '../facts/factVocabulary.js';
import { lineText } from '../facts/drawDeclared.js';

/**
 * The Latin square: surface → the vantage it prints in column k (k = 0..3). Every column holds
 * four different vantages, every surface's pool four different vantages; column 0 is #29's.
 */
export const SURFACE_VANTAGE_COLUMNS = Object.freeze({
  cover: Object.freeze(['traveller', 'newcomer', 'trade', 'watch']),
  overview: Object.freeze(['local', 'trade', 'official', 'newcomer']),
  defence: Object.freeze(['watch', 'official', 'local', 'traveller']),
  tonight: Object.freeze(['official', 'watch', 'newcomer', 'trade']),
});

/** How many columns the square has (each surface pool's size). */
export const SUMMARY_COLUMNS = SURFACE_VANTAGE_COLUMNS.cover.length;

/** @typedef {Readonly<Record<string, string>>} VantagePool one surface's lines, keyed by vantage */
/** @typedef {Readonly<Record<'cover'|'overview'|'defence'|'tonight', VantagePool>>} SurfacePools */

/** @param {Record<string, Record<string, string>>} t @returns {SurfacePools} */
const pools = (t) => /** @type {SurfacePools} */ (Object.freeze(Object.fromEntries(Object.entries(t).map(([k, v]) => [k, Object.freeze(v)]))));

/**
 * crisis kind → surface → vantage → line (`{name}` = the settlement's name). `mass_migration` is
 * keyed by its declared direction first (WAVE-RULINGS item 8: both sets written, never one for both).
 * @type {Readonly<Record<string, SurfacePools | Readonly<Record<'arrivals' | 'departures', SurfacePools>>>>}
 */
export const CRISIS_SUMMARY_POOLS = Object.freeze({
  under_siege: pools({
    cover: {
      traveller: 'The roads into {name} end at the besiegers\' lines, and nothing goes in or out openly without their leave.',
      newcomer: 'Whoever was visiting {name} when the besiegers closed the roads is stuck there now and has to be fed.',
      trade: 'No cart has come into {name} since the besiegers cut the roads, and nothing has gone out.',
      watch: 'From {name} you can see the besiegers\' fires on every road, and the lookouts count them each night.',
    },
    overview: {
      local: '{name} is cut off. Food comes from what is already inside, and people ration it a little tighter every day.',
      trade: 'Nothing comes into {name} or leaves it openly; the fields go untended, and people make do with what they have left.',
      official: '{name}\'s leaders are counting what is left in the stores and deciding who gets how much.',
      newcomer: 'Visitors trapped in {name} by the siege are on the same short rations as everyone else.',
    },
    defence: {
      watch: '{name} is surrounded. Everyone who can keep a lookout is keeping one, and nobody sleeps through the night.',
      official: '{name}\'s leaders have to decide whether to hold out or ask for terms.',
      local: 'Every able body in {name} takes a turn at the lookout, and families sleep in their clothes.',
      traveller: 'To reach {name} you would have to cross the besiegers\' lines first, and they let nobody through.',
    },
    tonight: {
      official: '{name} is under siege and its supply roads are cut; every order its leaders give is about lasting another week.',
      watch: 'The besiegers around {name} have not moved, and the lookouts wait for the night they do.',
      newcomer: 'Anyone new inside {name} has to be fed, and may be a spy for the besiegers.',
      trade: 'With the roads cut, {name} lives on what it has stored, and whoever holds food can name their price.',
    },
  }),
  famine: pools({
    cover: {
      traveller: 'Hungry children stand at the doors in {name}, and there are long queues wherever food is handed out.',
      newcomer: 'Arriving in {name}, you are asked first whether you carry food, and only then what you want.',
      trade: 'In {name} food costs more every week, and people spend every coin they have on it.',
      watch: 'In {name} whatever food is put by is watched day and night, and nobody carrying a sack goes unquestioned.', // TAIL-CRISIS batch 5 (X9 13667): no stores or guards presumed
    },
    overview: {
      local: 'Every family in {name} is eating less than it did, and those with stores put by are not sharing.',
      trade: 'Nobody in {name} earns a normal living while the famine lasts; what money there is goes on food, and whoever sells grain names the price.',
      official: 'The harvest in {name} has failed, and its leaders are rationing what is left while they decide whom to feed first.',
      newcomer: 'Nobody in {name} has food to spare for a newcomer, and there is no work going.',
    },
    defence: {
      watch: 'Quarrels over food in {name} turn ugly fast, and everyone keeps watch on everyone else.', // the food in store is the Food endurance line's to say
      official: '{name}\'s leaders spend their days settling quarrels over food, more of them every week.', // R3-CODE-C-3 #ww-15: no force is the kind's to promise
      local: 'Food is what gets stolen in {name} now, and neighbours who once shared bar their doors.',
      traveller: 'On the road into {name}, hungry people watch anyone who carries a sack or drives a cart.',
    },
    tonight: {
      official: '{name} has lost a second harvest. Its leaders have begun rationing, while the families who can afford it hoard what they have.',
      watch: 'The people who watch over what food is left in {name} are as hungry as everyone else.', // R3-CODE-C-3 #pf-85: watched, by whoever keeps it
      newcomer: 'Anyone who comes to {name} with food to sell is welcome.',
      trade: 'In {name} whoever holds grain decides who eats.',
    },
  }),
  occupied: pools({
    cover: {
      traveller: 'Foreign officials run {name} now; the locals answer their questions politely and say as little as they can.',
      newcomer: 'No local in {name} says a word to a newcomer until the occupiers\' officials have questioned them.',
      trade: 'Everything sold in {name} pays the occupiers their due first, and those who sell keep their prices and their opinions to themselves.', // R3-CODE-C-5: no merchant
      watch: 'At every road into {name}, the occupiers\' officials note who comes and goes.',
    },
    overview: {
      local: 'In {name} people answer to foreign officials now, and mind what they say out of doors.', // R3-CODE-C-5: no street
      trade: 'The occupiers take {name}\'s revenue, and the local offices work only under their eye.',
      official: '{name}\'s own leaders keep their titles, but every decision they make goes to the occupiers for approval.',
      newcomer: 'A newcomer in {name} is taken for the occupiers\' informer until they prove otherwise.',
    },
    defence: {
      watch: 'The occupiers watch {name} closely, and the resistance takes care not to be caught.',
      official: 'Keeping order in {name} is the occupiers\' business now, and the locals are not trusted to help.',
      local: 'A careless word to the wrong neighbour in {name} can bring the occupiers to the door.',
      traveller: 'Travellers through {name} are stopped and asked their business by officials who are not from here.',
    },
    tonight: {
      official: '{name} is governed by an outside power, and its own leaders do as they are told.',
      watch: 'The occupiers are searching {name} for the resistance, which is waiting for its chance.',
      newcomer: 'The resistance in {name} needs people the occupiers do not know by sight.',
      trade: 'The occupiers take what {name} earns, and the people who used to share in it no longer do.',
    },
  }),
  politically_fractured: pools({
    cover: {
      traveller: 'Each part of {name} answers to a different power, and no one is in charge of the whole.',
      newcomer: 'Stay in {name} long enough and someone will ask whose side you are on.',
      trade: 'To do business in {name} you deal with whichever power holds the ground you stand on.',
      watch: 'The rival powers in {name} each keep an eye on their own ground and on whoever crosses it.',
    },
    overview: {
      local: 'Neighbours in {name} notice which side you do business with.',
      trade: 'Nothing gets decided in {name}, and repairs are put off.',
      official: 'No one council speaks for {name}; each power that holds part of it governs its own share and blocks the rest.',
      newcomer: 'Where you buy and whom you drink with is taken as a choice of side in {name}.',
    },
    defence: {
      watch: '{name} is split between rival powers, and a quarrel where their ground meets can turn into a brawl.',
      official: 'No one in {name} can call everyone to its defence, because each power guards only its own ground.',
      local: 'People in {name} keep away from where one power\'s ground meets another\'s, most of all after dark.', // R3-CODE-C-3 (CENSUS-2 c36): no streets in a thorp
      traveller: 'Crossing {name}, you pass from one power\'s ground to another\'s, and each side notes which way you came.',
    },
    tonight: {
      official: 'Two or three powers each hold part of {name}, and none will give way, so nothing that needs them all gets done.',
      watch: 'Each power in {name} is waiting for one of the others to slip.',
      newcomer: 'Every power in {name} will try to win over a newcomer before the week is out.',
      trade: 'Anything that needs all the powers in {name} to agree has to wait, whether it is a repair or a ruling.',
    },
  }),
  indebted: pools({
    cover: {
      traveller: '{name} owes more than it can ever pay, and the creditor\'s agents walk about as if they owned it.', // R3-CODE-C-5: no streets
      newcomer: 'Nobody in {name} is at ease with a newcomer, who might come from the creditor.',
      trade: 'Much of what {name} earns goes straight to its creditor, and nothing is left over to build with.',
      watch: 'The creditor\'s agents in {name} keep a close eye on every cart that leaves and every coin that changes hands.',
    },
    overview: {
      local: 'Everything {name} earns goes first to the debt, and people grumble that they now work for the creditor.',
      trade: 'Whatever {name} sells, a share is set aside for the creditor before anyone else is paid.',
      official: '{name}\'s leaders spend more of their time answering the creditor than governing their own people.',
      newcomer: 'A newcomer with coin is welcome in {name}, where every household is short of it.',
    },
    defence: {
      watch: 'The creditor keeps its own people in {name} to see where the money goes.',
      official: 'The people in charge of {name} answer to its creditor as well.', // R3-CODE-C-5: no force is the kind's to promise
      local: 'People in {name} hide what little they have saved, in case the creditor\'s agents come asking.',
      traveller: 'Passing through {name}, you meet the creditor\'s agents before you meet anyone who speaks for the place.', // TAIL-CRISIS (READ-ALL 15481): no officials
    },
    tonight: {
      official: 'Every plan {name}\'s leaders make must first pass the creditor, and most of them do not.',
      watch: 'The creditor\'s people in {name} are watching for anything worth taking in place of payment.',
      newcomer: 'Someone new in {name} might be the creditor\'s next collector, or somebody who can help with the debt.',
      trade: 'Every coin {name} earns is spoken for before it arrives, and the creditor decides what is left.',
    },
  }),
  recently_betrayed: pools({
    cover: {
      traveller: 'Doors close as you pass through {name}. Someone trusted sold the place out, and people would rather ask questions than answer them.',
      newcomer: 'A newcomer to {name} gets polite answers and no help until someone local will vouch for them.',
      trade: 'In {name} deals that once ran on a handshake now want witnesses, and some have stopped altogether.',
      watch: 'In {name} every unfamiliar face is noted, and somebody always asks who let them in.',
    },
    overview: {
      local: 'Since the betrayal, neighbours in {name} say little to one another.',
      trade: 'Since the betrayal, much of {name}\'s business that ran on trust has slowed or stopped.',
      official: 'People in {name} no longer trust those in charge, and its leaders are still trying to learn what was lost.',
      newcomer: 'Anyone who arrived in {name} around the time of the betrayal is still being asked where they were.',
    },
    defence: {
      watch: '{name} is still looking for whoever betrayed it, and every unexplained absence draws a hard look.',
      official: 'Everyone who could have reached what was sold is being questioned by {name}\'s leaders.', // R3-CODE-C-5 (the chair, 02:06Z): no keepers of its safety the kind does not promise
      local: 'Neighbours in {name} watch one another now, and ask about it when an old friend visits late.',
      traveller: 'Travellers who stop at {name} are asked their business twice.',
    },
    tonight: {
      official: 'Someone trusted in {name} sold something important, and its leaders still do not know who, or how much was lost.',
      watch: 'Whoever betrayed {name} may still be there, and those looking for them have not given up.',
      newcomer: 'Anyone hunting the traitor in {name} could use a newcomer, who had no part in it.',
      trade: 'Somebody bought what was sold out of {name}, and is still profiting from it.',
    },
  }),
  infiltrated: pools({
    cover: {
      traveller: 'Nothing seems wrong in {name} at first; it takes a while to notice how many decisions favour the same outsiders.',
      newcomer: 'A newcomer to {name} may notice the same few faces wherever decisions are made, and nobody local finds it odd.',
      trade: 'The contracts and permits in {name} keep going to the same outsiders.',
      watch: 'Nobody in {name} is watching for spies, and some have got in.',
    },
    overview: {
      local: 'Life in {name} goes on as usual, but odd decisions keep being made, and nobody can say who wanted them.',
      trade: 'Nothing has been taken from {name} yet. Whoever has got inside wants a say in its decisions.',
      official: '{name}\'s leaders believe their decisions are their own, though someone outside has a hand in most of them.',
      newcomer: 'Outsiders come and go in {name} without anyone taking alarm, the infiltrators among them.',
    },
    defence: {
      watch: 'Agents from outside move about {name} unchallenged, because nobody knows to look for them.',
      official: 'Nobody has told {name}\'s leaders to look for a threat, and they see none.',
      local: 'People in {name} have no idea how much outsiders decide for them.', // TAIL-CRISIS (READ-ALL 15568): no claim that they feel safe
      traveller: 'Passing through {name}, you may see the same face in too many places.',
    },
    tonight: {
      official: 'Someone outside {name} is shaping its decisions, and its leaders have not noticed.',
      watch: 'What is said in {name}\'s councils keeps reaching people who should not hear it, and nobody has worked out how.',
      newcomer: 'Anyone new to {name} may ask why so many decisions serve someone else. Its own people have stopped noticing.',
      trade: 'Someone outside {name} wants influence over its decisions, and so far has taken no coin.',
    },
  }),
  plague_onset: pools({
    cover: {
      traveller: 'A sickness is spreading in {name}. Many doors are shut, and people keep their distance from one another.', // R3-CODE-C-5: no street
      newcomer: 'Anyone arriving in {name} is asked where they came from and whether they are well before anyone will take their hand.',
      trade: 'Fewer people come to {name} since the sickness began, and fewer goods come with them.', // TAIL-CRISIS batch 5 (X9 09896): no market presumed
      watch: 'Some houses in {name} are marked and watched and others are not, and nobody agrees on the rules.',
    },
    overview: {
      local: 'People in {name} would rather argue over where the sickness came from than stay indoors.',
      trade: 'Travel is discouraged in {name}, and fewer come and go than before the sickness.', // TAIL-CRISIS batch 5 (X9 29529 08228): no market, no carts presumed
      official: '{name}\'s leaders argue over where the sickness came from while it spreads.',
      newcomer: 'People in {name} blame newcomers for the sickness.',
    },
    defence: {
      watch: 'Those trying to keep {name}\'s sick apart from the healthy are being resisted, and not everyone keeps the quarantine.', // R3-CODE-C #1386: the kind guarantees resistance, not a quarantine that holds nowhere
      official: 'Those in charge of {name} have ordered a quarantine they cannot make people keep.',
      local: 'In {name} some families shut themselves in and some carry on as before, and the sickness passes between them.',
      traveller: 'Coming into {name}, you pass shuttered doors, and nobody can tell you which houses hold the sick.',
    },
    tonight: {
      official: '{name}\'s leaders can neither agree where the sickness came from nor get people to accept a quarantine.',
      watch: 'The quarantine in {name} is kept in some houses and ignored in others.', // R3-CODE-C-5: no streets
      newcomer: 'Nobody in {name} will believe a newcomer who says they are well.',
      trade: 'With fewer buyers and fewer carts, {name}\'s trade shrinks for as long as the sickness lasts.',
    },
  }),
  succession_void: pools({
    cover: {
      traveller: 'Everyone you meet in {name} has a view on who should take the dead leader\'s seat, and nobody has taken it yet.',
      newcomer: 'Each claimant to {name}\'s empty seat is glad of any newcomer who will take their part.',
      trade: 'Those with coin in {name} are holding it back until a new leader is chosen.', // R3-CODE-C-5: no merchant, no big business
      watch: 'The followers of rival claimants in {name} are waiting for someone to start a fight.', // R3-CODE-C-5: no street
    },
    overview: {
      local: 'With the old leader dead and no one in their place, people in {name} wait to see who comes out on top.',
      trade: 'Nothing large is decided in {name} until the seat is filled, and meanwhile everyone does as they see fit.', // TAIL-CRISIS-2 (K11): no office
      official: 'With the seat empty, no one in {name} has the standing to make anyone answer.', // TAIL-CRISIS-2 (K11): no office
      newcomer: 'People in {name} want to know which claimant you favour, even if you arrived yesterday.',
    },
    defence: {
      watch: 'Rivals for {name}\'s empty seat are gathering followers, and it may come to blows before anyone is chosen.',
      official: 'If {name} were attacked now, with the seat empty, not everyone would obey the call to defend it.', // TAIL-CRISIS (READ-ALL B27943): an acting steward may give it; none can make it carry
      local: 'People in {name} keep clear of the claimants\' followers, who grow louder and bolder each week.',
      traveller: 'Travellers in {name} see the claimants\' followers gathering openly, and hear talk of who will strike first.',
    },
    tonight: {
      official: 'Nobody can give an order in {name} that the others must obey, because the seat is empty.',
      watch: 'Each rival for {name}\'s empty seat is afraid that the others will move first.',
      newcomer: 'The claimants in {name} want backing from outside, and will ask a newcomer for it.',
      trade: 'Until {name} has a leader again, no large bargain can be struck there, and those waiting on one are losing patience.', // R3-CODE-C-3 #pf-667: no merchant is the kind's to promise
    },
  }),
  monster_pressure: pools({
    cover: {
      traveller: 'The roads around {name} are dangerous now: carts have gone missing, and a farmstead went up in flames last week.',
      newcomer: 'Anyone who reaches {name} by road has to tell people what they saw on the way.',
      trade: 'Fewer carts reach {name} each month, and the drivers who still come travel in company and charge more for it.',
      watch: 'People in {name} keep an eye on the roads and the edges of the fields, and nobody lingers outside once the light goes.', // TAIL-CRISIS batch 5 (X9 15776): no lookouts presumed
    },
    overview: {
      local: 'Nobody in {name} goes out after dark now, and every family has a story of something seen at the edge of the fields.',
      trade: 'Carts have stopped coming to {name}, more is spent on keeping the roads safe, and what does arrive costs more.',
      official: 'Those in charge of {name} spend more on its safety every season, and still cannot stop the attacks.',
      newcomer: 'Newcomers who reach {name} by road are greeted with relief that they made it at all.',
    },
    defence: {
      watch: 'Whatever is attacking around {name}, wolves, raiders or worse, is getting bolder, and people count the days between attacks.', // TAIL-CRISIS (READ-ALL 28783): no lookout the kind does not keep
      official: 'Nobody in {name} can watch every road and every field at once, and the attackers seem to know it.', // R3-CODE-C-5: no keepers of its safety
      local: 'Families in {name} bring their animals in at dusk and bar their doors, and nobody works the far fields alone.',
      traveller: 'The roads to {name} are dangerous: travellers move in groups and by daylight, and some never arrive.',
    },
    tonight: {
      official: 'The attacks on {name} go on, whatever its leaders spend.',
      watch: 'The attacks around {name} follow a pattern, and people are beginning to see it.', // TAIL-CRISIS (READ-ALL 20063): no lookout
      newcomer: 'Anyone new to {name} who knows how to fight or track will be asked to help before they have unpacked.',
      trade: 'Every week the attacks go on, {name} goes without more of what it needs, and the shortfall grows.', // TAIL-CRISIS (READ-ALL 07290): no cart where nothing is brought in
    },
  }),
  insurgency: pools({
    cover: {
      traveller: 'In {name} orders go unanswered, and some of its people have turned against those in charge.', // TAIL-CRISIS K3: no office, no second power the kind does not guarantee; TAIL-CRISIS-4 (K18): not "looks calm" beside its own political violence
      newcomer: 'In {name} people ask one another whether a newcomer is on the government\'s business.',
      trade: 'People who trade in {name} are no longer sure whom they owe taxes to.', // R3-CODE-C-5: no merchant; TAIL-CRISIS: no office
      watch: 'In {name} both the government and those who defy it press people to say which side they are on, and those watching count who has stopped obeying.', // TAIL-CRISIS-4 (K18): every insurgency's record holds its political violence and its loyalty testing
    },
    overview: {
      local: 'People in {name} are choosing between the government and those who defy it, and many have stopped doing what the government asks.', // TAIL-CRISIS K3: no second power
      trade: 'Taxes in {name} are disputed, and some revenue that used to be sent on is kept back.', // TAIL-CRISIS: no office
      official: 'Those in charge of {name} still give orders, but fewer of them are carried out each week.',
      newcomer: 'In {name} the government\'s word counts for less than a newcomer would think.',
    },
    defence: {
      watch: 'In {name} the quarrel over who is in charge has turned to violence, and orders go unheeded and dues unpaid.', // R3-CODE-C-5: no streets; TAIL-CRISIS (READ-ALL 22640): no officials; TAIL-CRISIS-4 (K18): not "no fighting" beside the record's political violence
      official: '{name}\'s leaders cannot be sure whose side their own people are on.', // R3-CODE-C-5: no force
      local: 'In {name} people keep out of the quarrel between the government and those who defy it, and away from anyone asking questions.', // TAIL-CRISIS (READ-ALL 11471): no second power
      traveller: 'A traveller cannot stay neutral long in {name}.', // TAIL-CRISIS (READ-ALL B14649); TAIL-CRISIS-4 (K18): the quarrel is in the open (the record's political violence), and every insurgency tests loyalty
    },
    tonight: {
      official: 'Those in charge of {name} know some of its people are defying them, and cannot say so openly without making the defiance stronger.', // TAIL-CRISIS (READ-ALL 22983): no second power
      watch: 'The defiance of {name}\'s government grows, and those watching it count who still obeys and who has stopped.', // TAIL-CRISIS (READ-ALL 21315): no second power; TAIL-CRISIS-4 (K18): not "quietly" beside the record's political violence
      newcomer: 'Those in charge of {name} need something done that cannot be official, and would rather ask a newcomer.',
      trade: 'Some of what {name} owes the government no longer reaches it, and the government runs on less each season.', // TAIL-CRISIS (READ-ALL 18222): no office
    },
  }),
  religious_conversion: pools({
    cover: {
      traveller: 'You hear two kinds of prayer in {name}, and people are careful which one they join.', // R3-CODE-C-5: no streets
      newcomer: 'In {name} the faith you keep decides who will deal with you.',
      trade: 'Feast days and fairs in {name} are held twice over, once for each faith.',
      watch: 'In {name} each faith watches the other\'s gatherings closely, and a loud sermon draws a crowd from both.',
    },
    overview: {
      local: 'Families in {name} are divided over faith, and old friends now worship apart.',
      trade: 'The tithe in {name} is split two ways, and trade between the faithful of each grows harder.',
      official: '{name}\'s leaders cannot settle which faith the place keeps, and the old house\'s property has no clear owner.',
      newcomer: 'Both faiths in {name} try to draw a newcomer in.',
    },
    defence: {
      watch: 'Arguments over faith in {name} run hot, and a feast day can end in a fight.',
      official: 'Neither faith in {name} trusts the leaders who have to settle the quarrels between them.', // R3-CODE-C-5: no force
      local: 'Families in {name} keep away from the other faith\'s feasts, in case words turn to blows.', // R3-CODE-C-5: no street
      traveller: 'Travellers in {name} do well to keep their prayers to themselves; both faiths are quick to take offence.',
    },
    tonight: {
      official: '{name}\'s people are split over which faith to keep, and its leaders cannot settle it.',
      watch: 'Each faith in {name} is waiting for the other to insult it.',
      newcomer: 'Whichever faith a newcomer in {name} chooses, half the place will notice.',
      trade: 'Records, oaths and property in {name} once rested on one faith; now nobody is sure who holds them.',
    },
  }),
  slave_revolt: pools({
    cover: {
      traveller: 'Work has stopped across {name}: the enslaved have downed their tools, and their owners stand by not knowing what to do.',
      newcomer: 'Owners and rebels in {name} both want to know which side a newcomer will take.',
      trade: 'Less is made in {name} every week since the revolt began.',
      watch: 'Everyone who can keep watch in {name} is watching the rebels. Other duties have to wait.', // R3-CODE-C-5: no force
    },
    overview: {
      local: 'The owners in {name} argue over whether to bargain with the rebels or to crack down.',
      trade: 'The owners in {name} set the enslaved only to work they can watch.',
      official: 'Those in charge of {name} are pressed by the owners to crack down, and have not yet decided whether to bargain instead.',
      newcomer: 'The first thing people in {name} ask a newcomer is whether they keep slaves.',
    },
    defence: {
      watch: '{name}\'s enslaved are in open defiance, and their owners watch them day and night.', // R3-CODE-C-5: no force
      official: 'The revolt leaves {name}\'s leaders no time for anything else.', // R3-CODE-C-5: no force
      local: 'Owners in {name} lock their doors at night, and the enslaved who still work do so under watch.',
      traveller: 'Travellers through {name} find work stopped and owners on edge.',
    },
    tonight: {
      official: '{name}\'s leaders have yet to choose between bargaining with the rebels and crushing them.',
      watch: 'Nobody in {name} has yet agreed to hear the rebels\' demands.', // R3-CODE-C-5: no force
      newcomer: 'The rebels in {name} need an outsider to carry their demands.',
      trade: 'Every day of the revolt in {name} costs the owners more, and their patience is running out.',
    },
  }),
  wartime: pools({
    // BAR3-PLACES (H2, 2026-11-15): no crown, no kingdom: a city-state at war answers to no higher lord, so the line names the war's own officers (true wherever it prints).
    cover: {
      traveller: '{name} is at war: army carts pass through, and the war is all anyone talks about.',
      newcomer: 'People in {name} ask every newcomer what is happening at the front.',
      trade: 'The war drives {name}\'s prices: some goods grow scarce, and a few people grow rich on the army\'s contracts.',
      watch: '{name} watches its roads for deserters and spies, now that the war has come.',
    },
    overview: {
      local: 'The war is far from {name}, but it touches every household: the prices, the news, the carts going by.',
      trade: 'The war takes much of the money there is, and in {name} prices move with every piece of news from the front.',
      official: 'Every season the war asks {name} for more than the season before.',
      newcomer: 'Someone new in {name} could be a deserter, a spy or a recruiter.',
    },
    defence: {
      watch: 'Deserters, spies and the army\'s requisition officers all use the roads, so {name} keeps a watch on them.',
      official: 'With men called away to the war, {name} has fewer hands than before to see to its own safety.', // R3-CODE-C-5: no keepers of its safety
      local: 'In {name} the families whose men were called up wait for news, and the rest keep an eye on the road.',
      traveller: 'On the roads near {name} you meet army carts and the army\'s officers, and give way to both.',
    },
    tonight: {
      official: 'The war makes its demands on {name}, in men, carts and supplies, and its leaders must decide how much to give.',
      watch: 'When the army\'s officers come to {name} for requisitions, people watch closely what they take.',
      newcomer: 'An army requisition officer wants more from {name} than it can spare. An outsider might talk them down.',
      trade: 'What the army needs sells in {name}, and everything else waits.',
    },
  }),
  mass_migration: Object.freeze({
    arrivals: pools({
      cover: {
        traveller: 'Walking into {name}, you pass newcomers\' tents on both sides of the road.',
        newcomer: 'The families arriving in {name} want a roof and work, and find too few of either to go round.',
        trade: 'With so many new mouths in {name}, there is not work for everyone who wants it.', // TAIL-CRISIS batch 5 (X9 31407): no shortage the food record denies
        watch: 'The newcomers\' camps in {name} grow every week, and the old households watch them uneasily.',
      },
      overview: {
        local: 'Families have been arriving all season, more than {name} has roofs or work for. They camp where they can, and the old households keep their distance.',
        trade: '{name} has many more mouths to feed than it had, and there is not work enough for the newcomers.', // TAIL-CRISIS batch 5 (X9 10399 16309)
        official: '{name}\'s leaders are counting heads they have no plan for, and the newcomers keep coming.',
        newcomer: 'Some of the newcomers would stay in {name} for good, if anyone would hire them.',
      },
      defence: {
        watch: 'Newcomers keep arriving in {name}, and with them come quarrels over space and work that the old families expect someone to settle.',
        official: 'There are more newcomers than {name}\'s leaders can keep up with, and some of the hungriest steal.', // R3-CODE-C-5: no force
        local: 'Old families in {name} lock up what they once left out, and blame the newcomers for every theft.',
        traveller: 'On the road into {name}, you pass families camped wherever there is room, watching every cart that goes by.',
      },
      tonight: {
        official: 'Looking after the newcomers falls to {name}\'s leaders, who cannot house or employ them all.',
        watch: 'Old families and newcomers in {name} quarrel more often than they did.',
        newcomer: 'Whoever takes charge of the newcomers in {name} decides who may stay, and will want something for it.',
        trade: 'Every new family in {name} needs food and work, and the place has less of both to give each week.',
      },
    }),
    departures: pools({
      cover: {
        traveller: 'Houses in {name} stand empty, their owners gone for good.', // R3-CODE-C-5: no streets, no count
        newcomer: 'There is work in {name} that nobody is left to do, and a newcomer is welcome to it.',
        trade: '{name}\'s fields are short of workers, and its trade is short of customers.',
        watch: 'With so many gone from {name}, empty houses stand dark at night and nobody watches them.', // R3-CODE-C-5: no streets
      },
      overview: {
        local: 'Families keep leaving {name}, the ones who could afford to first, and those who stay do the work of the ones who went.',
        trade: 'With families leaving {name}, the fields lack hands to work them and the taxes fall short.',
        official: 'Offices in {name} stand empty, and there is nobody to put in them.',
        newcomer: 'Anyone who settles in {name} now can have their pick of the empty houses.',
      },
      defence: {
        watch: 'With so many gone, {name}\'s empty houses draw thieves and squatters, and fewer people are left to keep them out.',
        official: '{name} has fewer people to call on for its safety with every family that goes.', // R3-CODE-C-5: no keepers of its safety
        local: 'In {name} those who stay keep an eye on their neighbours\' empty houses, and lock their own.',
        traveller: 'Walking through {name}, you pass house after empty house, and few people about to see who goes in.',
      },
      tonight: {
        official: '{name} is losing people faster than it can replace them.',
        watch: 'Thieves have learned that {name} has more empty houses than people to watch them.',
        newcomer: 'Anyone willing to stay in {name} has a say now, because the place cannot afford to lose more.',
        trade: 'Every family that leaves {name} takes its trade and its taxes with it.',
      },
    }),
  }),
});

/** @param {unknown} v @returns {string} */
const clean = (v) => (typeof v === 'string' ? v.trim() : '');

/**
 * The column of the square a town prints for one crisis: the town's name and the crisis kind,
 * hashed (zero draws). The same town and crisis always land on the same column.
 * @param {string} place @param {string} kind @returns {number} 0..SUMMARY_COLUMNS-1
 */
export function summaryColumnOf(place, kind) {
  return fnv1a32(`${place}::${kind}`) % SUMMARY_COLUMNS;
}

/**
 * One crisis's surface pools, the migration's declared direction resolved; null for a kind the
 * table does not know.
 * @param {{ type?: unknown, direction?: unknown }|null|undefined} entry
 * @returns {SurfacePools|null}
 */
export function crisisSummaryPoolsOf(entry) {
  const kind = clean(entry?.type);
  const set = kind ? CRISIS_SUMMARY_POOLS[kind] : undefined;
  if (!set) return null;
  // the census's one reader of W0's field (influx | exodus), the facts' own direction
  return kind === 'mass_migration'
    ? /** @type {Readonly<Record<'arrivals' | 'departures', SurfacePools>>} */ (set)[migrationDirectionOf(entry) === 'exodus' ? 'departures' : 'arrivals']
    : /** @type {SurfacePools} */ (set);
}

/**
 * R3-CODE-C-10 (c) (the chair's ruling of 2026-11-14, vetoable by the owner; the ninth seat's H2-22): A LINE THAT NAMES
 * WHERE THE FOOD COMES FROM READS THE FOOD RECORD. Two famine lines presume a harvest ("{name} has lost a second
 * harvest.", "The harvest in {name} has failed"); where the record's facts hold no grain (the vocabulary's `grain`
 * atom, read by `atomHolds`) each prints its twin, in the Crisis tab's own words for the same famine
 * (generators/stressNarrative.js :: RENDERERS.famine: "{name} has gone short of food for a second season."), the
 * rest of the line its own. Read only where a caller hands the facts; an unanswered atom keeps the line.
 * rr3-metropolis-under_siege+famine-rand-1 (88,895, fed by its fish): "... has lost a second harvest."
 */
const NO_GRAIN_TWINS = Object.freeze({
  famine: Object.freeze({
    tonight: Object.freeze({ official: '{name} has gone short of food for a second season. Its leaders have begun rationing, while the families who can afford it hoard what they have.' }),
    overview: Object.freeze({ official: '{name} has gone short of food, and its leaders are rationing what is left while they decide whom to feed first.' }),
  }),
});

/**
 * BAR4-SAFETY (kind F2, REVIEW-BAR-4 C2020 C20892; vetoable by the owner): WHETHER THE BESIEGERS MOVE HAS ONE HOME
 * (`facts/siegeMotion.js :: siegeMotionOf`, read through the facts' `siegeMotion`): the siege condition's own status, the
 * one the stressor desk's direction pool speaks ("The besiegers draw closer to {settlement} each week"). The Tonight
 * sheet's watch line says the besiegers "have not moved": true only where the siege holds; where it advances or eases it
 * prints its twin, true in that state. Read only where a caller hands the facts; an unanswered motion keeps the line.
 * rr3: bar0-city-under_siege+famine-rand-21 (Qingkou), bar0-hamlet-under_siege-rand-23 (Darhankul).
 */
export const SIEGE_MOTION_TWINS = Object.freeze({
  under_siege: Object.freeze({
    tonight: Object.freeze({
      watch: Object.freeze({
        advancing: String(lineText({ text: 'The besiegers around {name} tighten their lines each week, and the lookouts wait for the night they attack.', needs: ['crisis: siege'] })),
        easing: String(lineText({ text: 'The besiegers around {name} have pulled their lines back, and the lookouts watch for the night they return.', needs: ['crisis: siege'] })),
      }),
    }),
  }),
});

/**
 * R1 CRISIS, class 2: THE OCCUPIERS TAKE THE LOCAL FORCE OVER WHERE ONE STANDS. The line that has order kept by the occupiers alone, the
 * locals not trusted to help, stood beside a guard that serves on under their orders (`safetyLineTruth.js :: patrolTwin`; the
 * safety line's "now under occupier command"). Its twin is said where the place has a force of its own that walks its rounds (`localForceServes`).
 * Read only where a caller hands the settlement. The twin's words are the chair's.
 */
export const FORCE_TWINS = Object.freeze({
  occupied: Object.freeze({
    defence: Object.freeze({ official: String(lineText({ text: 'The occupiers decide how order is kept in {name}, and the local force does it under their eye.', needs: ['crisis: occupied', 'guardPresence'] })) }),
  }),
});
/**
 * Whether the guard paragraph of this place speaks of a force of its own that serves: a garrison, a watch, or a militia the paragraph itself names.
 * A levy of the households that the paragraph passes over, and a hired company whose work the occupiers stopped, serve under nobody's eye.
 * @param {unknown} record the settlement @returns {boolean}
 */
export function localForceServes(record) {
  if (!record || typeof record !== 'object') return false;
  const { garrison, watch, militia } = orderForceOf(record).count;
  const said = /** @type {{ economicState?: { safetyProfile?: { guardEffectivenessDesc?: unknown } } }} */ (record).economicState?.safetyProfile?.guardEffectivenessDesc;
  return garrison > 0 || watch > 0 || (militia > 0 && /\bmilitia\b/i.test(String(said ?? '')));
}
/** @param {string} kind @param {string} surface @param {string} vantage @param {unknown} record @returns {string} */
function forceTwin(kind, surface, vantage, record) {
  const line = /** @type {Record<string, Record<string, Record<string, string>>>} */ (FORCE_TWINS)[kind]?.[surface]?.[vantage];
  return line && localForceServes(record) ? line : '';
}

/**
 * ROUND 2 (force, 4): A SIEGE WHILE OCCUPIERS HOLD THE PLACE. The siege's lines have the place's own lookouts on the walls and its own leaders give the
 * orders. Each such line of the cover, the Overview and tonight's sheet has a twin that says the siege and names nobody who keeps the lookout or gives the
 * orders; `advancing` and `easing` are the motion's (`SIEGE_MOTION_TWINS`). The Defence box takes the occupation's own line (`display/crisesShown.js`).
 * @type {Readonly<Record<string, Readonly<Record<string, Readonly<Record<string, string>>>>>>}
 */
export const OCCUPIED_SIEGE_TWINS = Object.freeze({
  cover: Object.freeze({ watch: Object.freeze({ holding: String(lineText({ text: 'From {name} you can see the besiegers\' fires on every road, and people count them each night.', needs: ['crisis: siege'] })) }) }),
  overview: Object.freeze({ official: Object.freeze({ holding: 'What is left in the stores of {name} is counted, and every family is told how much it gets.' }) }),
  tonight: Object.freeze({
    official: Object.freeze({ holding: String(lineText({ text: '{name} is under siege and its supply roads are cut; every order given there is about lasting another week.', needs: ['crisis: siege'] })) }),
    watch: Object.freeze({
      holding: String(lineText({ text: 'The besiegers around {name} have not moved, and everyone inside waits for the night they do.', needs: ['crisis: siege'] })),
      advancing: String(lineText({ text: 'The besiegers around {name} tighten their lines each week, and everyone inside waits for the night they attack.', needs: ['crisis: siege'] })),
      easing: String(lineText({ text: 'The besiegers around {name} have pulled their lines back, and everyone inside waits for the night they return.', needs: ['crisis: siege'] })),
    }),
  }),
});
/** @param {string} kind @param {string} surface @param {string} vantage @param {unknown} facts @param {unknown} record @returns {string} */
function occupiedSiegeTwin(kind, surface, vantage, facts, record) {
  const row = kind === 'under_siege' ? OCCUPIED_SIEGE_TWINS[surface]?.[vantage] : undefined;
  if (!row || !activeCrisisTypes(/** @type {never} */ (record)).includes('occupied')) return '';
  return row[String(/** @type {{ siegeMotion?: unknown } | null | undefined} */ (facts)?.siegeMotion)] || row.holding;
}

/** @param {string} kind @param {string} surface @param {string} vantage @param {unknown} facts @returns {string} */
function siegeMotionTwin(kind, surface, vantage, facts) {
  const byMotion = /** @type {Record<string, Record<string, Record<string, Record<string, string>>>>} */ (SIEGE_MOTION_TWINS)[kind]?.[surface]?.[vantage];
  const motion = byMotion && facts && typeof facts === 'object' ? /** @type {{ siegeMotion?: unknown }} */ (facts).siegeMotion : null;
  return byMotion && typeof motion === 'string' ? byMotion[motion] ?? '' : '';
}

/**
 * The summary a named SURFACE prints: the line of the town's column in that surface's pool, the
 * settlement's name in its slot; the stored summary where the table has no line for the crisis
 * (an authored custom crisis) or no name is known. The crisis section is not a key here on
 * purpose: it keeps `entry.summary` itself. `facts` (optional, the record's facts: `factsOf`) lets a
 * line that presumes a harvest read the record (NO_GRAIN_TWINS); with none handed, it prints as before.
 * @param {{ type?: unknown, summary?: unknown, direction?: unknown }|null|undefined} entry one `stress[]` entry
 * @param {unknown} name the settlement's name
 * @param {'cover'|'overview'|'defence'|'tonight'} surface
 * @param {Parameters<typeof atomHolds>[1]} [facts] the record's facts @param {unknown} [key] the column's key: the town's pick key (point 124, `pickKeyOf(town, town.name)`, its id: a rename keeps the column); the name where none is handed
 * @param {unknown} [record] the settlement, whose stored prices a line that states a price is said on (`display/priceLines.js`)
 * @returns {string|null}
 */
export function crisisSummaryForSurface(entry, name, surface, facts, key, record) {
  const stored = pricedText(clean(entry?.summary), record) || null;
  const place = clean(name);
  const columns = SURFACE_VANTAGE_COLUMNS[/** @type {keyof typeof SURFACE_VANTAGE_COLUMNS} */ (surface)];
  const set = crisisSummaryPoolsOf(entry);
  if (!columns || !set || !place) return stored;
  const kind = clean(entry?.type);
  const vantage = columns[summaryColumnOf(clean(key) || place, kind)];
  // R1 CRISIS, class 2: a caller that hands the settlement and no facts has them read from it, so that every surface tells the same
  if (!facts && record && typeof record === 'object') facts = /** @type {Parameters<typeof atomHolds>[1]} */ (/** @type {unknown} */ (factsOf(/** @type {Parameters<typeof factsOf>[0]} */ (record))));
  const twins = /** @type {Record<string, Record<string, Record<string, string>>>} */ (NO_GRAIN_TWINS)[kind]?.[surface];
  const twin = (twins?.[vantage] && facts && atomHolds('grain', facts) === false ? twins[vantage] : '')
    || occupiedSiegeTwin(kind, surface, vantage, facts, record) || siegeMotionTwin(kind, surface, vantage, facts) || forceTwin(kind, surface, vantage, record);
  const line = clean(twin || set[/** @type {keyof SurfacePools} */ (surface)]?.[vantage]);
  return line ? crisisLineHere(pricedText(line, record).replace(/\{name\}/g, place), record) : stored; // R1 CRISIS, class 5
}
import { pricedText } from '../display/priceLines.js'; // at the end, so no cited line moves
import { factsOf } from '../facts/factsOf.js'; // R1 CRISIS, class 2
import { crisisLineHere } from '../display/crisisLinesHere.js';
import { orderForceOf } from '../facts/orderForce.js';
import { activeCrisisTypes } from '../facts/crisisKind.js'; // ROUND 2 (force, 4)
