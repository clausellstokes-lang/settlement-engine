/**
 * @vitest-environment jsdom
 *
 * tests/ui/aboutManifesto.test.jsx — the About trust page render suite.
 *
 * Asserts the six-band trust page renders, and — the load-bearing part — that its
 * engine counts render FROM the generated drift-contract artifact, never as hand-
 * typed literals. If a registry changes and the artifact is regenerated, the number
 * on the page moves with it; a hand-typed number would fail this.
 *
 * THE ABOUT SPLIT (docs/DESIGN_ABOUT_PAGES.md) made the manifesto the BODY of a real
 * page rather than a collapsible's contents, and promoted the hero headline into that
 * page's standard PageHeader (one h1 per page). These tests therefore mount the PAGE
 * — components/about/AboutWhatThisIs.jsx — which is a strict widening: every previous
 * assertion still holds, plus the header and the positioning-ladder section that
 * crossed the split. Structural coverage of the split itself lives in
 * tests/components/aboutSplit.test.jsx.
 */

import { describe, it, expect, afterEach, vi } from 'vitest';
// RE-AIMED (CURES AFTER 16, (32b); the chair's ruling of 14:43 UTC on 2026-12-19): the mechanism band's paragraph that names the
// Compendium's Operations, its count and its link is drawn only while the Compendium draws that section
// (lib/compendiumOperationsGate.js compendiumOperationsShown), hidden as the build stands; its HIDDEN branch is held by
// tests/ui/compendiumOperationsHidden.test.jsx. This file reads the section drawn (the switch set on before the modules load);
// every assertion is as it was.
vi.hoisted(() => { vi.stubEnv('VITE_COMPENDIUM_OPERATIONS_SHOWN', 'true'); });
import { render, cleanup, fireEvent, waitFor } from '@testing-library/react';
import { fixture as landingFixture } from '../../src/components/home/landingFixture.js';
import { FORK_PRIORITIES_ROLLED, GENERATION_INTENT_SAMPLE_FORK } from '../../src/lib/generationIntent.js';

import { COMPENDIUM_DATA as CD } from '../../src/domain/compendium/generated/compendiumData.generated.js';
import { shownOperations } from '../../src/lib/underDevelopmentOperations.js';

afterEach(cleanup);

// ForgeExactDemo reads a few store selectors; a minimal anon mock keeps mount quiet.
const storeState = { auth: { tier: 'anon' } };
vi.mock('../../src/store/index.js', () => {
  function useStore(selector) { return selector(storeState); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => storeState;
  return { useStore };
});

describe('About manifesto — the trust page', () => {
  it('renders its bands: the opening, who we are, the causes, how a settlement is forged, the close; none on the AI', async () => {
    const AboutPage = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
    const { container } = render(<AboutPage />);
    const text = container.textContent;
    // The hero headline now renders through the shared PageHeader (design §2/§3).
    // RE-AIMED (the strict pass, unit H, row 4): the title says what is true of the product as it stands.
    expect(text).toContain('A settlement that can tell you why.');
    // RULED-4 (1.2): About's covenant band goes; its facts join the tick's band, and the
    // page names no covenant. (P36's one-name pin held the band's heading until then.)
    expect(text).toContain(', each with its class and whether it can be undone.');
    expect(text).not.toMatch(/covenant/i);  // anchored: the registry's fact, moved from the band, is asserted present just above
    // RULED-6 (C6 narrowed); RE-AIMED (the strict pass, unit H, row 30): the map's fact said once, by the loop.
    expect(text).toContain('A dossier has no map, so draw the world and its streets there');
    // anchored: the map's fact in its narrowed words is asserted present on the line above
    expect(text).not.toContain('The town map is drawn from the same settlement as the dossier.');
    expect(text).not.toContain('Every map renders');  // anchored: the narrowed line is asserted present just above
    expect(text).toContain('How a settlement is forged');
    expect(text).toContain('Check every cause');
    // The owner, 21:23 UTC on 2026-12-24: "remove the AI section. Add a short who we are section to it".
    expect([...container.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(['Who we are', 'Built from causes', 'How a settlement is forged',
      'Yours to keep and to change', 'When time passes', 'How SettlementForge compares', 'Check every cause']);
  });

  // THE OWNER'S OWN WORDS ON THEMSELVES (21:23 to 22:14 UTC on 2026-12-24): what they gave for this page is told, to the reader, and nothing else of them;
  // "remove all quotes from that section": they ask the reader, and answer some of it further down.
  it('who we are: the maker talks with the reader, and tells what they gave for the page and nothing private', async () => {
    const AboutPage = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
    const { container } = render(<AboutPage />);
    const who = container.querySelector('#who-we-are').textContent.replace(/\s+/g, ' ');
    for (const told of ['you can call me First Chancellor', 'for more than ten years', 'on the east coast of the USA', 'environmental and climate change activist and lobbyist',
      'no Matt Mercer or Brennan Lee Mulligan. I don’t try to be.', 'absolutely horrible at improvisation', 'a bit of a perfectionist', 'that’s rule number one', 'as few details as possible',
      'for five or ten minutes', 'combat, roleplay and exploration', 'I mostly mean freedom', 'one thread can pull on another one, directly or indirectly', 'this was already here',
      'the rumours and the markets and the secrets', 'since late 2025', 'let’s bring it to the world']) expect(who).toContain(told);
    expect(who, 'the maker asks; nobody is quoted').not.toMatch(/[“”"]/); // anchored: the sentences above are asserted present
    const [asked, answered] = ['Why would you flesh out a whole city if they might never look at it?', 'And yes, it fleshes out the whole city even if nobody ever looks at it'].map((line) => who.indexOf(line));
    expect(asked, 'a question to the reader').toBeGreaterThan(-1);
    expect(answered, 'answered further down').toBeGreaterThan(asked);
    expect(who.split('?').length - 1, 'questions to the reader').toBeGreaterThanOrEqual(4);
    expect(who).not.toMatch(/@|https?:|\d{3}[ .-]?\d{4}/); // anchored: the section's own sentences are asserted present just above
  });

  it('names the AI once, among what the paid plan holds, and links the list of operations', async () => {
    const AboutPage = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
    const { container } = render(<AboutPage />);
    const text = container.textContent;
    expect(text).toContain('and the Surveyor, the AI you ask about a settlement.');
    expect(text.match(/\bAI\b/g)).toHaveLength(1);
    const opLink = [...container.querySelectorAll('a')].some((a) => a.getAttribute('href') === '/compendium?tab=operations');
    expect(opLink, 'About must link to the operation registry').toBe(true);
  });

  it('renders engine counts FROM the drift-contract artifact (never hand-typed)', async () => {
    const AboutPage = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
    const { container } = render(<AboutPage />);
    const text = container.textContent;
    // The causal-variable count (16) and the op count (164)
    // must each match the generated artifact — proving they came from source.
    // The op count is the operations that print: while a door is shut its operations do not print in the counts that
    // name them (N-122 point 5 (b), lib/underDevelopmentOperations.js), so it is read through the same filter.
    // RE-AIMED (THE LONG PAGES (the owner's words of 21:55 UTC on 2026-12-21)): the pressures left the page with their paragraph, and each count is read in its sentence.
    expect(text).toContain(`sums the place up in ${CD.causal.variableCount} measures`);
    expect(text).toContain(`lists the ${shownOperations(CD.operations.entries).length} changes`);
    // The demo world is the frozen landing fixture's town, by construction.
    expect(text).toContain(CD.meta.demoWorld.name);
    // Point 129: the seed is shown to no one, the product's own fixture seed included.
    expect(text).not.toContain(CD.meta.demoWorld.seed);  // anchored: the demo world's name is asserted present just above
  });

  it('the close asks what the reader was looking at, and asks for no seed (RULED-4, X-1b)', async () => {
    // The Bounty page's decided sentence (point 129, SEED-3) moves here with the page's retirement.
    const AboutPage = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
    const { container } = render(<AboutPage />);
    const close = container.querySelector('#examine-it').textContent.replace(/\s+/g, ' ');
    expect(close).toContain('write to Support, from your account or by email, and say what you were looking at.');
    expect(close).not.toMatch(/\bseed\b/i);  // anchored: the decided words are asserted present in the same text just above
  });

  it('carries the positioning ladder that crossed the split (every /compare* link lands here)', async () => {
    const AboutPage = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
    const { container } = render(<AboutPage />);
    expect(container.textContent).toContain('How SettlementForge compares');
  });
});

// ⛔ "FORGE THIS EXACT TOWN" IS A CURATED REPLAY (chair ruling, 2026-10-30). It replays the
// lf-033 fixture (Cnocby, a village) and asks as a curated fork, so a signed-out visitor is
// handed the identical town rather than a Town clamp or a floor refusal; the lane half of
// the pin (the fixture's own config reaching the engine) lives in tests/ui/anonPreGenLocked.
describe('About: the exact-town replay', () => {
  // …and says, from the fixture's own recorded mode, that its frozen birth rolled its priorities (the chair's
  // ruling of 2026-12-14); the town it forges is compared whole in tests/ui/homeLanding.test.jsx.
  it('replays the fixture seed as a curated fork, with its birth\'s recorded mode', async () => {
    const generateSettlement = vi.fn(async () => null);
    Object.assign(storeState, {
      generateSettlement, updateConfig: vi.fn(), setWizardMode: vi.fn(),
      setRandomSliderMode: vi.fn(), clearNeighbour: vi.fn(), clearRefusal: vi.fn(), lastRefusal: null,
    });
    const AboutPage = (await import('../../src/components/about/AboutWhatThisIs.jsx')).default;
    const { getAllByRole } = render(<AboutPage />);
    // Twice on the page: after the granary's story (the owner, 2026-12-24) and at its foot. Both forge the same village.
    const buttons = getAllByRole('button', { name: 'Forge this exact village' });
    expect(buttons.map((b) => b.closest('section').id)).toEqual(['the-premise', 'examine-it']);
    fireEvent.click(buttons[1]);
    await waitFor(() => expect(generateSettlement).toHaveBeenCalledTimes(1));
    fireEvent.click(buttons[0]);
    await waitFor(() => expect(generateSettlement).toHaveBeenCalledTimes(2));
    expect(generateSettlement.mock.calls[0]).toEqual(generateSettlement.mock.calls[1]);
    expect(landingFixture.forge.randomSliderMode, 'the frozen birth rolled its priorities').toBe(true);
    expect(generateSettlement).toHaveBeenCalledWith(landingFixture.seed, { intent: GENERATION_INTENT_SAMPLE_FORK, config: landingFixture.forge.config, forkPriorities: FORK_PRIORITIES_ROLLED });
  });
});
