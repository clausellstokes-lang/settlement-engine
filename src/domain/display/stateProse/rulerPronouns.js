/**
 * display/stateProse/rulerPronouns.js: THE BANKED LINES THAT SAY "IT" OF THE SEAT, for a government that names a person ("the Warrior
 * Queen"; the one reading is `data/people/governmentPerson.js`). The banks are held byte for byte, so the turn is made on the composed
 * line: each seam is a run of words where "it" is the seat and nothing else (never the town, a contender or a quarrel).
 * `{it}` the subject, `{them}` the object, `{its}` the possessive. Any other government's line is returned as it is.
 * @enforced-by tests/data/people/governmentPerson.test.js
 */
import { governmentPersonOf } from '../../../data/people/governmentPerson.js';

export const RULER_SEAMS = Object.freeze([
  'what {it} decides carries', 'what {it} asks for {it} generally gets', 'that {it} can make an unpopular decision',
  'not warmly, though under the occupation {it} carries', 'still answers quickly, but under the occupation {it} carries',
  'Nothing {it} asks is refused, and nothing {it} asks arrives', 'They obey {them}; they would not defend {them}', 'nor opposes {them}.',
  'would win {them} friends; a bad one would cost {them} more than {it} has', 'settling what {it} leaves undone', 'would cost {them} most of what is left',
  'What {it} announces is received', 'stopped listening to {them}.', 'looks hard at how {it} governs', 'everybody blames {them} for them',
  'and {it} can do less about it', 'that {it} has left the town open', 'which means {it} governs rationing', 'what threatens {them} now is',
  'knows what {it} has to guard against', 'someone close to {them}.', 'what {it} fears is the town turning on {them}', 'can make {them} take them',
  'rules by {its} faith', 'fears: {its} right to govern', 'and {it} decides things the way', 'drop that {it} could have won',
  'one of {its} own people turning on {them}', 'anyone who speaks for {them}.', 'in {its} name.', 'the only way to oppose {them}.',
  'nobody stands against {them}, so',
]);

/** @param {string} seam @param {{ it: string, them: string, its: string }} words @returns {string} */
export const seamSaid = (seam, words) => seam.replace(/\{(it|them|its)\}/g, (_m, k) => words[/** @type {'it' | 'them' | 'its'} */ (k)]);
const IT = Object.freeze({ it: 'it', them: 'it', its: 'its' });

/** @template {{text?: unknown}|null} L @param {L} line @param {unknown} name the government's name as the line prints it @returns {L} */
export function withRulerPronouns(line, name) {
  const person = governmentPersonOf(name);
  if (!person || !line || typeof line.text !== 'string') return line;
  let text = line.text;
  for (const seam of RULER_SEAMS) text = text.split(seamSaid(seam, IT)).join(seamSaid(seam, person));
  return text === line.text ? line : /** @type {L} */ (Object.freeze({ ...line, text }));
}
