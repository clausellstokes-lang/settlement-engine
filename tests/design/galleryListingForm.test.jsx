/** @vitest-environment jsdom */
/**
 * tests/design/galleryListingForm.test.jsx: THE LISTING'S FORM (SITE-PAGE GALLERY 12; the owner's order of 21:52 UTC on
 * 2026-12-15: the Gallery's listings formatted as Create's "Founding Worlds" are, with no boxes). One card serves the
 * list and every hub, so the card is driven alone here, and the list's own rules are read from its sheet.
 *
 * (1) NO BOX: the listing is not the kit's card (`.sg-card`, the box of ground, hairline and padding) and the page's
 *     sheet gives it no border, no ground, no shadow and no padding of its own.
 * (2) THE PICTURE STANDS IN THE KIT'S PLATE: `figure.sg-plate > .sg-plate-ring` holds the press that opens the
 *     settlement (its spoken name as before), the picture 120 px high.
 * (4) THE QUIET LINE, and the lines under the prose, parted by the Founding Worlds' own separator (' · ').
 * (5) THE DESCRIPTION comes directly under the quiet line, before the line that holds "Curated" and the figure, in the
 *     serif at the body's size and line, cut after three lines.
 * (7) THE FOOT: the kit's hairline above it; the vote with no box (no border, no fill), its type not under 14 px, its
 *     target at least 44 px; "Copy link" in the links' own form (underlined, no box).
 * (8) THE LIST: the gap between rows (48 px, the kit's step nearest 44) wider than the gap between columns (32 px).
 * A listing with no description, tags, marks or reactions draws no empty line.
 * RED on the parent (02ffcbe995107b1b106209bbdc5271fd13ed1d57): the card was the kit's boxed card, its picture not in a
 * plate, its description after the figure's line, its vote a bordered button. Plant (STATE, GALLERY 12): the plate taken
 * off reds case (2).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';

import GalleryListCard from '../../src/components/gallery/GalleryListCard.jsx';

const PAGE = readFileSync(resolve(process.cwd(), 'src/styles/galleryPage.css'), 'utf8');
const rules = (css, sel) => {
  const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return [...css.matchAll(new RegExp(`(?:^|\\n)\\s*${esc} \\{([^}]*)\\}`, 'g'))].map((m) => m[1]).join(';');
};
const FULL = {
  slug: 'dunham', name: 'Dunham', tier: 'town', terrain: 'riverside', population: 141, netVotes: 3,
  description: '<p>A market town on the ford.</p>', curated: true, aliveness: 62,
  governmentType: 'council', tags: ['trade'], reactions: { finely_wrought: 3 },
};
const card = (item) => render(
  <ul className="sg"><GalleryListCard item={item} onOpen={() => {}} onVote={() => {}} voting={false} /></ul>,
);

describe('the listing lies on the paper, in the Founding Worlds\' form', () => {
  afterEach(() => cleanup());

  it('(1) no box: not the kit\'s card, and its sheet gives it no border, ground, shadow or padding', () => {
    const { container } = card(FULL);
    const li = container.querySelector('li.gx-card');
    expect(li).not.toBeNull();
    expect(li.classList.contains('sg-card')).toBe(false);
    const own = rules(PAGE, '.sg .gx-card') + rules(PAGE, '.sg .sg-card.gx-card') + rules(PAGE, '.sg .gx-card-body');
    expect(own).toMatch(/display: flex; flex-direction: column/); // the listing's own rules are read (the anchor below)
    expect(own).not.toMatch(/border(?!-collapse)[^;]*:\s*(?!0|none)/); // anchored: own holds the listing's rules, asserted above
    expect(own).not.toMatch(/background/); // anchored: own holds the listing's rules, asserted above
    expect(own).not.toMatch(/box-shadow/); // anchored: own holds the listing's rules, asserted above
    expect(own).not.toMatch(/padding:\s*(?!0[;\s]|0$)/); // anchored: own holds the listing's rules, asserted above
  });

  it('(2) the picture stands in the kit\'s plate and ring, 120 px high, and still opens the settlement', () => {
    const { container } = card(FULL);
    const ring = container.querySelector('li.gx-card > figure.sg-plate > .sg-plate-ring');
    expect(ring).not.toBeNull();
    const press = ring.querySelector('button.gx-pic');
    expect(press.getAttribute('aria-label')).toBe('Visit Dunham');
    // its height is the sheet's, 120 px at 1440, and grows with the paper (the owner, 2026-12-25)
    expect(press.querySelector('img').style.height).toBe('var(--gx-pic-h, 120px)');
    expect(rules(PAGE, '.sg .gx-results')).toMatch(/--gx-pic-h: clamp\(120px, 8\.3vw, 200px\)/);
    expect(press.querySelector('img').style.objectFit).toBe('cover');
  });

  it('(4) the quiet line is parted by " · "', () => {
    const { container } = card(FULL);
    expect(container.querySelector('.sg-card-meta').textContent).toBe('Town · River valley · population 141'); // RE-AIMED (STRICT D, D35 to D41, the chair's ruling of 08:59 UTC): was 'River Valley'
  });

  it('(5) the description stands directly under the quiet line, before the figure\'s line, cut after three lines', () => {
    const { container } = card(FULL);
    const meta = container.querySelector('.sg-card-meta');
    const desc = container.querySelector('.gx-desc');
    expect(meta.nextElementSibling).toBe(desc);
    expect(desc.classList.contains('gx-line')).toBe(false);
    expect(rules(PAGE, '.sg .gx-desc')).toMatch(/-webkit-line-clamp: 3/);
    expect(rules(PAGE, '.sg .gx-desc')).toMatch(/font-size: max\(16px, calc\(0\.9 \* var\(--sg-text\)\)\)/); // never under 16 px, and grows with the paper (the owner, 2026-12-25)
    expect(rules(PAGE, '.sg .gx-desc')).toMatch(/line-height: 1\.5/);
  });

  // RE-AIMED (GALLERY VISITOR 1, unit (48), "Readers say"; the owner's word of 2026-12-16): was "the reactions" line "Well made 2"
  // (the fixture's 2 picks); now ONE line naming the phrase most readers picked, in the site's quotation marks, no count, from 3.
  it('(6) under the prose, the marks, the tags and "Readers say", each parted by " · ", in the quiet ink at 14 px', () => {
    const { container } = card(FULL);
    const lines = [...container.querySelectorAll('.gx-desc ~ p.gx-line')].map((p) => p.textContent);
    expect(lines).toEqual(['Curated', 'Council · Trade', 'Readers say \u201CWell made\u201D']); // RE-AIMED (51), the owner's word of 2026-12-16: was 'Curated · Living world 62'
    expect(rules(PAGE, '.sg .gx-line')).toMatch(/font-size: 14px/);
    expect(rules(PAGE, '.sg .gx-line')).toMatch(/color: var\(--oc-ink-secondary\)/);
  });

  it('(7) the foot: the kit\'s hairline above it; the vote with no box; "Copy link" in the links\' form', () => {
    const { container } = card(FULL);
    expect(rules(PAGE, '.sg .gx-card .gx-foot')).toMatch(/border-top: 1px solid var\(--oc-ink-hairline\)/);
    const vote = container.querySelector('.gx-vote');
    expect(['0', '0px', 'none'].some((v) => vote.style.border.startsWith(v) || vote.style.borderStyle === 'none')).toBe(true);
    expect(vote.style.getPropertyValue('--sf-btn-bg')).toBe('transparent');
    expect(vote.style.fontSize).toBe('inherit');
    expect(vote.style.minHeight).toBe('44px');
    expect(vote.style.minWidth).toBe('44px');
    const copy = [...container.querySelectorAll('.gx-foot button')].find((b) => b.textContent === 'Share'); // RE-AIMED (STRICT D, D87): was 'Copy link'
    expect(copy.style.textDecoration).toMatch(/underline/);
    expect(copy.style.getPropertyValue('--sf-btn-bg')).toBe('transparent');
    expect(copy.style.fontSize).toBe('inherit');
  });

  it('(8) the list: rows parted wider than columns, by the kit\'s steps', () => {
    expect(rules(PAGE, '.sg .gx-results .sg-cards')).toMatch(/gap: var\(--space-8\) var\(--space-7\)/);
  });

  it('(48) "Readers say": no line below three picks; a tie goes to the phrase first in the vocabulary; no count', () => {
    const say = (reactions) => [...card({ ...FULL, reactions }).container.querySelectorAll('p.gx-line')].map((p) => p.textContent).filter((t) => t.startsWith('Readers say'));
    expect(say({ finely_wrought: 2, map_speaks: 2 })).toEqual([]);
    cleanup();
    expect(say({ map_speaks: 4, finely_wrought: 4, worth_walking: 1 })).toEqual(['Readers say \u201CWell made\u201D']);
    cleanup();
    expect(say({ true_to_life: 9 })).toEqual(['Readers say \u201CBelievable\u201D']);
  });

  it('a listing with no description, tags, marks or reactions draws no empty line', () => {
    const { container } = card({ slug: 'bare', name: 'Bare', tier: 'town', netVotes: 0 });
    expect(container.querySelector('.gx-desc')).toBeNull();
    expect(container.querySelectorAll('p.gx-line').length).toBe(0);
    for (const el of container.querySelectorAll('li.gx-card p, li.gx-card div')) {
      if (el.closest('.sg-plate')) continue; // the plate holds the picture alone
      expect(el.textContent.trim(), el.className).not.toBe('');
    }
  });
});
