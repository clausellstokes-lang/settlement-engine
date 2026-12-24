/**
 * data/serviceCatalogKey.js: which menu of services an institution's name stands for. It lies with the data because the forge and the account of
 * goods both ask it (`generators/services/institutionServices.js` exports it on).
 */
import { INSTITUTION_SERVICES } from './tradeGoodsData.js';
import { LOCALE_SERVICE_OVERRIDES } from './servicesData.js';

/** A name's words of more than two letters, lower-cased. @param {string} name @returns {string[]} */
const tokensOf = (name) => name.toLowerCase().split(/[\s'(),/-]+/).filter((token) => token.length > 2);
/** The menu's keys, each with its words; and by its lower-cased name, the first of two that read alike. */
const SERVICE_KEY_TOKENS = Object.keys(INSTITUTION_SERVICES).map((key) => /** @type {const} */ ([key, tokensOf(key)]));
/** @type {Map<string, string>} */
const SERVICE_KEY_LOWERED = new Map(SERVICE_KEY_TOKENS.map(([key]) => /** @type {const} */ ([key.toLowerCase(), key])).reverse());

/**
 * The catalog key an institution NAME resolves to — the one resolver (RS-20, chair grant
 * 2026-10-30). Precedence: a dedicated INSTITUTION_SERVICES entry (exact name,
 * case-insensitive) always wins; LOCALE_SERVICE_OVERRIDES only redirects a name with NO
 * dedicated entry; the token-overlap fuzzy match is the last resort. Pure: no RNG, no
 * state. getServicesForInstitution resolves through it, and ServicesTogglePanel imports it
 * so a toggle is keyed by the menu the generator will actually read.
 * @param {string} instName
 * @returns {string|null}
 */
export function resolveServiceCatalogKey(instName) {
  const localeKey = LOCALE_SERVICE_OVERRIDES[instName.toLowerCase()];
  const _exactKey = SERVICE_KEY_LOWERED.get(instName.toLowerCase());
  let resolvedKey = _exactKey || (localeKey && INSTITUTION_SERVICES[localeKey] ? localeKey : null);
  if (!resolvedKey) {
    const queryTokens = tokensOf(instName);
    let bestKey = null,
      bestScore = 0;
    for (const [candidateKey, candidateTokens] of SERVICE_KEY_TOKENS) {
      let score = 0;
      for (const candidateToken of candidateTokens)
        for (const queryToken of queryTokens)
          queryToken === candidateToken
            ? (score += 2)
            : ((candidateToken.length > 3 && queryToken.startsWith(candidateToken)) ||
                (queryToken.length > 4 && candidateToken.startsWith(queryToken))) &&
              (score += 1);
      const candidateCoverage = score / (candidateTokens.length * 2),
        bestKeyTokenCount = bestKey ? tokensOf(bestKey).length : 1,
        bestCoverage = bestScore / (bestKeyTokenCount * 2);
      (score > bestScore || (score === bestScore && score > 0 && candidateCoverage > bestCoverage)) &&
        ((bestScore = score), (bestKey = candidateKey));
    }
    resolvedKey = bestScore > 0 ? bestKey : null;
  }
  return resolvedKey;
}
