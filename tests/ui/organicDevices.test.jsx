/**
 * tests/ui/organicDevices.test.jsx — THE DOSSIER'S DEVICES (components/organic/Devices.jsx, foundation F1, 2026-12-05):
 * one describe per device. Each pins the device's shape (the elements and classes organicDevices.css styles), that it
 * prints only the words it is given, and, where the owner has an open choice, that the choice is a PROP whose default
 * lives in design/organic/deviceChoices.js :: DEVICE_CHOICES (his answer flips one default, nothing forks).
 */
import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs'; import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';
import { resolve } from 'node:path';
import * as Devices from '../../src/components/organic/Devices.jsx';
import {
  SheetHead, SectionHead, GroupLabel, Entry, ClerksWord, FieldList, Account, Schedule, Roll, CommaLine, MarkKey,
  DeviceRule, IndexTabs, Rating, SituationRegister, Quotation, FeintField, Fold, Verb, Timeline, SectionFold,
} from '../../src/components/organic/Devices.jsx';
import {
  DEVICE_CHOICES, ACCENTS, MEASURES, HEAD_CASES, HEAD_ORDERS, TOTALS, TOTAL_WORD, TERRAIN_PLACES, sentenceCase, orderParticulars, accentOf,
  TRANSIT_FORMS, TRANSIT_KEYS,
} from '../../src/design/organic/deviceChoices.js';

const html = (el) => renderToStaticMarkup(el);
const text = (el) => html(el).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const CSS = readFileSync(resolve(process.cwd(), 'src/styles/organicDevices.css'), 'utf8');

describe('the owner’s choices: one place, the chair’s choices by default (2026-12-05, each vetoable by the owner)', () => {
  it('each default is one of its choice’s forms, and the defaults are the chair’s choices', () => {
    expect(DEVICE_CHOICES).toEqual({ accent: 'b', measure: 'rule', headCase: 'sentence', headOrder: 'today', terrainPlace: 'particulars', total: 'none', transitKey: 'dagger' });
    expect(TERRAIN_PLACES).toContain(DEVICE_CHOICES.terrainPlace);
    expect(TRANSIT_FORMS).toContain(DEVICE_CHOICES.transitKey);
    expect(TRANSIT_KEYS.blue).toEqual({ mark: null, words: 'Blue: re-exported transit goods' });
    expect(TRANSIT_KEYS.dagger).toEqual({ mark: '†', words: 'Brought in and sold on' });
    expect(ACCENTS).toContain(DEVICE_CHOICES.accent);
    expect(MEASURES).toContain(DEVICE_CHOICES.measure);
    expect(HEAD_CASES).toContain(DEVICE_CHOICES.headCase);
    expect(HEAD_ORDERS).toContain(DEVICE_CHOICES.headOrder);
    expect(TOTALS).toContain(DEVICE_CHOICES.total);
    expect(Object.isFrozen(DEVICE_CHOICES)).toBe(true);
  });
  it('sentence case lowers the capitals that open later words only', () => {
    expect(sentenceCase('Systems Health')).toBe('Systems health');
    expect(sentenceCase('Tensions and Conflicts')).toBe('Tensions and conflicts');
    expect(sentenceCase('The place')).toBe('The place');
  });
});

describe('1 · the sheet head', () => {
  it('prints the name and the particulars as one formula line', () => {
    const out = html(<SheetHead name="Kalidvor" particulars={['thorp', '8 pop.']} />);
    expect(out).toContain('<h1 class="lk-head__name">Kalidvor</h1>');
    expect(out.match(/lk-head__part/g)).toHaveLength(2);
  });
  it('orders its parts by the choice: today keeps the government off the formula, the book sets it second', () => {
    const parts = { kind: 'city', population: '8,770 pop.', government: 'Guild Council', rest: ['river'] };
    expect(orderParticulars(parts, 'today')).toEqual(['city', '8,770 pop.', 'river']);
    expect(orderParticulars(parts, 'book')).toEqual(['city', 'Guild Council', '8,770 pop.', 'river']);
    expect(text(<SheetHead name="S" parts={parts} />)).toBe('S city 8,770 pop. river');
    expect(text(<SheetHead name="S" parts={parts} order="book" />)).toBe('S city Guild Council 8,770 pop. river');
  });
});

describe('the section head and the "?" pill (kept, X-42)', () => {
  it('spells a string head by the choice, and carries the pill with its words in a tip', () => {
    expect(text(<SectionHead headCase="today">Systems Health</SectionHead>)).toBe('Systems Health');
    expect(text(<SectionHead>Systems Health</SectionHead>)).toBe('Systems health'); // the chair's choice, sentence case
    expect(text(<SectionHead headCase="sentence">Systems Health</SectionHead>)).toBe('Systems health');
    // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD the head carried the pill, its words in a tip, and the kit's "?" was named "What this shows"; NEW a head handed a `pill` is its heading alone (no mark, no words, no tip, no name) and the kit exports no "?".
    const out = html(<SectionHead pill="Who is at odds.">Tensions</SectionHead>);
    expect(out).toBe('<div class="lk-sechead"><h2 class="lk-sechead__text">Tensions</h2></div>');
    expect(out).not.toContain('lk-pill'); // anchored: the whole of out is pinned on the line above
    expect(out).not.toMatch(/role="tooltip"|Who is at odds\.|aria-label="What this shows"|title=/); // anchored: the whole of out is pinned two lines above
    expect(Devices.InfoPill, 'the kit exports no "?"').toBeUndefined();
  });
});

describe('2 · the group label', () => {
  it('sets the label and its count apart', () => {
    expect(html(<GroupLabel count="(3)">Merchant Guilds</GroupLabel>))
      .toBe('<h3 class="lk-group"><span class="lk-group__text">Merchant Guilds</span><span class="lk-group__count">(3)</span></h3>');
  });
});

describe('3 · the entry, 9 · the clerk’s word, 10 · the margin key, and the accent forms', () => {
  it('leads with the bold name (a link when given), the clerk’s word beside it, the description and run-in lines', () => {
    const out = html(<Entry name="Bakers" href="#bakers" word="Vulnerable" particulars="Crafts" lines={[{ label: 'Backs', value: 'Council' }]}><p>Bread.</p></Entry>);
    expect(out).toContain('<a class="lk-entry__name" href="#bakers">Bakers</a>');
    expect(out).toContain('<span class="lk-word">Vulnerable</span>');
    expect(out).toContain('<div class="lk-entry__desc"><p>Bread.</p></div>');
    expect(out).toContain('<span class="lk-entry__label">Backs:</span> Council'); // the owner's colon (E-124 point 4)
    expect(text(<Entry name="Bakers" word="Vulnerable" particulars="Crafts" />)).toBe('Bakers Vulnerable Crafts');
    expect(html(<ClerksWord>High</ClerksWord>)).toBe('<span class="lk-word">High</span>');
  });
  it('a margin key keys the entry (it folds in above on a phone by the stylesheet)', () => {
    expect(html(<Entry name="The Siege" margin="20y ago" />)).toContain('class="lk-entry lk-entry--keyed"');
    expect(CSS).toMatch(/@container lkpage \(min-width: 44rem\)[\s\S]*\.lk-entry--keyed/);
  });
  it('the accent is a prop: A today’s stripe, B the kind in the margin, C a keyed stripe only beside a status word', () => {
    const house = { name: 'Bakers', kind: 'Crafts', todayStripe: 'rgb(1, 2, 3)', keyed: 'var(--k)' };
    expect(html(<Entry {...house} accent="a" />)).toContain('style="--lk-stripe:rgb(1, 2, 3)"');
    expect(html(<Entry {...house} />)).toBe(html(<Entry {...house} accent="b" />)); // the chair's choice, form B
    expect(html(<Entry {...house} accent="b" />)).toContain('<div class="lk-entry__key">Crafts</div>');
    expectPresentThenAbsent(html(<Entry {...house} accent="a" />), html(<Entry {...house} accent="b" />), 'lk-entry--striped', 'form A stripes the entry, form B does not');
    expectPresentThenAbsent(html(<Entry {...house} accent="a" />), html(<Entry {...house} accent="c" />), 'lk-entry--striped', 'form A stripes the entry, form C does not');
    expect(html(<Entry {...house} accent="c" word="Vulnerable" />)).toContain('style="--lk-stripe:var(--k)"');
    expect(accentOf({ kind: 'K', todayStripe: 's' }, 'a')).toEqual({ particulars: 'K', margin: null, stripe: 's' });
    expect(accentOf({ kind: 'K', todayStripe: 's' })).toEqual({ particulars: null, margin: 'K', stripe: null }); // form B
  });
});

describe('4 · the field list', () => {
  it('a label and its value per row, the value’s note beneath', () => {
    const out = html(<FieldList rows={[{ label: 'Trade', value: 'river', note: 'a sentence' }]} />);
    expect(out).toBe('<dl class="lk-fields"><div class="lk-fields__row"><dt class="lk-fields__label">Trade:</dt><dd class="lk-fields__value">river<span class="lk-fields__note">a sentence</span></dd></div></dl>');
  });
});

describe('5 · the account', () => {
  const rows = [{ name: 'Tolls', figure: '60' }, { name: 'Rents', figure: '40' }];
  it('figures at the line’s end, the unit once in the head, the total under a double rule', () => {
    expectPresentThenAbsent(html(<Account unit="%" rows={rows} total="100" totalForm="word" />), html(<Account unit="%" rows={rows} total="100" />), 'tfoot', 'the chair\'s choice, NO HUNDRED: a total prints only in a form that prints one');
    const out = html(<Account unit="%" rows={rows} total="100" totalForm="figure" />);
    expect(out).toContain('<th class="lk-account__unit" colSpan="2" scope="col">%</th>');
    expect(out).toContain('lk-account__fig--total">100</td>');
    expect(CSS).toMatch(/\.lk-account__fig--total \{ border-top: 3px double/);
  });
  it('"Total" is the owner’s choice, printed only where a total still prints (no total by default: NO HUNDRED); a players’ page passes no total', () => {
    expectPresentThenAbsent(text(<Account rows={rows} total="100" totalForm="word" />), text(<Account rows={rows} total="100" totalForm="figure" />), TOTAL_WORD, 'the word form prints the word, the figure form does not');
    expect(text(<Account rows={rows} total="100" totalForm="word" />)).toContain(`${TOTAL_WORD} 100`);
    expectPresentThenAbsent(html(<Account rows={rows} total="100" totalForm="word" />), html(<Account rows={rows} />), 'tfoot', 'no total handed, no foot');
    // 'none' (F2: today's live Economics tab prints no total): no total, whatever the account is handed.
    expect(TOTALS).toContain('none');
    expectPresentThenAbsent(html(<Account rows={rows} total="100" totalForm="word" />), html(<Account rows={rows} total="100" totalForm="none" />), 'tfoot', 'the form none prints no total, whatever it is handed');
  });
});

describe('6 · the schedule and its phone form', () => {
  it('a list of name and figure stays a table; anything wider becomes entries on a phone', () => {
    const two = html(<Schedule columns={[{ key: 'n', label: 'Name' }, { key: 'f', label: 'Fig', num: true }]} rows={[{ n: 'a', f: '1' }]} />);
    expect(two).toContain('class="lk-schedule"');
    const wide = html(<Schedule columns={[{ key: 'a', label: 'A' }, { key: 'b', label: 'B' }, { key: 'c', label: 'C' }]} rows={[{ a: 1, b: 2, c: 3 }]} />);
    expect(wide).toContain('class="lk-schedule lk-schedule--wide"');
    expect(wide).toContain('data-label="B"');
    expect(CSS).toMatch(/@container lkpage \(max-width: 43\.99rem\) \{\n {2}\.lk-schedule--wide/);
  });
});

describe('7 · the roll and the comma line; 8 · marks with their key', () => {
  it('prints each name once, a mark beside it, and the key where the mark is used', () => {
    // a list that is a row of the field list says its label with the owner's colon (2026-12-25, one rule for labels)
    expect(text(<Roll beside label="Available" items={['Clay', 'Peat']} />)).toBe('Available: Clay Peat');
    expect(text(<Roll label="Exports" items={['flour', { name: 'salt', mark: '†' }]} />)).toBe('Exports flour salt †');
    expect(html(<CommaLine items={['a', 'b']} />)).toBe('<p class="lk-comma"><span class="lk-comma__item">a</span><span class="lk-comma__item">b</span></p>');
    expect(html(<CommaLine inLine items={['a', 'b']} />), 'inside a line that is a paragraph already').toBe('<span class="lk-comma"><span class="lk-comma__item">a</span><span class="lk-comma__item">b</span></span>');
    expect(text(<MarkKey marks={[['†', 'Brought in and sold on']]} />)).toBe('† Brought in and sold on');
  });
});

describe('12 · the rules', () => {
  it('the house’s pre-baked marks, and the one rubric rule', () => {
    expect(html(<DeviceRule variant="double" />)).toContain('oc-rule--double');
    expect(html(<DeviceRule variant="rubric" />)).toBe('<div class="lk-rule-rubric" aria-hidden="true"></div>');
  });
});

describe('13 · the index tabs', () => {
  it('groups cut into the top edge, sub-tabs as plain words; the crisis and the launch skin marked; no icons', () => {
    const out = html(<IndexTabs groups={[{ id: 'summary', label: 'Summary' }]} active="summary"
      tabs={[{ id: 'overview', label: 'Overview' }, { id: 'crisis', label: 'Crisis', crisis: true }, { id: 'war', label: 'War' }]}
      activeTab="overview" launch={['war']} />);
    expect(out).toContain('class="lk-tabs__group is-on"');
    expect(out).toContain('class="lk-tabs__sub is-crisis"');
    expect(out).toContain('class="lk-tabs__sub is-launch"');
    expect(out).not.toMatch(/<svg|<img/); // anchored: the same `out` is pinned to carry its group and its sub-tabs on the lines above
  });
});

describe('14 · the rating and its measure; the situation register', () => {
  it('the measure is the owner’s choice: the graduated rule by default, the word alone or boxes by choice, a measure only where a level is given', () => {
    expect(html(<Rating word="Strong" level={68} measure="none" />)).toBe('<span class="lk-rating"><span class="lk-rating__word">Strong</span></span>');
    expect(html(<Rating word="Strong" level={68} />)).toContain('style="--lk-level:68%"');
    expect(html(<Rating word="Strong" />)).toBe('<span class="lk-rating"><span class="lk-rating__word">Strong</span></span>');
    expect(html(<Rating word="Strong" level={68} measure="boxes" />).match(/lk-track__box is-full/g)).toHaveLength(3);
    expect(html(<Rating word="Strong" level={68} measure="rule" />)).toContain('style="--lk-level:68%"');
    expectPresentThenAbsent(html(<Rating word="Strong" level={68} measure="rule" />), html(<Rating word="Strong" measure="rule" />), 'lk-scale', 'the rule is drawn only where a level is given');
  });
  it('the register prints label, rating and sentence per row', () => {
    expect(text(<SituationRegister rows={[{ label: 'Safety', word: 'Dangerous', note: 'By night.' }]} />)).toBe('Safety: Dangerous By night.'); // the owner's colon (E-124 point 4)
  });
});

describe('the quotation, the feint field, the fold and the verb', () => {
  it('the quotation is indented italic lines with no rule at its left', () => {
    expect(html(<Quotation lines={['One.', 'Two.']} />)).toBe('<blockquote class="lk-quote"><p>One.</p><p>Two.</p></blockquote>');
    expect(CSS).toMatch(/\.lk-quote \{[^}]*font-style: italic/);
    expect(CSS).not.toMatch(/\.lk-quote \{[^}]*border-left/); // anchored: the same `.lk-quote` block is matched for its italic on the line above
  });
  it('the feint field writes on ruled lines, its hint the placeholder', () => {
    expect(html(<FeintField labelledBy="h" placeholder="Type freely." />)).toBe('<textarea class="lk-feint" aria-labelledby="h" placeholder="Type freely." rows="8"></textarea>');
  });
  it('the fold is a details whose summary is the entry’s line; the verb is a quiet link, the launch skin on request', () => {
    expect(html(<Fold summary="Name, role">body</Fold>)).toBe('<details class="lk-fold"><summary class="lk-fold__summary">Name, role</summary><div class="lk-fold__body">body</div></details>');
    expect(html(<Verb launch>Export PDF</Verb>)).toBe('<a class="lk-verb lk-verb--launch" href="#"><span class="lk-verb__text">Export PDF</span></a>');
  });
});

describe('the section fold (F2)', () => {
  // RE-AIMED BY CURES AFTER 12 (unit C7, Z-15 point 5: a settlement's section does not fold): the section is a plain heading over
  // a body that always stands, under the same class names; told open={false} it stands open (tests/ui/sectionHeadsDoNotFold.test.jsx).
  it('a plain heading over its body, the pill beside it, under the old class names; open whatever it is told; no marker printed', () => {
    expect(html(<SectionFold head="Income Sources" headCase="today">rows</SectionFold>)).toBe('<div class="lk-secfold"><div class="lk-sechead lk-secfold__summary">'
      + '<h2 class="lk-sechead__text">Income Sources</h2></div><div class="lk-secfold__body">rows</div></div>');
    expect(html(<SectionFold head="Flows" open={false}>x</SectionFold>)).toBe('<div class="lk-secfold"><div class="lk-sechead lk-secfold__summary">'
      + '<h2 class="lk-sechead__text">Flows</h2></div><div class="lk-secfold__body">x</div></div>');
    // RE-AIMED (2026-12-21, POP-UPS 4; the owner's order "Remove the ? And their associated text"): OLD a section handed a `pill` drew the "?" beside its heading; NEW it draws the same as one handed none: no mark, no words.
    const pilled = html(<SectionFold head="Flows" pill="How the goods move.">x</SectionFold>);
    expect(pilled).toBe('<div class="lk-secfold"><div class="lk-sechead lk-secfold__summary">'
      + '<h2 class="lk-sechead__text">Flows</h2></div><div class="lk-secfold__body">x</div></div>');
    expect(pilled).not.toMatch(/lk-pill|role="tooltip"|How the goods move\.|What this shows/); // anchored: the whole of pilled is pinned on the two lines above
    expect(text(<SectionFold head="Systems Health" headCase="sentence">x</SectionFold>)).toBe('Systems health x');
    // anchored: the whole text of the same render is pinned on the next line, so this cannot pass on an empty render
    expect(text(<SectionFold head="Flows">x</SectionFold>)).not.toMatch(/[▲▼▴▾]/);
    expect(text(<SectionFold head="Flows">x</SectionFold>)).toBe('Flows x');
    // Its marker is drawn by this kit's sheet (unit K5, the chair's ruling: the section fold's form is the kit's), and its
    // first adopter's sheet (src/styles/organicEconomicsLedger.css) draws none of it any more; the anchor flips with the
    // move (tests/ui/sectionFoldKit.test.js holds each line).
    expectPresentThenAbsent(CSS, readFileSync(resolve(process.cwd(), 'src/styles/organicEconomicsLedger.css'), 'utf8'), 'lk-secfold', 'the fold\'s marker is the kit\'s rule, not its first adopter\'s');
  });
});

describe('the timeline (the chair’s L3)', () => {
  it('one ruled line from its first word to its last, a tick and its label at each point, the legend as plain words', () => {
    const out = html(<Timeline from="Founded" to="Now" points={[{ at: 0.126, label: '90y' }, { at: 0.8, label: '20y' }]} legend={['Disaster']} />);
    expect(out).toContain('<span class="lk-timeline__tick" style="--lk-at:12.6%;--lk-row-phone:1;--lk-row-desk:1">90y</span>'); // RE-AIMED (row 686): a tick says its row
    expect(text(<Timeline from="Founded" to="Now" points={[{ at: 0.5, label: '40y' }]} legend={['Political']} />)).toBe('Founded 40y Now Political');
    expect(CSS).toMatch(/\.lk-timeline__track::before \{[^}]*border-top: 1px solid/);
    expect(CSS).not.toMatch(/\.lk-timeline[^{]*\{[^}]*background/); // anchored: a `.lk-timeline` rule block is matched on the line above
  });
});

describe('the stylesheet: five sizes of writing, no raw size outside them', () => {
  it('declares the five sizes on the house scale, and every font-size reads one of them', () => {
    for (const [t, scale] of [['t1', 'displayM'], ['t2', 'displayS'], ['t3', 'body'], ['t4', 'uiL'], ['t5', 'uiS']]) {
      expect(CSS).toContain(`--lk-${t}: var(--oc-type-${scale});`);
    }
    const sizes = [...CSS.matchAll(/font-size:\s*([^;}]+)/g)].map((m) => m[1].trim());
    expect(sizes.filter((v) => !/^var\(--lk-t[1-5]\)$/.test(v) && v !== '3.35em')).toEqual([]);
  });
});
