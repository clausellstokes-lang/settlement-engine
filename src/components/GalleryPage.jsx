/**
 * GalleryPage.jsx — Community settlement gallery coordinator.
 *
 * Data and page state live in useGalleryPageState; focused gallery
 * components handle the browsing list, dossier reader, comments, and reports.
 */

import { Suspense, useState } from 'react'; import { lazyAgain as lazy } from '../lib/lazyAgain.js';
import { t as tr } from '../copy/index.js';
import FeatureErrorBoundary from './FeatureErrorBoundary.jsx';
import GalleryCampaigns from './gallery/GalleryCampaigns.jsx';
import CampaignPlayerView from './gallery/CampaignPlayerView.jsx';
import GalleryDetail from './gallery/GalleryDetail.jsx';
import GalleryHubPage from './gallery/GalleryHubPage.jsx';
import GalleryList from './gallery/GalleryList.jsx';
// A person's settlements by their public name (MAKERS 1, (c)): its own chunk, fetched when that address is opened.
const GalleryMakerPage = lazy(() => import('./gallery/GalleryMakerPage.jsx'));
import GalleryMaps from './gallery/GalleryMaps.jsx';
import useLibraryPlace from '../hooks/useLibraryPlace.js';
import { useGalleryPageState } from '../hooks/useGalleryPageState.js';
import { DOOR, doorClosed } from '../lib/underDevelopment.js';
import { galleryMapsCampaignsShown } from '../lib/launchGate.js';
import UnderDevelopment from './UnderDevelopment.jsx';
import Button from './primitives/Button.jsx';
import Page from './primitives/Page.jsx';
import '../styles/siteGrammar.css';
import '../styles/siteWash.css';
import '../styles/wash/wash-gallery.css';
import '../styles/galleryPage.css';

/**
 * The page's head in the site grammar (device 2, `.sg-head`; the page's own `galleryPage.css` sets the row): the
 * title at the left (the kicker "From the community" is cut: the chair's ruling Q2; the line under the title is cut by
 * the join's words, plain rest 1 unit 3). The words are today's (`gallery.*`). THE HEAD CARRIES NO "Forge your own" (the owner's
 * word of about 05:21 UTC on 2026-12-16, "Also remove the forge your own in the gallery page"; GALLERY VISITOR 1, unit (45)): the
 * head is its title, and the tabs under it, as they stand.
 */
function GalleryHead() {
  return (
    <div className="gx-headrow">
      <header className="sg-head">
        <h1>{tr('gallery.pageTitle')}</h1>
      </header>
    </div>
  );
}

const TABS = [
  { id: 'settlements', label: 'Settlements' },
  // the default first, then A to Z (LISTS 194)
  { id: 'campaigns', label: 'Campaigns' },
  { id: 'maps', label: 'Maps' },
];

/**
 * The view switch (Settlements, Maps, Campaigns), the sample's words in a row: the same three buttons with the same
 * state, spoken name and handler as Segmented gave (`role="group"` named "Gallery view", each `aria-pressed`), on
 * the primitive Button with its face taken off; the current one in the strong ink over a rubric line, 44 px tall.
 */
function GalleryTabs({ value, onChange }) {
  // THE OWNER (2026-12-19): "Oh in the gallery hide the maps and campaigns tab for the time being": while the switch
  // (lib/launchGate.js galleryMapsCampaignsShown) is off, nothing behind the two is removed. THE OWNER (about 17:17 UTC on
  // 2026-12-19): "And in the gallery you can hide the settlements label at the top as it is redundant with the rest of the
  // page": so while the switch is off no tab row is drawn (the chair's ruling of 18:06 UTC); on, the three stand as before.
  if (!galleryMapsCampaignsShown()) return null;
  const tabs = TABS;
  return (
    <div className="gx-tabs" role="group" aria-label="Gallery view">
      {tabs.map(o => {
        const active = value === o.id;
        return (
          <Button
            key={o.id}
            variant="ghost"
            onClick={() => onChange(o.id)}
            aria-pressed={active}
            style={{
              padding: 0,
              border: 0,
              // THE BOXES (FIXES 1, row v-12; the census's table, ruled by the chair at 12:59 UTC and its word of 14:43 UTC on
              // 2026-12-19): the current tab's line is off; it stays marked by its strong ink and weight. Nothing moves.
              borderBottom: '2px solid transparent',
              marginBottom: -1,
              minHeight: 44,
              '--sf-btn-bg': 'transparent',
              color: active ? 'var(--oc-ink-deepest)' : 'var(--oc-ink-body)',
              fontFamily: 'inherit',
              fontSize: 'inherit',
              fontWeight: active ? 700 : 400,
            }}
          >
            {o.label}
          </Button>
        );
      })}
    </div>
  );
}

export default function GalleryPage({ onNavigate, routeSlug = null, routeHub = null, routeMaker = null }) {
  const [tab, setTab] = useState('settlements');
  const {
    auth,
    items,
    total,
    hasMore,
    listLoading,
    listError,
    moreFailed,
    sort,
    setSort,
    search,
    setSearch,
    filters,
    activeSlug,
    dossier,
    dossierLoading,
    dossierError,
    unlistedCampaign,
    voteBusyId,
    voteFailedId,
    reactionBusyKey,
    reportBusyId,
    importBusyId,
    importedSlugs,
    actionError,
    actionNotice,
    actionAt,
    loadMore,
    retryList,
    openDossier,
    backToList,
    toggleArrayFilter,
    toggleBoolFilter,
    clearFilters,
    voteOn,
    reactOn,
    reportOn,
    importDossier,
    setDossierCommentCount,
  } = useGalleryPageState(routeSlug);
  // a settlement opened from the list, then Back: the list stands at the same place (hooks/useLibraryPlace.js)
  useLibraryPlace(!routeMaker && !routeHub && !activeSlug && items.length > 0, true);

  // Facet-hub landing (GALLERY-2 phase 2): /gallery/terrain/:kind etc. A hub
  // is its own crawlable page — it renders INSTEAD of the tabbed index (and a
  // dossier open still wins: /gallery/:slug never carries a hub param).
  // A person's settlements by their public name (MAKERS 1, (c)): its own page, as a collection is.
  if (routeMaker && !activeSlug) {
    return (
      <FeatureErrorBoundary
        label="GalleryPage.maker"
        kind="gallery.maker"
        fallbackTitle={tr('errors.galleryCollection')}
        resetKeys={[routeMaker]}
      >
        <Suspense fallback={null}>
          <GalleryMakerPage routeMaker={routeMaker} />
        </Suspense>
      </FeatureErrorBoundary>
    );
  }

  if (routeHub && !activeSlug) {
    return (
      <FeatureErrorBoundary
        label="GalleryPage.hub"
        kind="gallery.hub"
        fallbackTitle={tr('errors.galleryCollection')}
        resetKeys={[routeHub.facet, routeHub.value]}
      >
        <GalleryHubPage routeHub={routeHub} />
      </FeatureErrorBoundary>
    );
  }

  if (activeSlug) {
    // Resilience: a public dossier is third-party, server-projected data — a
    // malformed gallery payload (bad chronicle, missing fields) must degrade to
    // a recoverable in-place fallback, not blank the whole app. resetKey is the
    // slug so opening a different dossier clears a stale error.
    // V-25b — the slug resolved to an unlisted CAMPAIGN party link, not a
    // settlement dossier: render its read-only player face.
    // THE DOOR (lib/underDevelopment.js): while share campaign is closed the party link
    // shows the two words; the hook kept only the fact that the address is a campaign.
    if (unlistedCampaign && doorClosed(DOOR.SHARE_CAMPAIGN)) {
      return <Page><UnderDevelopment door={DOOR.SHARE_CAMPAIGN} /></Page>;
    }
    if (unlistedCampaign) {
      return (
        <FeatureErrorBoundary
          label="GalleryPage.campaignPlayer"
          kind="gallery.campaign"
          fallbackTitle={tr('errors.galleryDossier')}
          resetKeys={[activeSlug]}
        >
          <Page>
            <CampaignPlayerView campaign={unlistedCampaign} onBack={backToList} />
          </Page>
        </FeatureErrorBoundary>
      );
    }
    return (
      <FeatureErrorBoundary
        label="GalleryPage.detail"
        kind="dossier.shared"
        seed={null}
        fallbackTitle={tr('errors.galleryDossier')}
        resetKeys={[activeSlug]}
      >
        <GalleryDetail
          dossier={dossier}
          loading={dossierLoading}
          error={dossierError}
          actionError={actionError}
          actionNotice={actionNotice}
          actionAt={actionAt}
          onBack={backToList}
          onOpen={openDossier}
          onVote={voteOn}
          onReact={reactOn}
          onReport={reportOn}
          onImport={importDossier}
          onCommentCountChange={setDossierCommentCount}
          voteBusy={!!voteBusyId}
          reactionBusyKey={reactionBusyKey}
          reportBusy={!!reportBusyId}
          importBusy={!!importBusyId}
          imported={!!(dossier?.slug && importedSlugs?.has(dossier.slug))}
          onNavigate={onNavigate}
          auth={auth}
        />
      </FeatureErrorBoundary>
    );
  }

  // The page (all three tabs: the tab is not in the address, so one ground holds under each) in the site grammar,
  // on the paper the wash clears: one working sheet, its head (the title, the line under it and the page's one gold
  // action), the view switch, then the tab's body. A closed tab's body is its door, set as the page's notice.
  return (
    <div className="sg">
      <div className="sg-sheet">
        <GalleryHead />
        <GalleryTabs value={tab} onChange={setTab} />
        {/* Resilience: the browsing list + the maps/campaigns grids render
            server-projected community payloads. A throw in any degrades to a
            recoverable in-place fallback rather than a full-app white screen.
            resetKey is the active tab so toggling tabs clears a stale error. */}
        <FeatureErrorBoundary
          label="GalleryPage.list"
          kind="gallery.list"
          fallbackTitle={tr('errors.galleryView')}
          resetKeys={[tab]}
        >
          {/* THE DOORS (lib/underDevelopment.js): a closed tab's body is the two words, and
              its fetchers are never called because its component is never mounted. */}
          {tab === 'maps' ? (
            doorClosed(DOOR.SHARE_MAPS)
              ? <div className="sg-notice"><UnderDevelopment door={DOOR.SHARE_MAPS} /></div>
              : <GalleryMaps onNavigate={onNavigate} />
          ) : tab === 'campaigns' ? (
            doorClosed(DOOR.SHARE_CAMPAIGN)
              ? <div className="sg-notice"><UnderDevelopment door={DOOR.SHARE_CAMPAIGN} /></div>
              : <GalleryCampaigns onNavigate={onNavigate} />
          ) : (
            <GalleryList
              items={items}
              total={total}
              hasMore={hasMore}
              listLoading={listLoading}
              listError={listError}
              moreFailed={moreFailed}
              actionError={actionError}
              actionNotice={actionNotice}
              sort={sort}
              setSort={setSort}
              search={search}
              setSearch={setSearch}
              filters={filters}
              voteBusyId={voteBusyId}
              voteFailedId={voteFailedId}
              loadMore={loadMore}
              onRetryList={retryList}
              openDossier={openDossier}
              toggleArrayFilter={toggleArrayFilter}
              toggleBoolFilter={toggleBoolFilter}
              clearFilters={clearFilters}
              voteOn={voteOn}
              onNavigate={onNavigate}
              isSignedIn={!!auth?.user}
            />
          )}
        </FeatureErrorBoundary>
      </div>
    </div>
  );
}
