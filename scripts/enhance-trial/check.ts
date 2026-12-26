// deno-lint-ignore-file no-explicit-any
/**
 * The texts of the trial, read by program against the record: (a) the calls: tokens, letters to a token, seconds, limits; (b) every name and every
 * number of the simulated text is still there, and none was brought in. Beside the names the function's own gate knows it reads the texts
 * by themselves: whatever a simulated line writes with a capital inside a sentence, and every figure in it, must stand in the new one.
 * See README.md.
 */
import { flag, folder } from './claude.ts';
import { linesOf, planOf } from './lines.ts';
import { namesOfRecord, numbersIn } from '../../supabase/functions/generate-narrative/lineGate.ts';
import { CHOICE_KEYS, CLAUDE_RATES, creditsForMicros, ENHANCE_CHOICES, LETTERS_PER_TOKEN, mostARunCostsMicros } from '../../supabase/functions/_shared/enhancePrice.ts';

const dir = folder();
const only = flag('tag') ? `.${flag('tag')}.json` : '.json';
const runs = [...Deno.readDirSync(dir)].filter((e) => e.name.endsWith(only) && /^[\w-]+\.(quick|fine|finest)(\.\w+)?\.json$/.test(e.name))
  .map((e) => JSON.parse(Deno.readTextFileSync(`${dir}/${e.name}`))).sort((a, b) => a.name.localeCompare(b.name) || a.choice.localeCompare(b.choice));

const holds = (text: string, name: string) => new RegExp(`(?<![\\p{L}\\p{N}])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}])`, 'iu').test(text);
/** Every word group written as a name inside a sentence: capitals that no sentence begins with. */
function properIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/(?<=[\p{Ll},;:]['’]?\s(?:the |a |of |to )?)((?:\p{Lu}[\p{L}'’-]+)(?:\s(?:of the |of |the |mac |Ní |de |von )?\p{Lu}[\p{L}'’-]+)*)/gu)) out.push(m[1].replace(/['’]s?$/, ''));
  return out;
}
const table: string[] = [];
const sum = { lost: 0, changed: 0, figures: 0, strangers: 0 };
const perToken: Record<string, number[]> = {};
const think: Record<string, Record<string, number[]>> = {};
const text: Record<string, number[]> = {};
for (const r of runs) {
  const s = r.settlement;
  const told = JSON.stringify([s, r.row?.continues?.changes]) + r.field;
  const numbersTold = (() => { const n = numbersIn(told); return new Set([...n.figures, ...n.words]); })();
  const names = namesOfRecord(s);
  const faults: string[] = [];
  const strangers = new Set<string>();
  const all = linesOf(r);
  const whole = all.map((l) => l.now).join('\n');
  let lines = 0;
  for (const l of all) {
    const now = l.now;
    const was = l.before ?? undefined;
    for (const h of r.row?.held?.cards ?? []) if (holds(now, h.name) && !(was && holds(was, h.name)) && !l.about.startsWith(h.name)) { faults.push(`HELD BACK ${h.name} @${l.address}`); sum.strangers += 1; }
    if (was === now) continue;
    lines += 1;
    if (was !== undefined) {
      for (const n of names) if (holds(was, n) && !holds(now, n)) { faults.push(`LOST NAME ${n} @${l.address}${holds(whole, n) ? ' (stands elsewhere)' : ''}`); sum.lost += 1; }
      const flat = (t: string) => t.toLowerCase().replace(/[’']/g, "'");
      for (const n of new Set(properIn(was))) if (n !== 'Settlement' && !flat(now).includes(flat(n))) { faults.push(`LOST CAPITAL ${n} @${l.address}`); sum.lost += 1; }
      const [a, b] = [numbersIn(was), numbersIn(now)];
      for (const m of was.match(/\d+/g) ?? []) if (!now.includes(m) && !b.words.has(Number(m))) { faults.push(`LOST FIGURE ${m} @${l.address}`); sum.changed += 1; }
      for (const n of [...a.figures, ...[...a.words].filter((x) => x > 1)]) if (!b.figures.has(n) && !b.words.has(n)) { faults.push(`CHANGED NUMBER ${n} @${l.address}`); sum.changed += 1; }
    }
    const b = numbersIn(now);
    for (const n of [...b.figures, ...[...b.words].filter((x) => x > 12)]) if (!numbersTold.has(n)) { faults.push(`NEW NUMBER ${n} @${l.address}: ${now.slice(0, 160)}`); sum.figures += 1; }
    for (const p of properIn(now)) if (!told.toLowerCase().includes(p.toLowerCase()) && !p.split(' ').every((w) => told.toLowerCase().includes(w.toLowerCase()))) strangers.add(`${p} @${l.address}`);
  }
  sum.strangers += strangers.size;
  const refused = r.log.filter((x: string) => /refused/.test(x));
  const at = (kind: string) => r.calls.filter((c: any) => c.kind === kind);
  // As a run goes: the account, then the texts and the notes side by side, then the reading. `slow`: the same at sixty tokens a second.
  const most = (kinds: string[], of: (c: any) => number) => Math.max(0, ...kinds.flatMap((k) => at(k).map(of)));
  const stages = (of: (c: any) => number) => [most(['thesis'], of), most(['texts', 'notes'], of), most(['reading'], of)];
  const real = stages((c) => c.seconds), slow = stages((c) => c.outputTokens / 60);
  const seconds = real.reduce((a, b) => a + b, 0);
  for (const c of r.calls) {
    (perToken[c.model] ??= []).push(c.letters / c.inputTokens);
    ((think[r.choice] ??= {})[c.kind] ??= []).push(c.thinkingTokens);
    (text[c.kind] ??= []).push(c.outputTokens - c.thinkingTokens);
  }
  const plan = planOf(r);
  const micros = mostARunCostsMicros(r.choice, plan.calls);
  // The provider would keep the shared head from the first call; the command line does not tell of it, so it is reckoned: the plan's head, without the field it counts full.
  const rates = CLAUDE_RATES[ENHANCE_CHOICES[r.choice as 'fine'].model];
  const head = Math.round(((plan.calls[0].writtenLetters ?? 0) - 4_000 + r.field.length) / LETTERS_PER_TOKEN);
  const spent = r.calls.reduce((t: number, c: any) => {
    const shared = c.kind === 'reading' ? 0 : Math.min(head, c.inputTokens);
    return t + shared * (c.kind === 'thesis' ? rates.cacheWrite : rates.cacheRead) + (c.inputTokens - shared) * rates.input + c.outputTokens * rates.output;
  }, 0);
  table.push(`${r.name.padEnd(11)} ${r.choice.padEnd(7)} lines ${String(lines).padStart(3)}  in ${r.calls.reduce((t: number, c: any) => t + c.inputTokens, 0)}  out ${r.calls.reduce((t: number, c: any) => t + c.outputTokens, 0)} (think ${r.calls.reduce((t: number, c: any) => t + c.thinkingTokens, 0)})  ${seconds.toFixed(0)} s [${real.map((x) => x.toFixed(0)).join('+')}; at 60/s ${slow.map((x) => x.toFixed(0)).join('+')}]  most $${(micros / 1e6).toFixed(2)} = ${creditsForMicros(micros)} cr  spent $${(spent / 1e6).toFixed(2)}  over ${r.calls.filter((c: any) => c.outputTokens > c.maxTokens).length}  ends ${[...new Set(r.calls.map((c: any) => c.stopReason))].join('/')}  texts ${plan.texts.length} plain ${r.cameTo?.texts_plain}  failed ${(r.done.failedFields ?? ['ALL']).join(',') || '-'}  corrected ${r.done.corrected}  refused ${refused.length}`);
  for (const f of faults) table.push(`    ${f}`);
  if (strangers.size) table.push(`    names not in the record: ${[...strangers].join('; ')}`);
  if (Deno.args.includes('--refused')) for (const x of refused) table.push(`    ${x}`);
}
console.log(table.join('\n'));
const span = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return `least ${b[0]?.toFixed(2)} middle ${b[Math.floor(b.length / 2)]?.toFixed(2)} most ${b.at(-1)?.toFixed(2)}`; };
console.log('\nletters to a token:', Object.entries(perToken).map(([m, a]) => `${m} ${span(a)}`).join('; '), `(the table counts on ${LETTERS_PER_TOKEN})`);
for (const k of CHOICE_KEYS) if (think[k]) console.log(`thinking at ${k}:`, Object.entries(think[k]).map(([kind, a]) => `${kind} ${span(a)} (room ${ENHANCE_CHOICES[k].room[kind as 'texts']})`).join('; '));
console.log('text:', Object.entries(text).map(([k, a]) => `${k} ${span(a)}`).join('\n      '));
console.log('\nSUM', JSON.stringify(sum));
Deno.exit(0);
