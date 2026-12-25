/**
 * townPages/carryHides.js: THE HIDES CARRIED AFTER A RECORD THAT RENAMES HAS LANDED (TOWN SECOND 7 and 8; moved here whole from
 * TownPowersPage.jsx by UNDO 1, since taking a rename back renames the same cards the other way). The saved row read again: a hide
 * written at a card's old address is closed at the card's address in the town just written, through the eye's one door.
 */
import { saves } from '../../lib/saves.js';
import { writeShareVeil } from '../../domain/display/galleryVeil.js';
import { closeCardEyes } from '../editKit/editKitState.js';
import { renameSaveCheck, writingsOf } from './renameHides.js';
import { tellBroken } from '../../lib/brokenDossier.js';

/**
 * A FIELD HIDE (the chair's ruling on S1) is carried as a hide of its whole card, so the card is closed at its new addresses (it hides
 * more, never less). @param {unknown} late
 */
export function hidesAsCards(late) {
  const asCards = writingsOf(late).filter((w) => w.type === 'field' && w.hidden).map((w) => ({ address: `card:${w.kind}:${w.id}`, hidden: true }));
  return asCards.length
    ? writeShareVeil(null, [...writingsOf(late).filter((w) => w.type !== 'field').map((w) => ({ address: w.address, hidden: w.hidden })), ...asCards])
    : late;
}

/**
 * @param {() => any} get the store's own reader @param {string | number} saveId
 * @param {{ baseTown: unknown, steps: any[] }} due the town the write began from, and its steps
 * @returns {Promise<true | false | 'gone'>} true where nothing is left to carry, 'gone' where the read finds no row
 */
export async function carryHides(get, saveId, due) {
  try {
    const again = await saves.read(saveId);
    if (!again || typeof again !== 'object') return 'gone';
    const late = again.gallery_member_overrides ?? null;
    const check = renameSaveCheck(hidesAsCards(late), due.baseTown, due.steps);
    if (check.refuse !== null) return false;
    get().updateSavedSettlement?.(saveId, { gallery_member_overrides: late });
    // THE RECORD HAS LANDED: the cards stand at these addresses now, so nothing this carry closed is asked open again
    await closeCardEyes(saveId, check.close, late,
      { takeBack: false, onAnswer: (answer) => { get().updateSavedSettlement?.(saveId, { gallery_member_overrides: answer }); } });
  } catch (error) {
    tellBroken('share.hides', error, due.steps?.at(-1)?.town?.settlement?._seed);
    return false;
  }
  return true;
}
