/**
 * api/meta-shell.js — the DYNAMIC unfurl handler (V-19 deliverable 2).
 *
 * The I/O shell around the pure route-pattern resolver in _metaShell.js. The fold
 * connects the rewrites (see _metaShell.js header):
 *   /gallery        -> /api/meta-shell?gallery=1     (bare index + ?slug= unlisted)
 *   /<page>?card=dark -> /api/meta-shell?site=1&path=<page>&card=dark (the site's card by night)
 * It fetches the served index.html, classifies the request, best-effort fetches
 * the item record, and stamps the per-item Open-Graph card in (via the shared
 * injector). Unlisted links get robots:noindex baked AND an X-Robots-Tag header,
 * so a party-shared world unfurls yet never indexes.
 *
 * Resilience mirrors gallery-meta.js: every I/O step is best-effort; a missing
 * RPC (the V-E unlisted fetcher is the fold's) degrades to a generic
 * per-slug card rather than failing. If index.html itself can't be fetched, we
 * redirect to `/` (static-served, rewrite-free) so the visitor is never
 * stranded AND the redirect can never loop back into this function.
 *
 * Runtime: default Vercel Node.js serverless function. Reads only public data.
 *
 * @param {Request} request
 * @returns {Promise<Response>}
 */
import { cardFactsOf, injectGalleryMeta, sampleCardFacts } from './_galleryMeta.js';
import { resolveMetaRoute, publicRouteOf, buildMetaForKind } from './_metaShell.js';
import { hasCardMark } from '../src/lib/cardMark.js';

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL || '';
const SUPABASE_ANON = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY || '';

/** Fetch the deployed index.html (a static, dot-bearing path — no rewrite loop). */
async function fetchIndexHtml(origin) {
  try {
    const res = await fetch(`${origin}/index.html`, { headers: { accept: 'text/html' } });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

/** Best-effort POST to a public RPC; null on any failure or absence. */
async function rpc(name, body) {
  if (!SUPABASE_URL || !SUPABASE_ANON) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        apikey: SUPABASE_ANON,
        authorization: `Bearer ${SUPABASE_ANON}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? data[0] || null : data || null;
  } catch {
    return null;
  }
}

/**
 * Fetch the sanitized record for a route kind. The unlisted fetcher names
 * V-E's RPC (get_unlisted_dossier(p_slug)) and
 * degrade to null (generic card) until the fold lands them — so this file needs
 * no V-E code on its base.
 */
async function fetchDataForRoute(route) {
  if (route.kind === 'gallery-unlisted') {
    return cardFactsOf(await rpc('get_unlisted_dossier', { p_slug: route.slug }));
  }
  if (route.kind === 'gallery-public') {
    const [row, said] = await Promise.all([
      rpc('get_gallery_dossier', { dossier_slug: route.slug }),
      rpc('get_gallery_summaries', { p_slugs: [route.slug] }),
    ]);
    return cardFactsOf(row, said) ?? sampleCardFacts(route.slug);
  }
  // 'gallery-index' carries no per-record fetch. A generic-but-valid card renders
  // without it. (The /world seed post is retired, point 129.)
  return null;
}

async function handler(request) {
  const url = new URL(request.url);
  const origin = url.origin;
  let route = resolveMetaRoute({ pathname: url.pathname, searchParams: url.searchParams });

  // SB4: the shell is unreachable — NEVER redirect into a rewritten route. The
  // old target /gallery rewrites straight back into THIS function (vercel.json),
  // so a shell outage became an infinite 302 loop. `/` is served from the static
  // filesystem ahead of every rewrite, so it always terminates; worst case the
  // visitor lands on the homepage SPA and navigates from there.
  const html = await fetchIndexHtml(origin);
  if (!html) return Response.redirect(`${origin}/`, 302);

  // The site's own button copies /gallery?slug=<slug> for a private link and for a settlement in the Gallery alike. The private read
  // comes first; where it finds none, the Gallery's does, and that settlement gets the card and the address of its Gallery page.
  let data = await fetchDataForRoute(route);
  if (!data && route.kind === 'gallery-unlisted') {
    const shared = publicRouteOf(route);
    const found = shared && (await fetchDataForRoute(shared));
    if (found) { route = shared; data = found; }
  }
  const meta = buildMetaForKind(route, data, { origin, supabaseUrl: SUPABASE_URL, dark: hasCardMark(url.searchParams) });

  // Unknown pattern (kind 'none'): serve the shell unchanged so the SPA boots.
  if (!meta) {
    return new Response(html, {
      status: 200,
      headers: { 'content-type': 'text/html; charset=utf-8' },
    });
  }

  const out = injectGalleryMeta(html, meta);
  const headers = { 'content-type': 'text/html; charset=utf-8' };
  // Belt-and-suspenders the noindex with the header (defense in depth beside
  // the robots meta). SB4: applies to the noindex kind (unlisted).
  if (meta.noindex) headers['x-robots-tag'] = 'noindex';
  if (route.kind === 'gallery-unlisted') {
    // Unlisted: never cache a per-party card at the shared CDN.
    headers['cache-control'] = 'private, no-store';
  } else {
    // Public kinds (the gallery index, a page of the site by night): cacheable, so the CDN may keep it, each address with its query apart.
    headers['cache-control'] = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400';
  }
  return new Response(out, { status: 200, headers });
}

// THE FORM VERCEL CALLS WITH A `Request`: a default export that has `fetch` (its Node.js runtime's documents name this and the named
// GET, POST... and no other). A plain function is called with Node's own request and response, and `new URL(request.url)` then throws.
export default Object.assign(handler, { fetch: handler });
