/**
 * Whether each settlement's PDF was bought, for the Library's lines that speak of a loss: true, false, or null while the
 * answer is on its way or when the reading failed. It reads the server itself, because the store's cache keeps a failed
 * reading as "no" for the purchase's guard; a cached "yes" is a known yes.
 */
import { useEffect, useState } from 'react';
import { useStore } from '../../store/index.js';

/**
 * @param {Array<string>} ids  the settlements to ask about now (none: nothing is read)
 * @returns {(id: string) => boolean|null}
 */
export function useBoughtAnswers(ids) {
  const cached = useStore(state => state.dossierEntitlements);
  const [answers, setAnswers] = useState(/** @type {Record<string, boolean|null>} */ ({}));
  const key = ids.join('|');
  useEffect(() => {
    let live = true;
    for (const id of key ? key.split('|') : []) {
      import('../../lib/dossierEntitlements.js')
        .then(reader => reader.fetchDossierBought(id))
        .catch(() => null)
        .then(answer => { if (live) setAnswers(previous => ({ ...previous, [id]: answer })); });
    }
    return () => { live = false; };
  }, [key]);
  return (id) => (cached?.[id] === true ? true : answers[id] ?? null);
}
