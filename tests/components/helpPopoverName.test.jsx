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

describe('HelpPopover without `name`: the markup of the base, closed and open, on every topic', () => {
  for (const topic of TOPICS) {
    test(topic, () => {
      expect(draw({ topic })).toEqual(BASE[topic]);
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
      expect(got).toEqual({ closed: swap(BASE[topic].closed), open: swap(BASE[topic].open) });
      expect(got.closed).toContain('aria-label="Help: Printed label"');
    });
  }
});
