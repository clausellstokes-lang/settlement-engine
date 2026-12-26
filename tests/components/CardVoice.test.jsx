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
    for (const key of keys) {
      const [kind, ...rest] = key.split(':');
      const id = rest.join(':');
      const { unmount } = mount(<CardVoice settlement={town} kind={kind} id={id} />);
      const screenBy = (await screen.findByTestId('card-voice-by')).textContent;
      unmount();
      // 2026-12-26: in print the byline runs on in the quote's own line, two spaces before it; its words are the same
      const print = textsOf(CardVoicePdf({ quotes: map, kind, id })).map((words) => words.trim());
      expect(print, key).toEqual([`“${map[key].text}”`, screenBy]);
    }
    expect(textsOf(CardVoicePdf({ quotes: { 'person:x': { text: 'Hm.', name: 'Ada', role: '' } }, kind: 'person', id: 'x' })).map((words) => words.trim())).toEqual(['“Hm.”', 'Ada']);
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
    expect(dm.textContent).toBe(`Off the record, ${liar.liar.inTruth}.`); // RE-AIMED: 270 (the owner, 2026-12-25: "replace anything that says DM secret only or such immersion breaking language ... with something that says unofficial anecdotes of the clerk or personal inferences"); was `DM In truth, ...`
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

/**
 * THE BYLINE PROP (the eighteenth chair's E-83 ruling 1, LOOK PEOPLE 1): `byline`, true where it is not handed. With it
 * false the slot prints no byline line and everything else exactly as before. EVERY CALLER OF TODAY PRINTS AS BEFORE: the
 * default's markup, with a role and without one, and the liar's, equals the base's to the byte (`BaseVoice` is the base's
 * render body, verbatim, over the same quote).
 */
describe('E-83 ruling 1: the byline prop', () => {
  /** The slot's render body as LOOK PANELS 3 drew it in the new look (re-aimed from the base's old form: the same fact,
   * the default prints this body to the byte), verbatim, over a quote already chosen. @param {{ quote: any, inset?: number }} p */
  async function baseMarkup(quote, inset = 0) {
    const VOICE = Object.freeze({ marginTop: '0.35rem', fontFamily: "'Lora', 'Crimson Text', Georgia, serif", fontSize: 'var(--oc-type-uiL)', lineHeight: 1.5, color: 'var(--oc-ink-body)' });
    const UPRIGHT = Object.freeze({ fontStyle: 'normal', color: 'var(--oc-ink-secondary)' });
    const DM_LINE = Object.freeze({ ...UPRIGHT, marginTop: '0.25rem' });
    const { name, role } = quote.speaker;
    const { container, unmount } = render(<div data-testid="host">
      <div data-testid="card-voice" data-voice-line={quote.lineId} data-voice-kind={quote.kind}
        style={{ ...VOICE, paddingLeft: inset }}>
        <span style={{ fontStyle: 'italic' }}>{`“${quote.text}”`}</span>
        <div data-testid="card-voice-by" style={UPRIGHT}>{role ? `${name}, ${role}` : name}</div>
        {quote.liar && (
          <div data-testid="card-voice-dm" data-layer="dm" style={DM_LINE}>
            {`Off the record, ${quote.liar.inTruth}.`}
          </div>
        )}
      </div>
    </div>);
    const html = container.querySelector('[data-testid="host"]').innerHTML;
    unmount();
    return html;
  }
  /** The slot's markup as mounted on the owner's page. @param {any} q @param {Record<string, unknown>} [extra] */
  async function shownMarkup(q, extra = {}) {
    const { container, unmount } = mount(<div data-testid="host"><CardVoice settlement={town} kind={q.kind} id={q.id} {...extra} /></div>);
    await screen.findByTestId('card-voice');
    const html = container.querySelector('[data-testid="host"]').innerHTML;
    unmount();
    return html;
  }
  const BYLINE = /<div data-testid="card-voice-by"[^>]*>[^<]*<\/div>/;
  /** The quotes the arms read: one with a role, one with none (a role taken off a copy where the town signs every quote), the liar. */
  function quotes() {
    const all = [...voices.voicePlanOf(town, { audience: 'owner' }).quotes.values()];
    const withRole = all.find((x) => !x.liar && x.speaker.role);
    const liar = all.find((x) => x.liar);
    return { withRole, liar, all };
  }
  it('the default prints as the base does, to the byte: a quote with a role, the liar\'s, and an inset', async () => {
    const { withRole, liar } = quotes();
    expect(withRole && liar, 'the city holds a signed quote and a liar').toBeTruthy();
    expect(await shownMarkup(withRole)).toBe(await baseMarkup(withRole));
    expect(await shownMarkup(liar)).toBe(await baseMarkup(liar));
    expect(await shownMarkup(withRole, { inset: 12 })).toBe(await baseMarkup(withRole, 12));
    expect(await shownMarkup(withRole, { byline: true })).toBe(await baseMarkup(withRole));
  });
  it('the default signs a speaker with no role by name alone, as the base does', async () => {
    const { withRole } = quotes();
    const roleless = { ...withRole, speaker: { ...withRole.speaker, role: '' } };
    // the slot reads the town's plan, made once a town and audience (voicePlan.js :: MEMO): its one quote set roleless for
    // this case, and set back after it
    const plan = voices.voicePlanOf(town, { audience: 'owner' });
    const key = `${withRole.kind}:${withRole.id}`;
    plan.quotes.set(key, roleless);
    try {
      expect(await shownMarkup(withRole)).toBe(await baseMarkup(roleless));
      expect(await shownMarkup(withRole), 'signed by name alone').toContain(`>${withRole.speaker.name}</div>`);
      expect(await shownMarkup(withRole, { byline: false })).toBe((await baseMarkup(roleless)).replace(BYLINE, ''));
    } finally { plan.quotes.set(key, withRole); }
  });
  it('with byline={false} no byline is printed and nothing else moves: the quote, the liar\'s mark and note', async () => {
    const { withRole, liar } = quotes();
    for (const q of [withRole, liar]) {
      const html = await shownMarkup(q, { byline: false });
      // anchored: the next line holds html equal to the whole card's markup with the byline alone cut
      expect(html, `${q.kind}:${q.id}`).not.toContain('card-voice-by');
      expect(html, `${q.kind}:${q.id}`).toBe((await baseMarkup(q)).replace(BYLINE, ''));
    }
  });
  it('with byline={false} the slot still speaks to no one but the owner, and the liar stays silent where the mark may not go', async () => {
    const { withRole, liar } = quotes();
    for (const value of [null, { audience: 'reader' }, { audience: 'player' }]) {
      const { container, unmount } = mount(<div data-testid="host"><CardVoice settlement={town} kind={withRole.kind} id={withRole.id} byline={false} /></div>, value);
      await loadVoices();
      expect(container.querySelector('[data-testid="card-voice"]'), JSON.stringify(value)).toBeNull();
      unmount();
    }
    const { container } = mount(<div data-testid="host"><CardVoice settlement={town} kind={liar.kind} id={liar.id} dm={false} byline={false} /></div>);
    await loadVoices();
    expect(container.querySelector('[data-testid="card-voice"]')).toBeNull();
  });
});
