/**
 * compendium/CompendiumDashboard.jsx — the landing grid + the A–Z index.
 *
 * The landing (/compendium) is the intro and one flush grid of boxes, a box per
 * section with its count (from the generated artifact) where it has one. The A–Z index is the orphan-proof HTML sitemap:
 * every named entry across every catalog, alphabetised, each a stable deep-link into
 * its hub + section anchor.
 */

import { useMemo } from 'react';
import AvailableAtLaunchPill from '../primitives/AvailableAtLaunchPill.jsx';
import UnderDevelopmentMark from '../UnderDevelopmentMark.jsx';
import { DOOR, doorClosed } from '../../lib/underDevelopment.js';
import { COMPENDIUM_DATA as CD } from '../../domain/compendium/generated/compendiumData.generated.js';
import { slug } from './registrySlug.js';
import { sectionSlugForTab } from '../../lib/compendiumSections.js';
import { compareNames, orderByGroup, orderByName } from '../../design/organic/lookOrder.js';
import { SectionIndex, RollRow, classAnchor } from './CompendiumRoll.jsx';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { operationShown, shownOperations } from '../../lib/underDevelopmentOperations.js';
import { compendiumOperationsShown } from '../../lib/compendiumOperationsGate.js';

// Real, crawlable URL for a hub/entry — the A–Z is an HTML sitemap, so its links
// are true hrefs (SEO + open-in-new-tab); onClick does the smooth in-page nav.
// Since the owner's word of 2026-11-10 every section is its own page: /compendium/<slug>.
const hubHref = (tab, anchor) => `/compendium/${sectionSlugForTab(tab)}${anchor ? `#${anchor}` : ''}`;
const onLink = (e, onNavigate, tab, anchor) => { e.preventDefault(); onNavigate(tab, anchor); };

// THE LANDING'S COUNTS, keyed by section tab: a tile carries its count where the old
// Overview card carried one, read from the generated artifact, never typed. (The tile's
// one-line description was dropped with the imagery — the owner, 2026-11-10: "Behind each
// box should be imagery … with regal gold for the lettering of the button".)
const BOX_COUNTS = {
  tiers:        CD.tiers.length,
  power:        CD.archetypes.count,
  institutions: CD.institutions.distinctNames,
  operations:   shownOperations(CD.operations.entries).length, // a shut door's operations are not counted (N-122 point 5 (b))
  living:       CD.systems.length,
  calamity:     CD.calamity.flavors.length,
  neighbour:    CD.relationships.count,
};

// THE TILE'S PAINTING: one image per section, a crop of the repository's own stock
// (public/backgrounds/*), sized for the tile at 2x (800 x 320 webp) and committed under
// public/backgrounds/compendium/<slug>.webp. Never a new or generated image.
const TILE_W = 800;
const TILE_H = 320;

/**
 * THE LANDING'S TILES, IN THE SITE GRAMMAR (SITE-PAGE COMPENDIUM, the accepted sample's
 * `hub-new.html`, its rule D; the classes are src/styles/compendiumPage.css's, under `.sg`): each
 * section's painting stands WHOLE in a hairline ring, its name and its count on the paper under it,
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
              const count = isCustom ? (customCount > 0 ? customCount : undefined) : BOX_COUNTS[tab];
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

// Every named entry, flattened, with its destination tab + entry anchor.
function buildIndexEntries() {
  const out = [];
  for (const a of CD.archetypes.entries) out.push({ term:a.name, tab:'power', anchor:'archetypes', kind:'Archetype' });
  // The A–Z entry shows the operation's authored, human label (not the raw camelCase
  // opType); the anchor stays op-<slug(opType)> so existing deep-links survive.
  // While the Compendium's Operations section is hidden (lib/compendiumOperationsGate.js compendiumOperationsShown) no operation is in the A to Z.
  const operationsShown = compendiumOperationsShown();
  for (const o of CD.operations.entries) {
    if (!operationsShown) break;
    if (!operationShown(o.opType)) continue; // a shut door's operation is not in the A to Z (N-122 point 5 (b))
    out.push({ term:o.label, tab:'operations', anchor:`op-${slug(o.opType)}`, kind:'Operation' });
  }
  for (const s of CD.systems) out.push({ term:s.label, tab:'living', anchor:`system-${slug(s.id)}`, kind:'System' });
  for (const r of CD.relationships.entries) out.push({ term:r.label, tab:'neighbour', anchor:'neighbours', kind:'Relationship' });
  for (const t of CD.tiers) out.push({ term:SIZE_LABEL[t.id] || t.label, tab:'tiers', anchor:`tier-${t.id}`, kind:'Size' });
  for (const f of CD.calamity.flavors) out.push({ term:f.title, tab:'calamity', anchor:`calamity-${slug(f.key)}`, kind:'Calamity' });
  return out;
}

// The letter an entry stands under: the last letter that is not after it by the one helper's own rule, so a leading "The" is not
// counted and "The Great Calamity" stands under G (LISTS 126); a name no letter precedes (a figure) stands under "#".
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
const letterOf = (term) => LETTERS.filter((l) => compareNames(l, term) <= 0).pop() || '#';

// The A to Z on the Institutions page's pattern (SITE-PAGE COMPENDIUM 13; `CompendiumRoll.jsx`): its line as a note; an
// index of its letters, each with its count; each letter a head and a roll of its entries, each a plain row whose name is
// its link and whose kind is the row's mark. The words as the page printed them. `#az` stays the body's one wrapper (the
// links are read under it), so UNDER A SEARCH the panel's in-place filter keeps or hides each letter whole, as before.
export function AtoZIndex({ onNavigate }) {
  const groups = useMemo(() => {
    const entries = orderByName(buildIndexEntries(), (e) => e.term);
    const byLetter = new Map();
    for (const e of entries) {
      const key = letterOf(e.term);
      if (!byLetter.has(key)) byLetter.set(key, []);
      byLetter.get(key).push(e);
    }
    return [...byLetter.entries()];
  }, []);
  const total = useMemo(() => groups.reduce((n, [, list]) => n + list.length, 0), [groups]);
  return <>
    {/* The letters' index stands before `#az`: every link under `#az` is an entry's section address. */}
    <SectionIndex label="A to Z by letter" whole items={groups.map(([letter, list]) => ({ id: classAnchor(letter), word: letter, count: list.length }))} />
    <div id="az">
      <div className="sg-prose cx-note">
        <p><strong>{total}</strong> entries</p>
      </div>
      {groups.map(([letter, list]) => (
        <section key={letter}>
          <h2 id={classAnchor(letter)}>{letter}</h2>
          <ul className="cx-roll">
            {list.map((e) => (
              <RollRow key={`${e.kind}-${e.term}`} core={e.kind}
                name={<a href={hubHref(e.tab, e.anchor)} onClick={(ev) => onLink(ev, onNavigate, e.tab, e.anchor)}>{e.term}</a>} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  </>;
}
