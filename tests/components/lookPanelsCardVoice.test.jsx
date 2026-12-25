/** @vitest-environment jsdom */
/**
 * tests/components/lookPanelsCardVoice.test.jsx: THE QUOTATION'S PART IN THE NEW LOOK (LOOK PANELS 3, unit 2; T-45 point
 * 1 (b) of the twentieth chair). The one quote slot of a card draws as the look's sample draws a card's quote
 * (`organic/samples/look/look-voice.css`): the site's serif, italic, at the kit's detail size (`--oc-type-uiL`, a clamp
 * the same at every width, never under a tab's floor of writing) in the page's body ink; the byline upright in the
 * secondary ink; what a liar hides with no stripe, in the byline's own lettering and in the clerk's words off the record
 * (the owner's words of 2026-12-25: "replace anything that says DM secret only or such immersion breaking language"; it was a mark
 * "DM" in the site's sans); the roots and bond lines at the detail size, upright. No pixel size of its own.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import React from 'react';
import CardVoice, { CardRoots, VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';

afterEach(cleanup);

/** @type {Record<string, any>} */ let town;
/** @type {Awaited<ReturnType<typeof loadVoices>>} */ let voices;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  town = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'city' }), null, { seed: 'dp-city-59', customContent: {} });
  voices = await loadVoices();
}, 120_000);

/** @param {React.ReactElement} el */
const mount = (el) => render(<VoicesAudience value={{ audience: 'owner' }}>{el}</VoicesAudience>);
const quotes = () => [...voices.voicePlanOf(town, { audience: 'owner' }).quotes.values()];
/** every element's own inline font size in a node, the node itself included @param {HTMLElement} n */
const sizes = (n) => [n, ...n.querySelectorAll('*')].map((e) => /** @type {HTMLElement} */ (e).style.fontSize).filter(Boolean);

describe('LOOK PANELS 3: the quotation\'s part in the new look', () => {
  it('the quote: the site\'s serif, at the kit\'s detail size, in the body ink; the words italic and unchanged', async () => {
    const q = quotes().find((x) => !x.liar && x.speaker.role);
    mount(<CardVoice settlement={town} kind={q.kind} id={q.id} />);
    const node = await screen.findByTestId('card-voice');
    expect(node.style.fontFamily).toMatch(/^["']?Lora["']?,/);
    expect(node.style.fontSize).toBe('var(--oc-type-uiL)');
    expect(node.style.color).toBe('var(--oc-ink-body)');
    expect(/** @type {HTMLElement} */ (node.firstElementChild).style.fontStyle).toBe('italic');
    expect(node.textContent).toBe(`“${q.text}”${q.speaker.name}, ${q.speaker.role}`);
  });

  it('the byline: upright, the same size as the quote (no size of its own), in the secondary ink', async () => {
    const q = quotes().find((x) => !x.liar && x.speaker.role);
    mount(<CardVoice settlement={town} kind={q.kind} id={q.id} />);
    const by = await screen.findByTestId('card-voice-by');
    expect(by.style.fontSize).toBe('');
    expect(by.style.fontStyle).toBe('normal');
    expect(by.style.color).toBe('var(--oc-ink-secondary)');
  });

  it('what the liar hides: no stripe, no box, no mark; the byline\'s lettering, and the clerk\'s words off the record', async () => {
    const liar = quotes().find((x) => x.liar);
    expect(liar, 'the city holds a liar').toBeTruthy();
    mount(<CardVoice settlement={town} kind={liar.kind} id={liar.id} />);
    const dm = await screen.findByTestId('card-voice-dm');
    expect(dm.style.borderLeft).toBe('');
    expect(dm.style.paddingLeft).toBe('');
    expect(dm.style.background).toBe('');
    expect(dm.style.fontStyle).toBe('normal');
    expect(dm.style.fontSize, 'the size of the quote, none of its own').toBe('');
    expect(dm.style.color).toBe('var(--oc-ink-secondary)');
    expect(dm.innerHTML.startsWith('Off the record, '), 'no mark stands before the words').toBe(true);
    expect(dm.textContent).toBe(`Off the record, ${liar.liar.inTruth}.`);
  });

  it('no pixel size anywhere in the slot: the quote, the byline, the DM note', async () => {
    const liar = quotes().find((x) => x.liar);
    mount(<CardVoice settlement={town} kind={liar.kind} id={liar.id} />);
    const node = await screen.findByTestId('card-voice');
    const found = sizes(node);
    expect(found.length, 'the slot sets its size').toBeGreaterThan(0);
    expect(found.filter((s) => /px$/.test(s))).toEqual([]);
  });

  it('the roots and bond lines: the kit\'s detail size, upright, in the body ink', async () => {
    const npc = (town.npcs || []).find((n) => voices.rootsLineOf(town, n));
    expect(npc, 'the city holds a person with a roots line').toBeTruthy();
    mount(<CardRoots settlement={town} npc={npc} />);
    const line = await screen.findByTestId('card-roots');
    expect(line.style.fontSize).toBe('var(--oc-type-uiL)');
    expect(line.style.color).toBe('var(--oc-ink-body)');
    expect(line.textContent).toBe(voices.rootsLineOf(town, npc));
  });
});
