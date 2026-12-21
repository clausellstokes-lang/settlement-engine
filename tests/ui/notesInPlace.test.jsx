/**
 * @vitest-environment jsdom
 *
 * notesInPlace.test.jsx: A NOTE UNFOLDS IN PLACE (POP-UPS 1, unit (3); the owner's order of 13:01 UTC on 2026-12-20, "the only
 * pop up in the whole site is now just the sign in", and the plan's line (3), AA-16 point 4 (c) of the chair's file). For each
 * note: no layer stands above the page (no dialog, nothing modal); pressed, it unfolds right after what was pressed, in its
 * words; pressed again or Escape, it folds; a press inside it reaches nothing it stands in.
 */
import React from 'react';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, render, fireEvent, screen } from '@testing-library/react';
import SurveyorGlossary from '../../src/components/guidance/SurveyorGlossary.jsx';
import { glossaryEntryFor } from '../../src/domain/display/glossary.js';

afterEach(() => cleanup());

const noLayer = () => {
  expect(document.querySelector('[role="dialog"], [role="alertdialog"]'), 'no dialog').toBeNull();
  expect(document.querySelector('[aria-modal]'), 'nothing modal').toBeNull();
};
const words = (el) => { const out = []; const w = el.ownerDocument.createTreeWalker(el, 4); for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n.nodeValue); return out.join(' ').replace(/\s+/g, ' ').trim(); };

describe('a glossary word (guidance/SurveyorGlossary.jsx) unfolds its note in place', () => {
  test('pressed: no layer; the note right after the word, in its words; pressed again, it folds', () => {
    const host = vi.fn();
    render(<div onClick={host}><SurveyorGlossary id="stability-strained">Strained</SurveyorGlossary></div>);
    const word = screen.getByRole('button', { name: /what is/i });
    fireEvent.click(word);
    noLayer();
    expect(word.getAttribute('aria-expanded')).toBe('true');
    const note = document.getElementById(word.getAttribute('aria-controls'));
    expect(note, 'the note the word controls').toBeTruthy();
    expect(word.nextElementSibling, 'the note stands right after the word').toBe(note);
    const entry = glossaryEntryFor('stability-strained');
    expect(words(note)).toBe(`What am I reading? ${entry.term} ${entry.definition} Go to the Compendium`); // RE-AIMED (JOIN 23, the chair): the approved row of the note's link, "Go to the Compendium"
    fireEvent.click(note);
    expect(host, 'a press inside the note reaches nothing it stands in').not.toHaveBeenCalled();
    fireEvent.click(word);
    expect(document.getElementById(word.getAttribute('aria-controls')) === null || word.getAttribute('aria-expanded') === 'false').toBe(true);
    expect(screen.queryByText(entry.definition)).toBeNull();
  });
  test('Escape folds it, the mark on the word', () => {
    render(<SurveyorGlossary id="capture-capture">Capture</SurveyorGlossary>);
    const word = screen.getByRole('button', { name: /what is/i });
    word.focus();
    fireEvent.click(word);
    expect(screen.getByText(glossaryEntryFor('capture-capture').definition)).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByText(glossaryEntryFor('capture-capture').definition)).toBeNull();
    expect(document.activeElement).toBe(word);
  });
  test('Escape pressed inside another field leaves the mark in that field (it is not a layer)', () => {
    render(<div><SurveyorGlossary id="capture-capture">Capture</SurveyorGlossary><input aria-label="Another field" /></div>);
    fireEvent.click(screen.getByRole('button', { name: /what is/i }));
    const other = screen.getByLabelText('Another field');
    other.focus();
    fireEvent.keyDown(other, { key: 'Escape' });
    expect(document.activeElement, 'the mark stays in the field').toBe(other);
  });
});
