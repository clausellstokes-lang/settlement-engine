/**
 * THE CURLY MARK (NEW WORDS 6, rows 468, 471 and 534): a settlement's own words are printed with the site's curly apostrophe on
 * every page of it; the stored words stay as they are, and a name with an apostrophe is still found in a text.
 */
import { describe, it, expect, beforeAll, vi } from 'vitest';
vi.unmock('../../src/domain/display/townPrinted.js'); // this file reads the real helper
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { curly, withStop } from '../../src/domain/display/townText.js';
import { variantByVid } from '../helpers/drawnProse.js';
import { townPrinted, keepAsTyped } from '../../src/domain/display/townPrinted.js';
import { townVoiceBritish } from '../../src/domain/display/townVoiceBritish.js';
import { TOWN_VOICE_PHRASES, TOWN_VOICE_WORDS } from '../../src/domain/display/townVoiceBritish.data.js';
import { curlyMarks } from '../../src/domain/display/curlyMarks.js';
import { Surface } from '../../src/components/organic/Manuscript.jsx';
import { curlyNode } from '../../src/components/organic/curlyNode.js';
import { OverviewTab } from '../../src/components/new/tabs/OverviewTab.jsx';
import SubstrateTab from '../../src/components/new/tabs/SubstrateTab.jsx';
import PlotHooksTab from '../../src/components/new/tabs/PlotHooksTab.jsx';
import { InstitutionsTab } from '../../src/components/new/tabs/InstitutionsTab.jsx';
import { ServicesTab } from '../../src/components/new/tabs/ServicesTab.jsx';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { PowerTab } from '../../src/components/new/tabs/PowerTab.jsx';
import { ResourcesTab } from '../../src/components/new/tabs/ResourcesTab.jsx';
import { EconomicsTab } from '../../src/components/new/tabs/EconomicsTab.jsx';
import { DefenseTab } from '../../src/components/new/tabs/DefenseTab.jsx';
import { NPCsTab } from '../../src/components/new/tabs/NPCsTab.jsx';
import { RelationshipsTab } from '../../src/components/new/tabs/RelationshipsTab.jsx';
import DailyLifeTab from '../../src/components/new/tabs/DailyLifeTab.jsx';
import TraditionsTab from '../../src/components/new/tabs/TraditionsTab.jsx';

/** @type {any[]} */ let towns = [];
beforeAll(() => {
  towns = ['village', 'city'].map((settType, i) => generateSettlementPipeline(/** @type {any} */ ({ settType }), null, { seed: `curly-${i}` }));
}, 60000);

/** The words a page prints, its tags taken off and the page's own escapes read back. */
const wordsOf = (/** @type {any} */ el) => renderToStaticMarkup(el).replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, '\n')
  .replace(/&#x27;|&#39;|&apos;/g, "'").split('\n').filter((l) => l.trim());

const TABS = { PowerTab, OverviewTab, SubstrateTab, PlotHooksTab, InstitutionsTab, ServicesTab, HistoryTab, ResourcesTab, EconomicsTab, DefenseTab,
  NPCsTab, RelationshipsTab, DailyLifeTab, TraditionsTab };

describe('THE CURLY MARK', () => {
  it('turns an apostrophe, a plural owner and a pair of single marks', () => {
    expect(curly("the thieves' guild and the town's walls")).toBe('the thieves\u2019 guild and the town\u2019s walls');
    expect(curly("A series of 'accidents' targeting newcomers")).toBe('A series of \u2018accidents\u2019 targeting newcomers');
    expect(curly("'Tis said")).toBe('\u2019Tis said');
    // a name printed as a link stands in a piece of its own, and the "'s" begins the next one (the owner, 2026-12-23)
    expect(curly("'s brother")).toBe('\u2019s brother');
    expect(renderToStaticMarkup(curlyNode(<p><a href="#npc">{'Freyd\u00eds'}</a>{"'s 'friends'"}</p>))).toContain('Freyd\u00eds</a>\u2019s \u2018friends\u2019');
    expect(curlyMarks("'s \"brother\"")).toBe('\u2019s \u201cbrother\u201d');
  });
  it('a sentence gets its stop and no text gets two', () => {
    expect(withStop('The road is shut')).toBe('The road is shut.');
    expect(withStop('Who shut it?')).toBe('Who shut it?');
    expect(withStop('It is \u201cshut.\u201d')).toBe('It is \u201cshut.\u201d');
  });
  it('the walk leaves a field\u2019s own words and hands back the same node where nothing turns', () => {
    const plain = <p>No mark</p>;
    expect(curlyNode(plain)).toBe(plain);
    expect(renderToStaticMarkup(curlyNode(<div><option>{"the thieves' guild"}</option></div>))).toContain('thieves&#x27;');
  });
  it('a page whose own section turns keeps its sections as its own: no list without keys (the sheet\u2019s root)', () => {
    const said = vi.spyOn(console, 'error').mockImplementation(() => {});
    const drawn = renderToStaticMarkup(<Surface className="lk-page"><p>{"the town's walls"}</p><p>No mark</p></Surface>);
    const lines = said.mock.calls.map((c) => String(c[0]));
    said.mockRestore();
    expect(drawn).toContain('<p>the town\u2019s walls</p><p>No mark</p>');
    expect(lines).toEqual([]);
  });
  it('the settlement\u2019s own phrases take the one spelling where they are printed; a maker\u2019s words do not', () => {
    // rows 472 and 480, each in its own words; the size a line speaks may be any
    expect(townPrinted('merchants recognising economic potential before anyone else did')).toBe('merchants who saw before anyone else that there was money to be made here');
    const banked = variantByVid({ leaf: 'general', blockId: 'DS-GEN-17', poolKey: 'GARRISONED', vid: 2, slots: { settlement: 'Oakham' } });
    // the pool holds the one spelling itself since 2026-12-23 (R127); a line stored before is printed the same
    expect(banked).toContain('its defence');
    expect(townPrinted(banked.replace('its defence', 'its defense'))).toBe(banked);
    expect(townPrinted('Harbor Master')).toBe('Harbour Master');
    const mine = 'My color of honor, a harbor I organised myself';
    expect(townPrinted(mine)).toBe(mine);
  });
  it('what the maker typed is printed as typed, marks and all, wherever a sentence holds it', () => {
    keepAsTyped({ config: { customName: "Rook's Rest" }, institutions: [{ name: "Hob's harbor", source: 'custom', desc: "It's Hob's." }, { name: "Carriers' guild" }],
      npcs: [{ id: 'npc_added_1', name: "Tess o' the Mill" }, { id: 'n2', name: "Sean O'Brien", _userEdits: { goal: { value: "I'd leave" } } }] });
    try {
      expect(townPrinted("Tess o' the Mill keeps the town's books at Hob's harbor in Rook's Rest.")).toBe("Tess o' the Mill keeps the town\u2019s books at Hob's harbor in Rook's Rest.");
      expect(townPrinted("It's Hob's.")).toBe("It's Hob's.");
      expect(townPrinted("I'd leave")).toBe("I'd leave");
      expect(townPrinted("Sean O'Brien of the Carriers' guild")).toBe('Sean O\u2019Brien of the Carriers\u2019 guild');
    } finally { keepAsTyped(null); }
    expect(townPrinted("Hob's")).toBe('Hob\u2019s');
  });
  it('the Bardic college\u2019s line', () => expect(townPrinted('Formal musical education. Amphitheater, dormitories.')).toBe('Formal musical education. Amphitheatre, dormitories.'));
  it('every phrase of the table turns its one word, and nothing round it', () => {
    let turned = 0;
    for (const phrase of TOWN_VOICE_PHRASES) {
      const is = phrase.replace('*', ''); const word = /\*(any more|per cent|[a-z]+)/.exec(phrase)[1];
      const was = Object.entries(TOWN_VOICE_WORDS).find(([, b]) => b === word)[0];
      expect(townVoiceBritish(phrase.replace(`*${word}`, was)), phrase).toBe(is); turned += 1;
    }
    expect(turned).toBeGreaterThan(300);
  });
  for (const [name, Tab] of Object.entries(TABS)) {
    it(`${name} prints no typewriter's mark`, () => {
      const T = /** @type {any} */ (Tab);
      let printed = 0;
      for (const settlement of towns) {
        const lines = wordsOf(<T settlement={settlement} npcs={settlement.npcs} powerStructure={settlement.powerStructure} />);
        printed += lines.length;
        expect(lines.filter((l) => l.includes("'"))).toEqual([]);
      }
      expect(printed).toBeGreaterThan(5);
    });
  }
});
