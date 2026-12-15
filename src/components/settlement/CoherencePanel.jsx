/**
 * CoherencePanel — Surfaces draft-mode coherence warnings.
 *
 * Hidden in canon mode (changes are diegetic; the engine doesn't
 * second-guess what the DM said happened). Hidden in draft mode too if
 * the settlement has zero warnings.
 */

import { useMemo } from 'react';
import '../../styles/organicDevices.css';
import '../../styles/organicEditStack.css';
import { useStore } from '../../store/index.js';
import { checkDraftEdit } from '../../domain/coherence/checkDraftEdit.js';
import { Surface } from '../organic/Manuscript.jsx';
import { SectionHead } from '../organic/Devices.jsx';

export default function CoherencePanel() {
  const phase      = useStore(s => s.phase);
  const settlement = useStore(s => s.settlement);

  // Memoize the coherence pass so a re-render that doesn't touch the
  // settlement doesn't re-run the (now-pure) structural validator.
  const warnings = useMemo(
    () => (phase === 'draft' && settlement ? checkDraftEdit(settlement) : []),
    [phase, settlement],
  );

  if (phase !== 'draft' || !settlement) return null;
  if (!warnings.length) return null;

  // THE NEW LOOK (LOOK PANELS B 1, part 2; the owner's order of 2026-12-14): a page of the kit, no amber box and no icon.
  // Its section head with the count; each warning a ruled line, a mismatch in the rubric ink where the old drew a red
  // triangle, its suggestions after it as before. Pinned in tests/components/lookPanelsEditStack.test.jsx.
  return (
    <Surface className="lk-page lk-edit-panel">
      <SectionHead>{`Coherence checks · ${warnings.length}`}</SectionHead>
      <ul className="lk-edit-rows">
        {warnings.map((w, i) => <Warning key={i} w={w} />)}
      </ul>
    </Surface>
  );
}

function Warning({ w }) {
  return (
    <li className={w.severity === 'mismatch' ? 'lk-edit-warning lk-edit-warning--mismatch' : 'lk-edit-warning'}>
      <p className="lk-edit-warning__message">{w.message}</p>
      {w.suggestedFixes?.length > 0 && (
        <p className="lk-edit-warning__fixes">
          Suggestions: {w.suggestedFixes.join(' · ')}
        </p>
      )}
    </li>
  );
}
