/**
 * settlement/VersionPreview.jsx: A VERSION OF THE SETTLEMENT, READ AS IT WAS (VERSIONS, 2026-12-24): the maker's own dossier drawn from the version's
 * state (dossier/PastDossier.jsx), to read only. The bar says "Preview" and which one; the bookmark holds "Exit preview" and "Restore", and at a
 * phone's width "Exit preview" alone, but for an enhancement's two versions: each is the way back from the other, and a phone has no "Undo". "Restore" acts at once and asks nothing: "Undo" takes it back.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { VERSIONS as W, VERSION_REFUSALS } from '../../copy/versions.js';
import { usedTool } from '../../lib/usage.js';
import { rememberChange } from '../../store/lastChange.js';
import PastDossier from '../dossier/PastDossier.jsx';
import WholeDossier from '../dossier/WholeDossier.jsx';
import { tagOf, wordsOf } from './versionsView.js';
import { tellBroken } from '../../lib/brokenDossier.js';

const set = (/** @type {(draft: any) => void} */ fn) => useStore.setState(fn);

/**
 * @param {{ shown: import('./versionPreview.js').Shown, hookNames: any, onExit: () => void }} props
 */
export default function VersionPreview({ shown, hookNames, onExit }) {
  const { saveId, version, copy, state } = shown;
  const phone = useIsMobile(601);
  const [busy, setBusy] = useState(false);
  const [refusal, setRefusal] = useState(/** @type {string | null} */ (null));
  const live = useRef(true);
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  const past = useMemo(() => ({ ...state, hookNames }), [state, hookNames]);

  const acts = useMemo(() => {
    const restore = async () => {
      setBusy(true);
      setRefusal(null);
      /** @type {{ told: string, before?: any, after?: any }} */ let done = { told: 'refused' };
      try {
        const [{ layWholeState }, { layVersion }] = await Promise.all([import('../../store/wholeStateWrite.js'), import('../../domain/versions/layVersion.js')]);
        done = await layWholeState(useStore.getState, set, saveId, (row) => layVersion(copy, row), { landed: onExit });
      } catch (error) { tellBroken('edit.version', error, past.settlement?._seed); /* the road did not load: nothing was written */ }
      if (done.told === 'done') {
        rememberChange(useStore.getState, set, saveId, { road: 'version', before: done.before, after: done.after, version: { at: version.at, name: version.name, kind: version.kind } });
        usedTool('versions', 'restored', { part: version.kind === 'before' ? 'before' : version.kind === 'enhanced' ? 'enhanced' : undefined });
        return;
      }
      if (done.told === 'same') { usedTool('versions', 'preview_end'); onExit(); return; } // nothing was written: the preview is left, and that is all
      usedTool('versions', 'failed');
      if (!live.current) return;
      setBusy(false);
      setRefusal(done.told === 'waiting' ? VERSION_REFUSALS.waiting : VERSION_REFUSALS.not_restored);
    };
    const leave = { id: 'version-exit', words: W.exit, onAction: () => { usedTool('versions', 'preview_end'); onExit(); }, disabled: busy };
    return phone && !tagOf(version) ? [leave] : [leave, { id: 'version-restore', words: busy ? W.restoring : W.restore, onAction: restore, disabled: busy, reason: refusal, answersHere: true }];
  }, [phone, busy, refusal, onExit, saveId, copy, version, past]);

  return (
    <div data-version-preview="">
      <WholeDossier settlement={past.settlement}><PastDossier state={past} acts={acts} word={`${W.preview} · ${wordsOf(version)}`} /></WholeDossier>
    </div>
  );
}
