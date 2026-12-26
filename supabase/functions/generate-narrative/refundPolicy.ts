/**
 * refundPolicy.ts: the money-critical rule for WHEN a run gives its credits back.
 *
 * Credits are spent up-front (the atomic `spend_credits` RPC) BEFORE streaming, so a
 * run that breaks off, or ends with most of its parts missing, must decide whether to
 * give them back. The rule, first match wins:
 *
 *   1. nothing was delivered                       -> BACK.
 *   2. the reader has gone (the request's own abort
 *      signal, or the body cancelled) after
 *      something was delivered                     -> SPENT.
 *   3. the run breaks with the reader still there  -> BACK.
 *   4. the run ends with fewer than half of the
 *      parts it asked for made                     -> BACK; half or more, SPENT.
 *      Made is counted against made plus failed: a part that was skipped, having
 *      nothing to refine, counts for neither.
 *
 * The text that arrived is kept by the reader in every case.
 *
 * The server decides by what it sees itself, never by the browser's word. Elevated
 * accounts are never charged and a duplicate run charges nothing, so the refund()
 * closure itself is a no-op for them. Those gates are orthogonal to the rule here.
 *
 * AN ENHANCEMENT HAS A RULE OF ITS OWN (`enhancementIsSpent`), since it goes on to its end without
 * its reader and is kept: ended, kept, and at least half of its parts made: SPENT; in every other
 * case, whoever was or was not there: BACK, whole. Of one that stands, the share of a part that could
 * not be written comes back (`creditsBackOf`).
 *
 * This is the ONE place that decides; index.ts asks it at every ending, and
 * refundPolicy.test.ts pins the table so that an edit which changes who is charged
 * fails the Deno gate instead of silently changing it.
 */

/** What the server saw of a run at the moment it stops. */
export interface RunEnding {
  /** Content lines the stream accepted. */
  delivered: number;
  /** The reader left: the request was aborted, or the body was cancelled. */
  readerGone: boolean;
  /** The run reached its own end (false: it broke off). */
  ended: boolean;
  /** Parts written. */
  made: number;
  /** Parts asked for and not written. */
  failed: number;
}

/** True iff the up-front credit spend goes back for a run that stopped as `run` says. */
export function shouldRefundOnFailure(run: RunEnding): boolean {
  if (run.delivered === 0) return true;
  if (run.readerGone) return false;
  if (!run.ended) return true;
  return mostPartsMissing(run.made, run.failed);
}

/** Whether an enhancement's spend stands. Who was there to hear of it is no part of the question. */
export function enhancementIsSpent(run: { ended: boolean; kept: boolean; made: number; failed: number }): boolean {
  return run.ended && run.kept && run.made > 0 && !mostPartsMissing(run.made, run.failed);
}

/** Fewer than half of the parts asked for were made. The closing line says so, whoever paid. */
export function mostPartsMissing(made: number, failed: number): boolean {
  return made * 2 < made + failed;
}

/**
 * The credits that come back of an enhancement that stands: for each call by how much of it failed (0 to 1), its share of what all calls were priced at,
 * rounded up, and never more than was paid.
 */
export function creditsBackOf(paid: number, calls: ReadonlyArray<{ price: number; failed: number }>): number {
  const all = calls.reduce((sum, c) => sum + c.price, 0);
  const lost = calls.reduce((sum, c) => sum + c.price * Math.min(1, Math.max(0, c.failed)), 0);
  if (!(paid > 0) || !(lost > 0)) return 0;
  return Math.min(paid, Math.max(1, Math.ceil(paid * lost / all - 1e-9)));
}
