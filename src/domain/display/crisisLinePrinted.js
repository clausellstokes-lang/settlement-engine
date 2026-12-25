/**
 * domain/display/crisisLinePrinted.js: A CRISIS'S OWN SENTENCE AS A PAGE PRINTS IT (second pass, rows 1277, 1281 and 1282). A saved
 * settlement holds the sentence the forge wrote and it is matched by its words, so the stored one stays and the page prints it here,
 * whether a person's name has filled its slot or not. A sentence that holds none of these words is printed letter for letter.
 */

/** @type {ReadonlyArray<readonly [string, string]>} */
const PRINTED = Object.freeze([
  ['has not admitted this publicly, and one of them is attempting to open a back channel.', 'has not admitted this publicly, and one of its people is attempting to open a back channel.'],
  ['healer who identified the outbreak first', 'healer who first named the outbreak'],
  ['Accessing them means navigating a quarantine', 'Reaching them means crossing a quarantine'],
  ['without legitimising the insurgency', 'without legitimizing the insurgency'],
  // the last pass over the words: the lines "At the table" in plain words; the revolt's reads after the first pair above
  ['The attacks are following a pattern that suggests coordination, not desperation. Someone is directing this (whether a rival lord, a beast of unusual cunning, or something stranger). The evidence is there for anyone who looks carefully.', 'The attacks are planned. A rival lord may be behind them, or an unusually clever beast, or something stranger, and there is evidence for anyone who looks.'],
  ['but their price is not money.', 'but not for money.'],
  ['The creditor has sent someone to collect, not money but something particular, and the locals are split between handing it over and refusing.', 'The creditor has sent someone for one particular thing instead of money. Some of the locals would hand it over, and some refuse.'],
  ['Something is slightly wrong: a decision that doesn\'t make sense, a face seen in too many places, a piece of information that reached the wrong hands.', 'One decision makes no sense, one face turns up in too many places, and someone has been told what they should not know.'],
  ['Something important (a resource, a prisoner, a decision) falls into the contested space between the powers.', 'The powers are quarrelling over something important, such as a resource, a prisoner or a decision.'],
  ['The betrayal had consequences that are still unfolding. The betrayer may still be here.', 'The harm done by the betrayal is not over, and the betrayer may still be here.'],
  ['The contested religious authority has left a gap in the institutions that depended on it: records, oaths, property, sanctuary. Someone is about to exploit that gap.', 'While religious authority is in dispute, nobody is sure who keeps the records, hears oaths, holds the property or gives sanctuary. Someone means to use that.'],
  ['Someone is about to exploit that.', 'Someone means to use that.'],
  ['The revolt\'s leadership has demands. Some of them are negotiable. The governing power has not admitted this publicly, and one of its people is attempting to open a back channel.', 'The leaders of the revolt have demands, and some can be bargained over. The governing power has not said so in public, but one of its people is trying to talk to them in secret.'],
  ['The would-be successors each believe theirs is the legitimate or best claim. Each of them is partly right.', 'Each of the would-be successors thinks their own claim is the best, and there is something to be said for every one of them.'],
  ['is considering terms.', 'is thinking of asking for terms.'],
  ['is considering a desperate sortie.', 'would rather try to break out.'],
  ['An army requisition officer has arrived with orders that will strip the settlement of something it cannot spare. The governing power must decide whether to comply, negotiate, or find a third option.', 'An army requisition officer has come for something the settlement cannot spare. The governing power can hand it over, bargain, or look for another way out.'],
  ['that is not being enforced consistently.', 'that is not always kept.'],
]);

/** @param {string} line the sentence as the record or the catalogue holds it @returns {string} */
export function crisisLinePrinted(line) {
  return PRINTED.reduce((text, [stored, printed]) => text.split(stored).join(printed), line);
}
