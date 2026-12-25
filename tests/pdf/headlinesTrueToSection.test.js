/**
 * tests/pdf/headlinesTrueToSection.test.js — A CHAPTER'S HEAD STATES ONLY WHAT ITS OWN SECTION'S READER BEARS OUT (the
 * fifteenth chair's acceptance read, units AR-11, AR-12, AR-19, AR-20, AR-23; 2026-12-04). Where the body's reader is in
 * hand where the head is built, the head reads it; where it is not, the clause is withheld (absence contradicts nothing).
 *
 * @enforced-by npx vitest run tests/pdf/headlinesTrueToSection.test.js
 */
import { describe, expect, it } from 'vitest';
import { overviewHeadline } from '../../src/pdf/lib/headlines.js';

// ── AR-11: "no crisis on its hands this season" ─────────────────────────────────────────────────────────────────────
// The Overview head is built from the overview slice and the identity alone (Overview.jsx :: overviewHeadline(o, id)).
// Neither carries the Plot Hooks chapter's list (vm.hooks) nor Tonight's "What is urgent" line (composeTonightSheet over the
// record's pressure sentence; o.pressureSentence is the AI edition's only), so the calm clause cannot be read against
// either: it is WITHHELD in every town. The crisis lead (a stress in force) is untouched.
describe('AR-11: the calm clause is withheld (hooks and Tonight are not in the head\'s hand)', () => {
  it('Kashikund (ACCEPT A w2-hamlet-2): the label and the place, no claim of calm', () => {
    const h = overviewHeadline({ prosperity: 'Poor', stress: [] }, { name: 'Kashikund', tier: 'Hamlet', population: 93 });
    expect(h).toBe('Poor. Kashikund, a hamlet of 93.');
  });
  it('no town of any shape prints the calm clause; the viability tail stays', () => {
    for (const [o, id] of /** @type {Array<[any, any]>} */ ([
      [{ prosperity: 'Comfortable', stress: [] }, { name: 'Amarpeth', tier: 'Town', population: 1059 }],
      [{ prosperity: null, stress: [] }, { name: 'Lundey', tier: 'Hamlet', population: 78 }],
      [{ prosperity: 'Poor', stress: [] }, { tier: 'Village', population: 300 }],
      [{ prosperity: 'Poor', stress: [], viability: false }, { name: 'Humen', tier: 'Village', population: 300 }],
      [{ prosperity: 'Poor', stress: [] }, {}],
    ])) {
      const h = String(overviewHeadline(o, id));
      expect(h).not.toMatch(/crisis/i); // anchored: the exact forms are asserted below and above
    }
    expect(overviewHeadline({ prosperity: 'Comfortable', stress: [] }, { name: 'Amarpeth', tier: 'Town', population: 1059 })).toBe('Comfortable. Amarpeth, a town of 1,059.');
    expect(overviewHeadline({ prosperity: null, stress: [] }, { name: 'Lundey', tier: 'Hamlet', population: 78 })).toBe('Lundey, a hamlet of 78.');
    expect(overviewHeadline({ prosperity: 'Poor', stress: [] }, { tier: 'Village', population: 300 })).toBe('Poor. A village of 300.');
    expect(overviewHeadline({ prosperity: 'Poor', stress: [], viability: false }, { name: 'Humen', tier: 'Village', population: 300 }))
      .toBe('Poor. Humen, a village of 300. It may not survive as it stands.');
    expect(overviewHeadline({ prosperity: 'Poor', stress: [] }, {})).toBe('Poor.');
  });
  it('a crisis in force keeps its lead (the trouble as a thing seen)', () => {
    const h = overviewHeadline({ prosperity: 'Poor', stress: [{ label: 'Famine' }] }, { name: 'Kashikund', tier: 'Hamlet', population: 93 });
    expect(h).toMatch(/^Poor\. .*Kashikund, a hamlet of 93,.*famine.*\.$/);
  });
});

// ── AR-12: the economics head's claim about the top export ──────────────────────────────────────────────────────────
// No variant states a share of sales, income or living from the top export alone. The head names it in the cover's own
// words ("Top export: X"; the head's form "its top export is X"), with no quantity: the share the section prints is of
// INCOME SOURCES, a list the export is not keyed into, so no quantity word is read here.
import { economicsHeadline, ECONOMICS_HEADLINES } from '../../src/pdf/lib/headlines.js';

describe('AR-12: the top export named as the cover names it, no share', () => {
  it('Quirigtlan (ACCEPT A w2-hamlet-3): "its top export is healing waters", never "income rests on"', () => {
    const h = economicsHeadline({ prosperity: 'Prosperous', exportsShown: ['Healing waters (bottled)'], tradeStopped: false,
      incomeSources: [{ name: 'Harvest', percentage: 89 }, { name: 'Iron & Metalwork', percentage: 11 }], foodBalance: { surplus: 5 } });
    expect(h).toBe('Prosperous. Its top export is healing waters; it grows more food than it eats.');
  });
  it('every row of the table, on every good, states no share of sales, income or living', () => {
    for (const good of ['milled flour', 'hardwood beams', 'raw wool', 'sacred wood', 'salted fish', 'iron ore']) {
      for (const row of ECONOMICS_HEADLINES) {
        const said = row.say({ topExport: good });
        expect(said).toBe(`Its top export is ${good}`);
      }
      for (const prosperity of ['Poor', 'Moderate', 'Comfortable', 'Prosperous', 'Wealthy', 'Struggling']) {
        const h = String(economicsHeadline({ prosperity, exportsShown: [good] }));
        expect(h).toBe(`${prosperity}. Its top export is ${good}.`);
        expect(h).not.toMatch(/most of|mostly|rests on|living from|income/i); // anchored: h is asserted byte-equal one line above
      }
    }
  });
});

// ── AR-19: the viability head against its own verdict ───────────────────────────────────────────────────────────────
// The head takes its band from the reader that writes the verdict line under it (the slice's `summary`, deriveViability's,
// whose token the chapter strips: viabilityFilter.js). "It feeds itself and needs no outside trade" may print only where
// that reader says the town buys in nothing; the slice carries no such fact (the Outlook's `buysIn` reads the record), so
// in the self-sufficient band, and in any band the head's table lacks, the head is the verdict's own first clause.
import { viabilityHeadline } from '../../src/pdf/lib/headlines.js';

describe('AR-19: the viability head reads the band of the verdict printed under it', () => {
  const NOVOICHI = 'VIABLE: Novoichi gets through the year, buying in some of what its own land and trades do not provide.';
  it('Novoichi (ACCEPT A w1-town-1): no "needs no outside trade" over a verdict that buys in', () => {
    const h = viabilityHeadline({ viable: true, verdict: 'viable', summary: NOVOICHI, metrics: { foodBalance: {}, dependencyCount: 0 } });
    expect(h).toBe('Viable: Novoichi gets through the year.');
  });
  it('every self-sufficient verdict line: the head is its first clause, never the old line', () => {
    const lines = [
      ['Caercombe feeds itself and pays its own way.', 'Caercombe feeds itself and pays its own way'],
      ['Kell grows what it eats and makes what it needs, and owes no one for either.', 'Kell grows what it eats and makes what it needs'],
      ['Nothing Kell needs to get through the year has to come from outside.', 'Nothing Kell needs to get through the year has to come from outside'],
      ['Kell feeds itself and pays its way, and buys in some of what it cannot make for itself.', 'Kell feeds itself and pays its way'],
      ['What Kell eats it grows, and what it spends it earns; some of what it uses is bought in.', 'What Kell eats it grows'],
      ['Kell gets through the year on its own land and trades, and goes without what they do not provide.', 'Kell gets through the year on its own land and trades'],
    ];
    for (const [line, clause] of lines) {
      const h = viabilityHeadline({ viable: true, verdict: 'viable', summary: `VIABLE: ${line}`, metrics: {} });
      expect(h).toBe(`Viable: ${clause}.`);
    }
  });
  it('the strained and dependent bands keep their lines where the head\'s own figure stands; a band the table lacks prints its first clause', () => {
    expect(viabilityHeadline({ viable: true, summary: 'VIABLE BUT STRAINED: Kell grows less than it eats, and part of the difference arrives by road.',
      metrics: { foodBalance: { deficit: 4, importCoverage: 9, rawDeficit: 13, importChannel: 'road trade' } } }))
      .toBe('Viable, but it cannot feed itself: most of the food it lacks comes in by road trade.');
    expect(viabilityHeadline({ viable: true, summary: 'VIABLE WITH CRITICAL DEPENDENCIES: Kell can stand, but only while grain keeps arriving and the routes that bring it stay open.',
      metrics: { dependencyCount: 2 } })).toBe('Viable, as long as the goods it must buy in keep arriving.');
    // the verdict says dependent, the head's own count is absent: the verdict's first clause, never "feeds itself"
    expect(viabilityHeadline({ viable: true, summary: 'VIABLE WITH CRITICAL DEPENDENCIES: Kell can stand, but only while grain keeps arriving.', metrics: {} }))
      .toBe('Viable: Kell can stand.');
    expect(viabilityHeadline({ viable: true, summary: '△ VIABLE WITH PROVISIONING STRAIN: Kell eats into its stores each winter.', metrics: {} }))
      .toBe('Viable: Kell eats into its stores each winter.');
    // the head's own figures say another band than the verdict printed under it: the verdict's band wins
    expect(viabilityHeadline({ viable: true, summary: 'VIABLE: Kell feeds itself and pays its own way.', metrics: { dependencyCount: 3, foodBalance: { deficit: 2, importCoverage: 2, rawDeficit: 2 } } }))
      .toBe('Viable: Kell feeds itself and pays its own way.');
    expect(viabilityHeadline({ viable: true, summary: 'VIABLE WITH CRITICAL DEPENDENCIES: Kell can stand, but only while grain keeps arriving.', metrics: { dependencyCount: 1, foodBalance: { deficit: 2, importCoverage: 2, rawDeficit: 2 } } }))
      .toBe('Viable, as long as the goods it must buy in keep arriving.');
    // no verdict line at all: nothing the head could claim beyond the band word
    expect(viabilityHeadline({ viable: true, metrics: {} })).toBe('Viable.');
    for (const v of [{ viable: true, summary: NOVOICHI, metrics: {} }, { viable: true, metrics: {} }, { viable: true, summary: 'VIABLE: Kell feeds itself and pays its own way.', metrics: { dependencyCount: 0 } }]) {
      expect(String(viabilityHeadline(v))).not.toMatch(/needs no outside trade/); // anchored: the exact forms are asserted above
    }
  });
});

// ── AR-20: potential printed as fact ───────────────────────────────────────────────────────────────────────────────
// "It sends out X" may print only for goods in the town's EXPORTS as chapter 07 reads them; the Resources head is handed
// the export POTENTIAL and the depleted grounds alone (ResourcesProduction.jsx), so the goods it names are named in the
// section's own label words ("Export potential"), read from the list the section prints under that label.
import { resourcesHeadline } from '../../src/pdf/lib/headlines.js';

describe('AR-20: the Resources head names export potential as potential', () => {
  it('Novoichi (ACCEPT A w1-town-1): "Export potential: pig iron and iron bars", never "It sends out"', () => {
    expect(resourcesHeadline({ exportPotential: [{ product: 'pig iron, iron bars', value: 'medium' }], nearbyDepleted: [] }))
      .toBe('Export potential: pig iron and iron bars.');
  });
  it('Uaxachuitz (ACCEPT B W3-3): the goods and the depleted grounds, in the section\'s words', () => {
    expect(resourcesHeadline({ exportPotential: [{ product: 'bread, animal feed' }], nearbyDepleted: ['ancient_grove', 'marshlands', 'precious_metals'] }))
      .toBe('Export potential: bread and animal feed. Three nearby resources are depleted: ancient grove, marshlands and precious metal veins.'); // RE-AIMED 2026-12-25: precious metals -> precious metal veins, the ground's one name on every page
  });
  it('no shape of input prints "It sends out"; a list the head is not handed names nothing', () => {
    for (const r of [{ exportPotential: [{ product: 'bread, beer, animal feed' }], nearbyDepleted: ['stone_quarry'] },
      { exportPotential: ['salt'] }, { primaryExports: ['grain'] }]) {
      expect(String(resourcesHeadline(/** @type {any} */ (r)))).not.toMatch(/sends out/); // anchored: the exact forms are asserted above and below
    }
    expect(resourcesHeadline(/** @type {any} */ ({ primaryExports: ['grain'] }))).toBe(null);
  });
});

// ── AR-23: "It leans on magic to hold." ────────────────────────────────────────────────────────────────────────────
// `def.magicDependency` is the TOWN's dependency on magic (its healing, its food), not its defence's. The clause prints only
// where the chapter's own Arcane Support row (deriveSupportingCapabilities, in the slice the head is handed) says Present.
import { defenseHeadline } from '../../src/pdf/lib/headlines.js';

describe('AR-23: the magic clause reads the chapter\'s Arcane Support row', () => {
  const base = { readiness: { label: 'Lightly Defended' }, scoreAvg: 30,
    institutions: { walls: [{ name: 'Town walls' }], garrison: [], watch: [{ name: 'Town watch' }], militia: [], mercenary: [], charter: [] } };
  const row = (status) => ({ label: 'Arcane Support', status, color: '#000', score: null, note: '' });
  it('Palaiopetra (ACCEPT A w1-town-5): Arcane Support None, no clause', () => {
    expect(defenseHeadline({ ...base, magicDependency: true, supportingCapabilities: [row('None')] }))
      .toBe('Lightly defended: town walls, held by the town watch.');
  });
  it('a practitioner standing with the defence keeps the clause; no row (magic does not work) keeps none', () => {
    expect(defenseHeadline({ ...base, magicDependency: true, supportingCapabilities: [row('Present')] }))
      .toBe('Lightly defended: town walls, held by the town watch. It leans on magic to hold.');
    expect(defenseHeadline({ ...base, magicDependency: true, supportingCapabilities: [] }))
      .toBe('Lightly defended: town walls, held by the town watch.');
    expect(defenseHeadline({ ...base, magicDependency: true }))
      .toBe('Lightly defended: town walls, held by the town watch.');
    expect(defenseHeadline({ ...base, magicDependency: false, supportingCapabilities: [row('Present')] }))
      .toBe('Lightly defended: town walls, held by the town watch.');
  });
});

// ── AR-21a: the food share words band the per cent the FOOD SECURITY row prints ────────────────────────────────────
describe('AR-21a: the economics food words read the printed per cent', () => {
  it('Wadifort (hl-1204-city-arabic-4): a printed 90% is "nearly all", never "most"', () => {
    const fb = { deficit: 4, importCoverage: 8.96, rawDeficit: 10, coveragePct: 90 };
    expect(economicsHeadline({ prosperity: 'Comfortable', exportsShown: ['mineral salts'], foodBalance: fb }))
      .toBe('Comfortable. Its top export is mineral salts; it grows less food than it eats, and imports make up nearly all of the gap.');
    // no printed figure handed: the row's own rounding
    expect(economicsHeadline({ prosperity: 'Comfortable', foodBalance: { deficit: 4, importCoverage: 8.96, rawDeficit: 10 } }))
      .toBe('Comfortable. It grows less food than it eats, and imports make up nearly all of the gap.');
  });
});

// ── AR-21b: "the F is all that stands guard" only where one force prints ───────────────────────────────────────────
describe('AR-21b: the only-force clause reads the chapter\'s printed forces', () => {
  const inst = { walls: [], garrison: [{ name: 'Barracks' }], watch: [{ name: 'Town watch' }], militia: [], mercenary: [], charter: [] };
  it('Silberthal (hl-1204-town-germanic-13): barracks, town watch and a charter hall print: the clause is withheld', () => {
    expect(defenseHeadline({ readiness: { label: 'Well-Defended' }, institutions: inst,
      armedForces: { fortifications: [], standing: [{ name: 'Barracks' }, { name: 'Town watch' }], contracted: [], charter: [{ name: "Adventurers' charter hall" }], arcane: [] } }))
      .toBe('Well-defended: no walls.');
  });
  it('one force printed keeps the clause; no forces handed withholds it', () => {
    expect(defenseHeadline({ readiness: { label: 'Lightly Defended' }, institutions: { ...inst, garrison: [] },
      armedForces: { fortifications: [], standing: [{ name: 'Town watch' }], contracted: [], charter: [], arcane: [] } }))
      .toBe('Lightly defended: no walls; the town watch is all that stands guard.');
    expect(defenseHeadline({ readiness: { label: 'Lightly Defended' }, institutions: { ...inst, garrison: [] } }))
      .toBe('Lightly defended: no walls.');
  });
});

// ── AR-21c: no trade routes depended on in an isolated town ─────────────────────────────────────────────────────────
describe('AR-21c: the dependent line never over an isolated town', () => {
  it('Skaldhammer (hl-1204-village-norse-12): the verdict\'s first clause', () => {
    expect(viabilityHeadline({ viable: true, summary: 'VIABLE WITH CRITICAL DEPENDENCIES: Skaldhammer can stand, but only while the goods it buys in keep arriving and the routes that bring them stay open.',
      metrics: { dependencyCount: 1, tradeAccess: 'isolated' } })).toBe('Viable: Skaldhammer can stand.');
    expect(viabilityHeadline({ viable: true, summary: 'VIABLE WITH CRITICAL DEPENDENCIES: Kell can stand, but only while grain keeps arriving.',
      metrics: { dependencyCount: 2, tradeAccess: 'road' } })).toBe('Viable, as long as the goods it must buy in keep arriving.');
  });
});

// ── AR-21d: "and no organized force" on the chapter's own no-force condition ───────────────────────────────────────
describe('AR-21d: the no-force clause only where no ARMED FORCES group prints', () => {
  const none = { walls: [], garrison: [], watch: [], militia: [], mercenary: [], charter: [] };
  const empty = { fortifications: [], standing: [], contracted: [], charter: [], arcane: [] };
  it('Prabhagarh (hl-1204-village-south_asian-3): a hedge wizard under Arcane Defense: "no walls" alone', () => {
    expect(defenseHeadline({ readiness: { label: 'Vulnerable' }, institutions: none, armedForces: { ...empty, arcane: [{ name: 'Hedge wizard' }] } }))
      .toBe('Vulnerable: no walls.');
  });
  it('no group prints: the clause stands; no groups handed: withheld', () => {
    expect(defenseHeadline({ readiness: { label: 'Vulnerable' }, institutions: none, armedForces: empty })).toBe('Vulnerable: no walls and no organized force.');
    expect(defenseHeadline({ readiness: { label: 'Vulnerable' }, institutions: none })).toBe('Vulnerable: no walls.');
  });
});
