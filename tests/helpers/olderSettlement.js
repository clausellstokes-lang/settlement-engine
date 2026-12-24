/**
 * tests/helpers/olderSettlement.js: A SETTLEMENT OF THE LAW BEFORE THE ACCOUNT OF GOODS. The same place with the same people, as one saved
 * before is (`tests/generators/pricesStored.test.js` holds that), whose pages read what an institution lacks from its facts, not from a
 * stored answer (`src/domain/display/supplyShown.js`). A new settlement's stored answer is held by `tests/ui/supplySaidOnce.test.jsx`.
 */
import { FORTUNE_LAW_CONFIG_KEY, SIZE_RELATIVE_FORTUNE_LAW_VERSION } from '../../src/domain/fortune/fortuneLaw.js';

/** @template T @param {T} config a birth's own @returns {T} */
export const olderSettlement = (config) => ({ ...config, [FORTUNE_LAW_CONFIG_KEY]: SIZE_RELATIVE_FORTUNE_LAW_VERSION });
