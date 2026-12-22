/** @vitest-environment jsdom */
/**
 * tests/ui/aboutSchematicsFloor.test.jsx: ABOUT'S SCHEMATIC DRAWS NO WORD UNDER 14 (CURES LOOK 4, unit (i); the
 * twenty-first chair's order of 13:25 UTC on 2026-12-16). The words on the arc, which stood at 11, and the drawing's other words
 * stand at 14 (the tick drawing left the page with the long pages, 2026-12-21): 14 in the drawing's own units (`TEXT_FLOOR`). A text under it
 * reds; the CONTROL proves the check reads every text's size (a text set at 11 in the same walk is found).
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import { WholeLoopSchematic, TEXT_FLOOR } from '../../src/components/howto/aboutSchematics.jsx';

afterEach(() => cleanup());

const under = (root, floor) => [...root.querySelectorAll('svg text')]
  .filter((t) => !(Number(t.getAttribute('font-size')) >= floor))
  .map((t) => `${t.getAttribute('font-size')} "${t.textContent.trim()}"`);

describe("About's schematics: every word at 14 or more", () => {
  it('the floor is 14', () => { expect(TEXT_FLOOR).toBe(14); });
  for (const [name, Drawing, words] of [
    ['the whole loop', WholeLoopSchematic, ['ask why, and follow it back', 'Conditions', 'Institutions', 'Economy', 'Powers', 'People']],
  ]) {
    it(`${name}: no text under 14, the raised words among them`, () => {
      const { container } = render(<Drawing />);
      const texts = [...container.querySelectorAll('svg text')].map((t) => t.textContent.trim());
      for (const w of words) expect(texts, `${name} draws "${w}"`).toContain(w);
      expect(under(container, TEXT_FLOOR)).toEqual([]);
    });
  }
  it('the control: a text at 11 in the same walk is found', () => {
    const { container } = render(
      <div>
        <WholeLoopSchematic />
        <svg><text fontSize="11">a word at 11</text></svg>
      </div>,
    );
    expect(under(container, TEXT_FLOOR)).toEqual(['11 "a word at 11"']);
  });
});
