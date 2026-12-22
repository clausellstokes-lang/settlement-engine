/**
 * organicVoice.test.jsx — THE VOICE IS ONE DEVICE (ORDER 3, the chair, 2026-12-06; the owner's 2026-11-28 "all quotes are
 * added to cards and not between them or making new cards. Just for aesthetic simplicity and uniformity."). On every look
 * page, a card's quote is drawn by the one primitive (samples/look/LookPrimitives.jsx :: Voice), styled by one sheet
 * (look-voice.css), at the same offset from its card's text column and in the same computed style everywhere.
 * Each page is rendered fresh from the registry with its own stylesheets read from disk, and its cascade read in jsdom.
 */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { renderToStaticMarkup } from 'react-dom/server';
import { LOOK_SAMPLES } from '../../src/components/organic/samples/look/registry.jsx';

const VOICE_SHEET = 'src/components/organic/samples/look/look-voice.css';
const sheetsOf = (s) => s.stylesheet.map((f) => [f, readFileSync(resolve(process.cwd(), f), 'utf-8')]);
function domOf(s) {
  const css = sheetsOf(s).map(([f, t]) => `<style data-sheet="${f}">${t}</style>`).join('');
  return new JSDOM(`<!doctype html><html><head>${css}</head><body>${renderToStaticMarkup(s.render())}</body></html>`).window;
}
/** Every style rule of the page (inside @media and @container too), with the sheet it came from. */
function rulesOf(w) {
  const out = [];
  const walk = (rules, sheet) => { for (const r of rules) { if (r.selectorText) out.push({ r, sheet }); else if (r.cssRules) walk(r.cssRules, sheet); } };
  for (const sh of w.document.styleSheets) walk(sh.cssRules, sh.ownerNode.getAttribute('data-sheet'));
  return out;
}
/** What places or sets a quote: a rule that sets any of these on the voice or its parts draws it. */
const DRAWS = /^(margin|padding|text-indent|max-width|width|font|color|line-height|content|display|position|left|right|transform|border|float|letter-spacing|text-transform)/;
/** The quotes each page prints (the fixture towns: the city's three people, three tensions and one house speak; the thorp's none). */
const EXPECTED = {
  'look-people-city': 3, 'look-f3-people-city': 3, 'look-history-city': 3, 'look-f1-history-city': 3,
  'look-institutions-city-a': 1, 'look-institutions-city-b': 1, 'look-institutions-city-c': 1, 'look-f3-institutions-city': 1, // unit 7: F3 draws form B
  // the frame's six rail pages of the city mount the city's F3 Institutions page under the rail: its one house speaks on each
  // (JOIN CURES 4, 2026-12-14; each page carries the voice's sheet)
  'look-frame-rail-under-city': 1, 'look-frame-rail-ribbon-city': 1, 'look-frame-rail-draft-city': 1,
  'look-frame-rail-narrated-city': 1, 'look-frame-rail-edit-city': 1, 'look-frame-rail-running-city': 1,
};
const PROPS = ['margin-left', 'padding-left', 'text-indent', 'max-width', 'font-family', 'font-size', 'font-style', 'line-height', 'color'];
const styleOf = (w, el) => { const cs = w.getComputedStyle(el); return Object.fromEntries(PROPS.map((p) => [p, cs.getPropertyValue(p)])); };

describe('the one voice: a card\'s quote is one device on every look page', () => {
  it('every quote a look page prints is drawn by the primitive, and only the pages that print one carry its sheet', () => {
    for (const s of LOOK_SAMPLES) {
      const w = domOf(s);
      const voices = w.document.querySelectorAll('[data-look-voice]').length;
      expect(voices, s.id).toBe(EXPECTED[s.id] || 0);
      expect(s.stylesheet.includes(VOICE_SHEET), s.id).toBe(voices > 0);
      for (const v of w.document.querySelectorAll('[data-look-voice]')) {
        expect(v.className).toBe('lk-voice');
        expect(v.querySelector('.lk-voice__words')).not.toBeNull();
        expect(v.querySelector('.lk-voice__by')?.textContent || '', s.id).not.toMatch(/^[—-]/); // anchored: the byline is read on the line above
      }
    }
  }, 60_000); // TIME (RUN 2, 2026-12-22): the whole walk of the look pages takes 14 to 17 s alone

  // UNIT 2, THE VOICE, ONE AMENDMENT (the sixteenth chair, 2026-12-06): on a person's OWN card the byline under the quote
  // would repeat the name the card's head prints one line above it, so there it does not print. The rule: no byline when
  // the byline's person is the card's own person; a quote spoken by anyone else keeps its byline (History's tensions,
  // Institutions' houses and every other tab unchanged).
  it('a byline never names its own card\'s person; a quote spoken by anyone else keeps its byline', () => {
    const BYLINES = { 'look-history-city': 3, 'look-f1-history-city': 3, 'look-institutions-city-a': 1, 'look-institutions-city-b': 1, 'look-institutions-city-c': 1, 'look-f3-institutions-city': 1,
      // the frame's six rail pages of the city: the house's quote keeps its byline (JOIN CURES 4)
      'look-frame-rail-under-city': 1, 'look-frame-rail-ribbon-city': 1, 'look-frame-rail-draft-city': 1,
      'look-frame-rail-narrated-city': 1, 'look-frame-rail-edit-city': 1, 'look-frame-rail-running-city': 1 };
    const repeats = [];
    let quotes = 0;
    for (const s of LOOK_SAMPLES.filter((x) => EXPECTED[x.id])) {
      const w = domOf(s);
      let bylines = 0;
      for (const v of w.document.querySelectorAll('[data-look-voice]')) {
        quotes += 1;
        const own = v.closest('section.lk-entry')?.querySelector('.lk-entry__name')?.textContent;
        expect(own, `${s.id}: a quote outside a card`).toBeTruthy();
        const by = v.querySelector('.lk-voice__by')?.textContent;
        if (by == null) continue;
        bylines += 1;
        if (by === own || by.startsWith(`${own}, `)) repeats.push(`${s.id}: "${by}" under ${own}'s own card`);
      }
      expect(bylines, s.id).toBe(BYLINES[s.id] || 0);
    }
    expect(repeats).toEqual([]);
    expect(quotes).toBe(22); // the walk read every quote: People 3 + F3 People 3 (each on its speaker's own card), History 3 + 3, Institutions 3 + F3 Institutions 1 (unit 7: 15 -> 16), the frame's six rail pages of the city 6 (JOIN CURES 4: 16 -> 22)
  });

  it('no sheet but the voice\'s own draws a quote (no per-tab class names it)', () => {
    const seen = new Set();
    for (const s of LOOK_SAMPLES) for (const [f, t] of sheetsOf(s)) if (/lk-voice|-voice\b|blockquote/.test(t)) seen.add(f);
    expect([...seen]).toEqual([VOICE_SHEET]);
  });

  it('no rule but the voice\'s own sheet reaches a quote, its byline or its DM note (whatever its specificity)', () => {
    for (const s of LOOK_SAMPLES.filter((x) => EXPECTED[x.id])) {
      const w = domOf(s);
      const parts = [...w.document.querySelectorAll('[data-look-voice], [data-look-voice] *')];
      expect(parts.length, s.id).toBeGreaterThan(0);
      const intruders = [];
      for (const { r, sheet } of rulesOf(w)) {
        if (sheet === VOICE_SHEET) continue;
        const props = [...r.style].filter((p) => DRAWS.test(p));
        if (!props.length) continue;
        for (const sel of r.selectorText.split(',')) {
          const bare = sel.replace(/::?(before|after|first-letter|first-line|marker)\b/g, '').trim() || '*';
          let hit;
          try { hit = parts.some((el) => el.matches(bare)); } catch { hit = false; } // a selector jsdom cannot read matches nothing here
          if (hit) intruders.push(`${sheet}: ${sel.trim()} { ${props.join(', ')} }`);
        }
      }
      expect(intruders, s.id).toEqual([]);
    }
  });

  it('the quote, its byline and its DM note have one computed style, and the quote stands on its card\'s text column', () => {
    const styles = { words: new Set(), by: new Set(), voice: new Set(), dm: new Set() };
    let n = 0;
    for (const s of LOOK_SAMPLES.filter((x) => EXPECTED[x.id])) {
      const w = domOf(s);
      for (const v of w.document.querySelectorAll('[data-look-voice]')) {
        n += 1;
        styles.voice.add(JSON.stringify(styleOf(w, v)));
        styles.words.add(JSON.stringify(styleOf(w, v.querySelector('.lk-voice__words'))));
        if (v.querySelector('.lk-voice__by')) styles.by.add(JSON.stringify(styleOf(w, v.querySelector('.lk-voice__by'))));
        if (v.querySelector('.lk-voice__dm')) styles.dm.add(JSON.stringify(styleOf(w, v.querySelector('.lk-voice__dm'))));
        // Its offset from the card's text column: the card's own text beside it (a sibling) starts where it starts.
        const text = [...v.parentElement.children].find((c) => c !== v && c.tagName === 'P'); // the card's own line beside it
        expect(text, `${s.id}: the voice has no card text beside it`).toBeTruthy();
        for (const p of ['margin-left', 'padding-left', 'text-indent']) {
          const px = (el) => parseFloat(w.getComputedStyle(el).getPropertyValue(p)) || 0; // '0', '0px' and unset are one offset
          expect(px(v), `${s.id} ${p}`).toBe(px(text));
        }
      }
    }
    expect(n).toBe(Object.values(EXPECTED).reduce((a, b) => a + b, 0));
    for (const [k, set] of Object.entries(styles)) expect(set.size, `${k}: ${[...set].join(' | ')}`).toBeLessThanOrEqual(1);
    expect(styles.dm.size).toBe(1); // the liar's DM note is printed (the city's institutions) in its one form
  });
});
