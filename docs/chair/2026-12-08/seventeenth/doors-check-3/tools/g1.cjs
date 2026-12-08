// G1: every backend request a link's page makes, per kind of link, identity, width and door state.
// usage: node g1.cjs <server> <doors to open: none | share-maps | share-campaign | share-maps,share-campaign> <out.json> [form: path|query]
// Doors open only through the tests' own opener (e2e/support/openDoors.js), and only on a dev server.
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const { setup, newLog, settle } = require('./lib.cjs');
const [, , SERVER, OPEN = 'none', OUT = 'g1.json', FORM = 'path'] = process.argv;
const ROOT = path.resolve(__dirname, '../../../../../..');
const SLUG = 'k3v9q2xa7mzp';
const KINDS = {
  public: { get_gallery_dossier: [{ id: 'g-1', slug: SLUG, name: 'Lantern Gate', tier: 'town', dossier: {}, author_name: 'A' }] },
  party: { get_unlisted_dossier: { id: 's-1', name: 'Fen Hollow', tier: 'village', slug: SLUG, dossier: {}, author_name: 'A', is_owner: false } },
  dead: {},
  map: { get_unlisted_map: { share_kind: 'map', name: 'The Salt Coast', slug: SLUG } },
  campaign: { get_unlisted_map: { share_kind: 'map_with_campaign', name: 'The Ashen March', slug: SLUG, world_snapshot: { settlements: [] }, world_sections: [] } },
};
const IDS = [{ n: 'visitor', tier: 'anon' }, { n: 'free', tier: 'free' }, { n: 'cartographer', tier: 'premium' }, { n: 'admin', tier: 'premium', role: 'admin' }];
const WIDTHS = [[1440, 900], [390, 844]];
const NAMES = ['Lantern Gate', 'Fen Hollow', 'The Salt Coast', 'The Ashen March'];
const LINES = { new: 'This link is not available. Shared maps and campaigns are under development.', old: 'This settlement is not available.' };
(async () => {
  const { openDoors } = await import(path.join(ROOT, 'e2e/support/openDoors.js'));
  const open = OPEN === 'none' ? [] : OPEN.split(',');
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined, args: ['--headless=new', '--no-sandbox'] });
  const out = [];
  // One context per identity and width (its cache kept); each link is a full load of its own address.
  for (const id of IDS) for (const [w, h] of WIDTHS) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    let answers = {};
    const log = newLog();
    await setup(ctx, id, log, { answer: (rec) => { const m = rec.p.match(/^rest:rpc\/(.+)$/); if (m && Object.hasOwn(answers, m[1])) return { body: answers[m[1]] }; return undefined; } });
    const page = await ctx.newPage();
    if (open.length) await openDoors(page, open);
  for (const [kind, kindAnswers] of Object.entries(KINDS)) {
    answers = kindAnswers; log.req.length = 0; log.off.length = 0; log.errors.length = 0;
    await page.goto('about:blank');
    await page.goto(SERVER + (FORM === 'query' ? `/gallery?slug=${SLUG}` : `/gallery/${SLUG}`));
    await settle(page, 1200);
    const seen = await page.evaluate(({ NAMES, LINES }) => {
      const vis = (el) => !!el && el.getClientRects().length > 0;
      const text = document.body.innerText;
      return {
        names: NAMES.filter((n) => text.includes(n)),
        newLine: text.includes(LINES.new), oldLine: text.includes(LINES.old),
        doors: [...document.querySelectorAll('[data-under-development]')].filter(vis).map((d) => d.getAttribute('data-under-development')),
        path: location.pathname + location.search,
      };
    }, { NAMES, LINES });
    const rpcs = log.req.filter((r) => r.p.startsWith('rest:rpc/')).map((r) => r.p.slice(9) + (r.b.includes(SLUG) ? '(slug)' : ''));
    const share = log.req.filter((r) => /get_unlisted_map|saved_maps|campaign/.test(r.p) && (r.b.includes(SLUG) || r.q.includes(SLUG) || /get_unlisted_map/.test(r.p)));
    out.push({ kind, id: id.n, w, rpcs, shareAsked: share.length, tables: [...new Set(log.req.filter((r) => r.p.startsWith('rest:') && !r.p.startsWith('rest:rpc/')).map((r) => r.p))], fns: log.req.filter((r) => r.p.startsWith('fn:')).map((r) => r.p), off: log.off.length, errors: log.errors.length, ...seen });
  }
    await ctx.close();
  }
  await b.close();
  fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
  console.log(OUT, out.length, 'cells');
})().catch((e) => { console.error(e); process.exit(1); });
