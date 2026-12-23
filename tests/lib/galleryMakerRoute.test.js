/**
 * galleryMakerRoute.test.js: a person's settlements by their public name, the address (MAKERS 1, (a)).
 * `/gallery/by/<public name>` is parsed and built by src/lib/routes.js beside the Gallery's collections, before the
 * settlement's own address. A name that breaks the public name's rule (migration 075: letters, digits and the underscore,
 * 3 to 24 long) is a name not found: `isPublicName` says so, and the page never sends it to the server.
 */
import { describe, it, expect } from 'vitest';
import { resolveLocation, viewToPath, isPublicName, writeToPath } from '../../src/lib/routes.js';

describe('/gallery/by/<public name>', () => {
  it('parses to the Gallery with the name, as typed', () => {
    for (const name of ['Ashen_Quill', 'ashen_quill', 'abc', 'A'.repeat(24), '123_456']) {
      const r = resolveLocation(`/gallery/by/${name}`);
      expect(r.view, name).toBe('gallery');
      expect(r.params, name).toEqual({ maker: name });
      expect(r.notFound, name).toBeUndefined();
    }
    expect(resolveLocation('/gallery/by/Ashen_Quill/').params).toEqual({ maker: 'Ashen_Quill' });
  });

  it('builds the address from the name, both ways', () => {
    expect(viewToPath('gallery', { maker: 'Ashen_Quill' })).toBe('/gallery/by/Ashen_Quill');
    const back = resolveLocation(viewToPath('gallery', { maker: 'Ashen_Quill' }));
    expect(back).toEqual({ view: 'gallery', params: { maker: 'Ashen_Quill' } });
  });

  it('the writing page to a public name: the account\'s Messages, the name kept; any other thing is dropped', () => {
    expect(writeToPath('Ashen_Quill')).toBe('/account?section=messages&to=Ashen_Quill');
    expect(resolveLocation(writeToPath('Ashen_Quill'))).toEqual({ view: 'account', params: { section: 'messages', to: 'Ashen_Quill' } });
    for (const bad of ['', 'ab', 'SF-1234567', '<b>x</b>']) expect(resolveLocation(writeToPath(bad)).params, bad).toEqual({ section: 'messages' });
  });

  it('comes before the settlement\'s own address and leaves it and the collections as they were', () => {
    expect(resolveLocation('/gallery/by').params).toEqual({ slug: 'by' });
    expect(resolveLocation('/gallery/bramblefen').params).toEqual({ slug: 'bramblefen' });
    expect(resolveLocation('/gallery/at-war').params).toEqual({ hub: { facet: 'at-war' } });
    expect(resolveLocation('/gallery/terrain/coast').params).toEqual({ hub: { facet: 'terrain', value: 'coast' } });
  });

  it('the bad names: each is a name not found, never a name to send', () => {
    const bad = ['ab', 'A'.repeat(25), 'Ashen Quill', 'Ashen-Quill', 'Ashen.Quill', 'Ashen%20Quill', '%41shen', 'Ashen_Quill%', 'é_name', '', '_', 'a/b', null, undefined, 42];
    for (const name of bad) expect(isPublicName(name), String(name)).toBe(false);
    for (const name of ['Ashen_Quill', 'abc', 'A'.repeat(24), '___']) expect(isPublicName(name), name).toBe(true);
    // a bad name still reaches the Gallery's page, which shows it as a name not found
    for (const seg of ['ab', 'Ashen-Quill', 'Ashen%20Quill', '%E0%A4%A']) {
      const r = resolveLocation(`/gallery/by/${seg}`);
      expect(r.view, seg).toBe('gallery');
      expect(isPublicName(r.params.maker), seg).toBe(false);
    }
    expect(resolveLocation('/gallery/by/a/b').notFound).toBe(true);
  });
});
