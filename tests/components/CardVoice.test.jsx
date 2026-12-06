/** @vitest-environment jsdom */
/**
 * tests/components/CardVoice.test.jsx — THE ONE QUOTE SLOT (S-G1; the chair's rulings E28 points 5, 11, 12).
 *
 * Over one born city of C that holds a person with a criminal tie: on the owner's page a card that speaks shows its one
 * quote and signature; a silent card mounts NO node (no reserved height); a page with no audience given, a reader's
 * page and the player view show nothing; the liar's card shows the DM mark and the note on the owner's screen, and
 * nothing where the surface may not show the mark.
 *
 * R3-5 (b) (READER VOICES 3; the thirteenth chair's unit): no case gave the slot the DM's rites, so its planning WITH them
 * was held by no test (the mutant planning without them survived 280). The last case mounts every card's slot of C
 * dp-city-4, where the DM's rite's own card speaks, under the dossier's provider with the rite and without it: the slots
 * show other quotes, and each set is the screen's plan on the record with the same inputs.
 */
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import React from 'react';
import CardVoice, { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';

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

const owner = { audience: 'owner' };
/** @param {React.ReactElement} el @param {{ audience: string } | null} [value] */
const mount = (el, value = owner) => render(value ? <VoicesAudience value={value}>{el}</VoicesAudience> : el);

describe('CardVoice', () => {
  it('shows a speaking card\'s one quote, signed, on the owner\'s page', async () => {
    const plan = voices.voicePlanOf(town, { audience: 'owner' });
    const q = [...plan.quotes.values()].find((x) => !x.liar);
    mount(<CardVoice settlement={town} kind={q.kind} id={q.id} />);
    const node = await screen.findByTestId('card-voice');
    expect(node.getAttribute('data-voice-line')).toBe(q.lineId);
    // R3-8 (the chair's ruling at 2d243dac6): the quote, then the attribution as a BYLINE on its own line, no dash
    const by = screen.getByTestId('card-voice-by');
    expect(by.tagName, 'the byline is its own line').toBe('DIV');
    expect(by.textContent).toBe(`${q.speaker.name}, ${q.speaker.role}`);
    expect(node.textContent).toBe(`“${q.text}”${q.speaker.name}, ${q.speaker.role}`);
    expect(screen.getAllByTestId('card-voice')).toHaveLength(1);
  });

  it('R3-8: the byline says the PDF\'s words, for every quote the owner\'s page prints but the liar\'s; a speaker with no role is signed by name alone', async () => {
    const { default: CardVoicePdf } = await import('../../src/pdf/primitives/CardVoice.jsx');
    const { printedQuotesOf } = await import('../../src/domain/voices/voicePlan.js');
    /** the strings a print element holds, in order @param {any} n @param {string[]} [acc] @returns {string[]} */
    const textsOf = (n, acc = []) => {
      if (n == null || typeof n === 'boolean') return acc;
      if (typeof n === 'string' || typeof n === 'number') { acc.push(String(n)); return acc; }
      if (Array.isArray(n)) { for (const x of n) textsOf(x, acc); return acc; }
      return textsOf(n.props?.children, acc);
    };
    const map = printedQuotesOf(town);
    const keys = Object.keys(map);
    expect(keys.length, 'the town prints quotes').toBeGreaterThan(0);
    let owned = 0;
    for (const key of keys) {
      const [kind, ...rest] = key.split(':');
      const id = rest.join(':');
      const { unmount } = mount(<CardVoice settlement={town} kind={kind} id={id} />);
      await screen.findByTestId('card-voice');
      // ONE NAME (the owner, 2026-12-06: "remove that redundancy"): a person's OWN quote (the plan's ids) is signed by its card's
      // head, so neither surface prints a byline there; every other quote's byline is the same words on both, as before
      const own = kind === 'person' && voices.quoteFor(voices.voicePlanOf(town, { audience: 'owner' }), kind, id)?.speaker.id === id;
      const screenBy = screen.queryByTestId('card-voice-by')?.textContent;
      unmount();
      const print = textsOf(CardVoicePdf({ quotes: map, kind, id }));
      if (own) { owned += 1; expect(screenBy, key).toBeUndefined(); expect(print, key).toEqual([`“${map[key].text}”`]); continue; }
      expect(screenBy, key).toBe(map[key].role ? `${map[key].name}, ${map[key].role}` : map[key].name);
      expect(print, key).toEqual([`“${map[key].text}”`, screenBy]);
    }
    expect(owned, 'the town quotes a person on their own card (ONE NAME has teeth)').toBeGreaterThan(0);
    expect(owned, 'and other cards (the byline half has teeth)').toBeLessThan(keys.length);
    expect(textsOf(CardVoicePdf({ quotes: { 'person:x': { text: 'Hm.', name: 'Ada', role: '' } }, kind: 'person', id: 'x' }))).toEqual(['“Hm.”', 'Ada']);
  });

  it('mounts no node at all for a silent card', async () => {
    const plan = voices.voicePlanOf(town, { audience: 'owner' });
    const silent = plan.cards.find((c) => !plan.quotes.has(`${c.kind}:${c.id}`));
    const { container } = mount(<div data-testid="host"><CardVoice settlement={town} kind={silent.kind} id={silent.id} /></div>);
    await loadVoices();
    expect(container.querySelector('[data-testid="host"]').childNodes).toHaveLength(0);
  });

  it('speaks to no one where no audience is given, on a reader\'s page, or in the player view (fail-closed)', async () => {
    const q = [...voices.voicePlanOf(town, { audience: 'owner' }).quotes.values()][0];
    for (const value of [null, { audience: 'reader' }, { audience: 'player' }]) {
      const { container, unmount } = mount(<div data-testid="host"><CardVoice settlement={town} kind={q.kind} id={q.id} /></div>, value);
      await loadVoices();
      expect(container.querySelector('[data-testid="card-voice"]'), JSON.stringify(value)).toBeNull();
      unmount();
    }
  });

  it('marks the liar\'s quote for the DM, with the note, on the owner\'s screen; shows nothing where the mark may not go', async () => {
    const liar = [...voices.voicePlanOf(town, { audience: 'owner' }).quotes.values()].find((x) => x.liar);
    expect(liar, 'the city holds a liar').toBeTruthy();
    const { unmount } = mount(<CardVoice settlement={town} kind={liar.kind} id={liar.id} />);
    const dm = await screen.findByTestId('card-voice-dm');
    expect(dm.getAttribute('data-layer')).toBe('dm');
    expect(dm.textContent).toBe(`DM In truth, ${liar.liar.inTruth}.`);
    unmount();
    const { container } = mount(<div data-testid="host"><CardVoice settlement={town} kind={liar.kind} id={liar.id} dm={false} /></div>);
    await loadVoices();
    expect(container.querySelector('[data-testid="card-voice"]')).toBeNull();
  });
});

describe('R3-5 (b): the slot plans with the DM\'s rites the dossier hands it', () => {
  const CUSTOM = Object.freeze([{ id: 'lantern-night', name: 'Lantern Night', motifElement: 'harvest', motifAct: 'feast' }]);
  it('C dp-city-4, every card\'s slot under the provider with one custom rite and without it: the shown quotes differ, and each set is the screen plan\'s with the same inputs', async () => {
    const pipe = await import('../../src/generators/generateSettlementPipeline.js');
    const dens = await import('../../src/domain/density/densityCreateBoundary.js');
    const rt = pipe.generateSettlementPipeline(dens.birthConfig({ settType: 'city' }), null, { seed: 'dp-city-4', customContent: {} });
    const planWith = voices.voicePlanOf(rt, { audience: 'owner', customTraditions: CUSTOM });
    const planWithout = voices.voicePlanOf(rt, { audience: 'owner' });
    /** a plan's quotes as the slots show them @param {any} plan */
    const expected = (plan) => Object.fromEntries([...plan.quotes.values()].map((q) => [`${q.kind}:${q.id}`, `${q.lineId} “${q.text}”`]));
    // THE CASE BITES: the rite moves the plan, because its own card speaks
    expect(expected(planWith), 'the DM\'s rite moves dp-city-4\'s plan').not.toEqual(expected(planWithout));
    const lantern = planWith.cards.find((c) => c.kind === 'tradition' && c.label === 'Lantern Night');
    expect(planWith.quotes.has(`tradition:${lantern?.id}`), 'why: the rite\'s own card speaks').toBe(true);
    const cards = [...new Map([...planWith.cards, ...planWithout.cards].map((c) => [`${c.kind}:${c.id}`, c])).values()];
    /** every card's slot mounted under the dossier's provider; what each shows @param {Record<string, unknown>} value */
    const shown = (value) => {
      const { container, unmount } = render(
        <VoicesAudience value={/** @type {any} */ (value)}>
          {cards.map((c) => <div key={`${c.kind}:${c.id}`} data-card={`${c.kind}:${c.id}`}><CardVoice kind={c.kind} id={c.id} /></div>)}
        </VoicesAudience>,
      );
      /** @type {Record<string, string>} */ const out = {};
      for (const host of container.querySelectorAll('[data-card]')) {
        const node = host.querySelector('[data-testid="card-voice"]');
        if (node) out[String(host.getAttribute('data-card'))] = `${node.getAttribute('data-voice-line')} ${node.querySelector('span')?.textContent}`;
      }
      unmount();
      return out;
    };
    const shownWith = shown({ audience: 'owner', settlement: rt, customTraditions: CUSTOM });
    const shownWithout = shown({ audience: 'owner', settlement: rt });
    expect(shownWith, 'the slots with the rite show other quotes than without it').not.toEqual(shownWithout);
    expect(shownWith, 'with the rite: the screen\'s plan with the rite').toEqual(expected(planWith));
    expect(shownWithout, 'without: the screen\'s plan without it').toEqual(expected(planWithout));
  }, 120_000);
});
