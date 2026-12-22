/**
 * useFreeNarration.js: whether the next narration this account presses for is its free one (MEND 2 (D)), for the price
 * line beside the press. Read again when a narration ends, since a finished one has used it and a failed one gives it back.
 */
import { useEffect, useState } from 'react';
import { useStore } from '../store/index.js';
import { freeNarrationModel, readFreeNarrationUnused } from '../lib/freeNarration.js';

/** @param {{ asked: boolean, running: boolean }} when `asked`: the press is drawn at all; `running`: a narration runs */
export default function useFreeNarration({ asked, running }) {
  const userId = useStore((s) => s.auth?.user?.id ?? null);
  const standard = useStore((s) => freeNarrationModel(s.auth?.modelPreference));
  const elevated = useStore((s) => typeof s.isElevated === 'function' && s.isElevated());
  const ask = asked && !running && standard && !elevated ? userId : null;
  const [unusedFor, setUnusedFor] = useState(/** @type {string|null} */ (null));
  useEffect(() => {
    if (!ask) return undefined;
    let alive = true;
    readFreeNarrationUnused(ask).then((unused) => { if (alive) setUnusedFor(unused ? ask : null); });
    return () => { alive = false; };
  }, [ask]);
  return ask !== null && unusedFor === ask;
}
