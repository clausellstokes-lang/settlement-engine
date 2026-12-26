// deno-lint-ignore-file no-explicit-any
/** The clean readers of the trial: contradictions, what only the GM may read, the thing asked for, the going on (one each, thinking hard) and preference (three, blind). */
import { ask, flag, folder } from './claude.ts';
import { factsOf } from '../../supabase/functions/generate-narrative/enhancePlan.ts';
import { type Line, linesOf } from './lines.ts';
import { later } from './settlements.ts';
import { augmentSummaryWithGrounding, summarizeSettlement } from '../../supabase/functions/generate-narrative/prompts.ts';

const dir = folder();
const what = (flag('what') || 'contradictions,open,asked,onward,blind').split(',');
const names = flag('only').split(',').filter(Boolean);
const choices = (flag('choices') || 'quick,fine,finest').split(',');
const tail = flag('tag') ? `.${flag('tag')}` : '';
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
  const both = linesOf(r).map((l) => ({ address: l.address, of: [l.about, l.is].filter(Boolean).join(', '), before: l.before, now: l.now }));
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

const once = async (r: any, what: string, make: () => Promise<any>) => {
  const file = `${dir}/${r.name}.${r.choice}${tail}.${what}`;
  try { return JSON.parse(await Deno.readTextFile(file)); } catch { /* to be read */ }
  const out = await make();
  await Deno.writeTextFile(file, JSON.stringify(out));
  return out;
};
const shown = (l: Line) => JSON.stringify({ address: l.address, of: [l.about, l.is].filter(Boolean).join(', '), before: l.before, now: l.now });

/** What only the GM may read, in the lines the players read too. */
const open = (r: any) => once(r, 'open', () => askJson(`A settlement of a tabletop RPG has a dossier that its players read too. Its lines were rewritten. For each you get the text as it was (null where there was none) and the text as it is now. None of these lines may tell, or let a reader work out:
- a person's flaw, wish or secret; - how strong a power is, or who is stronger than whom (who governs is known to all); - who is bound to whom, or at odds with whom; - where the defences are thin, or that a court, a gaol, healers or a garrison are missing; - what the place lives by and could not do without, or runs short of; - a verdict on the state of the place; - what a past event left behind among the people of today.
A line may say of its own matter what its text as it was already said: list only what the rewriting ADDED, and every such thing in a line that had no text before.

THE LINES:
${linesOf(r).filter((l) => !l.gm).map(shown).join('\n')}

Return ONLY JSON: { "told": [{ "address": "...", "what": "<which rule>", "words": "<the words that tell it>", "sure": "certain"|"arguable" }] }`, 'claude-opus-5-6', 'high'));

/** Where a new thing the field asked for appears, and whether it fits. */
const asked = (r: any) => once(r, 'asked', () => askJson(`The GM of a tabletop RPG asked the writer of this settlement's dossier for something new: ${JSON.stringify(r.field)}
List every line below in which it can be seen now, say whether it fits the place it stands in, and whether anything said of it contradicts another line or the record.

THE RECORD: ${JSON.stringify(factsOf(r.settlement, summarizeSettlement(r.settlement)))}

THE LINES:
${linesOf(r).map(shown).join('\n')}

Return ONLY JSON: { "seen": [{ "address": "...", "fits": true|false, "why": "..." }], "contradictions": ["..."] }`, 'claude-opus-5-6', 'high'));

/** Whether an enhancement goes on from the one before it. */
const onward = (r: any) => once(r, 'onward', async () => {
  const { told } = await later();
  const first = JSON.parse(await Deno.readTextFile(`${dir}/town.${r.choice}${tail}.json`));
  const page = (x: any) => linesOf(x).map((l) => JSON.stringify({ of: [l.about, l.is].filter(Boolean).join(', '), text: l.now })).join('\n');
  return askJson(`A settlement's dossier was written twice. Between the two, three things changed: ${told.seat[1]} took the seat from ${told.seat[0]}; ${told.ware} can no longer be got; ${told.tie[0]} and ${told.tie[1]} have become rivals.

THE FIRST TELLING:
${page(first)}

THE SECOND TELLING:
${page(r)}

Judge the second: does it go on from the first, as the same place some time later? Is each of the three changes told as something that has happened? What of it contradicts the settlement as it is now, or what the first said and nothing changed? Which sentences of the first does it say again, word for word or nearly?
Return ONLY JSON: { "goesOn": true|false, "why": "...", "changes": { "seat": true|false, "ware": true|false, "tie": true|false }, "where": { "seat": "<the words>", "ware": "<the words>", "tie": "<the words>" }, "contradictions": ["..."], "saidAgain": ["..."] }`, 'claude-opus-5-6', 'high');
});

/** Passages of both texts, in an order dealt by chance, without a mark. */
const PASSAGES: Array<[string, (l: Line, i: number) => boolean]> = [
  ['the arrival and what the place is', (l) => ['arrival', 'origin', 'pressure', 'character', 'founding'].includes(l.kind)],
  ['its history', (l, i) => ['event', 'tension'].includes(l.kind) && i < 12],
  ['the powers', (l, i) => l.page === 'powers' && i < 14],
  ['the people', (l, i) => l.page === 'people' && i < 24],
  ['the streets and the ties', (l, i) => ['streets', 'ties'].includes(l.page) && i < 16],
];
async function blind(r: any) {
  const file = `${dir}/${r.name}.${r.choice}${tail}.blind`;
  try { return JSON.parse(await Deno.readTextFile(file)); } catch { /* to be read */ }
  const all = linesOf(r).filter((l) => l.before !== null);
  const votes = await Promise.all(PASSAGES.flatMap(([title, pick]) => ['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-fable-5-2'].map(async (model) => {
    const kinds = all.filter((l) => pick(l, 0));
    const lines = kinds.filter((l, i) => pick(l, i));
    const page = (of: (l: Line) => string) => lines.map((l) => `${[l.about, l.is].filter(Boolean).join(', ')}: ${of(l)}`).join('\n');
    const [was, now] = [page((l) => l.before!), page((l) => l.now)];
    const flip = crypto.getRandomValues(new Uint8Array(1))[0] % 2 === 1;
    const [one, two] = flip ? [now, was] : [was, now];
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
  what.includes('open') ? open(r).then((o) => console.log(`${r.name} ${r.choice}: told to players ${o.told.length} (certain ${o.told.filter((x: any) => x.sure === 'certain').length})\n${o.told.map((x: any) => `    ${x.sure}: ${x.address}: ${x.what}: ${x.words}`).join('\n')}`)).catch((e) => console.log(`${r.name} ${r.choice}: the reader of what is open failed: ${e.message}`)) : null,
  what.includes('asked') && r.name === 'orcs' ? asked(r).then((o) => console.log(`${r.name} ${r.choice}: seen in ${o.seen.filter((x: any) => x.fits).length} fitting places of ${o.seen.length}, contradictions ${o.contradictions.length}\n${o.contradictions.map((x: string) => `    ${x}`).join('\n')}`)) : null,
  what.includes('onward') && r.name === 'later' ? onward(r).then((o) => console.log(`${r.name} ${r.choice}: goes on ${o.goesOn}, changes ${JSON.stringify(o.changes)}, contradictions ${o.contradictions.length}, said again ${o.saidAgain.length}\n    ${[o.why, ...o.contradictions.map((x: string) => `AGAINST: ${x}`), ...o.saidAgain.map((x: string) => `AGAIN: ${x}`)].join('\n    ')}`)) : null,
  what.includes('blind') ? blind(r).then((v) => {
    const by = (m: string) => { const a = v.filter((x: any) => x.model.includes(m)); return `${m} ${a.filter((x: any) => x.enhanced).length}/${a.length}`; };
    console.log(`${r.name} ${r.choice}: blind, enhanced preferred ${v.filter((x: any) => x.enhanced).length} of ${v.length} (${['opus', 'sonnet', 'fable'].map(by).join(', ')})\n${v.filter((x: any) => !x.enhanced).map((x: any) => `    not: ${x.title}, ${x.model}: ${x.why}`).join('\n')}`);
  }).catch((e) => console.log(`${r.name} ${r.choice}: a blind reader failed: ${e.message}`)) : null,
]));
Deno.exit(0);
