/**
 * components/edit/nameTakenLine.js — CUT-3 (point 124d; K12-S21, K12-S22): THE ONE WORDING of a refused person's name, for every
 * door that says it (the card editor's refusal box; the Library's "Edit names" row). The refusal itself is the domain's
 * (`domain/personRename.js :: personRenameCollision`): this only words what the new name already names, a stored name (`held`:
 * whose kind) or a printed form of another entity (whose name). Copy only: it imports the copy reader and nothing else.
 */
import { t } from '../../copy/index.js';

/**
 * @param {{ name: string, held: boolean, holder: string, kind: string }} collision the domain's refusal
 * @param {string} field what the door calls the field ("Name" on a card; "the name" in a row)
 * @returns {string}
 */
export function nameTakenLine(collision, field) {
  return collision.held
    ? t('edit.dialog.refusalNameHeld', { name: collision.name, who: t(`edit.dialog.nameHolder.${collision.kind}`), field })
    : t('edit.dialog.refusalNameForm', { name: collision.name, holder: collision.holder, field });
}

/**
 * The same refusal at a door that gives a NEW person a name (K12-S22 (3), K12-S23: the add-person decree; the event composer):
 * the domain's `personNamingCollision`, worded.
 * @param {{ name: string, held: boolean, holder: string, kind: string }} collision @returns {string}
 */
export function namingTakenLine(collision) {
  return collision.held
    ? t('edit.dialog.namingRefusedHeld', { name: collision.name, who: t(`edit.dialog.nameHolder.${collision.kind}`) })
    : t('edit.dialog.namingRefusedForm', { name: collision.name, holder: collision.holder });
}
