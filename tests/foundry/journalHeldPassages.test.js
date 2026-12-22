/**
 * Rows 1458 and 1488 (HELD): the narrated passage at the head of eight pages, and the arrival scene first on Overview.
 * The module has no players' part of its own; a copy made for others is the maker's page less what is hidden, and from it
 * neither passage prints a hidden thing.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages, esc } from '../../src/foundry/journalPages.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { projectShareVeil } from '../../src/domain/display/galleryVeil.js';

const PAGES = { economics: 'Economics & Trade', services: 'Services', power: 'Power', defense: 'Defense & Security', npcs: 'NPC Quick Reference', history: 'History & Founding', resources: 'Resources & Production', viability: 'Viability Assessment' };
const pagesOf = (settlement, ai = null) => new Map(buildJournalPages(buildViewModel({ settlement, aiSettlement: ai, narrativeMode: !!ai }), { settlement }).map((p) => [p.name, p.markdown]));
let town; let ai;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town' }), null, { seed: 'held-passages-1', customContent: {} });
  ai = { ...town, narrativeNotes: Object.fromEntries(Object.keys(PAGES).map((k) => [k, `The ${k} passage.\n\nThe hidden hand is the miller.`])) };
}, 120_000);

describe('1458: the narrated passage', () => {
  test('opens each of the eight pages', () => {
    const pages = pagesOf(town, ai);
    for (const [tab, name] of Object.entries(PAGES)) expect(pages.get(name), name).toMatch(new RegExp(`^## Narrated\\n> The ${tab} passage\\.\\n>\\n> The hidden hand is the miller\\.`));
    expect([...pagesOf(town).values()].join('\n')).not.toContain('## Narrated'); // anchored: the eight above
  });
  test('a copy made for others holds none, so the hidden thing it told does not print', () => {
    const shared = projectShareVeil(toPublicSafe(ai), null);
    const all = [...pagesOf(shared, shared).values()].join('\n');
    expect(all).toContain('## Arrival scene');
    for (const gone of ['Narrated', 'hidden hand']) expect(all.includes(gone), gone).toBe(false);
  });
});

describe('1488: the arrival scene', () => {
  test('is the first passage of Overview, narrated or not', () => {
    expect(town.arrivalScene.length).toBeGreaterThan(20);
    expect(pagesOf(town).get('Overview').split('## ')[1]).toBe(`Arrival scene\n> ${esc(town.arrivalScene)}\n\n${pagesOf(town).get('Overview').split('## ')[1].split('\n\n').slice(1).join('\n\n')}`);
    expect(pagesOf(town, { ...ai, arrivalScene: 'Smoke first, then the town.' }).get('Overview')).toContain('## Arrival scene\n> Smoke first, then the town.');
  });
  test('prints no secret the maker hides: the scene of a copy made for others, and nothing beside it', () => {
    const secrets = town.npcs.map((n) => (n.secret && typeof n.secret === 'object' ? n.secret.what : n.secret)).filter((x) => typeof x === 'string' && x.length > 10);
    expect(secrets.length).toBeGreaterThan(0);
    const overview = pagesOf(projectShareVeil(toPublicSafe(town), null)).get('Overview');
    expect(overview).toContain('## Arrival scene');
    for (const x of secrets) expect(overview.includes(esc(x)), x).toBe(false);
  });
});
