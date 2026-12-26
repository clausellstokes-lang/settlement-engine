// deno-lint-ignore-file no-explicit-any -- stubs of an untyped client
/**
 * testkit.ts: what the execution tests of this function share about an enhancement. Imported by tests alone.
 */

/** A press as the page makes it: it names the price it showed. 60 is the most a spend may be, so no test is stopped by it. */
export const asPressed = (body: any): any =>
  (body && typeof body === 'object' && body.type === 'narrative' && !('quotedCredits' in body) ? { ...body, quotedCredits: 60 } : body);

export type KeptRow = Record<string, any>;

/** Lays migration 271's table (and the maker's own settlement) under a test's `from`. `kept` collects what is written. */
export function withEnhancements(from?: (table: string) => any, o: { kept?: KeptRow[]; missing?: boolean; insertFails?: Array<{ code?: string; message: string } | null>; own?: KeptRow | null } = {}) {
  const none = (data: unknown = null) => Promise.resolve({ data, error: null });
  return (table: string): any => {
    if (table === 'settlement_enhancements') {
      return {
        select: () => ({ limit: () => Promise.resolve(o.missing ? { data: null, error: { code: 'PGRST205', message: 'no such table' } } : { data: [], error: null }) }),
        insert: (row: KeptRow) => ({ select: () => ({ single: () => {
          const fault = o.insertFails?.shift();
          if (fault) return Promise.resolve({ data: null, error: fault });
          o.kept?.push(row);
          return none({ id: `kept_${o.kept?.length ?? 1}`, made_at: '2026-12-26T12:00:00+00:00' });
        } }) }),
      };
    }
    if (table === 'settlements') {
      const asked: Record<string, unknown> = {};
      const q: any = { eq: (k: string, v: unknown) => { asked[k] = v; return q; }, maybeSingle: () => none(o.own && o.own.id === asked.id && o.own.user_id === asked.user_id ? o.own : null) };
      return { select: () => q };
    }
    if (from) return from(table);
    const q: any = { eq: () => q, is: () => q, in: () => none([]), maybeSingle: () => none(), then: (ok: any) => none().then(ok) };
    return { select: () => q, delete: () => q, insert: () => none() };
  };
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
/** The parts a call asks for, with their items. */
export function partsAsked(prompt: string): Array<{ key: string; items: any }> {
  return [...prompt.matchAll(/^<<<PART (\w+)>>>\nTASK:[\s\S]*?\n\nITEMS:\n([\s\S]*?)\n\n(?=<<<PART |CRITICAL:)/gm)]
    .map((m) => ({ key: m[1], items: JSON.parse(m[2]) }));
}

/** An answer for one part that keeps every name and number: each text of its items, with a few words more. */
export function partAnswer(key: string, items: any, more = ' So it stands.'): any {
  const longer = (v: any): any => (typeof v === 'string' ? `${v}${more}` : Array.isArray(v) ? v.map(longer)
    : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, longer(x)])) : v);
  const someone = items?.npcs?.[0]?.name ?? items?.factions?.[0]?.name;
  const other = items?.institutions?.[0]?.name ?? items?.factions?.[0]?.name;
  switch (key) {
    case 'identityMarkers': return { items: ['The well has a worn rope.', 'Smoke hangs low in the lanes.'] };
    case 'frictionPoints': return { items: [{ who: someone, what: 'An old slight, never spoken of.' }] };
    case 'connectionsMap': return { items: [{ from: someone, to: other, via: '', nature: 'owes money to' }] };
    case 'dmCompass': return { hooks: ['Somebody wants a letter carried.', 'A door stands open.', 'A bell is missing.'], redFlags: ['Do not touch the well.', 'Do not laugh.'], twist: 'The letter is blank.' };
    case 'tabNotes': return { economics: 'Coin moves slowly here.', power: 'Nobody says who rules.' };
    case 'conflicts': return { items: longer(items.conflicts), ...(items.recentConflict ? { recentConflict: longer(items.recentConflict) } : null) };
    case 'opening': case 'history': case 'safety': return longer(items);
    default: return { items: longer(items) };
  }
}

/** A writer who does all it is asked, or only the parts `writes` lets it. */
export function writer(o: { thesis?: string; writes?: (key: string) => boolean; reading?: string; more?: string } = {}) {
  return (prompt: string): string => {
    if (isReading(prompt)) return o.reading ?? '{ "corrections": [] }';
    const parts = partsAsked(prompt);
    if (!parts.length) return o.thesis ?? 'A frontier village clinging to the hills.';
    return parts.filter(({ key }) => o.writes?.(key) ?? true)
      .map(({ key, items }) => `<<<PART ${key}>>>\n${JSON.stringify(partAnswer(key, items, o.more))}`).join('\n\n');
  };
}
