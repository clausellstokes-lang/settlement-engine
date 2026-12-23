/**
 * THE PLACES HOLD ONE SENTENCE (PLAIN REST 2, unit 3 (a); N-114 point 4 (c)).
 *
 * Where the record holds no answer, the analyst and the interview say one thing in
 * every place: beside a claim, "not on record"; as a whole answer, "Nothing on record
 * answers this." The two hosted constants, the prompt lines that quote them, the
 * client's mirror of the constant and the client's labels beside a claim all move
 * together, so a person never meets two wordings of one state. Comments are not read
 * by a person and are not held here.
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { ENGINE_DOES_NOT_RECORD as ANALYST_SAYS } from '../../supabase/functions/ai-analyst/analystCore.ts';
import { NO_RECEIPTS } from '../../supabase/functions/interview/interviewCore.ts';
import { ENGINE_DOES_NOT_RECORD as CLIENT_SAYS } from '../../src/domain/briefs/citations.js';
import { everyRow } from '../helpers/everyRow.js';

const ROOT = resolve(import.meta.dirname, '..', '..');
const BESIDE_A_CLAIM = 'not on record';
const WHOLE_ANSWER = 'Nothing on record answers this.';

/** The file's text with its comment lines taken out (a person reads none of them). */
function codeOf(/** @type {string} */ file) {
  return readFileSync(join(ROOT, file), 'utf8')
    .split('\n')
    .filter((line) => !/^\s*(\/\/|\/\*|\*)/.test(line))
    .join('\n');
}

const PLACES = [
  'supabase/functions/ai-analyst/analystCore.ts',
  'supabase/functions/interview/interviewCore.ts',
  'src/domain/briefs/citations.js',
  'src/components/AiAnalystPanel.jsx',
  'src/lib/aiAnalyst.js',
  'src/components/InterviewPanel.jsx',
];

const OLD_FORMS = [/the engine does not record this/i, /not in the record/i];

describe('where the record holds no answer, one sentence in every place', () => {
  it('the constants say it: beside a claim, and as a whole answer', () => {
    expect(ANALYST_SAYS).toBe(BESIDE_A_CLAIM);
    expect(CLIENT_SAYS).toBe(BESIDE_A_CLAIM);
    expect(NO_RECEIPTS).toBe(WHOLE_ANSWER);
  });

  it('the prompts quote the sentence the person will see', () => {
    const analyst = codeOf('supabase/functions/ai-analyst/analystCore.ts');
    const interview = codeOf('supabase/functions/interview/interviewCore.ts');
    expect(analyst).toContain(`it will be shown as "${BESIDE_A_CLAIM}"`);
    expect(analyst).toContain('(no slices: answer that nothing on record answers this)');
    expect(interview).toContain('(no slices: answer that nothing on record answers this)');
  });

  it("the client's labels beside a claim say it", () => {
    expect(codeOf('src/components/AiAnalystPanel.jsx')).toContain(`◇ ${BESIDE_A_CLAIM}`);
    expect(codeOf('src/lib/aiAnalyst.js')).toContain(`'${BESIDE_A_CLAIM}'`);
    expect(codeOf('src/components/InterviewPanel.jsx')).toContain(`Conjecture · ${BESIDE_A_CLAIM}`);
  });

  it('%s holds no older form of it', () => everyRow(PLACES, (file) => {
    const code = codeOf(file);
    expect(code).toMatch(/on record/i);
    // anchored: the line above holds the same code to the new sentence, so the absence cannot pass on an empty read
    for (const old of OLD_FORMS) expect(code, `${file} still says ${old}`).not.toMatch(old);
  }));
});
