/**
 * compendium/CompendiumDashboard.jsx — the landing grid + the A–Z index.
 *
 * The landing (/compendium) is the intro and one flush grid of boxes, a box per
 * section. The A–Z index is the orphan-proof HTML sitemap:
 * every named entry across every catalog, alphabetised, each a stable deep-link into
 * its hub + section anchor.
 */

import { useMemo } from 'react';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { compendiumGlobalSearchIndex } from './institutionSearchEntries.js';
import { askCompendium } from './compendiumSearchList.js';
import { useSearchIdeas } from '../../hooks/useSearchIdeas.js';
import { isListAsked } from '../../domain/search/searchList.js';
import { sectionSlugForTab } from '../../lib/compendiumSections.js';
import { compareNames, orderByGroup, orderByName } from '../../design/organic/lookOrder.js';
import { RelatedRows, SectionIndex, RollRow, classAnchor } from './CompendiumRoll.jsx';

// Real, crawlable URL for a hub/entry — the A–Z is an HTML sitemap, so its links
// are true hrefs (SEO + open-in-new-tab); onClick does the smooth in-page nav.
// Since the owner's word of 2026-11-10 every section is its own page: /compendium/<slug>.
const hubHref = (tab, anchor) => `/compendium/${sectionSlugForTab(tab)}${anchor ? `#${anchor}` : ''}`;
const onLink = (e, onNavigate, tab, anchor) => { e.preventDefault(); onNavigate(tab, anchor); };

// THE TILE'S PAINTING: one image per section, a crop of the repository's own stock
// (public/backgrounds/*), sized for the tile at 2x (800 x 320 webp) and committed under
// public/backgrounds/compendium/<slug>.webp. Never a new or generated image.
const TILE_W = 800;
const TILE_H = 320;

/**
 * THE LANDING'S TILES, IN THE SITE GRAMMAR (SITE-PAGE COMPENDIUM, the accepted sample's
 * `hub-new.html`, its rule D; the classes are src/styles/compendiumPage.css's, under `.sg`): each
 * section's painting stands WHOLE in a hairline ring, its name on the paper under it,
 * never on the painting (no scrim). The sections group under their own kickers, printed once each as
 * a group head ("The world", "How it works"); a section with no kicker (the A–Z index, custom
 * content) stands in the headless half-row. Four to a row at the working width, two on a phone (the
 * stylesheet's media rules). Each tile is a LINK to its section page inside a nav landmark.
 * My Custom Content keeps the launch skin's mark (`data-skin="launch"`) and the existing "Available
 * at launch" pill while purchases are closed (lib/launchGate.js); its name stands on the paper in
 * ink like every tile's. While its door is shut (lib/underDevelopment.js) it wears the door's own
 * two words instead, whatever the launch's gate says: ONE DOOR, ONE MARK (the chair's N-136 point 2 (c);
 * tests/components/oneDoorOneMark.test.jsx), set on the paper under its name.
 *
 * @param {{ sections: ReadonlyArray<{ slug: string, tab: string, kicker?: string, label: string }>,
 *   customCount?: number, onOpen: (slug: string) => void, launchLocked?: boolean }} props
 */
export function CompendiumHubGrid({ sections, customCount = 0, onOpen, launchLocked = false }) {
  // The groups A to Z by kicker, then the headless rest; the tiles A to Z by name in each (LISTS 97). The table itself does
  // not move: the router and the site map read it.
  const groups = orderByGroup(sections, { nameOf: (sec) => sec.label, groupOf: (sec) => sec.kicker || '' })
    .map(({ label: key, members: items }) => ({ key, items }));
  const half = (g) => g.items.length <= 2;
  return (
    <nav aria-label="Compendium sections" className="cx-hub-groups">
      {groups.map((g) => (
        <section key={g.key || 'rest'} aria-label={g.key || undefined}
          className={[half(g) ? 'cx-half' : '', g.key ? '' : 'cx-nohead'].filter(Boolean).join(' ') || undefined}>
          {g.key && <h2 className="cx-group">{g.key}</h2>}
          <ul data-compendium-grid="" className="cx-tiles">
            {g.items.map(({ slug: s, tab, label }) => {
              const isCustom = tab === 'custom';
              const count = isCustom && customCount > 0 ? customCount : undefined; // your own pieces alone are counted (second pass, row 1252)
              const doorShut = isCustom && doorClosed(DOOR.CUSTOM_CONTENT);
              const locked = isCustom && launchLocked && !doorShut;
              return (
                <li key={s}>
                  <a href={`/compendium/${s}`} onClick={(e) => { e.preventDefault(); onOpen(s); }}
                    data-skin={locked ? 'launch' : undefined}>
                    <img src={`/backgrounds/compendium/${s}.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async"
                      width={TILE_W} height={TILE_H} />
                    <span className="cx-tile-line">
                      <span data-tile-name="" className="cx-tile-name">{label}</span>
                      {count !== undefined && <span data-tile-count="" className="cx-tile-count">{count}</span>}
                    </span>
                    {locked && <span className="cx-tile-pill"><AvailableAtLaunchPill /></span>}
                    {doorShut && <span className="cx-tile-pill"><UnderDevelopmentMark doors={DOOR.CUSTOM_CONTENT} block /></span>}
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}

// The letter an entry stands under: the last letter that is not after it by the one helper's own rule, so a leading "The" is not
// counted and "The Great Calamity" stands under G (LISTS 126); a name no letter precedes (a figure) stands under "#".
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const letterOf = (term) => LETTERS.filter((l) => compareNames(l, term) <= 0).pop() || '#';

// The A to Z (SITE-PAGE COMPENDIUM 13; second pass, rows 1259 to 1264): the one list of names the front page's search reads
// (`compendiumGlobalSearchIndex`), so every name the Compendium explains stands here. An index of its letters; each letter a head
// and a roll in two columns, as an index in a book (one on a phone); each entry a plain row whose name is its link, the word beside
// it what it is, and its mark where it waits on a closed door. UNDER A SEARCH the names it finds stay under their letters, the best of
// each letter first, by the front page's own rule (`askCompendium`), and the few that only belong to the words stand last.
export function AtoZIndex({ onNavigate, search = '' }) {
  const ideas = useSearchIdeas(isListAsked(search));
  const { groups, related } = useMemo(() => {
    const byLetter = new Map();
    const found = isListAsked(search) ? askCompendium(search) : { direct: null, related: [] };
    for (const e of found.direct || orderByName(compendiumGlobalSearchIndex(), (x) => x.term)) {
      const key = letterOf(e.term);
      if (!byLetter.has(key)) byLetter.set(key, []);
      byLetter.get(key).push(e);
    }
    return { groups: [...byLetter.entries()].sort(([a], [b]) => (a < b ? -1 : 1)), related: found.related };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `ideas`: asked anew once the table of themes is there
  }, [search, ideas]);
  return <>
    {/* The letters' index stands before `#az`: every link under `#az` is an entry's section address. */}
    <SectionIndex items={groups.map(([letter]) => ({ id: classAnchor(letter), word: letter }))} />
    <div id="az" data-filter-keep="">
      {groups.map(([letter, list]) => (
        <section key={letter}>
          <h2 id={classAnchor(letter)}>{letter}</h2>
          <ul className="cx-roll cx-roll--index">
            {list.map((e) => (
              <RollRow key={e.id} core={e.category} mark={e.doors && <UnderDevelopmentMark doors={e.doors} />}
                name={<a href={hubHref(e.tab, e.anchor)} onClick={(ev) => onLink(ev, onNavigate, e.tab, e.anchor)}>{e.term}</a>} />
            ))}
          </ul>
        </section>
      ))}
    </div>
    <RelatedRows entries={related.map((e) => ({ ...e, text: e.category }))} />
  </>;
}
