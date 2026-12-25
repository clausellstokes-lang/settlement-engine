import { personOf } from '../new/tabs/peopleView.js';
import { cardFirstOfWeights } from '../../domain/display/cardStandingRead.js';
import { institutionDescShown } from '../../domain/display/institutionDescShown.js';
import { institutionDisplayNameShownIn, institutionHouseLabelShownIn } from '../../domain/display/institutionDisplayNameShown.js';
import { nameMarkPrinted } from '../../domain/display/institutionDisplayName.js';
import { houseNameShownIn } from '../../domain/display/churchLinesElsewhere.js';
import { curly, withStop } from '../../domain/display/townText.js';
import { upperFirst } from '../../domain/display/labelCase.js';
import { powerDescShownOf } from '../../domain/dossier/powerStrata.js';
import { nameOf } from '../../domain/rulingPower.js';
import { powerNameListed } from '../../domain/display/powerOwnName.js';
import { powerNameWithArticle } from '../../data/people/powerSentenceName.js';
import { orderByName } from '../../design/organic/lookOrder.js';

/**
 * townPages/nameTold.js: WHAT THE COLUMN TELLS OF A NAME OF THE SETTLEMENT (WHAT CHANGES, 2026-12-25), on the pages where a name is found while one
 * writes and on the page of who an institution backs: what its own page says first of it, and nothing of our own. An NPC by their title and the powers they
 * lead, an institution and a power by their description. The names of the pages that change a kind have their own (heldNames.js :: heldTold).
 */

const list = (/** @type {unknown} */ v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []);

/**
 * What the engine works out of a person: the title as their own card prints it (a ruler by the ruler's title, anyone else by their role), and whom they lead; each
 * begins with a capital. @param {any} card @param {any} town @returns {{ title: string, standing: string }}
 */
export function personSaid(card, town) {
  const own = personOf(card, { page: town, town, reader: false, placeNames: null, canAuthorNpc: false, editMode: false });
  const standing = orderByName(cardFirstOfWeights(card, town), (p) => p.power)
    .map((p) => upperFirst(`first of ${powerNameWithArticle(p.power)}${p.weightHere ? `, ${p.weightHere}` : ''}`)).join('; ');
  return { standing: String(standing), title: String(upperFirst(String(own.titled || own.nativeRole || (typeof card.title === 'string' ? card.title : '')))) };
}
/** The two in one line. @param {{ title: string, standing: string }} said */
export const personLine = ({ title, standing }) => [title, standing].filter(Boolean).map(withStop).join(' ');

/** The key of a name that is found: its group and its name as the list prints it. @param {{ group: string, name: string }} found */
export const foundKey = ({ group, name }) => `${group}:${name}`;

/**
 * @param {any} town @param {string} key a found name's (`foundKey`)
 * @returns {null | { name: string, desc: string, needs: string[], notes: string[], facts: Array<[string, string]> }} null where the settlement says nothing of it
 */
export function nameTold(town, key) {
  const at = key.indexOf(':');
  const [group, name] = [key.slice(0, at), key.slice(at + 1)];
  /** Whether a stored name is the one the list prints, which may turn its marks. @param {unknown} stored */
  const isIt = (stored) => typeof stored === 'string' && curly(stored) === curly(name);
  const told = (/** @type {unknown} */ desc) => (typeof desc === 'string' && desc.trim() ? { name, desc: desc.trim(), needs: [], notes: [], facts: /** @type {Array<[string, string]>} */ ([]) } : null);
  switch (group) {
    case 'NPCs': { const card = list(town?.npcs).find((p) => isIt(p.name)); return card ? told(personLine(personSaid(card, town))) : null; }
    case 'Institutions': {
      const house = list(town?.institutions).find((i) => {
        const shown = institutionHouseLabelShownIn(String(i.name), town);
        return [i.name, shown, nameMarkPrinted(String(shown || '')), houseNameShownIn(i.name, town), institutionDisplayNameShownIn(String(i.name), town)].some(isIt);
      });
      return house ? told(institutionDescShown(house, town, { audience: 'owner' })) : null;
    }
    case 'Powers': {
      const row = list(town?.powerStructure?.factions).find((f) => isIt(nameOf(f)) || isIt(powerNameListed(town, nameOf(f))));
      return row ? told(powerDescShownOf(town, row, row.desc)) : null;
    }
    default: return null;
  }
}
