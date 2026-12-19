/**
 * THE DRAWN BIRTH THROUGH THE DOOR'S OWN RUN, for the cases that pin a drawn trait of an added person.
 *
 * MOVED BY THE TWENTY-THIRD CHAIR'S RULING OF 17:05 UTC ON 2026-12-19, (PB), passed at 17:25 UTC: the door's add-person is
 * blank (a person the maker adds by hand starts with only what the maker gives), and the whole birth is an institution's own
 * face's alone (houseAdd.js through addPerson.js :: addDrawnPerson). A case that held what the add draws now holds it here,
 * on the same towns, the same changes and the same assertions: the door's own run (door.js :: runTownChange, its refusals,
 * its copy and its delta checks) over a table whose `add-person` is the drawn birth.
 */
import { runTownChange } from '../../../src/domain/townEdit/door.js';
import { addDrawnPerson } from '../../../src/domain/townEdit/addPerson.js';

const DRAWN = new Map([['add-person', { kind: 'add-person', apply: addDrawnPerson }]]);

/** The drawn birth as the door would run it. @param {unknown} save @param {unknown} change */
export const applyDrawnAdd = (save, change) => runTownChange(DRAWN, save, change);
