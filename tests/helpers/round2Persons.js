/**
 * round2Persons.js: THE PAIRS OF LINES OF ROUND 2 THAT A GAME MASTER CANNOT HOLD AS TRUE TOGETHER, about persons, their ties and the voices of a
 * place (docs/chair/2026-12-25/round-2/persons.md), as a reader meets them: each found by the words a page prints and by the facts of the
 * record, by lists of its own, so that nothing here leans on the code it watches. `slipsOfPersons(s)` gives one row for each pair found; its
 * `class` is the number in that list. `wantsOfPersons(s)` is class 9, asked of a birth as it is stored, and of any other settlement as its pages print it.
 */
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { churchLineShown } from '../../src/domain/display/churchLinesElsewhere.js';
import { composeCrisisPage } from '../../src/domain/crisis/crisisPage.js';
import { powerSaysOf } from '../../src/domain/display/powerSays.js';
import { POWER_LINES } from '../../src/data/powerSays/index.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { liveInstitutions } from '../../src/domain/institutions/institutionRoster.js';

const text = (v) => (typeof v === 'string' ? v : '');
const SIZE = /\b(?:thorpe?|hamlet|village|town|city|metropolis)\b/i;

/** How somebody took power, and over what the people rose, as a sentence says it. */
const MEANS = /\b(armed (?:negotiation|coercion)|economic pressure|guild coalition|legal manoeuvring|negotiation|revolt)\b/;
const DEMANDS = /\b(guild recognition and fair wages|docking rights and fair tariffs|better working conditions|better wages|representation|tax relief|working conditions)\b/;

/** Class 2: what is not said of one who hunts the criminals and one of them. */
const TOO_CLOSE = /warns .+ before (?:her|his|their) people are sent out|trust each other's judgement|have never broken their word to each other|work together because fighting would cost|are allies only because neither wants|share a council bloc|back each other in public|brings the votes and|signed a pact after|take care not to be seen together|they trust each other completely|sends difficult cases to|once told the council that|ask each other's advice before any decision|would sooner have .+ word than a written contract|takes hard questions to .+ before taking them to anyone|listens more often than not|calls on .+ most weeks|values that above most friendships|talk as equals|seldom acts on a large matter without asking|has listened to .+ ever since|gives to .+ charities with an open hand|has been welcome at .+ table|trusts .+ to say what is right|drink together when the week is done|would lend .+ money without asking why|speaks for .+ where .+ would not be heard|got started on .+ good word|looks after .+ interests|is known here as one of|could have anyone for the work|never where .+ crew is working|looks the other way when|has troubled .+ people\.|names someone to arrest|to choose where .+ people go|to anyone who asks/;
/** Class 5: what puts somebody above the one of the two who rules. */
const ABOVE_BOTH = /A patron they share means to keep only one|after the same patron's favour|can fill the post that opens|A decision next season will favour either|something they both want will go to|before the next council session, which can take only one/;
/** Class 8: a sentence that says nothing to one who has not read what stands before it. */
const HANGS = /already written out new terms|why at last|is about to call it in|It was against |^The fee went up|the last commission left traces|^Who comes first is to be looked at|^The note falls due|wants the arrangement with|^The family (?:has|expects)|a small favour, the first|the friends they both depend on|what is left of the debt|spoke of the debt|as if the debt were paid|(?:into|cost|stretch) the alliance|which the alliance will not survive|\btheir (?:side|camp)\b|write down every payment|This month's payment|has missed a month|offer for the pledge|has sent .+ the account/;
/** Class 10: money to spare, of either of the two; and a secret of money that has run out. */
const TO_SPARE = /would rather be repaid in favours|would lend .+ money without asking why/;
const RUN_OUT = /^Owes (?:so much to a lender|a lender more|rent on the rope walk|the cast a season's|more to a rival crew|the singers for|the troupe money|a great deal to|the boats for)|^Ran up gambling debts|to pay a (?:personal debt|debt of their own)/;
/** Class 13: a way of dealing, and the words of a flaw or a temperament beside which it cannot be true. */
const DEALS = [
  [/usually (?:misses the date|late\.)|hard to find afterwards|then turns up late|somewhere else when you come|as little as the deal allows|the least that the bargain/, /\b(?:dependable|conscientious|diligent)\b/],
  [/wants you to do well here|seems interested in you|curious about you in a friendly way|questions never feel nosy|Speaks gently|introduces newcomers to people/, /\bdismissive\b/],
  [/before you have taken your coat off|Offers (?:food|water|you milk|a warm seat)|Finds you a seat first|Greets you like a guest/, /\b(?:dismissive|suspicious|paranoid)\b/],
  [/wants you gone|turns away\.|Turns away to|Has somebody show you the door|Rude to you|to the point of insult|not worth the(?:ir)? (?:time|attention)|wasting their time/, /\b(?:courteous|gracious|hospitable|warm-hearted|compassionate)\b/],
  [/favours can be bought|better cell, for a price|if the coin is right/, /\b(?:incorruptible|honest|principled)\b/],
  [/^Avoids you|sends you elsewhere at the first chance|no time for strangers|nothing to spare for anyone else|^Brushes you aside|Cuts the talk short|Ends the conversation quickly|back to the road|waits for you to go|leaves by the other way|^Does not answer/, /\b(?:courteous|gracious|hospitable|warm-hearted|compassionate|diplomatic)\b/],
  [/cold for good once|cross them once|as long as you do not cross them/, /\b(?:merciful|compassionate|warm-hearted|magnanimous)\b/],
  [/Pretends not to hear|leave something out|not the half of it|Changes the subject|there is nothing for sale/, /\b(?:honest|forthright|candid|plain-dealing|principled)\b/],
  [/somebody else's job|is not their job|to someone else whenever they can/, /\b(?:conscientious|diligent|dependable|tenacious)\b/],
  [/expects them back|Keeps count of every small kindness|calls in every favour/, /\b(?:generous|magnanimous)\b/],
  [/until you show you deserve|expects to be thanked|waits to be thanked/, /\bhumble\b/],
  [/or forget who asks them/, /\bhospitable\b/],
  [/a higher one if you seem to need it|when they see how badly you want/, /\b(?:generous|magnanimous)\b/],
];
/** Class 12: a spoken line, and the state of the hunt that denies it. */
const LEFT_ALONE = /only nobody wants to pay for it|so nobody has to run|They wish us goodnight|he says sorry first|Nobody's been picked to tell us|we live nowhere and owe nothing|It keeps getting put away|before we went looking for trouble with them|if somebody gave the order|don't do it in front of us|Nobody's asked us, so we haven't said|we've better things to do|agreed not to ask about|we leave them alone|except us\. With us/;
const HUNTED = /turned over our beds|turn out our pockets|keep under the floor|They run after us|come to search the house|Bring one of them in|cry when you catch them|be rid of them tomorrow|prove a thing|sent out of the .+ by morning|giving out orders about us|with us in mind|forbid anybody to deal with us|order us out tomorrow|turn their backs on us|we're not wanted|whipped out of|fined us again|fined one of them so often|only the nail left|keep breaking it|without his hat|pay the fine the same day/;
/** Class 6: a trade's secret, or what it would cost, that names another keeper, and that keeper's house. */
const KEEPERS = [
  [/\bPays the miller\b/, /\bmill/i], [/\bThe bakers would\b/, /\bbak/i], [/\bto a brewer\b/, /\bbrew/i], [/the market by paying|sells them in the market|The market would shut/, /market|bazaar|souk|fair/i],
  [/^The healer who warned/, /healer|infirmar|apothecar|herbal/i], [/^The smiths will know/, /smith|forge/i], [/driftwood that belongs to the mill/, /\bmill/i],
];
const NO_DOGS = /\bdogs? in .+ any more\b|\bNo dog barks\b/;

const rowsOf = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);
const stringsOf = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') for (const x of Object.values(v)) stringsOf(x, out); return out; };

/** @param {Record<string, any>} record a birth, a changed settlement, or a stored one @returns {Array<{ class: number, slip: string, of: string }>} */
export function slipsOfPersons(record) {
  const s = printRecordOf(record, { audience: 'owner' });
  /** @type {Array<{ class: number, slip: string, of: string }>} */ const out = [];
  const find = (n, slip, of) => out.push({ class: n, slip, of });
  const people = new Map(rowsOf(s.npcs).map((c) => [String(c.id), c]));
  const powers = rowsOf(s.powerStructure?.factions);
  const governing = s.powerStructure?.governingName;
  const rules = (c) => rowsOf(c.memberships).some((m) => m.power === governing && m.rank === 1);
  const kindOf = new Map(powers.filter((p) => !p.of).map((p) => [p.faction, p.category]));
  const scene = text(churchLineShown(s.arrivalScene, s));
  const houses = rowsOf(liveInstitutions(s)).map((h) => `${h.name} ${h.family || ''}`);

  // 1: one event told twice, with two sets of words
  for (const tension of rowsOf(s.history?.currentTensions)) {
    const event = rowsOf(s.history?.historicalEvents).find((e) => e.templateType === tension.type);
    if (!event || !/^(?:tyranny|popular_uprising)$/.test(tension.type)) continue;
    const re = tension.type === 'tyranny' ? MEANS : DEMANDS;
    const [a, b] = [re.exec(text(tension.description))?.[1], re.exec(text(event.description))?.[1]];
    if (a && b && a !== b) find(1, 'one event with two sets of words', `${tension.description} | ${event.description}`);
    if (tension.description === event.description) find(1, 'one event told twice in the same words', event.description);
  }
  if (stringsOf(s.history).some((line) => /armed negotiation/.test(line))) find(1, 'a word that means nothing', 'armed negotiation');

  // 2, 5, 10: the ties
  const free = /^(?:adversarial|none)$/.test(text(s.powerStructure?.criminalCaptureState));
  const hunts = (c) => c.category !== 'criminal' && (rules(c) || rowsOf(c.memberships).some((m) => m.rank === 1 && m.veiled !== true && kindOf.get(m.power) === 'military'));
  const hunted = (c) => c.category === 'criminal' || rowsOf(c.memberships).some((m) => m.veiled !== true && kindOf.get(m.power) === 'criminal');
  for (const tie of rowsOf(s.relationships)) {
    const [a, b] = [people.get(String(tie.from)), people.get(String(tie.to))];
    if (!a || !b) continue;
    const said = `${tie.description} ${tie.tension}`;
    if (free && ((hunts(a) && hunted(b)) || (hunts(b) && hunted(a))) && TOO_CLOSE.test(said)) find(2, 'the hall hunts them, and its own is close to one of them', said);
    if ((((rules(a) || rules(b)) && ABOVE_BOTH.test(said)) || [a, b].some((c) => rules(c) && said.includes(`to help ${c.name} get past`)))) find(5, 'somebody above the one who rules', said);
    if ([a, b].some((c) => RUN_OUT.test(text(c.secret?.what))) && TO_SPARE.test(said) && (/money without asking/.test(said) || [a, b].some((c) => RUN_OUT.test(text(c.secret?.what)) && said.includes(`${c.name} would rather`)))) find(10, 'money to spare, and none left', said);
  }

  // 3: the voices of a split
  const bloc = powers.some((p) => /Independent Bloc/.test(p.faction));
  for (const c of people.values()) if (/^the bloc's speaker$/.test(text(c.title)) && !bloc && !rowsOf(c.memberships).some((m) => powers.some((p) => p.faction === m.power))) find(3, 'the speaker of a bloc that nobody raised', c.title);
  if (!bloc && stringsOf(composeCrisisPage(s) ?? {}).some((line) => /claim the right to govern by other means/.test(line))) find(3, 'a claim to govern that no power makes', 'the crisis page');

  // 4: the arrival scene
  if (/There are no dogs in|'s young men have left\. The stalls and the fields of|(?:^|\. )The horses in .+ paddocks are old/.test(scene) && !/^Most of/.test(scene)) find(4, 'a whole place without a thing it still has', scene);
  if (NO_DOGS.test(scene) && /The dogs here|Even the dogs|A dog drives/.test(scene)) find(4, 'no dog barks, and dogs run to meet you', scene);

  // 6: another keeper
  for (const c of people.values()) {
    for (const line of [text(c.secret?.what), text(c.secret?.stakes)]) for (const [re, house] of KEEPERS) if (re.test(line) && !houses.some((h) => house.test(h))) find(6, 'a keeper who is not here', line);
  }

  // 8: a second sentence alone
  for (const line of [s.pressureSentence, s.prominentRelationship?.phrasing].map(text)) {
    const tie = rowsOf(s.relationships).find((t) => t.tension && line.endsWith(t.tension));
    if (tie && HANGS.test(tie.tension) && !line.includes(tie.description)) find(8, 'a second sentence without the first', line);
  }

  // 11: what "it" points to
  const name = text(s.name);
  const opens = (sentence) => sentence.startsWith(`${name} `) || /^(?:The (?:thorpe?|hamlet|village|town|city|metropolis) |It )/.test(sentence);
  for (const line of stringsOf(buildPrintProse(s, {}))) {
    const sentences = line.split(/(?<=[.?])\s+/);
    sentences.forEach((sentence, i) => { if (i > 0 && /^(?:It|Its) (?:is a|keeps|holds|has|pays)\b/.test(sentence) && SIZE.test(sentence) && /\b(?:hall|company|wall|gate|watch|guild|garrison|market)\b/i.test(sentences[i - 1].split(' ').slice(0, 5).join(' ')) && !opens(sentences[i - 1])) find(11, '"It" for the settlement, after another subject', `${sentences[i - 1]} ${sentence}`); });
  }

  // 12: what the criminals and the guards say
  const treated = rowsOf(s.powerStructure?.factionRelationships).filter((r) => r.captureState !== undefined).map((r) => r.type);
  for (const { text: line } of [...powerSaysOf(s, POWER_LINES).values()].flat()) {
    if (treated.includes('competitive') && LEFT_ALONE.test(line)) find(12, 'hunted, and left alone', line);
    if (treated.length && !treated.includes('competitive') && HUNTED.test(line)) find(12, 'left alone, and hunted', line);
  }

  // 13: how a person deals
  for (const c of people.values()) {
    const traits = `${text(c.personality?.flaw)}, ${text(c.personality?.dominant)}`;
    for (const [way, against] of DEALS) if (way.test(text(c.presentation?.behaviour)) && against.test(traits)) find(13, 'a way of dealing against the flaw or the temperament', `${traits}: ${c.presentation.behaviour}`);
  }
  return out;
}

const HOPES = /^(?:Do something for .+ that the people who lead|Be in the room the next time .+ must decide|Make (?:themselves|himself|herself) useful to one of those who lead|Bring .+ a piece of news before|Do the work in .+ that no one else wants|Be asked for an opinion by those who lead|Be counted one day among|Earn a place among the leaders|Become someone .+ cannot do without|Rise in .+ far enough|Reach the top of|Be given the secrets of)/;
/** @param {Record<string, any>} s a birth, or the printed record @returns {string[]} the hopes for a hearing of people who lead another power */
export const wantsOfPersons = (s) => rowsOf(s.npcs).filter((c) => rowsOf(c.memberships).some((m) => m.rank === 1))
  .flatMap((c) => ['short', 'long'].map((end) => text(c.goal?.[end])).filter((want) => HOPES.test(want) && c.goal?.intent && rowsOf([c.goal.intent.short ?? c.goal.intent, c.goal.intent.long]).some((it) => it.kind === 'enter')));
