/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const refreshMessages = vi.hoisted(() => vi.fn(async () => []));

vi.mock('../../src/hooks/useIsMobile.js', () => ({ default: () => false }));
vi.mock('../../src/components/account/OperatorMessagesProvider.jsx', () => ({
  useOperatorMessages: () => ({ unreadCount: 0, refresh: refreshMessages }),
}));

import AccountMenu from '../../src/components/AccountMenu.jsx';
import AccountNav from '../../src/components/account/AccountNav.jsx';
import { unreadMessagesLabel } from '../../src/components/account/UnreadMessageBadge.jsx';
import { layoutArrow } from '../../src/components/nav/arrowGeometry.js';

// The account lives on the painted arrow's blank plate (owner orders 2026-09-16), laid out
// for a page width; its accessible name is the visible name, then "Account menu" (FIXES 2, census row iii-63).
const layout = layoutArrow({ clientWidth: 1440, full: true });

afterEach(() => {
  cleanup();
  refreshMessages.mockClear();
});

describe('AccountMenu operator-message badge', () => {
  it('caps at (9+), carries the actual count in names, and stands in the plate and in the open menu', () => {
    const onMessages = vi.fn();
    render(<AccountMenu layout={layout} isAnon={false} displayName="Alice" unreadCount={12} onMessages={onMessages} />);

    const trigger = screen.getByRole('button', { name: 'Alice, Account menu, 12 unread messages' });
    expect(trigger.querySelectorAll('[data-operator-unread-badge="true"]')).toHaveLength(1);
    expect(screen.getByText('(9+)').getAttribute('aria-hidden')).toBe('true');

    fireEvent.click(trigger);
    expect(refreshMessages).toHaveBeenCalledTimes(1);
    // RE-AIMED (MESSAGES 2, 2026-12-23): the number stands after the name while the menu is open, so the plate does not move
    expect(trigger.querySelectorAll('[data-operator-unread-badge="true"]')).toHaveLength(1);
    const messages = screen.getByRole('menuitem', { name: 'Messages, 12 unread messages' });
    expect(messages.querySelector('[data-operator-unread-badge="true"]')).toBeTruthy();
    expect(screen.getAllByText('(9+)')).toHaveLength(2);

    fireEvent.click(messages);
    expect(onMessages).toHaveBeenCalledTimes(1);
  });

  // MESSAGES 2: the number at 0, 1, 9 and 10 in the plate, in the menu and in the account page's list; plain ink, no circle
  it.each([[0, null], [1, '(1)'], [9, '(9)'], [10, '(9+)']])('%i unread reads %s in each place', (count, words) => {
    render(<><AccountMenu layout={layout} isAnon={false} displayName="Alice" unreadCount={count} /><AccountNav section="profile" setSection={() => {}} unreadCount={count} /></>);
    fireEvent.click(screen.getByRole('button', { name: /^Alice, Account menu/ }));
    const label = unreadMessagesLabel('Messages', count);
    const places = [screen.getByRole('button', { name: /^Alice, Account menu/ }), screen.getByRole('menuitem', { name: label }), document.querySelector('nav a[href*="messages"], nav button[aria-label^="Messages"]')];
    for (const place of places) {
      const number = place.querySelector('[data-operator-unread-badge="true"]');
      expect(number ? number.textContent : null).toBe(words);
      if (number) {
        expect(number.style.borderRadius).toBe('');
        expect(number.style.color).toBe('');
      }
    }
  });

  it('a long name is shortened, the number never', () => {
    render(<AccountMenu layout={layout} isAnon={false} displayName="Bartholomew of the Long Northern Marches" unreadCount={12} />);
    expect(screen.getByRole('button', { name: /Account menu, 12 unread messages$/ }).textContent).toMatch(/\(9\+\)$/);
  });

  it.each([['Sign in', { isAnon: true }], ['Peggy', { isAnon: false, displayName: 'Peggy' }]])('"%s" clips sideways alone: the box has room for a g, and gives it back', (words, props) => {
    render(<AccountMenu layout={layout} {...props} />);
    const { style } = screen.getByText(words);
    expect(style.overflow).toBe('hidden');
    expect(style.paddingBlock).toBe('0.25em');
    expect(style.marginBlock).toBe('-0.25em');
  });

  it('renders no empty badge at either render point', () => {
    render(<AccountMenu layout={layout} isAnon={false} displayName="Alice" unreadCount={0} />);
    const trigger = screen.getByRole('button', { name: 'Alice, Account menu' });
    expect(document.querySelector('[data-operator-unread-badge="true"]')).toBeNull();
    fireEvent.click(trigger);
    expect(document.querySelector('[data-operator-unread-badge="true"]')).toBeNull();
    expect(screen.getByRole('menuitem', { name: 'Messages' })).toBeTruthy();
  });
});
