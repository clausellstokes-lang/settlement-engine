/**
 * display/stateProse/rulerPronouns.js: THE BANKED LINES THAT SAY "IT" OF THE SEAT, for a government that names a person ("the Warrior
 * Queen"; the one reading is `domain/seat/seatRead.js :: ruleSaidOf`). The banks are held byte for byte, so the turn is made on the composed
 * line: each seam is a run of words where "it" is the seat and nothing else (never the town, a contender or a quarrel).
 * `{it}` the subject, `{them}` the object, `{its}` the possessive. Any other government's line is returned as it is.
 * @enforced-by tests/data/people/governmentPerson.test.js
 */
import { withPossessiveTurned } from '../powerSentenceName.js';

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

/** "they" takes the plural verb: "what they decide", "they carry", "they have". @param {string} said @returns {string} */
const withTheyVerbs = (said) => said.replace(/\bthey (generally )?([a-z]+s)\b/g, (_m, adverb, verb) => `they ${adverb ?? ''}${verb === 'has' ? 'have' : verb.replace(/ies$/, 'ys').slice(0, -1)}`);
/** @param {string} seam @param {{ it: string, them: string, its: string }} words @returns {string} */
export const seamSaid = (seam, words) => {
  const said = seam.replace(/\{(it|them|its)\}/g, (_m, k) => words[/** @type {'it' | 'them' | 'its'} */ (k)]);
  return words.it === 'they' ? withTheyVerbs(said) : said;
};
const IT = Object.freeze({ it: 'it', them: 'it', its: 'its' });

/**
 * The line as `ruleSaidOf` says the government: a person's words where one is seen in the seat; "the office of Town Mayor" where the name is a
 * ruler's and nobody is. @template {{text?: unknown}|null} L @param {L} line @param {{ name: string, person: import('../../../data/people/governmentPerson.js').PersonWords | null, ofPerson: boolean }} said @returns {L}
 */
export function withRulerPronouns(line, said) {
  if (!said.ofPerson || !line || typeof line.text !== 'string') return line;
  let text = line.text;
  if (said.person) for (const seam of RULER_SEAMS) text = text.split(seamSaid(seam, IT)).join(seamSaid(seam, said.person));
  else text = withPossessiveTurned(text.replace(new RegExp(`\\b([Tt]he) ${said.name.replace(/^office of /, '')}\\b`, 'g'), `$1 ${said.name}`), said.name);
  return text === line.text ? line : /** @type {L} */ (Object.freeze({ ...line, text }));
}
