/** @vitest-environment jsdom */
/**
 * messageHtml.test.js: THE CLEANER OF A PRIVATE MESSAGE'S WORDS (MESSAGES 2): the contract's tags, no attribute, no link, no picture.
 */
import { describe, expect, it } from 'vitest';
import { MESSAGE_TAGS, cleanMessage, cleanMessageWriting, SUBJECT_LIMIT, forwardedSubject } from '../../src/lib/messageHtml.js';

const tagsIn = (html) => [...new Set([...html.matchAll(/<\/?([a-z0-9]+)/gi)].map((m) => m[1].toLowerCase()))].sort();

describe('cleanMessage', () => {
  it('keeps every tag of the contract, bare', () => {
    const inline = ['b', 'strong', 'i', 'em', 'u'].map((t) => `<${t}>w</${t}>`).join('');
    const html = `<p>${inline}<br></p><ul><li>a</li></ul><ol><li>b</li></ol><h3>c</h3><h4>d</h4><blockquote>e</blockquote>`;
    expect(cleanMessage(html)).toBe(html);
    expect(tagsIn(html)).toEqual([...MESSAGE_TAGS].sort());
  });

  it('drops every attribute', () => {
    expect(cleanMessage('<p class="a" id="b" style="color:red" onclick="x()" data-a="1" aria-label="c" title="d">words</p>')).toBe('<p>words</p>');
  });

  it.each([
    ['a link', '<a href="https://x.test">words</a>', 'words'],
    ['a picture', 'a<img src=x onerror=alert(1)>b', 'ab'],
    ['a script', 'a<script>alert(1)</script>b', 'ab'],
    ['a style', 'a<style>p{color:red}</style>b', 'ab'],
    ['a frame', 'a<iframe src="https://x.test"></iframe>b', 'ab'],
    ['an svg', 'a<svg onload=alert(1)><a href="javascript:x"></a></svg>b', 'ab'],
    ['a comment', 'a<!-- b -->c', 'ac'],
    ['another heading and a table', '<h1>a</h1><table><tr><td>b</td></tr></table>', 'ab'],
  ])('%s leaves its plain words alone', (_what, html, words) => { expect(cleanMessage(html)).toBe(words); });

  it('words that look like a tag stay words, with no bare angle left once the tags are out', () => {
    const out = cleanMessage('<p>3 &lt; 4 &gt; 2 &lt;b&gt;</p>');
    expect(out).toBe('<p>3 &lt; 4 &gt; 2 &lt;b&gt;</p>');
    expect(out.replace(/<\/?(?:b|strong|i|em|u|p|br|ul|ol|li|h3|h4|blockquote)>/g, ''), 'what the server refuses').not.toMatch(/[<>]/); // anchored: the whole answer is pinned one line above
  });

  it('cleaned twice reads as cleaned once; what is no text is nothing', () => {
    const once = cleanMessage('<p>a&nbsp;b</p><div>c<b>d</div>');
    expect(cleanMessage(once)).toBe(once);
    for (const nothing of [null, undefined, 5, {}, '']) expect(cleanMessage(nothing)).toBe('');
  });
});

describe('cleanMessageWriting', () => {
  it('what the editor wrote is sent as paragraphs, a quote as a quote', () => {
    const out = cleanMessageWriting('<div>one</div><blockquote><div>two</div></blockquote><div>three <a href="x">four</a></div>');
    expect(out).toContain('<p>one</p>');
    expect(out).toMatch(/<blockquote>(?:<p>)?two(?:<\/p>)?<\/blockquote>/);
    expect(out).toContain('<p>three four</p>');
    expect(tagsIn(out).every((t) => MESSAGE_TAGS.includes(t))).toBe(true);
  });
});

describe('the subject a forward begins with', () => {
  it('is the message\'s own; a longer one ends at its last whole word within the limit', () => {
    expect(SUBJECT_LIMIT).toBe(80);
    expect(forwardedSubject('About your Gallery item')).toBe('About your Gallery item');
    expect(forwardedSubject(undefined)).toBe('');
    const long = 'The new site opens on Thursday, and here is what changes for your settlements and maps';
    expect(long.length).toBeGreaterThan(SUBJECT_LIMIT);
    expect(forwardedSubject(long)).toBe('The new site opens on Thursday, and here is what changes for your settlements');
    expect(forwardedSubject('x'.repeat(160))).toBe('x'.repeat(80));
    const edge = `${'x'.repeat(76)} end more`;
    expect(forwardedSubject(edge)).toBe(`${'x'.repeat(76)} end`);
  });
});
