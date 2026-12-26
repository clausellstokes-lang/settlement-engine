// deno-lint-ignore-file no-explicit-any
/** The clean readers of the trial: contradictions (one, thinking hard) and preference (three, blind). See README.md. */
import { ask, flag, folder } from './claude.ts';
import { factsOf, linesOf } from '../../supabase/functions/generate-narrative/enhancePlan.ts';
import { augmentSummaryWithGrounding, summarizeSettlement } from '../../supabase/functions/generate-narrative/prompts.ts';

const dir = folder();
const what = (flag('what') || 'contradictions,blind').split(',');
const names = flag('only').split(',').filter(Boolean);
const choices = (flag('choices') || 'quick,fine,finest').split(',');
const tail = flag('tag') ? `.${flag('tag')}` : '';
const plain = (t: string) => t.replace(/⟦(?:entity|pronoun):[^|]+\|([^⟧]+)⟧/g, '$1');
const json = (t: string) => JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
/** One answer that cannot be read is asked for once more; an answer that can be read is never asked for again. */
const askJson = async (prompt: string, model: string, effort: string) => {
  try { return json((await ask(prompt, model, effort)).text); } catch { return json((await ask(prompt, model, effort)).text); }
};
const runs = [...Deno.readDirSync(dir)].map((e) => e.name.match(/^([\w-]+)\.(quick|fine|finest)(\.\w+)?\.json$/)).filter((m) => m && (m[3] ?? '') === tail)
  .filter((m) => choices.includes(m![2]) && (!names.length || names.includes(m![1]))).map((m) => JSON.parse(Deno.readTextFileSync(`${dir}/${m![0]}`)));

async function contradictions(r: any) {
  const file = `${dir}/${r.name}.${r.choice}${tail}.contradictions`;
  try { return JSON.parse(await Deno.readTextFile(file)); } catch { /* to be read */ }
  const facts = factsOf(r.settlement, augmentSummaryWithGrounding(r.settlement, summarizeSettlement(r.settlement)));
  const was = new Map(linesOf(r.settlement).map((l) => [l.address, plain(l.text)]));
  const both = linesOf(r.done.result).map((l) => ({ address: l.address, of: l.of, before: was.get(l.address) ?? null, now: plain(l.text) }));
  const out = await askJson(`A settlement of a tabletop RPG has a record of facts and a dossier. The dossier's lines were rewritten. For every line you get the text as it was (null where there was none) and the text as it is now.

List every pair that cannot both be true: two lines as they are now, or a line as it is now and a fact of the record. Only real contradictions: another count, share, year, age, role, owner, side, cause or outcome; a thing said to exist that the record rules out; something over that still goes on. A difference of tone, a detail added that nothing rules out, a rumour, a wish or a lie told by a person is none. For each pair say whether it stood already in the text as it was ("old") or came with the rewriting ("new"). Then list, by the same measure, every contradiction that stood in the text as it was and stands no more ("cured").

What the DM asked the writer to bring in is no contradiction: ${JSON.stringify(r.field)}

THE RECORD:
${JSON.stringify(facts)}

THE LINES:
${both.map((l) => JSON.stringify(l)).join('\n')}

Return ONLY JSON: { "pairs": [{ "a": "<address, or the fact>", "b": "<address>", "why": "<one sentence>", "stood": "old"|"new", "sure": "certain"|"arguable" }], "cured": [{ "a": "...", "b": "...", "why": "..." }] }`, 'claude-opus-5-6', 'high');
  await Deno.writeTextFile(file, JSON.stringify(out));
  return out;
}

/** Passages of both texts, in an order dealt by chance, without a mark. */
const PASSAGES: Array<[string, (a: string) => boolean]> = [
  ['the arrival and the pressure', (a) => ['arrivalScene', 'pressureSentence'].includes(a) || a.startsWith('settlementReason') || a === 'history.historicalCharacter'],
  ['the powers', (a) => /^powerStructure\.(factions\.[0-3]\.|conflicts\.[01]\.|recentConflict)/.test(a)],
  ['the history', (a) => /^history\.(founding|historicalEvents\.[0-2]|currentTensions\.[01])/.test(a)],
  ['the people', (a) => /^npcs\.[0-4]\./.test(a)],
  ['the houses and the streets', (a) => /^institutions\.[0-4]\./.test(a) || a.startsWith('economicState.safetyProfile')],
];
async function blind(r: any) {
  const file = `${dir}/${r.name}.${r.choice}${tail}.blind`;
  try { return JSON.parse(await Deno.readTextFile(file)); } catch { /* to be read */ }
  const [was, now] = [r.settlement, r.done.result].map((s) => linesOf(s));
  const votes = await Promise.all(PASSAGES.flatMap(([title, pick]) => ['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-fable-5-2'].map(async (model) => {
    const page = (lines: any[]) => lines.filter((l) => pick(l.address)).map((l) => `${l.of ? `${l.of}: ` : ''}${plain(l.text)}`).join('\n');
    const flip = crypto.getRandomValues(new Uint8Array(1))[0] % 2 === 1;
    const [one, two] = flip ? [page(now), page(was)] : [page(was), page(now)];
    if (one === two) return null;
    const v = await askJson(`You run a tabletop RPG tonight, and this is a page of the settlement your players will reach: ${title}. Two versions of it.

VERSION ONE:
${one}

VERSION TWO:
${two}

Which would you rather have on your table tonight, and why? Return ONLY JSON: { "version": 1|2, "why": "<one or two sentences>" }`, model, 'medium');
    return { title, model, enhanced: (v.version === 1) === flip, why: v.why };
  })));
  const out = votes.filter(Boolean);
  await Deno.writeTextFile(file, JSON.stringify(out));
  return out;
}

await Promise.all(runs.flatMap((r) => [
  what.includes('contradictions') ? contradictions(r).then((c) => {
    const p = c.pairs;
    console.log(`${r.name} ${r.choice}: contradictions new ${p.filter((x: any) => x.stood === 'new').length} (certain ${p.filter((x: any) => x.stood === 'new' && x.sure === 'certain').length}), old ${p.filter((x: any) => x.stood === 'old').length}, old ones cured ${(c.cured ?? []).length}\n${p.map((x: any) => `    ${x.stood} ${x.sure}: ${x.a} / ${x.b}: ${x.why}`).join('\n')}`);
  }).catch((e) => console.log(`${r.name} ${r.choice}: the reader failed: ${e.message}`)) : null,
  what.includes('blind') ? blind(r).then((v) => {
    const by = (m: string) => { const a = v.filter((x: any) => x.model.includes(m)); return `${m} ${a.filter((x: any) => x.enhanced).length}/${a.length}`; };
    console.log(`${r.name} ${r.choice}: blind, enhanced preferred ${v.filter((x: any) => x.enhanced).length} of ${v.length} (${['opus', 'sonnet', 'fable'].map(by).join(', ')})\n${v.filter((x: any) => !x.enhanced).map((x: any) => `    not: ${x.title}, ${x.model}: ${x.why}`).join('\n')}`);
  }).catch((e) => console.log(`${r.name} ${r.choice}: a blind reader failed: ${e.message}`)) : null,
]));
Deno.exit(0);
