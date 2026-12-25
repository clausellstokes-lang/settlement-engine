/** @vitest-environment jsdom */
/**
 * brokenPageTold.test.jsx - A PAGE OF A SETTLEMENT THAT BREAKS SAYS WHICH ONE IT IS, and "Try again" really tries again.
 *
 * The real boundary and the real reporter; the reports are read off the wire. The dossier's own wiring (OutputContainer.jsx, GalleryPage.jsx,
 * SettlementDossierHero.jsx) hands the kind and the seed, which the last case reads there.
 */
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Suspense } from 'react';
import { readFileSync } from 'node:fs';
import { catchReports } from '../helpers/reportsSent.js';

const SEED = 'mox1k2x4001a1b2c3d4e5f6g';
const LAST = 'mox1k2x4002a1b2c3d4e5f6g';
/** @type {ReturnType<typeof catchReports>} */ let sent;
/** @type {any} */ let Boundary; /** @type {any} */ let Whole; /** @type {any} */ let lazyAgain;
beforeEach(async () => {
  vi.resetModules();
  sent = catchReports();
  const reporter = await import('../../src/lib/errorReporter.js');
  reporter.setCrashForensics(() => ({ seed: LAST }));
  Boundary = (await import('../../src/components/FeatureErrorBoundary.jsx')).default;
  Whole = (await import('../../src/components/dossier/WholeDossier.jsx')).default;
  ({ lazyAgain } = await import('../../src/lib/lazyAgain.js'));
});
afterEach(cleanup);
const Broken = ({ error = new TypeError('Marlow Quill has no name') }) => { throw error; };

describe('a page that throws', () => {
  test('one report, with this settlement\'s seed and not the last one\'s; the visitor reads the line that stands there', () => {
    render(<Boundary kind="dossier.page.power" seed={SEED} fallbackTitle="This part of the settlement did not open."><Broken /></Boundary>);
    expect(screen.getByRole('alert').textContent).toBe('This part of the settlement did not open.Try again');
    expect(sent.bodies().map((r) => [r.kind, r.forensics.seed])).toEqual([['dossier.page.power', SEED]]);
    expect(sent.wire[0]).not.toMatch(/Marlow|Quill/);
  });

  test('a shared copy names no settlement, though the store still holds the visitor\'s own', () => {
    render(<Boundary kind="dossier.shared" seed={null}><Broken /></Boundary>);
    expect(sent.bodies()[0].forensics).toEqual({});
  });

  test('a dossier that breaks as a whole goes on to the boundary beyond, and is told once, as its own', () => {
    const { container } = render(<Boundary kind="react.render.route" fallback={<p>The page beyond</p>}><Whole settlement={{ _seed: SEED }}><Broken /></Whole></Boundary>);
    expect(container.textContent).toBe('The page beyond');
    expect(sent.bodies().map((r) => [r.kind, r.forensics.seed])).toEqual([['dossier.body', SEED]]);
  });
});

describe('a part whose file did not arrive', () => {
  test('is no broken settlement, and "Try again" asks for the file again; one that arrived is never asked for twice', async () => {
    let asked = 0;
    const Late = lazyAgain(async () => {
      asked += 1;
      if (asked === 1) throw new TypeError('Failed to fetch dynamically imported module: https://site.test/assets/PowerTab-1.js');
      return { default: () => <p>The powers</p> };
    });
    const { rerender } = render(<Suspense fallback={null}><Boundary kind="dossier.page.power" seed={SEED} resetKeys={['a']}><Late /></Boundary></Suspense>);
    await act(async () => {});
    expect(screen.getByRole('button', { name: 'Try again' })).toBeTruthy();
    expect(sent.bodies().map((r) => r.kind)).toEqual(['late_part']);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Try again' })); });
    expect(screen.getByText('The powers')).toBeTruthy();
    rerender(<Suspense fallback={null}><Boundary kind="dossier.page.power" seed={SEED} resetKeys={['b']}><p>x</p></Boundary></Suspense>);
    rerender(<Suspense fallback={null}><Boundary kind="dossier.page.power" seed={SEED} resetKeys={['a']}><Late /></Boundary></Suspense>);
    expect(screen.getByText('The powers')).toBeTruthy(); // drawn at once
    expect(asked).toBe(2);
  });

  test('another page and back asks for it again too', async () => {
    let asked = 0;
    const Late = lazyAgain(async () => { asked += 1; if (asked === 1) throw new TypeError('Failed to fetch dynamically imported module: x'); return { default: () => <p>The powers</p> }; });
    const at = (/** @type {string} */ tab) => <Suspense fallback={null}><Boundary kind="dossier.page.power" seed={SEED} resetKeys={[tab]}>{tab === 'power' ? <Late /> : <p>The story</p>}</Boundary></Suspense>;
    const { rerender } = render(at('power'));
    await act(async () => {});
    await act(async () => { rerender(at('history')); });
    expect(screen.getByText('The story')).toBeTruthy();
    await act(async () => { rerender(at('power')); });
    expect(screen.getByText('The powers')).toBeTruthy();
  });
});

test('each boundary round a settlement hands its kind and the seed of the one on the screen', () => {
  const read = (/** @type {string} */ file) => readFileSync(`src/components/${file}`, 'utf8');
  expect(read('OutputContainer.jsx')).toContain('seed={rawSettlement._seed ?? null}');
  expect(read('OutputContainer.jsx')).toContain('`dossier.page.${pageCode(selectedTab)}`');
  expect(read('GalleryPage.jsx')).toMatch(/kind="dossier\.shared"\s+seed=\{null\}/);
  expect(read('settlementDetail/SettlementDossierHero.jsx')).toContain('kind="dossier.body" seed={settlement._seed ?? null}');
  expect(read('settlementDetail/SettlementDossierHero.jsx')).toContain('The settlement did not open. Reload the page.');
});
