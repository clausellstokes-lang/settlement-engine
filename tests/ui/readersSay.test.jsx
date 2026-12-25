/** @vitest-environment jsdom */
/**
 * tests/ui/readersSay.test.jsx: "READERS SAY" ON A GALLERY SETTLEMENT'S PAGE (GALLERY VISITOR 1, unit (48); the owner's words of
 * 2026-12-16; the twenty-first chair's message of 06:36 UTC, (e) and (f)).
 * The section's title; the one line of the top three picks with their counts, parted by the middle dot, fewer where fewer were
 * picked, "No reader has picked a phrase yet." where none was, ties by the vocabulary's order; "Add yours" for a signed-in reader who is not the maker,
 * unfolding the six phrases with the reader's own pick pressed; "Sign in to add yours" signed out; nothing for the maker.
 */
import { afterEach, describe, expect, test, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import ReadersSay, { topPicks } from '../../src/components/gallery/ReadersSay.jsx';

afterEach(cleanup);
const line = (c) => c.container.querySelector('.gv-readers__line').textContent;

describe('Readers say', () => {
  test('the title, and the top three picks with their counts, most first, parted by the middle dot', () => {
    const c = render(<ReadersSay state={{ counts: { finely_wrought: 12, steeped_history: 7, worth_walking: 5, map_speaks: 1 } }} signedIn={false} isMaker={false} onPick={vi.fn()} onSignIn={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Readers say' })).toBeTruthy();
    expect(line(c)).toBe('Well made 12 · Good history 7 · Worth exploring 5');
  });

  test('fewer where fewer were picked; "No reader has picked a phrase yet." where none was; a tie by the vocabulary\'s order', () => {
    let c = render(<ReadersSay state={{ counts: { map_speaks: 2 } }} signedIn isMaker={false} onPick={vi.fn()} onSignIn={vi.fn()} />);
    expect(line(c)).toBe('Good map 2');
    cleanup();
    c = render(<ReadersSay state={{ counts: {} }} signedIn isMaker={false} onPick={vi.fn()} onSignIn={vi.fn()} />);
    expect(line(c)).toBe('No reader has picked a phrase yet.');
    expect(topPicks({ map_speaks: 3, worth_walking: 3 }).map((r) => r.key)).toEqual(['worth_walking', 'map_speaks']);
  });

  test('signed out: "Sign in to add yours" opens the sign-in pop-up by the host\'s press; no phrase is offered', () => {
    const onSignIn = vi.fn();
    render(<ReadersSay state={{}} signedIn={false} isMaker={false} onPick={vi.fn()} onSignIn={onSignIn} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sign in to add yours' }));
    expect(onSignIn).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Add yours' })).toBeNull();
    expect(screen.queryByRole('group', { name: 'Readers say' })).toBeNull();
  });

  test('signed in, not the maker: "Add yours" unfolds the six phrases; the reader\'s own pick is pressed; a press picks', () => {
    const onPick = vi.fn();
    render(<ReadersSay state={{ counts: { steeped_history: 1 }, mine: { steeped_history: true } }} signedIn isMaker={false} onPick={onPick} onSignIn={vi.fn()} />);
    expect(screen.queryByRole('group', { name: 'Readers say' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Add yours' }));
    const group = screen.getByRole('group', { name: 'Readers say' });
    const presses = within(group).getAllByRole('button');
    expect(presses.map((b) => b.textContent)).toEqual(['Believable', 'Good history', 'Good map', "I\u2019d run a campaign here", 'Well made', 'Worth exploring']); // LISTS 135: A to Z
    expect(presses.map((b) => b.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false', 'false', 'false', 'false']);
    fireEvent.click(presses[2]); // "Good map"
    expect(onPick).toHaveBeenCalledWith('map_speaks');
  });

  test('the maker: no press at all, the line alone', () => {
    render(<ReadersSay state={{ counts: { true_to_life: 4 } }} signedIn isMaker onPick={vi.fn()} onSignIn={vi.fn()} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.getByText('Believable 4')).toBeTruthy();
  });

  test('until the reader\'s own pick is known the phrases rest and no line is drawn; where the read failed they are free, and no line says that none was picked', () => {
    const onPick = vi.fn();
    const props = { signedIn: true, isMaker: false, onPick, onSignIn: vi.fn() };
    const { container, rerender } = render(<ReadersSay state={null} {...props} />);
    fireEvent.click(screen.getByRole('button', { name: 'Add yours' }));
    const phrases = () => within(screen.getByRole('group', { name: 'Readers say' })).getAllByRole('button');
    expect(phrases().every((b) => /** @type {HTMLButtonElement} */ (b).disabled)).toBe(true);
    expect(container.querySelector('.gv-readers__line')).toBeNull();
    rerender(<ReadersSay state={{ counts: null, mine: {} }} {...props} />);
    expect(phrases().some((b) => /** @type {HTMLButtonElement} */ (b).disabled)).toBe(false);
    expect(container.querySelector('.gv-readers__line')).toBeNull();
    fireEvent.click(phrases()[0]);
    expect(onPick).toHaveBeenCalledTimes(1);
  });
});
