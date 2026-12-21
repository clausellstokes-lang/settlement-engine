/** @vitest-environment jsdom */
/**
 * staleDeployNotice.test.jsx - the "a new version is live" strip.
 *
 * Pins: silent until the recovery raises it; shows when raised BEFORE mount (the
 * recovery can fire during boot, before React renders); shows when the event
 * arrives after mount; the Reload control reloads and Dismiss hides; the words are
 * literals with no em dash, and the notice never imports the copy register (the
 * register is a lazy chunk, and importing it from this eager component once dragged
 * it into the entry chunk, over every first-paint budget).
 */
import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import StaleDeployNotice, { STALE_DEPLOY_COPY } from '../../src/components/StaleDeployNotice.jsx';
import { STALE_DEPLOY_EVENT } from '../../src/lib/staleDeploy.js';
import { t } from '../../src/copy/index.js';

const EM_DASH = String.fromCharCode(0x2014);

describe('StaleDeployNotice', () => {
  afterEach(() => cleanup());

  it('renders nothing until the recovery raises it', () => {
    const { container } = render(<StaleDeployNotice isShown={() => false} />);
    expect(container.innerHTML).toBe('');
    expect(screen.queryByRole('alert')).toBe(null);
  });

  it('shows when raised before it mounted', () => {
    render(<StaleDeployNotice isShown={() => true} />);
    expect(screen.getByRole('alert').textContent).toContain(STALE_DEPLOY_COPY.message);
  });

  it('shows when the event arrives after mount', () => {
    let raised = false;
    render(<StaleDeployNotice isShown={() => raised} />);
    expect(screen.queryByRole('alert')).toBe(null);
    act(() => {
      raised = true;
      window.dispatchEvent(new CustomEvent(STALE_DEPLOY_EVENT));
    });
    expect(screen.getByRole('alert')).toBeTruthy();
  });

  it('Reload reloads; Not now hides without reloading', () => {
    expect(STALE_DEPLOY_COPY.dismiss).toBe('Not now'); // NOT FOUND 1, unit (n5): was 'Dismiss'
    const reload = vi.fn();
    render(<StaleDeployNotice isShown={() => true} reload={reload} />);
    fireEvent.click(screen.getByRole('button', { name: STALE_DEPLOY_COPY.reload }));
    expect(reload).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: STALE_DEPLOY_COPY.dismiss }));
    expect(screen.queryByRole('alert')).toBe(null);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('its words carry no em dash, and the hero message is registered', () => {
    for (const [key, text] of Object.entries(STALE_DEPLOY_COPY)) {
      expect(text, key).toBeTruthy();
      expect(text.includes(EM_DASH), `${key} has an em dash`).toBe(false);
    }
    const hero = t('errors.forgeUpdated');
    expect(hero).not.toBe('errors.forgeUpdated');
    expect(hero.includes(EM_DASH)).toBe(false);
  });

  it('the notice never imports the copy register (it must stay out of the entry chunk)', () => {
    const source = readFileSync(join(process.cwd(), 'src/components/StaleDeployNotice.jsx'), 'utf8');
    expect(/from ['"][./]*copy\//.test(source), 'StaleDeployNotice imports src/copy').toBe(false);
    expect(source.includes('lib/staleDeploy.js'), 'the import scan read the real notice source').toBe(true);
  });

  // NOT FOUND 1, unit (n5): a strip of paper in the same place, its top torn by the site's own seeded mask, "Reload" a
  // sepia blot (the page under it keeps its one gold); every press, its event and its flag as before (above).
  it('is a strip of paper whose Reload is the sepia blot', () => {
    render(<StaleDeployNotice isShown={() => true} />);
    const strip = screen.getByRole('alert');
    expect(strip.className).toBe('sf-stale-strip');
    expect(strip.style.position).toBe('fixed');
    expect(strip.style.bottom).toBe('0px');
    expect(strip.style.background).toContain('--sem-page-bg');
    const reload = screen.getByRole('button', { name: STALE_DEPLOY_COPY.reload });
    expect(reload.style.getPropertyValue('--blot-ink')).toBe('var(--oc-btn-blotsepia)');
  });

  it('its torn top is the generator\'s own strip mask, letter for letter (never a new hand-made edge)', async () => {
    const { outline } = await import('../../scripts/generate-wash-outlines.mjs');
    const generated = outline('about').css.match(/--wash-strip: url\("[^"]+"\);/)[0];
    const sheet = readFileSync(join(process.cwd(), 'src/styles/staleDeployNotice.css'), 'utf8');
    expect(sheet).toContain(generated);
    expect(sheet).toMatch(/\.sf-stale-strip::before\s*\{[^}]*mask: var\(--wash-strip\)/s);
  });
});
