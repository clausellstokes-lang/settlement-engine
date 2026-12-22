/**
 * domain/editKit/kinds/index.js: EVERY TAB'S KINDS OF PART, IN ONE PLACE (EDIT TABS 1). The kit's `PART_KINDS` takes them by
 * one import, so each tab hung adds its own file here and never touches the kit's file again.
 */
import { NPC_KINDS } from './npcs.js';
import { RELATIONSHIP_KINDS } from './relationships.js';
import { OVERVIEW_KINDS } from './overview.js';
import { POWER_KINDS } from './power.js';
import { DEFENSE_KINDS } from './defense.js';
import { ECONOMICS_KINDS } from './economics.js';
import { HOOK_KINDS } from './hooks.js';

/** @type {Readonly<Record<string, import('../partFields.js').PartKind>>} */
export const TAB_KINDS = Object.freeze({ ...NPC_KINDS, ...RELATIONSHIP_KINDS, ...OVERVIEW_KINDS, ...POWER_KINDS, ...DEFENSE_KINDS, ...ECONOMICS_KINDS, ...HOOK_KINDS });
