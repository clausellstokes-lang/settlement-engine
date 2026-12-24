/**
 * domain/townEdit/kindTable.js: THE TABLE OF THE KINDS OF TOWN CHANGE (TOWN PEOPLE 1, unit P0).
 *
 * Every kind of change the town editor knows is ONE LINE here, added by the builder of that kind:
 *
 *   export { default as addPerson } from './addPerson.js';
 *
 * The export's name is free; the door finds a kind by the `kind` word on its module's default
 * export (see door.js, TownChangeKind), and two modules may never carry the same word. Keep each
 * line alone and in no particular order: the merger joins the builders' lines one by one.
 *
 * Nothing else goes in this file.
 */
export { default as addPerson } from './addPerson.js';
export { default as removePerson } from './removePerson.js';
export { default as setPersonAttribute } from './personAttribute.js';
export { default as houseAdd } from './houseAdd.js';
export { default as houseRemove } from './houseRemove.js';
export { addExport, removeExport, addImport, removeImport } from './houseGoods.js';
export { addCrisis, removeCrisis } from './houseCrisis.js';
export { changePlace, changeResource } from './placeChange.js';
export { default as houseBacks } from './houseBacks.js';
export { default as powerRename } from './powerRename.js';
export { default as governmentRename } from './governmentRename.js';
export { default as rulerChoose } from './rulerChoose.js';
export { default as governmentChoose } from './governmentChoose.js';
export { default as rumourEdit } from './rumourEdit.js';
export { eventRemoval, tensionRemoval, tieRemoval, quarrelRemoval } from './removeEntry.js';
export { default as setTie } from './setTie.js';
export { default as setQuarrel } from './setQuarrel.js';
