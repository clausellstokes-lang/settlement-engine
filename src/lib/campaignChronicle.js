/**
 * lib/campaignChronicle.js — client side of the AI campaign chronicle.
 *
 * Builds the deterministic grounding from the campaign's Wizard News +
 * world state, then POSTs it to the `generate-chronicle` edge function (which
 * holds the Anthropic key). The browser never calls Anthropic directly — this
 * only ever fetches our own endpoint (enforced by clientAiBoundary.contract).
 */

import { buildChronicleGrounding } from '../domain/worldPulse/chronicle.js';
import { supabase, isConfigured } from './supabase.js';
import { t } from '../copy/index.js';

/** What one chronicle costs, as the server charges it (generate-chronicle, CHRONICLE_COST). */
const CHRONICLE_COST = 2;

/**
 * Request a prose chronicle for a campaign tick.
 * @param {Object} args
 * @param {any} [args.campaign] the campaign (reads worldState + wizardNews)
 * @param {any} [args.snapshot] a world snapshot (for settlement names/conditions)
 * @param {number} [args.tick]  restrict to a tick (default: latest)
 * @returns {Promise<{ chronicle?: string, creditsRemaining?: number, error?: string, grounding?: any }>}
 */
export async function requestCampaignChronicle({ campaign, snapshot, tick = null } = /** @type {{ campaign?: any, snapshot?: any, tick?: number|null }} */ ({})) {
  // TOTAL: everything runs inside the try so this helper ALWAYS resolves to a
  // { chronicle? , error? } object and never rejects. buildChronicleGrounding
  // and supabase.auth.getSession() can throw; a rejection here previously
  // propagated to the caller's bare await and left the paid Chronicle button
  // stuck busy forever (correctness-2).
  let grounding;
  try {
    grounding = buildChronicleGrounding({
      wizardNews: campaign?.wizardNews,
      worldState: campaign?.worldState,
      snapshot,
      // §S3 — the live regional graph names the siege coalition + trade-war
      // commodity in the grounding. Prefer the snapshot's graph (post-pulse), fall
      // back to the campaign's stored one. Absent ⇒ the war story is simply omitted.
      regionalGraph: snapshot?.regionalGraph || campaign?.regionalGraph,
      tick,
    });

    if (!isConfigured) {
      return { error: t('errors.chronicleFail'), grounding };
    }

    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (!token) return { error: 'Sign in to generate a chronicle', grounding };

    const { data: body, error } = await supabase.functions.invoke('generate-chronicle', {
      body: { grounding },
    });
    if (error) {
      // The server's own answer stands in the response body. Too few credits is said with
      // both figures; every other failure is the one plain line, never the program's words.
      let balance;
      if (error.context?.status === 402) {
        try { balance = (await error.context.json?.())?.balance; } catch { /* keep the plain line */ }
      }
      return {
        error: Number.isFinite(balance)
          ? t('ai.insufficient', { cost: CHRONICLE_COST, balance })
          : t('errors.chronicleFail'),
        grounding,
      };
    }
    return { chronicle: body?.chronicle, creditsRemaining: body?.creditsRemaining, grounding };
  } catch {
    return { error: t('errors.chronicleFail'), grounding };
  }
}

export { buildChronicleGrounding };
