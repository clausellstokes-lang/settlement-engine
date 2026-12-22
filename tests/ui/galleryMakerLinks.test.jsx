/** @vitest-environment jsdom */
/**
 * tests/ui/galleryMakerLinks.test.jsx: A PERSON'S NAME AS ONE LINK TO THEIR SETTLEMENTS (MAKERS 1, (d) and (e)).
 * Every place a person's public name (or their picture beside it) is drawn for others to read is ONE link to
 * `/gallery/by/<public name>`, holding the picture and the name together where they sit together (one stop for the
 * keyboard), in the site's existing link form. Never a link: "Creator", "A DM", a removed comment, an @name inside a
 * comment's own words, the signed-in person's own name.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';

const nav = vi.hoisted(() => ({ navigate: vi.fn(), navigatePath: vi.fn() }));
vi.mock('../../src/hooks/useRoute.js', async (orig) => ({ ...(await orig()), ...nav }));

const { default: MakerLink, linksToMaker } = await import('../../src/components/gallery/MakerLink.jsx');
const { default: DossierBar } = await import('../../src/components/organic/DossierBar.jsx');

afterEach(() => { cleanup(); vi.clearAllMocks(); });

/** Every link in `root` to a person's page, as [text, href]. */
const makerLinks = (root) => [...root.querySelectorAll('a[href^="/gallery/by/"]')].map((a) => [a.textContent, a.getAttribute('href')]);

describe('the one link', () => {
  test('a public name: one link to the person\'s page; a plain click opens it in place, a modified click is the browser\'s', () => {
    const { container } = render(<MakerLink name="Ashen_Quill" />);
    expect(makerLinks(container)).toEqual([['Ashen_Quill', '/gallery/by/Ashen_Quill']]);
    const a = container.querySelector('a');
    fireEvent.click(a);
    expect(nav.navigate).toHaveBeenCalledWith('gallery', { params: { maker: 'Ashen_Quill' } });
    nav.navigate.mockClear();
    fireEvent.click(a, { metaKey: true });
    expect(nav.navigate).not.toHaveBeenCalled();
  });

  test('never a link: "Creator", "A DM", a name that breaks the rule, nothing', () => {
    for (const label of ['Creator', 'A DM', 'Zqmaker Name', 'ab', '', null, undefined]) {
      const { container } = render(<span data-probe>{'x'}<MakerLink name={label}>{label || 'none'}</MakerLink></span>);
      expect(container.querySelector('[data-probe]'), String(label)).toBeTruthy();
      expect(container.querySelector('a'), String(label)).toBeNull(); // anchored: the probe is found on the line above
      expect(linksToMaker(label)).toBe(false);
      cleanup();
    }
  });
});

describe('the maker\'s line: the bar wraps the name and the picture in the link its host hands', () => {
  const bar = (name) => render(
    <DossierBar settlement={{ name: 'Zqsettle', tier: 'town', population: 900 }} readOnly
      visit={{ maker: { name, mark: <span data-testid="pic">P</span>, link: (inner) => <MakerLink name={name} className="lk-db__endlink">{inner}</MakerLink> }, end: [], facts: [] }} />,
  );

  test('the name and the picture together: ONE link, one stop for the keyboard; "by" stays outside it', () => {
    const { container } = bar('Ashen_Quill');
    const line = container.querySelector('.lk-db__maker');
    expect(line.textContent).toBe('byAshen_QuillP');
    const links = line.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe('/gallery/by/Ashen_Quill');
    expect(links[0].querySelector('.lk-db__makername').textContent).toBe('Ashen_Quill');
    expect(links[0].querySelector('[data-testid="pic"]')).toBeTruthy();
    expect(links[0].className).toBe('lk-db__endlink'); // the bar's existing link form
    expect(line.querySelector('.lk-db__by').closest('a')).toBeNull(); // anchored: the link is found above
  });

  test('a name that is not a public name stands as it was, unlinked', () => {
    const { container } = bar('Zqmaker Name');
    const line = container.querySelector('.lk-db__maker');
    expect(line.textContent).toBe('byZqmaker NameP');
    expect(line.querySelector('a')).toBeNull(); // anchored: the line is read on the line above
  });
});
