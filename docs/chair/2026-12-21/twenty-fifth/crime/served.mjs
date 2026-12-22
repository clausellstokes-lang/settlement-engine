// CRIME 1, the design's (e): WHAT A READER'S PAGE IS SERVED TODAY of the criminal line, the shadow figure, the rung and
// a lawful line's share, under each eye, before a line that changes it is built. Counts only; changes no file.
// Run from the repository root: node docs/chair/2026-12-21/twenty-fifth/crime/served.mjs [perSize=40]
import { resolve } from 'node:path';
const imp = (p) => import(resolve(process.cwd(), p));
const { generateSettlementPipeline } = await imp('src/generators/generateSettlementPipeline.js');
const { toPublicSafe } = await imp('src/domain/display/publicSafe.js');
const { galleryPayloadFor, projectShareVeil, writeShareVeil, readShareMode } = await imp('src/domain/display/galleryVeil.js');

const BLOCK_OPEN = { address: 'block:power.criminalUnderside', hidden: false };
function readerPage(row) {
  const o = row.gallery_member_overrides;
  const share = readShareMode(o);
  const source = share.mode === 'snapshot' && share.snapshot ? share.snapshot : row.data;
  return projectShareVeil(toPublicSafe(source, { full: row.gallery_share_dm === true, memberOverrides: o }), o);
}
const EYES = {
  'a reader, the live share at rest': (d) => readerPage({ data: d, gallery_share_dm: false, gallery_member_overrides: writeShareVeil({}, []) }),
  'a reader, the frozen copy at rest': (d) => readerPage({ data: d, gallery_share_dm: false, gallery_member_overrides: writeShareVeil({}, [], { mode: 'snapshot', at: '2026-12-21T00:00:00.000Z', snapshot: galleryPayloadFor(d, {}) }) }),
  'a reader, the capture reading opened by the maker': (d) => readerPage({ data: d, gallery_share_dm: false, gallery_member_overrides: writeShareVeil({}, [BLOCK_OPEN]) }),
  'the maker\'s share to a fellow maker (full)': (d) => readerPage({ data: d, gallery_share_dm: true, gallery_member_overrides: writeShareVeil({}, []) }),
  'the maker\'s own record': (d) => d,
};
const per = Number(process.argv[2] || 40);
const towns = [];
for (const size of ['town', 'city', 'metropolis']) for (let n = 0; n < per; n += 1) towns.push(generateSettlementPipeline({ settType: size }, null, { seed: `c24-${size}-${n}`, customContent: {} }));
const withLine = towns.filter((t) => t.economicState.incomeSources.some((r) => r.isCriminal));
console.log(`${towns.length} towns (c24, town, city, metropolis, ${per} each); ${withLine.length} are born with a criminal line.`);
console.log('| eye | criminal line served | shadow figure served | rung served | lawful shares sum to 100 | a lawful share differs from the born one |');
console.log('|---|---|---|---|---|---|');
for (const [eye, see] of Object.entries(EYES)) {
  let line = 0, shadow = 0, rung = 0, hundred = 0, differs = 0;
  for (const t of withLine) {
    const p = see(t);
    const rows = p?.economicState?.incomeSources || [];
    const lawful = rows.filter((r) => !r.isCriminal);
    if (rows.some((r) => r.isCriminal)) line += 1;
    if (p?.economicState?.safetyProfile?.blackMarketCapture !== undefined) shadow += 1;
    if (p?.powerStructure?.criminalCaptureState !== undefined) rung += 1;
    if (lawful.reduce((a, r) => a + (Number(r.percentage) || 0), 0) === 100) hundred += 1;
    const born = new Map(t.economicState.incomeSources.map((r) => [r.source, r.percentage]));
    if (lawful.some((r) => born.get(r.source) !== r.percentage)) differs += 1;
  }
  console.log(`| ${eye} | ${line} | ${shadow} | ${rung} | ${hundred} | ${differs} |`);
}
