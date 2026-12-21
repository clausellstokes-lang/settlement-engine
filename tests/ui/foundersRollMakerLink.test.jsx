/** @vitest-environment jsdom */
/**
 * tests/ui/foundersRollMakerLink.test.jsx: THE ABOUT PAGE'S CREDITS NAME EACH FOUNDER BY ONE LINK (MAKERS 1, (d) and (e)).
 * founders_roll serves the public name; each is ONE link to `/gallery/by/<public name>`.
 */
import { describe, test, expect, afterEach, vi } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

const rpc = vi.fn();
vi.mock('../../src/lib/supabase.js', () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
afterEach(cleanup);

describe('the About page\'s credits', () => {
  test('each founder\'s public name is one link to their settlements', async () => {
    rpc.mockResolvedValue({ data: [{ name: 'Ashen_Quill' }, { name: 'Ben_Hill' }], error: null });
    const Roll = (await import('../../src/components/howto/FoundersRoll.jsx')).default;
    const { container } = render(<Roll />);
    await screen.findByText('Ben_Hill');
    const items = [...container.querySelectorAll('li')];
    expect(items.map((li) => li.textContent)).toEqual(['Ashen_Quill', 'Ben_Hill']);
    expect(items.map((li) => [...li.querySelectorAll('a')].map((a) => a.getAttribute('href')))).toEqual([['/gallery/by/Ashen_Quill'], ['/gallery/by/Ben_Hill']]);
  });

  // READER 1's rule: the roll takes the served public name alone; a row with none and a display name shaped like one: no link
  test('a row with no public name and a display name shaped like one: no link', async () => {
    rpc.mockResolvedValue({ data: [{ name: '', display_name: 'Ashen_Quill', external_name: '' }, { name: 'Ben_Hill' }], error: null });
    const Roll = (await import('../../src/components/howto/FoundersRoll.jsx')).default;
    const { container } = render(<Roll />);
    await screen.findByText('Ben_Hill');
    expect([...container.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual(['/gallery/by/Ben_Hill']);
    expect(container.textContent).not.toContain('Ashen_Quill'); // anchored: the roll is found above
  });
});
