import { useEffect, useLayoutEffect, useMemo } from 'react';
import { useStore } from '../../store/index.js';
import { TOWN_EDIT_KEY_NAME, forgetLastChange, lastChangeOf, rowOfSave, standOnPage, stillHeld, viewerOf } from '../../store/lastChange.js';
import { pressLastChange } from './pressLastChange.js';
import { UNDO_WORDS as W } from '../../copy/undo.js';

/**
 * lastChange/useUndoLine.js: THE BOOKMARK'S ONE LINE "UNDO", THEN "REDO" (UNDO 1). It reads the one key (`store/lastChange.js`) and the
 * row it belongs to, and answers the line as the bookmark draws every other, or null where there is nothing to take back. A change the
 * row no longer holds is forgotten at once, so the line never offers what cannot be done.
 */

/** The pointer's press takes no words out of the field that is being written in. @param {{ preventDefault: () => void }} e */
const keepField = (e) => e.preventDefault();

/**
 * @param {{ saveId: string | number | null, page: string, open: boolean,
 *   handed: { undone: boolean, working?: boolean, press: () => void } | null }} props
 *   saveId: the maker's own saved settlement, or null where the line is not drawn at all; page: the page's own name; open: a page that
 *   changes things stands there; handed: that page's last press not yet saved
 */
export function useUndoLine({ saveId, page, open, handed }) {
  const change = useStore((s) => lastChangeOf(s));
  const row = useStore((s) => { const held = lastChangeOf(s); return held ? rowOfSave(s, held.saveId) : null; });
  const viewer = useStore(viewerOf);
  // while a Save is being written the row is ahead of the server: the change is judged once the write has landed or been laid back
  const writing = useStore((s) => !!s[TOWN_EDIT_KEY_NAME]?.inFlight);
  useLayoutEffect(() => { standOnPage(page); }, [page]);

  const holds = useMemo(() => !!change && change.ownerId === viewer && stillHeld(change, row), [change, row, viewer]);
  const gone = !!change && !change.working && !writing && !holds;
  useEffect(() => { if (gone) forgetLastChange((fn) => useStore.setState(fn)); }, [gone]);

  if (saveId == null) return null;
  if (handed) {
    return { id: 'undo', words: handed.undone ? W.redo : W.undo, title: (handed.undone ? W.redoOn : W.undoOn)(page),
      onAction: handed.press, disabled: !!handed.working, onMouseDown: keepField };
  }
  if (open || !change || !holds || String(saveId) !== change.saveId) return null;
  return { id: 'undo', words: change.undone ? W.redo : W.undo, title: (change.undone ? W.redoOn : W.undoOn)(change.page || page),
    onAction: () => pressLastChange(useStore.getState, (fn) => useStore.setState(fn)), disabled: change.working, onMouseDown: keepField,
    reason: change.failed ? (change.undone ? W.notRedone : W.notUndone) : null };
}
