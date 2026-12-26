// deno-lint-ignore-file no-explicit-any -- the database client is untyped here, as in index.ts
/**
 * generate-narrative/keepEnhancement.ts: THE TWO ENDS OF AN ENHANCEMENT'S RUN (migration 271). A run ends once: finished, with its row and its
 * two versions written in one transaction, or given back, with its whole spend returned in one transaction. Both are asked for with the
 * service key, three times at most. A run that comes to neither is given back by the database's own job within minutes.
 */
import { logError } from '../_shared/logError.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v);

const TRIES = 3;
/** Refused for what it is, not for the moment: the settlement has gone (23503), or the copy is too large (23514). */
const FOR_GOOD = new Set(['23503', '23514']);

/** Asks the database up to three times; `undefined` where it never answered. */
async function asked(admin: any, fn: string, args: Record<string, unknown>, userId: string | null, stage: string, waitMs: number): Promise<any> {
  for (let tried = 1; tried <= TRIES; tried++) {
    let code = '';
    try {
      const { data, error } = await admin.rpc(fn, args);
      if (!error) return data ?? null;
      code = String(error.code ?? '');
      logError('generate-narrative', userId, error.message, { stage, tried });
    } catch (e) {
      logError('generate-narrative', userId, e, { stage, tried });
    }
    if (FOR_GOOD.has(code)) break;
    if (tried < TRIES) await new Promise((r) => setTimeout(r, waitMs * tried));
  }
  return undefined;
}

export type Finished = { id: string; made_at: string; choice: string; credits: number; credits_back: number; versions: { before: string; enhanced: string } };

/** Keeps a finished run: the enhancement and its two versions, all three or none, and with them the credits that come back for a part not written. Null where they are not kept: the run is then given back. */
export async function finishEnhancement(
  admin: any,
  run: string,
  args: { p_data: unknown; p_narrated: unknown; p_fingerprint: string | null; p_enhancement: unknown; p_came_to: unknown; p_back: number },
  userId: string,
  waitMs = 300,
): Promise<Finished | null> {
  const kept = await asked(admin, 'finish_enhancement', { p_run: run, ...args }, userId, 'keep', waitMs);
  return kept?.id ? kept : null;
}

/** Gives a run back whole. False where the database did not answer, or says that the run was finished. */
export async function giveBackEnhancement(admin: any, run: string, how: string, cameTo: Record<string, unknown>, userId: string | null, waitMs = 300): Promise<boolean> {
  return await asked(admin, 'give_back_enhancement', { p_run: run, p_how: how, p_came_to: cameTo }, userId, 'refund', waitMs) === true;
}

/** The reader was there to the last event: the page lays this one itself, and no other device needs to. */
export async function markLaid(admin: any, id: string, userId: string): Promise<void> {
  try {
    const { error } = await admin.from('settlement_enhancements').update({ laid: true }).eq('id', id);
    if (error) logError('generate-narrative', userId, error.message, { stage: 'laid' });
  } catch (e) { logError('generate-narrative', userId, e, { stage: 'laid' }); }
}
