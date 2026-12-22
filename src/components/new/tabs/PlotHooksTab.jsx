/**
 * PlotHooksTab.jsx — the Summary group's "Plot Hooks" sub-tab (spec §8).
 *
 * Structural plot hooks aggregated from NPCs, factions, tensions, economy,
 * safety, history and relationships via domain/dossier/plotHooks. These are
 * simulation-derived seeds — always available, NOT gated on the AI narrative
 * layer (that's what the purple-tinted Guidance sub-tab is for). Previously
 * rendered inline inside SummaryTabV2; promoted to its own sub-tab so DM
 * Summary and Plot Hooks read as the distinct surfaces the spec calls for.
 */
import { orderByName } from '../../../design/organic/lookOrder.js';
import { useMemo } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicPlotHooks.css';

import { collectPlotHooks, groupPlotHooksBySourcePage, PLOT_HOOK_CATEGORIES } from '../../../domain/dossier/plotHooks.js';
import { collectPlotHooksShown } from '../../../domain/dossier/storedHookShown.js';
import { nameOrTokenCase } from '../labelLadder.js';
import { townPrinted } from '../../../domain/display/townPrinted.js';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { useHookNames } from '../../dossier/HookNamesContext.jsx';
import EntityLink from '../../primitives/EntityLink.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { Surface } from '../../organic/Manuscript.jsx';
import { SectionHead, Entry } from '../../organic/Devices.jsx';
import PartMarks, { FieldWords } from '../../editKit/PartMarks.jsx';
import { editFor, isTakenOut } from '../../editKit/ownEdit.js';
import { useEditKit } from '../../editKit/EditKitContext.jsx';
import { useOwnWords } from '../../editKit/OwnWordsContext.jsx';
import { hookHome, hookPlace, hookSlots } from '../../../domain/editKit/hookSlots.js';
import { ownWordsText } from '../../../domain/editKit/ownWords.js';

/**
 * ⭐ THE PAGE IS THE HOOK CARDS AND NOTHING ABOVE THEM (chair rulings, RULINGS-T1 Plot
 * Hooks, 2026-10-30; rubric R6, R1). The "Plot hooks" title on the Plot Hooks tab is CUT
 * (it re-announced the tab), and DS-HK-1's framing paragraph is CUT with its desk position
 * (`plot_hooks.framing` glances): it restated the cards' categories as aphorisms on 991 of
 * 1000 towns. The cards are GROUPED BY THE PAGE THEIR SOURCE FACT LIVES ON, under a caption
 * naming that page (domain/dossier/plotHooks.js :: groupPlotHooksBySourcePage), so the
 * per-card category tag, which said the same thing again, is gone too; the card's left rule
 * keeps the category colour.
 *
 * PLOT HOOKS IN THE NEW LOOK (LOOK SUMMARY 2, 2026-12-15; the owner's order "get rid of the old look now in favor for
 * the new look on all surfaces", T-21 point 3). Rebuilt IN PLACE in the kit's devices (organic/Devices.jsx, its sheet
 * organicDevices.css, and this tab's own organicPlotHooks.css), in the forms the rebuilt tabs already have: the page is
 * the kit's page; each source page's caption is a section head the floating list reads (an `h2.lk-sechead__text` with
 * an address); each card is an entry, its source the entry's name and its hook sentences the entry's description. Every
 * read is the read the old tab made, through the same helpers, in the same order, and every word is the old tab's. The
 * category colour the old card's left rule drew with no word goes to the entry as `todayStripe`, so the owner's accent
 * decides whether it is drawn (the Overview's rule). The cards' old test ids are carried on a plain wrapper.
 */

/**
 * ProseParagraph.jsx :: MentionText, mirrored with the look's link form (as the rebuilt tabs mirror it): the same
 * `linkMentions` over the same words, each link drawn in the look's form (`lookLink.js :: LOOK_LINK_STYLE`). It changes
 * how a link is drawn, never whether a name is a link.
 */
function HookMentions({ text, structural = false }) {
  const { index, scope } = useDossierEntities();
  if (typeof text !== 'string' || !text) return text ?? null;
  const segments = linkMentions(text, index, scope, { selfId: null, structural });
  if (segments.length === 1 && segments[0].type === 'text') return townPrinted(text);
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : townPrinted(seg.value)))}</>;
}

/**
 * THE QUILL OF A HOOK (QUILLS 1, (e)): it opens the page of the thing the hook belongs to, at that hook (an NPC's hook the NPC's own page).
 * It stands at the right of the entry's name; where one name carries hooks of several things, each at the right of its own line. A line two
 * people share opens the first and says whose it is (`of`). None on a line the page works out: such a hook has no place in the record.
 * No eye: players do not see this page unless the maker opens it for them.
 */
function HookQuill({ hook }) {
  return hook.place ? <PartMarks address={hook.place.part} field={hook.place.field} label={`the hook of ${nameOrTokenCase(hook.of ?? hook.source)}`} called={hook.place.part.startsWith('card:') && hook.of ? nameOrTokenCase(hook.of) : ''} quill /> : null;
}
/** A hook's words: the forged, or the maker's own as written, their names links. */
function HookWords({ hook }) {
  return hook.own ? <FieldWords part={hook.own.part} field={hook.own.field} selfId={null} /> : <HookMentions text={hook.text} />;
}

/**
 * One hook card, extracted verbatim from the tab's group list (BUILD-W2-SEARCH U2, no
 * behaviour change) so the dossier search mounts a hook through its own card.
 */
export function PlotHookCard({ hook }) {
  const cat = PLOT_HOOK_CATEGORIES[hook.category] || PLOT_HOOK_CATEGORIES.tension;
  return (
    <div className="lk-plothooks-card" data-testid="plot-hook-card">
      {/* `nameOrTokenCase`: this field is `npc.name` for an NPC hook and
          `parties.join(' against ')` for a faction one; it cases a raw token ("npc"
          reads "NPC") and leaves a generated name exactly as spelled. The name wraps,
          never clamped (ODQ §934.23: a floor inside a clamp shows less). */}
      <Entry name={<><HookMentions text={nameOrTokenCase(hook.source)} structural /><HookQuill hook={hook} /></>} todayStripe={cat.color}>
        {hook.gone ? null : <p><HookWords hook={hook} /></p>}
      </Entry>
    </div>
  );
}

/**
 * THE TRIM (the owner, 2026-11-01, ODQ §934.103; rubric R6): within a page group, every hook
 * of one source sits under that source's name ONCE, in the collector's order of first
 * appearance, instead of one card per hook repeating the name. A source with a single hook
 * keeps the single card (which the dossier search also mounts).
 * @param {Array<{source:string}>} hooks
 * @returns {Array<{source:string, hooks:any[]}>}
 */
export function groupHooksBySource(hooks) {
  const groups = [];
  const bySource = new Map();
  for (const hook of hooks) {
    const key = String(hook?.source ?? '');
    let g = bySource.get(key);
    if (!g) { g = { source: key, hooks: [] }; bySource.set(key, g); groups.push(g); }
    g.hooks.push(hook);
  }
  return groups;
}

/**
 * ONE HOOK SENTENCE ONCE (X-50, "boilerplate once"; MERGE-CAR, the chair's ruling on tabSentencesOnce, the
 * people car's lane 3: one hook per card, so in a city or metropolis two cards of one kind can draw the
 * same line once their pools run dry). Within a page group, a hook whose TEXT an earlier hook already
 * holds folds into it: the line is printed once, its source naming every card that holds it ("A · B"),
 * in the collector's order of first appearance. Display-only: no record, field or golden moves.
 * @param {Array<{source:string, text:string}>} hooks
 * @returns {Array<{source:string, text:string}>}
 */
export function foldSharedHookText(hooks) {
  const out = [];
  const byText = new Map();
  for (const hook of hooks) {
    const text = String(hook?.text ?? '').trim();
    const seen = text ? byText.get(text) : undefined;
    if (!seen) { const copy = { ...hook, of: hook?.source }; out.push(copy); if (text) byText.set(text, { hook: copy, sources: [String(hook?.source ?? '')] }); continue; }
    const source = String(hook?.source ?? '');
    if (!seen.sources.includes(source)) { seen.sources.push(source); seen.hook.source = orderByName(seen.sources, nameOrTokenCase).join(' · '); }
  }
  return out;
}

/** One source, several hooks: the name once, then each hook on its own line. */
export function PlotHookSourceCard({ source, hooks }) {
  const cat = PLOT_HOOK_CATEGORIES[hooks[0]?.category] || PLOT_HOOK_CATEGORIES.tension;
  const oneThing = hooks.every((hook) => hook.place?.part === hooks[0]?.place?.part);
  return (
    <div className="lk-plothooks-card" data-testid="plot-hook-source-card">
      <Entry name={<><HookMentions text={nameOrTokenCase(source)} structural />{oneThing && <HookQuill hook={hooks[0]} />}</>} todayStripe={cat.color}>
        {hooks.map((hook, i) => (
          <p key={i} data-testid="plot-hook-line" className={!oneThing && hook.place ? 'ek-part' : undefined}><HookWords hook={hook} />{!oneThing && <HookQuill hook={hook} />}</p>
        ))}
      </Entry>
    </div>
  );
}

/**
 * THE HOOK THAT NAMES SOMEONE OF THE TOWN (the owner, 2026-12-21: "Some but not all"; HOOKS 2). On the maker's own page
 * alone (`HookNamesContext.jsx`: its one provider), a person's hook the naming answers is printed in its named form;
 * the record keeps the un-named line. A reader's page has no provider, and takes no name even inside one.
 * @template {{ text?: unknown, category?: unknown, parties?: ReadonlyArray<{ id?: unknown }> }} H
 * @param {H[]} hooks @param {null | ((personId: unknown, line: unknown) => string | null)} names
 * @returns {H[]}
 */
function withNames(hooks, names) {
  if (typeof names !== 'function') return hooks;
  return hooks.map((hook) => {
    const named = !hook?.own && hook?.category === 'npc' ? names(hook.parties?.[0]?.id, hook.text) : null;
    return typeof named === 'string' ? { ...hook, text: named } : hook;
  });
}

/**
 * The maker's word on a hook's line, for the collector: where they wrote on that line, or on the same line in another home of it.
 * @param {any} record @param {(part: string|null, field: Array<string|number>) => { html: string }|null} editAt
 */
function ownHooksOf(record, editAt) {
  /** @type {Map<string, { part: string, field: Array<string|number>, html: string }>} */
  const byWords = new Map();
  for (const slot of hookSlots(record)) {
    const edit = slot.part ? editAt(slot.part, slot.field) : null;
    if (edit && slot.part && !byWords.has(slot.words)) byWords.set(slot.words, { part: slot.part, field: slot.field, html: edit.html });
  }
  return (/** @type {{ kind: string, index: number, line: number }} */ at) => {
    const place = hookPlace(record, at);
    const edit = place ? editAt(place.part, place.field) : null;
    const mine = place && (edit ? { part: place.part, field: place.field, html: edit.html } : byWords.get(place.words));
    if (!mine) return null;
    return isTakenOut(mine) ? { gone: true } : { words: ownWordsText(mine.html) || mine.html, part: mine.part, field: mine.field };
  };
}

/** A hook of the Outlook or of Defence whose words the maker took out keeps its name and its quill on the maker's own page: no other page leads back to it. */
function takenOutOf(record, own) {
  const of = (/** @type {'outlook'|'defense'} */ kind, /** @type {(item: any) => object} */ rest) => hookHome(record, kind).flatMap((item, index) => {
    const at = { kind, index, line: 0 };
    return own(at)?.gone ? [{ ...rest(item), text: '', gone: true, parties: [], priority: 0, place: hookPlace(record, at) }] : [];
  });
  return [...of('outlook', (item) => ({ source: item?.category || 'Economy', category: 'economics' })),
    ...of('defense', () => ({ source: 'Safety & Crime', category: 'safety' }))];
}

export default function PlotHooksTab({ settlement, publicDossier = false }) {
  const hookNames = useHookNames();
  const names = publicDossier === true ? null : hookNames;
  const kit = useEditKit();
  const ownWords = useOwnWords();
  const groups = useMemo(() => {
    const record = settlement || {};
    const own = ownHooksOf(record, (part, field) => editFor(kit, ownWords, part, field));
    const hooks = publicDossier === true ? collectPlotHooks(record, { own }) : withNames(collectPlotHooksShown(record, { own }), names);
    return groupPlotHooksBySourcePage([...hooks.map((hook) => (hook.at ? { ...hook, place: hookPlace(record, hook.at) } : hook)), ...(kit.owner && kit.editing ? takenOutOf(record, own) : [])]);
  }, [settlement, publicDossier, names, kit, ownWords]); // SURVEY S-A: the owner's page re-answers stored hooks; a reader's prints them as stored

  if (!groups.length) {
    return (
      <Surface as="article" className="lk-page lk-plothooks-page">
        <p className="lk-plothooks-none lk-i">No plot hooks recorded.</p>
      </Surface>
    );
  }

  return (
    <Surface as="article" className="lk-page lk-plothooks-page">
      {groups.map(({ page, hooks }) => {
        // sorted last of all: which card a shared line folds into goes by the collector's order
        const sourceGroups = orderByName(groupHooksBySource(foldSharedHookText(hooks)), (g) => nameOrTokenCase(g.source));
        return (
        <section key={page.id} className="lk-block" data-testid={`plot-hooks-from-${page.id}`}>
          <SectionHead id={`plot-hooks-${page.id}`}>{page.label}</SectionHead>
          {sourceGroups.map((g, i) => (g.hooks.length === 1
            ? <PlotHookCard key={i} hook={g.hooks[0]} />
            : <PlotHookSourceCard key={i} source={g.source} hooks={g.hooks} />))}
        </section>
        );
      })}
    </Surface>
  );
}
