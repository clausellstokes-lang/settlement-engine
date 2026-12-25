// @vitest-environment jsdom
/**
 * tests/lib/topPicture.test.js: THE PICTURE AT THE TOP OF A PAGE (the owner's orders of 2026-12-23 and 2026-12-25; src/lib/topPicture.js).
 * The law of the slide, what may never start it, and that nothing it hears is ever cancelled. The painted page itself is
 * read by e2e/top-picture.spec.js.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PAUSE_MS, clearFor, innerCanGoUp, mayPull, pullFor, slideFor, startTopPicture } from '../../src/lib/topPicture.js';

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
  const d = 790; const whole = 948;
  it('starts at nothing and gently, each equal piece of the pull carries the sheet further by the same factor, and the last one takes it out whole', () => {
    expect([slideFor(0, d, whole), slideFor(-40, d, whole), slideFor(100, 0, whole)]).toEqual([0, 0, 0]);
    const at = Array.from({ length: 11 }, (_, i) => slideFor((whole * i) / 10, d, whole));
    const steps = at.slice(1).map((v, i) => v - at[i]);
    expect(steps[0]).toBeLessThan(d / 50);
    for (let i = 1; i < steps.length; i += 1) expect(steps[i] / steps[i - 1]).toBeCloseTo(Math.exp(0.35), 9);
    expect(at[10]).toBeCloseTo(d, 9);
    expect(slideFor(whole * 5, d, whole)).toBeCloseTo(d, 9); // and never further
  });
  it('its inverse gives the pull that holds the sheet where it is', () => {
    for (const p of [1, 80, 573, 948]) expect(pullFor(slideFor(p, d, whole), d, whole)).toBeCloseTo(p, 5);
    expect([pullFor(0, d, whole), pullFor(d * 2, d, whole)]).toEqual([0, whole]);
  });
  it('the picture is wholly clear when the sheet is gone, and not before', () => {
    expect([clearFor(0, d), clearFor(395, d), clearFor(789, d) < 1, clearFor(790, d), clearFor(900, d)]).toEqual([0, 0.5, true, 1, 1]);
  });
});

describe('a pull at the top', () => {
  it('takes the sheet out of the window, the bookmark with it and never faded, shows the picture whole, and leaves nothing behind', () => {
    for (let i = 0; i < 14; i += 1) { wheel('#words', { deltaY: -100 }); run(16); }
    run(96);
    expect(slide()).toBeGreaterThan(innerHeight - 2);
    expect(slide()).toBeLessThanOrEqual(innerHeight);
    expect(+$('.wash-clear').style.opacity).toBeGreaterThan(0.99);
    expect($('.wash-clear').nextElementSibling.tagName).toBe('MAIN');
    expect($('.lk-dr').getAttribute('style') || '').toBe('');
    run(700);
    expect($('main').getAttribute('style') || '').toBe('');
    expect($('.lk-dr').getAttribute('style') || '').toBe('');
    expect([$('.wash-clear'), $('.page-wash').hasAttribute('data-top-pull'), queue.length]).toEqual([null, false, 0]);
  });
  it('at a phone\'s width the picture grows from the size it has at the head to the one that fills the window, its veil lifting', () => {
    vi.stubGlobal('innerWidth', 390); vi.stubGlobal('innerHeight', 844);
    touch('touchstart', '#words', 100, 100); touch('touchmove', '#words', 100, 130); run(240);
    const first = $('.wash-clear').style;
    const least = 390 / ((844 * 1.15 * 16) / 9);
    expect([+first.scale, +first.getPropertyValue('--wash-lifted')].map((v) => Math.round(v * 20) / 20)).toEqual([Math.round(least * 20) / 20, 0]);
    expect(parseFloat(first.width) / parseFloat(first.height)).toBeCloseTo(16 / 9, 3);
    for (let y = 170; y <= 650; y += 40) { touch('touchmove', '#words', 100, y); run(16); }
    run(600);
    const s = $('.wash-clear').style;
    expect([slide(), +s.scale, +s.opacity, +s.getPropertyValue('--wash-lifted')]).toEqual([844, 1, 1, 1]);
    expect(parseFloat(s.height) * (1 - 0.13)).toBeGreaterThanOrEqual(844 * 0.999); // what dissolves at its foot lies below the window
    touch('touchend', '#words'); run(700);
    expect($('.wash-clear')).toBe(null);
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
  it('a flick\'s last turns hold the picture half as long as they go on, and a hand that turns again takes it back', () => {
    // a trackpad: the hand's turns, then the turns that go on by themselves, each weaker at an even rate (the owner, 2026-12-25)
    let ends = 0; let back = 0; let dy = 90;
    for (let i = 0; i < 40; i += 1) { wheel('#words', { deltaY: -90 }); run(16); }
    expect(slide()).toBeGreaterThan(innerHeight - 2);
    for (let ms = 16; dy > 1; ms += 16) { dy = 90 * Math.exp(-ms / 325); wheel('#words', { deltaY: -dy }); run(16); ends = ms; if (!back && slide() < innerHeight - 2) back = ms; }
    expect(ends).toBeGreaterThan(1400);
    expect(back / ends).toBeGreaterThan(0.4); expect(back / ends).toBeLessThan(0.6);
    expect(slide() || 0).toBeLessThan(2); // and the turns that still come do not take it again
    wheel('#words', { deltaY: -90 }); run(200); const from = slide() || 0;
    for (let i = 0; i < 6; i += 1) { wheel('#words', { deltaY: -90 }); run(16); }
    expect(slide()).toBeGreaterThan(from);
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

describe('one even slide, whatever the pause between the hand\'s words: the page follows the hand\'s own pace, and the law makes that ever faster', () => {
  beforeEach(() => { vi.stubGlobal('devicePixelRatio', 64); }); // so fine a screen that whole pixels hide no step
  const followed = (part) => pullFor(slide(), innerHeight, innerHeight * part);
  const evenFrom = (list) => { const all = list.map((v, i) => v - (list[i - 1] ?? v)).slice(1); const mean = all.reduce((a, b) => a + b, 0) / all.length; return [Math.min(...all) / mean, Math.max(...all) / mean]; };
  it('touch moves that come only every 200 ms (Chrome on Android, once its own gesture runs)', () => {
    touch('touchstart', '#words', 100, 100);
    const at = [];
    for (let y = 130; y <= 370; y += 20) { touch('touchmove', '#words', 100, y); for (let t = 0; t < 200; t += 16) { run(16); at.push(followed(0.5)); } }
    const [least, most] = evenFrom(at.slice(26)); // past the first two moves, from which it learns the pause
    expect(least).toBeGreaterThan(0.5);
    expect(most).toBeLessThan(1.6);
  });
  it('a mouse\'s notches, one in 96 ms', () => {
    const at = [];
    for (let i = 0; i < 12; i += 1) { wheel('#words', { deltaY: -40 }); for (let t = 0; t < 96; t += 16) { run(16); at.push(followed(1.2)); } }
    const [least, most] = evenFrom(at.slice(12));
    expect(least).toBeGreaterThan(0.4);
    expect(most).toBeLessThan(1.8);
  });
});

describe('a scroll up that arrives at the top rests there (the owner\'s order of 2026-12-25)', () => {
  /** The page goes up under the wheel and comes to its top; `said`: whether the browser has told of that scroll yet. */
  const arrive = (said = true) => {
    window.scrollY = 240; window.dispatchEvent(new Event('scroll')); wheel('#words', { deltaY: -100 }); run(48);
    window.scrollY = 0; if (said) window.dispatchEvent(new Event('scroll'));
  };
  const rested = () => { expect([$('main').style.translate, $('.wash-clear')]).toEqual(['', null]); };
  /** One hand turning on, a notch in 48 ms, for `ms`; `see` is called after each. */
  const turnOn = (ms, see) => { for (let t = 0; t < ms; t += 48) { wheel('#words', { deltaY: -100 }); run(48); see(); } };

  it('a run that arrives stands still for the whole pause, and going on after it begins from nothing', () => {
    arrive();
    turnOn(PAUSE_MS - 48, rested);
    const at = []; turnOn(480, () => at.push(slide() || 0));
    const first = at.find((v) => v > 0);
    expect(first, 'the first turn after the pause carries what one turn carries, nothing of the run before it').toBeLessThanOrEqual(Math.ceil(slideFor(100, innerHeight, innerHeight * 1.2)));
    expect(at.at(-1)).toBeGreaterThan(first * 4);
    run(700); rested();
  });
  it('the turn that comes before the browser has told of the scroll is a run that arrives, too', () => {
    arrive(false); wheel('#words', { deltaY: -100 }); run(48); rested();
    turnOn(PAUSE_MS - 144, rested);
  });
  it('who stops before the pause ends moves nothing; a later turn moves the page at once', () => {
    arrive(); turnOn(300, rested);
    run(2000); rested();
    wheel('#words', { deltaY: -100 }); run(96);
    expect(slide()).toBeGreaterThan(0);
  });
  it('a page that opens at its top follows at once', () => { wheel('#words', { deltaY: -100 }); run(96); expect(slide()).toBeGreaterThan(0); });
  it('a fling that is dying away for two seconds moves nothing; a hand that pushes again does', () => {
    arrive();
    let left = 120;
    for (let t = 0; t < 2000; t += 16) { left *= Math.exp(-16 / 600); wheel('#words', { deltaY: -left }); run(16); rested(); }
    for (let i = 0; i < 12; i += 1) { wheel('#words', { deltaY: -60 }); run(16); }
    expect(slide()).toBeGreaterThan(5);
  });
  it('a finger set down after the arrival counts from where it is when the pause ends', () => {
    arrive(); run(96);
    touch('touchstart', '#words', 100, 100);
    let y = 100;
    for (let t = 96 + 48; t < PAUSE_MS; t += 32) { y += 12; touch('touchmove', '#words', 100, y); run(32); rested(); }
    expect(y, 'positive control: far enough to slide the page').toBeGreaterThan(250);
    run(64);
    const whole = innerHeight * 0.5;
    touch('touchmove', '#words', 100, y + 12); run(400); // 12 px of its own way since: 2 past the slop
    expect(slide() || 0).toBeLessThanOrEqual(1);
    touch('touchmove', '#words', 100, y + 112); run(400);
    expect(Math.abs(slide() - slideFor(102, innerHeight, whole))).toBeLessThan(2);
    touch('touchend', '#words'); run(700); rested();
  });
  it('a finger that is on its way when the page arrives never pulls in that same move', () => {
    window.scrollY = 240; window.dispatchEvent(new Event('scroll'));
    touch('touchstart', '#words', 100, 100); touch('touchmove', '#words', 100, 160);
    window.scrollY = 0; window.dispatchEvent(new Event('scroll'));
    for (let y = 180; y < 600; y += 20) { touch('touchmove', '#words', 100, y); run(64); rested(); }
  });
  it('a resize and an animation\'s end in mid-pull break nothing: the sheet goes on under the hand and comes back to rest', () => {
    turnOn(384, () => {});
    const at = slide(); expect(at).toBeGreaterThan(20);
    vi.stubGlobal('innerHeight', innerHeight + 140);
    window.dispatchEvent(new Event('resize'));
    $('.lk-dr').dispatchEvent(new Event('animationend', { bubbles: true }));
    wheel('#words', { deltaY: -100 }); run(48);
    expect([slide() >= at, slide() < at * 2.5], 'no leap').toEqual([true, true]);
    expect(document.querySelectorAll('.wash-clear')).toHaveLength(1);
    run(700); rested();
    expect([$('main').getAttribute('style') || '', queue.length]).toEqual(['', 0]);
  });
});

describe('a Gallery settlement\'s page keeps a picture of its own, pinned inside main', () => {
  it('its body slides over a copy of that picture, also with the pointer beside the body; the picture itself is not touched', () => {
    $('main').innerHTML = '<div class="gv-page"><div class="gv-ground" style="position:fixed;background-image:url(&quot;a.webp&quot;)"></div><div class="gv-body"><p id="town">town</p></div></div>';
    const kept = $('.gv-ground').outerHTML;
    for (let i = 0; i < 14; i += 1) { wheel('.gv-ground', { deltaY: -100 }); run(16); }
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
    expect(heard.map(([n]) => n)).toEqual(expect.arrayContaining(['wheel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'scroll']));
    expect(heard.filter(([, p]) => p !== true)).toEqual([]);
    const all = [wheel('#words', { deltaY: -100 }), touch('touchstart', '#words', 9, 9), touch('touchmove', '#words', 9, 90), touch('touchend', '#words')];
    expect(all.some((e) => e.defaultPrevented)).toBe(false);
  });
});
