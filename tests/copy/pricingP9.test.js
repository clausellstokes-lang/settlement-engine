/**
 * tests/copy/pricingP9.test.js — UX Phase 9 funnel copy contract.
 *
 * The load-bearing invariants for the About + funnel rewrite:
 *
 *   - NO SIZE AS PREMIUM: size shipped FREE (free accounts reach metropolis).
 *     The simulation-led pricing variant + the value ladder must name the
 *     SIMULATION (advance time / campaigns / war / pantheon / chronicle) and
 *     must NOT pitch size / metropolis / capital as a PREMIUM feature. The free
 *     rung must explicitly include full-size generation.
 *   - A/B SEAM: both pricing variants are selectable behind the experiment flag;
 *     the storage/saves line stays present as a SECONDARY bullet either way.
 *   - VALUE LADDER: three rungs (tries / saves / simulates), lens-labeled.
 *   - FOOTER LINKS: About / Pricing / Compendium / Gallery / legal restored.
 *   - NEW PRICING MOMENTS: the simulation-intent moments resolve copy.
 */

import { describe, it, expect } from 'vitest';
import { tx, t, en } from '../../src/copy/index.js';

// Words that would mean "we're selling SIZE as premium". Used to scan the
// simulation-led premium copy.
const SIZE_AS_PREMIUM = /\b(metropolis|capital|capital size|every size|larger size|up to .* size)\b/i;
// Words that mean we're selling the SIMULATION.
const SIMULATION_WORDS = /\b(advance time|simulation|campaign|war|pantheon|chronicle|the region)\b/i;

describe('no size as premium — simulation-led pricing variant', () => {
  it('the Cartographer variant features name the simulation, never size', () => {
    const features = tx('pricing.variant.tiers.cartographer.features') || [];
    expect(features.length).toBeGreaterThan(0);
    const joined = features.join(' | ');
    expect(joined).toMatch(SIMULATION_WORDS);
    expect(joined).not.toMatch(SIZE_AS_PREMIUM);
  });

  // RE-AIMED (sheet 7, row 732): the line names what opens at launch, a campaign, in Forge's own words.
  it('the Cartographer variant tagline leads with the campaign and not size', () => {
    const tagline = t('pricing.variant.tiers.cartographer.tagline');
    expect(tagline.toLowerCase()).toContain('campaign');
    expect(tagline).not.toMatch(SIZE_AS_PREMIUM);
  });

  // MOVED (STRICT L 1, part two; the owner's ruling of 2026-12-16 on STRICT B 1's rows 5 and 20): the page's
  // subtitle is gone in both forms, and the simulation thesis is Cartographer's line alone.
  it('the simulation thesis is Cartographer\'s line, and the page has no subtitle in either form', () => {
    expect(t('pricing.variant.tiers.cartographer.tagline')).toBe('For a DM running a campaign.');
    expect(Object.keys(tx('pricing.variant'))).toEqual(['tiers']);
    expect(Object.keys(tx('pricing')).slice(0, 2)).toEqual(['pageTitle', 'tiers']);
  });

  it('the CURRENT (non-variant) Cartographer features also drop "capital size"', () => {
    // Even the legacy copy should no longer pitch capital size — size is free.
    const features = tx('pricing.tiers.cartographer.features') || [];
    const joined = features.join(' | ');
    expect(joined).not.toMatch(/capital size/i);
  });
});

describe('the free rung explicitly includes full-size generation', () => {
  it('the Wanderer (free) features include any-size / full-size generation', () => {
    const features = tx('pricing.tiers.wanderer.features') || [];
    const joined = features.join(' | ').toLowerCase();
    expect(joined).toMatch(/any size|hamlet through metropolis|full size/);
  });

  it('the variant free rung states full-size generation is free', () => {
    const features = tx('pricing.variant.tiers.wanderer.features') || [];
    const joined = features.join(' | ').toLowerCase();
    expect(joined).toMatch(/any size|metropolis|full size/);
    expect(joined).toContain('free');
  });

  it('the value-ladder free rung body names full-size generation', () => {
    const body = t('valueLadder.rungs.saves.body').toLowerCase();
    expect(body).toMatch(/any size|hamlet through metropolis|full size/);
  });
});

describe('A/B seam — storage stays a secondary bullet either way', () => {
  it('the simulation variant keeps a saves/storage line (secondary bullet)', () => {
    const features = tx('pricing.variant.tiers.cartographer.features') || [];
    const joined = features.join(' | ').toLowerCase();
    expect(joined).toMatch(/saves|cloud sync|storage/);
    // …but the saves line must NOT be the lead — the first feature is the sim.
    expect(features[0].toLowerCase()).toMatch(SIMULATION_WORDS);
  });

  it('both variants exist + are distinct (the flag has something to select)', () => {
    const current = tx('pricing.tiers.cartographer.features') || [];
    const variant = tx('pricing.variant.tiers.cartographer.features') || [];
    expect(current.length).toBeGreaterThan(0);
    expect(variant.length).toBeGreaterThan(0);
    expect(JSON.stringify(current)).not.toBe(JSON.stringify(variant));
  });
});

describe('value ladder — three lens-labeled rungs', () => {
  it('has tries / saves / simulates rungs each with tier + body, and no eyebrow (RULED-3 VL3)', () => {
    for (const rung of ['tries', 'saves', 'simulates']) {
      // VL3 cut the labels over the columns ("Try it. Save it. Run it."): the key is gone.
      expect(tx(`valueLadder.rungs.${rung}`), 'the rung is read').toHaveProperty('body');
      expect(tx(`valueLadder.rungs.${rung}`)).not.toHaveProperty('eyebrow');  // anchored: the rung's body is asserted present just above
      expect(t(`valueLadder.rungs.${rung}.tier`).length).toBeGreaterThan(0);
      expect(t(`valueLadder.rungs.${rung}.body`).length).toBeGreaterThan(0);
    }
  });

  it('the premium "simulates" rung names the simulation, not size', () => {
    const body = t('valueLadder.rungs.simulates.body');
    expect(body).toMatch(SIMULATION_WORDS);
    expect(body).not.toMatch(SIZE_AS_PREMIUM);
  });

  it('carries no lens line and no subhead under its heading (RULED-3 VL2: each said the thesis again)', () => {
    expect(tx('valueLadder'), 'the ladder is read').toHaveProperty('rungs');
    expect(tx('valueLadder')).not.toHaveProperty('lens');  // anchored: the ladder's rungs are asserted present just above
    expect(tx('valueLadder')).not.toHaveProperty('subhead');  // anchored: the ladder's rungs are asserted present above
    expect(t('valueLadder.heading')).toBe('Accounts and tiers');
  });
});

describe('About — The Living World tab copy', () => {
  it('exposes the landing thesis (forge a settlement, then run the region; RULED-10 LW1)', () => {
    expect(t('aboutLiving.thesis').toLowerCase()).toContain('region');
    expect(t('aboutLiving.thesis').toLowerCase()).toContain('settlement');
  });

  it('has a claim + coherence line + qualifier for each premium system', () => {
    const systems = tx('aboutLiving.systems') || {};
    const keys = Object.keys(systems);
    expect(keys).toEqual(expect.arrayContaining(['advanceTime', 'war', 'pantheon', 'chronicle']));
    for (const k of keys) {
      expect(t(`aboutLiving.systems.${k}.title`).length).toBeGreaterThan(0);
      expect(t(`aboutLiving.systems.${k}.claim`).length).toBeGreaterThan(0);
      expect(t(`aboutLiving.systems.${k}.coherence`).length).toBeGreaterThan(0);
    }
    // RULED-3 SY0, SY3: the qualifier printed under each card is cut; what holds of all
    // four is said once, in the intro: time must advance, Cartographer, an advance undone.
    expect(tx('aboutLiving'), 'the tab is read').toHaveProperty('systems');
    expect(tx('aboutLiving')).not.toHaveProperty('qualifier');  // anchored: the tab's systems are asserted present just above
    const intro = t('aboutLiving.intro').toLowerCase();
    expect(intro).toContain('only when time advances');
    expect(intro).toContain('cartographer');
    expect(intro).toContain('can be undone');
  });
});

describe('AuthModal blurb leads with the simulation (size on the free line)', () => {
  it('premium blurb names the simulation, not size', () => {
    const body = t('authBlurb.premiumBody');
    expect(body).toMatch(SIMULATION_WORDS);
    expect(body).not.toMatch(SIZE_AS_PREMIUM);
  });
});

describe('footer links restored', () => {
  // ⛔ THE LIST IS THE ROW'S, NOT A WISH (2026-09-18). It named `compendium` and
  // `gallery`, and the footer has never linked either: both hold a top-nav cell
  // (routes.js NAV), so a footer copy of them would be a duplicate door. The keys
  // were resolved by nothing, in an EAGER first-paint module, and this pin was the
  // only thing keeping them alive — a green assertion about a link that does not
  // exist. The list is now the labels components/footer/LegalRibbonRow.jsx really
  // renders, `guide` and `roadmap` included: those two routes had no inbound link
  // at all before the same sweep, which is why the row grew as the registry shrank.
  it('exposes every label the legal footer row renders', () => {
    for (const key of ['about', 'guide', 'roadmap', 'pricing', 'contact', 'privacy', 'search', 'terms']) {
      expect(typeof en.footer[key], `footer.${key} is missing`).toBe('string');
      expect(en.footer[key].length).toBeGreaterThan(0);
    }
  });
});

describe('new simulation-intent pricing moments resolve copy', () => {
  // LINEAGE ADAPT (master merge W6): this lineage retired strings.js's
  // pricing.moments registry into en.moments.<reason>, resolved via tx().
  it('the new moments exist in the canonical registry (en.moments)', () => {
    for (const reason of ['first_advance_attempt', 'war_layer_curiosity', 'pantheon_preview']) {
      const m = tx(`moments.${reason}`);
      expect(m, reason).toBeDefined();
      expect(m.headline.length).toBeGreaterThan(0);
      expect(m.body.length).toBeGreaterThan(0);
      // …and they name the simulation, not size.
      expect(`${m.headline} ${m.body}`).not.toMatch(SIZE_AS_PREMIUM);
    }
  });

  it('map_realm_teaser is the canonical realm-unlock moment (single surface)', () => {
    const m = tx('moments.map_realm_teaser');
    expect(m).toBeDefined();
    expect(`${m.headline} ${m.body}`).toMatch(SIMULATION_WORDS);
  });
});

describe('pricingPitch no longer sells size as premium', () => {
  it('Cartographer audience lines name the simulation, not size', () => {
    for (const lens of ['lineNew', 'lineIntermediate', 'lineWorldbuilder']) {
      const line = t(`pricingPitch.cartographer.${lens}`);
      expect(line).not.toMatch(SIZE_AS_PREMIUM);
    }
  });
});
