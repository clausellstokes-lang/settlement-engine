// THE OWNER'S FACES, HASHED (SCREEN-FEED). Hashing only: sha256 and length of the owner's export, the DM letter (without
// and with the campaign's member records handed in) and the owner's book, on one campaign of five births at ticks 0, 4, 8.
// Not a test of this repository (no .test. in its name, so no suite collects it). To run: copy it OUTSIDE the repository as
// <dir>/hash.test.mjs, then from the checkout to measure:
//   HROOT=$PWD HOUT=<dir>/hash.<label> npx vitest run --dir <dir> hash.test.mjs
// at cc0d8157 and at the tip, and diff the two outputs (SCREEN-FEED 2 measured them identical).
import { test } from 'vitest'; import { writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto';
const R = (process.env.HROOT || process.cwd()) + '/src/';
const OUT = process.env.HOUT || 'owner-faces.sha256.txt';
const TOWNS = [['pf-city-1','city',50],['pf-crim-53','metropolis',62],['pf-thorp-0','thorp',50],['pf-crim-5','metropolis',95],['pf-town-4','town',50]];
test('hash', async () => {
  const { DEFAULT_CONFIG } = await import(R+'store/configSlice.js');
  const { birthConfig, loadGenerationLawPayloads } = await import(R+'domain/density/densityCreateBoundary.js');
  const { generateSettlementPipeline } = await import(R+'generators/generateSettlementPipeline.js');
  const { withPublicProse } = await import(R+'domain/display/publicProse.js');
  const { composePublicProse } = await import(R+'components/new/publicProseCompose.js');
  const { advanceCampaignWorld } = await import(R+'domain/worldPulse/index.js');
  const { ensureRegionalGraph } = await import(R+'domain/region/index.js');
  const { buildWorldExport } = await import(R+'lib/worldExport.js');
  const { composeChroniclersLetter } = await import(R+'domain/display/chroniclersLetter.js');
  const { collectWorldBook } = await import(R+'utils/generateWorldBook.js');
  await loadGenerationLawPayloads();
  const saved = (s) => withPublicProse(s, composePublicProse(s));
  const IDS = ['a','b','c','d','e'];
  let saves = TOWNS.map(([seed, tier, pc], i) => ({ id: IDS[i], name: seed, settlement: saved(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier, priorityCriminal: pc }), null, { seed })) }));
  let campaign = { id: 'h', name: 'h', settlementIds: IDS, worldState: { rngSeed: 'h-seed', tick: 0, stressors: [{ id: 'ws.crime.c', type: 'racket', severity: 0.6, affectedSettlementIds: ['b'] }] },
    regionalGraph: ensureRegionalGraph({ channels: [['trade_route','a','b'],['war_front','b','c'],['political_authority','c','d'],['trade_dependency','d','e']].map(([type, from, to]) => ({ type, from, to, status: 'confirmed' })) }), wizardNews: { currentTick: 0, entries: [] } };
  const rows = [];
  const snap = (label) => {
    const world = { name: 'Realm', seed: 'realm-seed', settlements: saves, worldState: { ...campaign.worldState, canonizedAt: '2026-01-01T00:00:00.000Z' }, regionalGraph: campaign.regionalGraph };
    const parts = {
      dmExport: JSON.stringify(buildWorldExport(world, { variant: 'dm', generatedAt: 'T' })),
      dmLetter0: JSON.stringify(composeChroniclersLetter({ wizardNews: campaign.wizardNews, lastReadTick: 0, simulationRules: campaign.worldState.simulationRules, flagsSeen: null, audience: 'dm' })),
      dmLetterFlags: JSON.stringify(composeChroniclersLetter({ wizardNews: campaign.wizardNews, lastReadTick: 2, simulationRules: campaign.worldState.simulationRules, flagsSeen: [], audience: 'dm', members: saves.map((s) => ({ id: s.id, settlement: s.settlement })) })),
      dmBook: JSON.stringify(collectWorldBook(campaign, saves, { mode: 'dm', faithUnlocked: true })),
    };
    for (const [k, v] of Object.entries(parts)) rows.push(`${label} ${k} ${createHash('sha256').update(v).digest('hex')} ${v.length}`);
  };
  snap('t0');
  for (let i = 0; i < 8; i++) {
    const r = advanceCampaignWorld({ campaign, saves: saves.map((s) => ({ ...s, phase: 'canon', campaignState: { phase: 'canon', eventLog: [], locks: {} } })), interval: 'one_month', now: `2026-03-01T00:${String(i).padStart(2, '0')}:00.000Z` });
    if (!r) break;
    campaign = { ...campaign, worldState: r.worldState, regionalGraph: r.regionalGraph, wizardNews: r.wizardNews };
    saves = saves.map((x) => { const u = r.settlementUpdates.find((y) => String(y.saveId) === String(x.id)); return u ? { ...x, settlement: u.settlement } : x; });
    if (i % 4 === 3) snap(`t${i + 1}`);
  }
  rows.push(`entries ${campaign.wizardNews.entries.length} pulses ${(campaign.worldState.pulseHistory || []).length}`);
  writeFileSync(OUT, rows.join('\n') + '\n');
}, 900000);
