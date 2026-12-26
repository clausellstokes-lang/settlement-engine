// @vitest-environment node
/**
 * THE PRINTED CHAPTER DEFENCE (rows 1468 to 1476, 1509 to 1512): each paragraph of the settlement's
 * own stands once under the heading it speaks of, also where the rest of that part is absent; no
 * box, tint, coloured bar or rounded corner; labels as the page words them.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { buildPrintProse } from '../../src/domain/display/stateProse/printProse.js';
import { DefenseSecurity } from '../../src/pdf/sections/DefenseSecurity.jsx';
import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { Heading } from '../../src/pdf/primitives/Heading.jsx';
import { StatStrip } from '../../src/pdf/primitives/Dense.jsx';
import { PageChrome } from '../../src/pdf/primitives/PageChrome.jsx';
import { palette, SIZE } from '../../src/pdf/theme.js';

/**
 * Every node the chapter draws (the page's own frame left out), its functions executed.
 * @param {any} node @param {(n: any) => void} see
 */
const walk = (node, see) => {
  if (node == null || typeof node === 'boolean') return;
  if (Array.isArray(node)) { for (const n of node) walk(n, see); return; }
  see(node);
  if (typeof node !== 'object') return;
  if (node.type === PageChrome) return walk(node.props.children, see);
  if (typeof node.type === 'function') return walk(node.type(node.props), see);
  walk(node.props?.children, see);
};
const leaves = (node) => { const out = []; walk(node, (n) => { if (typeof n === 'string' || typeof n === 'number') out.push(String(n)); }); return out; };
const headings = (node) => { const out = []; walk(node, (n) => { if (n?.type === Heading) out.push(n.props.children); }); return out; };

const MOUNTS = {
  'defense.postureHeader': 'Guard assessment',
  'defense.threatAssessment': 'Threat assessment',
  'defense.armedForces': 'Armed forces and fortifications',
  'defense.wallRationale': 'Armed forces and fortifications',
  'defense.publicOrder': 'Crime and public order',
  'defense.criminalStructure': 'Crime and public order',
  'defense.supportingCapabilities': 'Supporting capabilities',
  'defense.militaryStatus': 'Active crisis',
};
const PLANTED = { defense: Object.fromEntries(Object.keys(MOUNTS).map((m) => [m, `PROSE ${m}.`])) };
let town; let vm;
beforeAll(() => {
  town = generateSettlementPipeline({ settType: 'metropolis', culture: 'germanic', selectedStresses: ['under_siege'], selectedStressesRandom: false }, null, { seed: 'defence-print-1', customContent: {} });
  vm = buildViewModel({ settlement: town, dmView: true });
}, 60000);
/** @param {any} [stateProse] @param {any} [model] */
const chapter = (stateProse = null, model = vm) => DefenseSecurity({ settlement: town, vm: model, stateProse });

/** The heading each planted paragraph stands under. @param {any} node */
const headOf = (node) => {
  const heads = new Set(Object.values(MOUNTS));
  let head = ''; const out = {};
  for (const leaf of leaves(node)) {
    if (heads.has(leaf)) head = leaf;
    const m = /^PROSE (.+)\.$/.exec(leaf);
    if (m) { expect(out[m[1]], `${m[1]} printed twice`).toBeUndefined(); out[m[1]] = head; }
  }
  return out;
};

describe('the settlement\'s own paragraphs stand under the page\'s headings', () => {
  test('each once, under the heading it speaks of', () => {
    expect(headOf(chapter(PLANTED))).toEqual(MOUNTS);
  });

  test('each once under its heading where the part itself is absent', () => {
    const bare = { ...vm, defense: { threatReadiness: [], armedForces: {} } };
    expect(headOf(chapter(PLANTED, bare))).toEqual(MOUNTS);
    // anchored: the same call with the paragraphs prints all eight headings
    expect(headings(chapter(null, bare))).toEqual(['Threat assessment', 'Armed forces and fortifications']);
  });

  test('a position this chapter has no heading for still prints, once', () => {
    const more = { defense: { ...PLANTED.defense, 'defense.other': 'A new paragraph.' } };
    expect(leaves(chapter(more)).filter((l) => l === 'A new paragraph.').length).toBe(1);
  });

  test('a born town: every position the print builds is on the page once, and no heading comes twice', () => {
    const prose = buildPrintProse(town, {});
    const want = Object.values(prose.defense || {}).filter(Boolean);
    expect(want.length).toBeGreaterThan(3);
    const drawn = chapter(prose);
    const heads = headings(drawn);
    expect(new Set(heads).size).toBe(heads.length);
    const bare = (s) => String(s).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const italic = [];
    walk(drawn, (n) => { if (n?.type && typeof n.type !== 'function' && n.props?.style?.fontStyle === 'italic' && n.props.style.fontSize === SIZE.body && want.some((w) => bare(w) === bare(leaves(n).join('')))) italic.push(n); }); // 2026-12-26: the reading size; what stands in it is read too, so no other line counts
    expect(italic.length).toBe(want.length);
  });
});

describe('the marks and labels', () => {
  test('two marks at the head, the crisis not told in the Safety mark', () => {
    const strips = [];
    walk(chapter(), (n) => { if (n?.type === StatStrip) strips.push(n.props.stats); });
    expect(strips.length).toBe(1);
    expect(strips[0].map((s) => s.label)).toEqual(['Defensive posture', 'Safety']);
    expect(town.economicState.safetyProfile.safetyLabel, 'the fixture\'s label names its crisis').toMatch(/ — /);
    expect(strips[0][1].value).toBe(town.economicState.safetyProfile.safetyLabel.split(' — ')[0]);
  });

  test('the monster response without its bracket; the structure after a colon; the kinds of crime named', () => {
    const calm = { ...vm, defense: { ...vm.defense, armedForces: { charter: [{ name: 'Adventurers\' charter hall' }] }, criminalStructure: { label: 'Diffuse Criminal Presence', note: 'A note.' }, crimeKinds: [{ type: 'Street gang activity', said: 'They gather by the well.' }, { type: 'smuggling', said: '' }] } };
    const said = leaves(chapter(null, calm));
    expect(said).toContain('Monster response');
    expect(said.join('')).toContain('Criminal structure: Diffuse criminal presence');
    const at = said.indexOf('Kinds of crime');
    expect(said.slice(at, at + 4)).toEqual(['Kinds of crime', 'Smuggling', 'Street gang activity', 'They gather by the well.']);
    expect(said).toContain('Adventurers\u2019 charter hall');
    expect(said.join('\n')).not.toMatch(/\(charter\)/i); // anchored: the group's label is on this render, four lines up
  });
});

describe('ink on the bare page', () => {
  test('no box, tint, coloured bar or rounded corner, nothing green or violet, nothing under eight points', () => {
    const GREEN_OR_VIOLET = ['#1a5a28', palette.ai];
    let seen = 0;
    walk(chapter(PLANTED), (n) => {
      const style = n?.props?.style;
      if (!style || typeof n.type === 'function') return;
      seen += 1;
      for (const key of ['borderRadius', 'borderLeft', 'borderLeftWidth', 'border', 'borderWidth']) expect(style[key], key).toBeUndefined();
      if (style.backgroundColor) expect([palette.ink, palette.second], 'only the rules are filled').toContain(style.backgroundColor);
      expect(GREEN_OR_VIOLET).not.toContain(style.color); // anchored: `seen` counts the styled nodes read
      if (style.fontSize) expect(style.fontSize).toBeGreaterThanOrEqual(8);
      // 2026-12-26: the labels stand in capitals by their style, as the site's; no other line does
      if (style.textTransform && style.textTransform !== 'none') expect(style.fontFamily).toBe('Nunito');
    });
    expect(seen).toBeGreaterThan(60);
  });
});
