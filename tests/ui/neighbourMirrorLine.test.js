/**
 * @vitest-environment jsdom
 *
 * neighbourMirrorLine.test.js — FP IN-1b: the standing line ON THE RENDERED SURFACE.
 *
 * IN-1a deferred this pin deliberately, and recorded why: a rendered-surface NEGATIVE
 * passes when the surface never rendered at all. So every absence here stands on a
 * PRESENCE measured in the same breath, on the same rendered output, and the scanner that
 * proves the absence is itself shown to convict.
 *
 *   C4 — THE DARK GOLDEN, DRIVEN. The tab renders three times over one settlement and one
 *     campaign — key ABSENT, key explicitly FALSE, and key LIT over a world carrying no
 *     outbound record — and all three must equal the surface as it stood BEFORE this wave
 *     existed. That baseline was captured from the unmodified component at
 *     6ad9f8dd, against this file's own fixture, and is pinned here by exact byte length
 *     and digest. It replaces the dormancy fence's retired both-flag-states claim: the
 *     world never moved and still does not, but from IN-1b onward the claim that matters
 *     is about the SURFACE, and it is driven rather than asserted.
 *
 *   C5 — THE PHRASE SCAN, with its presence pin and its mutant control.
 *
 *   C6 (rendered half) — the public-dossier boundary, driven in both directions.
 *
 * createElement (not JSX) in a .js file: test files get no JSX transform here. The NAMED
 * export is the unmemoized component, so each render really re-runs the derivation.
 *
 * @enforced-by this file
 */
import { createHash } from 'node:crypto';

import React from 'react';
import { afterEach, describe, expect, test } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import {
  NEIGHBOUR_MIRROR_HEADING, MIRROR_BAND_WORDS, neighbourMirrorLines,
} from '../../src/domain/display/neighbourMirror.js';
import { MIRROR_PERCEPTION_BANNED } from '../../src/domain/worldPulse/secondOrderBelief.js';
import { INFORMATION_KIND_REGISTRY } from '../../src/domain/worldPulse/informationNews.js';
import { useStore } from '../../src/store/index.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
// The tab's section heads print in the kit's case (LOOK WORLD A 3, 2026-12-15: deviceChoices :: headIn); the mirror's own
// heading is unchanged by it.
import { headIn } from '../../src/design/organic/deviceChoices.js';

const e = React.createElement;

/**
 * THE PRE-WAVE SURFACE, captured from the unmodified component before the first edit of
 * this packet, against the very fixture below. Length and digest together: a digest alone
 * cannot say how far a drift went, and a length alone cannot say a byte changed.
 */
// RE-RECORDED 2026-11-02 (the fifth round): 2323 → 3785 bytes. The dark surface grew by the
// section's ? pill (X-42, copy/sectionHelp.js :: relationships) and the flush rule's edges
// (X-44); the probe confirmed both strings in the rendered HTML and nothing of the mirror line.
// RE-RECORDED 2026-12-15 (LOOK WORLD A 3, signed by the twentieth chair on the seat's stop): 3785 bytes, sha256
// 3e57d8808596bfbf663337587ba33458093fb313d095a40fc6bb173e5ea83985 → 1144 bytes, sha256
// ff74e3992640bffc3a7b29a3c6dcb63ca7010e4b9349480b9736c2ebf42bcb05. The new source: the Relationships tab set in the kit's
// devices, commit c4ed8c72a473ed6ffe1ecb5eee07953c4b737947. THE PROBE, read off the rendered text: the new dark surface
// holds nothing of the mirror's line (not its heading, not the composed line, no variant of its pool, no band word, no
// "DM truth"). THE WORDS: on this file's fixture the dark surface prints the same words in the same order on the old tab
// and the rebuilt one, but for the head in the kit's case, the printed fold arrows gone and a space between the
// neighbour's name and its kind. The three dark states still render byte for byte the same; the lit state differs.
// RE-RECORDED 2026-12-22 (RUN 2): 1144 bytes, sha256 ff74e3992640bffc3a7b29a3c6dcb63ca7010e4b9349480b9736c2ebf42bcb05 -> 661 bytes, sha256
// 502d771e870c44fae03f9852bc5241b04019dec32b0da1e29b3dcedaae66bba6. The orders: "Remove the ? And their associated text" (POP-UPS 4: the
// head's pill gone) and "Remember there are no collapsible in the dossier" (NO FOLDS F3: the neighbour's open control gone, its lines
// standing). THE PROBE, read off the rendered text ("Neighbours (1)", the name, its kind, its size): the dark surface holds nothing of
// the mirror (not its heading, not the composed line, no variant of its pool, no banned word). The three dark states render byte for byte
// the same; the lit state differs.
const DARK_GOLDEN_BYTES = 661;
const DARK_GOLDEN_SHA256 = '502d771e870c44fae03f9852bc5241b04019dec32b0da1e29b3dcedaae66bba6';

const SETTLEMENT = {
  _seed: 'seed-in1b',
  id: 's',
  name: 'Ashford',
  npcs: [],
  factions: [],
  neighbourNetwork: [{
    id: 'nb_o',
    name: 'Bramwell',
    neighbourName: 'Bramwell',
    neighbourTier: 'town',
    relationshipType: 'ally',
    description: 'A steady road runs between them.',
  }],
};

const SAVED = [
  { id: 's', settlement: { id: 's', name: 'Ashford' } },
  { id: 'o', settlement: { id: 'o', name: 'Bramwell' } },
  { id: 'p', settlement: { id: 'p', name: 'Corvale' } },
];

const PLANT = { liarId: 's', subjectId: 's', audienceId: 'o', assertedBand: 3, seededTick: 10 };

/** A flag that is genuinely ABSENT, distinguishable from one left to a default. */
const UNSET = Symbol('rules absent');

/**
 * @param {{ flag?: unknown, disinfo?: unknown[] }} args
 */
function seedStore({ flag = true, disinfo = [PLANT] } = {}) {
  useStore.setState({
    campaigns: [{
      id: 'c1',
      settlementIds: ['s', 'o', 'p'],
      worldState: {
        tick: 12,
        ...(flag === UNSET ? {} : { simulationRules: { secondOrderBeliefEnabled: flag } }),
        spatialLedgers: { disinfo },
      },
    }],
    savedSettlements: SAVED,
  });
}

/** The DM viewer, which is the strongest case: it is the one that renders the most. */
function renderTab(props = {}) {
  const { container } = render(e(RelationshipsTab, {
    settlement: SETTLEMENT, saveId: 's', viewerIsPremium: true, playerView: false, publicDossier: false, ...props,
  }));
  return container;
}

const initialCampaigns = useStore.getState().campaigns;
const initialSaved = useStore.getState().savedSettlements;
afterEach(() => {
  cleanup();
  useStore.setState({ campaigns: initialCampaigns, savedSettlements: initialSaved });
});

/**
 * The scanner C5 stands on: the four single words matched on word boundaries, and the one
 * phrase matched as a lowercase substring.
 * @param {string} text @returns {string[]}
 */
function perceptionHits(text) {
  const lower = text.toLowerCase();
  const words = new Set(lower.split(/[^a-z]+/).filter(Boolean));
  return MIRROR_PERCEPTION_BANNED.filter((banned) => (banned.includes(' ')
    ? lower.includes(banned)
    : words.has(banned)));
}

/**
 * IN-1c-a: THE SENTENCE IS NO LONGER TRANSCRIBABLE, so it is DERIVED from the same read-model
 * the component calls, over the same fixture the store is seeded with. Every presence and
 * absence below reads against THIS rather than against a copied sentence — a transcription
 * would have to be re-typed the day a chair annex act touched the corpus, and until somebody
 * noticed, an absence pin would be passing because it named prose nothing renders.
 * @returns {string} the standing line the lit fixture actually composes for Bramwell
 */
function composedLine() {
  const [row] = neighbourMirrorLines({
    worldState: {
      tick: 12,
      simulationRules: { secondOrderBeliefEnabled: true },
      spatialLedgers: { disinfo: [PLANT] },
    },
    settlementId: 's',
    counterpartIds: ['o', 'p'],
    tick: 12,
    nameFor: (id) => SAVED.find((entry) => entry.id === id)?.settlement.name || String(id),
  });
  return row.line;
}

/** The governed pool rendered under the interpolation the read-model supplies for this fixture. */
function governedPool() {
  const row = INFORMATION_KIND_REGISTRY.find((candidate) => candidate.kind === 'mirror_standing_line');
  const interp = { band: MIRROR_BAND_WORDS.strong, counterpart: 'Bramwell' };
  return row.pool.map((variant) => {
    const raw = typeof variant === 'function' ? String(variant(interp)) : String(variant);
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  });
}

describe('C4 — the dark golden, driven over the rendered surface', () => {
  test('the pre-wave baseline is pinned by two independent measures', () => {
    // A control on the pin itself: a truncated or empty digest would let every
    // comparison below pass against nothing.
    expect(DARK_GOLDEN_SHA256).toHaveLength(64);
    expect(DARK_GOLDEN_BYTES).toBeGreaterThan(500);
  });

  test('ABSENT, FALSE, and LIT-WITH-NO-RECORD all render the pre-wave surface exactly', () => {
    const states = [
      ['key absent', { flag: UNSET, disinfo: [PLANT] }],
      ['key explicitly false', { flag: false, disinfo: [PLANT] }],
      ['key lit, nothing ever shown', { flag: true, disinfo: [] }],
    ];
    const rendered = [];
    for (const [label, world] of states) {
      seedStore(world);
      const html = renderTab().innerHTML;
      cleanup();
      expect(Buffer.byteLength(html), `${label}: byte length moved`).toBe(DARK_GOLDEN_BYTES);
      expect(createHash('sha256').update(html).digest('hex'), `${label}: the surface moved`)
        .toBe(DARK_GOLDEN_SHA256);
      rendered.push([label, html]);
    }
    // …and identical to EACH OTHER as whole strings, so a failure reads as a diff rather
    // than as two digests that disagree.
    expect(rendered[1][1]).toBe(rendered[0][1]);
    expect(rendered[2][1]).toBe(rendered[0][1]);
  });

  test('the golden is a DARK claim only — the same fixture LIT does move the surface', () => {
    // Without this, a component that rendered nothing under every condition would satisfy
    // every assertion above and prove nothing at all.
    seedStore();
    const litHtml = renderTab().innerHTML;
    expect(createHash('sha256').update(litHtml).digest('hex')).not.toBe(DARK_GOLDEN_SHA256);
    expect(Buffer.byteLength(litHtml)).toBeGreaterThan(DARK_GOLDEN_BYTES);
  });
});

describe('C5 — the rendered-surface phrase scan, standing on a presence pin', () => {
  test('THE PRESENCE PIN: the lit surface really carries the heading and a band phrase', () => {
    seedStore({ disinfo: [] });
    const darkText = renderTab().textContent;
    cleanup();
    seedStore();
    const text = renderTab().textContent;
    // The floor is MEASURED against the same surface with nothing to say, not guessed:
    // the block must add real prose, and every absence in this describe stands on it.
    expect(text.length).toBeGreaterThan(darkText.length + 100);
    expect(text).toContain(NEIGHBOUR_MIRROR_HEADING);
    // IN-1c-a: the standing sentence is now one of NINE authored variants, so the surface is
    // pinned against the line the read-model actually composes for this fixture and against
    // the governed pool that line must belong to. ⛔ Never a transcribed sentence: the corpus
    // is the authority, and this file is not a second copy of it.
    const line = composedLine();
    expect(governedPool()).toContain(line);
    expect(text).toContain(line);
    // THE BLOCK LAW (X-16 rung 6, BUILD-W2-BLOCKLAW U5): the mirror reads the campaign's own
    // ledger, so it is campaign-only and follows the generated neighbour cards.
    expect(text.indexOf(headIn('Neighbours ('))).toBeGreaterThanOrEqual(0);
    expect(text.indexOf(NEIGHBOUR_MIRROR_HEADING)).toBeGreaterThan(text.indexOf(headIn('Neighbours (')));
  });

  test('the scanner itself CONVICTS — a mutant string carrying each banned form is flagged', () => {
    // A scanner that cannot convict is decoration, and every absence below would be too.
    expect(MIRROR_PERCEPTION_BANNED.length).toBeGreaterThan(0);
    expect(perceptionHits('the court believes we are strong')).toContain('believes');
    expect(perceptionHits('a mighty realm, in their eyes')).toContain('in their eyes');
    for (const banned of MIRROR_PERCEPTION_BANNED) {
      expect(perceptionHits(`prose that says ${banned} plainly`), banned).toContain(banned);
    }
  });

  test('the lit surface speaks the record and never a mind', () => {
    seedStore();
    const text = renderTab().textContent;
    // The presence pin above governs this subject; the scan runs over the same rendered
    // output, so an empty result here is a measurement and not a vacuum.
    expect(text).toContain(NEIGHBOUR_MIRROR_HEADING);
    expect(perceptionHits(text)).toEqual([]);
  });
});

describe('C6 (rendered half) — the DM expansion and the public-dossier boundary', () => {
  test('a DM viewer gets the deriving record; a player viewer gets the line alone', () => {
    seedStore();
    const dmText = renderTab().textContent;
    expect(dmText).toContain('How the clerk knows'); // RE-AIMED (the owner's words of 2026-12-25: "replace anything that says DM secret only or such immersion breaking language"): was 'DM truth'
    expect(dmText).toContain('a story we seeded in their court');
    cleanup();
    seedStore();
    const playerText = renderTab({ playerView: true }).textContent;
    // The LINE is a court's own bookkeeping and renders on both views…
    expect(playerText).toContain(composedLine());
    // …and the DM view drew the SAME sentence, which is the property the seed exists to hold:
    // the seam moves the expansion and never the line, so a seed read off the row's own
    // DM-nulled date would red here rather than silently giving two viewers two voices.
    expect(dmText).toContain(composedLine());
    // …while the expansion is the only DM-gated half. The line above is the anchor.
    for (const label of ['How the clerk knows', 'DM truth']) expectAbsentWithAnchor(playerText, label, NEIGHBOUR_MIRROR_HEADING, 'player view keeps the line, drops the expansion');
  });

  test('a PUBLIC dossier renders none of the block — not the line, not the heading', () => {
    seedStore();
    const publicText = renderTab({ publicDossier: true }).textContent;
    // The anchor is the sibling section on the very same render: it proves the tab is
    // alive and populated, so the heading's absence is a suppression and not an
    // empty component.
    expectAbsentWithAnchor(publicText, NEIGHBOUR_MIRROR_HEADING, headIn('Neighbours ('), 'public dossier suppresses the whole block');
    // ⛔ RE-POINTED AT IN-1c-a, and the re-point is the point: this absence named a sentence
    // the composer no longer writes, so it would have gone on passing forever while measuring
    // nothing at all. It now names the line the lit fixture genuinely renders.
    expectAbsentWithAnchor(publicText, composedLine(), headIn('Neighbours ('), 'public dossier carries no standing line');
  });
});
