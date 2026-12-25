/** @vitest-environment jsdom */
/**
 * notFoundPage.test.jsx: THE PAGE NOT FOUND (NOT FOUND 1, unit (n1); the owner's word of 2026-12-16).
 *
 * It replaces tests/components/notFoundNotice.test.jsx with the thing that replaced the notice: an address the site has
 * no page for keeps its address and shows a page of its own (App.jsx's part is proved in
 * tests/components/appShellResilience.test.jsx, block (5)). Here: the page's words and its one button; the door it takes
 * from a caller; its title, robots and canonical; its painting and paper outline.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import NotFoundPage from '../../src/components/NotFoundPage.jsx';
import { t } from '../../src/copy/index.js';
import { NOT_FOUND_VIEW, resolveLocation, titleForView } from '../../src/lib/routes.js';
import { applyDocumentHead, headForView } from '../../src/lib/seo.js';
import { resolveViewBackground } from '../../src/config/pageBackgrounds.js';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false, getIsMobile: () => false }));

afterEach(() => { cleanup(); window.history.replaceState(null, '', '/'); });

describe('the page', () => {
  test('its title, its one line and one gold main button, "Go to the home page", in the one sheet', () => {
    const { container } = render(<NotFoundPage />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Page not found');
    expect(container.textContent).toContain('Check the address.');
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0].textContent).toBe('Go to the home page');
    // The grammar: `.sg` > `.sg-sheet` > `.sg-head`.
    expect(container.querySelector('.sg > .sg-sheet > .sg-head h1')).not.toBeNull(); // one paper for every page (the owner, 2026-12-25)
    // the words are the registry's
    expect(t('notFound.title')).toBe('Page not found');
    expect(t('notFound.toHome')).toBe('Go to the home page');
  });

  test('its button goes to /home', () => {
    window.history.replaceState(null, '', '/no-such-page');
    render(<NotFoundPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Go to the home page' }));
    expect(window.location.pathname).toBe('/home');
  });

  test('it takes its button\'s words and address from a caller', () => {
    window.history.replaceState(null, '', '/gallery/terrain/nowhere');
    render(<NotFoundPage action="Elsewhere" to="/gallery" />);
    fireEvent.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(window.location.pathname).toBe('/gallery');
  });
});

describe('the view, its head and its ground', () => {
  test('an unknown address is still the router\'s `notFound`; the prerendered routes are untouched', () => {
    expect(resolveLocation('/this-page-does-not-exist').notFound).toBe(true);
    expect(resolveLocation('/about/what-this-is').notFound).toBeUndefined();
  });

  test('its title in the site\'s own form, robots noindex, and no canonical', () => {
    expect(titleForView(NOT_FOUND_VIEW)).toBe('Page not found · SettlementForge');
    const h = headForView(NOT_FOUND_VIEW, {});
    expect(h.noindex).toBe(true);
    expect(h.canonical).toBeNull();

    // A canonical left by the page before is taken away, not pointed elsewhere.
    applyDocumentHead('pricing', {});
    expect(document.head.querySelector('link[rel="canonical"]')).not.toBeNull();
    applyDocumentHead(NOT_FOUND_VIEW, {});
    expect(document.title).toBe('Page not found · SettlementForge');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('meta[property="og:url"]')).toBeNull();
    expect(document.head.querySelector('meta[name="robots"]').getAttribute('content')).toBe('noindex, nofollow');
  });

  test('About\'s painting and About\'s paper outline at the one width', () => {
    const about = resolveViewBackground({ view: 'about-what-this-is' });
    const here = resolveViewBackground({ view: NOT_FOUND_VIEW });
    expect(here.url).toBe(about.url);
    expect([here.ground, here.washName, here.width]).toEqual(['wash', 'about', 'working']); // one paper for every page (the owner, 2026-12-25)
    expect([here.clean, here.paintedBelowHeader, here.scrimProfile]).toEqual([about.clean, about.paintedBelowHeader, about.scrimProfile]);
  });
});
