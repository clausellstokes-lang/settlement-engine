/**
 * THE FORMS OF A HELD HOUSE'S LINE, read by `editTabsPageTwin.test.jsx` and `editTabsAgreement.pglite.test.jsx` (EDIT TABS 9, the
 * agreement row of a finding sent by message, cured under the line rule's guarantee). Every variant of the pools the twin's case
 * names, in every form the product can write it, whatever size word the settlement speaks; read from the pools and the canonical
 * list themselves, so a new variant or a new size joins unasked.
 */
import { expect } from 'vitest';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';
import { TIER_ORDER } from '../../src/data/constants.js';
import { fillSlots, speakTierNoun } from '../../src/domain/display/stateProse/stateProseKernel.js';
import { HELD_KIND_FORMER_LINES } from '../../src/domain/display/veilHeldHouseFormerLines.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';

export const POOLED = Object.entries(DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-4'].pools).filter(([k]) => k.startsWith('FIXTURE: '));
export const FLAGS = ['hasBlackMarket', 'hasThievesGuild', 'hasSmuggling', 'hasGangInfra'];
export const SITE = 'defense:criminal';
export const BLOCK = 'block:defense.criminalStructure';
export const SIZES = TIER_ORDER;

/** Each held kind's texts, present and former: `[kind, [{ text, at }]]`, a former one at `former N`. */
export const TEXTS = POOLED.map(([kind, vs]) => [kind, [...vs.map((v, at) => ({ text: v.text, at })),
  ...(HELD_KIND_FORMER_LINES[kind] || []).map((text, i) => ({ text, at: `former ${i}` }))]]);
/** Every variant's every form for one name, present and former: `{ kind, at, size, form }`; `former` alone, or `present` alone. */
export function formsFor(name, { only = null } = {}) {
  const out = [];
  for (const [kind, vs] of TEXTS) {
    vs.forEach((v, at) => {
      if (only && (only === 'former') !== String(v.at).startsWith('former')) return;
      const slots = [...String(v.text).matchAll(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g)].map((m) => m[1]);
      expect(slots, `${kind} [${at}]: the name is its one slot`).toEqual(['settlement']);
      const filled = fillSlots(v.text, { settlement: String(name).trim() });
      for (const size of SIZES) out.push({ kind, at: v.at, size, form: speakTierNoun(filled, size) });
    });
  }
  return out;
}
/** Each distinct form of every variant, for a settlement. */
export const linesOf = (s, only = null) => [...new Set(formsFor(s.name, { only }).map((f) => f.form))];
/** The forms a value carries, as its text writes them. */
export const said = (v, s) => linesOf(s).filter((t) => JSON.stringify(v ?? null).includes(JSON.stringify(t).slice(1, -1)));

/** A born settlement for the row's witness: generated and composed as the product does, never constructed. Returns `{ rec, flag }`. */
export async function bornSpokenWitness() {
  await loadGenerationLawPayloads();
  for (let i = 0; i < 400; i++) {
    for (const tier of ['city', 'metropolis', 'village', 'hamlet']) {
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed: `tw-${tier}-${i}`, customContent: {} });
      const flag = FLAGS.find((f) => s?.economicState?.compound?.inst?.[f] === true);
      if (!flag) continue;
      const rec = { ...s, publicProse: composePublicProse(s) };
      const block = JSON.stringify(rec.publicProse?.blocks?.[SITE] ?? null);
      const spoken = formsFor(rec.name, { only: 'present' }).filter((f) => f.form !== fillSlots(POOLED.find(([k]) => k === f.kind)[1][f.at].text, { settlement: rec.name.trim() }));
      if (spoken.some((f) => block.includes(JSON.stringify(f.form).slice(1, -1)))) return { rec, flag };
    }
  }
  throw new Error('no born witness found');
}
