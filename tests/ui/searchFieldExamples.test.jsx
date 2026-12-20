/** @vitest-environment jsdom */
/**
 * EVERY SEARCH FIELD SAYS WHAT IT SEARCHES AND ONE EXAMPLE (the owner, AA-9 point 3; the chair's word of 06:05 UTC on 2026-12-20: ONE example, which
 * typed exactly as it stands finds at least one thing by that field's own rule).
 *  (L) the Library's three faces: "Search your 4 settlements, e.g. Ashford" (the count as printed, then the first row's name), the people-and-powers face,
 *      and with none saved "Search your Library" with no example;
 *  (D) the Forge page's Designer field: its words as they were, then ", e.g. blacksmith" (its spoken name unchanged);
 *  (P) the command palette: its words as they were, then ", e.g. Gallery" (the spoken name unchanged);
 *  (R) the Realm's field ("Search this realm, e.g. Ashford"), the map's palette ("Search settlements, e.g. <first card>"), the Make changes pickers
 *      (actions, institutions, stressors) and the custom content pickers (by bucket);
 *  (G) the Gallery's settlements search: "Search the Gallery, e.g. village": a shared village carries the word as a tag by default, and the
 *      search's own rule (read from `list_gallery_dossiers`, never run) is a whole-phrase case-blind substring of the name, the description or a tag.
 */
import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup, renderHook, fireEvent, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { GalleryFindFields, GALLERY_SEARCH_EXAMPLE } from '../../src/components/gallery/GalleryTopbar.jsx';
import { libraryFieldWords, applyLibraryFilters } from '../../src/components/library/LibraryToolbar.jsx';
import { StripSearch } from '../../src/components/ControlsStrip.jsx';
import { DESIGNER_SEARCH_EXAMPLE } from '../../src/components/generate/LayeredConfigurationPanel.jsx';
import { useInstitutionsMatchCount } from '../../src/components/InstitutionalGrid.jsx';
import { useServicesMatchCount } from '../../src/components/ServicesTogglePanel.jsx';
import { useGoodsMatchCount } from '../../src/components/TradeDynamicsPanel.jsx';
import CommandPalette from '../../src/components/CommandPalette.jsx';
import HeraldStrip, { REALM_SEARCH_WORDS } from '../../src/components/map/HeraldStrip.jsx';
import { matchesQuery, filterFeed } from '../../src/components/map/heraldFilter.js';
import SettlementPalette from '../../src/components/map/SettlementPalette.jsx';
import CatalogPicker from '../../src/components/settlement/CatalogPicker.jsx';
import EntityPicker from '../../src/components/EntityPicker.jsx';
import { PICKER_EXAMPLE_BY_BUCKET } from '../../src/components/compendium/Dependencies.jsx';
import { temporaryText } from '../../src/components/searchTempText.js';
import { buildInstitutionCatalog } from '../../src/domain/institutions/institutionCatalog.js';
import { buildStressorPickerItems } from '../../src/domain/stressorPicker.js';
import { authorableVerbs } from '../../src/domain/events/affordanceManifest.js';
import { CARD, CARD_ALT, swatch } from '../../src/components/theme.js';
import { suggestedTagsFor } from '../../src/lib/galleryListingFacts.js';

afterEach(() => cleanup());

// The search's own rule, as the SQL states it (`ilike '%phrase%'` on the name, the description or any one tag).
const matches = (row, phrase) => [row.name, row.description || '', ...row.tags].some((v) => String(v).toLowerCase().includes(phrase.toLowerCase()));

describe('(G) the Gallery\'s settlements search', () => {
  it('prints "Search the Gallery, e.g. village" as temporary text, with its label and spoken name kept', () => {
    const { container } = render(<GalleryFindFields search="" setSearch={() => {}} sort="newest" setSort={() => {}} />);
    const input = container.querySelector('#gallery-search');
    expect(GALLERY_SEARCH_EXAMPLE).toBe('Search the Gallery, e.g. village');
    expect(input.getAttribute('placeholder')).toBe('Search the Gallery, e.g. village');
    expect(input.getAttribute('aria-label')).toBe('Search settlements');
    expect(container.querySelector('.sg-field-label').textContent).toBe('Search');
  });
  it('the example, typed as it stands, finds a shared village by the search\'s own rule; a made-up word finds none (the plant)', () => {
    const example = GALLERY_SEARCH_EXAMPLE.split('e.g. ')[1];
    const village = { name: 'Ashford', tags: suggestedTagsFor({ tier: 'village', config: { magicLevel: 'low' } }) };
    expect(matches(village, example)).toBe(true);
    expect(matches(village, 'zzqxvkj')).toBe(false);
    const sql = readFileSync('supabase/migrations/147_gallery_tile_chain_aliveness_title_reactions.sql', 'utf8');
    expect(sql).toMatch(/tag ilike '%' \|\| search_query \|\| '%'/);
  });
});

describe('(L) the Library\'s search', () => {
  it('the count as it is printed, then the example; the people face keeps its own words; none saved says only what it searches', () => {
    expect(libraryFieldWords({ totalCount: 4, example: 'Ashford' })).toBe('Search your 4 settlements, e.g. Ashford');
    expect(libraryFieldWords({ totalCount: 1, example: 'Ashford' })).toBe('Search your 1 settlement, e.g. Ashford');
    expect(libraryFieldWords({ totalCount: 5, example: 'Ashford', withPeople: true })).toBe('Search your 5 settlements, NPCs and powers, e.g. Ashford');
    expect(libraryFieldWords({ totalCount: 0 })).toBe('Search your Library');
  });
  it('the example, typed as it stands, finds its row by the field\'s own rule; a made-up word finds none (the plant)', () => {
    const saves = [{ id: 1, name: 'Ashford', tier: 'village', settlement: {} }, { id: 2, name: 'Bram', tier: 'town', settlement: {} }];
    expect(applyLibraryFilters(saves, { query: 'Ashford' }).map((x) => x.id)).toEqual([1]);
    expect(applyLibraryFilters(saves, { query: 'zzqxvkj' })).toEqual([]);
  });
  it('the field\'s ink is the house\'s second ink at full strength (a rule of its own; the browser\'s grey is not it)', () => {
    expect(readFileSync('src/styles/libraryToolbar.css', 'utf8')).toMatch(/\.sf-library-search::placeholder\s*\{\s*color:\s*var\(--oc-ink-secondary\);\s*opacity:\s*1;/);
  });
});

describe('(D) the Designer\'s one search', () => {
  it('prints its words as they were and then ", e.g. blacksmith"; its spoken name stays the words it had', () => {
    const { container } = render(<StripSearch search="" setSearch={() => {}} placeholder="Search institutions, services and goods" example={DESIGNER_SEARCH_EXAMPLE} />);
    const input = container.querySelector('input');
    expect(input.getAttribute('placeholder')).toBe('Search institutions, services and goods, e.g. blacksmith');
    expect(input.getAttribute('aria-label')).toBe('Search institutions, services and goods');
  });
  it('without an example the strip\'s other fields read as they did', () => {
    const { container } = render(<StripSearch search="" setSearch={() => {}} />);
    expect(container.querySelector('input').getAttribute('placeholder')).toBe('Search…');
  });
  it('the example, typed as it stands, finds rows by the folds\' own filters; a made-up word finds none (the plant)', () => {
    const found = renderHook(() => useInstitutionsMatchCount(DESIGNER_SEARCH_EXAMPLE) + useServicesMatchCount(DESIGNER_SEARCH_EXAMPLE) + useGoodsMatchCount(DESIGNER_SEARCH_EXAMPLE)).result.current;
    expect(found).toBeGreaterThan(0);
    expect(renderHook(() => useInstitutionsMatchCount('zzqxvkj') + useServicesMatchCount('zzqxvkj') + useGoodsMatchCount('zzqxvkj')).result.current).toBe(0);
  });
  it('the field\'s ink is the house\'s second ink at full strength', () => {
    expect(readFileSync('src/styles/createForms.css', 'utf8')).toMatch(/\.sg \.cr-strip-search input::placeholder\s*\{\s*color:\s*var\(--oc-ink-secondary\);\s*opacity:\s*1;/);
  });
});

// WCAG's relative luminance and contrast ratio, for the ink on each field's own ground.
const lum = (hex) => { const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

describe('(P) the command palette', () => {
  it('says its words as they were, then ", e.g. Gallery"; the spoken name is unchanged; the example finds a page', () => {
    render(<CommandPalette onClose={() => {}} />);
    const input = screen.getByRole('combobox');
    expect(input.getAttribute('placeholder')).toBe('Go to a page, a settlement or an NPC, e.g. Gallery');
    expect(input.getAttribute('aria-label')).toBe('Go to a page, a settlement or an NPC');
    fireEvent.change(input, { target: { value: 'Gallery' } });
    expect(screen.getAllByRole('option').length).toBeGreaterThan(0);
    fireEvent.change(input, { target: { value: 'zzqxvkj' } });
    expect(screen.queryAllByRole('option')).toHaveLength(0);
  });
});

describe('(R) the Realm\'s field', () => {
  it('prints "Search this realm, e.g. Ashford", its spoken name unchanged', () => {
    const { container } = render(<HeraldStrip query="" onQuery={() => {}} focusId={null} onClearFocus={() => {}} attentionOn={false} onToggleAttention={() => {}} band={null} onBand={() => {}} showFilters={false} onToggleFilters={() => {}} />);
    const input = container.querySelector('input');
    expect(REALM_SEARCH_WORDS).toBe('Search this realm, e.g. Ashford');
    expect(input.getAttribute('placeholder')).toBe('Search this realm, e.g. Ashford');
    expect(input.getAttribute('aria-label')).toBe('Search the realm');
  });
  it('the sample realm (the one tests/components/heraldFilter.test.js holds: Ashford, Bram, Cinder) holds "Ashford": the realm\'s own filter finds it; a made-up word finds none', () => {
    const nameById = new Map([['s1', 'Ashford'], ['s2', 'Bram'], ['s3', 'Cinder']]);
    const item = { id: 'w1', section: 'war', headline: 'Siege at Ashford', subject: { settlementId: 's1' }, affectedIds: ['s1', 's2'], kind: 'siege' };
    const feed = { bySection: { war: [item], faith: [], trade: [], events: [], divination: [], adjudication: [] } };
    expect(matchesQuery(item, 'Ashford', nameById)).toBe(true);
    expect(filterFeed(feed, { query: 'Ashford', nameById }).counts.war).toBe(1);
    expect(filterFeed(feed, { query: 'zzqxvkj', nameById }).counts.war).toBe(0);
  });
});

describe('the map\'s palette', () => {
  it('says "Search settlements, e.g. <the first card\'s name>", its spoken name unchanged; with no card it says only what it searches', () => {
    const saves = [{ id: 'a', name: 'Ashford', settlement: { name: 'Ashford' } }, { id: 'b', name: 'Bram', settlement: { name: 'Bram' } }];
    const { container, rerender } = render(<SettlementPalette saves={saves} placements={{}} activeCampaign={null} />);
    const input = container.querySelector('input[aria-label="Search settlements"]');
    expect(input.getAttribute('placeholder')).toBe('Search settlements, e.g. Ashford');
    fireEvent.change(input, { target: { value: 'Ashford' } });
    expect(container.textContent).toContain('Ashford');
    rerender(<SettlementPalette saves={[]} placements={{}} activeCampaign={null} />);
    expect(container.querySelector('input[aria-label="Search settlements"]')?.getAttribute('placeholder') ?? 'Search settlements').toBe('Search settlements');
  });
});

describe('the catalogue pickers of Make changes', () => {
  const open = (items, placeholder, example) => {
    const view = render(<CatalogPicker closeOnPick items={items} onAdd={() => {}} placeholder={placeholder} example={example} triggerLabel="Open" />);
    fireEvent.click(screen.getByText('Open'));
    return view;
  };
  const rows = (container) => container.querySelectorAll('button[type="button"]:not([aria-label])').length;
  const cases = [
    ['actions', 'Search actions…', 'road', () => authorableVerbs().map((v) => ({ id: v.type, name: v.label, category: v.family, desc: '' }))],
    ['institutions', 'Search institutions...', 'blacksmith', () => buildInstitutionCatalog([], [])],
    ['stressors', 'Search stressors...', 'famine', () => buildStressorPickerItems([], [])],
  ];
  for (const [what, words, example, items] of cases) {
    it(`${what}: "${temporaryText(words, example)}", its spoken name the words it had; the example finds an item by the picker's own filter, a made-up word none`, () => {
      const { container } = open(items(), words, example);
      const input = container.querySelector('input');
      expect(input.getAttribute('placeholder')).toBe(`${words.replace(/(…|\.\.\.)$/, '')}, e.g. ${example}`);
      expect(input.getAttribute('aria-label')).toBe(words);
      const before = rows(container);
      fireEvent.change(input, { target: { value: example } });
      const found = rows(container);
      expect(found).toBeGreaterThan(0);
      fireEvent.change(input, { target: { value: 'zzqxvkj' } });
      expect(rows(container)).toBeLessThan(Math.max(found, 1));
      expect(before).toBeGreaterThanOrEqual(found);
    });
  }
});

describe('the custom content pickers', () => {
  for (const [bucket, example] of Object.entries(PICKER_EXAMPLE_BY_BUCKET)) {
    it(`${bucket}: "${example}" finds a suggestion by the picker's own filter; a made-up word none`, () => {
      const { container } = render(<EntityPicker category={bucket} value={[]} onChange={() => {}} placeholder={`Search ${bucket}…`} example={example} />);
      const input = container.querySelector('input');
      expect(input.getAttribute('placeholder')).toBe(`Search ${bucket}, e.g. ${example}`);
      expect(input.getAttribute('aria-label')).toBe(`Search ${bucket}…`);
      expect(example, 'a common noun reads in lower case').toBe(example.toLowerCase());
      fireEvent.focus(input);
      fireEvent.change(input, { target: { value: example } });
      // the filter is case-blind: the same text in capitals finds the same rows
      const lower = container.querySelectorAll('[role="option"]').length;
      fireEvent.change(input, { target: { value: example.toUpperCase() } });
      expect(container.querySelectorAll('[role="option"]').length).toBe(lower);
      fireEvent.change(input, { target: { value: example } });
      expect(container.querySelectorAll('[role="option"]').length).toBeGreaterThan(0);
      fireEvent.change(input, { target: { value: 'zzqxvkj' } });
      expect(container.querySelectorAll('[role="option"]')).toHaveLength(0);
    });
  }
  it('a bucket with nothing of its own (factions) has no example: the words stand as they were', () => {
    expect(PICKER_EXAMPLE_BY_BUCKET.factions).toBeUndefined();
    expect(temporaryText('Search factions…', '')).toBe('Search factions…');
  });
});

describe('the temporary text\'s ink on the ground of each field', () => {
  it('the house\'s second ink passes the text floor (4.5 to 1) on every ground a field of this order stands on', () => {
    for (const ground of [CARD, CARD_ALT, swatch.white, '#FBF5E6']) expect(ratio('#6B5340', ground), ground).toBeGreaterThanOrEqual(4.5);
  });
  it('the shared rule draws the second ink at full strength, and each field that has no sheet of its own takes it', () => {
    expect(readFileSync('src/styles/searchTempText.css', 'utf8')).toMatch(/\.sf-temp-text::placeholder\s*\{\s*color:\s*var\(--oc-ink-secondary\);\s*opacity:\s*1;/);
    for (const f of ['src/components/CommandPalette.jsx', 'src/components/map/HeraldStrip.jsx', 'src/components/map/SettlementPalette.jsx', 'src/components/settlement/CatalogPicker.jsx', 'src/components/EntityPicker.jsx']) {
      const src = readFileSync(f, 'utf8');
      expect(src, f).toContain('searchTempText.css');
      expect(src, f).toContain('sf-temp-text');
    }
  });
});
