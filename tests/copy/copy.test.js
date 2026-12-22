/**
 * tests/copy/copy.test.js — Copy module contract tests.
 *
 * These are deliberately picky. The copy module is one of the few
 * places where a silent failure (missing key, broken interpolation)
 * surfaces directly to users, so we lock the behavior down hard.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import { t, tx, en } from '../../src/copy/index.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

afterEach(() => vi.restoreAllMocks());

describe('t()', () => {
  it('resolves a single-level key', () => {
    expect(t('common.save')).toBe('Save');
  });

  it('resolves a deeply nested key', () => {
    expect(t('pricing.tiers.wanderer.name')).toBe('Wanderer');
  });

  it('interpolates {var} placeholders', () => {
    expect(t('ai.narrative.button', { cost: 3 })).toBe('Generate narrative (3 credits)');
  });

  it('leaves unknown placeholders as literal {name} (loud, not silent)', () => {
    // "Generate narrative ({cost} credits)" with no vars provided.
    expect(t('ai.narrative.button')).toBe('Generate narrative ({cost} credits)');
  });

  it('returns the key string when missing (prod-safe fallback)', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(t('does.not.exist')).toBe('does.not.exist');
    // In dev (vitest sets DEV=true) we expect a console.warn.
    expect(warn).toHaveBeenCalled();
  });

  it('handles multiple variables in one string', () => {
    expect(t('ai.insufficient', { cost: 12, balance: 4 }))
      .toBe('You need 12 credits for this. You have 4.');
  });

  it('does not interpolate when no vars passed (preserves braces)', () => {
    // footer.copyright = "© {year} SettlementForge." (RULED-1 row F: the mark reads
    // "© 2026 SettlementForge. Simulated from constraints.")
    expect(t('footer.copyright')).toBe('© {year} SettlementForge.');
  });
});

describe('tx()', () => {
  it('returns an array subtree', () => {
    const features = tx('pricing.tiers.wanderer.features');
    expect(Array.isArray(features)).toBe(true);
    expect(features.length).toBeGreaterThan(0);
  });

  it('returns an object subtree', () => {
    const sizes = tx('generate.sizes');
    expect(sizes).toEqual(expect.objectContaining({ hamlet: 'Hamlet', village: 'Village' }));
  });

  it('returns null for missing subtrees', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(tx('does.not.exist')).toBeNull();
    expect(warn).toHaveBeenCalled();
  });
});

describe('en map shape (drift guards)', () => {
  it('exposes all top-level namespaces components depend on', () => {
    const required = [
      'common', 'hero', 'generate', 'pipeline', 'auth', 'pricing', 'ai',
      'tabs', 'onboarding', 'errors', 'footer',
      // Added in Tier 7.14 migration:
      'account', 'gallery', 'narrativeDrift', 'purchase',
    ];
    for (const ns of required) {
      expect(en).toHaveProperty(ns);
      expect(typeof en[ns]).toBe('object');
    }
  });

  // The 'has every tab name' drift-guard was removed with the tab intro-lede
  // family (owner order 2026-07-22): the poetic tabs.* ledes no longer exist, so
  // there is no required-tab list to guard. tabs stays an (empty) namespace,
  // pinned by the namespace guard above.

  it('has all three pricing tiers with name + cta + features', () => {
    for (const tier of ['wanderer', 'cartographer', 'founder']) {
      const t = en.pricing.tiers[tier];
      expect(t).toBeDefined();
      expect(typeof t.name).toBe('string');
      expect(typeof t.cta).toBe('string');
      expect(Array.isArray(t.features)).toBe(true);
      expect(t.features.length).toBeGreaterThan(0);
    }
  });

  it('has button + running labels for every AI feature', () => {
    // WORDS-2 E7 (c) (the tenth chair's PRERELEASE-LIST E7; DAILY-3's hand-over leftover (c)): the daily-life AI button
    // went with the engine's Daily Life page, and its keys `ai.dailyLife.*` had no reader, so they left the registry. The
    // server's daily-life function and its price row are the owner's to retire (named in WORDS-2's hand-back).
    for (const feature of ['narrative', 'progression']) {
      const f = en.ai[feature];
      expect(f).toBeDefined();
      expect(f.button).toContain('{cost}');
      expect(typeof f.running).toBe('string');
    }
    expect(en.ai.dailyLife).toBeUndefined();
  });
});

// ── Tier 7.12 + 7.13 — Anti-AI positioning ─────────────────────────────────
// The product positioning is "Simulated, not AI-generated." Any drift back
// toward AI framing on the settlement itself would break the funnel — these
// tests catch it before it ships.
describe('anti-AI positioning (Tier 7.12 + 7.13)', () => {
  // RULE B (the owner's order of 2026-12-06; RULED-1 B3): nothing says "not AI". The unread
  // `hero.antiAi` key was cut whole so that no later wiring brings the claim back.
  it('carries no hero.antiAi key (the claim is omitted, rule B)', () => {
    expectAbsentWithAnchor(Object.keys(en.hero), 'antiAi', 'title', 'en.hero copy block');
  });

  // The plans' page's AI line went whole (the strict pass, unit B, row 7, ruled by the chair at 05:35 UTC on
  // 2026-12-16): its claim that every AI task only proposes is untrue of the narration. The key went with it.
  it('carries no pricing.antiAi key (the plans page prints no AI line until the owner words one)', () => {
    expectAbsentWithAnchor(Object.keys(en.pricing), 'antiAi', 'pageTitle', 'en.pricing copy block');
  });

  it('exposes footer.antiAi positioning line', () => {
    const line = t('footer.antiAi');
    expect(typeof line).toBe('string');
    expect(line.toLowerCase()).toContain('simulated');
    // RULED-1 row F (RULE B): the footer says how a town is made and nothing about AI.
    expect(line).toBe('Simulated from constraints.');
    expect(line).not.toMatch(/\bAI\b/i); // anchored: the toBe above pins this line whole
  });

  it('hero subtitle is the ruled line: no wait, never "generated"', () => {
    // The headline subtitle is what the first-visitor reads. Row L2 of the plain surface (the nineteenth chair,
    // 2026-12-14) took "Simulated in seconds, exported in a click." out: a wait and benefit talk. The eyebrow above it
    // keeps the simulator framing ("A simulator for Dungeon Masters", the owner's).
    expect(t('hero.subtitle')).toBe('Every street, every power, every reason the settlement hasn’t collapsed yet.');
    expect(t('hero.subtitle').toLowerCase()).not.toContain('generated in seconds'); // anchored: the toBe above pins the line whole
    expect(t('hero.eyebrow').toLowerCase()).toContain('simulator');
  });

  it('credit-pack heading is "Narrative Credit Packs" (not "AI Credit Packs")', () => {
    expect(t('pricing.creditPacks.heading')).toBe('Narrative Credit Packs');
  });

  it('aiUnavailable error names the Surveyor (the one list, T-49 4 (c)), not "AI features"', () => {
    expect(t('errors.aiUnavailable')).toMatch(/The Surveyor/);
    expect(t('errors.aiUnavailable')).not.toMatch(/ai features/i);
  });

  it('pipeline.quillLabel says "Written with AI" (the AI disclosure, the nineteenth chair\'s row D4)', () => {
    expect(t('pipeline.quillLabel')).toBe('Written with AI');
  });

  it('tier feature bullets do not say "Pay-per-use AI features"', () => {
    for (const tier of ['wanderer', 'cartographer']) {
      const features = tx(`pricing.tiers.${tier}.features`);
      const joined = (features || []).join(' | ').toLowerCase();
      expect(joined).not.toContain('pay-per-use ai features');
      // The new phrasing should be present somewhere in the tier's features:
      // Wanderer keeps the "narrative" framing ("narrative refinement"); Cartographer
      // sells the month's credits by name, never "AI features".
      // RE-AIMED 2026-12-22 (RUN 2, row 766): "30 narrative credits every month" reads "30 credits every month".
      expect(joined).toContain({ wanderer: 'pay-per-use narrative refinement', cartographer: '30 credits every month' }[tier]);
    }
  });
});

// ── Tier 7.14 — Copy-module migration completeness ─────────────────────────
// New namespaces added when components were migrated off inline literals.
// Each test pins a representative key per namespace so future component
// edits can't silently rip out the t() call without the test catching it.
describe('Tier 7.14 migration coverage', () => {
  it('exposes all account card labels', () => {
    expect(t('account.setDisplayName')).toBe('Not set');
    // Section g (2026-12-06): the heading said 'Subscription & Credits' under the
    // section list's 'Subscription'; one name now (accountSubscriptionNameContract).
    expect(t('account.subscriptionHeading')).toBe('Subscription');
    // RULED-8 SB2 and SB9: sentence case; "Buy credits".
    expect(t('account.cardCurrentTier')).toBe('Plan');
    expect(t('account.cardCredits')).toBe('Credits');
    expect(t('account.cardSaves')).toBe('Saved settlements');
    expect(t('account.fullAccess')).toBe('Full access');
    expect(t('account.seeCreditPacks')).toBe('See credit packs');
  });

  it('exposes all gallery surface strings', () => {
    expect(t('gallery.pageTitle')).toBe('Gallery');
    expect(t('gallery.pageSubtitle')).toContain('Settlements other DMs have shared');
    expect(t('gallery.forgeYourOwn')).toBe('Forge your own');
    expect(t('gallery.untitled')).toBe('Untitled settlement');
    expect(t('gallery.backToList')).toBe('Back to the Gallery'); // RE-AIMED (STRICT D, the chair's ruling of 08:59 UTC)
  });

  it('exposes all narrative-drift modal strings', () => {
    expect(t('narrativeDrift.headingSeismic')).toBe('This is a big change.');
    expect(t('narrativeDrift.headingStructural')).toBe('This change will drift the narrative.');
    expect(t('narrativeDrift.regenerateTitle')).toContain('Regenerate');
    expect(t('narrativeDrift.revertTitle')).toContain('Revert to Raw');
    // Interpolation: cost should substitute.
    expect(t('narrativeDrift.regenerateBody', { cost: 3 })).toContain('3 credits');
    expect(t('narrativeDrift.progressTitle', { cost: 5 })).toContain('(5 credits)');
  });

  it('exposes all purchase modal strings', () => {
    expect(t('purchase.title')).toBe('Buy credits');
    expect(t('purchase.packsHeading')).toBe('Credit packs');
    expect(t('purchase.bestLabel')).toBe('Best value');
    expect(t('purchase.valueLabel')).toBe('Most popular');
  });

  it('exposes auth modal button + placeholder + subtitle keys', () => {
    // Buttons (password-primary floor, W5.1 — the disclosure/method-toggle
    // keys are retired; the email link + magic-close actions replace them):
    expect(t('auth.button.findingAccount')).toBe('Finding the account…');
    expect(t('auth.button.checkingAnswer')).toBe('Checking the answer…');
    expect(t('auth.button.settingPassword')).toBe('Setting password…');
    expect(t('auth.button.createAcct')).toBe('Create account');
    expect(t('auth.button.signIn')).toBe('Sign in');
    expect(t('auth.button.emailLink')).toBe('Email me a sign-in link');
    expect(t('auth.button.resend')).toBe('Resend link');
    expect(t('auth.button.differentEmail')).toBe('Use a different email');
    // Magic-link close + alternatives divider + modal title:
    expect(t('auth.magic.sent', { email: 'gm@example.com' })).toContain('gm@example.com');
    expect(t('auth.oauth.divider')).toBe('or');
    expect(t('auth.modalTitle')).toBe('Sign in');
    // Placeholders:
    expect(t('auth.placeholder.email')).toBe('Email');
    expect(t('auth.placeholder.password')).toBe('Password');
    // Subtitle + checkbox (the sign-in's own subtitle left with the plain surface's S2):
    expect(t('auth.signupSubtitle', { tier: 'Wanderer' })).toBe('A free account saves your settlements and opens every size.');
    // RE-AIMED to the ruled line (row 134 of the apple pass, ruled by the chair at 12:18 UTC on 2026-12-19)
    expect(t('auth.rememberMe')).toBe('Stay signed in on this device');
    expect(t('auth.localMode')).toBe('Sign-in is off here.');
  });
});
