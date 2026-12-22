/** @vitest-environment jsdom */
/**
 * editKitParts.test.jsx: EDIT KIT 2's unit K4b, through the kit's own state on the History tab.
 *   THE MAKER'S WORDS ARE NAMED BY THE PART, NEVER BY A NUMBER IN A LIST (the chair's ruling relayed at seating, Z-8): a record
 *     whose list is reordered, and one whose list loses an item: each of the maker's words is drawn on its own part or nowhere.
 *   AN EYE THAT FAILS SAYS SO (Z-7 point 10 (d)): the eye returns to what the row holds, one line by the part says what
 *     happened and the one thing to do, said politely to a screen reader; it leaves at the next press.
 */
import React from 'react';
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, act } from '@testing-library/react';
import { EditKitContext } from '../../src/components/editKit/EditKitContext.jsx';
import { useEditKitState } from '../../src/components/editKit/editKitState.js';
import { HistoryTab } from '../../src/components/new/tabs/HistoryTab.jsx';
import { editKitTown } from '../fixtures/editKitTown.js';

afterEach(() => cleanup());

const FLOOD = 'card:event:event.the-long-flood';
const FORD = 'card:tension:tension.ford-rights';
/** The maker's words as stored: each names its part and its field. */
const EDITS = [
  { part: FLOOD, field: ['description'], html: 'Maker flood words.', font: 'lora', size: 'body', ink: 'ink' },
  { part: FORD, field: ['description'], html: 'Maker ford words.', font: 'lora', size: 'body', ink: 'ink' },
  { part: 'part:history.founding', field: ['reason'], html: 'Maker founding words.', font: 'lora', size: 'body', ink: 'ink' },
];

/** The maker's own page, as SettlementDetail.jsx provides it, less the page around it; Edit mode on where asked. */
function Page({ record, edits = EDITS, write = async () => ({}), editing = false }) {
  const kit = useEditKitState({ owner: true, saveId: 's1', overrides: null, edits, record, setEye: write });
  return (
    <EditKitContext.Provider value={editing ? { ...kit, editing: true } : kit}>
      <HistoryTab settlement={record} narrativeNote={null} />
    </EditKitContext.Provider>
  );
}

/** A generated town's shape: events and tensions carry no id of their own (their addresses come from their names). */
function town() {
  const t = editKitTown();
  for (const e of t.history.historicalEvents) delete e.id;
  t.history.currentTensions = t.history.currentTensions.map(({ id: _id, ...rest }, i) => ({ ...rest, name: i === 0 ? 'Ford Rights' : 'Old Grudge' }));
  return t;
}
const eventCard = (c, name) => [...c.querySelectorAll('section.lk-history-annal')].find((s) => s.textContent.includes(name));
const tensionCard = (c, words) => [...c.querySelectorAll('.lk-history-tension')].find((s) => s.textContent.includes(words));

describe('the maker\'s words are named by the part, never by a number in a list', () => {
  it('as saved: each edit drawn on its own part', () => {
    const { container } = render(<Page record={town()} />);
    expect(eventCard(container, 'The Long Flood').textContent).toContain('Maker flood words.');
    expect(tensionCard(container, 'Maker ford words.')).toBeTruthy();
    expect(container.textContent).toContain('Maker founding words.');
    expect(container.textContent).not.toContain('The river stood in the streets for a month.'); // anchored: the same text is found to hold the maker's founding words on the line above
  });
  it('a record whose lists are reordered: each edit still on its own part, none on the part now in its old place', () => {
    const t = town();
    t.history.historicalEvents.reverse();
    t.history.currentTensions.reverse();
    const { container } = render(<Page record={t} />);
    expect(eventCard(container, 'The Long Flood').textContent).toContain('Maker flood words.');
    expect(eventCard(container, 'The Toll Quarrel').textContent).toContain('The ford toll was fought over for a winter.');
    expect(eventCard(container, 'The Toll Quarrel').textContent).not.toContain('Maker'); // anchored: the same card's text is found to hold the stored ford toll words on the line above
    expect(tensionCard(container, 'The drover families keep an old grudge.').textContent).not.toContain('Maker'); // anchored: the card is looked up by its own stored words, so its text holds them
    expect(tensionCard(container, 'Maker ford words.')).toBeTruthy();
    expect(container.textContent.match(/Maker flood words\./g)).toHaveLength(1);
  });
  it('a record whose lists lose the edited items: those edits are drawn nowhere, and the rest stand on their own parts', () => {
    const t = town();
    t.history.historicalEvents = t.history.historicalEvents.filter((e) => e.name !== 'The Long Flood');
    t.history.currentTensions = t.history.currentTensions.filter((x) => x.name !== 'Ford Rights');
    const { container } = render(<Page record={t} />);
    expect(container.textContent).not.toContain('Maker flood words.'); // anchored: the same text is found to hold the maker's founding words below
    expect(container.textContent).not.toContain('Maker ford words.'); // anchored: the same text is found to hold the maker's founding words below
    expect(eventCard(container, 'The Toll Quarrel').textContent).toContain('The ford toll was fought over for a winter.');
    expect(container.textContent).toContain('The drover families keep an old grudge.');
    expect(container.textContent).toContain('Maker founding words.');
  });
  it('two cards answering to one address: neither takes a quill, and the edit naming that address is drawn nowhere', () => {
    const t = town();
    t.history.historicalEvents.push({ ...t.history.historicalEvents[0] });
    const { container } = render(<Page record={t} editing />);
    expect(container.querySelectorAll('[aria-label="Hide The Long Flood"]').length).toBe(2);
    expect(container.querySelector('[aria-label="Edit The Long Flood"]')).toBeNull();
    expect(container.querySelector('[aria-label="Edit The Toll Quarrel"]')).not.toBeNull();
    expect(container.textContent).not.toContain('Maker flood words.'); // anchored: this same render is found to hold both Long Flood cards above
  });
  it('an entry that names its words by a place in the record is read as no edit', () => {
    const { container } = render(<Page record={town()} edits={[{ path: ['history', 'historicalEvents', 0, 'description'], html: 'By place.' }]} />);
    expect(container.textContent).not.toContain('By place.'); // anchored: the same text is found to hold the stored flood words on the line below
    expect(container.textContent).toContain('The river stood in the streets for a month.');
  });
});

describe('an eye that fails says so', () => {
  it('the eye returns, one line by the part says what happened, politely; it leaves at the next press', async () => {
    const write = vi.fn(async () => { throw new Error('refused'); });
    const { container } = render(<Page record={town()} edits={[]} write={write} editing />);
    await act(async () => { fireEvent.click(container.querySelector('[aria-label="Hide The Long Flood"]')); });
    expect(write).toHaveBeenCalledTimes(1);
    const line = container.querySelector('[data-edit-kit-failed]');
    expect(line).not.toBeNull();
    expect(line.textContent).toBe('This was not hidden. Try again.');
    expect(line.getAttribute('role')).toBe('status');
    expect(eventCard(container, 'The Long Flood').contains(line)).toBe(true);
    // the eye shows what the row holds: still open
    expect(container.querySelector('[aria-label="Hide The Long Flood"]')).not.toBeNull();
    expect(container.querySelectorAll('[data-mark="closed-lid"]').length).toBe(0);
    // the next press takes the line away
    await act(async () => { fireEvent.click(container.querySelector('[aria-label="Edit the founding"]')); });
    expect(container.querySelector('[data-edit-kit-failed]')).toBeNull();
  });
});

describe('nothing stands behind a mark (the owner, 14:45 UTC on 2026-12-22: "the eye abd quill don\'t do ink blots")', () => {
  it('no ink blot and no square under the pointer or at a press', async () => {
    const { readFileSync } = await import('node:fs');
    const sheet = (f) => readFileSync(`${process.cwd()}/src/styles/${f}`, 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(sheet('editKit.css')).toMatch(/button\.ek-mark:is\(:hover, :active\):not\(:disabled\) \{ background-color: transparent; \}/);
    expect(sheet('blot.css')).toMatch(/\.lk-edit-tab/);
    // anchored: the line above proves blot.css is the sheet that lists what wears the blot under the pointer
    expect(sheet('blot.css')).not.toMatch(/ek-mark/);
  });
});

describe('level with the first row of the text (the owner, 2026-12-22: "The eye abd quil should still be in line with the text at the top row")', () => {
  it('a card\'s marks stand on its title\'s line, an event\'s and a tension\'s too; the sheet lays every mark on the middle of its row', async () => {
    const { readFileSync } = await import('node:fs');
    const { container } = render(<Page record={town()} edits={[]} editing />);
    const mark = container.querySelector('[aria-label="Hide The Long Flood"]');
    expect(mark.closest('.lk-entry__lead')).toBeTruthy();
    expect(mark.closest('.lk-entry').querySelector('.lk-entry__desc .ek-marks')).toBeNull();
    const sheet = readFileSync(`${process.cwd()}/src/styles/editKit.css`, 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
    expect(sheet).toMatch(/\.ek-marks--edit \{ top: calc\(var\(--ek-head, 0px\) \+ 0\.5lh - 1\.375rem\); \}/);
    expect(sheet).toMatch(/\.ek-marks--after \{ top: calc\(0\.5lh - 0\.5rem\); \}/);
  });
});

describe('K7: the failure line never moves the row it stands in', () => {
  it('the line stands inside the part\'s own marks, out of the row\'s flow, under it, at desk and on a phone', async () => {
    const { readFileSync } = await import('node:fs');
    const write = vi.fn(async () => { throw new Error('refused'); });
    const { container } = render(<Page record={town()} edits={[]} write={write} editing />);
    await act(async () => { fireEvent.click(container.querySelector('[aria-label="Hide The Long Flood"]')); });
    const line = container.querySelector('[data-edit-kit-failed]');
    expect(line.parentElement.classList.contains('ek-marks')).toBe(true);
    const sheet = readFileSync(`${process.cwd()}/src/styles/editKit.css`, 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
    const rule = sheet.match(/\.ek-failed\s*\{([^}]*)\}/)[1];
    expect(rule).toMatch(/position:\s*absolute/);
    expect(rule).toMatch(/top:\s*100%/);
    // at a phone's width the marks float and stay the line's anchor (positioned), at desk they are absolute
    expect(sheet).toMatch(/\.ek-marks--edit \{ position: absolute; right: -0\.5rem; top: 0;/);
  });
});
