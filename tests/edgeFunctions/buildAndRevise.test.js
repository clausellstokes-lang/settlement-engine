/**
 * buildAndRevise.test.js: what the page's Build and Revise send is what the two construct functions read.
 *
 * Both sides run their own code: the page's transport (src/lib/surveyorWrite.js) makes the request, the function's own
 * handler reads it, and the answer goes back to the page. Only the wire between them, the database and the writer are
 * stand-ins, and the writer sets no key that its prompt does not name. The request says a browser's name, as every
 * browser does: the functions refuse a caller that says none since 6a25afedbf.
 */
import { describe, it, expect, vi, beforeAll, beforeEach, afterAll } from 'vitest';

const wire = vi.hoisted(() => ({ handlers: {}, sent: [], prompts: [], answer: {}, spends: [] }));
vi.mock('../../src/lib/supabase.js', () => ({
  isConfigured: true,
  supabase: {
    functions: {
      invoke: async (slug, { body }) => {
        wire.sent.push(body);
        const res = await wire.handlers[slug](new Request(`https://edge/${slug}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer jwt', 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/140.0' }, body: JSON.stringify(body),
        }));
        return res.ok ? { data: await res.json(), error: null } : { data: null, error: { message: 'refused', context: res } };
      },
    },
  },
}));
import { build } from 'esbuild';
import { compileConstruction, reviseConstruction } from '../../src/lib/surveyorWrite.js';
import { buildRevisePayload } from '../../src/domain/construct/intentComparator.js';
import { validateRealmConfig, validateSettlementConfig } from '../../src/domain/construct/configVocabulary.js';

const ANSWERS = {
  account_is_active: true, has_surveyor_entitlement: true, surveyor_stage_enabled: true, surveyor_usage_precheck: { allowed: true },
  reserve_ai_spend: { allowed: true, reservation_id: 'r' }, consume_ai_generate_rate_limit: { allowed: true },
};
const client = {
  auth: { getUser: async () => ({ data: { user: { id: 'maker' } }, error: null }) },
  rpc: async (fn, args) => {
    if (fn === 'spend_credits') { wire.spends.push(args.feature); return { data: { ok: true, spend_id: 's', balance: 9, elevated: false }, error: null }; }
    return { data: ANSWERS[fn] ?? null, error: null };
  },
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }), insert: async () => ({ error: null }) }),
};
/** The writer: of what it would set, only the keys its prompt names. */
const writer = async (_url, init) => {
  const prompt = JSON.parse(init.body).messages[0].content.map((b) => b.text).join('');
  wire.prompts.push(prompt);
  const words = prompt.slice(prompt.indexOf('CONFIG VOCABULARY'), prompt.indexOf('CONSTRAINT DIMENSIONS'));
  const config = Object.fromEntries(Object.entries(wire.answer).filter(([k]) => words.includes(`    ${k}: `)));
  return new Response(JSON.stringify({ content: [{ type: 'text', text: JSON.stringify({ config, constraints: { resourcePressure: 'high' }, musings: [{ text: 'So.' }] }) }], usage: { input_tokens: 1, output_tokens: 1 } }), { status: 200 });
};

/** The function's own file, bundled; of its remote modules only the server and the client are stand-ins. */
async function handlerOf(slug) {
  const out = await build({
    entryPoints: [`supabase/functions/${slug}/index.ts`], bundle: true, write: false, format: 'esm', platform: 'neutral', logLevel: 'silent',
    plugins: [{
      name: 'remote',
      setup(b) {
        b.onResolve({ filter: /^https:/ }, (a) => ({ path: a.path, namespace: 'remote' }));
        b.onLoad({ filter: /.*/, namespace: 'remote' }, () => ({ contents: 'export default class {}; export const serve = () => {}; export const createClient = () => { throw new Error("no real client here"); };' }));
      },
    }],
  });
  const mod = await import(/* @vite-ignore */ `data:text/javascript;base64,${Buffer.from(out.outputFiles[0].text).toString('base64')}`);
  return Object.values(mod).find((f) => typeof f === 'function' && /^handleConstruct/.test(f.name));
}

const realDeno = globalThis.Deno;
beforeAll(async () => {
  globalThis.Deno = { env: { get: (k) => (k === 'ANTHROPIC_API_KEY' ? 'sk-stub' : undefined) } };
  const deps = { userClient: () => client, adminClient: () => client, anthropicFetch: writer };
  for (const slug of ['construct-settlement', 'construct-realm']) {
    const handler = await handlerOf(slug);
    wire.handlers[slug] = (r) => handler(r, deps);
  }
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterAll(() => { globalThis.Deno = realDeno; vi.restoreAllMocks(); });
beforeEach(() => { wire.sent = []; wire.prompts = []; wire.spends = []; });

const SCOPES = [
  ['settlement', { settType: 'village', tradeRouteAccess: 'road', priorityEconomy: 70 }, validateSettlementConfig],
  ['realm', { realmSize: null, tone: null }, validateRealmConfig],
];

describe.each(SCOPES)('a %s', (scope, wish, wall) => {
  beforeAll(async () => {
    const { REALM_FIELDS_WIRE } = await import('../../src/domain/construct/configVocabulary.js');
    if (scope === 'realm') for (const k of Object.keys(wish)) wish[k] = REALM_FIELDS_WIRE[k].values[0];
  });
  beforeEach(() => { wire.answer = { ...wish, noSuchKey: 1 }; });

  it('Build: the writer is told the keys, and what it sets reaches the page', async () => {
    const res = await compileConstruction({ intent: 'A poor hill town.', scope });
    expect(res).toMatchObject({ ok: true, rawConfig: wish });
    expect(wall(res.rawConfig)).toEqual({ config: wish, unsupported: [] });
    expect(wire.spends).toHaveLength(1);
  });

  it('Revise: the writer is told the config as it stands and each miss in plain words, with no slice, and what it sets reaches the page', async () => {
    const misses = [
      { dimension: 'resourcePressure', target: 'high', actual: 'low', gap: 2, direction: 'raise' },
      { dimension: 'volatility', target: 'low', actual: 'moderate', gap: 1, direction: 'lower' },
    ];
    const res = await reviseConstruction({ scope, payload: buildRevisePayload(misses, wish) });
    expect(res).toMatchObject({ ok: true, rawConfig: wish });
    expect(wall(res.rawConfig)).toEqual({ config: wish, unsupported: [] });
    expect(wire.spends).toHaveLength(1);
    const told = wire.prompts[0].slice(wire.prompts[0].indexOf('REQUEST:'));
    expect(told).toContain('resourcePressure came out low and should be high');
    expect(told).toContain('volatility came out moderate and should be low');
    for (const [k, v] of Object.entries(wish)) expect(told).toContain(`${JSON.stringify(k)}:${JSON.stringify(v)}`);
    expect(told).toContain('(no grounding slices)');
    expect(wire.sent[0]._noSlices).toBe(true);
    expect('slices' in wire.sent[0]).toBe(false);
  });
});
