/**
 * tests/helpers/turnstileStandIn.js: a stand-in for Cloudflare's widget, driven by the test. No script is fetched
 * (jsdom loads none): the test says when the tag loads, fails or brings no widget, and when the widget answers.
 */
import { act } from '@testing-library/react';

const SCRIPT = 'script[src^="https://challenges.cloudflare.com/"]';

export function turnstileStandIn() {
  let made = 0;
  let given = 0;
  /** @type {Map<string, any>} the widgets on the page, by id, each with the options it was drawn with */
  const widgets = new Map();
  /** @type {string[]} */
  const resets = [];
  const api = {
    render(_box, options) { const id = `widget-${++made}`; widgets.set(id, options); return id; },
    reset(id) { resets.push(id); },
    remove(id) { widgets.delete(id); },
  };
  const tags = () => [...document.querySelectorAll(SCRIPT)];
  const settle = () => new Promise((done) => { queueMicrotask(() => queueMicrotask(() => queueMicrotask(done))); });
  const tell = async (say) => { await act(async () => { say(); await settle(); }); };
  const last = () => [...widgets.values()].at(-1);
  return {
    resets,
    widgets,
    tags,
    last,
    /** The tag loads and brings the widget. */
    load: () => tell(() => { /** @type {any} */ (window).turnstile = api; tags().at(-1).onload(); }),
    /** The tag loads and brings nothing. */
    loadEmpty: () => tell(() => { tags().at(-1).onload(); }),
    /** The tag does not load. */
    fail: () => tell(() => { tags().at(-1).onerror(); }),
    /** The widget answers with a token never given before. @returns {Promise<string>} */
    async answer() { const token = `token-${++given}`; await tell(() => { last().callback(token); }); return token; },
    /** The widget calls one of its other callbacks, by name. */
    call: (name) => tell(() => { last()[name](); }),
    /** The page as it was: no widget, and no tag still asked for. */
    leave() { delete /** @type {any} */ (window).turnstile; for (const tag of tags()) { tag.onerror?.(); tag.remove(); } },
  };
}
