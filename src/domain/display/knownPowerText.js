/**
 * domain/display/knownPowerText.js: A POWER'S OWN TEXT AS A READER HAS IT, before the settlement is shared: the forge's words as the page prints them,
 * less what weighs the power (gmOnly.js); a text the maker wrote themselves whole. The maker's look at the page as a reader asks it, and the save, which
 * draws the words once and ships them, so that the page a reader opens prints them as they come (components/new/publicProseCompose.js).
 */
import { powerDescShownOf } from '../dossier/powerStrata.js';
import { isEdited } from '../userEdits.js';
import { powerTextForReader } from './gmOnly.js';
import { isMakersWords } from './makersWords.js';

/** @param {any} settlement @param {any} faction the power's row @returns {string} */
export function knownPowerText(settlement, faction) {
  const desc = typeof faction?.desc === 'string' ? faction.desc : '';
  if (!desc.trim() || isMakersWords(settlement, desc) || isEdited(faction, 'desc')) return desc;
  return powerTextForReader(powerDescShownOf(settlement, faction, desc));
}
