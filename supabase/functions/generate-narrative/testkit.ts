// deno-lint-ignore-file no-explicit-any -- stubs of an untyped client
/**
 * testkit.ts: what the execution tests of this function share about an enhancement. Imported by tests alone.
 */

/** The settlement every press here is made on, as its row's id. */
export const SAVE = '11111111-2222-4333-8444-555555555555';

/** A press as the page makes it: of a saved settlement, naming the price it showed. 80 is the most a spend may be, so no test is stopped by it. */
export const asPressed = (body: any): any =>
  (body && typeof body === 'object' && body.type === 'narrative' ? { quotedCredits: 80, settlementId: SAVE, ...body } : body);

export type Run = { id: string; user: string; settlement: string; key: string; choice: string; asked: number; continues: string | null; state: 'working' | 'finished' | 'given_back'; spend: string | null; credits: number; back: number; how?: string; cameTo?: any };
export type KeptRow = Record<string, any>;
type Fault = { code?: string; message: string } | null;
export type Of271 = {
  /** The row as the database holds it: the maker's own words, what they hold back, an earlier enhancement. Null: no such row of this account. */
  row?: { user?: string; dossier_edits?: unknown[]; held?: any; earlier?: Record<string, any> } | null;
  runs?: Map<string, Run>;
  kept?: KeptRow[];
  laid?: string[];
  /** One fault for each time it is asked; `null` for a time without one. */
  finishFails?: Fault[];
  missing?: boolean;
  /** One run at a time for a settlement, and one for a key: of the suites whose world lasts longer than one press. */
  strict?: boolean;
};

const RUNS = new Map<string, Run>();
const fault = (error: Fault) => ({ data: null, error });

/**
 * MIGRATION 271 UNDER A STUBBED CLIENT, as its SQL does it: a run begins once, is charged once, and ends once, kept or given back whole. The spend goes
 * back through the client's own `refund_credits`, as the SQL's does, so a suite that counts refunds counts these too. Everything else is the client's.
 */
export function with271<C extends { rpc: any; from?: any }>(client: C, o: Of271 = {}): C {
  const runs = o.runs ?? RUNS;
  const under = client.rpc, from = client.from;
  const row = o.row === undefined ? {} : o.row;
  const mine = (user: string) => row !== null && (row.user ?? user) === user;
  client.rpc = async (fn: string, args: any = {}): Promise<any> => {
    if (!/enhancement|^spend_credits_at$/.test(fn)) return under(fn, args);
    const said = (await under(fn, args)) ?? { data: null, error: null };
    if (said.error) return said;
    if (o.missing) return fault({ code: 'PGRST202', message: 'Could not find the function' });
    const answer = (data: unknown) => ({ data, error: null });
    const run = runs.get(args.p_run);
    switch (fn) {
      case 'enhancement_stands_on': {
        if (!mine(args.p_user)) return answer(null);
        return answer({ dossier_edits: row!.dossier_edits ?? [], held: row!.held ?? { cards: [], texts: [] }, continues: row!.earlier?.[args.p_continues] ?? null });
      }
      case 'begin_enhancement': {
        const no = (reason: string) => answer({ ok: false, reason });
        if (!mine(args.p_user)) return no('not_saved');
        if (o.strict && [...runs.values()].some((r) => r.key === args.p_key)) return no('repeated');
        if (args.p_continues && !row!.earlier?.[args.p_continues]) return no('continues_unknown');
        if (o.strict && [...runs.values()].some((r) => r.settlement === args.p_settlement && r.state === 'working')) return no('running');
        const id = crypto.randomUUID();
        runs.set(id, { id, user: args.p_user, settlement: args.p_settlement, key: args.p_key, choice: args.p_choice, asked: args.p_asked, continues: args.p_continues, state: 'working', spend: null, credits: 0, back: 0 });
        return answer({ ok: true, run: id, begun_at: '2026-12-26T12:00:00+00:00' });
      }
      case 'spend_credits_at':
        if (run?.state !== 'working') return fault({ message: 'no working run of this account' });
        if (said.data?.ok) { run.spend = said.data.spend_id ?? null; run.credits = said.data.elevated ? 0 : args.p_cost; }
        return said;
      case 'finish_enhancement': {
        const broken = o.finishFails?.shift();
        if (broken) return fault(broken);
        if (run?.state !== 'working') return answer(null);
        const back = Math.min(run.credits, Math.max(0, args.p_back ?? 0)); // a share of what was paid, never more
        Object.assign(run, { state: 'finished', cameTo: args.p_came_to, credits: run.credits - back, back });
        o.kept?.push({ run: run.id, settlement_id: run.settlement, user_id: run.user, choice: run.choice, credits: run.credits, continues_from: run.continues, data: args.p_data, narrated: args.p_narrated, enhancement: args.p_enhancement, fingerprint: args.p_fingerprint, came_to: args.p_came_to });
        const n = o.kept?.length ?? 1;
        return answer({ id: `kept_${n}`, made_at: '2026-12-26T12:00:00+00:00', choice: run.choice, credits: run.credits, credits_back: back, versions: { before: `before_${n}`, enhanced: `enhanced_${n}` } });
      }
      case 'give_back_enhancement': {
        if (!run || run.state === 'finished') return answer(false);
        if (run.state === 'given_back') return answer(true);
        // one transaction: a refund that fails leaves the run as it was
        if (run.spend && run.credits > 0) {
          const back = await under('refund_credits', { spend_ledger_row: run.spend, refund_reason: 'enhancement given back' });
          if (back?.error) return fault(back.error);
        }
        Object.assign(run, { state: 'given_back', credits: 0, back: run.credits, how: args.p_how, cameTo: args.p_came_to });
        return answer(true);
      }
      default: return said;
    }
  };
  if (from) {
    client.from = (table: string) => (table === 'settlement_enhancements'
      ? { update: (v: any) => ({ eq: (_k: string, id: string) => { if (v.laid === true) o.laid?.push(id); return Promise.resolve({ error: null }); } }) }
      : from(table));
  }
  return client;
}

/** The provider's answer, as the Messages API gives it: the thinking first, then the text. */
export const claudeAnswer = (text: string, more: Record<string, unknown> = {}) => new Response(JSON.stringify({
  content: [{ type: 'thinking', thinking: '', signature: 's' }, { type: 'text', text }],
  stop_reason: 'end_turn', usage: { input_tokens: 500, output_tokens: 40 }, ...more,
}), { status: 200, headers: { 'Content-Type': 'application/json' } });

/** The prompt a call to the provider carries. */
export const promptOf = (init?: RequestInit): string => {
  const c = JSON.parse(String(init?.body))?.messages?.[0]?.content;
  return typeof c === 'string' ? c : (c ?? []).map((b: any) => b.text).join('');
};
export const isReading = (prompt: string) => prompt.startsWith('You are the last reader');
/** The notes a call asks for, with their items. */
export function partsAsked(prompt: string): Array<{ key: string; items: any }> {
  return [...prompt.matchAll(/^<<<PART (\w+)>>>\nTASK:[\s\S]*?\n\nITEMS:\n([\s\S]*?)\n\n(?=<<<PART |CRITICAL:)/gm)]
    .map((m) => ({ key: m[1], items: JSON.parse(m[2]) }));
}
/** The texts a call asks for, as they were shown to the writer. */
export function textsAsked(prompt: string): Array<{ n: number; about: string; is: string; text: string; dms?: true; gm?: true; earlier?: string; then?: string }> {
  const at = prompt.indexOf('\nTHE TEXTS, one to a line:\n');
  if (at < 0) return [];
  return prompt.slice(at).split('\n').filter((l) => l.startsWith('{"n":') && !l.includes('<its number>')).map((l) => JSON.parse(l));
}

/** An answer for one of the notes. */
export function partAnswer(key: string, items: any): any {
  const someone = items?.npcs?.[0]?.name ?? items?.factions?.[0]?.name;
  const other = items?.institutions?.[0]?.name ?? items?.factions?.[0]?.name;
  switch (key) {
    case 'identityMarkers': return { items: ['The well has a worn rope.', 'Smoke hangs low in the lanes.'] };
    case 'frictionPoints': return { items: [{ who: someone, what: 'An old slight, never spoken of.' }] };
    case 'connectionsMap': return { items: [{ from: someone, to: other, via: '', nature: 'owes money to' }] };
    case 'dmCompass': return { hooks: ['Somebody wants a letter carried.', 'A door stands open.', 'A bell is missing.'], redFlags: ['Do not touch the well.', 'Do not laugh.'], twist: 'The letter is blank.' };
    default: return { economics: 'Coin moves slowly here.', power: 'Nobody says who rules.' };
  }
}

/**
 * A writer who does all it is asked, or only what `writes` lets it: a note by its key, a text by `t` and its number. Each text keeps every name
 * and number, with a few words `more`; `texts` answers in place of that, `null` for a text left as it is.
 */
export function writer(o: { thesis?: string; writes?: (key: string) => boolean; reading?: string; more?: string; texts?: (t: ReturnType<typeof textsAsked>[number]) => string | null | undefined } = {}) {
  return (prompt: string): string => {
    if (isReading(prompt)) return o.reading ?? '{ "corrections": [] }';
    const texts = textsAsked(prompt);
    if (texts.length) {
      return texts.filter((t) => o.writes?.(`t${t.n}`) ?? true).map((t) => {
        const said = o.texts?.(t);
        return JSON.stringify(said === null ? { n: t.n, keep: true } : { n: t.n, text: said ?? `${t.text}${o.more ?? ' So it stands.'}` });
      }).join('\n');
    }
    const parts = partsAsked(prompt);
    if (!parts.length) return o.thesis ?? 'A frontier village clinging to the hills.';
    return parts.filter(({ key }) => o.writes?.(key) ?? true).map(({ key, items }) => `<<<PART ${key}>>>\n${JSON.stringify(partAnswer(key, items))}`).join('\n\n');
  };
}

/** A database whose tables are all empty, for a client that needs nothing of them. */
export const noTables = (_table: string): any => {
  const none = (data: unknown = null) => Promise.resolve({ data, error: null });
  const q: any = { eq: () => q, is: () => q, in: () => none([]), maybeSingle: () => none(), then: (ok: any) => none().then(ok) };
  return { select: () => q, delete: () => q, insert: () => none() };
};
