/** @vitest-environment jsdom */
/**
 * accountSectionCard.test.jsx
 *
 * Account-page legibility: the account view paints account.jpg through the content
 * body, and the default-tone sections used to render text on a bare top-rule with
 * no opaque surface, washing out over the painting. Every Section now sits on an
 * opaque CARD; the feature-vs-default hierarchy is carried by the header strip
 * (tinted for feature, plain for default), not by box-vs-no-box.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import Section from '../../src/components/account/AccountSection.jsx';

afterEach(cleanup);

// RE-AIMED BY ACCOUNT SHEET 1 (unit 2, the chair's message of 00:26 UTC on 2026-12-16): the Account now stands on the
// site's paper sheet over its own wash, so a section is no longer a card: it stands straight on the paper (the sheet is
// the opaque surface the card used to be), its title the grammar's section head, a hairline above it. The cases keep
// their three claims (the default's surface, the default's plain head, the feature's place in the hierarchy) aimed at
// that form, and read the sheet that draws it.
const SHEET = readFileSync(join(import.meta.dirname, '..', '..', 'src', 'styles', 'accountSheet.css'), 'utf8');
const rule = (selector) => {
  const at = SHEET.indexOf(`${selector} {`);
  return at < 0 ? null : SHEET.slice(at, SHEET.indexOf('}', at));
};

describe('AccountSection: a section stands on the paper sheet', () => {
  test('a default-tone section draws no card of its own: no ground, no frame, no corner; the sheet\'s hairline above it', () => {
    const { container } = render(<Section title="Profile">body</Section>);
    const section = container.firstChild;
    expect(section.className).toBe('acct-section');
    expect(section.style.background).toBe('');
    expect(section.style.border).toBe('');
    expect(section.style.borderRadius).toBe('');
    expect(section.style.boxShadow).toBe('');
    const drawn = rule('.sg.acct .acct-section');
    expect(drawn, 'the sheet draws the section').toBeTruthy();
    expect(drawn).toContain('border-top: 1px solid var(--oc-ink-hairline)');
    // anchored: the same rule is asserted above to be drawn and to carry its hairline (the sheet was read)
    expect(drawn).not.toMatch(/background|border-radius|box-shadow/);
    // the page that draws it stands on the wash's opaque paper (the surface the card stood in for)
    const page = readFileSync(join(import.meta.dirname, '..', '..', 'src', 'components', 'AccountPage.jsx'), 'utf8');
    expect(page).toContain("import '../styles/wash/wash-account.css';");
    expect(page).toContain('<div className="sg-sheet acct-sheet">');
  });

  test('the default head is plain: the grammar\'s section head, no tint, no strip', () => {
    const { container } = render(<Section title="Profile">body</Section>);
    const head = screen.getByRole('heading', { name: 'Profile', level: 2 });
    expect(head.className).toBe('acct-section__title');
    expect(head.style.background).toBe('');
    expect(head.parentElement).toBe(container.firstChild);
    expect(screen.getByText('body').className).toBe('acct-section__body');
  });

  test('the feature section is drawn as every other: the tone carries no box, no tinted strip and no rule of its own', () => {
    const { container: feature } = render(<Section title="Subscription" tone="feature">body</Section>);
    const featureHtml = feature.innerHTML;
    cleanup();
    const { container: plain } = render(<Section title="Subscription">body</Section>);
    expect(featureHtml).toBe(plain.innerHTML);
    expect(plain.querySelector('[style]')).toBeNull();
  });
});
