import Button from '../primitives/Button.jsx';
import { useEditKit } from '../editKit/EditKitContext.jsx';
import { useTownPagesOpen } from './townPagesOpen.js';
import { useStore } from '../../store/index.js';
import { isCanonSave } from '../../domain/campaign/canon.js';
import '../../styles/editKit.css';

/** The button's own look cleared, so the kit's mark sheet draws it, as the kit's own marks are drawn (PartMarks.jsx). */
const MARK_DRAWN = Object.freeze({ display: undefined, alignItems: undefined, justifyContent: undefined, gap: undefined,
  minHeight: undefined, padding: undefined, border: undefined, borderRadius: undefined, '--sf-btn-bg': undefined,
  color: undefined, fontFamily: undefined, fontSize: undefined, fontWeight: undefined, cursor: undefined, opacity: undefined,
  boxShadow: undefined, transition: undefined, whiteSpace: undefined });

/** The plus: one outline drawing on the kit's 24 grid at the kit's stroke, in the ink of the words around it. */
function Plus() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false" data-mark="plus">
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

/**
 * townPages/AddMark.jsx: THE PLUS MARK that opens an adding page (TOWN PAGES 1; the owner's words: "In the institution tab,
 * somewhere appropriate, they can have a (+) symbol"). Drawn on the maker's own saved page alone, with Edit mode on, on a town
 * that is not canon (the door refuses a canon town), and only where the dossier provides the adding pages' door. Anywhere else
 * it draws nothing: no mark, no word, no name.
 * @param {{ kind: string, label: string }} props
 */
export default function AddMark({ kind, label }) {
  const kit = useEditKit();
  const door = useTownPagesOpen();
  const saveId = door ? door.saveId : null;
  const canon = useStore((s) => {
    const rows = Array.isArray(s?.savedSettlements) ? s.savedSettlements : [];
    const row = saveId == null ? null : rows.find((r) => r && String(r.id) === String(saveId));
    return row ? isCanonSave(row) : true;
  });
  if (!kit.owner || !kit.editing || !door || canon) return null;
  return (
    <Button variant="ghost" style={MARK_DRAWN} className="ek-mark ek-mark--add" aria-label={label} title={label} data-town-add={kind}
      onClick={() => door.open(kind)}>
      <Plus />
    </Button>
  );
}
