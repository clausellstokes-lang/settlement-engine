/** @vitest-environment jsdom */
/**
 * THE LIVE CARD READS THE RECORD ITS PAGE IS HANDED AND NOTHING ELSE (E-83 point 9 (c)); A CARD'S TIES ARE READ FROM THE
 * PAGE'S OWN TOWN AND PRINTED ON THE OWNER'S PAGE ALONE, AND ON A PLAYERS' PAGE A CARD PRINTS NO TIES, IN EVERY STATE OF
 * THE APP'S OWN STORE (E-70 point 7 (f)); ON A READER'S PAGE EVERY PART OF A DOSSIER'S PAGE DRAWS FROM THE RECORD THE PAGE
 * IS HANDED AND NOTHING ELSE (N-16).
 *
 * Every surface that mounts the live card or a card of its family, on both faces of a shared page and on the owner's own
 * page, in every state of the store this file makes, each with its control.
 */
import React from 'react';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import TOWNS from '../fixtures/surveyFinalTowns.json';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { galleryPayloadFor, projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { useStore } from '../../src/store/index.js';
import { governingFactionOf, nameOf } from '../../src/domain/rulingPower.js';
import { NPCsTab, Person } from '../../src/components/new/tabs/NPCsTab.jsx';
import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import DossierSearchResults from '../../src/components/dossier/DossierSearchResults.jsx';
import { NPCInlineCard } from '../../src/components/new/npcComponents.jsx';
import { VoicesAudience, loadVoices } from '../../src/components/primitives/CardVoice.jsx';

const born = (plan, seed) => {
  const row = TOWNS.find((t) => t.plan === plan && t.seed === seed);
  const town = generateSettlementPipeline(birthConfig(row.config), null, { seed: row.seed, customContent: {} });
  return withPublicProse(town, composePublicProse(town));
};
/** Another town whose people carry the page's ids, as ids repeat across births. */
const sharingIds = (page, other) => {
  const ids = new Map((other.npcs || []).map((n, i) => [String(n.id), page.npcs[i % page.npcs.length].id]));
  const to = (id) => (ids.has(String(id)) ? ids.get(String(id)) : id);
  return {
    ...other,
    npcs: other.npcs.map((n) => ({ ...n, id: to(n.id) })),
    relationships: (other.relationships || []).map((r) => ({ ...r, from: to(r.from), to: to(r.to) })),
  };
};

/** That other town with its seat empty, its keeper carrying the id of a person the page's ties name. */
const withEmptySeat = (page, other) => {
  const gov = governingFactionOf(other);
  const tie = (page.relationships || [])[0];
  if (!gov || !tie) return null;
  const power = nameOf(gov);
  const keeper = other.npcs.find((n) => (n.memberships || []).some((m) => m?.power === power && m?.rank === 1));
  if (!keeper) return null;
  const ps = other.powerStructure || {};
  return {
    ...other,
    npcs: other.npcs.map((n) => (n === keeper ? { ...n, id: tie.from } : n)),
    powerStructure: { ...ps, factions: (ps.factions || []).map((f) => (f === gov ? { ...f, modifiers: [...(f.modifiers || []), 'vacant'] } : f)) },
  };
};

const FACES = {
  'a shared page, the switch off': (t) => ({ record: projectShareVeil(toPublicSafe(t), writeShareVeil(null, [])), playerView: true, publicDossier: true }),
  'a shared page, the switch on': (t) => ({ record: galleryPayloadFor(t), playerView: false, publicDossier: true }),
};
const OWNER = (t) => ({ record: t, playerView: false, publicDossier: false });

const openAll = (container) => {
  for (let pass = 0; pass < 6; pass += 1) {
    const shut = [...container.querySelectorAll('button[aria-expanded="false"]')];
    if (!shut.length) return;
    shut.forEach((b) => act(() => { fireEvent.click(b); }));
  }
};
const named = (rec) => (rec.npcs || []).slice(0, 4).map((n) => n.name).filter(Boolean);
const SURFACES = {
  'the People tab': (f) => <NPCsTab npcs={f.record.npcs} settlement={f.record} narrativeNote={null} pinnedIds={new Set()} playerView={f.playerView} publicDossier={f.publicDossier} />,
  "the Relationships tab": (f) => <RelationshipsTab settlement={f.record} playerView={f.playerView} publicDossier={f.publicDossier} />,
  "the search's person result": (f) => (
    <>{named(f.record).map((q) => <DossierSearchResults key={q} settlement={f.record} query={q} tabs={[{ id: 'npcs', label: 'People' }]} publicDossier={f.publicDossier} playerView={f.playerView} onOpenTab={() => {}} />)}</>
  ),
  "the search's tie result": (f) => (
    <>{named(f.record).map((q) => <DossierSearchResults key={q} settlement={f.record} query={q} tabs={[{ id: 'relationships', label: 'Relationships' }]} publicDossier={f.publicDossier} playerView={f.playerView} onOpenTab={() => {}} />)}</>
  ),
};
const STORE_EMPTY = { settlement: null, savedSettlements: [], campaigns: [], editMode: false };
const shown = (element, store) => {
  act(() => { useStore.setState({ ...STORE_EMPTY, ...store }); });
  const { container, unmount } = render(element);
  openAll(container);
  const out = { text: container.textContent || '', ties: container.querySelectorAll('[data-testid="npc-card-ties"]').length };
  unmount();
  return out;
};

afterEach(() => { cleanup(); act(() => { useStore.setState(STORE_EMPTY); }); });

const PAIRS = [['C', 'dp-thorp-2', 'C', 'dp-thorp-27'], ['C', 'dp-town-36', 'C', 'dp-town-0'], ['V', 'dp-city-104', 'C', 'dp-city-1']];

describe('the live card reads the record its page is handed and nothing else, on every surface that mounts it', () => {
  /** @type {Array<{ label: string, town: any, other: any }>} */ const CASES = [];
  beforeAll(async () => {
    await loadGenerationLawPayloads();
    for (const [p, s, op, os] of PAIRS) {
      const town = born(p, s);
      const other = sharingIds(town, born(op, os));
      CASES.push({ label: `${p}:${s}`, town, other, seat: withEmptySeat(town, other) });
    }
  }, 240000);

  test('the cases are not vacuous: two towns have ties, and each other town ties the page\'s ids', () => {
    const tied = CASES.filter((c) => (c.town.relationships || []).length > 0);
    expect(tied.length).toBeGreaterThanOrEqual(2);
    for (const c of tied) {
      const ids = new Set(c.town.npcs.map((n) => String(n.id)));
      expect((c.other.relationships || []).some((r) => ids.has(String(r.from)) || ids.has(String(r.to))), c.label).toBe(true);
    }
    expect(CASES.filter((c) => c.seat).length, 'an empty seat is made').toBeGreaterThanOrEqual(1);
  });

  for (const [face, make] of Object.entries(FACES)) {
    for (const [surface, mount] of Object.entries(SURFACES)) {
      test(`${face}, ${surface}: what prints in every state of the store is what an empty store prints, and no tie prints`, () => {
        for (const c of CASES) {
          const f = make(c.town);
          const empty = shown(mount(f), {});
          expect(empty.ties, `${c.label}, the store empty`).toBe(0);
          for (const [state, store] of [['the page\'s own town', { settlement: c.town }], ['another town', { settlement: c.other }], ['another town, its seat empty', { settlement: c.seat }]]) {
            if (!store.settlement) continue;
            const got = shown(mount(f), store);
            expect(got.ties, `${c.label}, the store holding ${state}`).toBe(0);
            expect(got.text, `${c.label}, the store holding ${state}`).toBe(empty.text);
          }
        }
      }, 240000);
    }
  }

  for (const [surface, mount] of Object.entries(SURFACES)) {
    test(`the owner's own page (the control), ${surface}: the card reads the page's own record, never the store's`, () => {
      for (const c of CASES) {
        const f = OWNER(c.town);
        const own = shown(mount(f), { settlement: c.town });
        for (const [state, store] of [['nothing', {}], ['another town', { settlement: c.other }], ['another town, its seat empty', { settlement: c.seat || c.other }]]) {
          expect(shown(mount(f), store).text, `${c.label}, the store holding ${state}`).toBe(own.text);
        }
      }
    }, 240000);
  }

  test("the owner's own page prints the page's own ties (the control that the reader's arm is not vacuous)", () => {
    const c = CASES.find((x) => (x.town.relationships || []).length > 0);
    expect(shown(SURFACES['the People tab'](OWNER(c.town)), { settlement: c.town }).ties).toBeGreaterThan(0);
  });

  test("a reader's page: the tie card's town is none, so a handed record with its seat empty prints the role lines a held seat prints (the owner's page the control)", () => {
    const roleLines = (element) => {
      act(() => { useStore.setState(STORE_EMPTY); });
      const { container, unmount } = render(element);
      const lines = [...container.querySelectorAll('[data-sf-chrome]')].map((e) => e.textContent).join('|');
      unmount();
      return lines;
    };
    let seen = 0;
    for (const c of CASES) {
      const gov = governingFactionOf(c.town);
      const power = gov && nameOf(gov);
      const keeper = power && c.town.npcs.find((n) => (n.memberships || []).some((m) => m?.power === power && m?.rank === 1));
      const mate = keeper && c.town.npcs.find((n) => n !== keeper);
      if (!keeper || !mate) continue;
      const tie = { from: keeper.id, to: mate.id, npc1Name: keeper.name, npc2Name: mate.name, npc1Role: keeper.role, npc2Role: mate.role, type: 'ally', typeName: 'Ally', strength: 'strong' };
      const held = { ...c.town, relationships: [tie, ...(c.town.relationships || [])] };
      const ps = held.powerStructure || {};
      const empty = { ...held, powerStructure: { ...ps, factions: (ps.factions || []).map((f) => (f === gov ? { ...f, modifiers: [...(f.modifiers || []), 'vacant'] } : f)) } };
      for (const surface of ['the Relationships tab', "the search's tie result"]) {
        const owner = [roleLines(SURFACES[surface](OWNER(held))), roleLines(SURFACES[surface](OWNER(empty)))];
        if (owner[0] === owner[1]) continue;
        for (const [face, make] of Object.entries(FACES)) {
          const servedEmpty = make(empty);
          if (!(servedEmpty.record.relationships || []).some((r) => String(r.from) === String(keeper.id))) continue;
          expect(roleLines(SURFACES[surface](servedEmpty)), `${c.label}, ${face}, ${surface}`).toBe(roleLines(SURFACES[surface](make(held))));
          seen += 1;
        }
      }
    }
    expect(seen, 'the case is made on at least one face').toBeGreaterThan(0);
  }, 240000);

  test("a reader's page: the search's person result prints what the card with no town prints, as a visitor with an empty store is printed today", () => {
    let compared = 0;
    for (const c of CASES) {
      for (const [face, make] of Object.entries(FACES)) {
        const f = make(c.town);
        for (const name of named(f.record)) {
          const npc = f.record.npcs.find((n) => n.name === name);
          act(() => { useStore.setState(STORE_EMPTY); });
          const found = render(<DossierSearchResults settlement={f.record} query={name} tabs={[{ id: 'npcs', label: 'People' }]} publicDossier={f.publicDossier} playerView={f.playerView} onOpenTab={() => {}} />);
          openAll(found.container);
          // RE-AIMED (SEARCH 3, (SB2); the owner's word of about 02:08 UTC on 2026-12-20, "Also it's showing boxed cards for search
          // results which is against the brand of the dossier"): a found person is the People page's own entry, so the result is
          // compared with that entry handed no town, as a reader's page hands it. The same equality and the same floor.
          const got = [...found.container.querySelectorAll('[data-search-object="npc"] > section.lk-people-person')].find((e) => e.textContent.includes(name));
          const gotText = got ? got.textContent : null;
          found.unmount();
          if (gotText == null) continue;
          const alone = render(<Person npc={npc} settlement={f.record} town={null} reader placeNames={null} />);
          openAll(alone.container);
          const want = alone.container.firstElementChild.textContent;
          alone.unmount();
          expect(gotText, `${c.label}, ${face}, ${name}`).toBe(want);
          compared += 1;
        }
      }
    }
    expect(compared, 'the search found the cards it was asked for').toBeGreaterThanOrEqual(6);
  });

  test("a card hands its quote the page's own record: the provider's record does not move it", async () => {
    await loadVoices();
    for (const c of CASES) {
      const quoteWith = (given) => {
        const { container, unmount } = render(
          <VoicesAudience value={{ audience: 'owner', settlement: given }}>
            {c.town.npcs.map((n) => <NPCInlineCard key={String(n.id)} npc={n} settlement={c.town} />)}
          </VoicesAudience>,
        );
        const lines = [...container.querySelectorAll('[data-testid="card-voice"]')].map((e) => e.textContent).join('|');
        unmount();
        return lines;
      };
      act(() => { useStore.setState({ ...STORE_EMPTY, settlement: c.town }); });
      expect(quoteWith(c.other), c.label).toBe(quoteWith(c.town));
    }
  });
});

describe("a whereabouts place: no roster on a reader's page; a raw id never prints", () => {
  const PLACE = 'save-place-7';
  const ROSTER = [{ id: PLACE, settlement: { name: 'Dulwich' } }];
  const held = { id: 'npc-held', name: 'Aldo Held', role: 'Reeve', whereabouts: { state: 'hostage', placeId: PLACE } };
  const card = (reader) => {
    const { container, unmount } = render(<NPCInlineCard npc={held} settlement={{ npcs: [held] }} reader={reader} />);
    openAll(container);
    const text = container.textContent || '';
    unmount();
    return text;
  };
  test("on a reader's page the card reads no roster: the place reads \"another settlement\"", () => {
    for (const roster of [[], ROSTER]) {
      act(() => { useStore.setState({ ...STORE_EMPTY, savedSettlements: roster }); });
      const text = card(true);
      expect(text).toContain('Held in another settlement.');
      expect(text).not.toContain('Dulwich'); // anchored: the line above proves text holds the card's place line
      expect(text).not.toContain(PLACE); // anchored: the card's place line is asserted two lines above
    }
  });
  test("on the owner's own page the roster names the place, and with no name the place reads \"another settlement\"", () => {
    act(() => { useStore.setState({ ...STORE_EMPTY, savedSettlements: ROSTER }); });
    expect(card(false)).toContain('Held in Dulwich.');
    act(() => { useStore.setState({ ...STORE_EMPTY, savedSettlements: [] }); });
    const text = card(false);
    expect(text).toContain('Held in another settlement.');
    expect(text).not.toContain(PLACE); // anchored: the line above proves the subject is there to be searched
  });
});
