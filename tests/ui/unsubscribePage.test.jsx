/** @vitest-environment jsdom */
/**
 * unsubscribePage.test.jsx: the page a letter's unsubscribe link opens. It sends nothing until its
 * button is pressed; what it says after is what the function answered.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import UnsubscribePage from '../../src/components/UnsubscribePage.jsx';

const TOKEN = '11111111-1111-4111-8111-111111111111';
const open = (hash) => { window.history.replaceState({}, '', `/unsubscribe${hash}`); render(<UnsubscribePage />); };
const heading = () => screen.getByRole('heading', { level: 1 }).textContent;
const press = () => fireEvent.click(screen.getByRole('button', { name: 'Unsubscribe' }));
let sent;

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://project.test/');
  sent = [];
});
afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
const answer = (reply) => vi.stubGlobal('fetch', vi.fn(async (url, init) => { sent.push({ url: String(url), ...init }); return reply(); }));

describe('the unsubscribe page', () => {
  it('opens on its question and sends nothing until the button is pressed', async () => {
    answer(() => ({ status: 200 }));
    open(`#token=${TOKEN}&category=product_updates`);
    expect(heading()).toBe('Unsubscribe from product updates');
    screen.getByText('You will get no more emails about new features. Notices about your account are still sent.');
    expect(sent).toEqual([]);
    press();
    await screen.findByText('You will get no more emails of this kind. Messages already in your account stay there.');
    expect(heading()).toBe('You are unsubscribed');
    expect(screen.queryByRole('button')).toBeNull();
    expect(sent).toEqual([{
      url: `https://project.test/functions/v1/unsubscribe?token=${TOKEN}&category=product_updates`, method: 'POST',
    }]);
  });

  it('a link the function does not know says so', async () => {
    for (const status of [400, 404]) {
      answer(() => ({ status }));
      open(`#token=${TOKEN}&category=product_updates`);
      press();
      await screen.findByText('Choose which emails you get in Account, under Preferences.');
      expect(heading()).toBe('This link does not work');
      expect(screen.queryByRole('button')).toBeNull();
      cleanup();
    }
  });

  it('a link with no token says so at once and sends nothing', () => {
    answer(() => ({ status: 200 }));
    open('');
    expect(heading()).toBe('This link does not work');
    expect(screen.queryByRole('button')).toBeNull();
    expect(sent).toEqual([]);
  });

  it('any other answer, or none, says the person is still subscribed, and the button stands', async () => {
    for (const reply of [() => ({ status: 503 }), () => { throw new TypeError('offline'); }]) {
      answer(reply);
      open(`#token=${TOKEN}&category=product_updates`);
      press();
      await screen.findByText('Your preference was not changed. Change it in Account, under Preferences.');
      expect(heading()).toBe('You are still subscribed');
      expect(screen.getByRole('button', { name: 'Unsubscribe' }).disabled).toBe(false);
      cleanup();
    }
  });
});
