// deno-lint-ignore-file no-explicit-any -- a settlement and the database client are untyped here, as in index.ts
/**
 * generate-narrative/keepEnhancement.ts: A FINISHED ENHANCEMENT IS KEPT (migration 271, settlement_enhancements): the
 * settlement as it was sent and the text made of it, dated, for its maker alone. Written with the service key; nobody else
 * writes the table.
 */
import { logError } from '../_shared/logError.ts';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TRIES = 3;
/** Refused for what it is, not for the moment: the settlement has gone (23503), or the copy is too large (23514). */
const FOR_GOOD = new Set(['23503', '23514']);

export type OwnRow = { id: string; name: string | null; tier: string | null; dossier_edits: unknown };

/** Whether 271 stands. Any doubt is a no: without the table and its spend there is no run and no charge. */
export async function enhancementsStand(admin: any): Promise<boolean> {
  try {
    const { error } = await admin.from('settlement_enhancements').select('id').limit(1);
    if (error) logError('generate-narrative', null, `settlement_enhancements is not read: ${error.message}`, { stage: 'enhancement' });
    return !error;
  } catch (e) {
    logError('generate-narrative', null, e, { stage: 'enhancement' });
    return false;
  }
}

/** The saved settlement the run was asked for, if it is this account's own; else null, and nothing will be kept. */
export async function ownRow(admin: any, userId: string, settlementId: unknown): Promise<OwnRow | null> {
  if (typeof settlementId !== 'string' || !UUID.test(settlementId)) return null;
  try {
    const { data } = await admin.from('settlements').select('id, name, tier, dossier_edits')
      .eq('id', settlementId).eq('user_id', userId).maybeSingle();
    return data ?? null;
  } catch { return null; }
}

/** One kept dossier. `narration` is as the page keeps it; a run writes no daily life, so none is named. */
export function copyOf(row: OwnRow, settlement: any, aiSettlement: unknown) {
  return {
    name: row.name ?? settlement?.name ?? null,
    tier: row.tier ?? settlement?.tier ?? null,
    data: settlement,
    dossier_edits: row.dossier_edits ?? [],
    narration: { aiSettlement, aiDailyLife: null },
  };
}

/** Writes the row, three tries at most. Null where it could not be written: that is logged, and the run stands. */
export async function keepEnhancement(
  admin: any,
  row: { settlement_id: string; user_id: string; choice: string; credits: number; spend_id: string | null; copy: unknown },
  waitMs = 300,
): Promise<{ id: string; made_at: string } | null> {
  for (let tried = 1; tried <= TRIES; tried++) {
    let code = '';
    try {
      const { data, error } = await admin.from('settlement_enhancements').insert(row).select('id, made_at').single();
      if (!error && data) return { id: data.id, made_at: data.made_at };
      code = String(error?.code ?? '');
      logError('generate-narrative', row.user_id, error?.message ?? 'no row came back', { stage: 'keep', tried });
    } catch (e) {
      logError('generate-narrative', row.user_id, e, { stage: 'keep', tried });
    }
    if (FOR_GOOD.has(code)) break;
    if (tried < TRIES) await new Promise((r) => setTimeout(r, waitMs * tried));
  }
  return null;
}
