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
  const { NoticeHead, NoticeIconButton } = notices;
  const SiteNotices = notices.default;
  render(
    <>
      <NoticeHead light={light} />
      <SiteNotices>
        <NoticeIconButton glyph="x" label="Dismiss" tone="ghost" size="sm" onClick={() => {}} />
      </SiteNotices>
    </>,
  );
  return screen.getByRole('button', { name: 'Dismiss' });
}

describe('(f3): the checkout line\'s Dismiss takes the notices\' light ink on a dark head', () => {
  test('App draws the waiting notice\'s Dismiss by the notices\' own control', () => {
    const at = app.indexOf('{checkoutToast.persistent && (');
    expect(at).toBeGreaterThan(-1);
    const gated = app.slice(at, app.indexOf('</div>', at));
    expect(gated).toContain('<NoticeIconButton');
    expect(gated).toContain('label="Dismiss"');
  });

  test('on the landing\'s dark head it is drawn in the light ink; elsewhere in its own tone', async () => {
    const onDark = drawn(true);
    expect(onDark.style.color).toBe('rgb(255, 255, 255)');
    cleanup();
    const onPaper = drawn(false);
    expect(onPaper.style.color).not.toBe('rgb(255, 255, 255)');
  });
});
