/** @vitest-environment jsdom */
/**
 * tests/ui/partyLinkMakerLink.test.jsx: THE PLAYERS' LINK PAGE NAMES ITS MAKER BY ONE LINK (MAKERS 1, (d) and (e); the chair's
 * second message, point 3). "Shared with the players by {name}": the maker's public name is ONE link to
 * `/gallery/by/<public name>`, in the line's own ink; a label that is no public name stays a word; the maker's own preview of
 * the page draws the name unlinked.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/components/PublicDossierView.jsx', () => ({ default: () => <div data-testid="dossier-body" /> }));
afterEach(cleanup);

const dossier = (authorName) => ({ id: 'd1', slug: 'u'.repeat(42), name: 'Saltmoor', settlement: { name: 'Saltmoor' }, unlisted: true, authorName });
const mount = async (name, more = {}) => {
  const PartyLinkView = (await import('../../src/components/PartyLinkView.jsx')).default;
  return render(<PartyLinkView dossier={dossier(name)} auth={null} onReport={() => {}} reportBusy={false} {...more} />);
};

describe('the players\' link page', () => {
  test('the maker\'s public name: one link, in the line\'s own ink', async () => {
    const { container } = await mount('Ashen_Quill');
    const line = screen.getByText(/Shared with the players by/);
    expect(line.textContent).toBe('Shared with the players by Ashen_Quill. This private link is not listed in the Gallery.');
    const links = container.querySelectorAll('a[href^="/gallery/by/"]');
    expect(links).toHaveLength(1);
    expect([links[0].textContent, links[0].getAttribute('href'), links[0].style.color]).toEqual(['Ashen_Quill', '/gallery/by/Ashen_Quill', 'inherit']);
  });

  test('never a link: a label that is no public name, "Creator", or the maker\'s own preview', async () => {
    for (const [name, more] of [['The Owner', {}], ['Creator', {}], ['Ashen_Quill', { preview: { acts: [], barWord: 'Preview' } }]]) {
      const { container } = await mount(name, more);
      expect(screen.getByText(new RegExp(`Shared with the players by ${name}\\.`))).toBeTruthy();
      expect(container.querySelector('a[href^="/gallery/by/"]'), name).toBeNull(); // anchored: the line is found above
      cleanup();
    }
  });
});
