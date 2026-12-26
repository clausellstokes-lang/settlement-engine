/**
 * @vitest-environment jsdom
 *
 * THE PUBLIC PAGE PRINTS THE OWNER'S PLAYER VIEW (STYLE-RULINGS-2 B10(a); lane SW-B7b PROJECTION,
 * the chair's law of 12:5x: public = the owner's PLAYER-audience view minus the veiled rows,
 * byte for byte).
 *
 * For each lit desk family's tabs, on the twelve fixture towns (soak1k-0..11):
 *   A — the owner's record, rendered as the owner's player view (`playerView`);
 *   B — the shared page: the record stamped by the save path's composer, projected
 *       (`projectShareVeil(toPublicSafe(stamped))`) and rendered `publicDossier`.
 * The prose lines (six words or more, by paragraph) that A prints and B does not must be NONE:
 * every sentence the owner's player view prints, the shared page prints, character for character.
 * RED-FIRST: at each family's parent the shared page drew SILENT there, so A − B held its corpus.
 *
 * And RULE 1 rendered: an UNSTAMPED record (a save not yet re-published) prints none of the
 * shipped sentences — silence, never a re-draw.
 */
import React from 'react';
import { describe, it, expect, beforeAll, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { birth, ensureLaws } from '../../scripts/audit/soak-review/corpus.mjs';
import { generalDeskLines } from '../../src/components/new/generalDeskRead.js';
import { waresPassHere } from '../../src/domain/display/chainsOnPage.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil, writeShareVeil } from '../../src/domain/display/galleryVeil.js';
import { publicProseOf, withPublicProse } from '../../src/domain/display/publicProse.js';
import { composePublicProse } from '../../src/components/new/publicProseCompose.js';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { ResourcesTab } from '../../src/components/new/tabs/ResourcesTab.jsx';
import { DailyLifeTab } from '../../src/components/new/tabs/DailyLifeTab.jsx';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { ViabilityTab } from '../../src/components/new/tabs/ViabilityTab.jsx';
import { stressorsDeskRead } from '../../src/components/new/stressorsDeskRead.js';
import { overviewStressesOf, criminalStructureOf } from '../../src/components/new/deskHostArgs.js';
import { defenseDeskRead, DEFENSE_LENSES } from '../../src/components/new/defenseDeskRead.js';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import FaithTab from '../../src/components/new/tabs/FaithTab.jsx';
import MagicTab from '../../src/components/new/tabs/MagicTab.jsx';
import { magicDeskRead } from '../../src/components/new/magicDeskRead.js';
import { cardInstitutionVeilOf } from '../../src/domain/people/cardPowers.js';
import { isolationDeskRead } from '../../src/components/new/viabilityDeskRead.js';
import SteadingsSection from '../../src/components/new/tabs/SteadingsSection.jsx';
import { faithDeskReadings, warFaithDeskRungs } from '../../src/components/new/tabs/WarFaithDesk.jsx';
import { powerDeskRead, powerDeskReadings, governanceAccountRead } from '../../src/components/new/powerDeskRead.js';
import { economyDeskRead } from '../../src/components/new/economyDeskRead.js';

afterEach(cleanup);

const TOWNS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
/**
 * R7 (RULING-R, the eleventh chair, 2026-11-27) read the viability site beside a contradiction, on soak1k-24, the first of the corpus that holds one; since
 * ROUND 2 the site is silent there too (`SILENT_SITE`).
 * RE-KEYED 2026-12-23 (RUN 23, the forge's figures set for the opening, 3d53e4737e to d4c98b156a): the services site (the line beside a town's service rows) prints
 * on none of the twelve any more; soak1k-18, the first of the corpus that prints it (18 and 38 of 0..39), joins that site's rows.
 * @type {Record<string, number[]>}
 */
const SITE_TOWNS = { services: [...TOWNS, 18] };
const WITH_AN_ISSUE = 24;

/**
 * The lit tabs, each as the router mounts it (OutputContainer.jsx's cases).
 * @type {Record<string, (s: any, gate: {publicDossier?: boolean, playerView?: boolean}) => React.ReactElement>}
 */
const TABS = {
  economics: (s, gate) => <EconomicsTab settlement={s} narrativeNote={null} {...gate} />,
  services: (s, gate) => <ServicesTab services={s.availableServices} settlement={s} narrativeNote={null} {...gate} />,
  resources: (s, gate) => <ResourcesTab settlement={s} narrativeNote={null} {...gate} />,
  daily_life: (s, gate) => <DailyLifeTab settlement={s} {...gate} />,
  overview: (s, gate) => <OverviewTab settlement={s} narrativeNote={null} {...gate} />,
  history: (s, gate) => <HistoryTab settlement={s} narrativeNote={null} {...gate} />,
  viability: (s, gate) => <ViabilityTab settlement={s} narrativeNote={null} {...gate} />,
  defense: (s, gate) => <DefenseTab settlement={s} narrativeNote={null} {...gate} />,
  power: (s, gate) => <PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} {...gate} />,
  faith: (s, gate) => <FaithTab settlement={s} {...gate} />,
  magic: (s, gate) => <MagicTab settlement={s} {...gate} />,
};

/**
 * WHERE EVERY FAMILY A TAB HOSTS IS LIT, the remainder A − B is NONE. A tab that also prints a
 * family not yet lit (or a line the projection's own field set strips) is pinned per family
 * below instead, and joins this list in the cause that completes it.
 */
const COMPLETE = ['economics', 'services', 'resources', 'daily_life', 'history', 'defense', 'magic', 'viability', 'overview'];

/**
 * THE VEILED ROWS, per tab: lines the owner's player view prints that the projection strips by
 * law, so the shared page's silence there is the veil, not a gap. The crisis card's "Hook:" rows
 * read `crisisHook` (the `hook` denylist token; §6.3 finding 3, ruled veiled).
 * CL-5b (the chair's ruling of 02:58 UTC on 2026-12-14, JOIN CURES 4): the lead tie's phrasing, and only it, where one of
 * the lead's two people is a veiled card of the owner's record (`cardInstitutionVeilOf`, the projection's own test of a
 * withheld end): the shared page serves that tie without its prose (src/domain/display/publicSafe.js, CL-5b).
 * @type {Record<string, (line: string, owner: any) => boolean>}
 */
const VEILED = {
  overview: (line, owner) => line.startsWith('Hook: ') || leadTieWithWithheldEnd(line, owner),
};

/** CL-5b: the line is the owner's lead tie's phrasing and one of its two people is a veiled card. */
function leadTieWithWithheldEnd(line, owner) {
  const lead = owner?.prominentRelationship;
  if (!lead || typeof lead.phrasing !== 'string' || line !== lead.phrasing.replace(/\s+/g, ' ').trim()) return false;
  const veiled = new Set((owner.npcs || []).filter((c) => c && cardInstitutionVeilOf(c) === 'veiled').map((c) => c.name));
  return veiled.has(lead.npc1) || veiled.has(lead.npc2);
}

/**
 * PDF-CURE D-13b (the fifteenth chair's ruling, 2026-12-05): the income-mix line (DS-ECO-12) on the shared page is counted
 * from the income rows THAT page shows, so where the veil leaves out a row the line is the page's own, not the owner's.
 * The one difference allowed: a line of the owner's player view holding the owner's income-mix sentence, where the stamp's
 * sentence differs, is on the shared page with the stamp's sentence in its place, every other character equal.
 * @param {any} owner @param {any} shared @returns {[string, string] | null}
 */
function incomeMixCountedOnThePage(owner, shared) {
  const own = /** @type {any} */ (economyDeskRead(owner, { playerView: true, tier: owner?.tier })).incomeMix?.sentence;
  const page = /** @type {any} */ (publicProseOf(shared, 'economy:economics'))?.incomeMix?.sentence;
  return own && page && own !== page ? [own, page] : null;
}

/**
 * THE LIT FAMILIES' SITES, by tab: every string the save shipped at these sites that the owner's
 * player view prints, the shared page prints, character for character.
 * @type {Record<string, ReadonlyArray<string>>}
 */
const SITES = {
  economics: ['economy:economics', 'general:economics'],
  services: ['economy:services'],
  resources: ['economy:resources'],
  daily_life: ['economy:daily_life'],
  overview: ['general:overview', 'stressors:overview'],
  history: ['general:history'],
};
/** ROUND 2, trade 4 (2026-12-25): the one pool of this site, a story that contradicts itself, has left the page, so the site ships no line at all. */
const SILENT_SITE = 'general:viability';

/** Every string in a shipped site, at any depth. */
function shippedStrings(record, site) {
  const out = [];
  const walk = (v) => {
    if (typeof v === 'string') { if (v.split(' ').length >= 4) out.push(v); return; }
    if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(publicProseOf(record, site));
  return out;
}

/** @type {Record<number, {owner: any, shared: any, unstamped: any}>} */
const towns = {};
beforeAll(async () => {
  await ensureLaws();
  for (const i of new Set([...TOWNS, WITH_AN_ISSUE, ...Object.values(SITE_TOWNS).flat()])) {
    const owner = birth(i).settlement;
    const stamped = withPublicProse(owner, composePublicProse(owner));
    towns[i] = {
      // S-D-Y1-e (2026-11-29): A is the owner's record AS THE SAVE STAMPS IT (every save stamps it). Rendered as a reader
      // (the player view), the unstamped record takes the reader's fail-closed arm for a DM's own words (`display/ownWords.js`:
      // no `ownWords` on the stamp, both safety fields as stored), which no app page reaches: the player view is a public
      // page's alone (S-E-4-c). The unstamped arm below (RULE 1) keeps the unstamped record.
      owner: stamped,
      shared: projectShareVeil(toPublicSafe(stamped), null),
      unstamped: projectShareVeil(toPublicSafe(owner), null),
    };
  }
}, 120_000);

/**
 * WHAT PASSES THROUGH (2026-12-25), by the same rule: the line on the exports and the line on the market say that goods pass only where they do on the
 * page that prints them, so where the veil leaves out every institution that carries a trade (contraband) the shared page has the stamp's own sentence.
 * @param {any} owner @param {any} shared @returns {Array<[string, string]>}
 */
function passingToldByThePage(owner, shared) {
  const atRest = projectShareVeil(toPublicSafe(owner), writeShareVeil({}, [])); // the record the stamp is composed for
  if (!waresPassHere(owner) || waresPassHere(atRest)) return [];
  const pairs = [
    [economyDeskRead(owner, { playerView: true, tier: owner?.tier }).exportPosture?.sentence, publicProseOf(shared, 'economy:economics')?.exportPosture?.sentence],
    ...generalDeskLines(owner, { playerView: true }).overview.siteLines.map((line, i) => [line, publicProseOf(shared, 'general:overview')?.siteLines?.[i]]),
  ];
  return /** @type {Array<[string, string]>} */ (pairs.filter(([own, page]) => own && page && own !== page));
}

/** The prose lines a render prints: each paragraph's text, six words or more. */
function proseLines(element) {
  const { container, unmount } = render(element);
  const lines = [...container.querySelectorAll('p')]
    .map((p) => (p.textContent || '').replace(/\s+/g, ' ').trim())
    .filter((t) => t.split(' ').length >= 6);
  unmount();
  return lines;
}

/**
 * THE MAGIC PAGE'S OWN WORDS JOIN ITS PROSE (RE-AIMED 2026-12-25, the owner's order that a settlement's page say nothing of the wider world's
 * magic): seven of the twelve have none, and their one sentence, "There is no magic here.", is five words, under the six a line of prose
 * is counted from; it was seven. So that sentence is read there by its place, and the facets and the uses of magic with it.
 */
const magicWords = (element) => {
  const { container, unmount } = render(element);
  const words = [...container.querySelectorAll('.lk-magic-display, [data-facet], [data-role-line]')].map((r) => (r.textContent || '').replace(/\s+/g, ' ').trim());
  unmount();
  return words;
};
const linesFor = (tab, element) => [...proseLines(element), ...(tab === 'magic' ? magicWords(element) : [])];

describe('the shared page prints the owner\'s player view, line for line', () => {
  for (const tab of COMPLETE) {
    it.each(TOWNS)(`${tab}, soak1k-%i: every owner player-view line is on the shared page`, (i) => {
      const { owner, shared } = towns[i];
      const veiled = VEILED[tab] ?? (() => false);
      const a = linesFor(tab, TABS[tab](owner, { playerView: true })).filter((line) => !veiled(line, owner));
      const b = new Set(linesFor(tab, TABS[tab](shared, { publicDossier: true, playerView: true })));
      expect(a.length).toBeGreaterThan(0);
      const counted = incomeMixCountedOnThePage(owner, shared); // D-13b: the line counted from the page's own rows
      const differing = [counted, ...passingToldByThePage(owner, shared)].filter(Boolean);
      expect(a.filter((line) => !b.has(line) && !differing.some(([own, page]) => line.includes(own) && b.has(line.replace(own, page))))).toEqual([]);
    });
  }
});

describe('each lit family: what the owner\'s player view prints from it, the shared page prints', () => {
  for (const [tab, sites] of Object.entries(SITES)) {
    it.each(SITE_TOWNS[tab] || TOWNS)(`${tab} (${sites.join(', ')}), soak1k-%i`, (i) => {
      const { owner, shared } = towns[i];
      const a = proseLines(TABS[tab](owner, { playerView: true })).join('\n');
      const b = proseLines(TABS[tab](shared, { publicDossier: true, playerView: true })).join('\n');
      const printed = sites.flatMap((site) => shippedStrings(shared, site)).filter((str) => a.includes(str));
      expect(printed.filter((str) => !b.includes(str))).toEqual([]);
    });
  }
  it('the viability site ships no line, beside a critical issue too', () => {
    for (const i of [...TOWNS, WITH_AN_ISSUE]) expect(shippedStrings(towns[i].shared, SILENT_SITE)).toEqual([]);
  });
  it('the family arm is not vacuous: every lit site prints somewhere on the twelve', () => {
    for (const [tab, sites] of Object.entries(SITES)) {
      for (const site of sites) {
        const hits = (SITE_TOWNS[tab] || TOWNS).filter((i) => {
          const a = proseLines(TABS[tab](towns[i].owner, { playerView: true })).join('\n');
          return shippedStrings(towns[i].shared, site).some((str) => a.includes(str));
        });
        expect(hits.length, `${tab} :: ${site}`).toBeGreaterThan(0);
      }
    }
  }, 120_000); // its own budget: a corpus walk at the edge of the 20 s default on a CI runner under coverage (measured 2026-11-18: ~20 s there)
});

/**
 * THE OWNER'S OWN DRAW, read through each later family's one caller exactly as its host tab calls
 * it on the owner's player view (never through the composer, so the pin does not grade the
 * composer by itself): every sentence of that draw the owner's page prints, the shared page
 * prints. RED-FIRST per family: before its cause the shared page drew SILENT at the site.
 * @type {Record<string, {tab: string, draw: (owner: any) => unknown}>}
 */
const DRAWN = {
  'stressors:overview': {
    tab: 'overview',
    draw: (o) => stressorsDeskRead(o, { playerView: true, stresses: overviewStressesOf(o), tier: o.tier }),
  },
  ...Object.fromEntries(DEFENSE_LENSES.map((lens) => [`defense:${lens}`, {
    tab: 'defense',
    draw: (o) => defenseDeskRead(o, { playerView: true, tier: o.tier, crimStructure: criminalStructureOf(o)?.key ?? null })[lens],
  }])),
  // The saved record's player view: no played world, so the blocs are dormant (owner-only).
  'power:desk': {
    tab: 'power',
    draw: (o) => powerDeskRead(o, { playerView: true, readings: powerDeskReadings(o, { playerView: true }) }),
  },
  'power:governance': { tab: 'power', draw: (o) => governanceAccountRead(o) },
  'warFaith:faith': {
    tab: 'faith',
    draw: (o) => warFaithDeskRungs({ settlement: o, publicDossier: false, playerView: true, readings: faithDeskReadings(o) }),
  },
  magic: { tab: 'magic', draw: (o) => magicDeskRead(o, { playerView: true }) },
  viability: { tab: 'viability', draw: (o) => isolationDeskRead(o, { playerView: true }) },
};

/** Every sentence-length string in a drawn desk, at any depth (provenance skipped). */
function drawnStrings(desk) {
  const out = [];
  const walk = (v, key) => {
    if (key === 'provenance') return;
    if (typeof v === 'string') { if (v.split(' ').length >= 4) out.push(v); return; }
    if (v && typeof v === 'object') Object.entries(v).forEach(([k, c]) => walk(c, k));
  };
  walk(desk, '');
  return out;
}

describe('each later family, from the owner\'s own draw: what the owner\'s player view prints, the shared page prints', () => {
  for (const [site, { tab, draw }] of Object.entries(DRAWN)) {
    it.each(TOWNS)(`${site} on ${tab}, soak1k-%i`, (i) => {
      const { owner, shared } = towns[i];
      const a = proseLines(TABS[tab](owner, { playerView: true })).join('\n');
      const b = proseLines(TABS[tab](shared, { publicDossier: true, playerView: true })).join('\n');
      const printed = drawnStrings(draw(owner)).filter((str) => a.includes(str));
      expect(printed.filter((str) => !b.includes(str))).toEqual([]);
    });
    it(`${site}: not vacuous, the owner's page prints its draw on the twelve`, () => {
      const hits = TOWNS.filter((i) => {
        const a = proseLines(TABS[tab](towns[i].owner, { playerView: true })).join('\n');
        return drawnStrings(draw(towns[i].owner)).some((str) => a.includes(str));
      });
      expect(hits.length).toBeGreaterThan(0);
    });
  }
});

describe('RULE 1, rendered: an unstamped record prints silence where the desk speaks', () => {
  it.each(TOWNS)('economics, soak1k-%i: the shipped-only lines are absent from the unstamped page', (i) => {
    const { owner, shared, unstamped } = towns[i];
    const lit = new Set(proseLines(TABS.economics(shared, { publicDossier: true, playerView: true })));
    const dark = new Set(proseLines(TABS.economics(unstamped, { publicDossier: true, playerView: true })));
    const ownerLines = proseLines(TABS.economics(owner, { playerView: true }));
    const shippedOnly = ownerLines.filter((line) => lit.has(line) && !dark.has(line));
    // anchored: the lit page carries desk lines the dark one lacks, so the absence is not vacuous
    expect(shippedOnly.length).toBeGreaterThan(0);
    expect([...dark].filter((line) => shippedOnly.includes(line))).toEqual([]);
  });
});

describe('the legacy fallbacks have left: the shared page never reaches them (item 6)', () => {
  /** @type {Record<string, {tab: string, text: (owner: any) => unknown}>} */
  const FALLBACKS = {
    'prosperity.js situationDesc (the Economics lead)': { tab: 'economics', text: (o) => o.economicState?.situationDesc },
    'geographyData.js rated line (strategicValue)': { tab: 'resources', text: (o) => o.resourceAnalysis?.strategicValue },
    // T2-20's static line: owner reach 0 of 300 (player and DM, measured before the cause), shared
    // page 37 of 300 (soak1k-6 first) — a shared-page-only composition, so it GOES (15:2x's test).
    'DefenseTab.jsx T2-20 static line': { tab: 'defense', text: () => 'No organized criminal infrastructure detected' },
  };
  for (const [name, { tab, text }] of Object.entries(FALLBACKS)) {
    it.each(TOWNS)(`${name}, soak1k-%i: on neither the stamped nor the unstamped shared page`, (i) => {
      const { owner, shared, unstamped } = towns[i];
      const line = String(text(owner) || '');
      expect(line.length).toBeGreaterThan(0);
      for (const page of [shared, unstamped]) {
        const { container, unmount } = render(TABS[tab](page, { publicDossier: true, playerView: true }));
        const printed = (container.textContent || '').replace(/\s+/g, ' ');
        unmount();
        // anchored: the record carries the line (asserted above), so its absence is the page's choice
        expect(printed.includes(line)).toBe(false);
      }
    });
  }
});

describe('general:steadings stays SILENT on the shared page in this wave (the chair\'s ruling 18:1x)', () => {
  // A lifecycle grade and an ancient ruin arise over campaign time (0 of 300 towns carry either at
  // birth), and campaign readings are OWNER-ONLY in this wave: the shared page prints nothing where
  // the owner's view prints DS-GEN-8's lines, never a re-draw. The record is planted as the pulse
  // writes it (settlementLifecycleFirstClass.js: the grade on the record AND on `config`).
  // The cure shapes, for the post-deploy campaign-aware projection packet: (1) SteadingsSection takes
  // worldState instead of the store; (2) the composer's reads admitted as a true shape change.
  const planted = (i) => {
    const base = birth(i).settlement;
    return {
      ...base,
      lifecycleStatus: 'abandoned_site',
      config: { ...(base.config || {}), lifecycleStatus: 'abandoned_site' },
      history: { ...(base.history || {}), ancientRuin: { name: 'Old Vellan', yearsAgo: 340 } },
    };
  };
  /** The section's leaf lines of six words or more. */
  const leafLines = (el) => {
    const { container, unmount } = render(el);
    // RE-AIMED TO THE NEW LOOK (LOOK SUMMARY 1): the section's lines are the kit's paragraphs (an entry's `p`), no longer `div`s.
    const lines = [...container.querySelectorAll('div, p')].filter((d) => d.children.length === 0)
      .map((d) => (d.textContent || '').trim()).filter((t) => t.split(' ').length >= 6);
    unmount();
    return lines;
  };
  it.each([0, 4, 9])('soak1k-%i planted: the owner\'s player view prints both desk lines, the shared page neither', (i) => {
    const owner = planted(i);
    const projection = composePublicProse(owner);
    // RED-FIRST: red the day the composer ships a steadings block without the rung that admits it.
    expect(Object.keys(projection?.blocks || {}).filter((site) => site.includes('steadings'))).toEqual([]);
    const shared = projectShareVeil(toPublicSafe(withPublicProse(owner, projection)), null);
    const desk = generalDeskLines(owner, {
      playerView: true, tier: owner.tier, steadings: [], lifecycleStatus: 'abandoned_site', ancientRuin: owner.history.ancientRuin,
    }).steadings;
    const drawn = [desk.remnantLine, desk.ruinLine].filter(Boolean);
    const a = leafLines(<SteadingsSection settlement={owner} playerView />);
    const b = leafLines(<SteadingsSection settlement={shared} publicDossier playerView />);
    // anchored: the owner's player view prints both desk lines on the planted record
    expect(drawn.filter((line) => a.includes(line))).toHaveLength(2);
    expect(drawn.filter((line) => b.includes(line))).toEqual([]);
  });
});

describe('the dossier search prints a found shipped block verbatim (SW-B7b item 3)', () => {
  it.each([0, 4])('soak1k-%i: a defense lens line on the shared page renders as one paragraph of the carried text', async (i) => {
    const { default: DossierSearchResults } = await import('../../src/components/dossier/DossierSearchResults.jsx');
    const { shared } = towns[i];
    const desk = /** @type {any} */ (publicProseOf(shared, 'defense:threat')) || {};
    const line = desk.beasts?.sentence || desk.invasion?.sentence;
    expect(line).toBeTruthy();
    const { container, unmount } = render(
      <DossierSearchResults settlement={shared} query={line} tabs={[{ id: 'defense', label: 'Defense' }]}
        publicDossier playerView onOpenTab={() => {}} />,
    );
    const found = [...container.querySelectorAll('[data-search-object="prose"] p')].map((p) => p.textContent);
    unmount();
    // NO NEW WORDS: the paragraph is the carried strings, and the query's line is among them.
    expect(found.length).toBe(1);
    expect(found[0]).toContain(line);
  });
});
