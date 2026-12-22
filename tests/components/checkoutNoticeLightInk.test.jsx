/** @vitest-environment jsdom */
/**
 * checkoutNoticeLightInk.test.jsx: POP-UPS 10, (f3) (the second reader's finding on MONEY $5). The checkout's result line
 * stands with the site's notices; on the landing its place is the dark hero's head (`<NoticeHead light />`), where the
 * lines take the light ink. Its words did (`--sf-notice-ink`); its "Dismiss" kept the ghost tone, dark on the dark
 * ground. Cured by the notices' own rule, as the sync notice's control is: on a light head the control takes the inverse
 * (light) tone, elsewhere its own.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as notices from '../../src/components/SiteNotices.jsx';

afterEach(cleanup);

const app = readFileSync(join(process.cwd(), 'src/App.jsx'), 'utf8');

function drawn(light) {
  const { NoticeHead, Notice } = notices;
  const SiteNotices = notices.default;
  render(
    <>
      <NoticeHead light={light} />
      <SiteNotices>
        <Notice onDismiss={() => {}}>Zq line</Notice>
      </SiteNotices>
    </>,
  );
  return screen.getByRole('button', { name: 'Dismiss' });
}

describe('(f3): the checkout line\'s Dismiss takes the notices\' light ink on a dark head', () => {
  // RE-AIMED (the second pass, rows 1020 and 1023): one notice, one dress; its Dismiss is the word, in the notices' own ink.
  test('App draws the waiting notice by the notices\' own part', () => {
    expect(app.slice(app.indexOf('{checkoutToast && ('))).toMatch(/^\{checkoutToast && \(\s*<Notice /);
  });

  test('on the landing\'s dark head it is drawn in the light ink; elsewhere in its own', () => {
    const light = (el) => el.closest('.sf-notices').style.getPropertyValue('--sf-notice-ink');
    const onDark = drawn(true);
    expect(onDark.style.color).toBe('var(--sf-notice-ink, var(--oc-ink-strong))');
    expect(light(onDark)).not.toBe('');
    cleanup();
    const onPaper = drawn(false);
    expect(onPaper.style.color).toBe('var(--sf-notice-ink, var(--oc-ink-strong))');
    expect(light(onPaper)).toBe('');
  });
});
