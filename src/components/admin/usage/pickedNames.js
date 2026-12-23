/**
 * pickedNames.js - the names behind the codes of names_picked, read from the site's own catalogues. Loaded late, by the
 * developer page alone. A code is the name in small letters and digits, everything else one underline.
 */
import { BASE_POWER_WORDS } from '../../../data/basePowerNames.js';
import { BLOCS } from '../../../data/blocNames.js';
import { ALL_GOVERNMENT_NAMES, printedGovernmentName } from '../../../data/governmentGrid.js';
import { SUPPLY_CHAIN_NEEDS } from '../../../data/goods/chains.js';
import { RESOURCE_DATA } from '../../../data/goods/identity.js';
import { STRESS_TYPE_MAP } from '../../../data/stressTypes.js';
import { crisisNamePrinted } from '../../../domain/display/crisisNamePrinted.js';
import { goodNamePrinted } from '../../../domain/display/goodNamesPrinted.js';
import { institutionDisplayName } from '../../../domain/display/institutionDisplayName.js';
import { ALL_CATALOG_NAMES } from '../../../domain/institutions/institutionCategory.js';
import { GOOD_CATALOG } from '../../../domain/region/goodsCatalog.js';
import { slugify } from '../../../kernel/slugify.js';

/** The code of a name; a code is read by it too, as an outer underline may stand on it or not. @param {unknown} name */
export const codeOf = (name) => slugify(name, { sep: '_', max: 64 });

/** @returns {Map<string, string>} the kind and the code, joined by a colon, and the name as the site prints it */
export function pickedNames() {
  const names = new Map();
  /** @param {string} kind @param {Iterable<unknown>} said every name and key it may be coded from @param {unknown} printed */
  const add = (kind, said, printed) => {
    for (const s of said) {
      const code = codeOf(s);
      if (code && !names.has(`${kind}:${code}`)) names.set(`${kind}:${code}`, String(printed));
    }
  };
  for (const name of ALL_CATALOG_NAMES) add('institution', [name, institutionDisplayName(name)], institutionDisplayName(name));
  const goods = [
    ...Object.values(SUPPLY_CHAIN_NEEDS).flatMap((need) => (need.chains || []).flatMap(({ outputs }) => outputs || [])),
    ...Object.values(RESOURCE_DATA).flatMap((r) => r.tradeGoods || []), ...Object.values(GOOD_CATALOG).map((g) => g.label),
  ];
  for (const good of goods) add('good', [good, goodNamePrinted(good)], goodNamePrinted(good));
  for (const [type, crisis] of Object.entries(STRESS_TYPE_MAP)) add('crisis', [type, crisis.label, crisisNamePrinted(crisis.label)], crisisNamePrinted(crisis.label));
  for (const name of ALL_GOVERNMENT_NAMES) add('government', [name], printedGovernmentName(name));
  for (const name of Object.keys(BASE_POWER_WORDS)) add('ruler', [name], name);
  for (const power of BLOCS) add('ruler', [power.name || power.was, power.was], power.name || power.was);
  return names;
}
