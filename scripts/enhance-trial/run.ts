// deno-lint-ignore-file no-explicit-any
/** The texts of the trial: the function's own handler, its provider reached through the command line, its database canned. See README.md. */
import { ask, flag, folder } from './claude.ts';
import { FIELD, NAMES, settlement } from './settlements.ts';

const dir = folder();
Deno.env.set('ANTHROPIC_API_KEY', 'the-command-line-answers');
Deno.env.set('SUPABASE_URL', 'https://stub.supabase.co');
Deno.env.set('SUPABASE_ANON_KEY', 'stub');
Deno.env.set('SUPABASE_SERVICE_ROLE_KEY', 'stub');
// The function's file begins to serve as it loads: nobody is served here, so that two processes can stand beside each other.
Object.defineProperty(Deno, 'listen', { value: () => ({ accept: () => new Promise(() => {}), close() {}, addr: { transport: 'tcp', hostname: 'nowhere', port: 0 } }) });
const { handleGenerateNarrative } = await import('../../supabase/functions/generate-narrative/index.ts');

const say = (data: unknown) => Promise.resolve({ data, error: null });
const ANSWERS: Record<string, unknown> = {
  account_is_active: true, current_user_is_privileged: false, get_credit_balance: 1000, consume_ai_generate_rate_limit: { allowed: true },
  reserve_ai_spend: { allowed: true, reservation_id: 'trial' }, spend_credits_at: { ok: true, balance: 900, spend_id: 'trial', elevated: false }, ingest_check_rate: true,
};
const rpc = (fn: string) => say(ANSWERS[fn] ?? null);
const from = () => {
  const q: any = { eq: () => q, in: () => say([]), limit: () => say([]), maybeSingle: () => say(null) };
  return { select: () => q, insert: () => say(null) };
};
const user: any = { auth: { getUser: () => say({ user: { id: 'trial', email: 'trial@example.test' } }) }, rpc };
const admin: any = { rpc, from };

const effortNow = flag('effort');

async function run(name: string, choice: string, tag: string) {
  const file = `${dir}/${name}.${choice}${tag}.json`;
  try { await Deno.stat(file); console.log(`${name} ${choice}${tag}: stands`); return; } catch { /* to be made */ }
  const town = await settlement(name);
  const calls: any[] = [];
  const press = (body: any) => handleGenerateNarrative(new Request('https://edge/generate-narrative', {
    method: 'POST', headers: { 'User-Agent': 'Mozilla/5.0', 'Content-Type': 'application/json', Authorization: 'Bearer trial' }, body: JSON.stringify(body),
  }), { userClient: () => user, adminClient: () => admin, runDeadlineMs: 3_600_000 });
  const fetchHere = async (_url: unknown, init: any) => {
    const body = JSON.parse(init.body);
    const prompt = body.messages[0].content;
    const said = await ask(prompt, body.model, effortNow || body.output_config.effort);
    const kind = prompt.startsWith('You are the last reader') ? 'reading' : prompt.includes('<<<PART ') ? 'parts' : 'thesis';
    const over = said.outputTokens > body.max_tokens;
    calls.push({ kind, letters: prompt.length, maxTokens: body.max_tokens, over, parts: [...new Set([...prompt.matchAll(/^<<<PART (\w+)>>>/gm)].map((m: any) => m[1]))], ...said });
    return new Response(JSON.stringify({
      content: [{ type: 'thinking', thinking: '', signature: '' }, { type: 'text', text: said.text }],
      // The command takes no limit, so the limit is laid on here: an answer longer than the request allows was cut.
      stop_reason: over && !Deno.args.includes('--no-limit') ? 'max_tokens' : said.stopReason,
      usage: { input_tokens: said.inputTokens, output_tokens: said.outputTokens },
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  globalThis.fetch = fetchHere as any;
  const started = Date.now();
  const res = await press({ type: 'narrative', choice, quotedCredits: 60, settlement: town, aiGuidance: FIELD[name] ?? '' });
  const lines = (await res.text()).trim().split('\n').map((l) => JSON.parse(l));
  const done = lines.find((l) => l.done) ?? lines.at(-1);
  const price = await (await press({ type: 'quote', settlement: town })).json();
  await Deno.writeTextFile(file, JSON.stringify({ name, choice, tag, field: FIELD[name] ?? '', settlement: town, done, calls, price, log: logs.splice(0), wall: (Date.now() - started) / 1000 }));
  console.log(`${name} ${choice}${tag}: ${done.done ? 'done' : 'FAILED'}, parts failed ${(done.failedFields ?? []).join(',') || 'none'}, corrected ${done.corrected}, ${Math.round((Date.now() - started) / 1000)} s`);
}

const logs: string[] = [];
for (const level of ['warn', 'error', 'info'] as const) (console as any)[level] = (...a: unknown[]) => { logs.push(a.map(String).join(' ').slice(0, 3000)); };

// One run at a time in this process, so that its calls are its own; several processes may not pass eight calls together.
const names = flag('only') ? flag('only').split(',') : NAMES;
const choices = flag('choices') ? flag('choices').split(',') : ['quick', 'fine', 'finest'];
for (const name of names) for (const choice of choices) await run(name, choice, flag('tag') ? `.${flag('tag')}` : '');
Deno.exit(0);
