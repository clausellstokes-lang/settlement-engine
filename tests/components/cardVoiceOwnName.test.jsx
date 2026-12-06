/** @vitest-environment jsdom */
/**
 * tests/components/cardVoiceOwnName.test.jsx — ONE NAME ON A PERSON'S OWN CARD (the owner, 2026-12-06, of a person's card:
 * "Take celer for example you have his quote and his name twice on his card, remove that redundancy"; the sixteenth chair's
 * rule: on a person's OWN card the byline under the quote does not print, because the card's head already names the
 * person; a quote spoken by anyone else keeps its byline).
 *
 * "OWN" IS THE PLAN'S IDENTITY, NOT A NAME: a quote is its card's own person's where the card is a person card and the
 * speaker's id is the card's id (`domain/voices/cardIds.js :: personCardId` is the person's id;
 * `voicePlan.js :: spokenByOwnPerson`). A different person who happens to share the name keeps the byline.
 *
 * Over three born towns of C (dp-city-59, dp-town-40, dp-village-5), every surface that prints a person's quote:
 *   - the People tab (the owner's page): `npcComponents.jsx :: NPCInlineCard`, through the screen's slot
 *     (`components/primitives/CardVoice.jsx`);
 *   - the session view's person cards (`session/SessionMode.jsx`), the same slot;
 *   - the PDF's Notable NPCs chapter, its full cards and its compact grid (`pdf/sections/NotableNPCs.jsx`), through the
 *     print twin (`pdf/primitives/CardVoice.jsx`) and the map the caller builds (`voicePlan.js :: printedQuotesOf`).
 * On each, a person's own quote prints its line and no byline; every other card's quote (an institution's, a power's, a
 * tradition's, a tension's, the crisis card's: whoever speaks there) keeps its byline, "Name, role", exactly as before.
 * The players' page prints no quote at all (`CardVoice.test.jsx`, `voicesShareSilent.test.jsx`); nothing here changes it.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render, waitFor } from '@testing-library/react';
import React from 'react';

vi.mock('../../src/store/index.js', () => {
  const data = { auth: { tier: 'anon' }, isElevated: () => false, setPurchaseModalOpen: () => {}, setActivePricingMoment: () => {},
    phase: 'draft', systemState: null, eventLog: [], campaigns: [], savedSettlements: [], customContent: { traditions: [] } };
  function useStore(selector) { return selector(data); }
  useStore.getState = () => data;
  useStore.subscribe = () => () => {};
  return { useStore, default: useStore, __data: data };
});

import CardVoice, { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';
import NPCsTab from '../../src/components/new/tabs/NPCsTab.jsx';
import InstitutionsTab from '../../src/components/new/tabs/InstitutionsTab.jsx';
import HistoryTab from '../../src/components/new/tabs/HistoryTab.jsx';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';
import CrisisTab from '../../src/components/new/tabs/CrisisTab.jsx';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import SessionMode from '../../src/components/session/SessionMode.jsx';
import CardVoicePdf, { printedQuoteOf } from '../../src/pdf/primitives/CardVoice.jsx';
import { NotableNPCs } from '../../src/pdf/sections/NotableNPCs.jsx';
import { Institutions } from '../../src/pdf/sections/Institutions.jsx';
import { PowerStructure } from '../../src/pdf/sections/PowerStructure.jsx';
import { HistoryFounding } from '../../src/pdf/sections/HistoryFounding.jsx';
import { Traditions } from '../../src/pdf/sections/Traditions.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import * as plans from '../../src/domain/voices/voicePlan.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

afterEach(cleanup);

/** @type {Map<string, Record<string, any>>} */ const towns = new Map();
/** @type {Awaited<ReturnType<typeof loadVoices>>} */ let voices;
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, settType] of [['dp-city-59', 'city'], ['dp-town-40', 'town'], ['dp-village-5', 'village']]) {
    towns.set(seed, pipe.generateSettlementPipeline(dens.birthConfig({ settType }), null, { seed, customContent: {} }));
  }
  voices = await loadVoices();
}, 120_000);

/** The rule restated here, from the plan's own fields (independent of the source's predicate). @param {any} q */
const ownByPlan = (q) => q.kind === 'person' && !!q.speaker.id && q.speaker.id === q.id;
/** The byline as it printed before the rule, and still prints for everyone else. @param {{ name: string, role: string }} p */
const bylineOf = (p) => (p.role ? `${p.name}, ${p.role}` : p.name);

/** Every element under a react(-pdf) tree, function components executed. @param {any} node @param {(n: any) => boolean} pred @param {any[]} acc */
const find = (node, pred, acc = []) => {
  if (node == null || typeof node !== 'object') return acc;
  if (Array.isArray(node)) { for (const n of node) find(n, pred, acc); return acc; }
  if (pred(node)) acc.push(node);
  if (typeof node.type === 'function') return find(node.type(node.props), pred, acc);
  return find(node.props?.children, pred, acc);
};
/** The strings a print element holds, in order. @param {any} n @param {string[]} [acc] @returns {string[]} */
const textsOf = (n, acc = []) => {
  if (n == null || typeof n === 'boolean') return acc;
  if (typeof n === 'string' || typeof n === 'number') { acc.push(String(n)); return acc; }
  if (Array.isArray(n)) { for (const x of n) textsOf(x, acc); return acc; }
  if (typeof n.type === 'function') return textsOf(n.type(n.props), acc);
  return textsOf(n.props?.children, acc);
};

/**
 * Every slot a rendered screen holds, read against the plan: a person's own quote has no byline node; every other quote's
 * byline says "Name, role". @param {HTMLElement} root @param {any} plan @param {string} where
 * @returns {{ own: number, kept: number }}
 */
const readScreen = (root, plan, where) => {
  let own = 0; let kept = 0;
  for (const node of root.querySelectorAll('[data-testid="card-voice"]')) {
    const kind = String(node.getAttribute('data-voice-kind'));
    const q = [...plan.quotes.values()].find((x) => x.kind === kind && x.lineId === node.getAttribute('data-voice-line'));
    expect(q, `${where}: the slot's quote is the plan's`).toBeTruthy();
    const by = node.querySelector('[data-testid="card-voice-by"]');
    if (ownByPlan(q)) {
      own += 1;
      expect(by, `${where} ${kind}:${q.id}: a person's own quote prints no byline (the head names ${q.speaker.name})`).toBeNull();
      expect(node.textContent, `${where} ${kind}:${q.id}: the line alone`).toBe(`“${q.text}”`);
    } else {
      kept += 1;
      expect(by?.textContent, `${where} ${kind}:${q.id}: anyone else's quote keeps its byline`).toBe(bylineOf(q.speaker));
    }
  }
  return { own, kept };
};

describe('ONE NAME: a person\'s own quote prints no byline; anyone else\'s keeps it', () => {
  it('the plan: every person card that speaks is spoken by its own person, by id, and the predicate says so', () => {
    let person = 0;
    const planFailures = collectSeedFailures([...towns.keys()], (seed) => {
      for (const q of voices.voicePlanOf(towns.get(seed), { audience: 'owner' }).quotes.values()) {
        expect(plans.spokenByOwnPerson(q), `${seed} ${q.kind}:${q.id}`).toBe(ownByPlan(q));
        if (q.kind === 'person') { person += 1; expect(q.speaker.id, `${seed} ${q.id}: the plan carries the speaker's id`).toBe(q.id); }
      }
    });
    expectNoSeedFailures(planFailures, 'every town: the predicate is the plan\'s identity');
    expect(person, 'the towns quote people (the test has teeth)').toBeGreaterThan(3);
  });

  it('the People tab (the owner\'s page): own quotes print the line alone; the other tabs keep every byline', async () => {
    const TABS = /** @type {const} */ ([
      ['npcs', (/** @type {any} */ s) => <NPCsTab npcs={s.npcs} settlement={s} />],
      ['institutions', (/** @type {any} */ s) => <InstitutionsTab settlement={s} />],
      ['power', (/** @type {any} */ s) => <PowerTab powerStructure={s.powerStructure} settlement={s} />],
      ['traditions', (/** @type {any} */ s) => <TraditionsTab settlement={s} />],
      ['history', (/** @type {any} */ s) => <HistoryTab settlement={s} />],
      ['crisis', (/** @type {any} */ s) => <CrisisTab settlement={s} />],
    ]);
    /** @type {string[]} */ const failures = [];
    let own = 0; let kept = 0;
    // seed-loop: collected — each town and tab runs in its own try (the body awaits); every failure listed, the list asserted after
    for (const [seed, s] of towns) {
      const plan = voices.voicePlanOf(s, { audience: 'owner' });
      for (const [tab, el] of TABS) {
        const want = [...plan.quotes.values()].filter((q) => q.tab === tab).length;
        const { container, unmount } = render(<VoicesAudience value={{ audience: 'owner', settlement: s }}>{el(s)}</VoicesAudience>);
        try {
          await waitFor(() => expect(container.querySelectorAll('[data-testid="card-voice"]').length).toBe(want));
          const got = readScreen(container, plan, `${seed} ${tab}`);
          own += got.own; kept += got.kept;
          if (tab === 'npcs') expect(got.kept, `${seed}: the People tab's every quote is a person's own`).toBe(0);
        } catch (e) {
          failures.push(`${seed} ${tab}: ${String(/** @type {Error} */ (e)?.message).split('\n')[0]}`);
        } finally { unmount(); }
      }
    }
    expect(failures, `every town of ${towns.size}, every tab`).toEqual([]);
    expect(own, 'own quotes were read (the test has teeth)').toBeGreaterThan(3);
    expect(kept, 'other cards\' quotes were read (the other half has teeth)').toBeGreaterThan(10);
  }, 120_000);

  it('the session view\'s person cards: own quotes print the line alone', async () => {
    /** @type {string[]} */ const failures = [];
    let own = 0;
    // seed-loop: collected — each town runs in its own try (the body awaits); every failure listed, the list asserted after
    for (const [seed, s] of towns) {
      const plan = voices.voicePlanOf(s, { audience: 'owner' });
      const { container, unmount } = render(<SessionMode settlement={s} onClose={() => {}} />);
      try {
        const section = /** @type {HTMLElement | null} */ (container.querySelector('#sf-session-npcs'));
        if (section) {
          const names = [...section.querySelectorAll('span')].map((n) => n.textContent);
          const want = s.npcs.filter((/** @type {any} */ n) => names.includes(n.name)).map((/** @type {any} */ n) => voices.quoteFor(plan, 'person', n.id)).filter((/** @type {any} */ q) => q && !q.liar);
          await waitFor(() => expect(section.querySelectorAll('[data-testid="card-voice"]').length).toBe(want.length));
          const got = readScreen(section, plan, `${seed} session`);
          expect(got.kept, `${seed}: the session's person cards carry own quotes alone`).toBe(0);
          own += got.own;
        }
      } catch (e) {
        failures.push(`${seed}: ${String(/** @type {Error} */ (e)?.message).split('\n')[0]}`);
      } finally { unmount(); }
    }
    expect(failures, `every town of ${towns.size}`).toEqual([]);
    expect(own, 'the session showed own quotes (the test has teeth)').toBeGreaterThan(0);
  }, 120_000);

  it('the PDF: Notable NPCs\' full and compact cards print an own quote\'s line alone; every other chapter keeps its bylines', () => {
    const CHAPTERS = /** @type {const} */ ([
      ['NotableNPCs', (/** @type {any} */ s, /** @type {any} */ vm, /** @type {any} */ v) => <NotableNPCs settlement={s} narrativeMode={false} vm={vm} voices={v} />],
      ['Institutions', (/** @type {any} */ s, /** @type {any} */ vm, /** @type {any} */ v) => <Institutions settlement={s} narrativeMode={false} vm={vm} voices={v} />],
      ['PowerStructure', (/** @type {any} */ s, /** @type {any} */ vm, /** @type {any} */ v) => <PowerStructure settlement={s} narrativeMode={false} vm={vm} voices={v} />],
      ['HistoryFounding', (/** @type {any} */ s, /** @type {any} */ vm, /** @type {any} */ v) => <HistoryFounding settlement={s} narrativeMode={false} vm={vm} voices={v} />],
      ['Traditions', (/** @type {any} */ s, /** @type {any} */ vm, /** @type {any} */ v) => <Traditions settlement={s} narrativeMode={false} vm={vm} voices={v} />],
    ]);
    let own = 0; let kept = 0;
    const pdfFailures = collectSeedFailures([...towns.keys()], (seed) => {
      const s = towns.get(seed);
      const vm = buildViewModel({ settlement: s, dmView: true });
      const plan = voices.voicePlanOf(s, { audience: 'owner' });
      const map = plans.printedQuotesOf(s);
      for (const [name, el] of CHAPTERS) {
        for (const node of find(el(s, vm, map), (n) => n.type === CardVoicePdf)) {
          const { kind, id } = node.props;
          const p = printedQuoteOf(node.props.quotes, kind, id);
          if (!p) continue;
          const q = voices.quoteFor(plan, kind, id);
          if (ownByPlan(q)) {
            own += 1;
            expect(textsOf(CardVoicePdf(node.props)), `${seed} ${name} ${kind}:${id}: the line alone`).toEqual([`“${q.text}”`]);
          } else {
            kept += 1;
            expect(textsOf(CardVoicePdf(node.props)), `${seed} ${name} ${kind}:${id}: the line and its byline`).toEqual([`“${q.text}”`, bylineOf(q.speaker)]);
          }
        }
      }
    });
    expectNoSeedFailures(pdfFailures, 'every town, every chapter: own quotes alone, every other quote signed');
    expect(own, 'the PDF printed own quotes (the test has teeth)').toBeGreaterThan(3);
    expect(kept, 'the PDF printed other cards\' quotes (the other half has teeth)').toBeGreaterThan(5);
  });

  it('by identity, not by name: a person card\'s quote given to ANOTHER person of the same name keeps its byline, on screen and in print', async () => {
    const s = structuredClone(towns.get('dp-city-59'));
    const plan = voices.voicePlanOf(s, { audience: 'owner' });
    const q = [...plan.quotes.values()].find((x) => x.kind === 'person');
    expect(q, 'the city quotes a person').toBeTruthy();
    // the plan never seats another speaker on a person card (its speakers are that person alone: `cardsOf.js`), so the
    // case is made by hand on this clone's own plan: the same words, signed by someone else who bears the same name
    const other = { ...q, speaker: { ...q.speaker, id: `${q.speaker.id}~another` } };
    plan.quotes.set(`person:${q.id}`, other);
    expect(plans.spokenByOwnPerson(other)).toBe(false);
    const { container } = render(<VoicesAudience value={{ audience: 'owner', settlement: s }}><CardVoice kind="person" id={q.id} /></VoicesAudience>);
    await waitFor(() => expect(container.querySelector('[data-testid="card-voice"]')).not.toBeNull());
    expect(container.querySelector('[data-testid="card-voice-by"]')?.textContent, 'screen').toBe(bylineOf(q.speaker));
    const map = plans.printedQuotesOf(s);
    expect(textsOf(CardVoicePdf({ quotes: map, kind: 'person', id: q.id })), 'print').toEqual([`“${q.text}”`, bylineOf(q.speaker)]);
  });
});
