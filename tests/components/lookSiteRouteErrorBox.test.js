/**
 * LOOK SITE 5, find (e): THE ROUTE'S ERROR BOX IS THE KIT'S NOTICE.
 *
 * The box a failed page draws (the route's boundary in src/App.jsx, labelled
 * `App.route`) stood as a rounded alert on a tint with a red border. By the
 * look's laws (no filled box, no rounded corner) it takes the form of the kit's
 * one notice, the clerk's note (components/generate/ClerkNote.jsx): a single
 * rubric rule at the left, no wash, no corner. Every word and every action of it
 * is unchanged.
 *
 * No test mounts the box (App is the whole shell), so this reads the source of
 * the one block between the boundary's label and its Suspense.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const src = readFileSync(resolve(process.cwd(), 'src/App.jsx'), 'utf-8');
const start = src.indexOf('label="App.route"');
const end = src.indexOf('<Suspense', start);
const block = start >= 0 && end > start ? src.slice(start, end) : '';
const boxStyle = (block.match(/role="alert"\s*style=\{\{(.*?)\}\}\s*>/s) || [])[1] || '';

describe("the route's error box (LOOK SITE 5, find (e))", () => {
  it('finds the block and the box', () => {
    expect(block.length).toBeGreaterThan(0);
    expect(boxStyle.length).toBeGreaterThan(0);
  });

  it('draws no corner, no wash and no box border', () => {
    expect(boxStyle).not.toMatch(/borderRadius/);
    expect(boxStyle).not.toMatch(/background/);
    expect(boxStyle).not.toMatch(/\bborder\s*:/);
  });

  it("stands on the clerk's note's one rubric rule at the left", () => {
    expect(boxStyle).toMatch(/borderLeft:\s*'2px solid var\(--oc-rubric\)'/);
  });

  it('keeps every word and every action', () => {
    expect(block).toContain('<RouteErrorTitle view={view} />');
    expect(block).toContain('{ROUTE_ERROR_HEADING}.');
    // STRICT J 1, row 38: the line that said what the two controls say is cut (the unit's file (b)).
    expect(block).not.toContain('Reload the page, or try again.');
    expect(block).toMatch(/onClick=\{\(\) => window\.location\.reload\(\)\}[^>]*>\s*Reload\s*</);
    expect(block).toMatch(/onClick=\{retry\}[^>]*>\s*Try again\s*</);
    expect(src).toContain("const ROUTE_ERROR_HEADING = 'This page could not be shown';");
  });
});
