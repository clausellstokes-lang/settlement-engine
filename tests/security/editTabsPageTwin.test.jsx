/** @vitest-environment jsdom */
/**
 * THE PAGE TWIN OF A FINDING SENT BY MESSAGE, CURED UNDER THE LINE RULE'S GUARANTEE (EDIT TABS 8, unit (TW); the chair's ruling of
 * 17:25 UTC on 2026-12-19). WHAT IS GUARANTEED: where the share holds a house back whole, the readers' door (every road it serves,
 * the preview of each way included) and the readers' page carry no line that the town's saved words wrote of that house, exactly as
 * the server sends none; a house left open keeps its line; and the server's answer and the page agree, letter for letter.
 */
import React from 'react';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { DOSSIER_STATE_PROSE_DEFENSE } from '../../src/data/dossierStateProse/defense.generated.js';
import { writeShareVeil, CARD_KINDS } from '../../src/domain/display/galleryVeil.js';
import { isHideableHouse } from '../../src/domain/people/cardVeil.js';
import PublicDossierView from '../../src/components/PublicDossierView.jsx';

vi.mock('../../src/lib/supabase.js', () => ({ isConfigured: true, supabase: { from: () => { throw new Error('rpc only'); }, rpc: () => { throw new Error('no read here'); } } }));
import { fetchPublicDossier, fetchPartyLinkDossier } from '../../src/lib/gallery.js';

window.matchMedia = window.matchMedia || vi.fn(() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
const POOLED = Object.entries(DOSSIER_STATE_PROSE_DEFENSE['DS-DEF-4'].pools).filter(([k]) => k.startsWith('FIXTURE: '));
const FLAGS = ['hasBlackMarket', 'hasThievesGuild', 'hasSmuggling', 'hasGangInfra'];
const SITE = 'defense:criminal';
const BLOCK = 'block:defense.criminalStructure';
const linesOf = (s) => POOLED.flatMap(([, vs]) => vs.map((v) => v.text)).filter((t) => t.includes('{settlement}')).map((t) => t.replaceAll('{settlement}', s.name.trim()));
const said = (v, s) => linesOf(s).filter((t) => JSON.stringify(v ?? null).includes(JSON.stringify(t).slice(1, -1)));
const houseCard = (h) => `card:institution:${CARD_KINDS.institution.idOf(h)}`;
const towns = [];
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const seen = new Set();
  for (let i = 0; i < 400 && seen.size < 4; i++) {
    for (const tier of ['city', 'metropolis', 'town']) {
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed: `tw-${tier}-${i}`, customContent: {} });
      const flag = FLAGS.find((f) => s?.economicState?.compound?.inst?.[f] === true);
      if (!flag || seen.has(flag)) continue;
      const rec = { ...s, publicProse: composePublicProse(s) };
      if (!said(rec.publicProse?.blocks?.[SITE], rec).length) continue;
      seen.add(flag);
      towns.push(rec);
    }
  }
}, 600_000);

/** The answers a read hands the door, for one record and one veil: the listed way, the players' way, and each preview. */
const answers = (rec, overrides) => ({
  listed: { id: 'tw', public_slug: 'tw', name: rec.name, tier: rec.tier, data: rec, gallery_member_overrides: overrides, pressed: true },
  players: { id: 'tw', name: rec.name, tier: rec.tier, slug: 'tw', dossier: rec, gallery_member_overrides: overrides, pressed: true },
});
async function doors(rec, overrides) {
  const a = answers(rec, overrides);
  const out = {
    listed: await fetchPublicDossier(null, { answer: a.listed }),
    players: await fetchPartyLinkDossier(null, { answer: a.players }),
    previewGallery: await fetchPublicDossier(null, { answer: { ...a.listed } }),
    previewLink: await fetchPartyLinkDossier(null, { answer: { ...a.players } }),
  };
  for (const [road, d] of Object.entries(out)) {
    const { container, unmount } = render(<PublicDossierView dossier={d} showHeader={false} />);
    out[road] = { record: d, text: container.textContent };
    unmount();
  }
  return out;
}

describe('the page twin: a line the saved words wrote of a house held back whole goes nowhere a reader sees', () => {
  it('four towns, every variant: the block open, the house held back whole: the line is in no door\'s answer and on no page', async () => {
    expect(towns.length, 'positive control: four towns, one of each').toBe(4);
    for (const rec of towns) {
      const open = writeShareVeil({}, [{ address: BLOCK, hidden: false }]);
      for (const [road, p] of Object.entries(await doors(rec, open))) {
        expect(said(p.record, rec), `${rec.name} ${road}: the answer`).toEqual([]);
        for (const t of linesOf(rec)) expect(p.text.includes(t), `${rec.name} ${road}: the page`).toBe(false);
      }
    }
  }, 300_000);

  it('positive control: each house that wrote the line opened whole, the line is kept on every road', async () => {
    for (const rec of towns) {
      const held = (rec.institutions || []).filter((h) => isHideableHouse(h));
      const open = writeShareVeil({}, [{ address: BLOCK, hidden: false }, ...held.map((h) => ({ address: houseCard(h), hidden: false }))]);
      for (const [road, p] of Object.entries(await doors(rec, open))) expect(said(p.record, rec).length, `${rec.name} ${road}`).toBeGreaterThan(0);
    }
  }, 300_000);
});
