import { writeFileSync } from 'node:fs';
import { test } from 'vitest';
const tree = process.env.RESP_TREE; const out = process.env.RESP_OUT;
test('respelled', async () => {

const at = (p) => import(`${tree}/${p}`);
const R = '/home/user/settlement-engine/';
const { deriveMarketPrices } = await at('src/domain/display/marketPrices.js');
const { tradeListsAsPrinted } = await import(R + 'src/domain/display/tradeListDisplay.js');
const { tradePillWord } = await import(R + 'src/domain/display/tradePillWord.js');
const { toPublicSafe } = await import(R + 'src/domain/display/publicSafe.js');
const { withPublicProse } = await import(R + 'src/domain/display/publicProse.js');
const { composePublicProse } = await import(R + 'src/components/new/publicProseCompose.js');
const { defaultVeilFor, projectShareVeil, writeShareVeil } = await import(R + 'src/domain/display/galleryVeil.js');
const { generateSettlementPipeline } = await import(R + 'src/generators/generateSettlementPipeline.js');
const { birthConfig, loadGenerationLawPayloads } = await import(R + 'src/domain/density/densityCreateBoundary.js');
const { DEFAULT_CONFIG } = await import(R + 'src/store/configSlice.js');
await loadGenerationLawPayloads();
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
const lessParen = (raw) => String(raw).replace(/\([^)]*\)/g, ' ').replace(/\s+/g, ' ').trim();
const found = {};
for (const size of SIZES) for (let i = 0; i < 100; i++) {
  const seed = `${size}-${i}`;
  const town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), null, { seed, customContent: {} });
  const atRest = toPublicSafe(withPublicProse(town, composePublicProse(town)));
  const shares = [writeShareVeil({}, []), writeShareVeil({}, defaultVeilFor(atRest).map((d) => ({ address: d.address, hidden: false })))];
  for (const share of shares) {
    const rec = projectShareVeil(atRest, share);
    const lists = tradeListsAsPrinted(rec, { audience: 'player' });
    const page = deriveMarketPrices({ economicState: rec.economicState, worldState: null, settlementId: String(rec.id ?? rec.name), flowDrift: null, exportsShown: lists.exports, importsShown: lists.imports });
    const entries = [...lists.exports.map((e) => [String(e), String(tradePillWord(e, 'exports'))]), ...lists.imports.map((e) => [String(e), String(tradePillWord(e, 'imports'))])];
    for (const q of [...page.exports, ...page.imports]) for (const [raw, word] of entries) {
      if (lessParen(raw) !== q.label || lessParen(word) === q.label) continue;
      const k = `${q.label} | ${lessParen(word)}`; (found[k] ||= new Set()).add(seed);
    }
  }
}
const res = Object.fromEntries(Object.entries(found).map(([k, v]) => [k, [...v].sort()]));
writeFileSync(out, JSON.stringify(res, null, 1));
console.log(Object.entries(res).map(([k, v]) => `${k}: ${v.length}`).join('; '), '; all towns', new Set(Object.values(res).flat()).size);

}, 1_800_000);
