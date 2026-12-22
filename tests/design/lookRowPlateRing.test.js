/**
 * LOOK 1, row L4 (the census's owner sheet, vi-2: the picture plates, `.sg-plate-ring`, a hairline and the card's fill round
 * a picture): no paper has a straight edge, so the house's ring draws no line and no fill, as the bare plate's own rule
 * already did on About's five steps; the ring keeps its room (its padding) and every plate keeps its ring element.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const css = readFileSync(resolve(process.cwd(), 'src/styles/siteGrammar.css'), 'utf8');
const ring = (css.match(/\.sg \.sg-plate-ring\s*\{([^}]*)\}/) || [])[1];

describe("the plate's ring (L4)", () => {
  it('draws no line and no fill, and keeps its room', () => {
    expect(ring, 'anchored: the ring rule').toBeTruthy();
    const decls = Object.fromEntries(ring.split(';').map((d) => d.trim()).filter(Boolean).map((d) => d.split(':').map((x) => x.trim())));
    expect(decls.border).toBe('0');
    expect(decls.background).toBe('none');
    expect(decls.padding).toBe('var(--space-1)');
  });
});
