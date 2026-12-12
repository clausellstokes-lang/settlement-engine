/**
 * @vitest-environment jsdom
 *
 * ledgerLinkForm.test.jsx: A NAME THAT IS A LINK ON THE LEDGER'S TWINS (LOOK LEDGER 7, unit L; E-28 point 6 as E-38 point 5
 * keeps it; E-69 point 4; ruled on the measure by the eighteenth chair). On Economics' and Resources' twins a name that is a
 * link is drawn in the colour and weight of the words around it, with the kit's hairline underline
 * (`src/design/organic/lookLink.js :: LOOK_LINK_STYLE`, byte for byte the houses' file), never in the mention part's own
 * gold and bold; the focus ring stands as before (no outline of its own); and THE CURE CHANGES HOW A LINK IS DRAWN, NEVER
 * WHETHER A NAME IS A LINK: each desk paragraph links exactly the names the live mention part links in the same words.
 * Under the app's own providers (the dossier's entity index as OutputContainer provides it), on both fixture towns and the
 * two births of the guard's sixty-birth corpus whose desk links a name (f2-ledger-metropolis-0 and -6; the fixture towns'
 * desks name none), in every state of the guard's table (tests/ui/lookPatternGuard.js :: FACE_STATES), the owner's page and the players' pages.
 * Each arm has a plant that reds it (STATE, LOOK LEDGER 7, L).
 */
import React from 'react';
import { act } from 'react';
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
vi.mock('../../src/lib/supabase.js', async () => (await import('./lookPatternGuard.js')).supabaseStub());
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import { DossierEntityContext } from '../../src/components/dossier/DossierEntityContext.jsx';
import { useDossierEntityNav } from '../../src/components/dossier/useNavigateToEntity.js';
import { MentionText } from '../../src/components/ProseParagraph.jsx';
import EconomicsLedger from '../../src/components/organic/proving/EconomicsLedger.jsx';
import ResourcesLedger from '../../src/components/organic/proving/ResourcesLedger.jsx';
import { LOOK_LINK_STYLE } from '../../src/design/organic/lookLink.js';
import { pagesOf, inputOf } from './lookPatternGuard.js';

const TABS = Object.freeze(['overview', 'institutions', 'services', 'economics', 'resources', 'power', 'npcs'].map((id) => ({ id })));
const TWINS = { economics: EconomicsLedger, resources: ResourcesLedger };
const born = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });

/** The dossier's entity index around a twin, as OutputContainer provides it. */
function AsTheApp({ settlement, viewer, children }) {
  const value = useDossierEntityNav(settlement, () => {}, TABS, viewer);
  return <DossierEntityContext.Provider value={value}>{children}</DossierEntityContext.Provider>;
}
const links = (el) => [...el.querySelectorAll('button[data-entity-type]')];

const rows = [];
beforeAll(async () => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  }
  await loadGenerationLawPayloads();
  await loadVoices();
  for (const [settType, seed] of [['city', 'look-city'], ['thorp', 'look-thorp'], ['metropolis', 'f2-ledger-metropolis-0'], ['metropolis', 'f2-ledger-metropolis-6']]) {
    const seen = new Set();
    for (const p of await pagesOf(born(settType, seed), { vi })) {
      const key = inputOf(p);
      if (seen.has(key)) continue;
      seen.add(key);
      const viewer = { playerView: !!p.props.playerView, publicDossier: !!p.props.publicDossier };
      for (const [tab, Twin] of Object.entries(TWINS)) {
        let view;
        await act(async () => {
          view = render(<VoicesAudience value={{ audience: p.voices, settlement: p.record, customTraditions: [] }}><AsTheApp settlement={p.record} viewer={viewer}>
            <Twin settlement={p.record} narrativeNote={null} saveId={null} {...p.props} /></AsTheApp></VoicesAudience>);
        });
        const drawn = links(view.container).map((b) => ({ label: b.textContent, style: b.getAttribute('style') || '', s: b.style }));
        const desks = [...view.container.querySelectorAll('.lk-ledger-desk')].map((d) => ({ text: d.textContent, labels: links(d).map((b) => b.textContent) }));
        cleanup();
        for (const d of desks) {
          let live;
          await act(async () => {
            live = render(<AsTheApp settlement={p.record} viewer={viewer}><p><MentionText text={d.text} /></p></AsTheApp>);
          });
          d.want = links(live.container).map((b) => b.textContent);
          cleanup();
        }
        rows.push({ at: `${seed} / ${p.state} / ${p.face} / ${tab}`, players: p.players, drawn, desks });
      }
    }
  }
}, 3_600_000);

describe('(1) every link on the two twins carries the look\'s form, none the mention part\'s gold and bold', () => {
  test('colour and weight inherited, the hairline underline', () => {
    expect(rows.some((r) => r.drawn.length > 0), 'anchored: the twins draw links under the app\'s providers').toBe(true);
    // no players' page of these towns draws such a link (its desk names none); each is held all the same
    expect(rows.some((r) => r.players)).toBe(true);
    const faults = [];
    for (const r of rows) for (const l of r.drawn) {
      if (l.s.color !== LOOK_LINK_STYLE.color || l.s.fontWeight !== LOOK_LINK_STYLE.fontWeight || l.s.textDecorationColor !== LOOK_LINK_STYLE.textDecorationColor) faults.push(`${r.at}: ${l.label}: ${l.style}`);
      if (/font-weight: 700|rgb\(160, 118, 42\)|#a0762a/i.test(l.style)) faults.push(`${r.at}: ${l.label}: the gold and bold`);
    }
    expect(faults).toEqual([]);
  });
  test('the focus ring stands as before: no outline of the link\'s own', () => {
    expect(rows.flatMap((r) => r.drawn.filter((l) => /outline/.test(l.style)).map((l) => `${r.at}: ${l.label}`))).toEqual([]);
  });
});

describe('(2) the cure changes how a link is drawn, never whether a name is a link', () => {
  test('each desk paragraph links exactly the names the live mention part links in the same words', () => {
    const faults = rows.flatMap((r) => r.desks.filter((d) => JSON.stringify(d.labels) !== JSON.stringify(d.want)).map((d) => `${r.at}: ${JSON.stringify(d.labels)} / ${JSON.stringify(d.want)}`));
    expect(faults).toEqual([]);
    expect(rows.some((r) => r.desks.some((d) => d.want.length > 0)), 'anchored: some desk paragraph holds a linked name').toBe(true);
  });
});
