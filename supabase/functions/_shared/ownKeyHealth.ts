/**
 * ownKeyHealth.ts: a maker's own provider key comes back into use after a good answer.
 *
 * A provider's refusal is written to the key's health (surveyor_byok_set_health), which the Account page shows. This is
 * the other half: when the provider has answered well with the maker's own key and the health last written was not
 * healthy, it is written healthy again. A key that is healthy costs one small read and no write. It reads the health
 * alone, by the maker's own right to it (surveyor_byok_status), and never holds the key itself.
 */

type Rpc = { rpc: (fn: string, args: Record<string, unknown>) => PromiseLike<{ data: unknown; error: unknown }> };

/**
 * @param admin   writes the health (service role)
 * @param owner   the maker's own client: reads the health of their own key
 * @param who     whose key, and with which provider; `byok` false is the site's own key, and nothing is done
 * @param onError told in plain words that the health could not be read or written; the answer is never held up by it
 */
export async function ownKeyAnswered(
  admin: Rpc,
  owner: Rpc,
  who: { userId: string; provider: string; byok: boolean },
  onError: (note: string) => void,
): Promise<void> {
  if (!who.byok) return;
  try {
    const { data, error } = await owner.rpc('surveyor_byok_status', { p_provider: who.provider });
    if (error) return onError('the health of the own key could not be read');
    const health = Array.isArray(data) ? (data[0] as { health?: unknown } | undefined)?.health : undefined;
    if (typeof health !== 'string' || health === 'healthy') return;
    const { error: writeError } = await admin.rpc('surveyor_byok_set_health', {
      p_user: who.userId, p_provider: who.provider, p_health: 'healthy', p_error_class: null, p_verified: false,
    });
    if (writeError) onError('the health of the own key could not be written');
  } catch {
    onError('the health of the own key could not be read or written');
  }
}
