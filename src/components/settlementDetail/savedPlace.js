/**
 * settlementDetail/savedPlace.js: WHERE THE SAVED SETTLEMENT'S OWN PAGE STANDS (SAVED ON CREATE; the owner's words of 2026-12-25, "from that
 * moment you saved, you unlock all of the functionality as if you are viewing the settlement from the library view"). One page, two places:
 *
 *   IN THE LIBRARY it has an address of its own, and its two previews (as a reader, of a version) have theirs under it.
 *   ON CREATE (generate/SavedOnCreate.jsx provides `true`) it stands in the made draft's place and the address stays Create's. A preview is
 *   then one more history entry of that same address, marked in the entry's state (`savedPreview`), so that Back leaves it as in the Library.
 *   The mark is carried by the entries the preview's own tabs add (hooks/useScreenSteps.js :: nextEntry), and goes with "Exit preview".
 */
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from 'react';
import { leaveGuardNow, navigate, replacePath, useRoute } from '../../hooks/useRoute.js';
import { nextEntry, screenHere } from '../../hooks/useScreenSteps.js';
import { viewToPath } from '../../lib/routes.js';

/** @typedef {'preview' | 'version'} PreviewKind */

const OnCreate = createContext(/** @type {boolean | string} */ (false));
/** Its value: the save's id, or `true` where a case names none. */
export const OnCreateProvider = OnCreate.Provider;
/** Whether the saved settlement's page stands on Create. */
export const useStandsOnCreate = () => useContext(OnCreate) !== false;
/** The id of the saved settlement whose page stands on Create; null elsewhere. Its sheet takes its edge by it (lib/edgeTurn.js). */
export const useSavedOnCreateId = () => { const id = useContext(OnCreate); return typeof id === 'string' ? id : null; };

const MARKED = 'sf:saved-preview';
const markNow = () => (typeof window === 'undefined' ? null : window.history.state?.savedPreview ?? null);
/** The mark as one word, so that a reader of it changes only when it does. */
const markWord = () => { const m = markNow(); return m ? `${m.kind}|${m.of}` : ''; };
const subscribe = (/** @type {() => void} */ on) => {
  window.addEventListener('popstate', on);
  window.addEventListener(MARKED, on);
  return () => { window.removeEventListener('popstate', on); window.removeEventListener(MARKED, on); };
};
const tell = () => window.dispatchEvent(new Event(MARKED));

/** The entry's state without the dossier's own screen, which another dossier writes for itself. @param {any} state */
function withoutDossier(state) {
  const { dossier: _dossier, ...screens } = state.screens || {};
  return { ...state, screens };
}

/** A preview asked for on Create: the leave guard is asked first, as `navigate` asks it. @param {string} saveId @param {PreviewKind} kind */
function openOnCreate(saveId, kind) {
  const guard = leaveGuardNow();
  if (guard && guard(() => openOnCreate(saveId, kind)) === false) return;
  window.history.pushState(withoutDossier(nextEntry({ savedPreview: { kind, of: String(saveId), screen: screenHere('dossier') } })), '');
  tell();
  window.scrollTo(0, 0);
}

/** Takes the mark off this entry; the settlement's own page stands on it again, on the tab the preview was opened from. */
function closeOnCreate() {
  const mark = markNow();
  if (!mark) return;
  const { savedPreview: _mark, ...state } = window.history.state;
  const bare = withoutDossier(state);
  // the screens behind this entry: the page's own, the preview's entry, and the tabs opened inside the preview
  const dossier = mark.screen && { ...mark.screen, n: mark.screen.n + 1 + (screenHere('dossier')?.n || 0) };
  window.history.replaceState(dossier ? { ...bare, screens: { ...bare.screens, dossier } } : bare, '');
  tell();
}

/** What opens a preview from the settlement's own page. @returns {(saveId: string, kind: PreviewKind) => void} */
export function useOpenPreview() {
  const onCreate = useStandsOnCreate();
  return useCallback((saveId, kind) => {
    if (onCreate) openOnCreate(saveId, kind);
    else navigate('settlements', { params: { id: saveId, [kind]: true } });
  }, [onCreate]);
}

/**
 * Whether the place asks for this preview, and what puts the settlement's own page back there.
 * @param {string | null} saveId @param {PreviewKind} kind
 */
export function usePreviewPlace(saveId, kind) {
  const onCreate = useStandsOnCreate();
  const route = useRoute();
  const mark = useSyncExternalStore(subscribe, markWord, () => '');
  const asked = onCreate
    ? saveId != null && mark === `${kind}|${saveId}`
    : route?.view === 'settlements' && /** @type {any} */ (route)?.params?.[kind] === true;
  return useMemo(() => ({
    asked,
    leave: () => {
      if (onCreate) closeOnCreate();
      else if (saveId) replacePath(viewToPath('settlements', { id: saveId }));
    },
  }), [asked, onCreate, saveId]);
}
