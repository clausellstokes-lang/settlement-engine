/**
 * GalleryPage.jsx — Community settlement gallery coordinator.
 *
 * Data and page state live in useGalleryPageState; focused gallery
 * components handle the browsing list, dossier reader, comments, and reports.
 */

import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { t as tr } from '../copy/index.js';
import FeatureErrorBoundary from './FeatureErrorBoundary.jsx';
import GalleryCampaigns from './gallery/GalleryCampaigns.jsx';
import CampaignPlayerView from './gallery/CampaignPlayerView.jsx';
import GalleryDetail from './gallery/GalleryDetail.jsx';
import GalleryHubPage from './gallery/GalleryHubPage.jsx';
import GalleryList from './gallery/GalleryList.jsx';
import GalleryMaps from './gallery/GalleryMaps.jsx';
import { useGalleryPageState } from '../hooks/useGalleryPageState.js';
import { DOOR, doorClosed } from '../lib/underDevelopment.js';
import UnderDevelopment from './UnderDevelopment.jsx';
import Button from './primitives/Button.jsx';
import PageHeader from './primitives/PageHeader.jsx';
import Page from './primitives/Page.jsx';
import Segmented from './primitives/Segmented.jsx';
import { SP } from './theme.js';

/**
 * One shared page frame + identity header for every tab. The title/subtitle and
 * the cross-sell "Forge your own" CTA give both the browse tabs and the maps/
 * campaigns tabs a single width/identity frame (P12) and one page-level header
 * (P6). The forge CTA is SECONDARY here: the gallery's primary job is browse/
 * open a dossier, not divert to the generator (P8) — the generator owns the
 * loud primary on its own surface.
 */
function GalleryHeader({ onNavigate }) {
  return (
    <PageHeader
      eyebrow={tr('gallery.eyebrow')}
      title={tr('gallery.pageTitle')}
      subtitle={tr('gallery.pageSubtitle')}
      actions={
        <Button
          variant="secondary"
          icon={<Sparkles size={14} />}
          onClick={() => onNavigate?.('generate')}
        >
          {tr('gallery.forgeYourOwn')}
        </Button>
      }
    />
  );
}

export default function GalleryPage({ onNavigate, routeSlug = null, routeHub = null }) {
  const [tab, setTab] = useState('settlements');
  const {
    auth,
    items,
    total,
    hasMore,
    listLoading,
    listError,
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
    reactionBusyKey,
    reportBusyId,
    importBusyId,
    importedSlugs,
    actionError,
    actionNotice,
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

  // Facet-hub landing (GALLERY-2 phase 2): /gallery/terrain/:kind etc. A hub
  // is its own crawlable page — it renders INSTEAD of the tabbed index (and a
  // dossier open still wins: /gallery/:slug never carries a hub param).
  if (routeHub && !activeSlug) {
    return (
      <FeatureErrorBoundary
        label="GalleryPage.hub"
        kind="react.render.gallery"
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
          kind="react.render.gallery"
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
        kind="react.render.gallery"
        fallbackTitle={tr('errors.galleryDossier')}
        resetKeys={[activeSlug]}
      >
        <GalleryDetail
          dossier={dossier}
          loading={dossierLoading}
          error={dossierError}
          actionError={actionError}
          actionNotice={actionNotice}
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

  return (
    <Page>
      <GalleryHeader onNavigate={onNavigate} />
      {/* The tabs are a view switch (Settlements / Maps / Campaigns), not a
          header action, so they sit below the page header. Segmented reads the
          selected state in two channels (fill + weight) per a11y (P7). */}
      <div style={{ marginBottom: SP.lg }}>
        <Segmented
          options={[
            { id: 'settlements', label: 'Settlements' },
            { id: 'maps', label: 'Maps' },
            { id: 'campaigns', label: 'Campaigns' },
          ]}
          value={tab}
          onChange={setTab}
          ariaLabel="Gallery view"
        />
      </div>
      {/* Resilience: the browsing list + the maps/campaigns grids render
          server-projected community payloads. A throw in any degrades to a
          recoverable in-place fallback rather than a full-app white screen.
          resetKey is the active tab so toggling tabs clears a stale error. */}
      <FeatureErrorBoundary
        label="GalleryPage.list"
        kind="react.render.gallery"
        fallbackTitle={tr('errors.galleryView')}
        resetKeys={[tab]}
      >
        {/* THE DOORS (lib/underDevelopment.js): a closed tab's body is the two words, and
            its fetchers are never called because its component is never mounted. */}
        {tab === 'maps' ? (
          doorClosed(DOOR.SHARE_MAPS)
            ? <UnderDevelopment door={DOOR.SHARE_MAPS} />
            : <GalleryMaps onNavigate={onNavigate} />
        ) : tab === 'campaigns' ? (
          doorClosed(DOOR.SHARE_CAMPAIGN)
            ? <UnderDevelopment door={DOOR.SHARE_CAMPAIGN} />
            : <GalleryCampaigns onNavigate={onNavigate} />
        ) : (
          <GalleryList
            items={items}
            total={total}
            hasMore={hasMore}
            listLoading={listLoading}
            listError={listError}
            actionError={actionError}
            actionNotice={actionNotice}
            sort={sort}
            setSort={setSort}
            search={search}
            setSearch={setSearch}
            filters={filters}
            voteBusyId={voteBusyId}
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
    </Page>
  );
}
