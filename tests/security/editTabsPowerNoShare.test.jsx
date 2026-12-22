/** @vitest-environment jsdom */
/**
 * THE READERS' POWER PAGE WHERE NO POWER CARRIES A SHARE (EDIT TABS 4, unit P; the chair's word of 05:31 UTC on 2026-12-19).
 * WHAT IS GUARANTEED: where no power of the roster carries a share, the readers' Power page draws nothing that states one: no
 * bar, the roster in the order sent with no figure, the seat naming the ruler alone, and no part that draws a share, a rank or a
 * standing from the figures (the seat's word on how firmly it is held, a roster row's "Contender" or "Could contend", the ladder; a born town draws no ladder, so the
 * ladder's line is held where one stands). Where the roster
 * carries shares, the page draws them as before.
 */
import React from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { curlyMarks } from '../../src/domain/display/curlyMarks.js';
import PowerTab from '../../src/components/new/tabs/PowerTab.jsx';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

afterEach(cleanup);

const clone = (x) => JSON.parse(JSON.stringify(x));
const city = clone(generateSettlementPipeline({ settType: 'city' }, null, { seed: 'edit-tabs-power-no-share-12', customContent: {} }));

/** The record as the read sends it while a power's card is closed: no share, no standing word, no ratio; the powers A to Z. */
function withoutShares(rec) {
  const s = clone(rec);
  const ps = s.powerStructure;
  ps.factions = ps.factions.map(({ power: _p, rawPower: _r, powerLabel: _l, ...f }) => f)
    .sort((a, b) => String(a.faction || a.name).localeCompare(String(b.faction || b.name)));
  ps.factionRelationships = (ps.factionRelationships || []).map(({ ratio: _x, ...t }) => t);
  return s;
}
const page = (s) => render(<PowerTab powerStructure={s.powerStructure} settlement={s} narrativeNote={null} publicDossier />).container;
const rosterNames = (c) => [...c.querySelectorAll('.lk-power-roster .lk-power-row')].map((e) => e.querySelector('a, button, span')?.textContent?.trim() || '');
const SEAT_WORDS = /Contender|Could contend/;
const SEAT_HELD = /Holds the seat, (uncontested|contested|could lose it)/;

describe('the readers\' Power page, where no power carries a share and where the roster carries shares', () => {
  it('the town at hand holds what the case reads: a ruler, contenders, figures and a ladder', () => {
    const c = page(city);
    expect(c.querySelectorAll('.lk-power-seat .lk-power-card').length, 'the seat and its contenders').toBeGreaterThan(1);
    expect(SEAT_HELD.test(c.querySelector('.lk-power-seat')?.textContent || ''), 'the seat\'s word on how firmly it is held').toBe(true);
    expect(SEAT_WORDS.test(c.querySelector('.lk-power-roster')?.textContent || ''), 'a roster row that contends for the seat').toBe(true);
    expect([...c.querySelectorAll('.lk-power-share')].some((e) => /\d/.test(e.textContent)), 'a figure').toBe(true);
  });

  it('where no power carries a share: no figure, no bar, the order sent, the ruler alone, no coup word, no contest word, no ladder', () => {
    const s = withoutShares(city);
    const c = page(s);
    expect([...c.querySelectorAll('.lk-power-share')].filter((e) => e.textContent.trim()), 'no figure').toEqual([]);
    expect(c.querySelector('.lk-power-roster [role="img"]'), 'no bar').toBeNull();
    const sent = s.powerStructure.factions.map((f) => curlyMarks(f.faction || f.name)); // as the page prints an apostrophe
    expect(rosterNames(c).length, 'the roster drawn').toBe(sent.length);
    expect(rosterNames(c).map((n, i) => sent[i].includes(n) || n.includes(sent[i])), 'the order sent').toEqual(sent.map(() => true));
    expect(c.querySelectorAll('.lk-power-seat .lk-power-card').length, 'the seat names the ruler alone').toBe(1);
    expect(SEAT_HELD.test(c.textContent), 'no word on how firmly it is held').toBe(false);
    expect(SEAT_WORDS.test(c.textContent), 'no row that contests the seat').toBe(false);
    expect(c.querySelector('.lk-power-ladder'), 'no ladder').toBeNull();
  });
});
