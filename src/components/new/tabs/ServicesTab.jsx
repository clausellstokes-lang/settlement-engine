import React, { useEffect, useMemo, useRef, useState } from 'react';
import '../../../styles/organicDevices.css';
import '../../../styles/organicServicesBill.css';
import { Surface } from '../../organic/Manuscript.jsx';
import { Entry, InfoPill, SectionFold, ClerksWord } from '../../organic/Devices.jsx';
import { SECTION_HELP } from '../../../copy/sectionHelp.js';
import { tokenCase } from '../labelLadder.js';
import { Ts } from '../tabConstants';
import { useStore } from '../../../store/index.js';
import useIsMobile from '../../../hooks/useIsMobile.js';
import Button from '../../primitives/Button.jsx';
import InstitutionLink from '../../primitives/InstitutionLink.jsx';
import EntityLink from '../../primitives/EntityLink.jsx';
import { linkMentions } from '../../../domain/dossier/linkMentions.js';
import { useDossierEntities } from '../../dossier/DossierEntityContext.jsx';
import { LOOK_LINK_STYLE } from '../../../design/organic/lookLink.js';
import { NarrativeNote } from '../NarrativeNote';
import EconomyFreshnessNote from '../EconomyFreshnessNote.jsx';
import { economyDeskRead } from '../economyDeskRead.js';
import { drawnAtMount } from '../../../domain/display/stateProse/dossierMounts.js';
import { tierNounFor, weaveBlock } from '../../../domain/display/stateProse/weaveBlock.js';
import { useEntityFocus } from '../../dossier/useEntityFocus.js';
import { entityAnchor, entityIdFor, serviceEntityOf } from '../../../domain/dossier/entityLinks.js';
import { servicesOf, billOf, impactPlanOf, rowOf } from './servicesView.js';
import { computeChainDepthMap } from '../tabHelpers';

/**
 * ServicesTab.jsx: THE SERVICES TAB, the organic kit's bill (LOOK HOUSES 2, 2026-12-11), SWITCHED IN PLACE on the owner's
 * word of 2026-12-14 (T-19 of the twentieth chair): the bill took the old tab's path and name, so the lazy table and the
 * router mount it unchanged, and the old tab's code left. `serviceChainDepthMap`, which the dossier search imports, is kept
 * here under its name, its code unchanged. Its reads are in servicesView.js beside it. It spells the tab's one mount id once.
 * THE LINK'S FORM (E-28 point 6): the provider's live link and every mention a desk line links take the look's one
 * constant (`LOOK_LINK_STYLE`). THE BAND (E-29 point 2, as E-53 point 3 corrects it): the criminal services' black band,
 * drawn by the bill's own sheet in the live band's four colours wherever the live tab prints the criminal category.
 *
 * NOTHING OF THIS TAB WAS SHOWN TO THE OWNER, so no form is invented: each category is a fold as the Economics twin carries
 * one (SectionFold, open on first paint as the live category opens); each service an entry as the Institutions twin draws a
 * house (its name the lead-in, its status the clerk's word, its description, its provider's live link and its need
 * beneath). The search keeps the live field in the kit's ruled slip. Every part is handed what the live tab hands the same
 * part, field by field (the chair's E-27 (P1)).
 */

/**
 * Service -> chain depth lookup from the active chains, keyed by the lower-cased processing
 * institution. Hoisted verbatim from the tab body (BUILD-W2-SEARCH U2, no behaviour change) so
 * the dossier search hands a ServiceItem the same `chainDepth` this tab does.
 * @param {object} settlement
 * @returns {Map<string, number>}
 */
export function serviceChainDepthMap(settlement) {
  const chainDepthMap = computeChainDepthMap(settlement);
  // Build service → chain depth lookup from active chains
  const serviceChainDepth = new Map();
  (settlement?.economicState?.activeChains||[]).forEach(chain => {
    const depth = chainDepthMap.get(chain.chainId) || 1;
    (chain.processingInstitutions||[]).forEach(inst => {
      const key = inst.toLowerCase();
      if (!serviceChainDepth.has(key) || serviceChainDepth.get(key) < depth) {
        serviceChainDepth.set(key, depth);
      }
    });
  });
  return serviceChainDepth;
}

/** A control as plain marks (the proving Economics tab's AS_WORDS): a box round a mark is a pill. */
const AS_WORDS = Object.freeze({ border: undefined, padding: undefined, minHeight: undefined, fontSize: undefined,
  fontWeight: undefined, fontFamily: undefined, color: undefined, transition: undefined });

/** DS-SUP-3's position, bound once and spelled once, as the live tab binds it (drawn at two places). */
const CATALOG_MOUNT = 'services.catalogStanding';

/**
 * ProseParagraph.jsx :: MentionText, mirrored with the look's link form (E-28 point 6), as the Institutions twin's
 * RollMentions mirrors it: the live component hands its links no style, so the bill segments the words as it does (the
 * same `linkMentions`) and draws each link in the look's form.
 */
function BillMentions({ text }) {
  const { index, scope } = useDossierEntities();
  if (typeof text !== 'string' || !text) return text ?? null;
  const segments = linkMentions(text, index, scope, { selfId: null, structural: false });
  if (segments.length === 1 && segments[0].type === 'text') return text;
  return <>{segments.map((seg, i) => (seg.type === 'link' ? <EntityLink key={i} id={seg.id} type={seg.entityType} fallback={seg.value} verbatim style={LOOK_LINK_STYLE} /> : seg.value))}</>;
}

/** One mounted position drawn as one paragraph (EconomicsGlance :: DeskLines, in the kit's type). */
function BillLines({ mount, rungs, settlementName, tier }) {
  const lines = (rungs || []).map((rung) => drawnAtMount(mount, rung)?.sentence).filter(Boolean);
  if (lines.length === 0) return null;
  const { paragraph } = weaveBlock(lines, { settlementName, tierNoun: tierNounFor(tier) });
  if (!paragraph) return null;
  return <p className="lk-services-desk"><BillMentions text={paragraph} /></p>;
}

/**
 * One service (ServiceItem) as an entry. Handed what the live tab hands its row: the row (its description marked where a
 * crisis stops it), whether it is criminal, the chain sets, the record (for the provider's link), its impact plan and the
 * audience. `kind` is the result's category word on the search's list (the live tab's span under the row), else none.
 */
export function Service({ svc, isCriminal, sets, settlement, impactShown, audience, kind }) {
  const entity = serviceEntityOf(svc);
  const { ref: focusRef } = useEntityFocus(entityIdFor('service', entity));
  const { displayName, desc, provider, isCustom, status, need } = rowOf(svc, sets, impactShown, settlement);
  return (
    <div ref={focusRef} className={isCriminal ? 'lk-services-at lk-services-at--criminal' : 'lk-services-at'} data-testid="service-row">
      <Entry id={entityAnchor('service', entity)} className="lk-services-entry"
        name={<>{displayName}{isCustom && <span className="lk-services-mark">✦</span>}</>}
        word={status} {...(kind !== undefined ? { kind } : {})}>
        {desc && <p>{desc}</p>}
        {provider && <div className="lk-services-provider"><InstitutionLink name={provider} settlement={settlement} audience={audience} style={LOOK_LINK_STYLE} /></div>}
        {need && (
          <p className="lk-services-need">
            <span data-testid="service-need">Needs <strong>{need.resource}</strong>{need.sentence ? '.' : ''}</span>
            {need.sentence && <>{' '}<span data-testid="service-need-impact" className="lk-i">{need.sentence}</span></>}
          </p>
        )}
      </Entry>
    </div>
  );
}

/**
 * WHAT THE PAGE HANDS ITS SERVICES' ENTRIES, for one record and one audience: the rows this audience is handed, the bill's
 * reads and the chain sets. The one function the page and the dossier search's results both call, so that a service found
 * by the search is drawn exactly as this page draws it (the owner's word of about 02:08 UTC on 2026-12-20).
 * @param {any} settlement @param {'owner'|'player'} audience @param {any} [storedServices] the rows as the dossier hands the page
 */
export function serviceEntriesOf(settlement, audience, storedServices = settlement?.availableServices) {
  const services = servicesOf(settlement, storedServices, audience);
  const hasServices = !!services && Object.values(services).some((v) => v?.length > 0);
  if (!hasServices) return { services, hasServices, b: null, sets: null };
  const b = billOf(settlement, services);
  const sets = { impaired: b.impaired, degraded: b.degraded, vulnerable: b.vulnerable, vulnerableNeeds: b.sets.vulnerableNeeds, depReasons: b.sets.depReasons };
  return { services, hasServices, b, sets };
}

/**
 * The page. The live tab's props, and the live tab's reads in its order.
 * @param {{ services: any, settlement: any, narrativeNote?: any, publicDossier?: boolean, playerView?: boolean }} props
 */
export function ServicesTab({ services: storedServices, settlement, narrativeNote, publicDossier = false, playerView = false }) {
  const audience = publicDossier || playerView ? 'player' : 'owner';
  const entries = useMemo(() => serviceEntriesOf(settlement, audience, storedServices), [storedServices, settlement, audience]);
  const services = entries.services;
  const [search, setSearch] = useState('');
  const [closed, setClosed] = useState(() => new Set());
  const mobile = useIsMobile(); // the field's placeholder only, as the live tab words it by width
  const root = useRef(null);
  const { hasServices } = entries;
  // A FOLD'S STATE, READ FROM THE PAGE: each category is a <details>; its toggle (which does not bubble) is caught on the
  // way down, so the impact plan below reads the open categories as the live tab's `isOpen` does.
  useEffect(() => {
    const el = root.current;
    if (!el) return undefined;
    const onToggle = (e) => {
      const d = e.target;
      const cat = d?.tagName === 'DETAILS' ? d.parentElement?.dataset?.cat : null;
      if (!cat) return;
      setClosed((cur) => { const next = new Set(cur); if (d.open) next.delete(cat); else next.add(cat); return next.size === cur.size && [...next].every((c) => cur.has(c)) ? cur : next; });
    };
    el.addEventListener('toggle', onToggle, true);
    return () => el.removeEventListener('toggle', onToggle, true);
  }, [hasServices]);
  // X-35: a service door from another tab focuses a row; a row inside a folded category opens its category first.
  useEffect(() => useStore.subscribe((state, prev) => {
    const focused = state.focusedEntity;
    if (!focused || focused === prev.focusedEntity) return;
    const id = String(focused.id || '');
    if (!id.startsWith('service.')) return;
    for (const [cat, list] of Object.entries(services || {})) {
      if ((list || []).some((svc) => entityIdFor('service', serviceEntityOf(svc)) === id)) {
        const d = root.current?.querySelector(`[data-cat="${cat}"] > details`);
        if (d && !d.open) d.open = true;
        return;
      }
    }
  }), [services]);
  if (!hasServices) return <Surface as="article" className="lk-page lk-services-page"><p className="lk-services-line">Forge a settlement to see available services.</p></Surface>;

  const { b, sets } = entries;
  const query = search.trim().toLowerCase();
  const results = query ? b.allServices.filter((s) => s.text.includes(query)) : null;
  const rowAudience = publicDossier ? 'reader' : 'owner';
  const deskProse = economyDeskRead(settlement, { publicDossier, playerView, publicSite: 'economy:services', tier: settlement?.tier, impairedInstitution: b.impairedInstitution });
  const plan = impactPlanOf(services, b.catOrder, (cat) => !closed.has(cat), sets, b.cmp);
  const missingWords = b.missing.map((k) => Ts[k]?.label).filter(Boolean).join(', ');

  return (
    <Surface as="article" className="lk-page lk-services-page">
      <div ref={root}>
        <NarrativeNote note={narrativeNote} />
        <div className="lk-services-head">
          <InfoPill text={SECTION_HELP.services} />
          {b.hasCustom && <span className="lk-services-hint">custom content</span>}
        </div>
        {b.ordinaryLine && <p className="lk-services-line lk-i" data-testid="services-ordinary-times">{b.ordinaryLine}</p>}
        <div className="lk-services-search">
          <input className="lk-search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search services"
            placeholder={mobile ? 'Search services, "healing", "horse"…' : 'Search services, "healing", "horse", "fence", "wizard"…'} />
          {/* The live clear control draws lucide's X as a picture (no character); a new direct import is refused
              (lucideTotality), so the bill's sheet draws the mark, as a fold's marker is drawn and never printed. */}
          {search && <Button type="button" variant="ghost" className="lk-services-clear" style={AS_WORDS} aria-label="Clear search" title="Clear search" onClick={() => setSearch('')} />}
        </div>
        {results !== null && (results.length === 0
          ? <p className="lk-services-line"><strong>Not available.</strong>{b.missing.length > 0 && <span> Missing categories: {missingWords}.</span>}</p>
          : <>
              <p className="lk-services-line">✓ {results.length} result{results.length !== 1 ? 's' : ''} found</p>
              {results.map((r, i) => (
                <Service key={i} svc={b.shown(r.svc)} isCriminal={r.cat === 'criminal'} sets={sets} settlement={settlement} impactShown={false} audience={rowAudience} kind={Ts[r.cat]?.label} />
              ))}
            </>)}
        {!query && <>
          {b.missing.length > 0 && <p className="lk-services-line"><strong>Not available for a {b.tier}:</strong> {missingWords}.</p>}
          <BillLines mount={CATALOG_MOUNT} settlementName={settlement?.name} tier={settlement?.tier} rungs={[deskProse.catalogStanding]} />
          {b.catOrder.map((cat) => {
            const list = services[cat];
            if (!list?.length) return null;
            const meta = Ts[cat] || { label: cat };
            const cs = b.catStats[cat];
            const isCriminal = cat === 'criminal';
            const head = <>{tokenCase(meta.label)} ({cs.total}){cs.imp > 0 ? <> <ClerksWord>{cs.imp} disrupted</ClerksWord></> : cs.deg > 0 ? <> <ClerksWord>{cs.deg} reduced</ClerksWord></> : null}</>;
            return (
              <div key={cat} data-cat={cat} className={isCriminal ? 'lk-services-cat lk-services-cat--criminal' : 'lk-services-cat'}>
                <SectionFold head={head} id={`svc-cat-${cat}`}>
                  {[...list].sort(b.cmp).map((svc, i) => (
                    <React.Fragment key={i}>
                      <Service svc={b.shown(svc)} isCriminal={isCriminal} sets={sets} settlement={settlement} impactShown={plan.get(svc)?.impactShown || false} audience={rowAudience} />
                      {deskProse.impairedService && b.impairedRow && b.impairedRow.cat === cat && b.impairedRow.svc === svc && (
                        <div data-testid="services-impaired-house-line">
                          <BillLines mount={CATALOG_MOUNT} settlementName={settlement?.name} tier={settlement?.tier} rungs={[deskProse.impairedService]} />
                        </div>
                      )}
                    </React.Fragment>
                  ))}
                </SectionFold>
              </div>
            );
          })}
        </>}
        <EconomyFreshnessNote settlement={settlement} variant="catalog" />
      </div>
    </Surface>
  );
}

export default React.memo(ServicesTab);
