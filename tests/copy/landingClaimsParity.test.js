/**
 * landingClaimsParity.test.js — SS4: bar-13 claims parity for the PRIMARY
 * marketing surface (src/copy/landing.js).
 *
 * pricingPage and the /covenant page both carry parity gates; the landing —
 * the copy every visitor reads first — had only a render pin
 * (tests/ui/homeLanding.test.jsx), so its capability claims were bound to
 * nothing. This gate binds each checkable landing claim to the config value or
 * enforcer that makes it true, in BOTH directions:
 *   • if the enforcement/config changes, the stale copy reddens here;
 *   • if the copy is reworded away from the claim, the pin reddens so the
 *     binding is consciously revisited (the covenant idiom).
 *
 * Adjudication note (2026-07-20): the review claim that "Up to three forges a
 * day" OVERSTATES enforcement was REFUTED against the code — the single
 * enforcement point (settlementSlice.generateSettlement → anonAtCap()) gates on
 * the COMBINED daily cap (DEFAULT_DAILY_FULL_CAP 1 + DEFAULT_DAILY_REROLL_CAP 2
 * = 3 generations/day), so "three forges a day" matched what an anon actually got.
 *
 * Walk W1 (owner order 2026-07-21): the ANONYMOUS tier card was REMOVED from the
 * set-out strip, so the "three forges a day" claim no longer lives on the landing —
 * its binding is retired below. The anon SIZE ceiling still appears in §01 Forge
 * (forge.ceiling) and stays bound; the hero's "free, no account" line is unbound copy.
 *
 * ⚠ WHY THERE ARE NOW TWO ARMS ON THE CEILING (§363.1, closing §320.3). Between
 * 2026-07-22 and this member, the sentence above was TRUE OF A STRING NOBODY COULD
 * READ: the Instant Draft widget's removal orphaned forge.ceiling, and the copy-side
 * arm went on passing on prose that reached no visitor. A claims-parity gate that
 * binds a claim to enforcement but never checks the claim is SHOWN is only half a
 * gate. So the ceiling now carries BOTH: the copy-side arm (the claim matches
 * tierFacts) and a RENDERED arm (the claim is in the HTML the page emits), each
 * failing for a different, real reason.
 */
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { landing } from '../../src/copy/landing.js';
import { ANON_MAX_SIZE_LABEL } from '../../src/config/tierFacts.js';
import LandingBelowFold, { forgeCeiling } from '../../src/components/home/LandingBelowFold.jsx';
import { DEFAULT_DAILY_FULL_CAP } from '../../src/lib/anonGenCounter.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const has = (rel) => existsSync(join(ROOT, rel));

/**
 * The below-fold landing, rendered to static HTML. react-dom/server needs no DOM,
 * so this runs in THIS FILE'S default node env (the tests/design/organicSamples
 * idiom) — no jsdom, no environment split. Effects never run under SSR, so the
 * gallery fetch stays quiet; every string below is the FIRST, always-visible
 * paint an anonymous visitor gets.
 */
const belowFoldHtml = () => renderToStaticMarkup(
  createElement(LandingBelowFold, { isMobile: false, onNavigate: () => {} }),
);

const tierByName = (name) => landing.closer.tiers.find((t) => t.name === name);

describe('landing copy — claims-vs-enforcement parity (bar 13)', () => {
  it('the ANONYMOUS tier card stays removed from the set-out strip (W1 demotion)', () => {
    // The Anonymous card was removed (owner order 2026-07-21). If it is re-added,
    // its daily-cap + {anonSize} claims must be re-bound to enforcement here.
    expect(tierByName('Anonymous')).toBeUndefined();
  });

  it('the anon size ceiling in §01 Forge matches tierFacts (the enforced gate label)', () => {
    // forge.ceiling hand-writes the anon max size; TIER_GATE.anon.maxTier is the
    // enforcement, tierFacts.ANON_MAX_SIZE_LABEL its pinned display label.
    // RE-KEYED BY CAUSE (TIER-PARITY-FIX V6, 2026-11-09): anon forges a Town ONLY
    // (ANON_SIZES = ['town'] since 2026-10-30), so "up to a" was stale copy; the pin keeps
    // its identity — the hand-written size IS the enforced label — in the true phrase.
    // RE-WORDED (the strict pass, unit A, ruled line 11): "Without an account, a town. With a free account, every size
    // and every dial." The pin keeps its identity: the size it names is the enforced label, in the reader's case.
    // RE-AIMED (CURES LOOK 4, (h1)(h), the chair's words of 12:18 UTC on 2026-12-16): "Without an account, one town a day. With a
    // free account, every size and every dial." The line as printed names the counter's cap of full forges and the enforced size
    // label, both read here from their sources, never typed.
    expect(forgeCeiling()).toBe(`Without an account, ${DEFAULT_DAILY_FULL_CAP} ${ANON_MAX_SIZE_LABEL.toLowerCase()} a day. With a free account, every size and every dial.`);
    expect(landing.forge.ceiling).toContain('With a free account, every size and every dial.');
    // anchored: the key's own words are asserted on the line above (the key was read)
    expect(landing.forge.ceiling).not.toMatch(/\b1\b|\bone\b/); // the number is never typed in the key; the line above reads it filled
  });

  it('the anon size ceiling is actually RENDERED in §01 Forge, not merely stored (§363.1)', () => {
    // ⚠ THE VACUITY THIS ARM EXISTS TO CURE (§320.3): the arm above passed for a
    // month on a string NO VISITOR COULD SEE. The Instant Draft widget's removal
    // (owner order 2026-07-22) orphaned forge.ceiling — the key stayed in the copy
    // registry, its parity pin stayed green, and the disclosure left the page.
    // A copy-side assertion cannot see that. This one renders the real component
    // and reads the real output HTML.
    const html = belowFoldHtml();
    // POSITIVE CONTROL, FIRST — the rendered-surface-negative law: an arm that
    // never rendered proves nothing, and a "contains" assertion over an empty
    // string is green forever. These two §01 siblings ANCHOR the render: if the
    // section stops rendering, or the component throws, or the copy keys move,
    // the anchor reds before the disclosure assertion is ever reached.
    // The heading sets each sentence in its own block (site-page landing step 7, 2026-12-08): read
    // as text, without its tags, it is the key to the character.
    expect(html.replace(/<[^>]+>/g, ''), 'ANCHOR: §01 Forge did not render — the arm below would be vacuous').toContain(landing.forge.h2);
    expect(html, 'ANCHOR: §01 Forge body did not render').toContain(landing.forge.body);
    // The disclosure itself, in the bytes an anonymous visitor receives.
    expect(html, 'the anon size ceiling is not rendered on the landing (§363.1 / §320.3)').toContain(forgeCeiling());
  });

  it('the tier numeric facts stay CONFIG-INTERPOLATED, never hand-typed', () => {
    // TierStrip interpolates these from config/tierFacts.js. If someone inlines
    // a literal number, the placeholder disappears and this reddens. (The Anonymous
    // {anonSize} binding was retired with the Anonymous card in W1; only Wanderer's
    // {freeSaves} remains on the strip.)
    expect(tierByName('Wanderer').body).toContain('{freeSaves}');
  });

  // RE-AIMED (the strict pass, unit A, ruled lines 37 to 39): the closer's cards say nothing the plans' page does not
  // (the unit's note (e)), so each claim is bound to that page's own list. "Wars that end themselves" left the card
  // with the line that sold it; the war layer it stood on is still held here. Was: "'wars that end themselves' is
  // backed by the live war-resolution layer".
  it("each closer card's claims are on the plans' page; 'wars that end themselves' left the card", async () => {
    const { en } = await import('../../src/copy/en.js');
    const plans = en.pricing.tiers;
    const listed = (tier) => plans[tier].features.join(' | ').toLowerCase();
    expect(tierByName('Cartographer').body).toContain('Unlimited saved settlements');
    // anchored: the card's body is asserted on the line above (the card was read)
    expect(tierByName('Cartographer').body).not.toMatch(/wars/);
    expect(tierByName('Wanderer').body).toBe('Every size, {freeSaves} saved settlements, sharing to the Gallery.');
    expect(listed('wanderer')).toMatch(/forge any size/);
    expect(listed('wanderer')).toMatch(/saved settlements/);
    expect(listed('wanderer')).toMatch(/share settlements to the gallery/);
    expect(tierByName('Cartographer').body).toBe('Unlimited saved settlements. Import from the Gallery. The Realm:');
    expect(listed('cartographer')).toMatch(/unlimited saved settlements/);
    expect(listed('cartographer')).toMatch(/unlimited pdf export of every settlement/); // RE-AIMED (2026-12-25): the JSON file is gone, and its promise with it
    expect(listed('cartographer')).toMatch(/import settlements from the gallery/);
    const { pricingPage } = await import('../../src/copy/pricingPage.js');
    const surveyor = Object.values(pricingPage.band2.surveyor).join(' | ');
    expect(tierByName('Surveyor').body).toBe('AI tasks, paid by the credit, with Cartographer. Bring your own key.');
    expect(surveyor).toMatch(/with Cartographer/);
    expect(surveyor).toMatch(/each task still costs its credits/);
    expect(surveyor).toMatch(/With your own Anthropic key/); // RE-AIMED (sheet 7, row 739)
    expect(has('src/domain/worldPulse/warDeployment.js'), 'war layer module missing').toBe(true);
    expect(has('tests/domain/warResolveLeadership.test.js'), 'war-resolution suite missing').toBe(true);
  });

  // "The Narrative Layer never invents facts." was cut (RULED-4 LN1, 2026-12-08): the product checks AI
  // prose against canon and reports hard violations, so the line said more than the code. The
  // disclosure stays, and the grounding layer it stood on is still held here.
  // RE-AIMED (the strict pass, unit A, ruled line 17): the voice's paragraph is gone; the AI note (held for the owner,
  // ruled line 20) stands, word for word. Was: the paragraph read "Three facts about Cnocby, ...".
  // RE-AIMED (the strict pass, unit H, row 148, the chair's ruling of 2026-12-16): the AI note is the owner's line.
  it('the voice makes no never-invents claim; the AI note and the grounding layer stand', () => {
    // anchored: the AI note is asserted beside it, word for word
    expect(landing.voice.body).toBeUndefined();
    // anchored: the same voice is asserted just below to hold the AI note, word for word
    expect(JSON.stringify(landing.voice)).not.toMatch(/never invents/);
    expect(landing.voice.aiNote).toBe('Claude, an AI made by Anthropic, writes the enhancement. You can remove it.');
    expect(has('src/domain/aiGrounding.js'), 'grounding module missing').toBe(true);
    expect(has('tests/domain/aiGrounding.test.js'), 'grounding suite missing — the landing claim is no longer proven').toBe(true);
    expect(has('tests/edgeFunctions/aiGroundingContract.test.js'), 'edge grounding contract missing').toBe(true);
  });

  // The seed's sentence left (the nineteenth chair's ruling (b), N-96 point 6): with the seed shown to no one it was
  // false as a person met it. The control that replays the fixture's own seed stands, and the golden master backs it.
  // RE-WORDED (the strict pass, unit A, ruled line 14): the control names the sample's own size; since 2026-12-25 its name (the owner).
  it("'Visit Cnocby' is backed by the golden master, and the seed's sentence is gone", () => {
    expect(landing.brief.deterministic).toBeUndefined();
    // RE-AIMED 2026-12-25 (SAMPLE WORDS I): the words are the one control's own (primitives/VisitSample.jsx); was landing.brief.visit.
    expect(readFileSync(join(ROOT, 'src/components/primitives/VisitSample.jsx'), 'utf8')).toContain('{`Visit ${name}`}');
    expect(has('tests/property/generatorGoldenMaster.test.js'), 'golden-master suite missing — the determinism claim is no longer proven').toBe(true);
    expect(has('tests/fixtures/generator-golden-master.json'), 'golden-master fixture missing').toBe(true);
  });
});
