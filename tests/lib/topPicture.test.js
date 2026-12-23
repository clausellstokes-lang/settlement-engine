// @vitest-environment jsdom
/**
 * tests/lib/topPicture.test.js: THE PICTURE AT THE TOP OF A PAGE (the owner's order of 2026-12-23; src/lib/topPicture.js).
 * The law of the slide, what may never start it, and that nothing it hears is ever cancelled. The painted page itself is
 * read by e2e/top-picture.spec.js.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearFor, innerCanGoUp, mayPull, pullFor, slideFor, startTopPicture } from '../../src/lib/topPicture.js';

let still = false;
let stop = () => {};
/** The clock and the frames, by hand. */
let now = 1000;
let queue = [];
const run = (ms) => { for (let t = 0; t < ms; t += 16) { now += 16; const q = queue; queue = []; q.forEach((f) => f(now)); } };
const $ = (s) => document.querySelector(s);

beforeEach(() => {
  still = false; now = 1000; queue = [];
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.stubGlobal('requestAnimationFrame', (f) => queue.push(f));
  vi.stubGlobal('cancelAnimationFrame', () => { queue = []; });
  vi.stubGlobal('matchMedia', (q) => ({ matches: /reduced-motion/.test(q) ? still : /80rem/.test(q) }));
  window.scrollY = 0;
  document.body.innerHTML = `<div class="parchment-bg page-wash"><header id="head">h</header>
    <main id="main-content"><p id="words">words</p><aside class="lk-dr">box</aside>
    <div id="list" style="overflow-y:auto"><span id="line">line</span></div>
    <div style="position:fixed"><span id="over">over</span></div></main></div><div id="outside">x</div>`;
  stop = startTopPicture();
});
afterEach(() => { stop(); vi.restoreAllMocks(); vi.unstubAllGlobals(); document.body.innerHTML = ''; });

const wheel = (sel, init) => { const e = new WheelEvent('wheel', { bubbles: true, cancelable: true, ...init }); $(sel).dispatchEvent(e); return e; };
const touch = (type, sel, x, y, n = 1) => {
  const e = new Event(type, { bubbles: true, cancelable: true });
  e.touches = type === 'touchend' || type === 'touchcancel' ? [] : Array.from({ length: n }, () => ({ clientX: x, clientY: y }));
  $(sel).dispatchEvent(e); return e;
};
const slide = () => parseFloat(($('main').style.translate || '0 0').split(' ')[1]);

describe('the law of the slide', () => {
  it('starts at nothing, grows with a phone\'s resistance and never reaches its end', () => {
    const d = 630;
    expect([slideFor(0, d), slideFor(-40, d), slideFor(100, 0)]).toEqual([0, 0, 0]);
    expect(slideFor(100, d)).toBeCloseTo((1 - 1 / ((100 * 0.55) / d + 1)) * d, 9);
    expect(slideFor(200, d) - slideFor(100, d)).toBeLessThan(slideFor(100, d));
    expect(slideFor(1e7, d)).toBeLessThan(d);
    expect(slideFor(1e7, d)).toBeGreaterThan(d * 0.99);
  });
  it('its inverse gives the pull that holds the sheet where it is', () => {
    for (const p of [1, 80, 573, 4000]) expect(pullFor(slideFor(p, 630), 630)).toBeCloseTo(p, 5);
    expect(pullFor(0, 630)).toBe(0);
  });
  it('the picture is wholly clear at a third of the way', () => {
    expect([clearFor(0, 630), clearFor(105, 630), clearFor(210, 630), clearFor(400, 630)]).toEqual([0, 0.5, 1, 1]);
  });
});

describe('a pull at the top', () => {
  it('slides the sheet, clears the picture, fades the box, and leaves nothing behind', () => {
    for (let i = 0; i < 8; i += 1) { wheel('#words', { deltaY: -100 }); run(16); }
    run(96);
    expect(slide()).toBeGreaterThan(150);
    expect(+$('.wash-clear').style.opacity).toBeGreaterThan(0.7);
    expect($('.wash-clear').nextElementSibling.tagName).toBe('MAIN');
    expect(+$('.lk-dr').style.opacity).toBeCloseTo(1 - +$('.wash-clear').style.opacity, 2);
    run(700);
    expect($('main').getAttribute('style') || '').toBe('');
    expect($('.lk-dr').getAttribute('style') || '').toBe('');
    expect([$('.wash-clear'), $('.page-wash').hasAttribute('data-top-pull'), queue.length]).toEqual([null, false, 0]);
  });
  it('stands on whole pixels of the screen at every frame (a fraction draws hairlines at the papers\' seams)', () => {
    for (const ratio of [1, 2, 2.625]) {
      vi.stubGlobal('devicePixelRatio', ratio);
      const off = []; let most = 0;
      for (let i = 0; i < 60; i += 1) {
        if (i < 8) wheel('#words', { deltaY: -90 });
        run(16);
        const on = (slide() || 0) * ratio; most = Math.max(most, on);
        if (Math.abs(on - Math.round(on)) > 0.001) off.push(on);
      }
      expect(most, `${ratio}: positive control, it moved`).toBeGreaterThan(100);
      expect(off, String(ratio)).toEqual([]);
      expect($('.wash-clear')).toBe(null);
    }
  });
  it('a new pull on the way back goes on from where the sheet is', () => {
    for (let i = 0; i < 8; i += 1) { wheel('#words', { deltaY: -100 }); run(16); }
    run(300);
    const at = slide();
    expect(at).toBeGreaterThan(5);
    wheel('#words', { deltaY: -4 }); run(16);
    expect(Math.abs(slide() - at)).toBeLessThan(3);
    run(100);
    expect(slide()).toBeGreaterThanOrEqual(at - 0.1);
  });
  it('a page held up by other work for longer than the pause still answers the turn', () => {
    wheel('#words', { deltaY: -300 }); now += 400; run(32);
    expect(slide()).toBeGreaterThan(20);
    run(600); expect($('.wash-clear')).toBe(null);
  });
  it('a finger does the same, through a lift and through a cancel', () => {
    for (const end of ['touchend', 'touchcancel']) {
      touch('touchstart', '#words', 100, 100);
      for (let y = 120; y <= 400; y += 40) { touch('touchmove', '#words', 100, y); run(16); }
      run(1000); // the finger rests: the sheet waits with it
      expect(slide(), end).toBeGreaterThan(80);
      touch(end, '#words'); run(600);
      expect($('main').style.translate, end).toBe('');
    }
  });
});

describe('one even slide, whatever the pause between the hand\'s words', () => {
  beforeEach(() => { vi.stubGlobal('devicePixelRatio', 64); }); // so fine a screen that whole pixels hide no step
  const evenFrom = (list) => { const all = list.map((v, i) => v - (list[i - 1] ?? v)).slice(1); const mean = all.reduce((a, b) => a + b, 0) / all.length; return [Math.min(...all) / mean, Math.max(...all) / mean]; };
  it('touch moves that come only every 200 ms (Chrome on Android, once its own gesture runs)', () => {
    touch('touchstart', '#words', 100, 100);
    const at = [];
    for (let y = 130; y <= 370; y += 20) { touch('touchmove', '#words', 100, y); for (let t = 0; t < 200; t += 16) { run(16); at.push(slide()); } }
    const [least, most] = evenFrom(at.slice(26)); // past the first two moves, from which it learns the pause
    expect(least).toBeGreaterThan(0.5);
    expect(most).toBeLessThan(1.6);
  });
  it('a mouse\'s notches, one in 96 ms', () => {
    const at = [];
    for (let i = 0; i < 12; i += 1) { wheel('#words', { deltaY: -40 }); for (let t = 0; t < 96; t += 16) { run(16); at.push(slide()); } }
    const [least, most] = evenFrom(at.slice(12));
    expect(least).toBeGreaterThan(0.4);
    expect(most).toBeLessThan(1.8);
  });
});

describe('a Gallery settlement\'s page keeps a picture of its own, pinned inside main', () => {
  it('its body slides over a copy of that picture, also with the pointer beside the body; the picture itself is not touched', () => {
    $('main').innerHTML = '<div class="gv-page"><div class="gv-ground" style="position:fixed;background-image:url(&quot;a.webp&quot;)"></div><div class="gv-body"><p id="town">town</p></div></div>';
    const kept = $('.gv-ground').outerHTML;
    for (let i = 0; i < 8; i += 1) { wheel('.gv-ground', { deltaY: -100 }); run(16); }
    run(96);
    const copy = $('.wash-clear');
    expect(copy.nextElementSibling).toBe($('.gv-body'));
    expect(copy.style.backgroundImage).toContain('a.webp');
    expect(+copy.style.opacity).toBeGreaterThan(0.7);
    expect($('.gv-body').style.translate).not.toBe('');
    expect([$('main').style.translate, $('.gv-ground').outerHTML]).toEqual(['', kept]);
    run(700);
    expect([$('.wash-clear'), $('.gv-body').getAttribute('style') || '', document.querySelectorAll('.gv-ground').length]).toEqual([null, '', 1]);
  });
});

describe('what never starts it', () => {
  const nothing = () => { run(64); expect([$('main').style.translate, $('.wash-clear')]).toEqual(['', null]); };
  it('positive control: the same turn of the wheel starts it', () => { wheel('#words', { deltaY: -100 }); run(32); expect(slide()).toBeGreaterThan(0); });
  it.each([
    ['a scroll down', { deltaY: 100 }], ['a sideways scroll', { deltaY: -50, deltaX: -60 }],
    ['zoom by ctrl', { deltaY: -100, ctrlKey: true }], ['zoom by meta', { deltaY: -100, metaKey: true }],
  ])('%s', (_, init) => { wheel('#words', init); nothing(); });
  it('a page that is not at its top', () => { window.scrollY = 3; wheel('#words', { deltaY: -100 }); nothing(); });
  it('a page that does not stand on the painting', () => { $('.page-wash').classList.remove('page-wash'); wheel('#words', { deltaY: -100 }); nothing(); });
  it('reduced motion', () => {
    still = true; wheel('#words', { deltaY: -100 }); nothing();
    touch('touchstart', '#words', 100, 100); touch('touchmove', '#words', 100, 300); nothing();
  });
  it('an open dialog, inside the page or outside it', () => {
    for (const home of ['main', '#outside']) {
      const box = Object.assign(document.createElement('div'), { id: 'dlg' }); box.setAttribute('role', 'dialog'); $(home).append(box);
      expect(mayPull($('#words')), home).toBe(false);
      box.remove();
    }
    expect(mayPull($('#words'))).toBe(true);
  });
  it('the pointer over a layer pinned above the page, or outside the page', () => {
    expect([mayPull($('#over')), mayPull($('#outside'))]).toEqual([false, false]);
  });
  it('a list that can itself go up; and the rest of that same turn once it is at its own top', () => {
    $('#list').scrollTop = 40;
    expect([innerCanGoUp($('#line')), innerCanGoUp($('#words'))]).toEqual([true, false]);
    wheel('#line', { deltaY: -100 }); nothing();
    $('#list').scrollTop = 0; wheel('#line', { deltaY: -100 }); nothing();
    run(400); wheel('#line', { deltaY: -100 }); run(32); expect(slide()).toBeGreaterThan(0);
  });
  it('a page pinched larger, where the finger moves the view about', () => {
    vi.stubGlobal('visualViewport', { scale: 1.8 }); wheel('#words', { deltaY: -100 }); nothing();
    touch('touchstart', '#words', 100, 100); touch('touchmove', '#words', 100, 300); nothing();
    vi.stubGlobal('visualViewport', { scale: 1 }); expect(mayPull($('#words'))).toBe(true);
  });
  it('a number field in use, which counts with the wheel; one that is not in use lets the page go', () => {
    $('main').insertAdjacentHTML('beforeend', '<input type="number" id="count" value="4">');
    $('#count').focus(); wheel('#count', { deltaY: -100 }); nothing();
    run(400); $('#count').blur(); wheel('#count', { deltaY: -100 }); run(32); expect(slide()).toBeGreaterThan(0);
  });
  it('a map that has taken the wheel for itself', () => {
    $('#words').addEventListener('wheel', (e) => e.preventDefault()); wheel('#words', { deltaY: -100 }); nothing();
  });
  it('a tap, a sideways swipe, two fingers, a pull in a list that can go up', () => {
    touch('touchstart', '#words', 100, 100); touch('touchmove', '#words', 102, 104); touch('touchend', '#words'); nothing();
    touch('touchstart', '#words', 100, 100); touch('touchmove', '#words', 160, 120); touch('touchmove', '#words', 160, 300); nothing();
    touch('touchstart', '#words', 100, 100, 2); touch('touchmove', '#words', 100, 300, 2); nothing();
    $('#list').scrollTop = 40; touch('touchstart', '#line', 100, 100); touch('touchmove', '#line', 100, 300); nothing();
  });
});

describe('nothing is ever prevented', () => {
  it('every listener is passive, and no event it heard is cancelled', () => {
    stop();
    const add = vi.spyOn(window, 'addEventListener');
    stop = startTopPicture();
    const heard = add.mock.calls.map(([name, , o]) => [name, o?.passive]);
    expect(heard.map(([n]) => n)).toEqual(expect.arrayContaining(['wheel', 'touchstart', 'touchmove', 'touchend', 'touchcancel']));
    expect(heard.filter(([, p]) => p !== true)).toEqual([]);
    const all = [wheel('#words', { deltaY: -100 }), touch('touchstart', '#words', 9, 9), touch('touchmove', '#words', 9, 90), touch('touchend', '#words')];
    expect(all.some((e) => e.defaultPrevented)).toBe(false);
  });
});
