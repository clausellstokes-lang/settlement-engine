/**
 * tests/lib/routes.test.js — path ↔ view routing table contract.
 *
 * Guards the invariants the rest of the routing layer leans on:
 *   - every view round-trips view → path → view
 *   - legacy ?view= links still resolve (already-sent emails must not break)
 *   - param routes (/settlements/:id) parse + encode safely
 *   - unknown paths fall back, not throw
 *   - the ?next= redirect guard rejects open-redirect attempts
 */

import { describe, it, expect } from 'vitest';
import {
  ROUTES,
  NAV,
  resolveLocation,
  viewToPath,
  titleForView,
  guardForView,
  allowsFloatingFeedback,
  isKnownView,
  isSafeNextPath,
} from '../../src/lib/routes.js';

describe('routes — table integrity', () => {
  it('has unique view ids and unique paths', () => {
    const views = ROUTES.map(r => r.view);
    const paths = ROUTES.map(r => r.path);
    expect(new Set(views).size).toBe(views.length);
    expect(new Set(paths).size).toBe(paths.length);
  });

  it('every path is absolute and lower-case', () => {
    for (const r of ROUTES) {
      expect(r.path.startsWith('/')).toBe(true);
      expect(r.path).toBe(r.path.toLowerCase());
    }
  });

  it('every route declares a non-empty title', () => {
    for (const r of ROUTES) {
      expect(typeof r.title).toBe('string');
      expect(r.title.length).toBeGreaterThan(0);
    }
  });
});

describe('routes — view ↔ path round-trip', () => {
  it('maps every view back to itself through its path', () => {
    for (const r of ROUTES) {
      const resolved = resolveLocation(viewToPath(r.view));
      expect(resolved.view).toBe(r.view);
      expect(resolved.notFound).toBeFalsy();
    }
  });

  it('exposes the expected public paths', () => {
    expect(viewToPath('generate')).toBe('/forge');
    expect(viewToPath('settlements')).toBe('/settlements');
    expect(viewToPath('map')).toBe('/map');
    // UX Phase 4 — the Realm hub.
    expect(viewToPath('realm')).toBe('/realm');
    expect(viewToPath('howto')).toBe('/how-to');
    expect(viewToPath('signin')).toBe('/signin');
    expect(viewToPath('register')).toBe('/register');
    expect(viewToPath('compare-chatgpt')).toBe('/compare/chatgpt');
    expect(viewToPath('dossier-success')).toBe('/checkout/success');
  });

  it('falls back to /forge for an unknown view', () => {
    expect(viewToPath('does-not-exist')).toBe('/forge');
  });
});

describe('routes — resolveLocation paths', () => {
  it('resolves root to the default view', () => {
    expect(resolveLocation('/').view).toBe('generate');
    expect(resolveLocation('/').notFound).toBeFalsy();
  });

  it('tolerates trailing slashes, query, and hash', () => {
    expect(resolveLocation('/settlements/').view).toBe('settlements');
    expect(resolveLocation('/compendium?x=1#culture').view).toBe('compendium');
    expect(resolveLocation('/compare/kanka#top').view).toBe('compare-kanka');
  });

  it('preserves Account section and linked-message query state', () => {
    expect(resolveLocation('/account?section=messages')).toMatchObject({
      view: 'account', params: { section: 'messages' },
    });
    expect(resolveLocation('/account?section=support&message=msg%2Fone')).toMatchObject({
      view: 'account', params: { section: 'support', message: 'msg/one' },
    });
  });

  it('marks an unknown path as notFound but still returns the default view', () => {
    const r = resolveLocation('/totally-made-up');
    expect(r.view).toBe('generate');
    expect(r.notFound).toBe(true);
  });

  it('never throws on garbage input', () => {
    expect(() => resolveLocation(null)).not.toThrow();
    expect(() => resolveLocation(undefined)).not.toThrow();
    expect(() => resolveLocation('')).not.toThrow();
  });
});

describe('routes — /settlements/:id param route', () => {
  it('extracts the id', () => {
    const r = resolveLocation('/settlements/abc-123');
    expect(r.view).toBe('settlements');
    expect(r.params.id).toBe('abc-123');
  });

  it('round-trips an id that needs URL-encoding', () => {
    const id = 'a b/c';
    const path = viewToPath('settlements', { id });
    expect(path).toBe('/settlements/a%20b%2Fc');
    const r = resolveLocation(path);
    expect(r.view).toBe('settlements');
    expect(r.params.id).toBe(id);
  });

  it('round-trips a gallery slug', () => {
    const slug = 'bramble fen';
    const path = viewToPath('gallery', { slug });
    expect(path).toBe('/gallery/bramble%20fen');
    const r = resolveLocation(path);
    expect(r.view).toBe('gallery');
    expect(r.params.slug).toBe(slug);
  });

  it('bare /settlements has no id param', () => {
    const r = resolveLocation('/settlements');
    expect(r.view).toBe('settlements');
    expect(r.params.id).toBeUndefined();
  });
});

describe('routes — legacy ?view= back-compat', () => {
  it('resolves already-sent email links', () => {
    expect(resolveLocation('/?view=settlements').view).toBe('settlements');
    expect(resolveLocation('/?view=pricing').view).toBe('pricing');
    // /?view=signin used to be a no-op; it must now reach the sign-in page.
    expect(resolveLocation('/?view=signin').view).toBe('signin');
  });

  it('flags legacy resolutions so the hook can upgrade the URL', () => {
    expect(resolveLocation('/?view=gallery').legacy).toBe(true);
    expect(resolveLocation('/forge').legacy).toBeFalsy();
  });

  // "Create" became "Forge" (the owner, 2026-12-16): the old address lands on the page and is upgraded to /forge.
  it('forwards the old /create address to the Forge page, flagged legacy so the hook rewrites it', () => {
    expect(resolveLocation('/create')).toEqual({ view: 'generate', params: {}, legacy: true });
    expect(resolveLocation('/create/?x=1')).toEqual({ view: 'generate', params: {}, legacy: true });
    expect(viewToPath(resolveLocation('/create').view)).toBe('/forge');
  });

  it('preserves the gallery slug as a param', () => {
    const r = resolveLocation('/?view=gallery&slug=bramblefen');
    expect(r.view).toBe('gallery');
    expect(r.params.slug).toBe('bramblefen');
  });

  it('ignores an unknown legacy view and falls through to the path', () => {
    const r = resolveLocation('/compendium?view=bogus');
    expect(r.view).toBe('compendium');
  });
});

describe('routes — UX Phase 4 Realm IA back-compat', () => {
  it('the Realm route resolves both ways', () => {
    expect(viewToPath('realm')).toBe('/realm');
    expect(resolveLocation('/realm').view).toBe('realm');
    expect(resolveLocation('/realm').notFound).toBeFalsy();
    expect(isKnownView('realm')).toBe(true);
  });

  it('/map still resolves (App bounces the `map` view → realm; no 404)', () => {
    const r = resolveLocation('/map');
    expect(r.view).toBe('map');
    expect(r.notFound).toBeFalsy();
  });

  it('legacy ?view=map resolves straight to the Realm (the Map sub-tab home)', () => {
    const r = resolveLocation('/?view=map');
    expect(r.view).toBe('realm');
    expect(r.legacy).toBe(true);
  });

  it('/settlements (the renamed-to-Library destination) is preserved', () => {
    expect(viewToPath('settlements')).toBe('/settlements');
    expect(resolveLocation('/settlements').view).toBe('settlements');
    expect(resolveLocation('/?view=settlements').view).toBe('settlements');
    // The /settlements/:id deep link still parses.
    expect(resolveLocation('/settlements/abc').params.id).toBe('abc');
  });
});

describe('routes — titles + guards', () => {
  it('home is the bare site name; others are suffixed', () => {
    // P30 (2026-12-06): Create was the bare site name and sign in was "Sign In" (Title
    // Case); Create is titled by its heading, sign in by its function in sentence case.
    expect(titleForView('generate')).toBe('Forge a settlement · SettlementForge');
    expect(titleForView('pricing')).toBe('Pricing · SettlementForge');
    expect(titleForView('signin')).toBe('Sign in · SettlementForge');
  });

  it('declares guards only on the gated routes', () => {
    expect(guardForView('account')).toBe('auth');
    expect(guardForView('admin')).toBe('elevated');
    expect(guardForView('generate')).toBeUndefined();
    expect(guardForView('workshop')).toBeUndefined(); // component self-locks
  });

  it('owns floating-feedback chrome policy in the route table', () => {
    for (const view of [
      'signin',
      'register',
      'reset-password',
      'set-new-password',
      'verify-email',
      'confirm-email',
      'dossier-success',
    ]) {
      expect(allowsFloatingFeedback(view)).toBe(false);
    }
    expect(allowsFloatingFeedback('generate')).toBe(true);
    expect(allowsFloatingFeedback('does-not-exist')).toBe(true);
  });

  it('isKnownView distinguishes declared views', () => {
    expect(isKnownView('settlements')).toBe(true);
    expect(isKnownView('nope')).toBe(false);
  });
});

describe('routes — wave 4 IA (home / realm / nav / legal)', () => {
  it('home + realm resolve and round-trip', () => {
    expect(resolveLocation('/home').view).toBe('home');
    expect(resolveLocation('/realm').view).toBe('realm');
    expect(viewToPath('home')).toBe('/home');
    expect(viewToPath('realm')).toBe('/realm');
  });

  it('legacy ?view=map aliases straight into the Realm hub', () => {
    const r = resolveLocation('/?view=map');
    expect(r.view).toBe('realm');
    expect(r.legacy).toBe(true);
  });

  it('the /map PATH still resolves (App redirects it to /realm)', () => {
    expect(resolveLocation('/map').view).toBe('map');
  });

  it('exposes NAV derived from the nav metadata, sorted by order', () => {
    const ids = NAV.map(n => n.id);
    // THE ABOUT SPLIT: the About nav cell now points at the split's default
    // page (`about-what-this-is` at /about/what-this-is), not the retired
    // pre-split `howto`. Ordered behaviour change, not drift.
    //
    // ⚠️ OWNER-DIRECTED SPEC CHANGE, 2026-08-03 (THE FLETCHED RIBBON, lane FL):
    // `'home'` LEFT this list. The ribbon became the back half of an arrow and the
    // wordmark became the home button, so the Welcome ROUTE keeps its path, title
    // and '/'-canonicalization — proved by the round-trip test at the top of this
    // describe — while its `nav` block is retired, which is what removes it from
    // NAV and from every surface derived from NAV. Ordered behaviour change, not
    // drift. tests/store/appNavSsot.test.js pins the retirement's exact SHAPE (a
    // live route with no nav metadata), so a deletion cannot pass as a retirement.
    expect(ids).toEqual(['generate', 'settlements', 'realm', 'compendium', 'gallery', 'about-what-this-is']);
    const orders = NAV.map(n => n.order);
    expect([...orders].sort((a, b) => a - b)).toEqual(orders);
    for (const n of NAV) {
      expect(isKnownView(n.id)).toBe(true);
      expect(typeof n.label).toBe('string');
      expect(n.label.length).toBeGreaterThan(0);
    }
  });

  it('legal pages are public (no guard) routes that round-trip', () => {
    for (const v of ['terms', 'privacy', 'refunds']) {
      expect(guardForView(v)).toBeUndefined();
      expect(resolveLocation(viewToPath(v)).view).toBe(v);
    }
    expect(viewToPath('terms')).toBe('/terms');
    expect(viewToPath('privacy')).toBe('/privacy');
    expect(viewToPath('refunds')).toBe('/refunds');
  });
});

describe('routes — isSafeNextPath (open-redirect guard)', () => {
  it('accepts internal absolute paths', () => {
    expect(isSafeNextPath('/account')).toBe(true);
    expect(isSafeNextPath('/settlements/abc')).toBe(true);
  });

  it('rejects protocol-relative and absolute URLs', () => {
    expect(isSafeNextPath('//evil.com')).toBe(false);
    expect(isSafeNextPath('https://evil.com')).toBe(false);
    expect(isSafeNextPath('/\\evil.com')).toBe(false);
    expect(isSafeNextPath('relative')).toBe(false);
    expect(isSafeNextPath(null)).toBe(false);
    expect(isSafeNextPath(undefined)).toBe(false);
  });
});

// POINT 129 (the owner, 2026-12-01): the product takes no seed from a person. The
// /world/<code> page rebuilt a realm from a seed carried in its address, so the route,
// its page, its code library and its share card are retired. An old address resolves
// as any unknown path does.
describe('the /world/ route is retired (point 129)', () => {
  it('no route names the world view, and a /world/ address is an unknown path', async () => {
    const { ROUTES: routes, resolveLocation: resolve, isKnownView: known } = await import('../../src/lib/routes.js');
    expect(routes.some((r) => r.view === 'world'), 'a route still names the world view').toBe(false);
    expect(known('world')).toBe(false);
    for (const pathname of ['/world', '/world/w1.abc.def']) {
      expect(resolve(pathname).notFound, pathname).toBe(true);
    }
    // anchored: a live public route still resolves.
    expect(resolve('/pricing').view).toBe('pricing');
  });

  it('the share card and the host rewrite no longer serve /world/', async () => {
    const { resolveMetaRoute } = await import('../../api/_metaShell.js');
    expect(resolveMetaRoute({ pathname: '/world/w1.abc.def' }).kind).toBe('none');
    expect(resolveMetaRoute({ pathname: '/api/meta-shell', searchParams: 'worldCode=w1.abc.def' }).kind).toBe('none');
    expect(resolveMetaRoute({ pathname: '/gallery' }).kind, 'anchor: the card still classifies').toBe('gallery-index');
    const { readFileSync } = await import('node:fs');
    const vercel = JSON.parse(readFileSync(new URL('../../vercel.json', import.meta.url), 'utf8'));
    const sources = (vercel.rewrites || []).map((r) => r.source);
    expect(sources.filter((s) => s.startsWith('/world'))).toEqual([]);
    expect(sources.length, 'anchor: the rewrites were read').toBeGreaterThan(0);
  });

  it('the page and the code library are gone from the source tree', async () => {
    const { existsSync, readFileSync } = await import('node:fs');
    expect(existsSync(new URL('../../src/components/WorldPage.jsx', import.meta.url))).toBe(false);
    expect(existsSync(new URL('../../src/lib/worldCode.js', import.meta.url))).toBe(false);
    const views = readFileSync(new URL('../../src/AppViews.jsx', import.meta.url), 'utf8');
    expect(views).not.toMatch(/WorldPage/);  // anchored: AppViews is asserted read (its lazy imports) on the next line
    expect(views, 'anchor: AppViews was read').toMatch(/lazy\(/);
  });
});

// SIGNIN 19 unit 1 (the owner's order of 23:35 UTC on 2026-12-13; N-100 point 2): the check refuses a `next` whose path
// is not already in its plainest form, so that a person is only ever sent on to a page of this site by the check itself.
// The values are generated, each set into a path of this site; the landing is held by the lane's browser arm
// (e2e/signin-one-container.spec.js, `SIGNIN 19 unit 1`).
describe('routes: isSafeNextPath refuses a path not in its plainest form (SIGNIN 19 unit 1)', () => {
  const seps = ['/', '\\'];
  const dots = ['.', '..', '%2e', '%2E', '%2e%2E', '.%2e', '%2e.'];
  const notPlain = [];
  for (const s of seps) {
    for (const d of dots) {
      notPlain.push(`/${d}${s}account`, `/${d}`, `/account${s}${d}`, `/account${s}${d}${s}settlements`, `/account${s}${d}?section=billing`);
      notPlain.push(`/a${s}${d}${s}${d}${s}${s}x`);
    }
    for (const t of seps) notPlain.push(`/account${s}${t}`, `/a${s}${t}account`, `/settlements/abc${s}${t}x`);
  }

  it('refuses each generated value', () => {
    const passed = notPlain.filter((v) => isSafeNextPath(v));
    expect(passed, 'not in its plainest form, yet passed').toEqual([]);
    expect(notPlain.length, 'anchor: values were generated').toBeGreaterThan(80);
  });

  it('still passes every plain page of this site, and a plain path with such text in its query or hash', () => {
    const plain = [...ROUTES.map((r) => r.path), '/settlements/abc', '/...', '/.a/b', '/settlements/a..b',
      '/account?section=a//b/../c', '/account#a//b/./c'];
    expect(plain.filter((v) => !isSafeNextPath(v)), 'a plain value refused').toEqual([]);
  });
});
