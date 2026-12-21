/** @vitest-environment jsdom */
/**
 * helpPopoverName.test.jsx: THE "?" MARK'S SPOKEN NAME (the chair's ruling (ii), 2026-12-08).
 *
 * SITE-PAGE CREATE C. HelpPopover gains an optional `name`: when given, the mark is spoken "Help: <name>" (Create's
 * Basic passes the label its field prints); when not, NOTHING about the mark moves. This file holds the second half:
 * a mark drawn without `name`, on every topic a caller draws today and on one the registry does not know, has the
 * markup it had at the base, closed and open, byte for byte (helpPopoverName.base.json, taken through this same code
 * on the base 934b5fc4d before HelpPopover changed). With `name`, only the aria-label differs from the base, and on a
 * topic the registry does not know, the field's name in its one line (the label, not the raw key).
 * The first half (Basic's seven marks read "Help: " + the printed label) is in createBasicCensus.test.jsx.
 *
 * ONE TOKEN OF THE BASE IS NORMALIZED, AND ONLY ONE (2026-12-15, LOOK SITE 1 unit 1, signed by the twentieth chair):
 * the owner's order that the new look stands on every surface squared the shared Button's corner
 * (primitives/Button.jsx). On the BASE side only, the shared Button's `border-radius: 4px;` (the one followed by its
 * own `--sf-btn-bg:`) is read as `0px`; the stored base stays byte for byte and no other byte of the comparison moves.
 * The last describe asserts POSITIVELY that the drawn mark's corner is nought, so the reading hides nothing.
 * AND A SECOND TOKEN, THE WORDS' FLOOR (2026-12-16, CURES LOOK 2 unit (21), the twenty-first chair's (12) and (21)): a pressed word
 * stands at 14 px or more, so the shared Button's small size is 14 (primitives/Button.jsx). On the BASE side only, the mark's own
 * `font-size: 11px; font-weight: 800; cursor: pointer;` is read at 14 px; the popover's own sizes are not touched, and the last
 * describe asserts POSITIVELY that the drawn mark stands at 14 px and at nothing smaller.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';

vi.mock('../../src/lib/analytics.js', () => ({
  track: vi.fn(), Funnel: { track: vi.fn() }, EVENTS: new Proxy({}, { get: (_t, k) => String(k) }),
}));

import HelpPopover from '../../src/components/compendium/HelpPopover.jsx';
import BASE from './helpPopoverName.base.json';

/** Every topic a caller draws today (ConfigurationPanel's Lbl), and one the registry does not know. */
const TOPICS = ['tier', 'trade-route', 'terrain', 'culture', 'settlement-age', 'monster-threat', 'magic-level', 'no-such-topic'];

function draw(props) {
  const { container } = render(<HelpPopover {...props} />);
  const closed = container.innerHTML;
  act(() => { fireEvent.click(container.querySelector('button')); });
  const open = container.innerHTML;
  cleanup();
  return { closed, open };
}

afterEach(() => cleanup());

/** The two normalized tokens: the shared Button's corner, read square, and its words' size, read at the floor, on the base side only. */
const square = (html) => html.replace(/border-radius: 4px; --sf-btn-bg:/g, 'border-radius: 0px; --sf-btn-bg:')
  .replace(/font-size: 11px; font-weight: 800; cursor: pointer;/g, 'font-size: 14px; font-weight: 800; cursor: pointer;');
const BASE_NOW = (topic) => ({ closed: square(BASE[topic].closed), open: square(BASE[topic].open) });

describe('HelpPopover without `name`: the markup of the base, closed and open, on every topic', () => {
  for (const topic of TOPICS) {
    test(topic, () => {
      expect(draw({ topic })).toEqual(BASE_NOW(topic));
    });
  }
});

describe('HelpPopover with `name`: only the spoken name moves (and an unknown topic names the field by it)', () => {
  for (const topic of TOPICS) {
    test(topic, () => {
      const got = draw({ topic, name: 'Printed label' });
      // A topic the registry does not know names the field by the label it prints, not by its raw key (PLAIN LAST 2,
      // unit A, 2026-12-14: the Age help read "More about settlement-age").
      const swap = (html) => html.replace(/aria-label="Help: [^"]*"/, 'aria-label="Help: Printed label"')
        .replace(`More about <b>${topic}</b>`, 'More about <b>Printed label</b>');
      expect(got).toEqual({ closed: swap(BASE_NOW(topic).closed), open: swap(BASE_NOW(topic).open) });
      expect(got.closed).toContain('aria-label="Help: Printed label"');
    });
  }
});

describe('the mark is the shared Button, and its corner is nought and its words 14 px, so the base\'s two normalized tokens hide nothing', () => {
  test('closed and open, the drawn mark carries no rounded corner', () => {
    const { closed, open } = draw({ topic: 'tier' });
    for (const html of [closed, open]) {
      expect(html).toContain('border-radius: 0px; --sf-btn-bg:');
      // anchored: the same markup is asserted on the line above to carry the corner at 0px
      expect(html).not.toContain('border-radius: 4px; --sf-btn-bg:');
      expect(html).toContain('font-size: 14px; font-weight: 800; cursor: pointer;');
      // anchored: the same markup is asserted on the line above to carry the words at 14px
      expect(html).not.toContain('font-size: 11px; font-weight: 800; cursor: pointer;');
    }
  });
});
