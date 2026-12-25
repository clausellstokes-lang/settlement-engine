/**
 * LayeredConfigurationPanel — the ONE progressive Create panel. Collapses
 * the Basic/Advanced ModeSelector fork into a single layered surface:
 *
 *   Character (Tier-1 card)  — the 17 archetypes, promoted out of SliderPanel.
 *   Foundations (always-on)  — size up to metropolis + the essentials.
 *   Fine-tune (collapsible)  — sliders, culture, age, presets (inside the panel).
 *   Deep constraints         — Institutions / Services / Trade, each a collapsible
 *                              that ABSORBS the old per-step wizard panels.
 *
 * The controls and their config→generator mapping are UNCHANGED — this is a UI
 * reshuffle of the same inputs, so a given config produces the byte-identical
 * settlement (generatorGoldenMaster is the proof). No defaults change.
 *
 * Funnel continuity: each Deep-constraints disclosure keeps the wizard STEP ID
 * (`institutions` / `services` / `trade`) and fires `wizard_step_viewed` the
 * first time it is expanded, so the existing funnel analytics still fire even
 * though the linear step wizard is gone. The `config` step id corresponds to the
 * Foundations/Fine-tune block (always mounted) and is reported on mount.
 *
 * Size is NOT gated for an ACCOUNT — free accounts already generate up to metropolis.
 *
 * ⛔ THE PRE-GENERATION OPTIONS ARE LOCKED FOR AN ANONYMOUS VISITOR (the owner, §934.34:
 * "only hamlet, village, and town can be accessed without signing in and only with
 * everything on random"). NOTHING IS HIDDEN — the owner's law. Every control is drawn
 * exactly as an account sees it and DISABLED, with the reason written above them through
 * the estate's one refusal notice, so a visitor can see what an account is for instead of
 * meeting a shorter page and never learning there was more.
 *
 * ⚠ A DISABLED CONTROL IS A COURTESY, NEVER THE GATE. `config` is persisted, so a stored
 * or hand-edited config can still reach a forge; the RULE is enforced at the one point
 * every generation funnels through (store/settlementGenerateAction.js), which forces the
 * random configuration. This panel is the half a reader can see.
 *
 * @enforced-by tests/ui/anonPreGenLocked.test.jsx
 */

import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { track, EVENTS } from '../../lib/analytics.js';
import { useStore } from '../../store/index.js';
import ConfigurationPanel from '../ConfigurationPanel.jsx';
import InstitutionalGrid, { useInstitutionsMatchCount, useInstitutionsRelatedCount } from '../InstitutionalGrid.jsx';
import ServicesTogglePanel, { useServicesMatchCount, useServicesRelatedCount } from '../ServicesTogglePanel.jsx';
import TradeDynamicsPanel, { useGoodsMatchCount, useGoodsRelatedCount } from '../TradeDynamicsPanel.jsx';
import { StripSearch } from '../ControlsStrip.jsx';
import CharacterPresetCard from './CharacterPresetCard.jsx';
import { FoldState, heldSetter } from './foldState.js';
import { RELATED_WORD, searchText } from './searchWords.js';
import { useSearchIdeas } from '../../hooks/useSearchIdeas.js';
import ResetConstraintsButton from './ResetConstraintsButton.jsx';
import PlaceInRegionCard from './PlaceInRegionCard.jsx';
import Disclosure from '../primitives/Disclosure.jsx';
import DesktopOnlyGate from '../primitives/DesktopOnlyGate.jsx';
import RefusalNotice from '../primitives/RefusalNotice.jsx';
import { REFUSAL_REASONS, refusalOf } from '../../lib/refusalReasons.js';
import useIsMobile from '../../hooks/useIsMobile.js';
import { SP } from '../theme.js';

// Deep-constraints sections — each keeps its wizard STEP ID so funnel analytics
// (wizard_step_viewed) still fire when the section is opened.
// No folded hint (STRICT C, rows A27, A20): each fold's title names what it holds, and
// each list's key names the three acts; `collapsedHint` stays a prop, given by none.
const DEEP_SECTIONS = [
  { id: 'institutions', label: 'Institutions', Panel: InstitutionalGrid },
  { id: 'services', label: 'Services', hint: 'A forced service is offered only where its institution stands.', Panel: ServicesTogglePanel },
  { id: 'trade', label: 'Exports', Panel: TradeDynamicsPanel },
];

/**
 * One collapsible Deep-constraints section, built on the canonical Disclosure
 * primitive. Disclosure's onFirstOpen fires exactly once on first open (per
 * mount), which preserves the existing single-fire funnel analytics
 * (wizard_step_viewed) without a hand-rolled `fired` ref. The descriptive hint
 * renders inside the disclosure, above the absorbed wizard Panel.
 * @param {{ id: string, label: string, hint: string, collapsedHint: string, Panel: React.ComponentType, first?: boolean }} props
 */
function DeepSection({ id, label, hint, collapsedHint, Panel, open, onOpenChange, query, count, related, held, setHeld }) {
  // SITE-PAGE CREATE Q, cure (a): the fold holds its panel's insides, so they outlive the panel when the fold shuts.
  const memory = useMemo(() => ({ values: held || {}, set: heldSetter(setHeld, id) }), [held, setHeld, id]);
  const onFirstOpen = () => {
    try {
      track(EVENTS.WIZARD_STEP_VIEWED, { step_id: id, mode: 'layered', direction: 'expand' });
    } catch { /* analytics must never affect the panel */ }
  };
  return (
    // On the sheet (SITE-PAGE CREATE H, 2026-12-09): the Disclosure's `sheet` form, a fold under a hairline; the
    // descriptive hint is the grammar's help line above the absorbed wizard Panel.
    <div data-section-id={id}>
      <Disclosure
        title={label} hint={collapsedHint} onFirstOpen={onFirstOpen} sheet
        open={open} onOpenChange={onOpenChange} actions={query ? matchWords(count, related) : null}
      >
        {hint && <p className="sg-help-line">{hint}</p>}
        <FoldState.Provider value={memory}><Panel query={query} /></FoldState.Provider>
      </Disclosure>
    </div>
  );
}

// SITE-PAGE CREATE S, cure (m): how long the text stands unchanged before the region says the folds' lines.
const REST_MS = 500;

// The one search's example (FIXES 8): typed as it stands, the folds' own filters find rows (held by tests/ui/searchFieldExamples.test.jsx).
export const DESIGNER_SEARCH_EXAMPLE = 'blacksmith';

// The words a fold's line says while the section's search holds a text (the owner's ruled words, 2026-12-09).
// A fold that matches nothing and holds rows that only belong to the text says the word they stand under (SEARCH IDEAS).
function matchWords(n, related = 0) {
  return n === 0 ? (related ? RELATED_WORD : 'No matches') : n === 1 ? '1 match' : `${n} matches`;
}

// SITE-PAGE CREATE T, cure (e): whether a row of the folds (under a text, every row a panel draws is a match) stands in the
// window between the held field's foot and the window's, inside the list that scrolls it, if one does.
function matchInWindow(wrap, folds) {
  const top = wrap.getBoundingClientRect().bottom;
  for (const row of folds.querySelectorAll('.sheet-fold-body [role="button"]')) {
    const r = row.getBoundingClientRect();
    const clip = row.closest('.cr-goods-list')?.getBoundingClientRect();
    const lo = clip ? Math.max(top, clip.top) : top;
    const hi = clip ? Math.min(window.innerHeight, clip.bottom) : window.innerHeight;
    if (r.height > 0 && r.bottom > lo && r.top < hi) return true;
  }
  return false;
}

/**
 * THE ONE SEARCH (SITE-PAGE CREATE M, commit 2b; the owner, 2026-12-09: "there's needs to be a search engine because
 * that's over 300 items to choose from"): one field on the section's line filters the three folds at once, each by its
 * panel's own rule (the panel's filter, read by the panel and by its count hook). While a text stands each fold's line
 * says how many of its rows match; a fold with matches is open, one with none shut, and a fold the person opens or
 * shuts by hand keeps that choice while the text stands. Emptying the text returns each fold to how it stood before.
 * The text lives only while the form is open: nothing stored, never part of a request.
 * @enforced-by tests/components/sectionSearch.test.jsx
 */
function ConstraintFolds() {
  const [typed, setTyped] = useState('');
  // SITE-PAGE CREATE R, cures (f) and (j): the field keeps what was typed; the folds, their counts and the panels read it
  // as the search reads it, its words joined by one space (no spaces at its ends; a text of spaces is no text).
  const query = searchText(typed);
  useSearchIdeas(!!query); // the folds are drawn anew once the table of themes is there
  const [restOpen, setRestOpen] = useState({});
  const [queryOpen, setQueryOpen] = useState({});
  // Each fold's panel's insides (cure (a)), by fold id; in memory only.
  const [held, setHeld] = useState({});
  // SITE-PAGE CREATE Q, cure (c) (E-42 point 2): a fold is opened by the search wherever the text matches a row of it with
  // its filter at "All" (`matched`), and its line counts what it then shows, its panel's filter with the text (`counts`).
  const filterOf = (id) => held[id]?.filterMode ?? 'all';
  const matched = {
    institutions: useInstitutionsMatchCount(query),
    services: useServicesMatchCount(query),
    trade: useGoodsMatchCount(query),
  };
  const counts = {
    institutions: useInstitutionsMatchCount(query, filterOf('institutions')),
    services: useServicesMatchCount(query, filterOf('services')),
    trade: useGoodsMatchCount(query, filterOf('trade')),
  };
  // What only belongs to the text (SEARCH IDEAS): it opens a fold as a match does, whatever the fold's filter then hides (`belongs`).
  const belongs = { institutions: useInstitutionsRelatedCount(query), services: useServicesRelatedCount(query), trade: useGoodsRelatedCount(query) };
  const related = {
    institutions: useInstitutionsRelatedCount(query, filterOf('institutions')),
    services: useServicesRelatedCount(query, filterOf('services')),
    trade: useGoodsRelatedCount(query, filterOf('trade')),
  };
  // SITE-PAGE CREATE S, cure (m) (the owner's word, E-48 point 5; E-71): A SCREEN READER IS TOLD THE COUNTS ONCE THE TYPING
  // RESTS. One polite region no eye sees says each fold's name with its count line, in the folds' order, in the page's own
  // words, once the searched text has stood unchanged for REST_MS; emptied when that text changes, so it is never written
  // on a key. It is drawn only while a text stands (from the first key, before its words), so nothing of the section at
  // rest moves. In memory only.
  const [rested, setRested] = useState('');
  useEffect(() => {
    if (!query) return undefined;
    const t = setTimeout(() => setRested(query), REST_MS);
    return () => clearTimeout(t);
  }, [query]);
  const spoken = query && rested === query ? `${DEEP_SECTIONS.map((s) => `${s.label}: ${matchWords(counts[s.id], related[s.id])}`).join('. ')}.` : '';
  const onQuery = (text) => {
    setTyped(text);
    if (searchText(text) !== query) setRested('');
    if (!searchText(text)) setQueryOpen({});
  };
  // SITE-PAGE CREATE T, cure (e) (E-42 point 3 (e)): WHAT MATCHES IS IN THE WINDOW. Once the panels have drawn the settled
  // text (the render a key's deferred value brings, which opens the groups: after the key's own frame), one read of the
  // window: where a fold shows a match and no row that matches stands in the window, the page moves so that the head of
  // the first fold that shows a match stands just under the held field (the folds' scroll margin, createForms.css). Never
  // while a matching row stands in the window, never twice for one text, never in the render where the text first
  // stands. Nothing laid out (no box for the field), nothing read. Where the person stood is not given back at the clear.
  const settled = useDeferredValue(query, '');
  const wrapRef = useRef(null);
  const foldsRef = useRef(null);
  const seen = useRef({ query: '', read: '' });
  useLayoutEffect(() => {
    const s = seen.current;
    const fresh = s.query !== query;
    s.query = query;
    if (!query) { s.read = ''; return; }
    if (fresh || settled !== query || s.read === query) return;
    s.read = query;
    const wrap = wrapRef.current; const folds = foldsRef.current;
    const first = DEEP_SECTIONS.find((d) => counts[d.id] > 0) || DEEP_SECTIONS.find((d) => related[d.id] > 0);
    if (!first || !wrap || !folds || wrap.getBoundingClientRect().height === 0 || matchInWindow(wrap, folds)) return;
    folds.querySelector(`[data-section-id="${first.id}"] .sheet-fold-head`)?.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
  const openOf = (id) => (query ? (queryOpen[id] ?? matched[id] + belongs[id] > 0) : !!restOpen[id]);
  const setOpenOf = (id) => (next) => (query
    ? setQueryOpen((m) => ({ ...m, [id]: next }))
    : setRestOpen((m) => ({ ...m, [id]: next })));
  return (
    <>
      <div className="cr-search" ref={wrapRef}>
        <StripSearch search={typed} setSearch={onQuery} placeholder="Search this section" example={DESIGNER_SEARCH_EXAMPLE} />
      </div>
      <div className="cr-folds" ref={foldsRef}>
        {DEEP_SECTIONS.map((s) => (
          <DeepSection
            key={s.id} {...s}
            open={openOf(s.id)} onOpenChange={setOpenOf(s.id)} query={query} count={counts[s.id]} related={related[s.id]}
            held={held[s.id]} setHeld={setHeld}
          />
        ))}
      </div>
      {query && <p className="sr-only" aria-live="polite">{spoken}</p>}
    </>
  );
}

/**
 * @param {{ mode?: 'basic'|'advanced', showPlaceInRegion?: boolean }} [props]
 *   mode — 'basic' renders Character + Foundations only (the simulator rolls
 *     priorities, resources, stress, institutions, services, and trade from
 *     working defaults). 'advanced' (default) additionally exposes Fine-tune,
 *     the Deep-constraints sections, and Place in Region. This is the load-
 *     bearing difference between the two Create modes.
 *   showPlaceInRegion — render the premium "Place in Region" close-out card;
 *     only shown in advanced mode.
 */
export default function LayeredConfigurationPanel({ mode = 'advanced', showPlaceInRegion = true } = {}) {
  const advanced = mode === 'advanced';
  // Mobile pass (Phase 5): Advanced is a desktop authoring console — the
  // Deep-constraints editors (Institutions / Services / Trade) and Fine-tune are
  // dense, sub-44px, nested-scroll surfaces with no room on a phone. Per the
  // confirmed MIX rule we keep the BASIC authoring path on mobile (Character
  // chips + Foundations + name + Generate, which already collapse to one column)
  // and defer the hard constraints behind a calm "best on desktop" gate. The flag
  // is read reactively so the surface adapts on rotation; desktop is untouched
  // (advancedOnDesktop === advanced when not mobile), so its render is unchanged.
  const mobile = useIsMobile();
  const advancedOnDesktop = advanced && !mobile;
  // §934.34 — the pre-generation options belong to an account. Read through the store's
  // own selector so this panel carries no second copy of the rule.
  const canCustomize = useStore((s) => (typeof s.canCustomizePreGeneration === 'function'
    ? s.canCustomizePreGeneration() : true));
  // The Foundations/Fine-tune block is always mounted — report its step id once
  // on mount so the funnel's `config` step still registers without the linear wizard.
  useEffect(() => {
    try {
      track(EVENTS.WIZARD_STEP_VIEWED, { step_id: 'config', mode: 'layered', direction: 'mount' });
    } catch { /* analytics must never affect the panel */ }
  }, []);

  return (
    <div data-testid="layered-configuration-panel" style={{ display: 'flex', flexDirection: 'column' }}>
      {/* ⛔ THE REASON, ABOVE THE CONTROLS IT EXPLAINS (§934.34). Rendered through the
          estate's ONE refusal notice so an anonymous visitor meets the same voice here as
          at every other gate, and the sentence names the sizes an account reaches from
          the same derivation the hero's does. */}
      {!canCustomize && (
        <div data-testid="pre-gen-locked-notice" style={{ marginBottom: SP.md }}>
          <RefusalNotice refusal={refusalOf(REFUSAL_REASONS.PRE_GEN_LOCKED)} />
        </div>
      )}
      {/* ⛔ ONE FIELDSET, NOT A DISABLED PROP ON EVERY CONTROL. `disabled` on a fieldset
          disables every form control inside it — including ones added tomorrow — which is
          the difference between a rule and a sweep somebody has to remember to extend.
          The border/padding/margin resets keep the rendered box identical to the <div> it
          replaces, so an account's panel is byte-identical to what it was. */}
      <fieldset
        disabled={!canCustomize}
        data-testid="pre-gen-options"
        data-pre-gen-locked={!canCustomize ? '' : undefined}
        style={{ border: 0, padding: 0, margin: 0, minWidth: 0, display: 'flex', flexDirection: 'column' }}
      >
      {/* Tier-1: Character preset. In Advanced this card also hosts the five
          always-on priority sliders (archetype chips + Random/Custom + sliders
          reconciled into one control); Basic shows archetype chips only. On
          mobile the Advanced slider/Custom surface defers to desktop, so the card
          renders its Basic chip-only form (the priorities still roll from
          defaults) — keeping the phone path to the Basic authoring shape. */}
      <CharacterPresetCard advanced={advancedOnDesktop} />

      {/* ON THE SHEET (SITE-PAGE CREATE D, 2026-12-08; Advanced at a desk SITE-PAGE CREATE H, 2026-12-09): Foundations
          is a section of Create's working sheet on every path: the grammar's h2, its choices in the form's
          columns and its lines to write on (ConfigurationPanel). Fine-tune (nearby resources, stress) is Advanced at a desk's
          alone; on a phone it defers to desktop, the phone keeping the Foundations fields in one column. The band and
          the card it replaced are gone; the wash's paper is the plate the owner's 2026-11-10 order asks for.
          @enforced-by tests/components/createFormFrame.test.jsx, tests/components/createHeadersOnPlates.test.jsx */}
      <section data-section-id="config" className="cr-section" aria-labelledby="cr-foundations">
        <h2 id="cr-foundations" data-testid="foundations-band">Foundations</h2>
        <ConfigurationPanel showFineTune={advancedOnDesktop} />
      </section>

      {/* Deep constraints (Advanced only): collapsibles absorbing Institutions / Services / Trade. Basic mode
          randomises these. ON THE SHEET (SITE-PAGE CREATE H, 2026-12-09): a section of Create's working sheet, the
          grammar's h2 and its line, the group-level undo (Clear all, which clears the three grids' bags at once) beside
          the line, the three folds under it; the band and its card edge are gone.
          @enforced-by tests/components/createFormFrame.test.jsx */}
      {advancedOnDesktop && (
        <section className="cr-section" aria-labelledby="cr-constraints">
          <h2 id="cr-constraints" data-testid="constraints-band">Institutions, services and exports</h2>
          <div className="cr-line-tools">
            <ResetConstraintsButton />
          </div>
          <ConstraintFolds />
        </section>
      )}

      {/* Mobile + Advanced: the hard-constraint editors (Institutions, Services,
          Trade) and the Fine-tune dials are raw authoring tools with no readable
          preview to teaser, so they get the plain "best on desktop" gate. Basic
          authoring stays fully usable on the phone above: pick a character, set
          the foundations, name it, and Generate. The constraints roll from
          working defaults until refined on a larger screen. */}
      {advanced && mobile && (
        <div style={{ marginTop: SP.md }} data-testid="deep-constraints-mobile-gate">
          <DesktopOnlyGate
            title="Open on a wider screen to force or exclude institutions, services and exports."
            message={null}
          />
        </div>
      )}

      {/* Premium "Place in Region" close-out (Advanced only) — assign to a
          campaign/region + an optional deity at birth. Self-gates for non-premium.
          Deferred to desktop on mobile alongside the rest of the Advanced console. */}
      {advancedOnDesktop && showPlaceInRegion && (
        <div style={{ marginTop: SP.md }}>
          <PlaceInRegionCard />
        </div>
      )}
      </fieldset>
    </div>
  );
}
