/** @vitest-environment jsdom */
/**
 * cardMark.test.js: the look a link is shared in, written in its address (src/lib/cardMark.js), and the one maker of the addresses the
 * site hands out (src/lib/publicAddress.js).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { hasCardMark, withCardMark, withoutCardMark } from '../../src/lib/cardMark.js';
import { publicAddress, sharedAddress } from '../../src/lib/publicAddress.js';
import { galleryUrlFor } from '../../src/components/gallery/galleryUtils.js';

const night = (on) => document.documentElement.toggleAttribute('data-night', on);
afterEach(() => night(false));

describe('the mark', () => {
  it('goes behind the query that stands and before the hash, once', () => {
    expect(withCardMark('/home', true)).toBe('/home?card=dark');
    expect(withCardMark('/gallery?slug=ab', true)).toBe('/gallery?slug=ab&card=dark');
    expect(withCardMark('https://x.test/about/guide?utm_source=a%20b#at-the-table', true)).toBe('https://x.test/about/guide?utm_source=a%20b&card=dark#at-the-table');
    expect(withCardMark('/home?card=dark', true)).toBe('/home?card=dark');
  });

  it('comes off and leaves the rest to the letter', () => {
    expect(withoutCardMark('/gallery?slug=ab&card=dark#x')).toBe('/gallery?slug=ab#x');
    expect(withoutCardMark('/gallery?card=dark&slug=ab')).toBe('/gallery?slug=ab');
    expect(withoutCardMark('/home?card=dark')).toBe('/home');
    for (const as of ['/home', '/x?a&&b=%2F', '/x?', '/x?card=light', '/x#card=dark', '/']) expect(withoutCardMark(as)).toBe(as);
  });

  it('is card=dark and nothing else', () => {
    expect(hasCardMark('?slug=a&card=dark')).toBe(true);
    for (const no of ['', '?card=light', '?card=darker', '?card=Dark', '?card', '?acard=dark']) expect(hasCardMark(no), no).toBe(false);
  });
});

describe('the addresses the site hands out', () => {
  it('carry the mark in the dark look and none in the light one, asked at each press', () => {
    const at = window.location.origin;
    for (const make of [sharedAddress, galleryUrlFor]) {
      night(false);
      expect(make('a b')).toBe(`${at}/gallery?slug=a%20b`);
      night(true);
      expect(make('a b')).toBe(`${at}/gallery?slug=a%20b&card=dark`);
    }
    expect(publicAddress('/realm')).toBe(`${at}/realm?card=dark`);
  });

  it('are made by the one maker: no file puts the origin before a path of its own and copies or shares it', () => {
    const files = readdirSync('src/components', { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f));
    expect(files.length, 'the components were read').toBeGreaterThan(300);
    // MakerSharing.jsx shows the address as text, which stays without the mark; useLeavingCreate.js compares two addresses
    const own = files.filter((f) => /location\.origin/.test(readFileSync(join('src/components', f), 'utf8'))).map((f) => f.replace(/\\/g, '/')).sort();
    expect(own).toEqual(['gallery/MakerSharing.jsx', 'generate/useLeavingCreate.js']);
    const maker = readFileSync('src/components/gallery/MakerSharing.jsx', 'utf8');
    expect(maker).toContain('writeText(sharedAddress(');
  });
});
