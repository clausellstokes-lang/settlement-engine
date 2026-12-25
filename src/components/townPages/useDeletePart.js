import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../store/index.js';
import { applyTownEditChange, beginTownEdit, cancelTownEdit } from '../../store/townEditSession.js';
import { tellBroken } from '../../lib/brokenDossier.js';
import { saveRemoval } from './partRemoval.js';
import { removalStepOf } from '../../domain/townEdit/removalStep.js';
import { deletePartQuestion } from '../../copy/townPages.js';
import { summary } from './changeSummary.js';
import { toldWhole } from './toldWhole.js';

/**
 * townPages/useDeletePart.js: "DELETE" FOR THE PAGE OF ONE PART (REMOVING 1, (q) and (r)), behind the section every such page draws last:
 *
 *   const del = useDeletePart({ saveId, address, name });
 *   {del && <DeleteChoice question={del.question} yes={del.yes} disabled={del.working} onChoose={del.choose} />}
 *   {del?.told && <WhatChanges told={del.told} />}      ... beside it, under "What changes"
 *   del.refused: a code for `refusalLine`; while `del.yes`, the page's Save is `await del.save()`
 *
 * "Yes" works the deletion on the town editor's working copy and tells what goes along; "No" throws the copy away. Nothing is written until
 * `save`, which answers as `saveRemoval` does (both halves as they stood, for a press that takes it back). Null where the part is not one
 * that is deleted whole. The copy is thrown away with the page.
 * @param {{ saveId: string | number, address: string, name?: string }} props
 */
export function useDeletePart({ saveId, address, name = '' }) {
  const step = useMemo(() => removalStepOf(address), [address]);
  const [state, setState] = useState(/** @type {{ yes: boolean, working: boolean, refused: null | { code: string, detail?: unknown }, told: null | import('./WhatChanges.jsx').Told }} */ ({ yes: false, working: false, refused: null, told: null }));
  const ours = useRef(false);
  const get = useStore.getState;
  const set = useStore.setState;
  const drop = useCallback(() => { if (ours.current) cancelTownEdit(get, set); ours.current = false; }, [get, set]);
  useEffect(() => drop, [drop]);

  const choose = useCallback(async (/** @type {boolean} */ yes) => {
    if (!step) return;
    drop();
    if (!yes) { setState({ yes: false, working: false, refused: null, told: null }); return; }
    const begun = beginTownEdit(get, set, saveId);
    if (!begun.ok) { setState({ yes: false, working: false, refused: { code: begun.code }, told: null }); return; }
    ours.current = true;
    setState({ yes: true, working: true, refused: null, told: null });
    const before = get().townEdit.base.settlement;
    try {
      const done = await applyTownEditChange(get, set, step);
      if (!ours.current) return;
      if (!done.ok) { drop(); setState({ yes: false, working: false, refused: { code: done.code, detail: done.detail }, told: null }); return; }
      const after = get().townEdit.steps[0].town.settlement;
      const itself = (/** @type {any} */ l) => l.op === 'remove' && l.cause === 'removed' && l.thing.id === step.id;
      setState({ yes: true, working: false, refused: null, told: toldWhole(done, itself, before, after, summary) });
    } catch (error) {
      drop();
      setState({ yes: false, working: false, refused: { code: 'refused' }, told: null }); tellBroken('edit.page', error, before?._seed);
    }
  }, [step, drop, get, set, saveId]);

  const save = useCallback(async () => {
    setState((s) => ({ ...s, working: true, refused: null }));
    const seed = get().townEdit?.base?.settlement?._seed;
    const done = await saveRemoval(get, set).catch((error) => {
      tellBroken('edit.page', error, seed);
      return { ok: /** @type {const} */ (false), code: 'save_failed' };
    });
    if (done.ok) ours.current = false;
    setState((s) => ({ ...s, working: false, refused: done.ok ? null : { code: done.code } }));
    return done;
  }, [get, set]);

  return step ? { ...state, question: deletePartQuestion(step.kind, name), choose, save } : null;
}
