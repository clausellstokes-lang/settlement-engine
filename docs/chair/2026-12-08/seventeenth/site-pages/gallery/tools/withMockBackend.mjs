// withMockBackend.mjs: a PRELOAD that lets the site-ground tools (scrollCost.mjs, printMeasure.mjs) reach the
// Gallery WITH LISTINGS on the configured build, unchanged. Those tools abort every request off localhost, the
// configured build's backend (mock.supabase.co) included, so on their own they see the list fail. This preload
// wraps the one Playwright the tools load (the repository's) so that every page, just before it navigates,
// takes the fixed backend (lib/backend.mjs); its route is registered after the tools' abort and so runs first.
//
//   node --import ./docs/chair/2026-12-08/seventeenth/site-pages/gallery/tools/withMockBackend.mjs \
//     docs/chair/2026-12-08/seventeenth/site-ground/tools/scrollCost.mjs --base http://localhost:4183 --route /gallery --width 1440 --runs 3
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { ROOT, answerGallery, makeSettlement } from './lib/backend.mjs';

const require = createRequire(join(ROOT, 'docs/chair/2026-12-08/seventeenth/site-ground/tools/lib/open.mjs'));
const pw = require('playwright');
const st = await makeSettlement(ROOT);
const launch = pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch = async (o) => {
  const b = await launch(o);
  const newContext = b.newContext.bind(b);
  b.newContext = async (co) => {
    const ctx = await newContext(co);
    const newPage = ctx.newPage.bind(ctx);
    ctx.newPage = async () => {
      const p = await newPage();
      const goto = p.goto.bind(p);
      p.goto = async (...a) => { await answerGallery(p, st); return goto(...a); };
      return p;
    };
    return ctx;
  };
  return b;
};
process.stderr.write('withMockBackend: mock.supabase.co answered from the fixed six listings\n');
