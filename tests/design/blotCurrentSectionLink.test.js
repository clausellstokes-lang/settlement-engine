/** @vitest-environment jsdom */
/**
 * tests/design/blotCurrentSectionLink.test.js: THE BOOKMARK'S CURRENT SECTION LINK TURNS BLACK UNDER THE POINTER (CURES AFTER 15, item
 * (9); the chair's word of 09:54 UTC on 2026-12-19). In the bookmark's section links (`.lk-dr .lk-sl-list`) the link of the section one
 * is in (`aria-current`) took no blot under the pointer while every other link turned black: the late sheet's rule of black under the
 * pointer (`src/styles/blot.css`) left out every `[aria-current]`. The rule: black under the pointer says a thing can be pressed, and
 * this link can (it takes one to the section's head). Scope: the bookmark's list alone; every other `aria-current` (the Account's
 * list, the top bar) stays out. This file reads the rule's own selector (its `:hover` taken off) and asks the document which links
 * it reaches; the at-rest look (bold) is the list's own and is not touched.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

const code = readFileSync('src/styles/blot.css', 'utf-8').replace(/\/\*[\s\S]*?\*\//g, '');
const heads = [...code.matchAll(/([^{}]+):hover \{\s*--blot-hover-ink: var\(--oc-btn-blotchosen\);/g)].map((m) => m[1].trim());

describe('black under the pointer, the bookmark\'s current section link', () => {
  it('reaches the current section link of the bookmark\'s list, as every other link of it; no other current link', () => {
    expect(heads).toHaveLength(1);
    document.body.innerHTML = `
      <div class="lk-dr"><nav class="lk-sl-list"><ol class="lk-sl-list__entries">
        <li><a id="current" href="#a" aria-current="location">Overview</a></li><li><a id="other" href="#b">People</a></li>
      </ol></nav></div>
      <nav><button class="sf-btn" data-sf-words id="elsewhere" aria-current="page">Account</button></nav>
      <div class="lk-tabs"><a class="lk-tabs__sub" id="tab" href="#t" aria-current="page">Notes</a></div>`;
    const reached = (id) => document.getElementById(id).matches(heads[0]);
    expect(reached('current'), 'the current section link').toBe(true);
    expect(reached('other'), 'another section link').toBe(true);
    expect(reached('elsewhere'), 'a current press outside the bookmark\'s list').toBe(false);
    expect(reached('tab'), 'a current tab').toBe(false);
  });
});
