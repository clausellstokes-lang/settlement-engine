/**
 * Row 1013 of the second pass: `/map` alone, typed or kept, comes home to the site and opens the Realm's own page behind
 * its door; every file of the map program keeps its address, for the maps still load them.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolveLocation } from '../../src/lib/routes.js';

const { redirects } = JSON.parse(readFileSync('vercel.json', 'utf8'));

/** Vercel answers with the first redirect whose source and host both hold; `:path*` takes nothing or whole segments. */
const answer = (host, path) => {
  for (const row of redirects) {
    if (row.has && !row.has.every((h) => h.type === 'host' && h.value === host)) continue;
    const m = path.match(new RegExp(`^${row.source.replace('/:path*', '(?:/([^/]+(?:/[^/]+)*))?')}$`));
    if (m) return row.destination.replace('/:path*', m[1] ? `/${m[1]}` : '');
  }
  return null;
};

describe('the address /map', () => {
  test('comes home to the Realm from the site, from a preview and from the map program’s own host', () => {
    for (const path of ['/map', '/map/']) {
      expect(answer('settlementforge.com', path)).toBe('/realm');
      expect(answer('www.settlementforge.com', path)).toBe('/realm');
      expect(answer('a-preview.example', path)).toBe('/realm');
      expect(answer('map.settlementforge.com', path)).toBe('https://settlementforge.com/realm');
    }
    expect(resolveLocation('/realm').view).toBe('realm');
  });

  test('the map program’s own files keep their road', () => {
    for (const file of ['/map/index.html', '/map/config/heightmaps.js']) {
      expect(answer('settlementforge.com', file)).toBe(`https://map.settlementforge.com${file}`);
      expect(answer('www.settlementforge.com', file)).toBe(`https://map.settlementforge.com${file}`);
      expect(answer('map.settlementforge.com', file)).toBeNull();
    }
  });
});
