import { cleanup, fireEvent, render, waitFor, act } from '@testing-library/react';
import { createElement } from 'react';
import OutputContainer from '@@TREE@@/src/components/OutputContainer.jsx';
import { loadVoices } from '@@TREE@@/src/components/primitives/CardVoice.jsx';
import { generateSettlementPipeline } from '@@TREE@@/src/generators/generateSettlementPipeline.js';
import { withPublicProse } from '@@TREE@@/src/domain/display/publicProse.js';
import { composePublicProse } from '@@TREE@@/src/components/new/publicProseCompose.js';
import { birthConfig, loadGenerationLawPayloads } from '@@TREE@@/src/domain/density/densityCreateBoundary.js';
import { storeFor } from '@@TREE@@/tests/components/pageCensusWalk.shared.mjs';
import { mocks } from 'mock:state';
const fn = () => () => undefined;
export async function run(plan) {
  await loadGenerationLawPayloads();
  const mod = await loadVoices();
  for (const row of plan) {
    let town = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
    town = withPublicProse(town, composePublicProse(town));
    if (process.env.PLAN_FIRST) { const before = mod.voicePlanOf(town, { audience: 'owner' }); console.log(row.seed, 'plan quotes', [...before.quotes.keys()].join(',')); }
    mocks.store = storeFor(town, fn);
    const r = render(createElement(OutputContainer, { settlement: town }));
    const c = r.container;
    const tabs = () => [...c.querySelectorAll('[aria-label="Dossier tabs"] [role="tab"]')];
    await waitFor(() => { if (!tabs().length) throw new Error('no tabs'); });
    const crisis = tabs().find((t) => /crisis/i.test(t.textContent));
    console.log('tabs', tabs().map((t) => t.textContent.trim()).join('|'));
    if (crisis) {
      fireEvent.click(crisis);
      console.log('sync after click: voices', c.querySelectorAll('[data-testid="card-voice"]').length, 'section', !!c.querySelector('[data-testid="crisis-section"]'), 'panel text', (c.querySelector('#sf-panel-crisis')?.textContent || '').length);
      await waitFor(() => { const p = c.querySelector('#sf-panel-crisis'); if (!p || (p.textContent || '').length <= 15) throw new Error('wait'); }, { timeout: 10000 });
      console.log('after waitFor: voices', c.querySelectorAll('[data-testid="card-voice"]').length, 'section', !!c.querySelector('[data-testid="crisis-section"]'), 'panel text', (c.querySelector('#sf-panel-crisis')?.textContent || '').slice(0,120));
      for (let i = 0; i < 6; i++) {
        await act(async () => { await new Promise((res) => setTimeout(res, 150)); });
        const sec = c.querySelector('[data-testid="crisis-section"]');
        console.log('t', i, 'section', !!sec, 'voices in container', c.querySelectorAll('[data-testid="card-voice"]').length, sec ? sec.innerHTML.slice(0, 700).replace(/style="[^"]*"/g, '') : '');
      }
    }
    cleanup();
  }
}
