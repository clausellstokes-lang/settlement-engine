/** @vitest-environment jsdom */
/**
 * descriptionWriting.test.jsx: WHAT A MAKER WRITES IS KEPT AS IT WAS WRITTEN (NEW WORDS 4, rows 204 to 206), at the three places
 * a maker writes set words in. Each case was red before its cure.
 */
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import DescriptionOnPaper from '../../src/components/gallery/DescriptionOnPaper.jsx';
import GalleryDescriptionEditor from '../../src/components/GalleryDescriptionEditor.jsx';
import EditingField from '../../src/components/editKit/EditingField.jsx';
import { sanitizeGalleryHtml } from '../../src/lib/sanitizeGalleryHtml.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';

const had = document.execCommand;
afterEach(() => { cleanup(); document.execCommand = had; });

const Field = ({ onChange }) => <EditingField id="f" name="Description" state={{ html: '', font: 'lora', size: 'body', ink: 'ink' }} seed={0}
  maker={false} onChange={onChange} onFocus={() => {}} onPutBack={() => {}} />;
const PLACES = [['the Description', DescriptionOnPaper], ['the map\'s share form', GalleryDescriptionEditor], ['a part in Edit', Field]];
const area = () => screen.getByRole('textbox');
const choose = (node) => { const r = document.createRange(); r.selectNodeContents(node); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); };

describe.each(PLACES)('%s', (_name, Place) => {
  it('two paragraphs stay two paragraphs (205)', () => {
    const onChange = vi.fn();
    render(<Place onChange={onChange} />);
    area().innerHTML = 'On the river road.<div>Its bridge is contested.</div>';
    fireEvent.input(area());
    expect(onChange.mock.calls.at(-1)[0]).toBe('<p>On the river road.</p><p>Its bridge is contested.</p>');
  });
  it('words with no break are kept as they were', () => {
    const onChange = vi.fn();
    render(<Place onChange={onChange} />);
    area().innerHTML = 'On the <b>river</b> road.';
    fireEvent.input(area());
    expect(onChange.mock.calls.at(-1)[0]).toBe('On the <b>river</b> road.');
  });
  it('a picture and a table do not enter with a paste; its words do, cleaned (205)', () => {
    document.execCommand = vi.fn();
    render(<Place onChange={() => {}} />);
    const data = { 'text/html': '<title>x</title><div>One</div><img src="a.png"><table><tr><td>cell</td></tr></table><h1 onclick="x()">Two</h1><script>bad()</script>' };
    const went = fireEvent.paste(area(), { clipboardData: { getData: (k) => data[k] || '', files: [] } });
    expect(went).toBe(false);
    expect(document.execCommand.mock.calls).toEqual([['insertHTML', false, '<p>One</p><p>Two</p>']]);
  });
  it('a picture alone does not enter; plain words go in as the browser puts them', () => {
    render(<Place onChange={() => {}} />);
    expect(fireEvent.paste(area(), { clipboardData: { getData: () => '', files: [{}] } })).toBe(false);
    expect(fireEvent.paste(area(), { clipboardData: { getData: (k) => (k === 'text/plain' ? 'words' : ''), files: [] } })).toBe(true);
  });
});

describe.each(PLACES.slice(0, 2))('%s, its tools', (_name, Place) => {
  it.each([
    ['example.com/map', 'https://example.com/map'], ['example.com:8080', 'https://example.com:8080'], ['//example.com', 'https://example.com'],
    ['http://example.com', 'http://example.com'], ['https://example.com', 'https://example.com'], ['mailto:a@example.com', 'mailto:a@example.com'],
    ['javascript:alert(1)', 'javascript:alert(1)'],
  ])('%s is kept as %s (204)', (typed, kept) => {
    document.execCommand = vi.fn();
    render(<Place onChange={() => {}} />);
    fireEvent.mouseDown(screen.getByRole('button', { name: /^(Add link|Link)$/ }));
    const line = screen.getByPlaceholderText(/^https:/);
    fireEvent.change(line, { target: { value: typed } });
    fireEvent.keyDown(line, { key: 'Enter' });
    expect(document.execCommand).toHaveBeenLastCalledWith('createLink', false, kept);
  });
  it('Heading over a heading, and Clear formatting over one, make it plain text (206)', () => {
    document.execCommand = vi.fn();
    render(<Place value="<h3>A head</h3><p>Words</p>" onChange={() => {}} />);
    const press = (name) => fireEvent.mouseDown(screen.getByRole('button', { name }));
    choose(area().querySelector('h3').firstChild);
    press('Heading');
    expect(document.execCommand).toHaveBeenLastCalledWith('formatBlock', false, 'p');
    press('Clear formatting');
    expect(document.execCommand.mock.calls.slice(-2)).toEqual([['removeFormat', false, null], ['formatBlock', false, 'p']]);
    document.execCommand.mockClear();
    choose(area().querySelector('p').firstChild);
    press('Heading');
    press('Clear formatting');
    expect(document.execCommand.mock.calls).toEqual([['formatBlock', false, 'h3'], ['removeFormat', false, null]]);
  });
});

it('an address of a kind the cleaner stops is stopped still', () => {
  expectAbsentWithAnchor(sanitizeGalleryHtml('<a href="javascript:alert(1)">x</a>'), 'javascript', 'x');
});
