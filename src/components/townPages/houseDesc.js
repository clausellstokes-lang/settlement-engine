import { institutionDescShown } from '../../domain/display/institutionDescShown.js';

/**
 * townPages/houseDesc.js: AN INSTITUTION'S DESCRIPTION IN THE COLUMN OF THE CHANGE PAGES, for the maker alone (audience owner), through the one shared reader:
 * the pages of names (TownAddingPage.jsx) and the name the mouse is on (nameTold.js) read it here.
 * @param {any} house @param {any} town
 */
export const houseDesc = (house, town) => institutionDescShown(house, town, { audience: 'owner' });
