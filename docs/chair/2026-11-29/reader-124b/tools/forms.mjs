// the product's own display forms of a power name (the tip's leaves), for the analyser's canon
import { powerSentenceName, powerNameAfterArticle, powerNameWithArticle, powerPossessive } from '/home/user/settlement-engine/src/data/people/powerSentenceName.js';
import { pluralPowerName } from '/home/user/settlement-engine/src/domain/display/pluralPowerName.js';
export function formsOf(n) {
  const out = new Set([n]);
  for (const f of [powerSentenceName, powerNameAfterArticle, powerNameWithArticle, powerPossessive]) { try { const v = f(n); if (typeof v === 'string' && v) out.add(v); } catch { /* */ } }
  return [...out].filter((f) => !/'s?$/.test(f));
}
export { pluralPowerName };
