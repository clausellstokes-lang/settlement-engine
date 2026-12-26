// deno-lint-ignore-file no-explicit-any
/** One call to a model through the command line, and the rule that no more than eight are out at a time (two processes: `--at-once 4` each). */
const AT_ONCE = Math.min(8, Deno.args.includes('--at-once') ? Number(Deno.args[Deno.args.indexOf('--at-once') + 1]) || 8 : 8);
let out = 0;
const waiting: Array<() => void> = [];
const take = () => new Promise<void>((ok) => { if (out < AT_ONCE) { out += 1; ok(); } else waiting.push(() => { out += 1; ok(); }); });
const give = () => { out -= 1; waiting.shift()?.(); };

export type Said = {
  text: string; stopReason: string; inputTokens: number; outputTokens: number; thinkingTokens: number; seconds: number; model: string; effort: string;
};

/** The command's own frame costs tokens the function's request would not: measured once for each model, and taken off. */
const frames = new Map<string, Promise<number>>();
const SHORT = 'Say the word ready.';
const frameOf = (model: string) => {
  if (!frames.has(model)) frames.set(model, call(SHORT, model, 'low').then((r) => Math.max(0, r.inputTokens - Math.ceil(SHORT.length / 4))));
  return frames.get(model)!;
};

async function call(prompt: string, model: string, effort: string): Promise<Said> {
  await take();
  try {
    const env = Deno.env.toObject();
    delete env.ANTHROPIC_API_KEY; // the handler's stub, never the command's
    for (let tried = 1; ; tried++) {
      const child = new Deno.Command('claude', {
        args: ['-p', '--model', model, '--effort', effort, '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--no-session-persistence',
          '--disable-slash-commands', '--system-prompt', 'You answer the message you are given.', '--output-format', 'json'],
        stdin: 'piped', stdout: 'piped', stderr: 'piped', env, clearEnv: true, cwd: Deno.makeTempDirSync(),
      }).spawn();
      const w = child.stdin.getWriter();
      await w.write(new TextEncoder().encode(prompt));
      await w.close();
      const { stdout, stderr } = await child.output();
      let r: any = null;
      try { r = JSON.parse(new TextDecoder().decode(stdout)); } catch { /* told below */ }
      if (r && !r.is_error && r.usage) {
        const u = r.usage;
        return {
          text: String(r.result ?? ''), stopReason: String(r.stop_reason ?? 'end_turn'), model, effort,
          inputTokens: (u.input_tokens ?? 0) + (u.cache_creation_input_tokens ?? 0) + (u.cache_read_input_tokens ?? 0),
          outputTokens: u.output_tokens ?? 0, thinkingTokens: u.output_tokens_details?.thinking_tokens ?? 0,
          seconds: (r.duration_api_ms ?? r.duration_ms ?? 0) / 1000,
        };
      }
      const why = r?.result ?? new TextDecoder().decode(stderr);
      if (tried >= 4) throw new Error(`the command did not answer: ${String(why).slice(0, 300)}`);
      await new Promise((ok) => setTimeout(ok, 5_000 * tried));
    }
  } finally { give(); }
}

export async function ask(prompt: string, model: string, effort: string): Promise<Said> {
  const [said, frame] = [await call(prompt, model, effort), await frameOf(model)];
  return { ...said, inputTokens: Math.max(1, said.inputTokens - frame) };
}

export const flag = (name: string, fallback = '') => { const i = Deno.args.indexOf(`--${name}`); return i < 0 ? fallback : Deno.args[i + 1] ?? ''; };
export const folder = () => {
  const dir = flag('out');
  if (!dir) throw new Error('--out <folder> is needed');
  const real = Deno.realPathSync.bind(Deno);
  Deno.mkdirSync(dir, { recursive: true });
  if (real(dir).startsWith(real(new URL('../../', import.meta.url).pathname))) throw new Error('the folder must lie outside the repository');
  return dir;
};
