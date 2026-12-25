import { describe, it, expect } from 'vitest';
import {
  deriveFoodBalance,
  deriveExportPosture,
  deriveViability,
  deriveMagicPosture,
  deriveBlockadeRelief,
  deriveDossierViewModel,
  deriveGranaryOutlook,
  deriveTreasuryGlance,
} from '../../../src/domain/display/dossierViewModel.js';
import { TREASURY_BANDS, treasuryBandOf } from '../../../src/domain/worldPulse/treasury.js';
import { sanitizePublicValue, PRIVATE_KEY_RE } from '../../../src/domain/display/publicSafe.js';

const withFood = (fb) => ({ economicViability: { metrics: { foodBalance: fb } } });
const withEco  = (economicState, extra = {}) => ({ economicState, ...extra });

describe('deriveFoodBalance (§1c)', () => {
  it('maps dailyProduction/dailyNeed into produced/needed', () => {
    const fb = deriveFoodBalance(withFood({ dailyProduction: 134520, dailyNeed: 50400, surplus: 84120, deficit: 0 }));
    expect(fb.produced).toBe(134520);
    expect(fb.needed).toBe(50400);
    expect(fb.display).toBe('Surplus +84,120');
    expect(fb.detail).toBe('Produced/Needed: 134,520 / 50,400 lb/day');
  });

  it('never shows produced=0 / needed=0 beside a non-zero surplus (the PDF bug)', () => {
    // surplus present but the raw daily fields absent — what the PDF saw when
    // it read .production / .need instead of dailyProduction / dailyNeed.
    const fb = deriveFoodBalance(withFood({ surplus: 84120, deficit: 0 }));
    expect(fb.display).toBe('Surplus +84,120');
    expect(fb.produced).toBeNull();
    expect(fb.needed).toBeNull();
    expect(fb.detail).toBe('Produced/Needed: Not calculated');
  });

  it('renders a deficit with the minus sign and normalizes it as a share of need', () => {
    const fb = deriveFoodBalance(withFood({ dailyProduction: 13065, dailyNeed: 14280, surplus: 0, deficit: 1215 }));
    expect(fb.deficitPct).toBe(9); // 1215 / 14280 ≈ 8.5% → 9%
    expect(fb.display).toBe('Deficit −1,215 (9% of need)');
  });

  it('falls back cleanly when foodBalance is absent', () => {
    const fb = deriveFoodBalance({});
    expect(fb.available).toBe(false);
    expect(fb.detail).toBe('Produced/Needed: Not calculated');
  });
});

describe('deriveExportPosture (§1d)', () => {
  it('reads primaryExports, not the legacy exports field', () => {
    const ep = deriveExportPosture(withEco({ primaryExports: ['Grain', 'Wool', 'Iron'], exports: [] }));
    expect(ep.count).toBe(3);
    expect(ep.status).toBe('established');
  });

  it('classifies an entrepôt', () => {
    const ep = deriveExportPosture(withEco({ primaryExports: ['Silk (transit)'], isEntrepot: true }));
    expect(ep.status).toBe('entrepot');
  });

  it('classifies isolated trade routes as vulnerable', () => {
    const ep = deriveExportPosture(withEco({ primaryExports: ['Furs', 'Ore'] }, { config: { tradeRouteAccess: 'isolated' } }));
    expect(ep.status).toBe('vulnerable');
  });

  it('classifies a single export as limited', () => {
    const ep = deriveExportPosture(withEco({ primaryExports: ['Salt'] }, { config: { tradeRouteAccess: 'road' } }));
    expect(ep.status).toBe('limited');
  });

  it('reports none only when truly empty', () => {
    const ep = deriveExportPosture(withEco({ primaryExports: [], exports: [] }));
    expect(ep.status).toBe('none');
    expect(ep.label).toMatch(/No exports/);
  });

  it('falls back to the legacy exports field when primaryExports is absent', () => {
    const ep = deriveExportPosture(withEco({ exports: ['Grain', 'Wool'] }, { config: { tradeRouteAccess: 'road' } }));
    expect(ep.count).toBe(2);
    expect(ep.status).toBe('established');
  });
});

describe('deriveDossierViewModel', () => {
  it('is a pure single source: identical input yields identical output', () => {
    const s = {
      ...withFood({ dailyProduction: 100, dailyNeed: 80, surplus: 20, deficit: 0 }),
      economicState: { primaryExports: ['Grain'] },
      config: { tradeRouteAccess: 'road' },
    };
    expect(deriveDossierViewModel(s)).toEqual(deriveDossierViewModel(s));
    const vm = deriveDossierViewModel(s);
    expect(vm.foodBalance.display).toBe('Surplus +20');
    expect(vm.exportPosture.status).toBe('limited');
    expect(vm.viability).toBeTruthy();
  });
});

describe('deriveMagicPosture (Wave 7 — MagicProfile surfaced)', () => {
  const magicTown = {
    config: { magicLevel: 'medium' },
    powerStructure: { factions: [] },
    institutions: [],
  };
  const deadMagicTown = {
    config: { magicExists: false, magicLevel: 'pervasive' },
    institutions: [{ name: "Wizard's Tower" }],
    powerStructure: { factions: [{ faction: 'Arcane Conclave', power: 70 }] },
  };

  it('renders the Tier 4.8 bands for a magic world', () => {
    const m = deriveMagicPosture(magicTown);
    expect(m.available).toBe(true);
    expect(m.magicExists).toBe(true);
    expect(m.availability).toBe('moderate');
    expect(m.legality).toBe('regulated');
    expect(m.cost).toBe('costly');
    expect(m.risk).toBeTruthy();
    // RE-AIMED 2026-12-25 (the owner: "it is not for us to decide magic in the world at large just for the settlement"): the headline
    // word was the world's level; a settlement with magic has no line of its own, its facets speak for it.
    expect(m.display).toBeNull();
  });

  it('emits the four role lines', () => {
    const m = deriveMagicPosture(magicTown);
    expect(m.roleLines).toHaveLength(4);
    expect(m.roleLines[0]).toMatch(/^Economy: /);
    expect(m.roleLines).toContain(`Defence: ${m.roles.military}`);
  });

  it('keeps the honest absent shape for a dead-magic world', () => {
    const m = deriveMagicPosture(deadMagicTown);
    expect(m.magicExists).toBe(false);
    expect(m.availability).toBe('absent');
    expect(m.cost).toBe('absent');
    expect(m.risk).toBe('absent');
    expect(m.display).toBe('There is no magic here.');
    expect(m.roles).toEqual({
      economic: 'absent', military: 'absent', medical: 'absent', infrastructure: 'absent',
    });
  });

  it('falls back cleanly for a nullish settlement', () => {
    const m = deriveMagicPosture(null);
    expect(m.available).toBe(false);
    expect(m.display).toBe('Not assessed');
  });

  it('is wired into the canonical view model', () => {
    const vm = deriveDossierViewModel(magicTown);
    expect(vm.magic).toEqual(deriveMagicPosture(magicTown));
  });

  it('every new field survives the public-safe projection (denylist check)', () => {
    for (const town of [magicTown, deadMagicTown]) {
      const m = deriveMagicPosture(town);
      expect(sanitizePublicValue({ magic: m })).toEqual({ magic: m });
      const keys = (obj) => Object.entries(obj).flatMap(([k, v]) =>
        v && typeof v === 'object' ? [k, ...keys(v)] : [k]);
      for (const key of keys(m)) {
        expect(PRIVATE_KEY_RE.test(key), `field name "${key}" trips the publicSafe denylist`).toBe(false);
      }
    }
  });
});

describe('deriveViability (§1f)', () => {
  it('downgrades "self-sufficient" to strained when there is a food deficit', () => {
    const r = deriveViability({ economicViability: {
      viable: true,
      summary: '✓ VIABLE: Settlement is economically self-sufficient and historically plausible.',
      metrics: { foodBalance: { deficit: 1215, dailyProduction: 13065, dailyNeed: 14280 } },
    } });
    expect(r.verdict).toBe('strained');
    expect(r.summary).toMatch(/STRAINED/);
  });

  it('reports critical dependencies when deps exist and food is fine', () => {
    const r = deriveViability({ economicViability: {
      viable: true, dependencies: [{}, {}],
      metrics: { foodBalance: { deficit: 0, surplus: 100, dailyProduction: 200, dailyNeed: 100 } },
    } });
    expect(r.verdict).toBe('dependent');
  });

  it('keeps self-sufficient only when there is no deficit and no dependencies', () => {
    const r = deriveViability({ economicViability: {
      viable: true, dependencies: [],
      metrics: { foodBalance: { deficit: 0, surplus: 100, dailyProduction: 200, dailyNeed: 100 } },
    } });
    expect(r.verdict).toBe('self_sufficient');
  });

  it('keeps a not-viable verdict', () => {
    const r = deriveViability({ economicViability: { viable: false, summary: '✗ NOT VIABLE: 2 critical issues prevent settlement survival.' } });
    expect(r.verdict).toBe('not_viable');
    expect(r.viable).toBe(false);
  });
});

describe('deriveViability — isolated import-channel wording matrix', () => {
  // Isolated settlement with a residual deficit; the foodBalance fields vary
  // per case. 'magical provision' must be gated on magicFoodOffset > 0 — an
  // isolated village in a magicExists:false world covered by minor caravan
  // routes must NOT be described as magically fed.
  // UPKEEP-12 (#216): magic is credited only where the RECORD's food home holds a magic supply as well (the food
  // generator's `magicOffset`, the producer's own field); a viability offset alone (a divine provision the food record
  // never counted) names no magic. The magic-fed cases carry the record's supply, as a born magic-fed town does.
  const isolated = (fb, supply = (fb.magicFoodOffset || 0) > 0 ? fb.magicFoodOffset : 0) => ({
    economicViability: {
      viable: true,
      metrics: { foodBalance: { deficit: 500, dailyProduction: 1000, dailyNeed: 1500, ...fb } },
    },
    economicState: { foodSecurity: { magicOffset: supply } },
    config: { tradeRouteAccess: 'isolated' },
  });

  it('covered + channel + magic offset names the channel AND the magic', () => {
    const r = deriveViability(isolated({ importCoverage: 300, importChannel: 'teleportation circle', magicFoodOffset: 200 }));
    expect(r.verdict).toBe('strained');
    // #36 (W2 DEF, 2026-11-07): the verdict reads in plain words, from seeded variants; the FACTS held
    // here are unchanged — the channel is named, magic is credited, the stores are named.
    expect(r.summary).toMatch(/through the teleportation circle/);
    expect(r.summary).toMatch(/magic/);
    expect(r.summary).toMatch(/stores/);
  });

  it('covered + channel WITHOUT magic offset never claims magical provision', () => {
    const r = deriveViability(isolated({ importCoverage: 60, importChannel: 'minor routes and sanctioned caravans' }));
    expect(r.summary).toMatch(/by caravan/);
    expect(r.summary).toMatch(/stores/);
    expect(r.summary).not.toMatch(/magic/); // anchored: the channel and the stores are named on the lines above
  });

  it('legacy covered + no channel reads as generic trade imports, not "no import channel"', () => {
    // Pre-wave saves carry importCoverage without importChannel — the imports
    // are real (EconomicsTab shows 'Trade covers N% of gap'), so the clause
    // must not deny them.
    const r = deriveViability(isolated({ importCoverage: 120 }));
    expect(r.summary).toMatch(/comes in from outside/);
    // anchored: the summary names the import on the line above, so it does not deny it here
    expect(r.summary).not.toMatch(/nothing from outside makes up|Nothing reliable reaches/);
    expect(r.summary).not.toMatch(/magic/); // anchored: same summary
  });

  it('genuinely uncovered keeps the no-import-channel clause', () => {
    const r = deriveViability(isolated({}));
    expect(r.summary).toMatch(/nothing from outside makes up the difference|Nothing reliable reaches/);
    expect(r.summary).toMatch(/stores|in store/);
    expect(r.summary).not.toMatch(/magic/); // anchored: the denial and the stores are named above
  });

  it('uncovered but magic-fed credits magical provision alongside local production', () => {
    // Isolated hamlets can have importCoverage 0 with a druidic offset —
    // magic supplements local production without any import channel.
    const r = deriveViability(isolated({ magicFoodOffset: 200 }));
    expect(r.summary).toMatch(/nothing from outside makes up the difference|Nothing reliable reaches/);
    expect(r.summary).toMatch(/magic/);
    // the bar's #216 (bar0-hamlet-calm-rand-1): a viability offset the food record does not hold ("Reliance on magic:
    // None") names no magic
    const unheld = deriveViability(isolated({ magicFoodOffset: 1 }, 0));
    expect(unheld.summary).toMatch(/nothing from outside makes up the difference|Nothing reliable reaches/);
    expect(unheld.summary).not.toMatch(/magic/); // anchored: the denial is named on the line above
  });
});

describe('deriveBlockadeRelief (Wave 8 — blockadeBypass gains its reader)', () => {
  // The stockpile bookkeeping advanceFoodStockpile writes each pulse; this
  // derivation is the dossier read that says WHY the siege did or didn't bite.
  const withStockpile = (stockpile) => ({
    economicState: { foodSecurity: { deficitPct: 0, storageMonths: 4, stockpile } },
  });

  it('a teleport bypass explains why the siege is not biting — capped at the channel, not a free pass', () => {
    const b = deriveBlockadeRelief(withStockpile({ blockaded: true, blockadeBypass: 'teleport' }));
    expect(b).toEqual({
      available: true, blockaded: true, bypass: 'teleport',
      // The throughput caveat is load-bearing: the bypass carries at most the
      // circle's FOOD_IMPORT_RATES share — a port city still starves on the
      // overflow, and the prose must not promise otherwise.
      display: "Supplies arrive by teleportation circle despite the siege: up to the circle's throughput.",
    });
  });

  // re-aimed (JOIN CURES 4, 2026-12-14): the airships' run takes "hampered" by the owner's word (E-130 point 3; the look's
  // W3, 46e6a99cad: "impaired" gives way, and outside the supply sense the word is "hampered"); the case is the same
  it('an airship bypass reads as hampered relief, not a free pass', () => {
    const b = deriveBlockadeRelief(withStockpile({ blockaded: true, blockadeBypass: 'airship' }));
    expect(b.bypass).toBe('airship');
    expect(b.display).toMatch(/Airships run the blockade/);
    expect(b.display).toMatch(/hampered/);
  });

  it('no channel: the display says the blockade is biting', () => {
    const b = deriveBlockadeRelief(withStockpile({ blockaded: true, blockadeBypass: null }));
    expect(b.blockaded).toBe(true);
    expect(b.bypass).toBeNull();
    expect(b.display).toMatch(/blockade is biting/);
    expect(b.display).toMatch(/import share of need goes unmet/);
  });

  it('no active blockade: the record is available but says nothing', () => {
    const b = deriveBlockadeRelief(withStockpile({ blockaded: false, blockadeBypass: null }));
    expect(b).toEqual({ available: true, blockaded: false, bypass: null, display: null });
  });

  it('settlements the pulse never touched degrade gracefully (no stockpile record)', () => {
    expect(deriveBlockadeRelief({ economicState: { foodSecurity: {} } }))
      .toEqual({ available: false, blockaded: false, bypass: null, display: null });
    expect(deriveBlockadeRelief(null))
      .toEqual({ available: false, blockaded: false, bypass: null, display: null });
  });

  it('is wired into the canonical view model', () => {
    const s = withStockpile({ blockaded: true, blockadeBypass: 'teleport' });
    const vm = deriveDossierViewModel(s);
    expect(vm.blockade).toEqual(deriveBlockadeRelief(s));
  });

  it('every field survives the public-safe projection (denylist check)', () => {
    const b = deriveBlockadeRelief(withStockpile({ blockaded: true, blockadeBypass: 'teleport' }));
    expect(sanitizePublicValue({ blockade: b })).toEqual({ blockade: b });
    for (const key of Object.keys(b)) {
      expect(PRIVATE_KEY_RE.test(key), `field name "${key}" trips the publicSafe denylist`).toBe(false);
    }
  });
});

describe('deriveGranaryOutlook (SEASONS-A — the seasonal food read)', () => {
  const seasonal = (patch = {}, fsPatch = {}) => ({
    economicState: {
      foodSecurity: {
        deficitPct: 5,
        storageMonths: 1.3,
        ...fsPatch,
        stockpile: {
          capacityMonths: 5,
          reliefPct: 0,
          season: 'winter',
          seasonWeek: 44,
          seasonalSwingPct: -19.4,
          seasonalEvent: null,
          ...patch,
        },
      },
    },
  });

  it('is unavailable without a seasonal record (flag-off / never-pulsed ⇒ silent)', () => {
    expect(deriveGranaryOutlook(null).available).toBe(false);
    expect(deriveGranaryOutlook({ economicState: { foodSecurity: {} } }).available).toBe(false);
    // a flag-off pulse record (no season field) stays unavailable
    expect(deriveGranaryOutlook({
      economicState: { foodSecurity: { stockpile: { capacityMonths: 5, blockaded: false } } },
    }).available).toBe(false);
  });

  it('reads the season + a level-vs-capacity band, DM-speakable', () => {
    const o = deriveGranaryOutlook(seasonal());
    expect(o.available).toBe(true);
    expect(o.season).toBe('winter');
    expect(o.band).toBe('thin'); // 1.3 of 5 months
    expect(o.display).toContain('Winter');
    expect(o.display).toContain('thin');
  });

  it('projects "stores will last until ~X" from the CURRENT drawdown rate', () => {
    // reliefPct 20 ⇒ a week costs (20/100)×(3/13) ≈ 0.046 months ⇒ ~28 weeks
    // from week 44 ⇒ week ~72 ⇒ ~week 20 of next year ⇒ summer.
    const o = deriveGranaryOutlook(seasonal({ reliefPct: 20 }));
    expect(o.lastsUntil).toMatch(/^~(early|mid|late) (spring|summer)$/);
    // a granary already at zero while releasing reads as spent
    const spent = deriveGranaryOutlook(seasonal({ reliefPct: 20 }, { storageMonths: 0 }));
    expect(spent.lastsUntil).toBe('already spent');
    // no drawdown ⇒ no projection
    expect(deriveGranaryOutlook(seasonal()).lastsUntil).toBe(null);
  });

  it('names the seeded year character (hard winter / drought / bountiful)', () => {
    expect(deriveGranaryOutlook(seasonal({ seasonalEvent: 'hard_winter' })).yearEvent)
      .toBe('A hard winter grips the year.');
    expect(deriveGranaryOutlook(seasonal({ seasonalEvent: 'drought' })).display)
      .toContain('Drought struck the harvest.');
    expect(deriveGranaryOutlook(seasonal()).yearEvent).toBe(null);
  });

  it('every field survives the public-safe projection (denylist check)', () => {
    const o = deriveGranaryOutlook(seasonal({ seasonalEvent: 'bountiful' }));
    expect(sanitizePublicValue({ granary: o })).toEqual({ granary: o });
    for (const key of Object.keys(o)) {
      expect(PRIVATE_KEY_RE.test(key), `field name "${key}" trips the publicSafe denylist`).toBe(false);
    }
  });
});

describe('deriveTreasuryGlance (W-COIN-2 / A1.21 — the coin chip)', () => {
  const vault = (coin, extra = {}) => ({
    tier: 'town',
    institutions: [],
    economicState: { treasury: { coin, openedTick: 1, lastTick: 1 } },
    ...extra,
  });

  it('is unavailable on every world whose ledger was never opened', () => {
    // The dormancy guarantee AT THE VIEW PLANE: a dark campaign renders no tile at all,
    // so the glance row is byte-identical with the flag absent.
    for (const dark of [null, undefined, {}, { economicState: {} }, { economicState: { treasury: {} } }]) {
      expect(deriveTreasuryGlance(dark).available).toBe(false);
      expect(deriveTreasuryGlance(dark).band).toBe(null);
    }
    // …and a malformed record reads as ABSENT rather than as an empty vault, so a corrupt
    // import can never be handed a fabricated band.
    expect(deriveTreasuryGlance(vault('lots')).available).toBe(false);
  });

  it('bands an open ledger through the ONE derivation, and never prints a figure', () => {
    const open = deriveTreasuryGlance(vault(0));
    expect(open.available).toBe(true);
    expect(open.band).toBe('empty');
    // ⛔ §776: the chip carries a WORD. The value handed to the tile is a band member and
    // never a number, in any branch.
    for (const coin of [0, 1, 300, 900, 2000, 2400, 99999]) {
      const glance = deriveTreasuryGlance(vault(coin));
      expect(TREASURY_BANDS).toContain(glance.band);
      expect(String(glance.band)).not.toMatch(/\d/); // anchored: the assertion directly above proves the band is a live member of the closed vocabulary, so a derivation that returned nothing reds there rather than passing here.
      expect(glance.color).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it('agrees with the engine\'s own band reading, by identity — never a second table', () => {
    // §711.6: the chip and the coin news beats are two consumers of one fraction. They
    // must not merely agree today; they must be the SAME reading.
    for (const coin of [0, 120, 700, 1500, 2400]) {
      expect(deriveTreasuryGlance(vault(coin)).band).toBe(treasuryBandOf(vault(coin)));
    }
    // The arm is not vacuous: the coins above really do span more than one band.
    expect(new Set([0, 120, 700, 1500, 2400].map((c) => treasuryBandOf(vault(c)))).size).toBeGreaterThan(2);
  });
});
