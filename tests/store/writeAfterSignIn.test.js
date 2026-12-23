/** @vitest-environment jsdom */
/**
 * writeAfterSignIn.test.js: "Write a message" pressed signed out on a person's page in the Gallery (MESSAGES 3): the sign-in done,
 * the writing page follows with the name filled in, once.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { registerAuthIntentHandlers } from '../../src/store/index.js';
import { INTENTS, _resetForTests, consume, readPending, registerHandler, setPending } from '../../src/lib/authIntents.js';

const here = () => window.location.pathname + window.location.search;
beforeEach(() => { _resetForTests(); registerAuthIntentHandlers({ registerHandler, INTENTS }); window.scrollTo = () => {}; window.history.replaceState(null, '', '/gallery/by/Ashen_Quill'); });
afterEach(() => { _resetForTests(); window.history.replaceState(null, '', '/'); });

describe('after the sign-in', () => {
  it('the writing page with the name, and nothing waits any more', async () => {
    setPending(INTENTS.WRITE_MESSAGE, { name: 'Ashen_Quill' });
    await consume({ user: { id: 'u1' } });
    expect(here()).toBe('/account?section=messages&to=Ashen_Quill');
    expect(readPending()).toBeNull();
  });
  it('a thing that is no public name leads nowhere, and is let go', async () => {
    setPending(INTENTS.WRITE_MESSAGE, { name: '../../admin' });
    await consume({ user: { id: 'u1' } });
    expect(here()).toBe('/gallery/by/Ashen_Quill');
    expect(readPending()).toBeNull();
  });
});
