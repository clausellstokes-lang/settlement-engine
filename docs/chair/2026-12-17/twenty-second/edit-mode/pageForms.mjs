// (B) (EDIT MODE 15) Prints, for every name the page can label (the catalogue's names, the display table's, the plurals' and the
// cultures' rows), every form the page prints for a house of that name (veilWithheld.js :: houseFormsOf: its label and its names
// in each culture), as SQL rows for 225.
import { ALL_CATALOG_NAMES } from '../../../../../src/domain/institutions/institutionCategory.js';
import { INSTITUTION_DISPLAY_NAMES, HOUSE_LABEL_PLURALS, institutionHouseLabel } from '../../../../../src/domain/display/institutionDisplayName.js';
import { HOUSE_NAMES_BY_CULTURE } from '../../../../../src/data/houseNamesByCulture.js';
import { houseNameFormsOf } from '../../../../../src/domain/display/churchLinesElsewhere.js';
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const keys = [...new Set([...ALL_CATALOG_NAMES, ...Object.keys(INSTITUTION_DISPLAY_NAMES), ...Object.keys(HOUSE_LABEL_PLURALS), ...Object.keys(HOUSE_NAMES_BY_CULTURE)])].sort();
const rows = keys.map((k) => [k, [...new Set([institutionHouseLabel(k), ...houseNameFormsOf(k)].filter((f) => typeof f === 'string' && f.trim() && f !== k))]])
  .filter(([, f]) => f.length).map(([k, f]) => `(${q(k)}, array[${f.map(q).join(', ')}])`);
process.stdout.write(rows.join(',\n           '));
