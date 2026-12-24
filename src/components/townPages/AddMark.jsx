import { useEditKit } from '../editKit/EditKitContext.jsx';
import { useTownPagesOpen } from './townPagesOpen.js';
import { useStore } from '../../store/index.js';
import { isCanonSave } from '../../domain/campaign/canon.js';
import { TOWN_PAGE_WORDS } from '../../copy/townPages.js';
import { POWERS_PAGE_OPEN } from './powersPageOpen.js';
import './addingActions.css'; // R1 (d): no adding action at a phone's width

/**
 * THE ADDING ACTIONS' ONE READING (TOWN PAGES 3; TOWN SECOND 2, R1 (b)): whether an adding action is drawn, given the adding
 * pages' door: the edit kit says the maker owns the page, the door stands, and the saved row is held and not canon. WITH OR
 * WITHOUT EDIT MODE (the owner's words of about 05:38 UTC on 2026-12-20: the quill edits what is there; adding is apart from it):
 * what is drawn changes, never what is allowed; the door and every check stay. The dossier reads it with the door it provides
 * (the bookmark's adding action; the Crisis page listed for the maker).
 * @param {import('./townPagesOpen.js').TownPagesDoor | null} door
 * @returns {boolean}
 */
export function useAddMarkShown(door) {
  const kit = useEditKit();
  const saveId = door ? door.saveId : null;
  const canon = useStore((s) => {
    const rows = Array.isArray(s?.savedSettlements) ? s.savedSettlements : [];
    const row = saveId == null ? null : rows.find((r) => r && String(r.id) === String(saveId));
    return row ? isCanonSave(row) : true;
  });
  return !!(kit.owner && door && !canon);
}

/** The page each adding action stands on, its kind and its words (R1: on that page and on no other). Three of the pages change their kind,
 * adding and taking out (REMOVING 1; the owner's words of about 07:56 UTC on 2026-12-22): their lines say so. */
const ADDING_OF = Object.freeze({
  institutions: ['institution', TOWN_PAGE_WORDS.changeInstitutions],
  npcs: ['person', TOWN_PAGE_WORDS.actPerson],
  crisis: ['crisis', TOWN_PAGE_WORDS.changeCrises],
  economics: ['trade', TOWN_PAGE_WORDS.changeTrade],
  rumors: ['rumours:add', TOWN_PAGE_WORDS.actRumour], // RUMOURS EDIT 1: "Add rumour" with the other adding actions
  // THE POWERS' PAGE (the owner's words of 08:21 UTC on 2026-12-22: "Change powers is a new one we'll add to action"): who rules, the
  // government and the powers' names; listed only while that page is open (powersPageOpen.js)
  ...(POWERS_PAGE_OPEN ? { power: ['powers', TOWN_PAGE_WORDS.actPowers] } : null),
  // THE SETTLEMENT ITSELF AND ITS RESOURCES (the owner's orders 98 and 99 of 2026-12-24)
  overview: ['place', TOWN_PAGE_WORDS.changeSettlement],
  resources: ['resources', TOWN_PAGE_WORDS.changeResources],
});

/**
 * THE ADDING ACTION OF A PAGE, FOR THE BOOKMARK (TOWN SECOND 2, R1; the owner's words of about 05:38 UTC on 2026-12-20: "remove
 * them and then add in the bookmark in the appropriate tab abd subtabs actions"): one more line of the bookmark's "Actions",
 * drawn as every other action (organic/DossierRail.jsx `adding`), last and a little apart, carrying the hook `data-town-add`
 * with its kind; pressed, it opens that kind's adding page. Null on any other page, or where no door is handed (the dossier
 * hands one only where the reading above holds).
 * @param {string} tab the page's id
 * @param {import('./townPagesOpen.js').TownPagesDoor | null} door
 */
export function addingActOf(tab, door) {
  const of = door ? ADDING_OF[tab] : null;
  if (!of) return null;
  const [kind, words] = of;
  return { id: `town-add-${kind}`, words, onAction: () => door.open(kind), apart: true, townAdd: kind };
}

/**
 * townPages/AddMark.jsx: THE PLUS MARK, WHICH DRAWS NOTHING NOW (TOWN SECOND 2, R1 (a); the owner's words of about 05:38 UTC on
 * 2026-12-20: "I have an issue with the + buttons just sitting at the top of pages in the dossier ... remove them"). Every plus
 * left the pages; the adding actions stand in the bookmark (`addingActOf`). The calls that stand in the tabs' files are dead
 * and listed for the merger (FOR THE LIST TO FIX AFTERWARDS, the lane's STATE).
 * @param {{ kind: string, label: string }} _props
 */
export default function AddMark(_props) {
  return null;
}

/** The adding pages' door, for a readers' page that asks it beside the plus with one import (TOWN PAGES 4: NPCsTab.jsx). */
export { useTownPagesOpen };
