// Prints the catalogue's names with their catalogue ids, as the simulator builds a pattern's id set from them
// (processorMatch.js :: processorPatternIdSet: every name of ALL_CATALOG_NAMES, its id by catalogIdForName), as SQL rows for 225.
import { ALL_CATALOG_NAMES } from '../../../../../src/domain/institutions/institutionCategory.js';
import { catalogIdForName } from '../../../../../src/data/institutionalCatalog.js';
const q = (s) => `'${String(s).replace(/'/g, "''")}'`;
const rows = ALL_CATALOG_NAMES.map((n) => [catalogIdForName(n), n]).filter(([id]) => id).map(([id, n]) => `(${q(id)}, ${q(n)})`);
process.stdout.write(rows.join(',\n                 '));
