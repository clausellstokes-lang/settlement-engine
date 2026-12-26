/** THE PRINT, THE FOUNDRY MODULE AND THE EXPORT SAY WHAT THE POWER PAGE SAYS (the governments, ONE 9). @vitest-environment jsdom */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { powerHeadline } from '../../src/pdf/lib/headlines.js';
import { PowerStructure } from '../../src/pdf/sections/PowerStructure.jsx';
import { Cover } from '../../src/pdf/sections/Cover.jsx';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { buildWorldExport } from '../../src/lib/worldExport.js';
import { buildJournalDocuments } from '../../foundry-module/scripts/build-journals.js';
import { governmentHeadOf } from '../../src/domain/display/governmentHead.js';
import { blocsUnderTheirPowers } from '../../src/domain/seat/blocRows.js';
import { seatedTown } from '../helpers/seatedTown.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

function textOf(node, out = []) {
  if (node == null || typeof node === 'boolean') return out;
  if (typeof node === 'string' || typeof node === 'number') { out.push(String(node)); return out; }
  if (Array.isArray(node)) { for (const n of node) textOf(n, out); return out; }
  if (typeof node === 'object') {
    if (typeof node.type === 'function') return textOf(node.type(node.props), out);
    return textOf(node.props?.children, out);
  }
  return out;
}

let plain; let council; let queen;
beforeAll(() => {
  plain = generateSettlementPipeline({ settType: 'city', tradeRouteAccess: 'port', culture: 'germanic' }, null, { seed: 'government-in-print', customContent: {} });
  council = seatedTown(plain, { power: 'Merchants', kind: 'merchant', way: 'council', why: { seat: 'strongest', way: [] } });
  queen = seatedTown(plain, { power: 'Merchants', kind: 'merchant', way: 'crown', sex: 'female', why: { seat: 'strongest', way: [] } });
});

describe('the head of the Power page, in print', () => {
  test('the government, the power in the seat and the ruler, each its own line, and the line why', () => {
    const vm = buildViewModel({ settlement: queen });
    const said = textOf(<PowerStructure settlement={queen} vm={vm} />);
    const at = (label) => said[said.indexOf(`${label}:`) + 1]; // 2026-12-26: a row of the ledger, "Government:", then the value
    expect(said).toContain('Who runs this settlement');
    expect(at('Government')).toBe('Merchant Queen');
    const seat = vm.power.factions.find((f) => f.isGoverning);
    expect([at('The seat'), said[said.indexOf('The seat:') + 2]]).toEqual(['Merchants', ` (${seat.powerLabel.toLowerCase()})`]);
    expect(at('Public legitimacy')).toBe(`${vm.power.legitimacy.label[0]}${vm.power.legitimacy.label.slice(1).toLowerCase()}`);
    expect(at('Stability')).toBeTruthy();
    // 2026-12-26: as on the page the name alone is bold, the office a piece of its own behind it
    expect(at('Ruler')).toBeTruthy();
    expect(said[said.indexOf('Ruler:') + 2]).toBe(', Merchant Queen');
    // RE-AIMED 2026-12-25: "One family keeps the seat." was said after it with no reason; the Government row above says it, so it is gone, by 7772bd93b1
    expect(said).toContain('The Merchants rule because no other power here is as strong.');
    expectAbsentWithAnchor(said.join(''), 'One family keeps the seat', 'no other power here is as strong');
    const all = said.join('');
    expect(all).not.toMatch(/GOVERNING|GOVERNANCE|PUBLIC LEGITIMACY|STABILITY|POWER DISTRIBUTION|Governance fractured/); // anchored: the head's lines are asserted above
    const powers = vm.power.factions.filter((f) => !f.of);
    expect(all).toContain(`The powers (${powers.length})`);
    expect(all).toContain(`Merchants   Holds the seat · ${seat.power}% · ${seat.powerLabel}`);
    expect(all.split('Holds the seat ·')).toHaveLength(2);
  });
  test('the government is never a power: one row a power, and no card or segment bears its name', () => {
    const vm = buildViewModel({ settlement: council });
    expectAbsentWithAnchor(vm.power.factions.map((f) => f.name), 'Merchant Council', 'Merchants');
    expectAbsentWithAnchor(vm.power.distribution.map((f) => f.name), 'Merchant Council', 'Merchants');
    expect(new Set(vm.power.factions.map((f) => f.name)).size).toBe(vm.power.factions.length);
    expect(vm.power.factions.filter((f) => f.isGoverning).map((f) => f.name)).toEqual(['Merchants']);
  });
  test('the headline and the cover', () => {
    const vm = buildViewModel({ settlement: council });
    expect(powerHeadline(vm.power, vm.identity)).toMatch(/^The Merchants (?:rule|hold the seat)/);
    const weak = { head: vm.power.head, factions: [{ name: 'Elders', isGoverning: true, power: 40 }, { name: 'Religion', power: 10 }, { name: 'Artisans', power: 9 }, { name: 'Military', power: 8 }] };
    expect(powerHeadline(weak)).toBe('The Elders rule, with three other powers competing for influence.');
    expect(powerHeadline({ head: vm.power.head, factions: [{ name: 'Officials', isGoverning: true, power: 30 }, { name: 'Military', power: 29 }] })).toBe('The Officials rule, with the Military pressing close behind.');
    expect(powerHeadline({ head: vm.power.head, factions: [{ name: 'Elders', isGoverning: true, power: 30 }, { name: 'Religion', power: 39 }] })).toBe('The Elders hold the seat, but more weight lies with Religion.');
    expect(powerHeadline({ head: vm.power.head, factions: [{ name: 'Elders', isGoverning: true, power: 30 }] })).toBe('The Elders rule.');
    const cover = textOf(<Cover settlement={council} vm={vm} />).join(' | ');
    expect(cover).toContain('Governed by: | Merchant Council |  ·  | Merchants'); // 2026-12-26: a ruled field, its label with a colon
  });
  test('a record with no seat prints its government on one line, and no seat beside it', () => {
    expect(governmentHeadOf(plain)).toBeNull();
    const vm = buildViewModel({ settlement: plain });
    expect(vm.power.head).toBeNull();
    expect(textOf(<PowerStructure settlement={plain} vm={vm} />)).toContain('Government:');
    expect(textOf(<PowerStructure settlement={plain} vm={vm} />)).not.toContain('The seat:'); // anchored: the same chapter is asserted to print its government
  });
});

describe('the Foundry module and the export', () => {
  test("the module's power page", () => {
    const pages = JSON.stringify(buildJournalPages(buildViewModel({ settlement: council })));
    expect(pages).toContain('**Government:** Merchant Council');
    expect(pages).toContain('**The seat:** Merchants');
    expect(pages).toContain('**Ruler:** ');
    expect(pages).toContain('*(the seat)*');
  });
  test('the export carries the head of the record it serves, and the standalone module prints it', () => {
    for (const variant of ['dm', 'player']) {
      const file = buildWorldExport({ name: 'Realm', settlements: [{ id: 's1', name: council.name, settlement: council }] }, { variant });
      if (variant === 'dm') expect(file.settlements[0].government.government).toBe('Merchant Council');
      const docs = JSON.stringify(buildJournalDocuments(file));
      if (file.settlements[0].government) expect(docs).toContain('**Government:** ');
    }
    const old = buildWorldExport({ name: 'Realm', settlements: [{ id: 's1', name: plain.name, settlement: plain }] }, { variant: 'dm' });
    expect('government' in old.settlements[0]).toBe(false);
    expectAbsentWithAnchor(JSON.stringify(buildJournalDocuments(old)), '**Government:**', plain.name);
  });
});

test('each bloc stands under the power it leans on, and no row is lost', () => {
  const rows = [
    { faction: 'Merchants', category: 'economy', isGoverning: true }, { faction: 'The Peerage', of: 'noble' }, { faction: 'Artisans', category: 'economy' },
    { faction: 'The Undecided', of: 'government' }, { faction: 'The Ledger Houses', of: 'merchant' }, { faction: "Journeymen's League", of: 'craft' }, { faction: 'Nobility', category: 'noble' },
  ];
  expect(blocsUnderTheirPowers(rows, 'merchant').map((r) => r.faction)).toEqual([
    'Merchants', 'The Ledger Houses', 'Artisans', "Journeymen's League", 'Nobility', 'The Peerage', 'The Undecided',
  ]);
});
